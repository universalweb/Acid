/*
	gestures/pointerTrack.js — one pointer feed for decoration that follows
	the pointer. One set of window listeners, capture phase and passive,
	serves every subscriber: attached with the first subscription and removed
	with the last. A pointer event only records. One animation frame hands
	every subscriber the same frame record, and a subscriber still moving
	toward the pointer asks for the next frame by returning true, so a
	pointer at rest costs no frames.
	Author: TM-UWC-i0
	Date: 2026-10-15
*/
import { isInteractive } from '../dom/interactive.js';
import { rafCoalesce, rafCoalesceCancel } from '../dom/rafCoalesce.js';
import { isScrollKey } from '../dom/scrollRoot.js';
import { mediaMatches } from '../environment/mediaQueries.js';
/* One frame at 60Hz. A frame after a rest is timed as one. */
const FRAME_MS = 1000 / 60;
/* A longer gap (a hidden tab, a stall) snaps instead of lurching. */
const MAX_FRAME_MS = 64;
const FEED_EVENTS = [
	'pointermove', 'pointerdown', 'pointerup', 'pointercancel', 'pointerout', 'blur', 'scroll', 'wheel', 'keydown',
];
/*
 * Frames to read the path again after a scroll starts, about as long as a
 * smooth scroll runs.
 */
const REFRESH_FRAMES = 30;
/*
 * The element under a point, through every open shadow root. A
 * pointer-events: none element (a follower's ring) is never hit.
 */
function deepestAt(x, y) {
	let element = document.elementFromPoint(x, y);
	let inner = element?.shadowRoot?.elementFromPoint(x, y) ?? null;
	while (inner && inner !== element) {
		element = inner;
		inner = element.shadowRoot?.elementFromPoint(x, y) ?? null;
	}
	return element;
}
/*
 * A composed path for an element with no event: up the flat tree (a
 * slotted node to its slot, a shadow root to its host), nearest first.
 */
function flatPath(element) {
	const path = [];
	let node = element;
	while (node) {
		path.push(node);
		if (node.assignedSlot) {
			node = node.assignedSlot;
		} else if (node.parentNode instanceof ShadowRoot) {
			node = node.parentNode.host;
		} else {
			node = node.parentNode;
		}
	}
	path.push(globalThis);
	return path;
}
/**
 * One subscriber. `run` calls the owner's frame method with the shared record.
 */
