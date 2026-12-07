/*
	DESCRIPTION: spotlight= behavior — the pointer half of the spotlight hover.
	A light follows the pointer across the box and fades out where it leaves.
	Armed, the element carries data-spotlight. A mouse or a pen that enters
	writes the entry point to --spotlight-x and --spotlight-y, in px from the
	element's top left and held inside its box, and sets data-spotlight-open.
	From then on the shared pointer feed (trackPointer) moves the light toward
	the pointer on every frame the pointer moves, a short trail behind it
	(followPoint), always inside the box. Leaving clears data-spotlight-open,
	so the light fades out where the pointer went out, and the feed is let go
	once the light comes to rest. Coming back in starts the light again at the
	new entry point. A touch has no hover, so it never opens the light
	(pointerHovers). Under reduced motion the light keeps to the pointer with
	no trail.
	The paint is effects.css. The element's own [data-spotlight-lane] child
	holds the light, so the template that carries spotlight= renders that node
	too.
	The value turns it on and off with the off values grab-pan reads (panOff):
	the bare attribute is on, and false, null, 0 and 'false' are off. A bound
	value arrives through applyValue, so install with no value arms nothing.
	One listener object, this behavior, serves every armed element. Each armed
	element keeps one SpotlightLight in a WeakMap.
	Author: TM-UWC-i0
	Date: 2026-11-06
*/
import { prefersReducedMotion } from '../environment/mediaQueries.js';
import { pointerHovers } from '../gestures/pointerHover.js';
import { followPoint, trackPointer } from '../gestures/pointerTrack.js';
import { clamp } from '../utilities.js';
import { panOff } from './panValue.js';
/* The share of the way to the pointer the light covers in a 60Hz frame. */
const FOLLOW_EASE = 0.3;
/* Within this many pixels of the pointer the light is at rest. */
const REST_PX = 0.5;
const lights = new WeakMap();
/**
 * The light of one armed element: where it stands, and its hold on the
 * shared pointer feed while it moves.
 */
class SpotlightLight {
	constructor(element) {
		this.element = element;
		this.x = 0;
		this.y = 0;
		this.ease = FOLLOW_EASE;
		this.moving = false;
		this.feed = null;
	}
	/*
	 * The light starts where the pointer came in, not where it last went out,
	 * so it fades in under the pointer. Only an open light holds the feed, so
	 * a page of armed elements reads no box while the pointer moves elsewhere.
	 */
	open(domEvent) {
		const box = this.element.getBoundingClientRect();
		this.x = clamp(domEvent.clientX - box.left, 0, box.width);
		this.y = clamp(domEvent.clientY - box.top, 0, box.height);
		this.moving = false;
		this.ease = prefersReducedMotion() ? 1 : FOLLOW_EASE;
		this.paint();
		this.element.setAttribute('data-spotlight-open', '');
		this.feed ??= trackPointer(this, this.follow);
	}
	// A light still on its way keeps the feed until it comes to rest.
	close() {
		this.element.removeAttribute('data-spotlight-open');
		if (!this.moving) {
			this.release();
		}
	}
	/**
	 * One frame of the shared pointer feed: a step toward the pointer, held
	 * inside the box.
	 * @param {object} frame - The feed's shared frame record.
	 * @returns {boolean} True while the light is still on its way.
	 */
	follow(frame) {
		const element = this.element;
		if (!element.isConnected) {
			this.release();
			return false;
		}
		const box = element.getBoundingClientRect();
		const targetX = clamp(frame.x - box.left, 0, box.width);
		const targetY = clamp(frame.y - box.top, 0, box.height);
		this.moving = followPoint(this, targetX, targetY, this.ease, frame.deltaMs, REST_PX);
		this.paint();
		if (!this.moving && !element.hasAttribute('data-spotlight-open')) {
			this.release();
		}
		return this.moving;
	}
	paint() {
		const style = this.element.style;
		style.setProperty('--spotlight-x', `${this.x}px`);
		style.setProperty('--spotlight-y', `${this.y}px`);
	}
	release() {
		this.feed?.unsubscribe();
		this.feed = null;
		this.moving = false;
	}
}
class SpotlightBehavior {
	name = 'spotlight';
	handleEvent(domEvent) {
		const light = lights.get(domEvent.currentTarget);
		if (!light) {
			return;
		}
		if (domEvent.type === 'pointerenter') {
			if (pointerHovers(domEvent)) {
				light.open(domEvent);
			}
			return;
		}
		light.close();
	}
	install(element, value) {
		if (value !== undefined) {
			this.applyValue(element, value);
		}
	}
	uninstall(element) {
		const light = lights.get(element);
		if (!light) {
			return;
		}
		light.release();
		lights.delete(element);
		element.removeEventListener('pointerenter', this);
		element.removeEventListener('pointerleave', this);
		element.removeAttribute('data-spotlight');
		element.removeAttribute('data-spotlight-open');
		element.style.removeProperty('--spotlight-x');
		element.style.removeProperty('--spotlight-y');
	}
	applyValue(element, value) {
		if (panOff(value)) {
			this.uninstall(element);
			return;
		}
		if (lights.has(element)) {
			return;
		}
		lights.set(element, new SpotlightLight(element));
		element.setAttribute('data-spotlight', '');
		element.addEventListener('pointerenter', this);
		element.addEventListener('pointerleave', this);
	}
}
export const spotlight = new SpotlightBehavior();
