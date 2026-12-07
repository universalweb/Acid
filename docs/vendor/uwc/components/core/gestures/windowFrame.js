/*
	DESCRIPTION: Moving and resizing a window: a box on screen that the user
	drags by its title bar and resizes from its edges and corners.
	The geometry is pure functions over the window's box (left, top, width
	and height in px, in the viewport), so it is tested without a layout.
	clampBox keeps the title bar where it can be grabbed again, resizeBox
	moves only the edges a grip names, and frameBox combines them for one
	drag or key press. A box is never rounded here: the host rounds in its
	own units.
	WindowFrame is the controller. One pointer drag on the window serves the
	title bar and every grip the host draws (an element with data-grip n, s,
	e, w, ne, nw, se or sw), and the press decides which. It reads the start
	once when a drag starts, hands the host the new box at most once a
	frame, and is a layer of its own while a drag runs, so Escape puts the
	window back where the drag began and the window stays open.
	The host keeps the policy and the place. It answers what a press may do,
	names its bar, measures its box without a transform in flight, writes a
	box its own way, and restores what it saved. A move never asks the host
	to write a size: a window nobody resized keeps the size of its content.
	The keys take the same path: frameMoveKey on the title bar's move-key
	relay and frameResizeKey on the bottom-right grip, bound in the host's
	template so the host is this. The grips themselves are the shared
	fragment core/partials/windowGrips.js.
	── USAGE ────────────────────────────────────────────────────────────
	  this.windowFrame ??= new WindowFrame(this);
	  this.windowFrame.attach(this.refs.panel);
	  <ui-window-title-bar .state.movable=${true} .state.moveHint=${MOVE_HINT}
	    @window-title-bar:move-key=${frameMoveKey}></ui-window-title-bar>
	  // The host's answers:
	  frameBar() {}                  // the element a press moves the window by
	  frameAllows(kind) {}           // may a press 'move', or resize from a grip, now
	  frameMeasure() {}              // { box, viewport, saved, minWidth?, minHeight? } or null
	  frameWrite(box, kind, start) {} // the new box; a move keeps the size
	  frameRestore(saved) {}         // Escape: back to what frameMeasure saved
	  framePlaced() {}               // shown where the user put it, so the viewport reclamps it
	  frameDragging(kind) {}         // a drag runs ('move' or a grip) or ended ('')
	─────────────────────────────────────────────────────────────────────
*/
import { originIsInteractive } from '../behaviors/grabPan.js';
import { rafCoalesce, rafCoalesceCancel } from '../dom/rafCoalesce.js';
import { ResizeWatch } from '../dom/resizeWatch.js';
import { closeLayer, openLayer } from '../layers/layerStack.js';
import { rootFontSize } from '../styles/length.js';
import { createPointerDrag } from './createPointerDrag.js';
// How much of the title bar stays on screen across, enough to grab it again.
export const KEEP_IN_VIEW = 48;
// The room a dragged edge keeps from the viewport, as a default size cap does.
export const EDGE_GAP = 16;
// The smallest window a user can make, in rem, unless the host names its own.
const MIN_WIDTH_REM = 18;
const MIN_HEIGHT_REM = 10;
// One arrow press moves or resizes this far, and the larger step with Shift.
const KEY_STEP = 16;
const KEY_STEP_LARGE = 64;
// What a title bar's move handle tells a key user: the keys frameMoveKey answers.
export const MOVE_HINT = 'Arrow keys move the window. Hold Shift to move it further.';
const GRIPS = new Set([
	'n',
	's',
	'e',
	'w',
	'ne',
	'nw',
	'se',
	'sw',
]);
/**
 * Keep a window where its title bar can be grabbed again: the whole bar
 * stays inside the viewport top to bottom, and at least `keep` px of it
 * across.
 * @param {{left: number, top: number, width: number, height: number}} box - The window on screen.
 * @param {{width: number, height: number}} viewportSize - The viewport size.
 * @param {number} barHeight - The title bar's height.
 * @param {number} [keep] - Px of the bar that stay on screen across.
 * @returns {{left: number, top: number, width: number, height: number}} The box, moved back inside.
 */