class PointerSubscription {
	constructor(feed, owner, onFrame) {
		this.feed = feed;
		this.owner = owner;
		this.onFrame = onFrame;
	}
	run(frame) {
		return this.onFrame.call(this.owner, frame) === true;
	}
	/**
	 * Ask for a frame without a pointer event, after a setting changed.
	 */
	wake() {
		this.feed.schedule();
	}
	unsubscribe() {
		this.feed.remove(this);
	}
}
class PointerFeed {
	constructor() {
		this.subscriptions = [];
		this.attached = false;
		this.lastTime = 0;
		/*
		 * Frames left to hit-test again. No pointer event follows a scroll, so
		 * what lies under a still pointer is read again while the page moves.
		 */
		this.refreshFrames = 0;
		/*
		 * The record every subscriber reads. It is reused, never copied: a
		 * subscriber that keeps a value copies that value.
		 */
		this.frame = {
			x: 0,
			y: 0,
			pressed: false,
			inside: false,
			pointerType: '',
			path: [],
			moved: false,
			deltaMs: FRAME_MS,
		};
	}
	add(subscription) {
		this.subscriptions.push(subscription);
		if (!this.attached) {
			this.attach();
		}
	}
	remove(subscription) {
		const index = this.subscriptions.indexOf(subscription);
		if (index === -1) {
			return;
		}
		this.subscriptions.splice(index, 1);
		if (this.subscriptions.length === 0) {
			this.detach();
		}
	}
	attach() {
		this.attached = true;
		const eventCount = FEED_EVENTS.length;
		for (let index = 0; index < eventCount; index += 1) {
			globalThis.addEventListener(FEED_EVENTS[index], this, {
				capture: true,
				passive: true,
			});
		}
	}
	detach() {
		this.attached = false;
		const eventCount = FEED_EVENTS.length;
		for (let index = 0; index < eventCount; index += 1) {
			globalThis.removeEventListener(FEED_EVENTS[index], this, {
				capture: true,
			});
		}
		rafCoalesceCancel(this);
		this.lastTime = 0;
		this.refreshFrames = 0;
		this.frame.inside = false;
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'pointerout': {
				// A null relatedTarget is the pointer leaving the window.
				if (domEvent.relatedTarget === null) {
					this.leave();
				}
				break;
			}
			case 'blur': {
				if (domEvent.target === globalThis) {
					this.leave();
				}
				break;
			}
			case 'scroll': {
				// Only the document's own scroll gets here: a box's scroll is not composed.
				this.markStale();
				break;
			}
			case 'wheel': {
				this.markStale();
				break;
			}
			case 'keydown': {
				if (isScrollKey(domEvent.key)) {
					this.markStale();
				}
				break;
			}
			default: {
				this.record(domEvent);
				break;
			}
		}
	}
	record(domEvent) {
		const frame = this.frame;
		frame.x = domEvent.clientX;
		frame.y = domEvent.clientY;
		// buttons on every event: a release outside the window still reads up.
		frame.pressed = domEvent.type !== 'pointercancel' && domEvent.buttons !== 0;
		frame.pointerType = domEvent.pointerType;
		frame.path = domEvent.composedPath();
		frame.inside = true;
		frame.moved = true;
		this.schedule();
	}
	markStale() {
		if (this.frame.inside) {
			this.refreshFrames = REFRESH_FRAMES;
			this.schedule();
		}
	}
	refreshPath() {
		const target = deepestAt(this.frame.x, this.frame.y);
		if (target) {
			this.frame.path = flatPath(target);
			this.frame.moved = true;
		}
	}
	leave() {
		this.frame.inside = false;
		this.frame.pressed = false;
		this.frame.moved = true;
		this.schedule();
	}
	schedule() {
		if (this.attached) {
			rafCoalesce(this, this.tick);
		}
	}
	tick() {
		const now = globalThis.performance.now();
		const frame = this.frame;
		frame.deltaMs = this.lastTime === 0 ? FRAME_MS : Math.min(now - this.lastTime, MAX_FRAME_MS);
		this.lastTime = now;
		let again = false;
		if (this.refreshFrames > 0) {
			this.refreshFrames -= 1;
			this.refreshPath();
			again = this.refreshFrames > 0;
		}
		// Backward, so a subscriber that unsubscribes in its frame shifts nothing still to run.
		for (let index = this.subscriptions.length - 1; index >= 0; index -= 1) {
			if (this.subscriptions[index]?.run(frame)) {
				again = true;
			}
		}
		frame.moved = false;
		if (again) {
			this.schedule();
			return;
		}
		this.lastTime = 0;
	}
}
const sharedFeed = new PointerFeed();
/**
 * Follow the pointer. `onFrame(frame)` runs on `owner` at most once per
 * animation frame while the pointer moves, and again on the next frame
 * whenever it returns true. The frame record is shared and reused:
 * `{ x, y, pressed, inside, pointerType, path, moved, deltaMs }`. x and y
 * are viewport (client) pixels; inside is false once the pointer has left
 * the window; path is the last event's composed path; moved is true on the
 * first frame after a pointer event.
 * @param {object} owner - The `this` of every onFrame call.
 * @param {Function} onFrame - The owner's frame method.
 * @returns {PointerSubscription} A handle with `unsubscribe()` and `wake()`.
 */
export function trackPointer(owner, onFrame) {
	const subscription = new PointerSubscription(sharedFeed, owner, onFrame);
	sharedFeed.add(subscription);
	return subscription;
}
function isElementNode(node) {
	return node?.nodeType === 1;
}
function isDisabled(element) {
	return element.matches(':disabled') || element.getAttribute('aria-disabled') === 'true';
}
/**
 * What the pointer is over, for a follower that changes shape on it: the
 * nearest element on the path with `data-cursor-text`, else the nearest
 * interactive element (a link, a button, a form control or its label, a
 * summary, an interactive ARIA role, a tabindex of 0 or more). A disabled
 * one counts as none.
 * @param {Array<EventTarget>} path - A composed path, nearest first.
 * @returns {Element|null} The target, or null.
 */
