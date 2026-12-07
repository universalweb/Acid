/*
 * Keyed-list motion — leaf (no template.js / list.js import).
 * A row the data dropped plays an outro, a row that stays flies from where
 * it was to where it lands, and a row that arrives plays a staggered intro.
 * Opt-in through the list `motion` option. GPU only: transform and opacity
 * through WAAPI and the animations.css classes. Unset motion never constructs
 * this class.
 * Author: Thomas Marchi
 * Date: 2026-10-21
 */
import { animateIn, animateOut } from '../dom/animation.js';
import {
	cancelElementMotion,
	captureRects,
	FLIP_ANIMATION_ID,
	playFlip,
} from '../dom/flip.js';
import { prefersReducedMotion } from '../environment/mediaQueries.js';
import { nextFrame } from '../lifecycle/scheduler.js';
import {
	isElement,
	isFunction,
	isNumber,
	isPromiseLike,
	isString,
	isTrue,
	noValue,
	queueAsyncError,
} from '../utilities.js';
import { viewKeyIndex } from './listView.js';
import { cleanupTemplateNode } from './spot.js';
const STAGGER_INDEX_CAP = 8;
const LEAVE_TIMEOUT_GRACE = 250;
export const LIST_GLIDE_ID = 'uwc-list-glide';
/* In-out keeps the container open through the middle of the outro, then eases it shut. */
const LIST_GLIDE_EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';
/**
 * True when Element can run and report Web Animations. A host without either
 * method cannot play an outro, and a row left in the document would never leave.
 * @returns {boolean} True when Element has animate and getAnimations.
 */
function hasWebAnimations() {
	const prototype = globalThis.Element?.prototype;
	return isFunction(prototype?.animate) && isFunction(prototype?.getAnimations);
}
/**
 * The inline intro delay in milliseconds. Zero when it is missing or not positive.
 * @param {Element} element - A row.
 * @returns {number} Delay in milliseconds.
 */
function delayMilliseconds(element) {
	const parsed = Number.parseFloat(element.style.getPropertyValue('--animation-delay'));
	if (!Number.isFinite(parsed) || parsed <= 0) {
		return 0;
	}
	return parsed;
}
const PACKED_FROM_START = new Set([
	'normal', 'start', 'flex-start', 'stretch',
]);
const LINES_FROM_START = new Set(['start', 'flex-start']);
/**
 * True when holding the box at a block size cannot stretch or move what is in
 * it. A block or flow-root box stacks its children, and so does a single-line
 * column flex box packed from its start: a held size only adds or removes room
 * after the last child. A row that wraps holds too when its lines pack from
 * the block start (`align-content: start`). Grid tracks, stretched or centred
 * flex lines, and a column packed from its end or centre stretch or move
 * their children, so those snap.
 * @param {CSSStyleDeclaration} style - Computed style of the box.
 * @returns {boolean} True when the box may glide.
 */
function holdsBlockSize(style) {
	const display = style.display;
	if (display === 'block' || display === 'flow-root') {
		return true;
	}
	if (display !== 'flex') {
		return false;
	}
	const direction = style.flexDirection;
	if (direction === 'column') {
		return style.flexWrap === 'nowrap' && PACKED_FROM_START.has(style.justifyContent);
	}
	if (direction === 'row' || direction === 'row-reverse') {
		return style.flexWrap === 'wrap' && LINES_FROM_START.has(style.alignContent);
	}
	return false;
}
/**
 * Opt-in outro, FLIP, and intro for one list spot.
 * @returns {*} The key whose row is the element, or undefined when the map has none.
 */
