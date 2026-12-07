/*
	DESCRIPTION: grab-pan= behavior — drag empty space to pan a scroller.
	Left button and middle button. Interactive origins (button, a, input,
	select, textarea, house control hosts, contenteditable, draggable, open
	popover) are ignored. A touch is left to the browser, which already pans
	the box.
	A box inside the scroller marked data-pan-through holds controls a press
	may pan through: a press on a button or a link there that travels past
	the drag threshold pans, and one that does not stays its click. ui-metro
	marks its grid, so a mouse drags the stage from any tile. A field,
	editable text, a draggable and an open popover keep their own drag
	inside it.
	The value is the axis: `grab-pan="x"` or `grab-pan="y"` pans that
	axis only and counts travel along it alone, so a drag across it stays a
	press. Bare, true, or any other value pans both. false, null, 0 and
	'false' turn it off. A bound value arrives through `applyValue`, so
	install with no value arms nothing. Name the axis on a box that scrolls
	one way: script still scrolls an axis whose overflow is hidden.
	A pointerup that dragged throws the scroller on at the speed it was
	moving, and the throw slows to rest. The throw stays on the axis the
	value names. A box that scrolls in script takes the throw on that
	engine, which runs the one loop. Any other box glides by writing
	scrollLeft and scrollTop. A stylesheet smooth scroll would ease each
	of those writes, so the glide holds the instant behaviour until it
	stops. It stops at rest, at an edge that clamps the box by more than a
	pixel, on uninstall, on a wheel, and when the box is moved from
	outside. Any pointerdown inside the box stops a throw, native or the
	engine's, whatever the pointer, the button or the target, and whoever
	then owns the press. The click that press makes presses nothing. That
	swallow ends at its click, at the next press, on pointercancel, and on
	the next task if no click comes. Reduced motion throws nothing, and so
	does a cancel.
	The pointer is captured only once the press is a drag (createPointerDrag).
	A captured pointer has its click sent to the element that holds the
	capture: taken at the press, every click inside the scroller went to the
	scroller and never reached what was clicked. Taken for the drag, the
	release comes back to the scroller wherever the pointer ends, and the
	click that follows it is swallowed there.
	Middle-click autoscroll is cancelled (pointerdown preventDefault in
	createPointerDrag, plus mousedown here — Chromium binds autoscroll to
	mousedown button 1). Cursor is grab at rest, grabbing during a drag.
	Click/auxclick after a real pan is swallowed by createPointerDrag.
	Author: TM-UWC-i0
	Date: 2026-11-14
*/
import { SyntheticScroll } from '../dom/syntheticScroll.js';
import { prefersReducedMotion } from '../environment/mediaQueries.js';
import { createPointerDrag } from '../gestures/createPointerDrag.js';
import {
	FLING_MIN, FlingAxis, FlingCatch, FlingSamples,
} from '../gestures/fling.js';
import { isFunction } from '../utilities.js';
import { panAxis, panOff } from './panValue.js';
/*
	The host is the control. ui-context-menu, ui-menubar and ui-nav-section
	wrap other content, so a press on what they hold is not theirs.
*/
const PRESS_TAGS = new Set([
	'a',
	'button',
	'ui-button',
	'ui-icon-button',
	'ui-select',
	'ui-menu',
	'ui-icon-menu',
	'ui-split-button',
	'ui-listbox',
	'ui-combobox',
	'ui-cascade-select',
	'ui-theme-select',
	'ui-account-menu',
	'ui-ai-model-select',
	'ui-chip',
	'ui-badge',
	'ui-multi-select',
	'ui-avatar',
	'ui-avatar-group',
]);
// Fields: a drag inside one selects its text.
const FIELD_TAGS = new Set([
	'input',
	'select',
	'textarea',
]);
// The attribute that lets a press on a control inside a box pan the scroller.
const PAN_THROUGH = 'data-pan-through';
const stateByElement = new WeakMap();
// A wheel over a gliding box. Passive: the wheel itself is left alone.
const WHEEL_LISTEN = Object.freeze({
	passive: true,
});
// A node whose own drag a pan never takes: a field, editable text, a native drag source, an open popover.
function nodeKeepsDrag(node) {
	if (FIELD_TAGS.has(node.localName) || node.isContentEditable === true) {
		return true;
	}
	if (node.getAttribute?.('draggable') === 'true') {
		return true;
	}
	return isFunction(node.matches) && node.matches(':popover-open');
}
function nodeIsInteractive(node) {
	if (!node || node.nodeType !== 1) {
		return false;
	}
	return PRESS_TAGS.has(node.localName) || nodeKeepsDrag(node);
}
/**
 * Whether a press may become a pan: it starts on empty space, or on a press
 * control inside a box marked data-pan-through. A node that keeps its own
 * drag holds the press either way.
 * @param {PointerEvent|MouseEvent} domEvent - The press, heard on the scroller.
 * @returns {boolean} True when a drag from this press pans the scroller.
 */
