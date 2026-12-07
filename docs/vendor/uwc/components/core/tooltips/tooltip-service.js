import { containsDeep } from '../dom/flatTree.js';
import { IntersectionWatch } from '../dom/intersectionWatch.js';
import { clipsInline } from '../dom/overflow.js';
import { modalLayerOf } from '../layers/layerStack.js';
import { outletOf } from '../partials/layerOutlet.js';
import { isObject, isString } from '../utilities.js';
/*
 * Tooltip wiring — per-element `pointerenter` / `pointerleave` listeners,
 * browser-native dispatch, JS-state-driven content.
 *
 * Architecture
 *   - Two shared listener objects (`enterListener` / `leaveListener`) — DOM
 *     `EventListener`-object pattern: the object IS the listener, browser
 *     calls `obj.handleEvent(event)` with `this=obj`. No per-element closures.
 *   - Each behavior install on a tooltipped element adds two listeners
 *     (enter + leave) referencing the shared objects. Uninstall removes them.
 *     N tagged elements → N×2 entries in the browser's listener table; each
 *     entry costs ~80 bytes. No JS closures allocated per element.
 *   - The tooltip content lives in a `WeakMap<Element, content>`. The DOM
 *     holds NOTHING — no `data-tooltip` attribute, no dataset write, no
 *     marker. The element IS the key; install/uninstall manage the entry.
 *   - The content's TYPE picks the mode. A string (or number) is the text
 *     tooltip. An object — a `this.partial` template, a `componentHTML` template or
 *     an element — is RICH: `<ui-tooltip>` renders it as an interactive
 *     hover card. The card opens after RICH_OPEN_DELAY, and a leave waits
 *     RICH_CLOSE_DELAY so the pointer can cross onto the card, which holds
 *     it open while hovered. Nothing is built until a pointer dwells.
 *   - `enterListener` / `leaveListener` delegate to `showTooltipFor` /
 *     `hideTooltipFor`. Show makes the element the active target and schedules
 *     its tooltip: text on the next frame, rich content after the open dwell.
 *     A repeat call on the active text target re-places the tooltip, because
 *     the anchor may have moved. Hide runs only when that element is the
 *     active target, and a rich card keeps the close grace. One
 *     IntersectionWatch follows that anchor and hides when it leaves the
 *     viewport. A removed node does not fire pointerleave. A show for an
 *     anchor with no box hides the tooltip instead of placing it. The shadow guard
 *     and the rich re-enter (do not restart a card that is already open) stay
 *     inside show.
 *   - On phones the behavior module exports a no-op pair instead, so
 *     `attachTooltip` / `detachTooltip` are never called — no listeners
 *     installed, no tooltip element pre-warmed, no globals registered.
 *
 * (No device check inside this file — `behaviors/tooltip.js` gates on
 * `isMobile` from `environment/device.js` and only wires the real behavior —
 * and loads the `<ui-tooltip>` element definition — off phones.)
 * WeakMap value store. Element key → content: a text string or a rich value.
 * (`isObject` / `isString` come from core utilities, which have no load-time
 * side effects, so the static import stays inert on a phone.)
 * GC-safe; an element removed from the DOM and dropped from all refs takes its
 * entry with it.
 */
const tooltipContent = new WeakMap();
/*
 * Rich hover-card timing, in ms. The open dwell keeps a pointer crossing the
 * page from flashing cards; the close grace lets it travel across the gap
 * between the anchor and the card.
 */
export const RICH_OPEN_DELAY = 300;
export const RICH_CLOSE_DELAY = 200;
/**
 * Whether a tooltip value opens the rich hover card. Any object does: a
 * this.partial or componentHTML template, or an element. Text stays text.
 * @param {*} value - Tooltip value.
 * @returns {boolean} True for rich content.
 */