export function clampBox(box, viewportSize, barHeight, keep = KEEP_IN_VIEW) {
	const reach = Math.min(keep, box.width);
	const lowest = Math.max(0, viewportSize.height - barHeight);
	return {
		left: Math.min(Math.max(box.left, reach - box.width), viewportSize.width - reach),
		top: Math.min(Math.max(box.top, 0), lowest),
		width: box.width,
		height: box.height,
	};
}
/**
 * The window after a grip is dragged by (deltaX, deltaY). Only the edges
 * the grip names move, so the opposite edges stay where they were. A moving
 * edge stops at the minimum size, or at the start size when the window was
 * already smaller, and `gap` px inside the viewport, or where it started
 * when it was already further out.
 * @param {{left: number, top: number, width: number, height: number}} start - The window on screen at the press.
 * @param {string} grip - n, s, e, w, ne, nw, se or sw.
 * @param {number} deltaX - Pointer travel across since the press.
 * @param {number} deltaY - Pointer travel down since the press.
 * @param {{viewportWidth: number, viewportHeight: number, minWidth: number, minHeight: number, gap: number}} bounds - The limits.
 * @returns {{left: number, top: number, width: number, height: number}} The resized box.
 */
export function resizeBox(start, grip, deltaX, deltaY, bounds) {
	const minWidth = Math.min(bounds.minWidth, start.width);
	const minHeight = Math.min(bounds.minHeight, start.height);
	let leftEdge = start.left;
	let topEdge = start.top;
	let rightEdge = start.left + start.width;
	let bottomEdge = start.top + start.height;
	if (grip.includes('e')) {
		rightEdge = Math.min(Math.max(rightEdge + deltaX, leftEdge + minWidth), Math.max(bounds.viewportWidth - bounds.gap, rightEdge));
	} else if (grip.includes('w')) {
		leftEdge = Math.min(Math.max(leftEdge + deltaX, Math.min(bounds.gap, leftEdge)), rightEdge - minWidth);
	}
	if (grip.includes('s')) {
		bottomEdge = Math.min(Math.max(bottomEdge + deltaY, topEdge + minHeight), Math.max(bounds.viewportHeight - bounds.gap, bottomEdge));
	} else if (grip.includes('n')) {
		topEdge = Math.min(Math.max(topEdge + deltaY, Math.min(bounds.gap, topEdge)), bottomEdge - minHeight);
	}
	return {
		left: leftEdge,
		top: topEdge,
		width: rightEdge - leftEdge,
		height: bottomEdge - topEdge,
	};
}
/**
 * The window's box after one drag or key press. 'move' shifts the box and
 * clamps it, so it keeps its size; a grip resizes it. The box is not
 * rounded: the host rounds in its own units.
 * @param {object} start - What the frame measured: box, viewport, barHeight, minWidth and minHeight.
 * @param {string} kind - 'move' or a grip name.
 * @param {number} deltaX - Px across.
 * @param {number} deltaY - Px down.
 * @returns {{left: number, top: number, width: number, height: number}} The new box.
 */
export function frameBox(start, kind, deltaX, deltaY) {
	const startBox = start.box;
	if (kind === 'move') {
		return clampBox({
			left: startBox.left + deltaX,
			top: startBox.top + deltaY,
			width: startBox.width,
			height: startBox.height,
		}, start.viewport, start.barHeight);
	}
	return resizeBox(startBox, kind, deltaX, deltaY, {
		viewportWidth: start.viewport.width,
		viewportHeight: start.viewport.height,
		minWidth: start.minWidth,
		minHeight: start.minHeight,
		gap: EDGE_GAP,
	});
}
/**
 * How far one key press moves or resizes: an arrow, by 16px, or by 64px
 * with Shift.
 * @param {{key: string, shiftKey?: boolean}} keyPress - A keydown, or a title bar's relay of one.
 * @returns {{x: number, y: number}|null} The step, or null for any other key.
 */
