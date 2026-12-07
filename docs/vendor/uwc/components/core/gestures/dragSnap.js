/*
	dragSnap — the one drag-to-snap gesture engine.
	A press, a drag along a single axis, a release that snaps a panel between
	two states (open / closed). The global top bar's pulldown handle and the
	sidebar's swipe each carried a private, line-for-line copy of this — same
	constants, same pointer bookkeeping, same velocity/travel snap maths. This
	is the single engine they both compose.
	The pointer lifecycle lives in createPointerDrag: one pointer, document-wide
	move tracking, the move-threshold gate, selectionLock, click-suppression,
	blur/cancel teardown. This module owns the verdict: direction clamp,
	velocity + travel-ratio snap, and the open/closed callbacks. The consumer
	owns the visuals.
*/
import { prefersReducedMotion } from '../environment/mediaQueries.js';
import { createPointerDrag } from './createPointerDrag.js';
/*
 * Snap-animation timing. The engine never animates; it exports these so every
 * consumer animates the settle with one identical curve. CSS reads the same
 * clock as --duration-snap and --ease-spring (core animations.css).
 */
export const SNAP_MS = 320;
export const SNAP_CURVE = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
/**
 * The settle's length right now: SNAP_MS, or 0 under reduced motion, where
 * --duration-snap collapses too. An inline transition outranks a sheet's
 * reduced-motion rule, so a settle written from script reads this instead
 * of SNAP_MS.
 * @returns {number} Milliseconds.
 */
export function snapDuration() {
	return prefersReducedMotion() ? 0 : SNAP_MS;
}
/**
 * The inline transition of a settle: one property on the snap clock and
 * curve, instant under reduced motion.
 * @param {string} [property] - The property that settles.
 * @returns {string} A transition value.
 */
export function snapTransition(property = 'transform') {
	return `${property} ${snapDuration()}ms ${SNAP_CURVE}`;
}
// Gesture-knob defaults — overridable per call through `options`.
// Raw travel before a press becomes a drag.
const DRAG_THRESHOLD_PX = 6;
// Travel fraction (of the snap extent) that flips state.
const SNAP_RATIO = 0.3;
// px/ms that flips state regardless of distance.
const SNAP_VELOCITY = 0.5;
/*
 * `opensToward` → the sign of axis movement that opens the panel. A pulldown
 * opens downward (+y); a right-edge drawer opens leftward (-x).
 */
const OPEN_SIGN = {
	down: 1,
	right: 1,
	up: -1,
	left: -1,
};
function alwaysTrue() {
	return true;
}
function alwaysFalse() {
	return false;
}
function zero() {
	return 0;
}
/**
 * Keep only the part of `raw` that points in `sign`'s direction; the opposite
 * direction reads as zero. This is what locks an opening drag to opening
 * movement and a closing drag to closing movement.
 * @returns {number} the direction-clamped travel.
 */