export function isRichTooltip(value) {
	return isObject(value);
}
/**
 * The stored form of a tooltip value. Empty values clear the tooltip; rich
 * values are kept as given; anything else is text.
 * @param {*} value - Tooltip value from a behavior or a caller.
 * @returns {string|object} '' for none, the rich value, or text.
 */
function contentFor(value) {
	if (value == null || value === false) {
		return '';
	}
	if (isRichTooltip(value)) {
		return value;
	}
	return String(value);
}
/**
 * The accessible name a tooltip gives its control. Text names it; rich
 * content is a card, not a name, so the fallback (usually a label) does.
 * @param {*} tooltip - Tooltip value.
 * @param {string} fallback - Name used when the tooltip is empty or rich.
 * @returns {string} Accessible name.
 */
export function tooltipName(tooltip, fallback) {
	const content = contentFor(tooltip);
	if (!content || isRichTooltip(content)) {
		return fallback;
	}
	return content;
}
/*
 * Element key → forced SIDE (top|bottom|left|right). An entry here ALWAYS
 * wins — `tooltipPlacement=` is a fact only the control knows. Absent = the
 * service picks from the anchor's viewport EDGE (left band → right, right
 * band → left), then the engine's default top-center plus flip/orthogonal
 * search. Separate map rather than a field on a shared record so an element
 * that only ever sets text costs exactly what it did before.
 */
const tooltipSide = new WeakMap();
/*
 * One record per element for the boolean tooltip flags. `arrow` draws the
 * follow tip. `verbatim` shows text as written. Absent means both are off,
 * so an element that only sets text still costs nothing here.
 */
const tooltipFlags = new WeakMap();
/*
 * Element key → the box whose cut a text tooltip waits for: '' for the
 * element itself, or a selector for parts inside it. Such a tooltip repeats
 * text the box shows, so it shows only while the box cuts it (tooltip rule 1).
 * Its own map, as the side has: the value is a selector, not a flag.
 */
const tooltipCut = new WeakMap();
const ARROW_FLAG = 'arrow';
const VERBATIM_FLAG = 'verbatim';
// The last pointer point over the active target, for the arrow. Cleared on hide.
const arrowPointer = {
	element: null,
	clientX: 0,
	clientY: 0,
};
/*
 * Edge band is a quarter of the viewport. Chrome (dock, sidebar) lives in
 * that strip; a third would steal tooltips from a left content column. Below
 * MIN_VIEW_FOR_EDGE the two bands would leave no middle, and two tooltip
 * widths cannot sit beside the anchor anyway — leave the side to flip.
 */
const EDGE_BAND = 0.25;
const MIN_VIEW_FOR_EDGE = 280;
/**
 * Viewport-edge side for an unplaced tooltip. Pure: the service calls this
 * at show time; tests pin the band math without mounting a popover.
 * @param {{left:number, width:number, right?:number}} rect - Anchor rect.
 * @param {number} viewWidth - Viewport width in CSS pixels.
 * @returns {string} `left` | `right` | '' (caller keeps auto).
 */
export function resolveAutoTooltipSide(rect, viewWidth) {
	if (!rect || !(viewWidth >= MIN_VIEW_FOR_EDGE)) {
		return '';
	}
	const band = viewWidth * EDGE_BAND;
	const left = Number(rect.left) || 0;
	const width = Number(rect.width) || 0;
	const right = left + width;
	if (left < band && right > viewWidth - band) {
		return '';
	}
	const center = left + (width / 2);
	if (center < band) {
		return 'right';
	}
	if (center > viewWidth - band) {
		return 'left';
	}
	return '';
}
function resolvedSide(element, targetRect) {
	return tooltipSide.get(element) || resolveAutoTooltipSide(targetRect, globalThis.innerWidth);
}
let tooltipReady = null;
/*
 * The `<ui-tooltip>` the last show went to, until the next hide: the page's
 * own one under <body>, or the one an open modal dialog holds for what sits
 * inside it. A rich card renders in its shadow root, so an enter on a
 * tooltipped element inside the card is an enter on the card itself and must
 * not replace it. That holds for an element inside a component the card holds
 * too, behind that component's own shadow root, so the test is flat-tree
 * containment.
 */