function pressCanPan(domEvent) {
	const host = domEvent.currentTarget;
	const path = domEvent.composedPath();
	const count = path.length;
	let onControl = false;
	for (let index = 0; index < count; index++) {
		const node = path[index];
		if (node === host) {
			break;
		}
		if (node?.nodeType !== 1) {
			continue;
		}
		if (nodeKeepsDrag(node)) {
			return false;
		}
		if (node.hasAttribute(PAN_THROUGH)) {
			return true;
		}
		onControl ||= PRESS_TAGS.has(node.localName);
	}
	return !onControl;
}
function originIsInteractive(domEvent) {
	const host = domEvent.currentTarget;
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index++) {
		const node = path[index];
		if (node === host) {
			break;
		}
		if (nodeIsInteractive(node)) {
			return true;
		}
	}
	return false;
}
function isGrabPanEnabled(domEvent) {
	return domEvent.pointerType !== 'touch' && pressCanPan(domEvent);
}
/**
 * The pan installed on one box: its drag, and the throw a release leaves.
 */
class GrabPanBinding {
	constructor(element, drag, previousCursor) {
		this.element = element;
		this.drag = drag;
		this.previousCursor = previousCursor;
		this.samples = new FlingSamples();
		this.catcher = new FlingCatch();
		this.axisX = new FlingAxis();
		this.axisY = new FlingAxis();
		this.gliding = false;
		this.shownX = 0;
		this.shownY = 0;
		this.lastFrame = 0;
		this.frameId = 0;
		this.behaviorHeld = false;
		this.heldBehavior = '';
		// requestAnimationFrame takes no thisArg. One forwarder, reused for every frame.
		this.frameTick = () => {
			this.onGlideFrame();
		};
	}
	/**
	 * Stop a throw on this box, native or the engine's, and say whether one was running.
	 * @returns {boolean} True when a throw was stopped.
	 */
	takeThrow() {
		const engine = SyntheticScroll.of(this.element);
		let throwing = engine ? engine.catchFling() : false;
		if (this.gliding) {
			throwing = true;
			this.stopGlide();
		}
		return throwing;
	}
	note() {
		this.samples.note(this.element.scrollLeft, this.element.scrollTop);
	}
	/**
	 * Throw at a release speed in scroll offsets per millisecond. The axis
	 * the pan does not own stays put. A box with a synthetic engine takes
	 * the throw there, so one box never runs two loops.
	 * @param {string} axis - 'x', 'y' or 'both'.
	 * @param {{x: number, y: number}} speed - scrollLeft and scrollTop, px per ms.
	 * @returns {void}
	 */
	throwAt(axis, speed) {
		const velocityX = axis === 'y' || Math.abs(speed.x) < FLING_MIN ? 0 : speed.x;
		const velocityY = axis === 'x' || Math.abs(speed.y) < FLING_MIN ? 0 : speed.y;
		if (velocityX === 0 && velocityY === 0) {
			return;
		}
		const engine = SyntheticScroll.of(this.element);
		if (engine) {
			engine.throwScroll({
				x: velocityX,
				y: velocityY,
			});
			return;
		}
		this.startGlide(velocityX, velocityY);
	}
	startGlide(velocityX, velocityY) {
		const element = this.element;
		this.shownX = element.scrollLeft;
		this.shownY = element.scrollTop;
		this.axisX.halt();
		this.axisY.halt();
		if (velocityX !== 0) {
			this.axisX.arm(this.shownX, velocityX);
		}
		if (velocityY !== 0) {
			this.axisY.arm(this.shownY, velocityY);
		}
		this.gliding = true;
		this.lastFrame = globalThis.performance.now();
		this.heldBehavior = element.style.scrollBehavior;
		this.behaviorHeld = true;
		// auto wins over a stylesheet smooth, so each write of the glide jumps.
		element.style.scrollBehavior = 'auto';
		element.addEventListener('wheel', onGrabPanWheel, WHEEL_LISTEN);
		this.frameId = globalThis.requestAnimationFrame(this.frameTick);
	}
	stopGlide() {
		if (this.frameId) {
			globalThis.cancelAnimationFrame(this.frameId);
			this.frameId = 0;
		}
		this.axisX.halt();
		this.axisY.halt();
		if (!this.gliding) {
			return;
		}
		this.gliding = false;
		this.element.removeEventListener('wheel', onGrabPanWheel);
		if (this.behaviorHeld) {
			this.element.style.scrollBehavior = this.heldBehavior;
			this.behaviorHeld = false;
		}
	}
	onGlideFrame() {
		this.frameId = 0;
		if (!this.gliding) {
			return;
		}
		const now = globalThis.performance.now();
		const elapsed = Math.max(0, now - this.lastFrame);
		this.lastFrame = now;
		if (elapsed <= 0) {
			this.frameId = globalThis.requestAnimationFrame(this.frameTick);
			return;
		}
		const element = this.element;
		const left = element.scrollLeft;
		const block = element.scrollTop;
		if (Math.abs(left - this.shownX) > 1 || Math.abs(block - this.shownY) > 1) {
			this.stopGlide();
			return;
		}
		const movingX = this.stepAxis('x', elapsed);
		const movingY = this.stepAxis('y', elapsed);
		if (!this.gliding) {
			return;
		}
		if (!movingX && !movingY) {
			this.stopGlide();
			return;
		}
		this.frameId = globalThis.requestAnimationFrame(this.frameTick);
	}
	/**
	 * Write one axis from its exact place. A write the box clamps by more
	 * than a pixel is an edge and ends that axis. A snap under a pixel does not.
	 * @param {string} key - 'x' or 'y'.
	 * @param {number} elapsed - Milliseconds since the last frame.
	 * @returns {boolean} True when the axis is still moving.
	 */
	stepAxis(key, elapsed) {
		const alongX = key === 'x';
		const axis = alongX ? this.axisX : this.axisY;
		if (!axis.live) {
			return false;
		}
		const step = axis.step(elapsed);
		const element = this.element;
		if (alongX) {
			element.scrollLeft = step.position;
		} else {
			element.scrollTop = step.position;
		}
		const after = alongX ? element.scrollLeft : element.scrollTop;
		if (Math.abs(after - step.position) > 1) {
			axis.halt();
			this.remember(alongX, after);
			return false;
		}
		this.remember(alongX, after);
		return axis.live;
	}
	remember(alongX, shown) {
		if (alongX) {
			this.shownX = shown;
			return;
		}
		this.shownY = shown;
	}
}
function onGrabPanWheel(domEvent) {
	stateByElement.get(domEvent.currentTarget)?.stopGlide();
}
function bindingOf(session) {
	const element = session.startElement;
	if (!element) {
		return null;
	}
	return stateByElement.get(element) ?? null;
}
function onGrabPanPress(session) {
	const binding = bindingOf(session);
	if (!binding) {
		return;
	}
	binding.samples.reset();
}
function onGrabPanStart(session) {
	const element = session.startElement;
	if (!element) {
		return;
	}
	// The same gated cursor as a sheet, so one --cursor-override on a scope hides it.
	element.style.cursor = 'var(--cursor-override, var(--cursor-grabbing))';
}
function onGrabPanMove(session) {
	const binding = bindingOf(session);
	if (!binding) {
		return;
	}
	const element = binding.element;
	if (session.axis !== 'y') {
		element.scrollLeft -= session.stepX;
	}
	if (session.axis !== 'x') {
		element.scrollTop -= session.stepY;
	}
	binding.note();
}
function onGrabPanEnd(session, domEvent) {
	const binding = bindingOf(session);
	if (!binding) {
		return;
	}
	const element = binding.element;
	// The same gated cursor as a sheet, so one --cursor-override on a scope hides it.
	element.style.cursor = 'var(--cursor-override, var(--cursor-grab))';
	const released = domEvent?.type === 'pointerup';
	if (!session.moved || !released || prefersReducedMotion()) {
		return;
	}
	const speed = binding.samples.release();
	if (!speed) {
		return;
	}
	binding.throwAt(session.axis, speed);
}
class GrabPanBehavior {
	name = 'grab-pan';
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'mousedown': {
				if (domEvent.button !== 1 || !pressCanPan(domEvent)) {
					break;
				}
				domEvent.preventDefault();
				break;
			}
			case 'pointerdown': {
				const binding = stateByElement.get(domEvent.currentTarget);
				if (!binding) {
					break;
				}
				binding.catcher.press(binding.takeThrow());
				break;
			}
			case 'pointerup': {
				stateByElement.get(domEvent.currentTarget)?.catcher.release(domEvent);
				break;
			}
			case 'pointercancel': {
				stateByElement.get(domEvent.currentTarget)?.catcher.release(domEvent);
				break;
			}
			case 'click': {
				stateByElement.get(domEvent.currentTarget)?.catcher.click(domEvent);
				break;
			}
			default: {
				break;
			}
		}
	}
	install(element, value) {
		if (value !== undefined) {
			this.applyValue(element, value);
		}
	}
	uninstall(element) {
		const state = stateByElement.get(element);
		if (!state) {
			return;
		}
		state.stopGlide();
		state.catcher.disarm();
		state.drag.destroy();
		element.removeEventListener('mousedown', this);
		element.removeEventListener('pointerdown', this, true);
		element.removeEventListener('pointerup', this, true);
		element.removeEventListener('pointercancel', this, true);
		element.removeEventListener('click', this, true);
		element.style.cursor = state.previousCursor;
		stateByElement.delete(element);
	}
	applyValue(element, value) {
		this.uninstall(element);
		if (!element || panOff(value)) {
			return;
		}
		const previousCursor = element.style.cursor;
		// The same gated cursor as a sheet, so one --cursor-override on a scope hides it.
		element.style.cursor = 'var(--cursor-override, var(--cursor-grab))';
		const drag = createPointerDrag(element, {
			axis: panAxis(value),
			button: [
				0,
				1,
			],
			enabled: isGrabPanEnabled,
			onPress: onGrabPanPress,
			onStart: onGrabPanStart,
			onMove: onGrabPanMove,
			onEnd: onGrabPanEnd,
		});
		stateByElement.set(element, new GrabPanBinding(element, drag, previousCursor));
		element.addEventListener('pointerdown', this, true);
		element.addEventListener('pointerup', this, true);
		element.addEventListener('pointercancel', this, true);
		element.addEventListener('click', this, true);
		element.addEventListener('mousedown', this);
	}
}
export const grabPan = new GrabPanBehavior();
export { originIsInteractive };
