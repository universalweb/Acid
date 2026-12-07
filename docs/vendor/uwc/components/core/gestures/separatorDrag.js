/*
	DESCRIPTION: The drag and the keys of a separator, a handle the user moves
	along one axis to resize what sits beside it.
	One pointer drag on a root serves every separator in the root's own tree:
	the press finds its handle, an element with role="separator", on the
	composed path. A separator inside another component within the root
	belongs to that component and is left to it. The handle's aria-orientation
	names the axis, as ARIA reads it: a vertical separator moves across, any
	other down. Travel is measured toward the inline end, so in a right-to-left
	box a drag to the left is positive. Moves reach the caller at most once a
	frame, and the last one again on release.
	separatorKey turns a key press into the same terms: an arrow steps the
	separator by a share of the track, Shift by a larger one, and Home and End
	give what it resizes its smallest and its largest size.
	The caller keeps the policy: what a px or a step is worth, the bounds and
	the sizes.
	── USAGE ────────────────────────────────────────────────────────────
	  this.separatorDrag(this, {
	    enabled(domEvent, handle) {},  // veto a press
	    onStart(handle) {},            // the press on handle became a drag
	    onMove(handle, travel) {},     // px from the press toward the end
	    onEnd(handle) {},              // released, cancelled or blurred
	  });
	  const intent = separatorKey(domEvent, 'x'); // { delta, to } or null
	─────────────────────────────────────────────────────────────────────
*/
import { rafCoalesce, rafCoalesceCancel } from '../dom/rafCoalesce.js';
import { isElement } from '../utilities.js';
import { createPointerDrag } from './createPointerDrag.js';
// The share of the track one arrow press moves a separator, and with Shift.
export const SEPARATOR_STEP = 0.02;
export const SEPARATOR_STEP_LARGE = 0.1;
function alwaysTrue() {
	return true;
}
/**
 * The sign of travel toward the inline end: -1 when the element reads right
 * to left, so that travel is positive whichever way it points on screen.
 * @param {*} element - The separator, or anything else.
 * @returns {number} 1 or -1.
 */
function readingSign(element) {
	if (isElement(element) && globalThis.getComputedStyle(element).direction === 'rtl') {
		return -1;
	}
	return 1;
}
/**
 * The separator a press landed on: the first role="separator" on the
 * composed path that belongs to the root's own tree.
 * @param {Event} domEvent - pointerdown.
 * @param {Element} root - The element the drag listens on.
 * @param {Node|null} scope - The tree a separator must belong to.
 * @returns {HTMLElement|null} The separator, or null.
 */
function separatorOf(domEvent, root, scope) {
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index++) {
		const node = path[index];
		if (node === root) {
			break;
		}
		if (isElement(node) && node.getAttribute('role') === 'separator' && node.getRootNode() === scope) {
			return node;
		}
	}
	return null;
}
/**
 * What a key press on a separator asks for. An arrow along the axis steps it
 * toward the end it points to, read in the separator's direction, by
 * SEPARATOR_STEP of the track, or SEPARATOR_STEP_LARGE with Shift. Home and
 * End ask for the smallest and the largest size of what it resizes.
 * @param {KeyboardEvent} domEvent - keydown on the separator.
 * @param {string} axis - 'x' for a vertical separator, 'y' for a horizontal one.
 * @returns {{delta: number, to: string}|null} delta is a signed share of the track toward the end, and to is 'min', 'max' or ''. null for any other key.
 */
export function separatorKey(domEvent, axis) {
	const step = domEvent.shiftKey === true ? SEPARATOR_STEP_LARGE : SEPARATOR_STEP;
	switch (domEvent.key) {
		case 'Home': {
			return {
				delta: 0,
				to: 'min',
			};
		}
		case 'End': {
			return {
				delta: 0,
				to: 'max',
			};
		}
		case 'ArrowLeft':
		case 'ArrowRight': {
			if (axis !== 'x') {
				return null;
			}
			const forward = domEvent.key === 'ArrowRight' ? 1 : -1;
			return {
				delta: step * forward * readingSign(domEvent.currentTarget),
				to: '',
			};
		}
		case 'ArrowUp':
		case 'ArrowDown': {
			if (axis !== 'y') {
				return null;
			}
			return {
				delta: domEvent.key === 'ArrowDown' ? step : -step,
				to: '',
			};
		}
		default: {
			return null;
		}
	}
}
/**
 * Drags the separators of one root. The instance is the pointer drag's
 * receiver and the frame coalescer's host.
 */