let shownTooltip = null;
/*
 * WeakRef so an element removed from DOM mid-hover doesn't pin. The deref
 * check below also catches the gc'd case.
 */
let activeTargetRef = null;
/*
 * rAF token for the show coalescer. 0 = nothing scheduled; non-zero = the
 * frame handle we can cancel if a hide preempts it.
 */
let scheduledShowFrame = 0;
/*
 * Rich card timers (0 = none pending) and the target whose card is on
 * screen. A target that re-enters while its card is up only cancels the
 * pending close; it never restarts the open dwell.
 */
let richOpenTimer = 0;
let richCloseTimer = 0;
let richShownRef = null;
function currentActiveTarget() {
	return activeTargetRef?.deref() ?? null;
}
/*
 * One intersection watch for the active anchor. The observer holds a strong
 * reference, so a cleared target is disconnected in the same step. A delivery
 * can name a stale anchor; only the last entry for the current anchor counts.
 * Intersecting leaves the tooltip alone. Not intersecting hides it.
 */
class TooltipTargetWatch {
	constructor() {
		this.intersection = new IntersectionWatch(this, 'handleEntries');
		this.element = null;
	}
	follow(element) {
		if (element === this.element) {
			return;
		}
		this.intersection.disconnect();
		this.element = element;
		if (element) {
			this.intersection.observe(element);
		}
	}
	handleEntries(entries) {
		const current = currentActiveTarget();
		let matched = null;
		const entryCount = entries.length;
		for (let index = 0; index < entryCount; index += 1) {
			const entry = entries[index];
			if (entry.target === current) {
				matched = entry;
			}
		}
		if (matched?.isIntersecting) {
			return;
		}
		if (matched) {
			hideTooltip();
		}
	}
}
const targetWatch = new TooltipTargetWatch();
/*
 * Every active-target write lands here. The watch follows the element, and
 * a null target releases it.
 */
function setActiveTarget(element) {
	if (element) {
		activeTargetRef = new WeakRef(element);
	} else {
		activeTargetRef = null;
	}
	targetWatch.follow(element);
}
async function createTooltipElement() {
	await customElements.whenDefined('ui-tooltip');
	const tooltipEl = document.createElement('ui-tooltip');
	document.body.append(tooltipEl);
	await tooltipEl.lifecycle.whenMounted;
	return tooltipEl;
}
function reuseOrRecreateTooltip(tip) {
	if (tip?.isConnected) {
		return tip;
	}
	tooltipReady = createTooltipElement();
	return tooltipReady;
}
function ensureTooltip() {
	if (tooltipReady) {
		return tooltipReady.then(reuseOrRecreateTooltip);
	}
	tooltipReady = createTooltipElement();
	return tooltipReady;
}
/*
 * Everything outside an open modal dialog's flat tree is inert, the page's
 * tooltip under <body> included: its card paints over the dialog and takes no
 * press. An element inside the dialog takes the tooltip the dialog holds
 * (core/partials/layerOutlet.js), and every other element the page's own.
 */
async function tooltipFor(element) {
	const outlet = outletOf(modalLayerOf(element), 'tooltip');
	if (!outlet) {
		return ensureTooltip();
	}
	await customElements.whenDefined('ui-tooltip');
	await outlet.lifecycle.whenMounted;
	return outlet;
}
function richShownTarget() {
	return richShownRef?.deref() ?? null;
}
/*
 * A tooltip-element load failure is non-fatal by contract (the page just has
 * no tooltips); the pending show simply drops. Resolving null instead of
 * rethrowing keeps the fire-and-forget show rejection-free.
 */