function keepDirection(raw, sign) {
	return sign * Math.max(0, sign * raw);
}
function axisDelta(session, clientAxis) {
	return clientAxis === 'clientX' ? session.deltaX : session.deltaY;
}
/*
	DragSnap.create(startElement, options) → DragSnap
	options:
	  axis          'x' | 'y'                   — drag axis (default 'y')
	  opensToward   'down'|'up'|'left'|'right'   — which way opens
	                                              (default 'down' / 'right')
	  threshold     px before a press is a drag            (default 6)
	  snapRatio     travel fraction that flips state       (default 0.3)
	  snapVelocity  px/ms that flips state                 (default 0.5)
	  cancelReverts a pointercancel settles to the state the drag started
	                in instead of judging it: the browser took the gesture
	                (a scroll), so the drag decided nothing (default false)
	  enabled(domEvent) → boolean   — gate; vetoes a press    (default true)
	  isOpen() → boolean            — panel state, read at press
	  extent() → px                 — travel span, for `progress` 0..1
	  snapExtent() → px             — denominator of the flip ratio
	                                  (default: `extent`)
	  travel(session) → px          — optional: how far the pointer has gone
	                                  along a path that is not one axis,
	                                  positive toward open. It replaces the
	                                  axis reading, so `axis` and `opensToward`
	                                  go unused and a move in any direction
	                                  clears the threshold
	  onStart(startedOpen, session) — fired once, when the drag clears threshold
	  onMove(progress, delta)       — every tracked move; consumer positions
	  onSettle(shouldOpen)          — release verdict; consumer animates + commits
	Spec callbacks run with the component when opened through `this.dragSnap`.
	`DragSnap.create` leaves the engine as their receiver. `enabled` uses that
	same receiver.
	The controller composes createPointerDrag for press/move/up/cancel/blur
	and files itself under `disposeItem` as `unsubscribe()`. Tear it down with
	`destroy()`.
*/
export class DragSnap {
	#startElement;
	#clientAxis;
	#openSign;
	#threshold;
	#snapRatio;
	#snapVelocity;
	#cancelReverts;
	#isEnabled;
	#isOpen;
	#extent;
	#snapExtent;
	#travel;
	#onStart;
	#onMove;
	#onSettle;
	#pointerDrag = null;
	#delta = 0;
	#startedOpen = false;
	#activeSign = 1;
	#destroyed = false;
	/**
	 * The construction path — prefer this over `new DragSnap()`. Builds the
	 * controller and, when there is a start element, wires its press/click
	 * listeners. A missing element yields an inert controller whose `destroy()`
	 * is a safe no-op.
	 * @param {Element|null} startElement - The element whose press starts the gesture. Missing yields an inert controller.
	 * @param {object} [options] - Axis, thresholds, travel, and the start, move, and settle callbacks.
	 * @param {object|null} [owner] - Receiver for spec callbacks. The prototype method passes the component. Omitted, the engine stays the receiver.
	 * @returns {DragSnap} The wired controller, or an inert one when there is no start element.
	 */
	static create(startElement, options = {}, owner = null) {
		const controller = new DragSnap(startElement, options, owner);
		controller.#listen();
		return controller;
	}
	constructor(startElement, options = {}, owner = null) {
		this.#startElement = startElement || null;
		const axis = options.axis === 'x' ? 'x' : 'y';
		this.#clientAxis = axis === 'x' ? 'clientX' : 'clientY';
		const opensToward = options.opensToward || (axis === 'x' ? 'right' : 'down');
		this.#travel = options.travel || null;
		this.#openSign = OPEN_SIGN[opensToward] ?? 1;
		if (this.#travel) {
			// A path's travel is already signed toward open.
			this.#openSign = 1;
		}
		this.#threshold = options.threshold ?? DRAG_THRESHOLD_PX;
		this.#snapRatio = options.snapRatio ?? SNAP_RATIO;
		this.#snapVelocity = options.snapVelocity ?? SNAP_VELOCITY;
		this.#cancelReverts = options.cancelReverts === true;
		this.#isEnabled = options.enabled || alwaysTrue;
		this.#isOpen = options.isOpen || alwaysFalse;
		this.#extent = options.extent || zero;
		this.#snapExtent = options.snapExtent || this.#extent;
		this.#onStart = options.onStart;
		this.#onMove = options.onMove;
		this.#onSettle = options.onSettle;
		this.callbackOwner = owner ?? null;
	}
	/*
	 * Spec callbacks belong to the component when the prototype method opened
	 * the gesture. A direct create() keeps the engine.
	 */
	specReceiver() {
		return this.callbackOwner ?? this;
	}
	allowEnabled(domEvent) {
		return this.#isEnabled.call(this.specReceiver(), domEvent);
	}
	#listen() {
		let axis = this.#clientAxis === 'clientX' ? 'x' : 'y';
		if (this.#travel) {
			axis = 'both';
		}
		this.#pointerDrag = createPointerDrag(this.#startElement, {
			threshold: this.#threshold,
			axis,
			pointerCapture: false,
			receiver: this,
			enabled: this.allowEnabled,
			onPress: this.handlePress,
			onStart: this.handleStart,
			onMove: this.handleMove,
			onEnd: this.handleEnd,
		});
	}
	/**
	 * Capture open/closed and the opening sign at press, before the threshold.
	 * @returns {void}
	 */
	handlePress() {
		this.#delta = 0;
		const receiver = this.specReceiver();
		this.#startedOpen = this.#isOpen.call(receiver) === true;
		this.#activeSign = this.#startedOpen ? -this.#openSign : this.#openSign;
	}
	/**
	 * Forward the consumer start callback once the press has become a drag.
	 * The session carries the press point, which a path measures from.
	 * @param {object} session - PointerDrag session.
	 * @returns {void}
	 */
	handleStart(session) {
		this.#onStart?.call(this.specReceiver(), this.#startedOpen, session);
	}
	/**
	 * Clamp travel to the opening/closing sign and report progress 0..1.
	 * @param {object} session - PointerDrag session (deltaX/deltaY).
	 * @returns {void}
	 */
	handleMove(session) {
		const receiver = this.specReceiver();
		const raw = this.#travel ? this.#travel.call(receiver, session) : axisDelta(session, this.#clientAxis);
		this.#delta = keepDirection(raw, this.#activeSign);
		const span = this.#extent.call(receiver);
		const progress = span > 0 ? Math.min(1, Math.abs(this.#delta) / span) : 0;
		this.#onMove?.call(receiver, progress, this.#delta);
	}
	/**
	 * Snap verdict on release. Taps (never crossed the threshold) are silent.
	 * With cancelReverts, a pointercancel settles where the drag started.
	 * @param {object} session - PointerDrag session.
	 * @param {Event|null} domEvent - The event that ended it; null on blur.
	 * @returns {void}
	 */
	handleEnd(session, domEvent) {
		if (!session.moved) {
			return;
		}
		const receiver = this.specReceiver();
		if (this.#cancelReverts && domEvent?.type === 'pointercancel') {
			this.#onSettle?.call(receiver, this.#startedOpen);
			return;
		}
		const elapsed = session.elapsed();
		const distance = Math.abs(this.#delta);
		const speed = distance / elapsed;
		const basis = this.#snapExtent.call(receiver);
		const ratio = basis > 0 ? distance / basis : 0;
		const shouldFlip = ratio >= this.#snapRatio || speed >= this.#snapVelocity;
		const shouldOpen = this.#startedOpen ? !shouldFlip : shouldFlip;
		this.#onSettle?.call(receiver, shouldOpen);
	}
	destroy() {
		if (this.#destroyed) {
			return;
		}
		this.#destroyed = true;
		this.#pointerDrag?.destroy();
		this.#pointerDrag = null;
	}
	/**
	 * `disposeItem` calls `.unsubscribe()`. Filing the instance under that name
	 * lets `gestureUnsubs` hold the controller itself, so the call keeps `this`.
	 */
	unsubscribe() {
		this.destroy();
	}
}
/*
	this.dragSnap(startElement, options) — the WebComponent prototype method.
	Same call as DragSnap.create, but the controller is filed in `gestureUnsubs`
	and torn down automatically on disconnect — the auto-cleanup contract that
	`this.dragTrack()`, `this.hotKey()`, and `this.delegate()` already follow. The
	instance itself is filed (not its bare `destroy`) so `disposeItem` invokes
	`.unsubscribe()` with `this` intact.
*/
export function dragSnap(startElement, options) {
	const controller = DragSnap.create(startElement, options, this);
	(this.gestureUnsubs ??= new Set()).add(controller);
	return controller;
}
