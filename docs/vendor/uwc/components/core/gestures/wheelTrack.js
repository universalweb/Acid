/*
	wheelTrack — the wheel and the trackpad as a drag on one axis.
	Wheel events are one gesture until the wheel has been quiet for quietMs, so
	a trackpad's glide belongs to the swipe that threw it. The gesture's travel
	adds up and settles once, with dragTrack's signs: travel toward the next
	detent is a negative delta and settles +1.
	  follow    onMove follows the travel, up to one detent (extent), the way
	            dragTrack follows a pointer. The gesture settles when the travel
	            reaches the whole detent or the wheel goes quiet: a step once the
	            travel passed stepPx, else 0, so the track springs home.
	  no follow the gesture steps the moment its travel passes stepPx.
	After the settle the rest of the gesture moves nothing. A wheel turned
	mostly across the axis, a pinch (ctrlKey), a wheel a deeper listener
	already claimed (defaultPrevented) and a disabled gesture are left to the
	page.
	With yieldWheel the gesture's first wheel decides who owns it. Over a box
	inside the element that can still scroll that way, the whole gesture is
	that box's until the wheel goes quiet, so a fling that carries a strip to
	its end never carries on into a step; the next gesture, started at the end,
	is the track's. With no step that way (canStep) it is the page's, so a
	swipe past the last detent still reaches the browser.
*/
import { inlineIsRtl } from '../dom/direction.js';
import { SCROLL_EDGE_PX } from '../dom/stripPage.js';
import { scrollsSynthetically } from '../dom/syntheticScroll.js';
import { dropUnsub, isElement } from '../utilities.js';
import { WHEEL_QUIET_MS, wheelPixels } from './wheelDelta.js';
// Travel that steps, in pixels.
const STEP_PX = 48;
function alwaysTrue() {
	return true;
}
function zero() {
	return 0;
}
/**
 * Whether a box can still scroll along an axis the way a wheel turns. Only a
 * box the wheel scrolls counts: overflow auto or scroll, or a box that
 * scrolls in script along that axis, with room left past the edge slop.
 * @param {Element} element - The box.
 * @param {string} axis - 'x' or 'y'.
 * @param {number} delta - The wheel's travel along the axis: above 0 is right or down.
 * @returns {boolean} True while the box has room that way.
 */
function canScrollToward(element, axis, delta) {
	const horizontal = axis === 'x';
	const room = horizontal ? element.scrollWidth - element.clientWidth : element.scrollHeight - element.clientHeight;
	if (room <= SCROLL_EDGE_PX) {
		return false;
	}
	const style = getComputedStyle(element);
	const overflow = horizontal ? style.overflowX : style.overflowY;
	if (overflow !== 'auto' && overflow !== 'scroll' && !scrollsSynthetically(element, axis)) {
		return false;
	}
	const position = horizontal ? element.scrollLeft : element.scrollTop;
	// A right-to-left inline axis counts scrollLeft down from 0, so its range runs from -room to 0.
	const low = horizontal && inlineIsRtl(element) ? -room : 0;
	if (delta > 0) {
		return position < low + room - SCROLL_EDGE_PX;
	}
	return position > low + SCROLL_EDGE_PX;
}
/**
 * Whether a box on a wheel's path, from where it landed up to the element the
 * track listens on, can still scroll that way.
 * @param {WheelEvent} domEvent - The wheel.
 * @param {Element} until - The track's element, the last box asked.
 * @param {string} axis - 'x' or 'y'.
 * @param {number} delta - The wheel's travel along the axis.
 * @returns {boolean} True when a box on the path takes the wheel.
 */