export function interactiveTarget(path) {
	let interactive = null;
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		if (!isElementNode(node)) {
			continue;
		}
		if (node.hasAttribute('data-cursor-text')) {
			return node;
		}
		if (interactive === null && isInteractive(node)) {
			interactive = node;
		}
	}
	if (interactive && isDisabled(interactive)) {
		return null;
	}
	return interactive;
}
/**
 * The open top-layer surface on the path, if any: a modal dialog or an open
 * popover. A follower steps aside over one, because it paints above. With
 * stopAt, the walk ends there: a surface a box holds counts, and one the box
 * itself sits in does not.
 * @param {Array<EventTarget>} path - A composed path, nearest first.
 * @param {EventTarget} [stopAt] - Where the walk ends, not counted.
 * @returns {Element|null} The surface, or null.
 */
export function topLayerIn(path, stopAt) {
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		if (node === stopAt) {
			return null;
		}
		if (isElementNode(node) && node.matches(':modal, :popover-open')) {
			return node;
		}
	}
	return null;
}
/**
 * Whether a pointer decoration should run here: a pointer that hovers and
 * points finely, and no forced colours.
 * @returns {boolean} True for a mouse or a trackpad.
 */
export function cursorAllowed() {
	return mediaMatches('hover') && mediaMatches('pointerFine') && !mediaMatches('forcedColors');
}
/* The holds on each element that hides the system cursor, so two drawn cursors can share one scope. */
const cursorHolds = new WeakMap();
/**
 * Hide the system cursor over an element and all it holds, for a cursor
 * drawn in its place: data-cursor="none" (reset.css). Holds on one element
 * nest, and the last release takes the mark off. A mark the page wrote
 * itself stays.
 * @param {Element} element - The scope.
 * @returns {Function} Release, safe to call twice.
 */
export function hideCursor(element) {
	let hold = cursorHolds.get(element);
	if (!hold) {
		hold = {
			count: 0,
			marked: element.getAttribute('data-cursor') !== 'none',
		};
		cursorHolds.set(element, hold);
		if (hold.marked) {
			element.setAttribute('data-cursor', 'none');
		}
	}
	hold.count += 1;
	let released = false;
	return () => {
		if (released) {
			return;
		}
		released = true;
		hold.count -= 1;
		if (hold.count > 0) {
			return;
		}
		cursorHolds.delete(element);
		if (hold.marked) {
			element.removeAttribute('data-cursor');
		}
	};
}
/**
 * One step of a trail toward a target, the same speed at any frame rate:
 * `ease` is the share of the distance covered in a 60Hz frame, so 1 snaps.
 * @param {number} current - Where the follower is.
 * @param {number} target - Where the pointer is.
 * @param {number} ease - 0 to 1.
 * @param {number} deltaMs - Time since the last frame.
 * @returns {number} The next position.
 */
export function followStep(current, target, ease, deltaMs) {
	if (ease >= 1) {
		return target;
	}
	const share = 1 - ((1 - Math.max(ease, 0)) ** (deltaMs / FRAME_MS));
	return current + ((target - current) * share);
}
/**
 * One step of a point toward a target, on both axes, written in place.
 * The caller keeps the ease, a reduced-motion ease of 1 included, and how
 * close counts as rest.
 * @param {{ x: number, y: number }} point - The point that moves.
 * @param {number} x - Target x.
 * @param {number} y - Target y.
 * @param {number} ease - 0 to 1. 1 snaps.
 * @param {number} deltaMs - Time since the last frame.
 * @param {number} rest - Still moving while either axis is farther than this.
 * @returns {boolean} True while either axis is still more than rest away.
 */
export function followPoint(point, x, y, ease, deltaMs, rest) {
	point.x = followStep(point.x, x, ease, deltaMs);
	point.y = followStep(point.y, y, ease, deltaMs);
	return Math.abs(x - point.x) > rest || Math.abs(y - point.y) > rest;
}
/**
 * Place a fixed element's origin at a viewport point. translate only, so
 * the move stays on the compositor and leaves scale to the sheet.
 * @param {HTMLElement} element - The moving element.
 * @param {number} x - Client x in pixels.
 * @param {number} y - Client y in pixels.
 */
export function placeAt(element, x, y) {
	element.style.translate = `${x}px ${y}px`;
}
