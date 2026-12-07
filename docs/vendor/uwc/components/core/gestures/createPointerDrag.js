/*
	DESCRIPTION: Verdict-free single-pointer drag lifecycle.
	dragSnap (binary open/closed) and dragTrack (multi-detent) share this
	skeleton and differ only in the verdict they compute on release.
	grab-pan is the third member and has no verdict at all — it scrolls
	during the drag, and a release throws the scroller on. Extracting the
	skeleton here is what lets that third member exist without a fourth
	copy of the pointer bookkeeping.
	Owns: one pointer at a time, pointer capture, document-wide move
	tracking (a drag travels off the start element), the move-threshold
	gate that separates a tap from a drag, selectionLock during the press,
		click-suppression after a real drag, blur/cancel teardown, and the
		claim: the innermost drag that accepts a press keeps it from the drags
		around it, and the hand-off: handOff() stops tracking a press without
		settling it, so a gate that arms a press gives it to another engine
		(task-card and task-column hand theirs to DragReorder past 6px). The
		click that press's release makes is still swallowed here.
	Does NOT own: snap/step/open/closed, axis clamping, progress against
	an extent, velocity thresholds. Those stay in the consumer. Raw session
	fields (origin, client, delta, step, elapsed, moved) are the inputs
	those verdicts need.
	Consumers: dragSnap, dragTrack, grab-pan, and the components that call
	this.pointerDrag (slider, knob, color-picker, compare, scheduler-event,
	hover-gallery, task-card, task-column). DragReorder is not this
	skeleton — caller-initiated start(), capture-phase document listeners,
	rAF-coalesced moves, layer-stack cancel, and pointercancel aborts
	instead of settling.
	── USAGE ────────────────────────────────────────────────────────────
	  const drag = createPointerDrag(startElement, {
	    threshold,          // px before a press is a drag (default 6)
	    axis,               // 'x' | 'y' | 'both' (default both; snap/track pass theirs)
	    button,             // 0 | number[] | null (default 0; null = any)
	    pointerCapture,     // default true: taken once the press is a drag
	    capturePhase,       // default false: the document hears the move and the release in its capture phase
	    receiver,           // callback receiver (default: this controller)
	    enabled(domEvent),  // veto a press. Runs with `receiver`.
	    onPress(session, domEvent),
	    onStart(session, domEvent),   // threshold cleared, once
	    onMove(session, domEvent),
	    onEnd(session, domEvent),     // always; session.moved says if dragged
	  });
	  drag.handOff();       // in onStart: the press goes to another drag; no onEnd, its click still swallowed
	  drag.destroy();
	  // In a component: this.pointerDrag(startElement, options), torn down on disconnect.
	─────────────────────────────────────────────────────────────────────
*/
import { isArray, isFunction, isNumber } from '../utilities.js';
import { FlingCatch } from './fling.js';
import { lockSelection, unlockSelection } from './selectionLock.js';
const DRAG_THRESHOLD_PX = 6;
/*
 * The presses a drag has taken, each with the drag that holds it. A press
 * bubbles out from the innermost start element, so the first drag to accept
 * it keeps it, and a drag around it (a page around a carousel, a sheet around
 * a slider track) lets it pass. A drag that arms by its own listeners takes
 * its press through claimPress, and may hold it for a drag further out.
 */
const claimedPresses = new WeakMap();
// The holder of a press a drag took by its own listeners, not a PointerDrag.
const OWN_DRAG = Symbol('own-drag');
function alwaysTrue() {
	return true;
}
function travelOf(deltaX, deltaY, axis) {
	if (axis === 'x') {
		return Math.abs(deltaX);
	}
	if (axis === 'y') {
		return Math.abs(deltaY);
	}
	return Math.hypot(deltaX, deltaY);
}
function buttonAccepted(domEvent, buttonOption) {
	if (domEvent.button === undefined) {
		return true;
	}
	if (buttonOption === null) {
		return true;
	}
	if (isNumber(buttonOption)) {
		return domEvent.button === buttonOption;
	}
	if (!isArray(buttonOption)) {
		return false;
	}
	const count = buttonOption.length;
	for (let index = 0; index < count; index++) {
		if (buttonOption[index] === domEvent.button) {
			return true;
		}
	}
	return false;
}
/**
 * Pointer-drag controller. The instance is the EventListenerObject for
 * every registered event — no per-instance handler closures.
 */