function pathScrollsToward(domEvent, until, axis, delta) {
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index++) {
		const node = path[index];
		if (isElement(node) && canScrollToward(node, axis, delta)) {
			return true;
		}
		if (node === until) {
			return false;
		}
	}
	return false;
}
/*
	WheelTrack.create(element, options) → WheelTrack
	options:
	  axis      'x' | 'y'           — the axis the wheel drives (default 'x')
	  follow    boolean             — onMove follows the travel (default true)
	  stepPx    px                  — travel that steps (default 48)
	  quietMs   ms                  — quiet that ends a gesture (default 220)
	  yieldWheel boolean            — a gesture that starts over a box inside
	                                  the element that can still scroll that
	                                  way is the box's, and one with no step
	                                  that way the page's (default false)
	  enabled(domEvent) → boolean   — gate; a vetoed wheel is the page's
	  extent() → px                 — one detent's span: progress and the follow cap
	  canStep(step) → boolean       — veto a step at an edge (step is -1 | +1)
	  onStart()                     — the gesture's first wheel
	  onMove(delta, progress)       — follow only; delta is SIGNED axis travel
	  onSettle(step)                — once per gesture; -1 | 0 | +1
	Spec callbacks run with the component when opened through `this.wheelTrack`.
	`WheelTrack.create` leaves the engine as their receiver.
*/
export class WheelTrack {
	/**
	 * Build the controller and listen on the element. A missing element yields
	 * an inert controller whose destroy() is a safe no-op.
	 * @param {Element|null} element - The element the wheel turns over.
	 * @param {object} [options] - See the table above.
	 * @param {object|null} [owner] - Receiver for spec callbacks.
	 * @returns {WheelTrack} the wired (or inert) controller.
	 */
	static create(element, options = {}, owner = null) {
		const controller = new WheelTrack(element, options, owner);
		controller.listen();
		return controller;
	}
	static is(source) {
		return source instanceof WheelTrack;
	}
	// The quiet timer's callback. It takes the controller as its argument.
	static onQuiet(track) {
		track.endGesture();
	}
	constructor(element, options = {}, owner = null) {
		this.element = element || null;
		this.axis = options.axis === 'y' ? 'y' : 'x';
		this.follow = options.follow !== false;
		this.stepPx = options.stepPx ?? STEP_PX;
		this.quietMs = options.quietMs ?? WHEEL_QUIET_MS;
		this.yieldWheel = options.yieldWheel === true;
		this.isEnabled = options.enabled || alwaysTrue;
		this.extent = options.extent || zero;
		this.canStep = options.canStep || alwaysTrue;
		this.onStart = options.onStart;
		this.onMove = options.onMove;
		this.onSettle = options.onSettle;
		this.callbackOwner = owner ?? null;
		this.travel = 0;
		this.active = false;
		this.settled = false;
		// True while the gesture belongs to a box on its path, or to the page, from its first wheel until the quiet.
		this.yielding = false;
		this.quietTimer = null;
		this.destroyed = false;
	}
	specReceiver() {
		return this.callbackOwner ?? this;
	}
	listen() {
		this.element?.addEventListener('wheel', this, {
			passive: false,
		});
	}
	/**
	 * One wheel event. A wheel along the axis is claimed and keeps the gesture
	 * alive; once the gesture has settled it only waits out the quiet.
	 * @param {WheelEvent} domEvent - The wheel.
	 * @returns {void}
	 */
	handleEvent(domEvent) {
		const along = this.axis === 'y' ? domEvent.deltaY : domEvent.deltaX;
		const across = this.axis === 'y' ? domEvent.deltaX : domEvent.deltaY;
		if (domEvent.defaultPrevented || domEvent.ctrlKey || Math.abs(along) <= Math.abs(across)) {
			return;
		}
		if (this.yields(domEvent, along)) {
			this.armQuiet();
			return;
		}
		const receiver = this.specReceiver();
		if (!this.isEnabled.call(receiver, domEvent)) {
			return;
		}
		domEvent.preventDefault();
		this.armQuiet();
		if (this.settled) {
			return;
		}
		if (!this.active) {
			this.active = true;
			this.travel = 0;
			this.onStart?.call(receiver);
		}
		this.travel += this.pixels(along, domEvent.deltaMode);
		if (this.follow) {
			this.followTravel(receiver);
			return;
		}
		if (Math.abs(this.travel) >= this.stepPx) {
			this.settle(receiver);
		}
	}
	/*
	 * The first wheel of a gesture the track has not claimed decides, and the
	 * answer holds until the wheel goes quiet: a yielded gesture is never
	 * claimed and adds no travel.
	 */
	yields(domEvent, along) {
		if (!this.yieldWheel || this.active) {
			return false;
		}
		if (!this.yielding) {
			this.yielding = pathScrollsToward(domEvent, this.element, this.axis, along) || !this.canStep.call(this.specReceiver(), along > 0 ? 1 : -1);
		}
		return this.yielding;
	}
	// A wheel that reports pages moves that many detents.
	pixels(delta, deltaMode) {
		return wheelPixels(delta, deltaMode, this.extent.call(this.specReceiver()));
	}
	// The track follows up to one detent, and a whole detent settles at once.
	followTravel(receiver) {
		const span = this.extent.call(receiver);
		if (span > 0) {
			this.travel = Math.max(-span, Math.min(span, this.travel));
		}
		const distance = Math.abs(this.travel);
		const progress = span > 0 ? distance / span : 0;
		this.onMove?.call(receiver, -this.travel, progress);
		if (span > 0 && distance >= span) {
			this.settle(receiver);
		}
	}
	/*
	 * Once per gesture. Wheel travel forward (down, or right) is a drag toward
	 * the next detent, so it settles +1. Short travel and a vetoed step are 0.
	 */
	settle(receiver) {
		this.settled = true;
		let step = 0;
		if (Math.abs(this.travel) >= this.stepPx) {
			const direction = this.travel > 0 ? 1 : -1;
			if (this.canStep.call(receiver, direction)) {
				step = direction;
			}
		}
		this.onSettle?.call(receiver, step);
	}
	armQuiet() {
		globalThis.clearTimeout(this.quietTimer);
		this.quietTimer = globalThis.setTimeout(WheelTrack.onQuiet, this.quietMs, this);
	}
	// The wheel went quiet: a gesture that has not settled settles now, and the next wheel starts a new one.
	endGesture() {
		this.quietTimer = null;
		if (this.active && !this.settled) {
			this.settle(this.specReceiver());
		}
		this.active = false;
		this.settled = false;
		this.yielding = false;
		this.travel = 0;
	}
	destroy() {
		if (this.destroyed) {
			return;
		}
		this.destroyed = true;
		globalThis.clearTimeout(this.quietTimer);
		this.quietTimer = null;
		this.element?.removeEventListener('wheel', this);
		this.element = null;
	}
	/**
	 * `disposeItem` calls `.unsubscribe()`. Filing the instance under that name
	 * lets `gestureUnsubs` hold the controller itself, so the call keeps `this`.
	 * @returns {void}
	 */
	unsubscribe() {
		this.destroy();
	}
}
/*
	this.wheelTrack(element, options) — the WebComponent prototype method. Same
	call as WheelTrack.create, but the controller is filed in `gestureUnsubs`
	and torn down on disconnect, as `this.dragTrack()` is.
*/
export function wheelTrack(element, options) {
	const controller = WheelTrack.create(element, options, this);
	(this.gestureUnsubs ??= new Set()).add(controller);
	return controller;
}
/**
 * Keep one wheel track on an element for an owner that turns the track on and
 * off, or whose render can build a new element: the track it holds while that
 * still listens there, else a new one on the element with the old one
 * dropped, or none for no element. A track the disconnect tore down listens
 * nowhere, so the next mount builds it again.
 * @param {WebComponent} owner - The component that files the track.
 * @param {WheelTrack|null} current - The track the owner holds.
 * @param {Element|null} element - Where the track listens, or null for none.
 * @param {object} options - WheelTrack options. Callbacks run with the owner.
 * @returns {WheelTrack|null} The track on the element, or null.
 */
export function wheelTrackOn(owner, current, element, options) {
	const target = element ?? null;
	if ((current?.element ?? null) === target && current) {
		return current;
	}
	dropUnsub(owner.gestureUnsubs, current);
	return target ? owner.wheelTrack(target, options) : null;
}
