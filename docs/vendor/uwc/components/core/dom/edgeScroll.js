/*
	DESCRIPTION: Proximity-driven auto-scroll near a scroller's edges.
	Feeds a pointer position; does not own the pointer. dragReorder is the
	named future consumer (it tracks an absolute source index and already
	runs its own pointer loop) — call `update(clientX, clientY)` from that
	loop, and `stop()` / `leave()` on pointerleave, pointerup, or detach.
	A standing pointer listener here would fight that owner.
	rAF loop, both axes, velocity ramped linearly from 0 at `threshold`
	px inside the box to `maxSpeed` px/s at (or past) the edge. Geometry
	is read on the frame, not on the pointer event. The loop does not
	reschedule when both axes are idle or the scroller cannot move further
	that way — a dead rAF spin is a leak. Right to left the inline offset
	runs from 0 down, and the room each way is read from that range.
	prefers-reduced-motion: this is essential functional movement (WCAG
	2.3.3), not decoration. The loop is not disabled and speed is not
	scaled. Consumers that want a calmer pan pass a lower `maxSpeed`.
	Compose findScrollableAncestor when `scroller: 'nearest'`. A miss
	falls back to the viewport sentinel — never a dead session. Window
	mode uses visualViewport + document.scrollingElement via scrollBox;
	do not feed documentElement.getBoundingClientRect() (that is the
	document, not the screen).
	── USAGE ────────────────────────────────────────────────────────────
	  const pan = EdgeScroll.create(host, {
	    scroller,     // Element | 'nearest' | 'viewport' | omitted (host)
	    threshold,    // px from edge, default 40
	    maxSpeed,     // px per second at the edge, default 800
	    axes,         // 'x' | 'y' | 'both' (default)
	    onScroll,     // ({ dx, dy, scroller }) when scroll actually moved
	  });
	  pan.update(clientX, clientY);
	  pan.stop();     // also pan.leave() / pan.detach()
	─────────────────────────────────────────────────────────────────────
*/
import { isElement, isFunction, isNumber } from '../utilities.js';
import {
	findScrollableAncestor,
	isViewportScroller,
	scrollBox,
	VIEWPORT_SCROLLER,
} from './scrollRoot.js';
const DEFAULT_THRESHOLD = 40;
const DEFAULT_MAX_SPEED = 800;
const MAX_DT = 0.064;
function resolveScroller(root, scroller) {
	if (isViewportScroller(scroller)) {
		return VIEWPORT_SCROLLER;
	}
	if (isElement(scroller)) {
		return scroller;
	}
	if (scroller === 'nearest') {
		if (isElement(root)) {
			const nearest = findScrollableAncestor(root, {
				requireOverflow: false,
			});
			if (isElement(nearest)) {
				return nearest;
			}
		}
		return VIEWPORT_SCROLLER;
	}
	if (isElement(root)) {
		return root;
	}
	return null;
}
function scrollNodeOf(scroller) {
	if (isElement(scroller)) {
		return scroller;
	}
	if (isViewportScroller(scroller)) {
		return globalThis.document.scrollingElement;
	}
	return null;
}
function positiveNumber(value, fallback) {
	if (isNumber(value) && value > 0) {
		return value;
	}
	return fallback;
}
/**
 * Velocity along one axis. Negative = toward the start edge.
 * Past the box counts as the edge (full speed) so a future dragReorder
 * that keeps feeding coords after the pointer leaves still pans.
 * @param {number} position - Pointer coordinate.
 * @param {number} start - Box start.
 * @param {number} end - Box end.
 * @param {number} threshold - Band width in px.
 * @param {number} maxSpeed - Px/s at the edge.
 * @returns {number} Signed px/s.
 */
export function edgeVelocity(position, start, end, threshold, maxSpeed) {
	const distStart = position - start;
	const distEnd = end - position;
	if (distStart < 0) {
		return -maxSpeed;
	}
	if (distEnd < 0) {
		return maxSpeed;
	}
	if (distStart < threshold) {
		return -maxSpeed * (1 - (distStart / threshold));
	}
	if (distEnd < threshold) {
		return maxSpeed * (1 - (distEnd / threshold));
	}
	return 0;
}
/**
 * Feed-driven edge auto-scroll session. No pointer listeners of its own.
 */