function keyForRow(keyMap, element) {
	if (!keyMap) {
		return undefined;
	}
	let found;
	keyMap.forEach((row, key) => {
		if (row === element) {
			found = key;
		}
	});
	return found;
}
export class ListMotion {
	/**
	 * One list spot and its normalized motion option.
	 * @param {object} spot - The ListSpot that owns the rows.
	 * @param {{enterClass:string|null, leaveClass:string|null, move:boolean, duration:number, stagger:number, when:Function|null}} config - Normalized motion option.
	 */
	constructor(spot, config) {
		this.spot = spot;
		this.config = config;
		this.capturing = false;
		this.firstRects = null;
		this.viewItems = null;
		this.keyFn = null;
		this.viewKeySet = null;
		this.priorViewKeys = null;
		this.leaving = new Map();
		this.pendingLeaves = [];
		this.containerBefore = null;
		// Where the rows' content sat on screen at the capture. See contentOrigin.
		this.originBefore = null;
		this.pendingPlay = false;
		this.playEpoch = 0;
		this.pendingEntering = null;
		this.leavingElements = new WeakSet();
	}
	/**
	 * The keep-test asked to sit this refresh out.
	 * @returns {boolean} True when this refresh should not animate.
	 */
	motionSkipped() {
		if (!isFunction(this.config.when)) {
			return false;
		}
		return !isTrue(this.config.when.call(this.spot.component));
	}
	/**
	 * Snapshot the rows that are on screen before the patch. A failed gate
	 * leaves `capturing` false and the patch behaves as a list with no motion.
	 * @param {Map<*, Element>|null} keyMap - Keyed rows before the patch. Null on the first mount.
	 * @param {Array} viewItems - The full view the refresh is about to render.
	 * @param {Function} keyFn - Key for one view item.
	 * @returns {void}
	 */
	capture(keyMap, viewItems, keyFn) {
		if (noValue(keyMap) || isTrue(prefersReducedMotion()) || !hasWebAnimations() || this.motionSkipped()) {
			this.stopRunningMotion();
			return;
		}
		this.flushPendingPlay();
		this.priorViewKeys = this.viewKeySet;
		this.viewKeySet = null;
		this.capturing = true;
		this.firstRects = captureRects([...keyMap.values()]);
		this.originBefore = this.contentOrigin();
		this.viewItems = viewItems;
		this.keyFn = keyFn;
		this.rememberContainer();
	}
	/**
	 * Drop a glide and every outro still on screen. A failed keep-test or
	 * reduced motion must not leave a held height or a fading copy beside
	 * the row the next patch inserts.
	 * @returns {void} Nothing.
	 */
	stopRunningMotion() {
		const container = this.glideBox();
		if (container && isFunction(container.getAnimations)) {
			cancelElementMotion(container, LIST_GLIDE_ID);
		}
		this.finishAll();
	}
	/**
	 * Clear the snapshot for one refresh.
	 * @returns {void} Nothing.
	 */
	resetCapture() {
		this.capturing = false;
		this.firstRects = null;
		this.viewKeySet = null;
		this.viewItems = null;
		this.keyFn = null;
		this.containerBefore = null;
		this.originBefore = null;
		this.pendingLeaves.length = 0;
	}
	/**
	 * Where the rows' box puts its content on screen: its border box less its
	 * own scroll. A scroll of this box, or of any scroller around it, moves the
	 * origin and the rows together, so a row read against it only moves when
	 * the list moved it.
	 * @returns {{x:number, y:number}|null} The origin, or null with no box.
	 */
	contentOrigin() {
		const container = this.rowContainer();
		if (!container || !isFunction(container.getBoundingClientRect)) {
			return null;
		}
		const rect = container.getBoundingClientRect();
		return {
			x: rect.left - (container.scrollLeft || 0),
			y: rect.top - (container.scrollTop || 0),
		};
	}
	/**
	 * How far a scroll carried the rows' content since the capture. A reader
	 * scrolling, or the window holding its rows in place, between the capture
	 * and the play is not a move.
	 * @returns {{x:number, y:number}} Pixels to add to a rect read at the capture.
	 */
	originShift() {
		const before = this.originBefore;
		const now = before ? this.contentOrigin() : null;
		if (!now) {
			return {
				x: 0,
				y: 0,
			};
		}
		return {
			x: now.x - before.x,
			y: now.y - before.y,
		};
	}
	/**
	 * The capture's rects, carried by the scroll since it.
	 * @param {Map<Element, DOMRect>} rects - Rects read at the capture.
	 * @returns {Map<Element, {left:number, top:number, width:number, height:number}>} The rects the FLIP starts from.
	 */
	scrolledRects(rects) {
		const shift = this.originShift();
		if (!rects || (shift.x === 0 && shift.y === 0)) {
			return rects;
		}
		const moved = new Map();
		rects.forEach((rect, element) => {
			moved.set(element, {
				left: rect.left + shift.x,
				top: rect.top + shift.y,
				width: rect.width,
				height: rect.height,
			});
		});
		return moved;
	}
	/**
	 * The element the rows are children of. An anchored list shares its parent
	 * with the statics around the comment range.
	 * @returns {Element|null} The row parent, or null when it is not an element.
	 */
	rowContainer() {
		const spot = this.spot;
		const container = spot.anchored ? spot.startComment?.parentNode : spot.element;
		if (!isElement(container)) {
			return null;
		}
		return container;
	}
	/**
	 * The box whose block size glides. A list glides the element its rows are
	 * children of. A virtual list pads that element out to the whole view, so
	 * it glides the scroll box its owner named instead, and a virtual list
	 * that scrolls with the page does not glide.
	 * @returns {Element|null} The box, or null when nothing glides.
	 */
	glideBox() {
		if (!this.spot.virtual) {
			return this.rowContainer();
		}
		return this.spot.virtualController?.declaredScrollRoot() ?? null;
	}
	/**
	 * Block size before the patch. A glide already running is sampled at its
	 * current animated size, then cancelled, so the next glide starts there.
	 * Only that glide is cancelled: this container can be a row of an outer
	 * list, and that list's FLIP has to keep running.
	 * @returns {void} Nothing.
	 */
	rememberContainer() {
		const container = this.glideBox();
		if (!container) {
			this.containerBefore = null;
			return;
		}
		this.containerBefore = getComputedStyle(container).blockSize;
		if (isFunction(container.getAnimations)) {
			cancelElementMotion(container, LIST_GLIDE_ID);
		}
	}
	/**
	 * Block size after outros are pinned out of flow, and whether the box can
	 * be held at a size without stretching what is in it.
	 * @returns {{container:Element, blockSize:string, holds:boolean}|null} The post-patch sample, or null.
	 */
	sampleContainer() {
		const container = this.glideBox();
		if (!container) {
			return null;
		}
		const style = getComputedStyle(container);
		return {
			container,
			blockSize: style.blockSize,
			holds: holdsBlockSize(style),
		};
	}
	/**
	 * Keys of the full view, built once per capture. A virtual row that only
	 * fell out of the window is still in this set and is not leaving the data.
	 * @param {*} key - Row key.
	 * @returns {boolean} True when the key is still in the full view.
	 */
	viewHas(key) {
		if (!this.viewKeySet) {
			const viewKeySet = new Set();
			const viewItems = this.viewItems;
			const keyFn = this.keyFn;
			if (viewItems && isFunction(keyFn)) {
				const viewCount = viewItems.length;
				for (let index = 0; index < viewCount; index++) {
					viewKeySet.add(keyFn(viewItems[index], viewKeyIndex(viewItems, index)));
				}
			}
			this.viewKeySet = viewKeySet;
		}
		return this.viewKeySet.has(key);
	}
	/**
	 * Keep a dropped row connected for its outro. False means the caller removes it now.
	 * @param {*} key - Row key.
	 * @param {Element} element - The row.
	 * @param {*} item - The item the row was showing.
	 * @returns {boolean} True when the row stays for the outro.
	 */
	leave(key, element, item) {
		if (!this.config.leaveClass) {
			return false;
		}
		if (!element?.isConnected) {
			return false;
		}
		if (this.spot.virtual && this.viewHas(key)) {
			return false;
		}
		const first = this.firstRects ? this.firstRects.get(element) ?? null : null;
		if (!first) {
			return false;
		}
		const record = {
			key,
			element,
			item,
			first,
			timer: 0,
			saved: null,
			introReversal: null,
			reclaimed: false,
			done: false,
		};
		this.leaving.set(key, record);
		this.leavingElements.add(element);
		this.pendingLeaves.push(record);
		return true;
	}
	/**
	 * A key that left and came back before the outro finished. The same element
	 * flies from where it is showing now.
	 * @param {*} key - Row key.
	 * @returns {{element:Element, item:*}|null} The row and the item it was showing, or null.
	 */
	reclaim(key) {
		const record = this.leaving.get(key);
		if (!record) {
			return null;
		}
		if (!record.element.isConnected) {
			this.finishLeave(record);
			return null;
		}
		this.leaving.delete(key);
		record.reclaimed = true;
		if (record.timer) {
			clearTimeout(record.timer);
			record.timer = 0;
		}
		const element = record.element;
		this.leavingElements.delete(element);
		if (this.firstRects && isFunction(element.getBoundingClientRect)) {
			this.firstRects.set(element, element.getBoundingClientRect());
		}
		const intro = record.introReversal;
		if (intro && isFunction(intro.reverse)) {
			intro.reverse();
			this.restoreLeave(record, true);
			return {
				element,
				item: record.item,
			};
		}
		const reversed = this.reverseOutro(element);
		this.restoreLeave(record, reversed);
		if (!reversed) {
			if (this.config.leaveClass) {
				element.classList.remove(this.config.leaveClass);
			}
			if (isFunction(element.getAnimations)) {
				cancelElementMotion(element);
			}
		}
		return {
			element,
			item: record.item,
		};
	}
	/**
	 * Play the outro backwards from the frame it has reached. False when no
	 * outro animation is running, and the caller cancels instead.
	 * @param {Element} element - The row coming back.
	 * @returns {boolean} True when a CSS outro was reversed.
	 */
	reverseOutro(element) {
		const animation = this.outroAnimation(element);
		if (!animation || !isFunction(animation.reverse)) {
			return false;
		}
		animation.reverse();
		this.followReverse(element, animation).catch(queueAsyncError);
		return true;
	}
	/**
	 * The CSS outro on `element`, not a FLIP or a glide. The last CSS
	 * animation is the outro: the intro class is already off.
	 * @param {Element} element - The row.
	 * @returns {Animation|null} The outro, or null.
	 */
	outroAnimation(element) {
		if (!this.config.leaveClass || !element.classList.contains(this.config.leaveClass)) {
			return null;
		}
		if (!isFunction(element.getAnimations)) {
			return null;
		}
		const animations = element.getAnimations();
		const count = animations.length;
		let outro = null;
		for (let index = 0; index < count; index++) {
			const animation = animations[index];
			if (animation.id === FLIP_ANIMATION_ID || animation.id === LIST_GLIDE_ID) {
				continue;
			}
			if (isString(animation.animationName) && animation.animationName !== '') {
				outro = animation;
			}
		}
		return outro;
	}
	/**
	 * Drop the leave class once the reversal settles. A row that left again
	 * keeps the class its new outro is using.
	 * A cancelled reversal rejects; that is the row moving on, not a failure
	 * to report. Any other rejection is surfaced.
	 * @param {Element} element - The reclaimed row.
	 * @param {Animation} animation - The reversed outro.
	 * @returns {Promise<void>} Resolves when the class has been reconciled.
	 */
	async followReverse(element, animation) {
		try {
			await animation.finished;
		} catch (reverseError) {
			if (reverseError?.name !== 'AbortError') {
				queueAsyncError(reverseError);
			}
		}
		if (this.leavingElements.has(element)) {
			return;
		}
		this.dropLeaveStyle(element);
	}
	/**
	 * Remove the outro class and the timing variables that drove it.
	 * @param {Element} element - The row.
	 * @returns {void} Nothing.
	 */
	dropLeaveStyle(element) {
		if (this.config.leaveClass) {
			element.classList.remove(this.config.leaveClass);
		}
		element.style.removeProperty('--animation-duration');
		element.style.removeProperty('--animation-delay');
	}
	/**
	 * Put back the inline values the outro pin wrote, including `inert`.
	 * @param {{element:Element, saved:object|null}} record - Leaving row.
	 * @param {boolean} [keepTiming] - Leave the duration in place while an outro reverses.
	 * @returns {void}
	 */
	restoreLeave(record, keepTiming) {
		const saved = record.saved;
		const element = record.element;
		if (saved) {
			if (Object.hasOwn(saved, 'position')) {
				element.style.position = saved.position;
				element.style.top = saved.top;
				element.style.left = saved.left;
				element.style.margin = saved.margin;
				element.style.boxSizing = saved.boxSizing;
				element.style.inlineSize = saved.inlineSize;
				element.style.blockSize = saved.blockSize;
				element.style.pointerEvents = saved.pointerEvents;
			}
			element.inert = saved.inert;
			record.saved = null;
		} else {
			element.inert = false;
		}
		if (keepTiming === true) {
			return;
		}
		element.style.removeProperty('--animation-duration');
		element.style.removeProperty('--animation-delay');
	}
	/**
	 * Split the current key map into rows that stayed and rows that arrived.
	 * @param {Array<Element>} retained - Rows that were on screen before the patch.
	 * @param {Array<Element>} entering - Rows that arrived with this patch.
	 * @returns {void} Nothing.
	 */
	collectRows(retained, entering) {
		const keyMap = this.spot.keyMap;
		const firstRects = this.firstRects;
		if (!keyMap || !firstRects) {
			return;
		}
		const elements = [...keyMap.values()];
		const elementCount = elements.length;
		for (let index = 0; index < elementCount; index++) {
			const element = elements[index];
			if (firstRects.has(element)) {
				retained.push(element);
				continue;
			}
			const rowKey = keyForRow(keyMap, element);
			if (this.priorViewKeys && this.priorViewKeys.has(rowKey)) {
				continue;
			}
			entering.push(element);
		}
	}
	/**
	 * Pin in-flow outros, then start them. Reads are batched ahead of the writes
	 * that depend on them so one row is never measured under its own pin.
	 * @returns {void}
	 */
	startLeaves() {
		const pending = this.pendingLeaves;
		const pendingCount = pending.length;
		const active = [];
		for (let index = 0; index < pendingCount; index++) {
			const record = pending[index];
			if (record.done || record.reclaimed) {
				continue;
			}
			/*
			 * An intro still inside its delay has never been painted. Removing
			 * it keeps that row from flashing at full opacity. One that has
			 * started keeps playing, backwards, so it does not jump to opacity 1.
			 * Anything else takes the outro.
			 */
			if (this.introUnseen(record.element)) {
				this.finishLeave(record);
				continue;
			}
			const intro = this.runningIntro(record.element);
			if (intro) {
				record.introReversal = intro;
				active.push(record);
				continue;
			}
			this.stripEnter(record.element);
			if (isFunction(record.element.getAnimations)) {
				cancelElementMotion(record.element);
			}
			active.push(record);
		}
		const activeCount = active.length;
		const positions = new Array(activeCount);
		for (let index = 0; index < activeCount; index++) {
			positions[index] = getComputedStyle(active[index].element).position;
		}
		const pinned = [];
		for (let index = 0; index < activeCount; index++) {
			const record = active[index];
			const element = record.element;
			const inFlow = positions[index] !== 'absolute';
			if (inFlow) {
				const first = record.first;
				record.saved = {
					position: element.style.position,
					top: element.style.top,
					left: element.style.left,
					margin: element.style.margin,
					boxSizing: element.style.boxSizing,
					inlineSize: element.style.inlineSize,
					blockSize: element.style.blockSize,
					pointerEvents: element.style.pointerEvents,
					inert: element.inert,
				};
				element.style.position = 'absolute';
				element.style.top = '0';
				element.style.left = '0';
				element.style.margin = '0';
				element.style.boxSizing = 'border-box';
				element.style.inlineSize = `${first?.width ?? 0}px`;
				element.style.blockSize = `${first?.height ?? 0}px`;
				element.style.pointerEvents = 'none';
				pinned.push(record);
			} else {
				record.saved = {
					inert: element.inert,
				};
			}
			element.inert = true;
		}
		const pinnedCount = pinned.length;
		const probes = new Array(pinnedCount);
		for (let index = 0; index < pinnedCount; index++) {
			probes[index] = pinned[index].element.getBoundingClientRect();
		}
		// A scroll since the capture carried the content: the outro stays where its row sat in it.
		const shift = pinnedCount > 0 ? this.originShift() : null;
		for (let index = 0; index < pinnedCount; index++) {
			const record = pinned[index];
			const first = record.first;
			if (!first) {
				continue;
			}
			const probe = probes[index];
			/*
			 * Physical on purpose: a viewport-measured offset from the containing
			 * block's physical origin. The probe is where top/left 0 lands, so the
			 * block can be a grid, a page, or slotted cells.
			 */
			record.element.style.top = `${first.top + shift.y - probe.top}px`;
			record.element.style.left = `${first.left + shift.x - probe.left}px`;
		}
		const duration = this.config.duration;
		const cap = (duration * 2) + LEAVE_TIMEOUT_GRACE;
		for (let index = 0; index < activeCount; index++) {
			const record = active[index];
			if (record.introReversal) {
				record.introReversal.reverse();
			} else {
				record.element.style.setProperty('--animation-duration', `${duration}ms`);
			}
			this.runLeave(record).catch(queueAsyncError);
			record.timer = setTimeout(ListMotion.onLeaveTimeout, cap, this, record);
		}
	}
	/**
	 * The CSS intro still running on `element`. Null when it has not started
	 * or has already finished.
	 * @param {Element} element - A row that is leaving.
	 * @returns {Animation|null} The intro to reverse, or null.
	 */
	runningIntro(element) {
		const enterClass = this.config.enterClass;
		if (!enterClass || !element.classList.contains(enterClass)) {
			return null;
		}
		if (!isFunction(element.getAnimations)) {
			return null;
		}
		const delay = delayMilliseconds(element);
		const animations = element.getAnimations();
		const count = animations.length;
		let intro = null;
		for (let index = 0; index < count; index++) {
			const animation = animations[index];
			if (animation.id === FLIP_ANIMATION_ID || animation.id === LIST_GLIDE_ID) {
				continue;
			}
			if (!isString(animation.animationName) || animation.animationName === '') {
				continue;
			}
			if (animation.playState !== 'running' || !isFunction(animation.reverse)) {
				continue;
			}
			const elapsed = animation.currentTime;
			if (!isNumber(elapsed) || elapsed < delay) {
				continue;
			}
			intro = animation;
		}
		return intro;
	}
	/**
	 * True when the intro class is on and its delay has not elapsed, so the
	 * row has not been seen yet.
	 * @param {Element} element - A row that is leaving.
	 * @returns {boolean} True when the intro is still waiting.
	 */
	introUnseen(element) {
		const enterClass = this.config.enterClass;
		if (!enterClass || !element.classList.contains(enterClass)) {
			return false;
		}
		const delay = delayMilliseconds(element);
		if (delay === 0) {
			return false;
		}
		if (!isFunction(element.getAnimations)) {
			return true;
		}
		const animations = element.getAnimations();
		const count = animations.length;
		if (count === 0) {
			return true;
		}
		let sawClock = false;
		for (let index = 0; index < count; index++) {
			const animation = animations[index];
			if (animation.id === FLIP_ANIMATION_ID || animation.id === LIST_GLIDE_ID) {
				continue;
			}
			const elapsed = animation.currentTime;
			if (!isNumber(elapsed)) {
				continue;
			}
			sawClock = true;
			if (elapsed >= delay) {
				return false;
			}
		}
		return sawClock;
	}
	/**
	 * Take the intro off a row that is about to leave.
	 * @param {Element} element - The row.
	 * @returns {void} Nothing.
	 */
	stripEnter(element) {
		if (this.config.enterClass) {
			element.classList.remove(this.config.enterClass);
		}
		element.style.removeProperty('--animation-delay');
	}
	/**
	 * Put the intro class and its stagger on before any wait. The delay stops
	 * growing past the cap so a long list does not stall its tail. Without the
	 * class, a row would paint at full opacity until the measurement ran.
	 * @param {Array<Element>} entering - Rows that arrived, in DOM order.
	 * @returns {void} Nothing.
	 */
	armEnters(entering) {
		const enterClass = this.config.enterClass;
		if (!enterClass) {
			return;
		}
		const stagger = this.config.stagger;
		const duration = this.config.duration;
		const enterCount = entering.length;
		for (let index = 0; index < enterCount; index++) {
			const element = entering[index];
			if (element.classList.contains(enterClass)) {
				continue;
			}
			const delay = Math.min(index, STAGGER_INDEX_CAP) * stagger;
			element.style.setProperty('--animation-delay', `${delay}ms`);
			element.style.setProperty('--animation-duration', `${duration}ms`);
			element.classList.add(enterClass);
		}
	}
	/**
	 * Start the intro wait. The class and the stagger delay are already on the row.
	 * @param {Array<Element>} entering - Rows that arrived, in DOM order.
	 * @returns {void} Nothing.
	 */
	startEnters(entering) {
		if (!this.config.enterClass) {
			return;
		}
		const enterCount = entering.length;
		for (let index = 0; index < enterCount; index++) {
			this.runEnter(entering[index]).catch(queueAsyncError);
		}
	}
	/**
	 * Mount promises for the rows that arrived. A row with no lifecycle promise
	 * is already mounted. One rejection does not skip the rows still mounting.
	 * @returns {Promise<void>} Resolves when every entering row has settled.
	 */
	enterMounts() {
		const entering = this.pendingEntering;
		const mounts = [];
		if (!entering) {
			return Promise.resolve();
		}
		const enterCount = entering.length;
		for (let index = 0; index < enterCount; index++) {
			const mounted = entering[index].lifecycle?.whenMounted;
			if (isPromiseLike(mounted)) {
				mounts.push(mounted);
			}
		}
		if (mounts.length === 0) {
			return Promise.resolve();
		}
		return Promise.allSettled(mounts);
	}
	/**
	 * Wait for the entering rows, then measure if this play is still the current one.
	 * @param {number} epoch - The play generation that scheduled this wait.
	 * @returns {Promise<void>} Resolves when the wait has been applied or dropped.
	 */
	async followEnterLayout(epoch) {
		await Promise.race([
			this.enterMounts(),
			nextFrame(),
		]);
		this.playIfCurrent(epoch);
	}
	/**
	 * Run a deferred play only when no newer capture or teardown replaced it.
	 * @param {number} epoch - The play generation that scheduled the wait.
	 * @returns {void} Nothing.
	 */
	playIfCurrent(epoch) {
		if (epoch !== this.playEpoch || this.pendingPlay !== true) {
			return;
		}
		this.playMeasured();
	}
	/**
	 * A second capture in the same turn measures the play that has not run yet,
	 * then takes its own snapshot.
	 * @returns {void} Nothing.
	 */
	flushPendingPlay() {
		if (this.pendingPlay !== true) {
			return;
		}
		this.playEpoch += 1;
		this.playMeasured();
	}
	/**
	 * Outro, FLIP, intro. No-op when this refresh did not capture.
	 * Rows that arrive defer the measurement until they mount, or the next
	 * frame, whichever is first. The intro class is already on.
	 * @returns {void} Nothing.
	 */
	play() {
		if (!this.capturing) {
			return;
		}
		const entering = [];
		this.collectRows([], entering);
		this.armEnters(entering);
		this.pendingEntering = entering;
		/*
		 * Outros do not depend on the entering rows' final size. Pinning them
		 * in this turn, before the mount wait, is what a window refresh in
		 * the same frame sees.
		 */
		this.startLeaves();
		this.pendingLeaves.length = 0;
		if (entering.length === 0) {
			this.playMeasured();
			return;
		}
		/*
		 * A new row is connected before its children have rendered, so its box
		 * is still the unfinished one. Wait until each entering row mounts, and
		 * never past the next frame: both happen before that frame paints.
		 * `capturing` drops before that wait so a window refresh does not take
		 * the motion path. The snapshot stays until the measure.
		 */
		// @engram i0://engram/atom/7suiqmy4bsug5umj67h2v3yocv — new rows are not at final size when the patch returns
		this.capturing = false;
		this.pendingPlay = true;
		this.playEpoch += 1;
		this.followEnterLayout(this.playEpoch).catch(queueAsyncError);
	}
	/**
	 * Pin outros, read the settled boxes, then fly, intro, and glide.
	 * @returns {void} Nothing.
	 */
	playMeasured() {
		this.pendingPlay = false;
		const retained = [];
		const entering = [];
		this.collectRows(retained, entering);
		this.armEnters(entering);
		this.pendingEntering = null;
		/*
		 * Outros are already pinned. The sample is the height after that pin
		 * and after entering rows have mounted. The glide starts after the
		 * row FLIP has read its last rects: the first keyframe would
		 * otherwise change those boxes.
		 */
		const containerSample = this.sampleContainer();
		if (this.config.move) {
			playFlip(retained, this.scrolledRects(this.firstRects), {
				durationMs: this.config.duration,
				composite: true,
			});
		}
		this.startEnters(entering);
		this.glideContainer(containerSample);
		this.resetCapture();
	}
	/**
	 * Glide the box between the block size captured before the patch and the
	 * one measured after it. No fill, so nothing is left inline. ui-grid's
	 * host is display:block; the grid is the inner frame.
	 * @param {{container:Element, blockSize:string, holds:boolean}|null} sample - Post-patch box.
	 * @returns {void} Nothing.
	 */
	glideContainer(sample) {
		const before = this.containerBefore;
		if (!sample || noValue(before) || before === sample.blockSize || !sample.holds) {
			return;
		}
		sample.container.animate([
			{
				blockSize: before,
			},
			{
				blockSize: sample.blockSize,
			},
		], {
			duration: this.config.duration,
			easing: LIST_GLIDE_EASE,
			id: LIST_GLIDE_ID,
		});
	}
	/**
	 * Play the outro, or wait out the reversed intro, then drop the row unless it was reclaimed.
	 * @param {{element:Element, key:*, introReversal:Animation|null, done:boolean, reclaimed:boolean}} record - Leaving row.
	 * @returns {Promise<void>} Resolves when the outro has settled.
	 */
	async runLeave(record) {
		if (record.introReversal) {
			try {
				await record.introReversal.finished;
			} catch (reverseError) {
				if (reverseError?.name !== 'AbortError') {
					queueAsyncError(reverseError);
				}
			}
			if (record.reclaimed || record.done) {
				return;
			}
			this.finishLeave(record);
			return;
		}
		await animateOut({
			target: record.element,
			className: this.config.leaveClass,
		});
		this.finishLeave(record);
	}
	/**
	 * Play the intro, then drop the timing custom properties.
	 * @param {Element} element - Entering row.
	 * @returns {Promise<void>} Resolves when the intro has settled.
	 */
	async runEnter(element) {
		await animateIn({
			target: element,
			className: this.config.enterClass,
		});
		if (this.leavingElements.has(element)) {
			return;
		}
		if (this.config.leaveClass && element.classList.contains(this.config.leaveClass)) {
			return;
		}
		element.style.removeProperty('--animation-delay');
		element.style.removeProperty('--animation-duration');
	}
	/**
	 * Cap for an outro whose animation never settles. Extra args carry the instance.
	 * @param {ListMotion} motion - The list motion.
	 * @param {object} record - Leaving row.
	 * @returns {void}
	 */
	static onLeaveTimeout(motion, record) {
		motion.finishLeave(record);
	}
	/**
	 * Remove a row once its outro is done. A second call, or a row that was
	 * reclaimed, does nothing.
	 * @param {{key:*, element:Element, done:boolean, reclaimed:boolean, timer:number}} record - Leaving row.
	 * @returns {void}
	 */
	finishLeave(record) {
		if (record.done || record.reclaimed) {
			return;
		}
		record.done = true;
		if (record.timer) {
			clearTimeout(record.timer);
			record.timer = 0;
		}
		if (this.leaving.get(record.key) === record) {
			this.leaving.delete(record.key);
		}
		this.leavingElements.delete(record.element);
		cleanupTemplateNode(record.element);
		record.element.remove();
	}
	/**
	 * Take the intro class and its timing variables off rows that were armed
	 * and have not played yet.
	 * @param {Array<Element>|null} entering - Rows armed for the pending play.
	 * @returns {void} Nothing.
	 */
	disarmEnters(entering) {
		if (!entering) {
			return;
		}
		const enterClass = this.config.enterClass;
		const enterCount = entering.length;
		for (let index = 0; index < enterCount; index++) {
			const element = entering[index];
			if (enterClass) {
				element.classList.remove(enterClass);
			}
			element.style.removeProperty('--animation-delay');
			if (this.leavingElements.has(element)) {
				continue;
			}
			element.style.removeProperty('--animation-duration');
		}
	}
	/**
	 * Cancel every outro and remove those rows now. Used when the spot unsubscribes.
	 * A play that is still waiting to measure is dropped.
	 * @returns {void} Nothing.
	 */
	finishAll() {
		this.playEpoch += 1;
		this.pendingPlay = false;
		this.disarmEnters(this.pendingEntering);
		this.pendingEntering = null;
		const records = [...this.leaving.values()];
		this.resetCapture();
		const recordCount = records.length;
		for (let recordIndex = 0; recordIndex < recordCount; recordIndex++) {
			const record = records[recordIndex];
			if (isFunction(record.element?.getAnimations)) {
				cancelElementMotion(record.element);
			}
			this.finishLeave(record);
		}
	}
}