function swallowTooltipLoadFailure() {
	return null;
}
/*
 * The one show, for the dwell, the frame and a live change alike. A target
 * that is no longer the active one by the time its tooltip is ready shows
 * nothing. An active target with no box, such as a row in a menu panel that
 * just closed, has an all-zero rect, and a tooltip placed from it lands in
 * the viewport's corner, so its tooltip hides where it is. A show in another
 * tooltip than the one showing hides that one first, so a single tooltip is
 * ever up.
 */
async function showFor(target, content) {
	if (!content) {
		return;
	}
	const tip = await tooltipFor(target).catch(swallowTooltipLoadFailure);
	if (!tip || !target.isConnected || currentActiveTarget() !== target) {
		return;
	}
	if (!target.checkVisibility()) {
		hideTooltip();
		return;
	}
	if (shownTooltip !== tip) {
		shownTooltip?.hide();
		shownTooltip = tip;
	}
	richShownRef = isRichTooltip(content) ? new WeakRef(target) : null;
	tip.show(showRequest(target, content));
}
/**
 * Shows the active target's current content. The rAF coalescer and the rich
 * dwell timer both land here, reading `currentActiveTarget()` at fire time so
 * the latest-entered element wins.
 */
function processScheduledShow() {
	scheduledShowFrame = 0;
	richOpenTimer = 0;
	const target = currentActiveTarget();
	if (!target) {
		return;
	}
	const content = shownTooltipContent(target);
	if (!content) {
		return;
	}
	showFor(target, content);
}
function scheduleShow() {
	if (scheduledShowFrame) {
		return;
	}
	scheduledShowFrame = requestAnimationFrame(processScheduledShow);
}
function scheduleRichShow() {
	cancelRichShow();
	richOpenTimer = setTimeout(processScheduledShow, RICH_OPEN_DELAY);
}
function cancelRichShow() {
	if (richOpenTimer) {
		clearTimeout(richOpenTimer);
		richOpenTimer = 0;
	}
}
function scheduleRichClose() {
	cancelRichClose();
	richCloseTimer = setTimeout(hideTooltip, RICH_CLOSE_DELAY);
}
function cancelRichClose() {
	if (richCloseTimer) {
		clearTimeout(richCloseTimer);
		richCloseTimer = 0;
	}
}
/**
 * The pointer is over the rich card: keep it open. `<ui-tooltip>` calls this
 * from its card's pointerenter.
 */
export function holdTooltip() {
	cancelRichClose();
}
/**
 * The pointer left the rich card: close after the grace period, unless it
 * returns to the card or its anchor first.
 */
export function releaseTooltip() {
	if (richShownTarget()) {
		scheduleRichClose();
	}
}
/**
 * Hides the tooltip now and drops every pending show and close. The rich
 * card's grace timer, Escape and a leave from a text anchor all end here.
 */
export function hideTooltip() {
	if (scheduledShowFrame) {
		cancelAnimationFrame(scheduledShowFrame);
		scheduledShowFrame = 0;
	}
	cancelRichShow();
	cancelRichClose();
	setActiveTarget(null);
	richShownRef = null;
	arrowPointer.element = null;
	const tip = shownTooltip;
	shownTooltip = null;
	tip?.hide();
}
/*
 * Live update path, shared by content and side changes: when the pointer is on
 * this exact element and its tooltip is up, push the change into the popover
 * so a reactive change shows without a fresh pointer enter. A rich card still
 * inside its open dwell picks the change up when the dwell ends.
 */
function refreshActive(element) {
	if (!shownTooltip || currentActiveTarget() !== element || richOpenTimer) {
		return;
	}
	const content = shownTooltipContent(element);
	if (content) {
		showFor(element, content);
		return;
	}
	hideTooltip();
}
/**
 * Value registry API, used by `behaviors/tooltip.js` (install + applyValue).
 * Pure JS memory. The DOM never holds the content. Updating here is one
 * Map.set, zero DOM mutation, zero invalidation. Reactive changes can flow at
 * any rate.
 * @param {Element} element - The tooltipped element.
 * @returns {string|object} The stored content, or '' when the element has none.
 */