export function keyStep(keyPress) {
	const step = keyPress.shiftKey === true ? KEY_STEP_LARGE : KEY_STEP;
	switch (keyPress.key) {
		case 'ArrowLeft': {
			return {
				x: -step,
				y: 0,
			};
		}
		case 'ArrowRight': {
			return {
				x: step,
				y: 0,
			};
		}
		case 'ArrowUp': {
			return {
				x: 0,
				y: -step,
			};
		}
		case 'ArrowDown': {
			return {
				x: 0,
				y: step,
			};
		}
		default: {
			return null;
		}
	}
}
/**
 * The title bar's move handle reports a key (window-title-bar:move-key).
 * Bound on the bar in the host's template, so the host is this. An arrow
 * moves the window while the host lets it move, and claiming the relay
 * claims the key.
 * @param {CustomEvent} domEvent - window-title-bar:move-key; detail.data carries key and shiftKey.
 * @returns {void}
 */
export function frameMoveKey(domEvent) {
	domEvent.stopPropagation();
	const step = keyStep(domEvent.detail?.data ?? {});
	if (step === null || this.frameAllows('move') !== true) {
		return;
	}
	domEvent.preventDefault();
	this.windowFrame?.nudge('move', step);
}
/**
 * A key on the bottom-right grip. Bound in the host's template, so the host
 * is this. An arrow resizes the window from that corner while the host lets
 * it resize.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {void}
 */
export function frameResizeKey(domEvent) {
	const step = keyStep(domEvent);
	if (step === null || this.frameAllows('se') !== true) {
		return;
	}
	domEvent.preventDefault();
	this.windowFrame?.nudge('se', step);
}
/**
 * The grip a press landed on, read from the composed path up to the window.
 * @param {Event} domEvent - pointerdown.
 * @param {Element} frame - The window the drag listens on.
 * @returns {string} The grip name, or '' when the press is not on one.
 */
export function gripOf(domEvent, frame) {
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index++) {
		const node = path[index];
		if (node === frame) {
			break;
		}
		const grip = node.dataset?.grip;
		if (GRIPS.has(grip)) {
			return grip;
		}
	}
	return '';
}
/**
 * Moves and resizes one window for its host. The instance is the drag's
 * receiver, the layer the drag opens, and the owner of the viewport watch.
 */
