/**
 * <i0-component name="outline-scroller" tag="ui-outline-scroller" version="1.4.4">
 *
 * NAME: outline-scroller
 * TAG: ui-outline-scroller
 * VERSION: 1.4.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Sticky section nav with scroll-spy. Sections come from items[] or are
 * discovered under target. The active section is the last one whose
 * heading has reached the reading line, read from live positions on a
 * passive, frame-coalesced scroll listener (intersection crossings also
 * trigger). At the end of a scrollable range the last section wins. A
 * click pins that id through the programmatic scroll; the next scroll
 * on the root, or a wheel, touch, or key during the flight, hands the
 * spy back. One bar on the rail marks the section: it rests on the
 * active row and travels to the next row, in step with the scroll, over
 * the last stretch before that section takes over. The rail sits in a
 * ui-scroll-area bound to the room below its top, so a rail taller than
 * the view scrolls and keeps the active row in view. With fewer than
 * two sections no rail is drawn. `rail` false keeps the body and drops
 * the rail and the scroll spy, for a page that shows its outline
 * elsewhere, and the host shows `data-no-rail` then too. Nav items
 * animate in via animate-on-scroll.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-outline-scroller
 *   .state.items=${this.state.items}
 *   @outline-scroller:change=${this.handleSection}>
 *   <article>
 *     <h2 id="intro">Intro</h2>
 *     <h2 id="route">Route</h2>
 *   </article>
 * </ui-outline-scroller>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // outline-scroller:change detail.data is id, index, scroll.
 * // With no target the rail spies its own light DOM, where the article sits.
 * static state = {
 *   section: '',
 *   items: [
 *     {
 *       id: 'intro',
 *       label: 'Intro',
 *     },
 *     {
 *       id: 'route',
 *       label: 'Route',
 *     },
 *   ],
 * };
 * handleSection(domEvent) {
 *   this.state.section = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * outline-scroller:change { id:string, index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-scroll-area
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/scroll-area/index.js';
import {
	bindSlotChange,
	findScrollableAncestor,
	observeAll,
	rafCoalesce,
	rafCoalesceCancel,
	syncSlotPresence,
	WebComponent,
} from 'uwc';
import { MutationWatch } from 'uwc/core/dom/mutationWatch.js';
import { ResizeWatch } from 'uwc/core/dom/resizeWatch.js';
import { scrollKeyTakesOver } from 'uwc/core/dom/scrollRoot.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import {
	hasValue,
	isArray,
	isFalse,
	isFunction,
	isString,
	isTrue,
} from 'uwc/core/utilities.js';
const DEFAULT_SELECTOR = 'h2[id], h3[id]';
const DEFAULT_ROOT_MARGIN = '0px 0px -55% 0px';
const SCROLL_MARGIN = 'var(--outline-scroll-margin, var(--space-4, 0.75rem))';
// The mark travels to the next row over this share of the view's height of scrolling.
const MARK_LEAD = 0.2;
/*
 * How tall the rail may be before it scrolls: its room (--outline-rail-room,
 * from its own top to the bottom of the view, written by syncRailRoom) less
 * the gap it keeps above that bottom. Until the first read it is the view.
 * It never goes under --outline-rail-min: a rail that starts just above the
 * fold would be a sliver, so there it runs past the fold like the page does.
 */