export function getTooltipContent(element) {
	return tooltipContent.get(element) || '';
}
/**
 * Whether the box the cut flag names cuts its text now: the element itself,
 * or any part the selector matches inside it.
 * @param {Element} element - Tooltipped element with the cut flag.
 * @returns {boolean} True while a named box is narrower than its text.
 */
function cutShowsText(element) {
	const selector = tooltipCut.get(element);
	if (!selector) {
		return clipsInline(element);
	}
	const parts = element.querySelectorAll(selector);
	const partCount = parts.length;
	for (let partIndex = 0; partIndex < partCount; partIndex += 1) {
		if (clipsInline(parts[partIndex])) {
			return true;
		}
	}
	return false;
}
/**
 * The content a show sends now. A text tooltip with the cut flag is empty
 * while its box shows all of its text, so that show does what an empty
 * tooltip does. Rich content ignores the flag. Read at show time, after the
 * enter's frame, so the measure sees settled layout.
 * @param {Element} element - Tooltipped element.
 * @returns {string|object} The content to show, or '' for none.
 */
export function shownTooltipContent(element) {
	const content = tooltipContent.get(element) || '';
	if (!content || isRichTooltip(content) || !tooltipCut.has(element)) {
		return content;
	}
	return cutShowsText(element) ? content : '';
}
/**
 * Text of a text tooltip; '' when the element has none or has rich content.
 * @param {Element} element - Tooltipped element.
 * @returns {string} Tooltip text.
 */
export function getTooltipText(element) {
	const content = tooltipContent.get(element);
	return isString(content) ? content : '';
}
export function setTooltipContent(element, value) {
	const content = contentFor(value);
	if (content) {
		tooltipContent.set(element, content);
	} else {
		tooltipContent.delete(element);
	}
	refreshActive(element);
}
export function clearTooltipContent(element) {
	tooltipContent.delete(element);
	if (currentActiveTarget() === element) {
		hideTooltip();
	}
}
/**
 * Side registry API, used by `behaviors/tooltipPlacement.js`. An element
 * with an entry here gets that side ENFORCED (see placeTooltip); one without
 * is placed from the viewport edge, then the automatic top-then-search.
 * @param {Element} element - The tooltipped element.
 * @returns {string} The stored side, or '' when the element has none.
 */
export function getTooltipSide(element) {
	return tooltipSide.get(element) || '';
}
export function setTooltipSide(element, value) {
	const side = value == null || value === false ? '' : String(value);
	if (side) {
		tooltipSide.set(element, side);
	} else {
		tooltipSide.delete(element);
	}
	/* Same live-update path as the content: re-place under the pointer rather
	   than waiting for the next hover, so a reactive side change is visible now. */
	if (tooltipContent.get(element)) {
		refreshActive(element);
	}
}
export function clearTooltipSide(element) {
	tooltipSide.delete(element);
}
/**
 * Read one boolean flag. Missing record and a cleared flag are both off.
 * @param {Element} element - Tooltipped element.
 * @param {string} flag - `arrow` or `verbatim`.
 * @returns {boolean} Whether that flag is on.
 */
function tooltipFlagOn(element, flag) {
	const record = tooltipFlags.get(element);
	return record?.[flag] === true;
}
/**
 * Write one boolean flag. An element with both flags off leaves the map.
 * @param {Element} element - Tooltipped element.
 * @param {string} flag - `arrow` or `verbatim`.
 * @param {boolean} enabled - True turns the flag on.
 * @returns {void}
 */