export class WindowFrame {
	/**
	 * A frame for one host. It listens nowhere until attach.
	 * @param {object} host - The component whose window this moves: it answers the frame* hooks.
	 */
	constructor(host) {
		this.host = host;
		// The window the drag listens on.
		this.element = null;
		this.pointerDrag = null;
		this.viewportWatch = null;
		// What the running press does: 'move', a grip name, or ''.
		this.kind = '';
		// What measure() read when the drag began; null while no drag runs.
		this.start = null;
		this.deltaX = 0;
		this.deltaY = 0;
	}
	/**
	 * Listen on the window. A full render builds a new one, so a second call
	 * moves the drag onto it.
	 * @param {HTMLElement|null} element - The window.
	 * @returns {void}
	 */
	attach(element) {
		if (!element || element === this.element) {
			return;
		}
		this.pointerDrag?.destroy();
		this.element = element;
		this.pointerDrag = createPointerDrag(element, {
			receiver: this,
			enabled: this.acceptPress,
			onStart: this.beginDrag,
			onMove: this.trackDrag,
			onEnd: this.endDrag,
		});
	}
	/**
	 * What a press would do, decided when it lands: a grip resizes, the bar
	 * moves, and the host says whether either may happen now. A press on a
	 * control in the bar is the control's.
	 * @param {PointerEvent} domEvent - pointerdown.
	 * @returns {string} 'move', a grip name, or ''.
	 */
	pressKind(domEvent) {
		const grip = gripOf(domEvent, this.element);
		if (grip !== '') {
			return this.host.frameAllows(grip) === true ? grip : '';
		}
		if (originIsInteractive(domEvent)) {
			return '';
		}
		const bar = this.host.frameBar();
		if (!bar || !domEvent.composedPath().includes(bar)) {
			return '';
		}
		return this.host.frameAllows('move') === true ? 'move' : '';
	}
	acceptPress(domEvent) {
		this.kind = this.pressKind(domEvent);
		return this.kind !== '';
	}
	/*
	 * The start once, at a drag or a key press. The host measures its box
	 * without a transform in flight (an open's scale, a morph), and saves
	 * what Escape restores. The frame adds the bar's height and the minimum
	 * window the host did not name.
	 */
	measure() {
		if (!this.element) {
			return null;
		}
		const measured = this.host.frameMeasure();
		if (!measured) {
			return null;
		}
		const rootSize = rootFontSize();
		return {
			box: measured.box,
			viewport: measured.viewport,
			saved: measured.saved,
			barHeight: this.host.frameBar()?.offsetHeight ?? 0,
			minWidth: measured.minWidth ?? MIN_WIDTH_REM * rootSize,
			minHeight: measured.minHeight ?? MIN_HEIGHT_REM * rootSize,
		};
	}
	beginDrag() {
		this.start = this.measure();
		if (this.start === null) {
			return;
		}
		this.host.frameDragging(this.kind);
		openLayer(this, {
			close: 'cancelDrag',
			isOpen: 'isDragging',
		});
	}
	trackDrag(session) {
		if (this.start === null) {
			return;
		}
		this.deltaX = session.deltaX;
		this.deltaY = session.deltaY;
		rafCoalesce(this, this.applyDrag);
	}
	applyDrag() {
		if (this.start === null) {
			return;
		}
		this.host.frameWrite(frameBox(this.start, this.kind, this.deltaX, this.deltaY), this.kind, this.start);
	}
	/*
	 * A release, a lost capture or a blur keeps where the window is. A press
	 * that never moved is a click and changes nothing.
	 */
	endDrag(session) {
		if (session.moved !== true || this.start === null) {
			return;
		}
		rafCoalesceCancel(this);
		this.deltaX = session.deltaX;
		this.deltaY = session.deltaY;
		this.applyDrag();
		this.finishDrag();
	}
	/**
	 * Escape during a drag: the window goes back to where the drag began,
	 * and stays open.
	 * @returns {void}
	 */
	cancelDrag() {
		if (this.start === null) {
			return;
		}
		rafCoalesceCancel(this);
		this.pointerDrag?.stopTracking();
		this.host.frameRestore(this.start.saved);
		this.finishDrag();
	}
	isDragging() {
		return this.start !== null;
	}
	finishDrag() {
		this.start = null;
		this.kind = '';
		closeLayer(this);
		this.host.frameDragging('');
	}
	/**
	 * One key press: move the window, or resize it from a grip.
	 * @param {string} kind - 'move' or a grip name.
	 * @param {{x: number, y: number}} step - Px across and down.
	 * @returns {void}
	 */
	nudge(kind, step) {
		if (this.start !== null) {
			return;
		}
		const start = this.measure();
		if (start === null) {
			return;
		}
		this.host.frameWrite(frameBox(start, kind, step.x, step.y), kind, start);
	}
	/**
	 * Follow the viewport while the window shows, so a placed window that the
	 * viewport left behind is brought back.
	 * @param {Element} viewportElement - The element the size of the viewport the window lives in.
	 * @returns {void}
	 */
	watch(viewportElement) {
		this.viewportWatch ??= new ResizeWatch(this, 'reclamp');
		this.viewportWatch.observe(viewportElement);
	}
	unwatch() {
		this.viewportWatch?.disconnect();
	}
	/*
	 * The viewport changed size. A window the host places itself needs
	 * nothing; one the user placed is clamped like a drag that did not move,
	 * and keeps its size.
	 */
	reclamp() {
		if (this.start !== null || this.host.framePlaced() !== true) {
			return;
		}
		const start = this.measure();
		if (start === null) {
			return;
		}
		this.host.frameWrite(frameBox(start, 'move', 0, 0), 'move', start);
	}
	/**
	 * Tear down: a running drag is put back, then the listeners go.
	 * @returns {void}
	 */
	destroy() {
		this.cancelDrag();
		rafCoalesceCancel(this);
		this.pointerDrag?.destroy();
		this.pointerDrag = null;
		this.element = null;
		this.unwatch();
		closeLayer(this);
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