const RAIL_BOUND = 'max(var(--outline-rail-min, 8rem), calc(var(--outline-rail-room, 100dvh) - var(--outline-rail-inset, var(--space-4, 0.75rem))))';
function escapeIdent(value) {
	return globalThis.CSS.escape(value);
}
function headingLevel(element) {
	const tag = element?.localName;
	if (tag === 'h3') {
		return 3;
	}
	if (tag === 'h4') {
		return 4;
	}
	if (tag === 'h5') {
		return 5;
	}
	if (tag === 'h6') {
		return 6;
	}
	return 2;
}
function sectionLabel(element, id) {
	const outlined = element?.getAttribute?.('data-outline-label');
	if (isString(outlined) && outlined.trim() !== '') {
		return outlined.trim();
	}
	const text = element?.textContent;
	if (isString(text) && text.trim() !== '') {
		return text.trim();
	}
	return id;
}
/**
 * The reading line, in px below the top of the scroll view: the bottom edge of
 * the rootMargin band (the spy's reading pane). The default '0px 0px -55% 0px'
 * puts it at 45% of the view. rootMargin is CSS shorthand, so the bottom value
 * is the third of 3–4 parts, else the first.
 * @param {string} rootMargin - The spy's rootMargin.
 * @param {number} height - The scroll view's visible height.
 * @returns {number} Offset of the reading line from the view top.
 */
function readingLineOffset(rootMargin, height) {
	const parts = String(rootMargin || DEFAULT_ROOT_MARGIN).trim().split(/\s+/);
	const bottom = parts.length >= 3 ? parts[2] : parts[0];
	const amount = parseFloat(bottom);
	if (!Number.isFinite(amount)) {
		return height;
	}
	if (bottom.endsWith('%')) {
		return height * (1 + (amount / 100));
	}
	return height + amount;
}
function scrollViewBox(scroller) {
	if (scroller) {
		return {
			top: scroller.getBoundingClientRect().top,
			height: scroller.clientHeight,
		};
	}
	return {
		top: 0,
		height: globalThis.innerHeight,
	};
}
/**
 * True once a scroller that CAN scroll has reached its end, where a short final
 * section can never bring its heading up to the reading line.
 * @param {Element|null} scroller - The scroll root, or null for the document.
 * @returns {boolean} Whether the view sits at the bottom of a scrollable range.
 */
function scrolledToEnd(scroller) {
	const element = scroller ?? globalThis.document.scrollingElement;
	if (!element || element.scrollHeight <= element.clientHeight + 1) {
		return false;
	}
	return element.scrollTop + element.clientHeight >= element.scrollHeight - 2;
}
function scrollMoved(nextOffset, heldOffset) {
	return Math.abs(nextOffset - heldOffset) > 0.5;
}
/**
 * How far the mark has travelled from the active row toward the row that takes
 * over next: 0 at rest on the active row, 1 on arrival. The mark rests for most
 * of a section and travels over its last stretch, the final `lead` px of
 * scrolling before the next section takes over, and never more than the second
 * half of the section. Nothing has been scrolled at the top of a range, so the
 * mark is at rest there however close the next heading is.
 * @param {number} sinceStart - Px scrolled since this section took over.
 * @param {number} untilNext - Px of scrolling left before the next one does.
 * @param {number} lead - Length of the travel stretch, in px.
 * @returns {number} Travel from 0 to 1, eased at both ends.
 */