export class EdgeScroll {
	/**
	 * Build an idle session. Call `update` to start the loop.
	 * @param {Element|object} root - Host, or the scroller when `scroller` is omitted.
	 * @param {object} [options] - scroller, threshold, maxSpeed, axes, onScroll.
	 * @returns {EdgeScroll} Session (idle until `update`).
	 */
	static create(root, options = {}) {
		return new EdgeScroll(root, options);
	}
	/**
	 * True when `value` is an EdgeScroll session.
	 * @param {*} value - Candidate.
	 * @returns {boolean} Whether `value` is an EdgeScroll session.
	 */
	static is(value) {
		return value instanceof EdgeScroll;
	}
	constructor(root, options = {}) {
		this.root = root;
		this.scroller = resolveScroller(root, options.scroller);
		this.threshold = positiveNumber(options.threshold, DEFAULT_THRESHOLD);
		this.maxSpeed = positiveNumber(options.maxSpeed, DEFAULT_MAX_SPEED);
		const axes = options.axes;
		this.axisX = axes !== 'y';
		this.axisY = axes !== 'x';
		this.onScroll = isFunction(options.onScroll) ? options.onScroll : null;
		this.clientX = 0;
		this.clientY = 0;
		this.lastTime = 0;
		this.frameId = 0;
		this.running = false;
		// Whether the inline offset runs from 0 down. Read once a session, when a side band first asks.
		this.rtl = null;
		this.tick = () => {
			this.onTick();
		};
	}
	/**
	 * Feed the current pointer. Starts the rAF loop if it is not running.
	 * @param {number} clientX - Pointer X.
	 * @param {number} clientY - Pointer Y.
	 * @returns {void}
	 */
	update(clientX, clientY) {
		if (!this.scroller) {
			return;
		}
		this.clientX = clientX;
		this.clientY = clientY;
		this.running = true;
		if (this.frameId) {
			return;
		}
		this.lastTime = performance.now();
		this.frameId = globalThis.requestAnimationFrame(this.tick);
	}
	onTick() {
		this.frameId = 0;
		if (!this.running) {
			return;
		}
		const scroller = this.scroller;
		const target = scrollNodeOf(scroller);
		if (!target) {
			this.running = false;
			return;
		}
		const now = performance.now();
		const dt = Math.min((now - this.lastTime) / 1000, MAX_DT);
		this.lastTime = now;
		const box = scrollBox(scroller);
		const threshold = this.threshold;
		const maxSpeed = this.maxSpeed;
		let velocityX = 0;
		let velocityY = 0;
		if (this.axisX) {
			velocityX = edgeVelocity(this.clientX, box.left, box.right, threshold, maxSpeed);
			if (velocityX !== 0 && !this.inlineRoom(target, velocityX)) {
				velocityX = 0;
			}
		}
		if (this.axisY) {
			velocityY = edgeVelocity(this.clientY, box.top, box.bottom, threshold, maxSpeed);
			const maxTop = target.scrollHeight - target.clientHeight;
			if (velocityY < 0 && target.scrollTop <= 0) {
				velocityY = 0;
			} else if (velocityY > 0 && target.scrollTop >= maxTop) {
				velocityY = 0;
			}
		}
		if (velocityX === 0 && velocityY === 0) {
			return;
		}
		const beforeLeft = target.scrollLeft;
		const beforeTop = target.scrollTop;
		if (dt > 0) {
			if (velocityX !== 0) {
				target.scrollLeft += velocityX * dt;
			}
			if (velocityY !== 0) {
				target.scrollTop += velocityY * dt;
			}
		}
		const dx = target.scrollLeft - beforeLeft;
		const dy = target.scrollTop - beforeTop;
		if ((dx !== 0 || dy !== 0) && isFunction(this.onScroll)) {
			this.onScroll({
				dx,
				dy,
				scroller,
			});
		}
		/*
		 * An onScroll that re-aims a drag feeds the pointer back through update,
		 * which has asked for the next frame already. A second request would run
		 * two ticks a frame, then four: every frame doubles the work.
		 */
		if (!this.running || this.frameId) {
			return;
		}
		this.frameId = globalThis.requestAnimationFrame(this.tick);
	}
	/**
	 * Whether the inline axis can still move the way a velocity asks. Left to
	 * right the offset runs from 0 up to the overflow. Right to left it runs
	 * from 0 down to minus the overflow.
	 * @param {Element} target - The node that scrolls.
	 * @param {number} velocity - Signed px/s: negative is toward the left.
	 * @returns {boolean} True while there is somewhere to go.
	 */
	inlineRoom(target, velocity) {
		const overflow = target.scrollWidth - target.clientWidth;
		this.rtl ??= globalThis.getComputedStyle(target).direction === 'rtl';
		const low = this.rtl ? -overflow : 0;
		const high = this.rtl ? 0 : overflow;
		return velocity < 0 ? target.scrollLeft > low : target.scrollLeft < high;
	}
	/**
	 * Whether a point lies in the band at a scrolling edge, on an axis this
	 * session moves: where update would scroll, whether or not the scroller
	 * has room left that way.
	 * @param {number} clientX - Pointer X.
	 * @param {number} clientY - Pointer Y.
	 * @returns {boolean} True inside the band, or past the box.
	 */
	inBand(clientX, clientY) {
		if (!this.scroller) {
			return false;
		}
		const box = scrollBox(this.scroller);
		if (this.axisX && edgeVelocity(clientX, box.left, box.right, this.threshold, this.maxSpeed) !== 0) {
			return true;
		}
		return this.axisY && edgeVelocity(clientY, box.top, box.bottom, this.threshold, this.maxSpeed) !== 0;
	}
	/**
	 * Stop the loop. Call on pointerleave, pointerup, and host detach.
	 * @returns {void}
	 */
	stop() {
		this.running = false;
		this.rtl = null;
		if (!this.frameId) {
			return;
		}
		globalThis.cancelAnimationFrame(this.frameId);
		this.frameId = 0;
	}
	/**
	 * Pointer-leave signal. Same as stop, named so a caller that owns the
	 * pointer can route leave without implying full teardown.
	 * @returns {void}
	 */
	leave() {
		this.stop();
	}
	/**
	 * Host detach. Same as stop.
	 * @returns {void}
	 */
	detach() {
		this.stop();
	}
	/**
	 * Adapter for the disposeItem protocol. Same as stop.
	 * @returns {void}
	 */
	unsubscribe() {
		this.stop();
	}
}
