/*
	dragTrack — the drag-to-step gesture engine for a free, multi-detent track.
	Where dragSnap is BINARY (a panel between open/closed, locked to a single
	opening/closing direction), dragTrack is the carousel's mechanic: a track that
	rests on one of N detents and can be dragged EITHER way, settling forward or
	back by a single step or snapping home. Both compose createPointerDrag for
	the pointer lifecycle and differ only in the verdict.
	This module owns the signed free-axis travel and the single-step
	velocity/travel verdict. Timing constants are shared from dragSnap so every
	gesture settles on one identical curve.
*/
import { createPointerDrag } from './createPointerDrag.js';
import { SNAP_CURVE, SNAP_MS } from './dragSnap.js';
export { SNAP_CURVE, SNAP_MS };
// Gesture-knob defaults — overridable per call through `options`.
// Raw travel before a press becomes a drag.
const DRAG_THRESHOLD_PX = 8;
// Travel fraction (of one detent) that commits a step.
const STEP_RATIO = 0.25;
// px/ms fling that commits a step regardless of distance.
const STEP_VELOCITY = 0.4;
/*
 * The share of the pointer's travel a track follows past an end it cannot
 * step beyond, so the end gives like a band instead of stopping dead.
 * ui-carousel and ui-media-stage both pull against it.
 */
export const EDGE_GIVE = 0.35;
function alwaysTrue() {
	return true;
}
function zero() {
	return 0;
}
/*
	DragTrack.create(startElement, options) → DragTrack
	options:
	  axis          'x' | 'y'                    — drag axis (default 'x')
	  threshold     px before a press is a drag             (default 8)
	  stepRatio     travel fraction that commits a step     (default 0.25)
	  stepVelocity  px/ms fling that commits a step          (default 0.4)
	  enabled(domEvent) → boolean  — gate; vetoes a press     (default true)
	  extent() → px                — one detent's span (slide width), for
	                                 `progress` 0..1 and the ratio denominator
	  canStep(step) → boolean      — veto a committed step at an edge
	                                 (step is -1 | +1); default allows all
	  onStart()                    — fired once, when the drag clears threshold
	  onMove(delta, progress)      — every tracked move; `delta` is SIGNED axis
	                                 travel, `progress` is |delta|/extent clamped
	  onSettle(step)               — release verdict; `step` is -1 | 0 | +1
	                                 (0 = snap home). A vetoed step yields 0.
	Spec callbacks run with the component when opened through `this.dragTrack`.
	`DragTrack.create` leaves the engine as their receiver. `enabled` uses that
	same receiver.
	The controller composes createPointerDrag for press/move/up/cancel/blur
	and files itself under `disposeItem` as `unsubscribe()`. Tear it down with
	`destroy()`.
*/
export class DragTrack {
	#startElement;
	#clientAxis;
	#threshold;
	#stepRatio;
	#stepVelocity;
	#isEnabled;
	#extent;
	#canStep;
	#onStart;
	#onMove;
	#onSettle;
	#pointerDrag = null;
	#delta = 0;
	#destroyed = false;
	/**
	 * The construction path — prefer this over `new DragTrack()`. Builds the
	 * controller and, when there is a start element, wires its press/click
	 * listeners. A missing element yields an inert controller whose `destroy()`
	 * is a safe no-op.
	 * @param {Element|null} startElement - The element whose press starts the gesture. Missing yields an inert controller.
	 * @param {object} [options] - Axis, thresholds, and the start, move, and settle callbacks.
	 * @param {object|null} [owner] - Receiver for spec callbacks. The prototype method passes the component. Omitted, the engine stays the receiver.
	 * @returns {DragTrack} The wired controller, or an inert one when there is no start element.
	 */
	static create(startElement, options = {}, owner = null) {
		const controller = new DragTrack(startElement, options, owner);
		controller.#listen();
		return controller;
	}
	constructor(startElement, options = {}, owner = null) {
		this.#startElement = startElement || null;
		const axis = options.axis === 'y' ? 'y' : 'x';
		this.#clientAxis = axis === 'y' ? 'clientY' : 'clientX';
		this.#threshold = options.threshold ?? DRAG_THRESHOLD_PX;
		this.#stepRatio = options.stepRatio ?? STEP_RATIO;
		this.#stepVelocity = options.stepVelocity ?? STEP_VELOCITY;
		this.#isEnabled = options.enabled || alwaysTrue;
		this.#extent = options.extent || zero;
		this.#canStep = options.canStep || alwaysTrue;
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
		this.#pointerDrag = createPointerDrag(this.#startElement, {
			threshold: this.#threshold,
			axis: this.#clientAxis === 'clientY' ? 'y' : 'x',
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
	 * Reset signed travel at press. Threshold and lock live in createPointerDrag.
	 * @returns {void}
	 */
	handlePress() {
		this.#delta = 0;
	}
	/**
	 * Forward the consumer start callback once the press has become a drag.
	 * @returns {void}
	 */
	handleStart() {
		this.#onStart?.call(this.specReceiver());
	}
	/**
	 * Keep signed axis travel. Left is next (+1 on settle); right is previous.
	 * @param {object} session - PointerDrag session (deltaX/deltaY).
	 * @returns {void}
	 */
	handleMove(session) {
		this.#delta = this.#clientAxis === 'clientY' ? session.deltaY : session.deltaX;
		const receiver = this.specReceiver();
		const span = this.#extent.call(receiver);
		const progress = span > 0 ? Math.min(1, Math.abs(this.#delta) / span) : 0;
		this.#onMove?.call(receiver, this.#delta, progress);
	}
	/**
	 * Step verdict on release: -1 | 0 | +1. Taps are silent. A vetoed step is 0.
	 * @param {object} session - PointerDrag session.
	 * @returns {void}
	 */
	handleEnd(session) {
		if (!session.moved) {
			return;
		}
		const elapsed = session.elapsed();
		const distance = Math.abs(this.#delta);
		const speed = distance / elapsed;
		const receiver = this.specReceiver();
		const span = this.#extent.call(receiver);
		const ratio = span > 0 ? distance / span : 0;
		const commit = ratio >= this.#stepRatio || speed >= this.#stepVelocity;
		/*
		 * Dragging the track left (delta < 0) moves toward the NEXT detent (+1);
		 * dragging right (delta > 0) moves toward the PREVIOUS detent (-1).
		 */
		let step = 0;
		if (commit && this.#delta !== 0) {
			const direction = this.#delta < 0 ? 1 : -1;
			if (this.#canStep.call(receiver, direction)) {
				step = direction;
			}
		}
		this.#onSettle?.call(receiver, step);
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
	this.dragTrack(startElement, options) — the WebComponent prototype method.
	Same call as DragTrack.create, but the controller is filed in `gestureUnsubs`
	and torn down automatically on disconnect — the auto-cleanup contract that
	`this.dragSnap()`, `this.hotKey()`, and `this.delegate()` already follow. The
	instance itself is filed (not its bare `destroy`) so `disposeItem` invokes
	`.unsubscribe()` with `this` intact.
*/
export function dragTrack(startElement, options) {
	const controller = DragTrack.create(startElement, options, this);
	(this.gestureUnsubs ??= new Set()).add(controller);
	return controller;
}