function markTravel(sinceStart, untilNext, lead) {
	const stretch = Math.min(lead, (Math.max(0, sinceStart) + untilNext) / 2);
	if (!(stretch > 0)) {
		return 0;
	}
	const linear = Math.min(1, Math.max(0, 1 - (untilNext / stretch)));
	return linear * linear * (3 - (2 * linear));
}
function roundTenth(value) {
	return Math.round(value * 10) / 10;
}
function stampScrollMargin(element) {
	if (!element?.style) {
		return;
	}
	if (element.dataset?.outlineScrollMargin === '1') {
		return;
	}
	if (element.style.scrollMarginBlockStart) {
		return;
	}
	const computed = globalThis.getComputedStyle(element).scrollMarginBlockStart;
	if (computed && computed !== '0px') {
		return;
	}
	element.style.scrollMarginBlockStart = SCROLL_MARGIN;
	element.dataset.outlineScrollMargin = '1';
}
function clearScrollMargin(element) {
	if (element?.dataset?.outlineScrollMargin !== '1') {
		return;
	}
	element.style.scrollMarginBlockStart = '';
	element.removeAttribute('data-outline-scroll-margin');
}
export class UIOutlineScroller extends WebComponent {
	static url = import.meta.url;
	static styles = {
		outlineScroller: './index.css',
	};
	static state = {
		items: [],
		target: null,
		selector: DEFAULT_SELECTOR,
		activeId: '',
		position: 'end',
		rootMargin: DEFAULT_ROOT_MARGIN,
		animate: 'animation-fade-in-up',
		// How a click reaches its section: smooth glides there and instant jumps. Any other value glides.
		scrollBehavior: 'smooth',
		// false keeps the body and drops the rail, for a page that shows its outline elsewhere (a layout's aside).
		rail: true,
	};
	spyDispose = null;
	fillingItems = false;
	sectionById = new Map();
	// The resolved scroll root (null = the document) and what the scroll
	// listener is attached to.
	scrollRoot = null;
	scrollTarget = null;
	armedRoot = null;
	armedSelector = '';
	armedMargin = '';
	armedIds = '';
	pinnedId = '';
	pinGeneration = 0;
	pinSettled = false;
	pinSawMotion = false;
	pinLastTop = 0;
	/* True once items were filled from the target, so a later id can extend them. */
	discoveredItems = false;
	sectionScan = false;
	sectionWatch = null;
	// The mark's last written offset and size, so an unchanged frame writes nothing.
	markOffset = -1;
	markSize = -1;
	markArmed = false;
	navWatch = null;
	// The rail's room as last written, in px, so an unchanged frame writes nothing.
	railRoom = -1;
	onConnect() {
		this.observe([
			'items',
			'target',
			'selector',
			'rootMargin',
			'rail',
		], this.onSpyInputs);
		this.observe('position', this.syncHost);
		this.observe([
			'items',
			'rail',
		], this.syncRailFlag);
		// A window that changes height changes the rail's room with no scroll.
		this.delegate('viewport:resize', this.scheduleSpy);
		this.syncHost();
		this.syncRailFlag();
		this.reflectViewport();
		this.applyDeviceMobile();
	}
	/*
	 * A phone can sit in landscape and still read as a wide bucket.
	 * The width bucket is separate, written by reflectViewport.
	 */
	applyDeviceMobile() {
		if (isTrue(this.global.environment?.device?.mobile)) {
			this.setAttribute('data-mobile', '');
			return;
		}
		this.removeAttribute('data-mobile');
	}
	onRendered() {
		this.syncSlotFlags();
	}
	onMount() {
		this.armSpy();
		this.navWatch ??= new ResizeWatch(this, 'onNavResize');
		this.navWatch.observe(this.refs.nav);
		// A rail at its bound keeps its size while the rows inside it move.
		this.navWatch.observe(this.refs.track);
	}
	onDisconnect() {
		this.disarmSpy();
		this.sectionWatch?.disconnect();
		this.navWatch?.disconnect();
		this.discoveredItems = false;
		this.markOffset = -1;
		this.markSize = -1;
		this.markArmed = false;
		this.railRoom = -1;
		this.removeAttribute('data-mark-ready');
	}
	onSpyInputs(_next, _prev, changedPath) {
		if (this.fillingItems) {
			return;
		}
		if (!this.isMounted) {
			return;
		}
		/*
		 * A deep write whose path ends in `.active` is not a spy input.
		 * Re-arming here retriggers intersection observation.
		 */
		if (isString(changedPath) && changedPath.endsWith('.active')) {
			return;
		}
		this.armSpy();
	}
	syncHost() {
		const position = this.state.position === 'start' ? 'start' : 'end';
		this.dataset.position = position;
		const activeId = this.state.activeId;
		if (isString(activeId) && activeId !== '') {
			this.dataset.active = activeId;
			return;
		}
		this.dataset.active = '';
	}
	/*
	 * A rail with fewer than two rows has nothing to move between, and rail
	 * false drops it on purpose. The host says so, and the sheet drops the nav
	 * and gives the body the row.
	 */
	syncRailFlag() {
		const items = this.state.items;
		this.toggleAttribute('data-no-rail', this.state.rail === false || !(isArray(items) && items.length > 1));
	}
	syncSlotFlags() {
		bindSlotChange(this, this.refs.body_slot);
		syncSlotPresence(this, this.refs.body_slot, this.refs.body_wrap, 'data-has-body');
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'slotchange': {
				this.onSlotChange();
				break;
			}
			case 'scroll': {
				this.onScroll();
				break;
			}
			case 'scrollend': {
				this.markPinSettled();
				break;
			}
			case 'wheel': {
				this.releasePin();
				break;
			}
			case 'touchmove': {
				this.releasePin();
				break;
			}
			case 'keydown': {
				this.onScrollKey(domEvent);
				break;
			}
			default: {
				break;
			}
		}
	}
	onSlotChange() {
		this.syncSlotFlags();
		if (this.isMounted) {
			this.armSpy();
		}
	}
	resolveRoot() {
		const target = this.state.target;
		if (target && target.nodeType === 1) {
			return target;
		}
		return this;
	}
	/*
	 * An author's items name the sections to spy on. A list this component
	 * discovered is looked up again with the discovery selector, so a page that
	 * swaps its sections for others is found in full, not narrowed to the ids
	 * the two lists share.
	 */
	sectionSelector() {
		const items = this.state.items;
		if (this.authorItems()) {
			const parts = [];
			const count = items.length;
			for (let index = 0; index < count; index += 1) {
				const id = items[index]?.id;
				if (isString(id) && id !== '') {
					parts.push(`#${escapeIdent(id)}`);
				}
			}
			if (parts.length > 0) {
				return parts.join(',');
			}
		}
		const selector = this.state.selector;
		if (isString(selector) && selector !== '') {
			return selector;
		}
		return DEFAULT_SELECTOR;
	}
	indexSection(element) {
		const id = element?.id;
		if (!isString(id) || id === '') {
			return;
		}
		this.sectionById.set(id, element);
		stampScrollMargin(element);
	}
	/*
	 * An author-supplied items list is the outline. A list this component
	 * discovered can still grow: the first query often runs before the
	 * sections have ids.
	 */
	authorItems() {
		if (this.discoveredItems === true) {
			return false;
		}
		const current = this.state.items;
		return isArray(current) && current.length > 0;
	}
	fillItemsFromSections() {
		if (this.authorItems()) {
			return;
		}
		const next = [];
		const discovered = Array.from(this.sectionById);
		const count = discovered.length;
		for (let index = 0; index < count; index += 1) {
			const pair = discovered[index];
			const id = pair[0];
			const element = pair[1];
			next.push({
				id,
				label: sectionLabel(element, id),
				level: headingLevel(element),
				active: false,
			});
		}
		if (next.length === 0) {
			return;
		}
		const ids = [];
		const nextCount = next.length;
		for (let index = 0; index < nextCount; index += 1) {
			ids.push(next[index].id);
		}
		if (ids.join('\n') === this.sectionIdsKey()) {
			return;
		}
		this.discoveredItems = true;
		this.fillingItems = true;
		this.state.items = next;
		this.fillingItems = false;
	}
	sectionIdsKey() {
		const items = this.state.items;
		if (!isArray(items) || items.length === 0) {
			return '';
		}
		const ids = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const id = items[index]?.id;
			if (isString(id) && id !== '') {
				ids.push(id);
			}
		}
		return ids.join('\n');
	}
	armSpy() {
		// With its rail off the outline shows elsewhere, so nothing here spies.
		if (this.state.rail === false) {
			this.disarmSpy();
			return;
		}
		const root = this.resolveRoot();
		const selector = this.sectionSelector();
		const rootMargin = this.state.rootMargin || DEFAULT_ROOT_MARGIN;
		const idsKey = this.sectionIdsKey();
		if (
			this.spyDispose &&
			this.armedRoot === root &&
			this.armedSelector === selector &&
			this.armedMargin === rootMargin &&
			this.armedIds === idsKey
		) {
			return;
		}
		this.disarmSpy();
		if (!root || !selector) {
			return;
		}
		this.armedRoot = root;
		this.armedSelector = selector;
		this.armedMargin = rootMargin;
		this.armedIds = idsKey;
		const scrollRoot = findScrollableAncestor(root, {
			requireOverflow: false,
		});
		this.scrollRoot = scrollRoot;
		this.scrollTarget = scrollRoot ?? globalThis;
		this.scrollTarget.addEventListener('scroll', this, {
			passive: true,
		});
		this.scrollTarget.addEventListener('scrollend', this);
		this.scrollTarget.addEventListener('wheel', this, {
			passive: true,
		});
		this.scrollTarget.addEventListener('touchmove', this, {
			passive: true,
		});
		globalThis.addEventListener('keydown', this);
		this.spyDispose = observeAll(root, selector, {
			root: scrollRoot,
			rootMargin,
			threshold: 0,
			once: false,
			applyStyles: false,
			thisArg: this,
			onEnter: this.handleSectionEnter,
			onLeave: this.handleSectionLeave,
			onDiscover: this.indexSection,
		});
		this.fillItemsFromSections();
		this.scheduleSpy();
		this.watchSections(root);
	}
	/*
	 * A warm connect mounts this scroller before the page's sections
	 * render, so the first query sees no ids. The id attribute lands
	 * on the next turn. Watch the target and look again.
	 */
	watchSections(root) {
		if (this.authorItems()) {
			this.sectionWatch?.disconnect();
			return;
		}
		this.sectionWatch ??= new MutationWatch(this, 'onSectionsChanged');
		this.sectionWatch.disconnect();
		this.sectionWatch.observe(root, {
			subtree: true,
			childList: true,
			attributes: true,
			attributeFilter: ['id'],
		});
	}
	onSectionsChanged() {
		if (this.sectionScan === true || !this.isMounted) {
			return;
		}
		this.sectionScan = true;
		this.armedRoot = null;
		this.armSpy();
		this.sectionScan = false;
	}
	disarmSpy() {
		const dispose = this.spyDispose;
		this.spyDispose = null;
		this.armedRoot = null;
		this.armedSelector = '';
		this.armedMargin = '';
		this.armedIds = '';
		this.clearStampedMargins();
		this.sectionById.clear();
		const target = this.scrollTarget;
		target?.removeEventListener('scroll', this);
		target?.removeEventListener('scrollend', this);
		target?.removeEventListener('wheel', this);
		target?.removeEventListener('touchmove', this);
		globalThis.removeEventListener('keydown', this);
		this.scrollTarget = null;
		this.scrollRoot = null;
		this.pinnedId = '';
		this.pinSettled = false;
		this.pinSawMotion = false;
		this.pinGeneration += 1;
		rafCoalesceCancel(this);
		if (isFunction(dispose)) {
			dispose();
		}
	}
	/*
	 * Crossings of the reading pane are triggers only. The decision reads LIVE
	 * heading positions, because an intersection entry's rect is a snapshot from
	 * the moment it fired and goes stale as soon as the view scrolls on.
	 */
	handleSectionEnter(element) {
		this.indexSection(element);
		this.scheduleSpy();
	}
	handleSectionLeave() {
		this.scheduleSpy();
	}
	scheduleSpy() {
		rafCoalesce(this, this.readView);
	}
	// One frame's read of the view: the rail's room, then the section in it.
	readView() {
		this.syncRailRoom();
		this.pickActive();
	}
	/*
	 * The rail's room: from its own top to the bottom of the scroll view. The
	 * rail is sticky, so its top moves until it sticks, and a view can be
	 * shorter than the rail. The sheet bounds the rail's scroll area by this
	 * (--outline-rail-room). It is written only when it changed: the write
	 * resizes the rail, and that resize schedules this read again.
	 */
	syncRailRoom() {
		const nav = this.refs.nav;
		if (!nav) {
			return;
		}
		const view = scrollViewBox(this.scrollRoot);
		const viewBottom = Math.min(view.top + view.height, globalThis.innerHeight);
		const navTop = Math.max(nav.getBoundingClientRect().top, view.top);
		const room = Math.round(Math.max(0, Math.min(viewBottom - navTop, view.height)));
		if (room === this.railRoom) {
			return;
		}
		this.railRoom = room;
		nav.style.setProperty('--outline-rail-room', `${room}px`);
	}
	onScroll() {
		if (this.pinnedId !== '') {
			if (this.pinSettled) {
				this.releasePin();
				return;
			}
			this.trackPinScroll();
		}
		// A pinned flight still moves the rail's top; the pick itself waits for the pin.
		this.scheduleSpy();
	}
	/*
	 * The active section is the LAST one (items order) whose heading has reached
	 * the reading line. Before the first crosses, the first section. At the end of
	 * a scrollable range, the last section, since a short final section can never
	 * lift its heading to the line. (The old pick, "topmost heading still inside
	 * the pane", switched late while the previous heading lingered in the pane, and
	 * early once it scrolled off the top.)
	 * A click pins its id for the programmatic flight. A wheel, touch, or key
	 * releases it at once. Once the flight has settled, the next scroll on the
	 * root releases it too, so a scrollbar drag hands the spy back. Until that
	 * scroll, a short section resting above the reading line keeps the highlight.
	 */
	pickActive() {
		if (this.pinnedId !== '') {
			return;
		}
		const items = this.state.items;
		if (!isArray(items) || items.length === 0) {
			return;
		}
		const view = scrollViewBox(this.scrollRoot);
		const line = view.top + readingLineOffset(this.state.rootMargin, view.height);
		const atEnd = scrolledToEnd(this.scrollRoot);
		let firstIndex = -1;
		let lastIndex = -1;
		let chosenIndex = -1;
		let chosenTop = 0;
		// The first heading after the chosen one that is still below the line.
		let nextIndex = -1;
		let nextTop = 0;
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const id = items[index]?.id;
			const heading = isString(id) ? this.sectionById.get(id) : null;
			if (!heading) {
				continue;
			}
			if (firstIndex === -1) {
				firstIndex = index;
			}
			lastIndex = index;
			const headingTop = heading.getBoundingClientRect().top;
			if (atEnd || headingTop <= line) {
				chosenIndex = index;
				chosenTop = headingTop;
				nextIndex = -1;
			} else if (nextIndex === -1) {
				nextIndex = index;
				nextTop = headingTop;
			}
		}
		if (chosenIndex === -1) {
			// No heading has reached the line: the first section, with the mark at rest on it.
			chosenIndex = firstIndex;
			nextIndex = -1;
		}
		if (chosenIndex === -1) {
			return;
		}
		this.activate(items[chosenIndex].id, false);
		let targetIndex = -1;
		let travel = 0;
		const scrollTop = this.pinScrollTopNow();
		const room = this.scrollRangeNow() - scrollTop;
		if (nextIndex !== -1 && room > 0) {
			const untilNext = nextTop - line;
			// A next heading the range ends before: the last section takes over at the end instead.
			const reachable = untilNext <= room;
			targetIndex = reachable ? nextIndex : lastIndex;
			travel = markTravel(Math.min(line - chosenTop, scrollTop), reachable ? untilNext : room, view.height * MARK_LEAD);
		}
		this.placeMark(chosenIndex, targetIndex, travel);
	}
	// The furthest the scroll root can scroll, in px.
	scrollRangeNow() {
		const element = this.scrollRoot ?? globalThis.document.scrollingElement;
		if (!element) {
			return 0;
		}
		return Math.max(0, element.scrollHeight - element.clientHeight);
	}
	/*
	 * The mark is one bar on the rail. It rests on the active row and, over the
	 * last stretch of scrolling before the next section takes over, travels to
	 * that section's row in step with the scroll, so it arrives as the
	 * highlight moves. A click, the ends of the range and reduced motion put it
	 * on the row itself. The offset and the size are custom properties on the
	 * nav; the sheet eases between them.
	 */
	placeMark(index, targetIndex, travel) {
		const nav = this.refs.nav;
		const rows = this.list('items');
		const row = rows?.at(index);
		if (!nav || !row) {
			return;
		}
		let offset = row.offsetTop;
		let size = row.offsetHeight;
		const targetRow = travel > 0 && !prefersReducedMotion() ? rows.at(targetIndex) : null;
		if (targetRow) {
			offset += (targetRow.offsetTop - offset) * travel;
			size += (targetRow.offsetHeight - size) * travel;
		}
		offset = roundTenth(offset);
		size = roundTenth(size);
		if (offset === this.markOffset && size === this.markSize) {
			return;
		}
		this.markOffset = offset;
		this.markSize = size;
		nav.style.setProperty('--outline-mark-offset', `${offset}px`);
		// The bar is one pixel tall, so its scale is the row's height in pixels.
		nav.style.setProperty('--outline-mark-scale', String(size));
		this.armMark();
	}
	// The first placement lands without a transition; the ones after it ease.
	async armMark() {
		if (this.markArmed) {
			return;
		}
		this.markArmed = true;
		await this.nextFrame();
		if (this.markArmed && this.isConnected) {
			this.setAttribute('data-mark-ready', '');
		}
	}
	// The rows moved without a scroll (a resize, a font, the rail shown again).
	onNavResize() {
		if (this.pinnedId !== '') {
			this.placeMark(this.itemIndexOf(this.pinnedId), -1, 0);
			return;
		}
		this.scheduleSpy();
	}
	itemIndexOf(id) {
		const items = this.state.items;
		if (!isArray(items)) {
			return -1;
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (items[index]?.id === id) {
				return index;
			}
		}
		return -1;
	}
	activate(id, shouldScroll) {
		if (shouldScroll === true) {
			this.pinClick(id);
			// A click sends the mark straight to its row; the flight does not drag it.
			this.placeMark(this.itemIndexOf(id), -1, 0);
		}
		if (id === this.state.activeId) {
			if (shouldScroll === true) {
				this.scrollToSection(id);
			}
			return;
		}
		this.state.activeId = id;
		this.reapplyRows();
		this.syncHost();
		this.revealRow(id);
		this.emit('outline-scroller:change', {
			id,
			index: this.itemIndexOf(id),
			scroll: shouldScroll === true,
		});
		if (shouldScroll === true) {
			this.scrollToSection(id);
		}
	}
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	// A rail taller than its room scrolls: the row of the section in view is brought into it.
	revealRow(id) {
		const row = this.list('items')?.at(this.itemIndexOf(id));
		if (row) {
			this.refs.rail?.scrollToItem(row, 'nearest');
		}
	}
	/*
	 * Paint for one nav row. The list merges it onto a copy and does not
	 * write the item. activeId is the selection.
	 */
	rowState(item) {
		return {
			active: item?.id === this.state.activeId,
		};
	}
	scrollToSection(id) {
		const section = this.sectionById.get(id);
		if (!section || !isFunction(section.scrollIntoView)) {
			return;
		}
		section.scrollIntoView({
			block: 'start',
			behavior: this.sectionScrollBehavior(),
		});
	}
	// Reduced motion always jumps, whatever scrollBehavior says.
	sectionScrollBehavior() {
		if (this.state.scrollBehavior === 'instant' || prefersReducedMotion()) {
			return 'instant';
		}
		return 'smooth';
	}
	clearStampedMargins() {
		const sections = Array.from(this.sectionById.values());
		const count = sections.length;
		for (let index = 0; index < count; index += 1) {
			clearScrollMargin(sections[index]);
		}
	}
	pinScrollTopNow() {
		const root = this.scrollRoot;
		if (root) {
			return root.scrollTop;
		}
		const element = globalThis.document.scrollingElement;
		if (element) {
			return element.scrollTop;
		}
		return 0;
	}
	pinClick(id) {
		this.pinGeneration += 1;
		this.pinnedId = id;
		this.pinSettled = false;
		this.pinSawMotion = false;
		this.pinLastTop = this.pinScrollTopNow();
	}
	/*
	 * Motion marks the flight as started. scrollend after that motion marks
	 * the flight done. The pin stays until the next scroll on the root, so a
	 * short section does not flip off at rest.
	 */
	trackPinScroll() {
		if (this.pinnedId === '' || this.pinSettled) {
			return;
		}
		const nextOffset = this.pinScrollTopNow();
		if (!scrollMoved(nextOffset, this.pinLastTop)) {
			return;
		}
		this.pinSawMotion = true;
		this.pinLastTop = nextOffset;
	}
	markPinSettled() {
		if (this.pinnedId === '' || this.pinSettled || this.pinSawMotion === false) {
			return;
		}
		this.pinSettled = true;
	}
	releasePin() {
		if (this.pinnedId === '') {
			return;
		}
		this.pinnedId = '';
		this.pinSettled = false;
		this.pinSawMotion = false;
		this.pinGeneration += 1;
		if (this.isConnected) {
			this.pickActive();
		}
	}
	onScrollKey(domEvent) {
		if (this.pinnedId === '') {
			return;
		}
		if (domEvent.altKey) {
			return;
		}
		if (domEvent.key === ' ' && this.shadowRoot?.activeElement?.localName === 'button') {
			return;
		}
		if (!scrollKeyTakesOver(domEvent)) {
			return;
		}
		this.releasePin();
	}
	handleItemClick(_domEvent, item) {
		const id = item?.id;
		if (!isString(id) || id === '') {
			return;
		}
		this.activate(id, true);
	}
	navRow(item) {
		const level = hasValue(item?.level) ? item.level : 2;
		if (isFalse(this.state.animate)) {
			return this.partial`
				<button type="button" class="outline-link" data-hover=${'ink'}
					data-id=${item?.id || ''}
					data-level=${level}
					aria-current=${item?.active === true ? 'location' : 'false'}
					@click=${this.handleItemClick}>
					${item?.label || item?.id || ''}
				</button>`;
		}
		return this.partial`
			<button type="button" class="outline-link" data-hover=${'ink'}
				data-id=${item?.id || ''}
				data-level=${level}
				animate-on-scroll=${this.state.animate}
				aria-current=${item?.active === true ? 'location' : 'false'}
				@click=${this.handleItemClick}>
				${item?.label || item?.id || ''}
			</button>`;
	}
	navPosition() {
		return this.state.position === 'start' ? 'start' : 'end';
	}
	render() {
		this.html`
			<div class="outline-body" #body_wrap>
				<slot #body_slot></slot>
			</div>
			<nav class="outline-nav" #nav
				data-position=${this.navPosition}
				aria-label=${'On this page'}>
				<ui-scroll-area class="outline-rail" #rail
					.state.maxHeight=${RAIL_BOUND}
					.state.adaptiveFade=${true}
					.state.scrollbar=${'none'}
					.state.itemSelector=${'.outline-link'}>
					<div class="outline-track" #track data-direction=${'column'} data-gap=${'xs'}>
						<span class="outline-mark" aria-hidden="true"></span>
						${this.list('items', this.navRow, {
							rowState: this.rowState,
						})}
					</div>
				</ui-scroll-area>
			</nav>
		`;
	}
}
customElements.define('ui-outline-scroller', UIOutlineScroller);