function writeTooltipFlag(element, flag, enabled) {
	const record = tooltipFlags.get(element);
	if (enabled) {
		if (record) {
			record[flag] = true;
			return;
		}
		tooltipFlags.set(element, {
			[flag]: true,
		});
		return;
	}
	if (!record) {
		return;
	}
	record[flag] = false;
	if (record[ARROW_FLAG] !== true && record[VERBATIM_FLAG] !== true) {
		tooltipFlags.delete(element);
	}
}
/**
 * Re-show the open tooltip after a flag change. A clear does not call this:
 * uninstall drops the flag without pushing a new show.
 * @param {Element} element - Tooltipped element.
 * @returns {void}
 */
function refreshTooltipFlag(element) {
	if (tooltipContent.get(element)) {
		refreshActive(element);
	}
}
/**
 * Whether the element's tooltip draws the follow arrow. Text tooltips only:
 * a rich card scrolls inside its own box and draws none.
 * @param {Element} element - Tooltipped element.
 * @returns {boolean} True when the arrow flag is on.
 */
export function hasTooltipArrow(element) {
	return tooltipFlagOn(element, ARROW_FLAG);
}
/**
 * Turn the follow arrow on or off and refresh an open tooltip. Only `true`
 * turns it on. A clear does not refresh.
 * @param {Element} element - Tooltipped element.
 * @param {boolean} value - True turns the arrow on.
 * @returns {void}
 */
export function setTooltipArrow(element, value) {
	writeTooltipFlag(element, ARROW_FLAG, value === true);
	refreshTooltipFlag(element);
}
/**
 * Drop the follow arrow without refreshing. Uninstall uses this.
 * @param {Element} element - Tooltipped element.
 * @returns {void}
 */
export function clearTooltipArrow(element) {
	writeTooltipFlag(element, ARROW_FLAG, false);
}
/**
 * Whether the element's text tooltip shows the string as written.
 * @param {Element} element - Tooltipped element.
 * @returns {boolean} True when the verbatim flag is on.
 */
export function hasTooltipVerbatim(element) {
	return tooltipFlagOn(element, VERBATIM_FLAG);
}
/**
 * Turn verbatim text on or off and refresh an open tooltip. Only `true`
 * turns it on. A clear does not refresh.
 * @param {Element} element - Tooltipped element.
 * @param {boolean} value - True turns verbatim on.
 * @returns {void}
 */
export function setTooltipVerbatim(element, value) {
	writeTooltipFlag(element, VERBATIM_FLAG, value === true);
	refreshTooltipFlag(element);
}
/**
 * Drop verbatim text without refreshing. Uninstall uses this.
 * @param {Element} element - Tooltipped element.
 * @returns {void}
 */
export function clearTooltipVerbatim(element) {
	writeTooltipFlag(element, VERBATIM_FLAG, false);
}
/**
 * Name the box whose cut the text tooltip waits for, and refresh an open
 * tooltip. '' or true is the element itself; a string is a selector for parts
 * inside it. The behavior turns the off values into a clear.
 * @param {Element} element - Tooltipped element.
 * @param {string|boolean} selector - '' or true for the element, else a selector.
 * @returns {void}
 */
export function setTooltipCut(element, selector) {
	tooltipCut.set(element, selector === true ? '' : String(selector ?? ''));
	refreshTooltipFlag(element);
}
/**
 * Drop the cut flag without refreshing, so the tooltip always shows again.
 * Uninstall uses this.
 * @param {Element} element - Tooltipped element.
 * @returns {void}
 */
export function clearTooltipCut(element) {
	tooltipCut.delete(element);
}
/**
 * The pointer moved over an element with the arrow. Only the active target's
 * moves count: the point is kept for the next show, and an open tooltip moves
 * its tip now.
 * @param {Element} element - The element under the pointer.
 * @param {number} clientX - Pointer x in the viewport.
 * @param {number} clientY - Pointer y in the viewport.
 * @returns {void}
 */