export class PointerDrag {
	/**
	 * Build and wire the controller. A missing start element yields an
	 * inert controller whose `destroy()` is a safe no-op.
	 * @param {Element|null|undefined} startElement - Press target.
	 * @param {object} [options] - threshold, button, pointerCapture, enabled, callbacks.
	 * @returns {PointerDrag} Wired (or inert) controller.
	 */
	static create(startElement, options = {}) {
		const controller = new PointerDrag(startElement, options);
		controller.listen();
		return controller;
	}
	/**
	 * True when `value` is a PointerDrag.
	 * @param {*} value - Candidate.
	 * @returns {boolean} Whether `value` is a PointerDrag.
	 */
	static is(value) {
		return value instanceof PointerDrag;
	}
	constructor(startElement, options = {}) {
		this.startElement = startElement || null;
		this.threshold = isNumber(options.threshold) && options.threshold >= 0 ? options.threshold : DRAG_THRESHOLD_PX;
		this.axis = options.axis === 'x' || options.axis === 'y' ? options.axis : 'both';
		this.button = options.button === undefined ? 0 : options.button;
		this.pointerCapture = options.pointerCapture !== false;
		// The document hears the move and the release ahead of any target that stops them.
		this.capturePhase = options.capturePhase === true;
		this.isEnabled = isFunction(options.enabled) ? options.enabled : alwaysTrue;
		// Every callback runs with this object. Absent, the controller itself is the receiver.
		this.receiver = options.receiver ?? this;
		this.onPress = options.onPress;
		this.onStart = options.onStart;
		this.onMove = options.onMove;
		this.onEnd = options.onEnd;
		this.pointerId = null;
		this.originX = 0;
		this.originY = 0;
		this.clientX = 0;
		this.clientY = 0;
		this.previousX = 0;
		this.previousY = 0;
		this.deltaX = 0;
		this.deltaY = 0;
		this.stepX = 0;
		this.stepY = 0;
		this.startTime = 0;
		this.moved = false;
		this.suppressClick = false;
		// A press given to another drag (handOff): its pointer until it comes up, and the click it makes.
		this.handOffId = null;
		this.handOffCatch = new FlingCatch();
		this.selectionLocked = false;
		this.destroyed = false;
	}
	/**
	 * Elapsed ms since press, floored at 1 so a velocity divide never blows up.
	 * @returns {number} Milliseconds.
	 */
	elapsed() {
		return Math.max(performance.now() - this.startTime, 1);
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'pointerdown': {
				this.onPointerDown(domEvent);
				break;
			}
			case 'pointermove': {
				this.onPointerMove(domEvent);
				break;
			}
			case 'pointerup':
			case 'pointercancel': {
				if (this.handOffId !== null) {
					this.onHandOffEnd(domEvent);
					break;
				}
				this.onPointerEnd(domEvent);
				break;
			}
			/*
			 * Only a capture the start element itself lost ends the drag. A touch is
			 * captured to the element it lands on, and taking the capture for the
			 * drag makes that element lose it: its lostpointercapture bubbles up
			 * here, and read as the drag's own it ended a finger's drag at once.
			 * The original target decides: from inside the start element's shadow
			 * tree, as a separator handle is, the event reads as the host's own.
			 */
			case 'lostpointercapture': {
				if (domEvent.composedPath()[0] === this.startElement) {
					this.onPointerEnd(domEvent);
				}
				break;
			}
			case 'blur': {
				this.onWindowBlur();
				break;
			}
			case 'click':
			case 'auxclick': {
				this.onClick(domEvent);
				break;
			}
			default: {
				break;
			}
		}
	}
	listen() {
		const startElement = this.startElement;
		if (!startElement) {
			return;
		}
		startElement.addEventListener('pointerdown', this);
		startElement.addEventListener('click', this, true);
		startElement.addEventListener('auxclick', this, true);
		if (this.pointerCapture) {
			startElement.addEventListener('lostpointercapture', this);
		}
	}
	// The press is read while it dispatches: the selection lock also vetoes in the tree it landed in.
	startTracking(domEvent) {
		const doc = globalThis.document;
		doc.addEventListener('pointermove', this, this.capturePhase);
		doc.addEventListener('pointerup', this, this.capturePhase);
		doc.addEventListener('pointercancel', this, this.capturePhase);
		globalThis.addEventListener('blur', this);
		lockSelection(domEvent);
		this.selectionLocked = true;
	}
	stopTracking() {
		if (this.pointerId === null) {
			return;
		}
		const pointerId = this.pointerId;
		this.pointerId = null;
		const doc = globalThis.document;
		doc.removeEventListener('pointermove', this, this.capturePhase);
		doc.removeEventListener('pointerup', this, this.capturePhase);
		doc.removeEventListener('pointercancel', this, this.capturePhase);
		globalThis.removeEventListener('blur', this);
		if (this.selectionLocked) {
			unlockSelection();
			this.selectionLocked = false;
		}
		const startElement = this.startElement;
		if (this.pointerCapture && startElement && startElement.hasPointerCapture(pointerId)) {
			startElement.releasePointerCapture(pointerId);
		}
	}
	onPointerDown(domEvent) {
		if (this.destroyed || this.pointerId !== null) {
			return;
		}
		/*
		 * A new press starts with no click to swallow. An engine may send no
		 * click after a release that armed the swallow, and it is then still set
		 * here. Cleared before the gates: the press they refuse (a button inside)
		 * is the one whose click must pass.
		 */
		this.suppressClick = false;
		this.dropHandOff();
		const holder = claimedPresses.get(domEvent);
		if (holder !== undefined && holder !== this) {
			return;
		}
		if (!buttonAccepted(domEvent, this.button)) {
			return;
		}
		if (!this.isEnabled.call(this.receiver, domEvent)) {
			return;
		}
		claimedPresses.set(domEvent, this);
		if (domEvent.button === 1) {
			domEvent.preventDefault();
		}
		this.pointerId = domEvent.pointerId;
		this.originX = domEvent.clientX;
		this.originY = domEvent.clientY;
		this.clientX = this.originX;
		this.clientY = this.originY;
		this.previousX = this.originX;
		this.previousY = this.originY;
		this.deltaX = 0;
		this.deltaY = 0;
		this.stepX = 0;
		this.stepY = 0;
		this.startTime = performance.now();
		this.moved = false;
		this.startTracking(domEvent);
		this.onPress?.call(this.receiver, this, domEvent);
	}
	/*
	 * Take the pointer once the press is a drag. From here its events come to
	 * the start element wherever the pointer goes, the release included, so
	 * the click that follows the release lands here and is swallowed. Not at
	 * the press: a captured press has its click sent here too, and a tap on
	 * anything inside the start element would never reach it. A dispatched
	 * pointer has no active id, and setPointerCapture throws for one.
	 */
	capture(domEvent) {
		const startElement = this.startElement;
		if (this.pointerCapture && startElement && domEvent.isTrusted === true) {
			startElement.setPointerCapture(this.pointerId);
		}
	}
	onPointerMove(domEvent) {
		if (domEvent.pointerId !== this.pointerId) {
			return;
		}
		this.previousX = this.clientX;
		this.previousY = this.clientY;
		this.clientX = domEvent.clientX;
		this.clientY = domEvent.clientY;
		this.stepX = this.clientX - this.previousX;
		this.stepY = this.clientY - this.previousY;
		this.deltaX = this.clientX - this.originX;
		this.deltaY = this.clientY - this.originY;
		if (!this.moved) {
			const travel = travelOf(this.deltaX, this.deltaY, this.axis);
			if (travel <= this.threshold) {
				return;
			}
			this.moved = true;
			this.capture(domEvent);
			this.onStart?.call(this.receiver, this, domEvent);
			// onStart handed the press off: it is no longer this drag's.
			if (this.pointerId === null) {
				return;
			}
		}
		this.onMove?.call(this.receiver, this, domEvent);
	}
	onPointerEnd(domEvent) {
		if (this.pointerId === null) {
			return;
		}
		if (domEvent.pointerId !== undefined && domEvent.pointerId !== this.pointerId) {
			return;
		}
		this.settle(domEvent);
	}
	onWindowBlur() {
		if (this.pointerId === null) {
			return;
		}
		this.settle(null);
	}
	settle(domEvent) {
		const moved = this.moved;
		this.stopTracking();
		/*
		 * Only a release is followed by a click, and that click passes the start
		 * element only when the release reached it: let go over it, or captured.
		 * A swallow armed for a click that never comes would eat a later one,
		 * even one a key sends.
		 */
		this.suppressClick = moved && domEvent?.type === 'pointerup' && domEvent.composedPath().includes(this.startElement);
		this.onEnd?.call(this.receiver, this, domEvent);
	}
	/**
	 * Give the press to another drag: stop tracking it without settling. No
	 * onEnd runs: the drag it goes to owns the moves and the release. The
	 * click that release makes is still this press's, so it is swallowed
	 * when it passes the start element. That drag's drop can take the click's
	 * target out of the document, and then no click comes, so the swallow
	 * also ends on the next task (FlingCatch). Call it from onStart.
	 * @returns {void}
	 */
	handOff() {
		const pointerId = this.pointerId;
		this.stopTracking();
		this.handOffId = pointerId;
		this.handOffCatch.press(true);
		const doc = globalThis.document;
		doc.addEventListener('pointerup', this, true);
		doc.addEventListener('pointercancel', this, true);
	}
	/**
	 * The handed-off press came up or was cancelled. Only a release arms the
	 * swallow; a cancel is followed by no click.
	 * @param {PointerEvent} domEvent - pointerup or pointercancel.
	 * @returns {void}
	 */
	onHandOffEnd(domEvent) {
		if (domEvent.pointerId !== this.handOffId) {
			return;
		}
		this.stopHandOffWatch();
		this.handOffCatch.release(domEvent);
	}
	stopHandOffWatch() {
		if (this.handOffId === null) {
			return;
		}
		this.handOffId = null;
		const doc = globalThis.document;
		doc.removeEventListener('pointerup', this, true);
		doc.removeEventListener('pointercancel', this, true);
	}
	/**
	 * Forget a handed-off press and any click it would have swallowed.
	 * @returns {void}
	 */
	dropHandOff() {
		this.stopHandOffWatch();
		this.handOffCatch.disarm();
	}
	onClick(domEvent) {
		if (this.handOffCatch.click(domEvent)) {
			return;
		}
		if (!this.suppressClick) {
			return;
		}
		this.suppressClick = false;
		domEvent.stopPropagation();
		domEvent.preventDefault();
	}
	/**
	 * Tear down listeners and any in-flight press. Idempotent.
	 * @returns {void}
	 */
	destroy() {
		if (this.destroyed) {
			return;
		}
		this.destroyed = true;
		this.stopTracking();
		this.dropHandOff();
		const startElement = this.startElement;
		if (startElement) {
			startElement.removeEventListener('pointerdown', this);
			startElement.removeEventListener('click', this, true);
			startElement.removeEventListener('auxclick', this, true);
			startElement.removeEventListener('lostpointercapture', this);
		}
	}
	/**
	 * Adapter for the disposeItem protocol. Same teardown as destroy.
	 * @returns {void}
	 */
	unsubscribe() {
		this.destroy();
	}
}
/**
 * Take a press for a drag that arms by its own listeners (a lane's press, a
 * card's handle), so every PointerDrag the press bubbles through after it
 * lets it pass, and a pan around the lanes never runs beside that drag. Name
 * a PointerDrag further out to hold the press for it instead: only that drag
 * may still take the press.
 * @param {PointerEvent} domEvent - The pointerdown.
 * @param {PointerDrag} [drag] - The PointerDrag the press is held for.
 * @returns {void}
 */
export function claimPress(domEvent, drag) {
	claimedPresses.set(domEvent, drag ?? OWN_DRAG);
}
/*
	this.pointerDrag(startElement, options) — the WebComponent prototype method.
	Same call as createPointerDrag, but the component is the receiver unless the
	options name another, and the controller is filed in `gestureUnsubs`, so a
	disconnect tears it down as it does `this.dragTrack()` and `this.wheelTrack()`.
	The instance itself is filed, so `disposeItem` calls `.unsubscribe()` on it.
*/
export function pointerDrag(startElement, options = {}) {
	const controller = PointerDrag.create(startElement, {
		...options,
		receiver: options.receiver ?? this,
	});
	(this.gestureUnsubs ??= new Set()).add(controller);
	return controller;
}
/**
 * Same as PointerDrag.create.
 * @param {Element|null|undefined} startElement - Press target.
 * @param {object} [options] - See PointerDrag.
 * @returns {PointerDrag} Wired (or inert) controller.
 */
export function createPointerDrag(startElement, options) {
	return PointerDrag.create(startElement, options);
}