export class SeparatorDrag {
	/**
	 * The construction path. Builds the controller and listens on the root. A
	 * missing root yields an inert controller whose destroy() is a safe no-op.
	 * @param {Element|null} root - The element whose separators this drags: a component host for the separators in its shadow tree.
	 * @param {object} [options] - enabled, onStart, onMove, onEnd.
	 * @param {object|null} [owner] - Receiver for the callbacks. The prototype method passes the component; omitted, the controller is the receiver.
	 * @returns {SeparatorDrag} The wired (or inert) controller.
	 */
	static create(root, options = {}, owner = null) {
		const controller = new SeparatorDrag(root, options, owner);
		controller.listen();
		return controller;
	}
	constructor(root, options = {}, owner = null) {
		this.root = root || null;
		this.scope = root?.shadowRoot ?? root?.getRootNode() ?? null;
		this.isEnabled = options.enabled || alwaysTrue;
		this.onStart = options.onStart;
		this.onMove = options.onMove;
		this.onEnd = options.onEnd;
		this.callbackOwner = owner ?? null;
		this.pointerDrag = null;
		// The separator under the running press, or null between presses.
		this.handle = null;
		this.axis = 'x';
		this.sign = 1;
		this.travel = 0;
		this.destroyed = false;
	}
	specReceiver() {
		return this.callbackOwner ?? this;
	}
	listen() {
		if (!this.root) {
			return;
		}
		this.pointerDrag = createPointerDrag(this.root, {
			receiver: this,
			enabled: this.acceptPress,
			onStart: this.beginDrag,
			onMove: this.trackDrag,
			onEnd: this.endDrag,
		});
	}
	acceptPress(domEvent) {
		const handle = separatorOf(domEvent, this.root, this.scope);
		if (handle === null || !this.isEnabled.call(this.specReceiver(), domEvent, handle)) {
			return false;
		}
		this.handle = handle;
		return true;
	}
	beginDrag() {
		const handle = this.handle;
		this.axis = handle.getAttribute('aria-orientation') === 'vertical' ? 'x' : 'y';
		this.sign = this.axis === 'x' ? readingSign(handle) : 1;
		this.travel = 0;
		this.onStart?.call(this.specReceiver(), handle);
	}
	trackDrag(session) {
		this.travel = this.sign * (this.axis === 'x' ? session.deltaX : session.deltaY);
		rafCoalesce(this, this.applyMove);
	}
	applyMove() {
		if (this.handle !== null) {
			this.onMove?.call(this.specReceiver(), this.handle, this.travel);
		}
	}
	/*
	 * A release, a lost capture or a blur ends the drag where it is: the last
	 * travel lands before onEnd. A press that never moved is a click and
	 * reaches neither.
	 */
	endDrag(session) {
		const handle = this.handle;
		this.handle = null;
		if (session.moved !== true || handle === null) {
			return;
		}
		rafCoalesceCancel(this);
		const receiver = this.specReceiver();
		this.onMove?.call(receiver, handle, this.travel);
		this.onEnd?.call(receiver, handle);
	}
	/**
	 * Tear down the listeners and any pending move. Idempotent.
	 * @returns {void}
	 */
	destroy() {
		if (this.destroyed) {
			return;
		}
		this.destroyed = true;
		rafCoalesceCancel(this);
		this.pointerDrag?.destroy();
		this.pointerDrag = null;
		this.handle = null;
	}
	/**
	 * `disposeItem` calls `.unsubscribe()`, so `gestureUnsubs` can hold the
	 * instance itself.
	 * @returns {void}
	 */
	unsubscribe() {
		this.destroy();
	}
}
/*
	this.separatorDrag(root, options) — the WebComponent prototype method. The
	same call as SeparatorDrag.create with the component as the receiver, filed
	in gestureUnsubs so a disconnect tears it down, as this.dragTrack() is.
*/
export function separatorDrag(root, options) {
	const controller = SeparatorDrag.create(root, options, this);
	(this.gestureUnsubs ??= new Set()).add(controller);
	return controller;
}