export function followTooltipPointer(element, clientX, clientY) {
	if (currentActiveTarget() !== element || !hasTooltipArrow(element)) {
		return;
	}
	arrowPointer.element = element;
	arrowPointer.clientX = clientX;
	arrowPointer.clientY = clientY;
	shownTooltip?.followPointer(clientX, clientY);
}
/**
 * The show both paths send. Arrow, its last pointer point, and verbatim
 * travel together so a refresh cannot drop a flag the open path set.
 * @param {Element} element - Anchor.
 * @param {string|object} content - Text, or rich content.
 * @returns {object} Arguments for `ui-tooltip.show`.
 */
function showRequest(element, content) {
	const targetRect = element.getBoundingClientRect();
	const arrow = hasTooltipArrow(element);
	let pointer = null;
	if (arrow && arrowPointer.element === element) {
		pointer = {
			clientX: arrowPointer.clientX,
			clientY: arrowPointer.clientY,
		};
	}
	return {
		content,
		side: resolvedSide(element, targetRect),
		targetRect,
		arrow,
		pointer,
		verbatim: hasTooltipVerbatim(element),
	};
}
/*
 * Shared listener objects — DOM `EventListener`-object pattern. The browser
 * calls `obj.handleEvent(event)` with `this=obj`, so the implementation just
 * reads `event.currentTarget` (the element the listener is attached to). Two
 * singletons referenced by every tagged element's two registrations.
 */
/**
 * Make `element` the active tooltip target and schedule its show. Text shows
 * next frame. Rich content waits the open dwell. A repeat call on the active
 * text target re-places the tooltip from the element's current rect. A rich
 * card that is already open for this element is not restarted.
 * @param {Element} element - Anchor.
 */
export function showTooltipFor(element) {
	if (!element) {
		return;
	}
	cancelRichClose();
	if (shownTooltip && containsDeep(shownTooltip, element)) {
		return;
	}
	if (richShownTarget() === element) {
		setActiveTarget(element);
		return;
	}
	const moving = currentActiveTarget() === element;
	setActiveTarget(element);
	if (isRichTooltip(tooltipContent.get(element))) {
		if (moving) {
			return;
		}
		scheduleRichShow();
		return;
	}
	cancelRichShow();
	scheduleShow();
}
/**
 * Hide the tooltip only when `element` is the active target. A rich card uses
 * the close grace so the pointer can cross onto it. Any other element is ignored.
 * @param {Element} element - Anchor that is leaving.
 */
export function hideTooltipFor(element) {
	if (currentActiveTarget() !== element) {
		return;
	}
	if (richShownTarget()) {
		cancelRichShow();
		scheduleRichClose();
		return;
	}
	hideTooltip();
}
const enterListener = {
	handleEvent(pointerEvent) {
		showTooltipFor(pointerEvent.currentTarget);
	},
};
const leaveListener = {
	handleEvent(pointerEvent) {
		hideTooltipFor(pointerEvent.currentTarget);
	},
};
/**
 * Public attach/detach API, only ever called from desktop. The behavior
 * in `behaviors/tooltip.js` branches at module load: on touch its install /
 * applyValue methods are static no-op functions, so these are unreachable on
 * hover-incapable devices. No runtime guard needed here.
 */
export function attachTooltip(element) {
	element.addEventListener('pointerenter', enterListener);
	element.addEventListener('pointerleave', leaveListener);
}
export function detachTooltip(element) {
	element.removeEventListener('pointerenter', enterListener);
	element.removeEventListener('pointerleave', leaveListener);
	if (currentActiveTarget() === element || richShownTarget() === element) {
		hideTooltip();
	}
}
/*
 * (No module-load wiring. The page's `<ui-tooltip>` is created lazily on
 * the first hover outside an open modal dialog, via `ensureTooltip()` inside
 * `tooltipFor`. Hover tips have no scroll listener. pointerleave hides when the pointer leaves the
 * anchor. The intersection watch hides when that anchor leaves the
 * viewport, including when it is removed.)
 */
