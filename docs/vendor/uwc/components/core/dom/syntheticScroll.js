/*
	syntheticScroll — a box that scrolls in script. The box clips the axis it
	scrolls and its content moves by translate, a move the compositor makes, so
	the box needs no native scroller: no platform scrollbar shows, and the axis
	it does not scroll may stay visible, so a shadow or a lift that reaches past
	the box is never cut.
	The engine puts the scroll API on the box itself: scrollLeft and scrollTop
	(read and written, clamped, scrollLeft counting down from 0 right to left as
	the platform's does), scrollWidth and scrollHeight, and scroll, scrollTo and
	scrollBy. It sends scroll at most once a frame while the content moves, and
	scrollend once it settles. Code that scrolls a box through that API (a strip
	pager, a pan, an edge scroll, a follow of the end) scrolls this one as it is.
	What it answers:
	  wheel   eases toward where the wheel aims. A gesture belongs to whoever
	          takes its first wheel until the wheel goes quiet. The scrolling
	          axis is kept even at its ends, so the page never swipes back: a
	          wheel at an end is first left to a listener further out (a wheel
	          that steps pivots), and kept when none takes it. The other axis is
	          the page's, and with scrollChain the block axis passes on at its
	          ends.
	  touch   a finger or a pen drags the content and throws it. The throw
	          slows to rest, and a touch that catches it stops it and presses
	          nothing.
	  keys    arrows, Page Up, Page Down, Home, End and space, while the box
	          itself has focus.
	A smooth scroll runs on --duration-slow and --ease-out, and the wheel's ease
	on --duration-fast, so reduced motion lands at once.
	A tween, a glide or a fling can run as one animation of the translate
	property, tagged SYNTHETIC_MOTION_ID. Its start time is the clock's present,
	so the first frame already moves. While a glide or a throw runs, the scroll
	offset is that animation's own curve at its current time. A tween's offset
	is its curve at that time. The frame loop still sends scroll. The frame
	loop moves the content itself where the platform cannot run that animation,
	or where motion is reduced.
	setExtent(before, after) adds block-axis pixels the content does not lay
	out, before it and after it. The translate is the scroll offset minus the
	part before the content, so the laid-out box stays on the reader's place.
	A change of that part while an animation runs continues the move on the
	frame stepper. A change of the part after only moves the limit.
	The scroll length is the content's own box and the box's padding, never
	what overflows them: a lifted tile or a ring that reaches past the content
	does not lengthen the scroll.
	A transform on the content is the containing block of a fixed element inside
	it, so an overlay inside opens in the top layer.
	The content keeps a layer of its own (will-change) for as long as the engine
	is on the box. A layer raised as a scroll starts paints the whole content on
	that first frame, and a phone shows it as a hitch at the start of a swipe.
	One engine per box, keyed to the box node. uninstall gives the box its own
	scroll API back.
	── USAGE ─────────────────────────────────────────────────────────────
	  const engine = SyntheticScroll.install(viewport, content, { axis: 'x' });
	  viewport.scrollTo({ left: 240, behavior: 'smooth' });
	  engine.uninstall();
	──────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-11-29
*/
import { prefersReducedMotion } from '../environment/mediaQueries.js';
import { createPointerDrag } from '../gestures/createPointerDrag.js';
import {
	FLING_DECAY_MS, FLING_END_PX, FLING_MIN, FLING_REST, FlingAxis, FlingCatch, FlingSamples,
} from '../gestures/fling.js';
import { WHEEL_QUIET_MS, wheelPixels } from '../gestures/wheelDelta.js';
import { isObject } from '../utilities.js';
import { rafCoalesce, rafCoalesceCancel } from './rafCoalesce.js';
import { ResizeWatch } from './resizeWatch.js';
import { SCROLL_EDGE_PX } from './stripPage.js';
// What an axis is doing.
const IDLE = 'idle';
const TWEEN = 'tween';
const GLIDE = 'glide';
const FLING = 'fling';
// Who a wheel gesture belongs to: the box, or a listener further out.
const WHEEL_BOX = 'box';
const WHEEL_OUT = 'out';
// A smooth scroll's time, and the wheel's ease, when the page sets no token.
const SMOOTH_MS = 400;
const WHEEL_EASE_MS = 180;
// The wheel's ease spans this many time constants in --duration-fast, so it has all but landed by then.
const WHEEL_EASE_SPANS = 4;
// A frame longer than this (a tab that was away) moves as one this long.
const FRAME_CAP_MS = 48;
// One arrow press scrolls this far, and one page this share of the view.
const ARROW_PX = 40;
const PAGE_SHARE = 0.875;
// A glide this close to where it aims has landed.
const LAND_PX = 0.5;
// A chord of an exponential approach stays within this many pixels.
const CHORD_PX = 0.25;
// The most stops one linear() easing carries.
const MAX_MOTION_KNOTS = 128;
// The translate animation the engine starts. A list in motion ignores this one.
export const SYNTHETIC_MOTION_ID = 'uwc-synthetic-scroll';
/*
 * Inside a frame the document timeline can sit a few milliseconds behind
 * performance.now(). A start time taken from the later clock has not begun
 * on that frame, so the frame holds still. The animation's clock is the
 * timeline when the two still agree.
 */
const TIMELINE_SKEW_MS = 50;
// Null until the first move asks. A check that accepts every easing is not linear().
let compositorMotion = null;
// The curve's time for a share of a tween: Newton's steps, then the halvings that finish where they stall.
const NEWTON_STEPS = 8;
const HALVING_STEPS = 32;
// The curve a smooth scroll falls back to: the --ease-out token's.
const EASE_OUT_CURVE = Object.freeze([
	0.16,
	1,
	0.3,
	1,
]);
const KEYWORD_CURVES = new Map([
	[
		'linear',
		[
			0,
			0,
			1,
			1,
		],
	],
	[
		'ease',
		[
			0.25,
			0.1,
			0.25,
			1,
		],
	],
	[
		'ease-in',
		[
			0.42,
			0,
			1,
			1,
		],
	],
	[
		'ease-out',
		[
			0,
			0,
			0.58,
			1,
		],
	],
	[
		'ease-in-out',
		[
			0.42,
			0,
			0.58,
			1,
		],
	],
]);
const CUBIC_BEZIER = /^cubic-bezier\(([^)]*)\)$/;
const WHEEL_LISTEN = Object.freeze({
	passive: false,
});
// The listener that keeps a wheel no one further out took. It hears one wheel and leaves.
const WHEEL_GUARD = Object.freeze({
	passive: false,
	once: true,
});
// The engine on each box.
const engines = new WeakMap();
/*
 * Wheels a box at its end keeps, as a contained scroller does: a synthetic
 * scroller further out lets them pass, while any other listener may still
 * take one.
 */
const keptWheels = new WeakSet();
// The scroll API the engine replaces on the box, and gives back.
const SCROLL_API = Object.freeze([
	'scrollLeft',
	'scrollTop',
	'scrollWidth',
	'scrollHeight',
	'scroll',
	'scrollTo',
	'scrollBy',
]);
function readScrollLeft() {
	return engines.get(this)?.readLeft() ?? 0;
}
function writeScrollLeft(value) {
	engines.get(this)?.writeLeft(value);
}
function readScrollTop() {
	return engines.get(this)?.readTop() ?? 0;
}
function writeScrollTop(value) {
	engines.get(this)?.writeTop(value);
}
function readScrollWidth() {
	return engines.get(this)?.scrollSize('x') ?? 0;
}
function readScrollHeight() {
	return engines.get(this)?.scrollSize('y') ?? 0;
}
function scrollBoxTo(first, second) {
	engines.get(this)?.scrollWith(first, second, false);
}
function scrollBoxBy(first, second) {
	engines.get(this)?.scrollWith(first, second, true);
}
const SYNTHETIC_API = Object.freeze({
	scrollLeft: {
		get: readScrollLeft,
		set: writeScrollLeft,
		configurable: true,
	},
	scrollTop: {
		get: readScrollTop,
		set: writeScrollTop,
		configurable: true,
	},
	scrollWidth: {
		get: readScrollWidth,
		configurable: true,
	},
	scrollHeight: {
		get: readScrollHeight,
		configurable: true,
	},
	scroll: {
		value: scrollBoxTo,
		writable: true,
		configurable: true,
	},
	scrollTo: {
		value: scrollBoxTo,
		writable: true,
		configurable: true,
	},
	scrollBy: {
		value: scrollBoxBy,
		writable: true,
		configurable: true,
	},
});
/**
 * The platform's own descriptor of one scroll member, from the box's prototypes.
 * @param {Element} element - The box.
 * @param {string} key - The member.
 * @returns {PropertyDescriptor|null} The descriptor, or null where the platform has none.
 */
function platformDescriptor(element, key) {
	for (let prototype = Object.getPrototypeOf(element); prototype !== null; prototype = Object.getPrototypeOf(prototype)) {
		const descriptor = Object.getOwnPropertyDescriptor(prototype, key);
		if (descriptor) {
			return descriptor;
		}
	}
	return null;
}
/*
 * Give the box the platform's scroll API back. The members stay the box's own,
 * each one the platform's accessor or method, so the box acts as it did.
 */
function restorePlatformApi(element) {
	const keyCount = SCROLL_API.length;
	for (let index = 0; index < keyCount; index += 1) {
		const key = SCROLL_API[index];
		Object.defineProperty(element, key, platformDescriptor(element, key) ?? {
			value: undefined,
			writable: true,
			configurable: true,
		});
	}
}
// A length that lands on a device pixel, as the platform's scroll offsets do.
function snapPx(value) {
	const ratio = globalThis.devicePixelRatio || 1;
	return Math.round(value * ratio) / ratio;
}
// A scroll offset handed in by a caller. Anything that is not a finite number is 0, as the platform reads it.
function finiteNumber(value) {
	const number = Number(value);
	return Number.isFinite(number) ? number : 0;
}
/**
 * A CSS time in milliseconds.
 * @param {string} text - The value of a duration token, such as 0.4s or 180ms.
 * @param {number} fallback - Milliseconds when there is no value.
 * @returns {number} Milliseconds.
 */
function durationOf(text, fallback) {
	const value = String(text ?? '').trim();
	const amount = Number.parseFloat(value);
	if (!Number.isFinite(amount)) {
		return fallback;
	}
	if (value.endsWith('ms')) {
		return amount;
	}
	return amount * 1000;
}
/**
 * The four control values of a CSS easing. A keyword or a cubic-bezier reads
 * as written; anything else (steps, linear with stops) takes the ease-out curve.
 * @param {string} text - The value of an ease token.
 * @returns {number[]} x1, y1, x2 and y2.
 */
function curveOf(text) {
	const value = String(text ?? '').trim();
	if (KEYWORD_CURVES.has(value)) {
		return KEYWORD_CURVES.get(value);
	}
	const found = CUBIC_BEZIER.exec(value);
	if (!found) {
		return EASE_OUT_CURVE;
	}
	const numbers = found[1].split(',').map(Number);
	if (numbers.length !== 4 || !numbers.every(Number.isFinite)) {
		return EASE_OUT_CURVE;
	}
	return numbers;
}
// One coordinate of a cubic Bézier through 0 and 1 at time t, from its two inner control values.
function bezierPoint(first, second, time) {
	const outer = 3 * first;
	const middle = (3 * (second - first)) - outer;
	const inner = 1 - outer - middle;
	return ((((inner * time) + middle) * time) + outer) * time;
}
// How fast that coordinate changes at time t.
function bezierSlope(first, second, time) {
	const outer = 3 * first;
	const middle = (3 * (second - first)) - outer;
	const inner = 1 - outer - middle;
	return (((3 * inner * time) + (2 * middle)) * time) + outer;
}
/**
 * The progress of a CSS cubic-bezier at a share of its time. The curve's own
 * time for that share is found by Newton's method, and by halving where the
 * curve is too flat for it.
 * @param {number[]} curve - x1, y1, x2 and y2.
 * @param {number} share - The share of the time gone, 0 to 1.
 * @returns {number} The progress.
 */
function bezierAt(curve, share) {
	if (share <= 0) {
		return 0;
	}
	if (share >= 1) {
		return 1;
	}
	let time = share;
	for (let attempt = 0; attempt < NEWTON_STEPS; attempt += 1) {
		const miss = bezierPoint(curve[0], curve[2], time) - share;
		if (Math.abs(miss) < 1e-6) {
			return bezierPoint(curve[1], curve[3], time);
		}
		const slope = bezierSlope(curve[0], curve[2], time);
		if (Math.abs(slope) < 1e-6) {
			break;
		}
		time -= miss / slope;
	}
	let low = 0;
	let high = 1;
	time = share;
	for (let attempt = 0; attempt < HALVING_STEPS; attempt += 1) {
		if (bezierPoint(curve[0], curve[2], time) < share) {
			low = time;
		} else {
			high = time;
		}
		time = (low + high) / 2;
	}
	return bezierPoint(curve[1], curve[3], time);
}
/**
 * Where a tween is after `elapsed` milliseconds. At the end of its duration it is `to`.
 * @param {number} from - The place it started, in px.
 * @param {number} to - The place it ends, in px.
 * @param {number[]} curve - x1, y1, x2 and y2.
 * @param {number} elapsed - Milliseconds since it started.
 * @param {number} duration - The tween's length, in milliseconds.
 * @returns {number} The place, in px.
 */
export function tweenPosition(from, to, curve, elapsed, duration) {
	if (!(duration > 0) || elapsed >= duration) {
		return to;
	}
	if (elapsed <= 0) {
		return from;
	}
	return from + ((to - from) * bezierAt(curve, elapsed / duration));
}
/**
 * Where a glide is after `elapsed` milliseconds. It has landed once it is within LAND_PX of `to`.
 * @param {number} from - The place it started, in px.
 * @param {number} to - The place it aims at, in px.
 * @param {number} elapsed - Milliseconds since it started.
 * @param {number} span - The ease, as a time constant in milliseconds.
 * @returns {number} The place, in px.
 */
export function glidePosition(from, to, elapsed, span) {
	if (!(span > 0) || elapsed <= 0) {
		return from;
	}
	const place = to + ((from - to) * Math.exp(-elapsed / span));
	if (Math.abs(to - place) <= LAND_PX) {
		return to;
	}
	return place;
}
/**
 * How long a glide runs before it has landed.
 * @param {number} from - The place it started, in px.
 * @param {number} to - The place it aims at, in px.
 * @param {number} span - The ease, as a time constant in milliseconds.
 * @returns {number} Milliseconds. 0 when it has already landed.
 */
export function glideDuration(from, to, span) {
	const distance = Math.abs(to - from);
	if (!(span > 0) || distance <= LAND_PX) {
		return 0;
	}
	return span * Math.log(distance / LAND_PX);
}
/**
 * Where a throw is after `elapsed` milliseconds.
 * @param {number} from - The place it started, in px.
 * @param {number} velocity - The speed it started at, in px per ms.
 * @param {number} elapsed - Milliseconds since it started.
 * @returns {number} The place, in px.
 */
export function flingPosition(from, velocity, elapsed) {
	if (elapsed <= 0) {
		return from;
	}
	return from + (velocity * FLING_DECAY_MS * (1 - Math.exp(-elapsed / FLING_DECAY_MS)));
}
/**
 * The speed a throw still has after `elapsed` milliseconds.
 * @param {number} velocity - The speed it started at, in px per ms.
 * @param {number} elapsed - Milliseconds since it started.
 * @returns {number} The speed, in px per ms.
 */
export function flingSpeed(velocity, elapsed) {
	if (elapsed <= 0) {
		return velocity;
	}
	return velocity * Math.exp(-elapsed / FLING_DECAY_MS);
}
/**
 * How long a throw runs before it has rested, before an edge cuts it short.
 * It rests once its speed is under FLING_REST and the coast it has left is at most FLING_END_PX.
 * @param {number} velocity - The speed it started at, in px per ms.
 * @returns {number} Milliseconds. 0 when it has already rested.
 */
export function flingRestDuration(velocity) {
	const speed = Math.abs(velocity);
	const coast = speed * FLING_DECAY_MS;
	if (speed < FLING_REST && coast <= FLING_END_PX) {
		return 0;
	}
	const untilRest = speed < FLING_REST ? 0 : FLING_DECAY_MS * Math.log(speed / FLING_REST);
	const untilCoast = coast <= FLING_END_PX ? 0 : FLING_DECAY_MS * Math.log(coast / FLING_END_PX);
	return Math.max(untilRest, untilCoast);
}
/**
 * When a throw reaches 0 or `limit`, if it would pass that edge before it rests.
 * A throw that starts on or past the edge it moves toward has already arrived.
 * @param {number} from - The place it started, in px.
 * @param {number} velocity - The speed it started at, in px per ms.
 * @param {number} limit - The furthest the axis goes, in px.
 * @returns {number|null} Milliseconds, 0 when it is already there, or null when the throw rests first.
 */
export function flingEdgeTime(from, velocity, limit) {
	if (velocity > 0 && from >= limit) {
		return 0;
	}
	if (velocity < 0 && from <= 0) {
		return 0;
	}
	const coast = velocity * FLING_DECAY_MS;
	if (coast === 0) {
		return null;
	}
	let edge = null;
	if (velocity > 0 && from < limit && from + coast > limit) {
		edge = limit;
	} else if (velocity < 0 && from > 0 && from + coast < 0) {
		edge = 0;
	}
	if (edge === null) {
		return null;
	}
	const share = (edge - from) / coast;
	if (share <= 0) {
		return 0;
	}
	if (share >= 1) {
		return null;
	}
	return -FLING_DECAY_MS * Math.log(1 - share);
}
/**
 * How long a throw runs. An edge it would pass cuts this short of the time it rests.
 * @param {number} from - The place it started, in px.
 * @param {number} velocity - The speed it started at, in px per ms.
 * @param {number} limit - The furthest the axis goes, in px.
 * @returns {number} Milliseconds.
 */
export function flingDuration(from, velocity, limit) {
	const rest = flingRestDuration(velocity);
	const edge = flingEdgeTime(from, velocity, limit);
	if (edge === null) {
		return rest;
	}
	return Math.min(rest, edge);
}
/**
 * Stops of one exponential approach, spaced so each chord stays within CHORD_PX.
 * The approach is A * (1 - exp(-t / tau)): a throw's A is its speed times the
 * decay, a glide's A is the distance it aims across. The last stop is the end.
 * @param {ScrollAxis} axis - The glide or throw the compositor is about to run.
 * @returns {{input: number, output: number}[]} Input and output shares, from 0 to 1.
 */
function motionKnots(axis) {
	const knots = [
		{
			input: 0,
			output: 0,
		},
	];
	const duration = axis.motionDuration;
	const amplitude = axis.mode === FLING ? Math.abs(axis.motionVelocity) * FLING_DECAY_MS : Math.abs(axis.motionEnd - axis.motionFrom);
	const tau = axis.mode === FLING ? FLING_DECAY_MS : axis.motionSpan;
	if (!(duration > 0) || !(tau > 0) || !(amplitude > 0)) {
		knots.push({
			input: 1,
			output: 1,
		});
		return knots;
	}
	const step0 = tau * Math.sqrt((8 * CHORD_PX) / amplitude);
	let time = 0;
	let lastInput = 0;
	while (knots.length < MAX_MOTION_KNOTS - 1) {
		const step = step0 * Math.exp(time / (2 * tau));
		const next = time + step;
		if (!(next > time) || !(next < duration)) {
			break;
		}
		time = next;
		const input = Number(((time / duration) * 100).toFixed(6)) / 100;
		if (input > lastInput && input < 1) {
			knots.push({
				input,
				output: shareFixed(knotShare(axis, time)),
			});
			lastInput = input;
		}
	}
	knots.push({
		input: 1,
		output: 1,
	});
	return knots;
}
// The output share of a glide or a throw at one time, 0 at the start and 1 at the end.
function knotShare(axis, time) {
	const delta = axis.motionEnd - axis.motionFrom;
	if (delta === 0) {
		return 1;
	}
	let place = flingPosition(axis.motionFrom, axis.motionVelocity, time);
	if (axis.mode === GLIDE) {
		place = glidePosition(axis.motionFrom, axis.motionEnd, time, axis.motionSpan);
	}
	return (place - axis.motionFrom) / delta;
}
// A share clamped into the easing's range, at six decimals.
function shareFixed(share) {
	let clamped = share;
	if (clamped < 0) {
		clamped = 0;
	} else if (clamped > 1) {
		clamped = 1;
	}
	return Number(clamped.toFixed(6));
}
/**
 * Where a glide or a throw's easing puts the axis.
 * @param {number} from - The place the animation started, in px.
 * @param {number} end - The place the animation ends, in px.
 * @param {{input: number, output: number}[]} knots - The easing's stops.
 * @param {number} elapsed - Milliseconds since the animation started.
 * @param {number} duration - The animation's length, in milliseconds.
 * @returns {number} The place, in px, before it is snapped.
 */
function knotPlace(from, end, knots, elapsed, duration) {
	if (!(duration > 0) || elapsed <= 0) {
		return from;
	}
	if (elapsed >= duration) {
		return end;
	}
	return from + ((end - from) * knotOutput(knots, elapsed / duration));
}
// The easing's output at an input share, piecewise linear between the stops.
function knotOutput(knots, input) {
	if (!(input > 0)) {
		return 0;
	}
	if (input >= 1) {
		return 1;
	}
	const count = knots.length;
	let index = 1;
	while (index < count && knots[index].input < input) {
		index += 1;
	}
	if (index >= count) {
		return 1;
	}
	const right = knots[index];
	const left = knots[index - 1];
	const span = right.input - left.input;
	if (!(span > 0)) {
		return right.output;
	}
	const along = (input - left.input) / span;
	return left.output + ((right.output - left.output) * along);
}
/**
 * Whether this platform can run one easing of the translate property.
 * A support check that accepts an easing that is not one does not count.
 * @returns {boolean} True when element.animate and a real linear() easing are both there.
 */
function compositorMotionReady() {
	if (compositorMotion !== null) {
		return compositorMotion;
	}
	const animate = globalThis.Element?.prototype?.animate;
	const supports = globalThis.CSS?.supports;
	if (typeof animate !== 'function' || typeof supports !== 'function') {
		compositorMotion = false;
		return false;
	}
	const acceptsAny = supports('animation-timing-function', 'not-an-easing(1)');
	const acceptsLinear = supports('animation-timing-function', 'linear(0, 1)');
	if (acceptsAny || !acceptsLinear) {
		compositorMotion = false;
		return false;
	}
	compositorMotion = true;
	return compositorMotion;
}
// The clock a translate animation runs on: the document timeline, or performance.now() when that timeline is not the same clock.
function motionClock() {
	const now = globalThis.performance.now();
	const timeline = globalThis.document?.timeline?.currentTime;
	if (typeof timeline === 'number' && Number.isFinite(timeline) && Math.abs(timeline - now) < TIMELINE_SKEW_MS) {
		return timeline;
	}
	return now;
}
// One cubic-bezier() easing from the curve's four control values.
function bezierEasing(curve) {
	return `cubic-bezier(${curve[0]}, ${curve[1]}, ${curve[2]}, ${curve[3]})`;
}
// One linear() easing. Each stop is an output share at an input percentage. The ends stay 0 and 1.
function linearEasing(knots) {
	const last = knots.length - 1;
	let body = '0 0%';
	for (let index = 1; index < last; index += 1) {
		const knot = knots[index];
		body = `${body}, ${knot.output.toFixed(6)} ${(knot.input * 100).toFixed(6)}%`;
	}
	return `linear(${body}, 1 100%)`;
}
/**
 * One axis of the box: where its content is, counted from the start edge, and
 * the move it is making.
 */
class ScrollAxis {
	constructor(key) {
		// 'x' or 'y'.
		this.key = key;
		this.pos = 0;
		this.mode = IDLE;
		// A tween runs from `from` to `to`, starting at `start`, over `duration` on `curve`. A glide aims at `to`.
		this.from = 0;
		this.to = 0;
		this.start = 0;
		this.duration = 0;
		this.curve = EASE_OUT_CURVE;
		// A throw's speed in pixels per millisecond. The exact place lives on `fling`.
		this.velocity = 0;
		this.fling = new FlingAxis();
		// A move the compositor is running. A glide or a throw reads its knots; a tween reads its curve.
		this.compositor = false;
		this.motion = null;
		this.motionFrom = 0;
		this.motionEnd = 0;
		this.motionDuration = 0;
		this.motionVelocity = 0;
		this.motionSpan = 0;
		this.motionKnots = null;
		// The place a scroll event last told. A read updates pos without sending one.
		this.sent = 0;
	}
	moving() {
		return this.mode !== IDLE;
	}
	// Where the axis is headed: a glide's aim, else where it is.
	aim() {
		if (this.mode === GLIDE) {
			return this.to;
		}
		return this.pos;
	}
	stop() {
		this.mode = IDLE;
		this.velocity = 0;
		this.compositor = false;
		this.motion = null;
		this.motionKnots = null;
		this.fling.halt();
	}
	/**
	 * Where the axis is one frame on. A move that reaches its end, or runs
	 * into an edge, stops.
	 * @param {number} now - The frame's time, in milliseconds.
	 * @param {number} elapsed - Milliseconds since the last frame.
	 * @param {number} limit - The furthest the axis goes.
	 * @param {number} glideSpan - The wheel's ease, as a time constant in milliseconds.
	 * @returns {number} The position, before it is clamped.
	 */
	next(now, elapsed, limit, glideSpan) {
		switch (this.mode) {
			case TWEEN: {
				const share = this.duration > 0 ? (now - this.start) / this.duration : 1;
				if (share >= 1) {
					this.stop();
					return this.to;
				}
				return this.from + ((this.to - this.from) * bezierAt(this.curve, share));
			}
			case GLIDE: {
				const share = glideSpan > 0 ? 1 - Math.exp(-elapsed / glideSpan) : 1;
				const ahead = this.pos + ((this.to - this.pos) * share);
				/*
				 * The last of an ease is less than a device pixel a frame: snapped,
				 * it would never move again, so it lands.
				 */
				if (Math.abs(this.to - ahead) <= LAND_PX || snapPx(ahead) === this.pos) {
					this.stop();
					return this.to;
				}
				return ahead;
			}
			case FLING: {
				const step = this.fling.step(elapsed);
				this.velocity = this.fling.velocity;
				if (step.rest || step.position <= 0 || step.position >= limit) {
					this.stop();
				}
				return step.position;
			}
			default: {
				return this.pos;
			}
		}
	}
}
/**
 * A box that scrolls in script. See the module header.
 */
export class SyntheticScroll {
	/**
	 * Put the engine on a box, or take the one it has. A box with another
	 * content element gets a new engine.
	 * @param {HTMLElement} scrollBox - The box that clips and scrolls.
	 * @param {HTMLElement} content - The one element inside it that moves.
	 * @param {{axis?: string, scrollChain?: boolean}} [options] - axis: 'x' (default), 'y' or 'both'. scrollChain: the block axis passes the wheel on at its ends.
	 * @returns {SyntheticScroll} The engine on the box.
	 */
	static install(scrollBox, content, options) {
		const current = engines.get(scrollBox);
		if (current?.content === content) {
			current.configure(options);
			return current;
		}
		current?.uninstall();
		const engine = new SyntheticScroll(scrollBox, content);
		engine.configure(options);
		engine.attach();
		return engine;
	}
	/**
	 * The engine a box carries.
	 * @param {Element|null|undefined} element - A box.
	 * @returns {SyntheticScroll|null} The engine on it, or null.
	 */
	static of(element) {
		return engines.get(element) ?? null;
	}
	static is(value) {
		return value instanceof SyntheticScroll;
	}
	// The wheel went quiet. It takes the engine as its argument.
	static onWheelQuiet(engine) {
		engine.endWheel();
	}
	constructor(scrollBox, content) {
		this.viewport = scrollBox;
		this.content = content;
		// 'x', 'y' or 'both'.
		this.axis = 'x';
		this.scrollChain = false;
		this.rtl = false;
		this.axisX = new ScrollAxis('x');
		this.axisY = new ScrollAxis('y');
		// The box's padding, read when it is sized: the scroll length adds it to the content's box.
		this.paddingLeft = 0;
		this.paddingRight = 0;
		this.paddingTop = 0;
		this.paddingBottom = 0;
		// Block-axis pixels the content does not lay out, before it and after it.
		this.extentBefore = 0;
		this.extentAfter = 0;
		// The list that set the extent. One box holds one.
		this.extentOwner = null;
		// The wheel's ease as a time constant, read when a wheel gesture starts.
		this.glideSpan = 0;
		this.lastFrame = 0;
		// A frame is asked for.
		this.running = false;
		this.scrollDue = false;
		this.endDue = false;
		// WHEEL_BOX or WHEEL_OUT while a wheel gesture lasts, else null.
		this.wheelHolder = null;
		this.wheelTimer = null;
		// The wheel left for listeners further out, which the guard keeps if none takes it.
		this.guardedWheel = null;
		// A finger or a pen is down; dragging once it travels.
		this.pressed = false;
		this.dragging = false;
		this.dragClientX = 0;
		this.dragClientY = 0;
		this.dragFromX = 0;
		this.dragFromY = 0;
		this.samples = new FlingSamples();
		this.catcher = new FlingCatch();
		// The translate animation running now, or null.
		this.motion = null;
		this.drag = null;
		this.sizeWatch = null;
		this.removed = false;
	}
	/**
	 * Set the axis and the hand-off. An axis that stops scrolling goes back to its start.
	 * @param {{axis?: string, scrollChain?: boolean}} [options] - See install.
	 * @returns {void}
	 */
	configure(options) {
		const axis = options?.axis === 'y' || options?.axis === 'both' ? options.axis : 'x';
		this.scrollChain = options?.scrollChain === true;
		if (axis === this.axis) {
			return;
		}
		this.axis = axis;
		if (!this.drag) {
			return;
		}
		this.drag.destroy();
		this.drag = this.makeDrag();
		this.place(this.axisX, this.axisX.pos);
		this.place(this.axisY, this.axisY.pos);
	}
	attach() {
		const scrollBox = this.viewport;
		engines.set(scrollBox, this);
		Object.defineProperties(scrollBox, SYNTHETIC_API);
		scrollBox.addEventListener('wheel', this, WHEEL_LISTEN);
		scrollBox.addEventListener('keydown', this);
		scrollBox.addEventListener('click', this, true);
		this.drag = this.makeDrag();
		this.sizeWatch = new ResizeWatch(this, 'onResize');
		this.sizeWatch.observe(scrollBox);
		this.sizeWatch.observe(this.content);
		this.measure();
		this.writeTranslate();
		this.content.style.setProperty('will-change', 'translate');
	}
	/**
	 * Take the engine off the box: its listeners, its frame and its timers go,
	 * the content rests where it was laid out, and the box has its own scroll
	 * API again.
	 * @returns {void}
	 */
	uninstall() {
		if (this.removed) {
			return;
		}
		this.removed = true;
		rafCoalesceCancel(this);
		this.clearMotion();
		globalThis.clearTimeout(this.wheelTimer);
		this.catcher.disarm();
		const scrollBox = this.viewport;
		scrollBox.removeEventListener('wheel', this, WHEEL_LISTEN);
		scrollBox.removeEventListener('keydown', this);
		scrollBox.removeEventListener('click', this, true);
		globalThis.removeEventListener('wheel', this, WHEEL_GUARD);
		this.drag?.destroy();
		this.sizeWatch?.disconnect();
		restorePlatformApi(scrollBox);
		this.content.style.removeProperty('translate');
		this.content.style.removeProperty('will-change');
		engines.delete(scrollBox);
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'wheel': {
				if (domEvent.currentTarget === this.viewport) {
					this.onWheel(domEvent);
				} else {
					this.onWheelOut(domEvent);
				}
				break;
			}
			case 'keydown': {
				this.onKey(domEvent);
				break;
			}
			case 'click': {
				this.onClick(domEvent);
				break;
			}
			default: {
				break;
			}
		}
	}
	/**
	 * Whether the engine scrolls an axis.
	 * @param {string} key - 'x' or 'y'.
	 * @returns {boolean} True when it does.
	 */
	scrolls(key) {
		return this.axis === 'both' || this.axis === key;
	}
	axisOf(key) {
		return key === 'y' ? this.axisY : this.axisX;
	}
	/**
	 * The box's view along an axis.
	 * @param {string} key - 'x' or 'y'.
	 * @returns {number} Pixels.
	 */
	viewSize(key) {
		return key === 'y' ? this.viewport.clientHeight : this.viewport.clientWidth;
	}
	/**
	 * The whole length the box shows along an axis: the content's own box and
	 * the box's padding, never less than the view.
	 * @param {string} key - 'x' or 'y'.
	 * @returns {number} Whole pixels, as the platform's scrollWidth and scrollHeight are.
	 */
	scrollSize(key) {
		if (key === 'y') {
			const block = this.paddingTop + this.content.offsetHeight + this.paddingBottom + this.extentBefore + this.extentAfter;
			return Math.max(this.viewport.clientHeight, Math.round(block));
		}
		return Math.max(this.viewport.clientWidth, Math.round(this.paddingLeft + this.content.offsetWidth + this.paddingRight));
	}
	/**
	 * Pixels of the block axis the content does not lay out.
	 * `before` sits above the laid-out box and `after` below it. Both add to
	 * the scroll length. The translate shifts by `before`, so the laid-out box
	 * stays where the scroll offset puts it. A change of `before` while an
	 * animation runs continues that move on the frame stepper. A change of
	 * `after` only moves the limit. `holdRange` skips that read: the rows this
	 * extent belongs with are not in the box yet, and the limit would come up
	 * short by them.
	 * @param {number} before - Pixels before the laid-out content.
	 * @param {number} after - Pixels after the laid-out content.
	 * @param {boolean} [holdRange] - True to leave the limit until the rows mount.
	 * @returns {void}
	 */
	setExtent(before, after, holdRange) {
		const nextBefore = Math.max(0, finiteNumber(before));
		const nextAfter = Math.max(0, finiteNumber(after));
		if (nextBefore === this.extentBefore && nextAfter === this.extentAfter) {
			return;
		}
		const beforeChanged = nextBefore !== this.extentBefore;
		if (beforeChanged && this.motion) {
			this.releaseToStepper();
		}
		this.extentBefore = nextBefore;
		this.extentAfter = nextAfter;
		if (beforeChanged) {
			this.writeTranslate();
		}
		if (holdRange === true) {
			return;
		}
		this.keepInRange(this.axisY);
	}
	/**
	 * The furthest an axis scrolls.
	 * @param {string} key - 'x' or 'y'.
	 * @returns {number} Pixels from the start edge; 0 for an axis the engine does not scroll.
	 */
	limit(key) {
		if (!this.scrolls(key)) {
			return 0;
		}
		return Math.max(0, this.scrollSize(key) - this.viewSize(key));
	}
	/**
	 * How far an axis has scrolled from its start edge.
	 * @param {string} key - 'x' or 'y'.
	 * @returns {number} Pixels, at most the axis' limit.
	 */
	position(key) {
		return Math.min(this.axisOf(key).pos, this.limit(key));
	}
	readLeft() {
		this.project(this.axisX);
		const position = this.position('x');
		if (this.rtl && position > 0) {
			return -position;
		}
		return position;
	}
	readTop() {
		this.project(this.axisY);
		return this.position('y');
	}
	writeLeft(value) {
		const left = finiteNumber(value);
		this.place(this.axisX, this.rtl ? -left : left);
	}
	writeTop(value) {
		this.place(this.axisY, finiteNumber(value));
	}
	/**
	 * The box's scroll, scrollTo and scrollBy: an options object (left, top,
	 * behavior) or two numbers. smooth runs a tween; any other behavior moves
	 * at once.
	 * @param {object|number} first - Options, or the left offset.
	 * @param {number} [second] - The top offset, beside a left one.
	 * @param {boolean} relative - True for scrollBy.
	 * @returns {void}
	 */
	scrollWith(first, second, relative) {
		let leftOffset;
		let topOffset;
		let smooth = false;
		if (isObject(first)) {
			leftOffset = first.left;
			topOffset = first.top;
			smooth = first.behavior === 'smooth';
		} else if (first !== undefined) {
			leftOffset = first;
			topOffset = second;
		}
		if (leftOffset !== undefined) {
			const offset = finiteNumber(leftOffset);
			const logical = this.rtl ? -offset : offset;
			this.go(this.axisX, relative ? this.axisX.pos + logical : logical, smooth);
		}
		if (topOffset !== undefined) {
			const offset = finiteNumber(topOffset);
			this.go(this.axisY, relative ? this.axisY.pos + offset : offset, smooth);
		}
	}
	/**
	 * Move one axis to a place counted from its start edge, as a rail or a key does.
	 * @param {string} key - 'x' or 'y'.
	 * @param {number} target - Pixels from the start edge.
	 * @param {string} [behavior] - 'smooth' runs a tween; anything else moves at once.
	 * @returns {void}
	 */
	moveTo(key, target, behavior) {
		this.go(this.axisOf(key), target, behavior === 'smooth');
	}
	go(axis, target, smooth) {
		if (smooth) {
			this.tweenTo(axis, target);
		} else {
			this.place(axis, target);
		}
	}
	// A move at once: what the axis was doing stops.
	place(axis, target) {
		this.stopAxis(axis);
		if (this.moveAxis(axis, target)) {
			this.writeTranslate();
		}
		if (this.scrollDue || this.endDue) {
			this.requestFrame();
		}
	}
	tweenTo(axis, target, now = motionClock()) {
		const to = snapPx(Math.min(this.limit(axis.key), Math.max(0, target)));
		const style = globalThis.getComputedStyle(this.viewport);
		const duration = durationOf(style.getPropertyValue('--duration-slow'), SMOOTH_MS);
		if (duration <= 1 || Math.abs(to - axis.pos) <= LAND_PX) {
			this.place(axis, to);
			return;
		}
		this.stopAxis(axis, now);
		axis.mode = TWEEN;
		axis.from = axis.pos;
		axis.to = to;
		axis.start = now;
		axis.duration = duration;
		axis.curve = curveOf(style.getPropertyValue('--ease-out'));
		this.armCompositor(axis, {
			from: axis.pos,
			end: to,
			duration,
			velocity: 0,
			span: 0,
		}, now);
		this.requestFrame();
	}
	/*
	 * Put an axis at a place, clamped to its range and on a device pixel. A
	 * change owes a scroll this frame and a scrollend once all of it settles.
	 */
	moveAxis(axis, target) {
		const next = snapPx(Math.min(this.limit(axis.key), Math.max(0, target)));
		if (next === axis.pos) {
			return false;
		}
		axis.pos = next;
		this.scrollDue = true;
		this.endDue = true;
		return true;
	}
	inMotion() {
		return this.axisX.moving() || this.axisY.moving();
	}
	// A finger on the box or a wheel gesture of its own holds the scrollend back.
	holding() {
		return this.pressed || this.wheelHolder === WHEEL_BOX;
	}
	requestFrame() {
		if (this.removed) {
			return;
		}
		if (!this.running) {
			this.running = true;
			this.lastFrame = globalThis.performance.now();
		}
		rafCoalesce(this, this.step);
	}
	/*
	 * One frame: each moving axis steps on, the content moves once, and one
	 * scroll goes out. A scroll listener may move the box again, which asks for
	 * the next frame, so scrollend waits until a frame owes nothing more.
	 */
	step() {
		this.running = false;
		if (this.removed) {
			return;
		}
		const now = globalThis.performance.now();
		const elapsed = Math.min(FRAME_CAP_MS, Math.max(0, now - this.lastFrame));
		this.lastFrame = now;
		const movedX = this.advance(this.axisX, now, elapsed);
		const movedY = this.advance(this.axisY, now, elapsed);
		if ((movedX && !this.axisX.compositor) || (movedY && !this.axisY.compositor)) {
			this.writeTranslate();
		}
		if (this.scrollDue) {
			this.scrollDue = false;
			this.axisX.sent = this.axisX.pos;
			this.axisY.sent = this.axisY.pos;
			this.viewport.dispatchEvent(new Event('scroll'));
		}
		if (this.inMotion() || this.running) {
			this.requestFrame();
			return;
		}
		this.settle();
	}
	advance(axis, now, elapsed) {
		if (!axis.moving()) {
			return false;
		}
		if (axis.compositor) {
			this.advanceCompositor(axis);
			return false;
		}
		return this.moveAxis(axis, axis.next(now, elapsed, this.limit(axis.key), this.glideSpan));
	}
	// The platform can run the translate animation, and the reader has not asked for reduced motion.
	useCompositor() {
		if (!compositorMotionReady()) {
			return false;
		}
		return !prefersReducedMotion();
	}
	// Milliseconds the running animation has played. A clock that has not started counts as none.
	motionElapsed() {
		const time = this.motion?.currentTime;
		if (typeof time === 'number' && Number.isFinite(time)) {
			return time;
		}
		return 0;
	}
	/**
	 * Milliseconds the running animation has played at one clock time.
	 * Its start time is that clock, so a move that replaces it continues from there.
	 * @param {number} now - The timeline clock the running animation was started on.
	 * @returns {number} Milliseconds. The animation's current time when its start is not set.
	 */
	elapsedAt(now) {
		const start = this.motion?.startTime;
		if (typeof start === 'number' && Number.isFinite(start)) {
			const elapsed = now - start;
			return elapsed > 0 ? elapsed : 0;
		}
		return this.motionElapsed();
	}
	/**
	 * The place a compositor move has reached, written onto the axis without sending a scroll.
	 * A read uses the animation's current time, which is the frame's time.
	 * @param {ScrollAxis} axis - The axis the animation moves.
	 * @returns {void}
	 */
	project(axis) {
		this.projectAt(axis, this.motionElapsed());
	}
	/**
	 * Write the place at one elapsed time onto the axis, without sending a scroll.
	 * @param {ScrollAxis} axis - The axis the animation moves.
	 * @param {number} elapsed - Milliseconds since the animation started.
	 * @returns {void}
	 */
	projectAt(axis, elapsed) {
		if (!axis.compositor || !this.motion) {
			return;
		}
		const place = elapsed >= axis.motionDuration ? axis.motionEnd : this.paintedPlace(axis, elapsed);
		axis.pos = snapPx(Math.min(this.limit(axis.key), Math.max(0, place)));
	}
	/**
	 * The place the compositor is painting. A tween is its curve. A glide or a throw is its knot table.
	 * @param {ScrollAxis} axis - The axis.
	 * @param {number} elapsed - Milliseconds since the animation started.
	 * @returns {number} The place, in px, before it is snapped.
	 */
	paintedPlace(axis, elapsed) {
		if (axis.mode === TWEEN || !axis.motionKnots) {
			return this.closedPlace(axis, elapsed);
		}
		return knotPlace(axis.motionFrom, axis.motionEnd, axis.motionKnots, elapsed, axis.motionDuration);
	}
	/**
	 * The closed form of the move this axis is running.
	 * @param {ScrollAxis} axis - The axis.
	 * @param {number} elapsed - Milliseconds since the animation started.
	 * @returns {number} The place, in px, before it is snapped.
	 */
	closedPlace(axis, elapsed) {
		if (axis.mode === TWEEN) {
			return tweenPosition(axis.motionFrom, axis.motionEnd, axis.curve, elapsed, axis.motionDuration);
		}
		if (axis.mode === GLIDE) {
			return glidePosition(axis.motionFrom, axis.motionEnd, elapsed, axis.motionSpan);
		}
		return flingPosition(axis.motionFrom, axis.motionVelocity, elapsed);
	}
	// The translate the content wears for these two places, in the box's own direction.
	translateText(xPos, yPos) {
		const left = this.rtl ? xPos : -xPos;
		const block = yPos - this.extentBefore;
		return `${left}px ${-block}px`;
	}
	/**
	 * Stop one axis. A compositor move is written down at the clock's present first,
	 * and any other axis it was animating with continues on the frame stepper.
	 * @param {ScrollAxis} axis - The axis.
	 * @param {number} [now] - The timeline clock. The same instant a replacement animation starts.
	 * @returns {void}
	 */
	stopAxis(axis, now = motionClock()) {
		if (this.motion) {
			this.releaseToStepper(now);
		}
		axis.stop();
	}
	// Write the running animation down and let the frame stepper carry whatever is still moving.
	releaseToStepper(now = motionClock()) {
		if (!this.motion) {
			return;
		}
		const elapsed = this.elapsedAt(now);
		this.projectAt(this.axisX, elapsed);
		this.projectAt(this.axisY, elapsed);
		this.writeTranslate();
		this.rebaseAxis(this.axisX, elapsed);
		this.rebaseAxis(this.axisY, elapsed);
		this.clearMotion();
	}
	/**
	 * Continue one compositor move on the frame stepper from the place it has reached.
	 * A throw keeps the speed its closed form has at that time. A tween keeps the
	 * curve tweenTo planned, so the stepper continues that same curve.
	 * @param {ScrollAxis} axis - The axis.
	 * @param {number} elapsed - Milliseconds the animation had played.
	 * @returns {void}
	 */
	rebaseAxis(axis, elapsed) {
		if (!axis.compositor) {
			return;
		}
		const spent = Math.min(elapsed, axis.motionDuration);
		axis.compositor = false;
		if (axis.mode === FLING) {
			const speed = flingSpeed(axis.motionVelocity, spent);
			axis.velocity = speed;
			axis.fling.arm(axis.pos, speed);
			return;
		}
		if (axis.mode !== TWEEN) {
			return;
		}
		if (spent + 1 < axis.duration) {
			return;
		}
		axis.pos = snapPx(Math.min(this.limit(axis.key), Math.max(0, axis.to)));
		axis.mode = IDLE;
	}
	// Drop the translate animation. The inline translate written before this is what remains.
	clearMotion() {
		const animation = this.motion;
		this.motion = null;
		this.axisX.motion = null;
		this.axisY.motion = null;
		if (animation) {
			animation.cancel();
		}
	}
	/**
	 * Run this move as one translate animation when the platform can, and the other axis is still.
	 * A duration of nothing is left to the frame stepper, which stops an edge throw on its first frame.
	 * @param {ScrollAxis} axis - The axis.
	 * @param {{from: number, end: number, duration: number, velocity: number, span: number}} plan - Where it runs, and for how long.
	 * @param {number} [now] - The timeline clock. The animation starts at this instant.
	 * @returns {void}
	 */
	armCompositor(axis, plan, now = motionClock()) {
		if (!this.useCompositor() || !(plan.duration > 0)) {
			return;
		}
		const other = axis === this.axisX ? this.axisY : this.axisX;
		if (other.moving()) {
			return;
		}
		const limit = this.limit(axis.key);
		axis.compositor = true;
		axis.motionFrom = plan.from;
		axis.motionEnd = Math.min(limit, Math.max(0, plan.end));
		axis.motionDuration = plan.duration;
		axis.motionVelocity = plan.velocity;
		axis.motionSpan = plan.span;
		axis.motionKnots = axis.mode === TWEEN ? null : motionKnots(axis);
		this.startMotion(now);
	}
	// One animation from the current translate to the end translate. Only the moving axis changes.
	startMotion(now) {
		const axis = this.axisX.compositor ? this.axisX : this.axisY;
		if (!axis.compositor) {
			return;
		}
		const fromX = this.axisX.compositor ? this.axisX.motionFrom : this.axisX.pos;
		const fromY = this.axisY.compositor ? this.axisY.motionFrom : this.axisY.pos;
		const toX = this.axisX.compositor ? this.axisX.motionEnd : this.axisX.pos;
		const toY = this.axisY.compositor ? this.axisY.motionEnd : this.axisY.pos;
		const easing = axis.mode === TWEEN ? bezierEasing(axis.curve) : linearEasing(axis.motionKnots);
		this.writeTranslate();
		const animation = this.content.animate([
			{
				translate: this.translateText(fromX, fromY),
			},
			{
				translate: this.translateText(toX, toY),
			},
		], {
			duration: axis.motionDuration,
			easing,
			fill: 'both',
			id: SYNTHETIC_MOTION_ID,
		});
		if (!animation) {
			axis.compositor = false;
			axis.motionKnots = null;
			return;
		}
		animation.startTime = now;
		this.motion = animation;
		axis.motion = animation;
	}
	/**
	 * One frame of a compositor move. The place is the curve the animation paints,
	 * read at its current time. The translate stays the compositor's until the move ends.
	 * @param {ScrollAxis} axis - The axis.
	 * @returns {void}
	 */
	advanceCompositor(axis) {
		if (!this.motion) {
			axis.compositor = false;
			return;
		}
		const elapsed = this.motionElapsed();
		const done = this.motion.playState === 'finished' || elapsed >= axis.motionDuration;
		const place = done ? axis.motionEnd : this.paintedPlace(axis, elapsed);
		const next = snapPx(Math.min(this.limit(axis.key), Math.max(0, place)));
		if (next !== axis.pos || next !== axis.sent) {
			axis.pos = next;
			this.scrollDue = true;
			this.endDue = true;
		}
		if (!done) {
			return;
		}
		axis.pos = snapPx(Math.min(this.limit(axis.key), Math.max(0, axis.motionEnd)));
		axis.compositor = false;
		axis.stop();
		if (this.axisX.compositor || this.axisY.compositor) {
			return;
		}
		this.writeTranslate();
		this.clearMotion();
	}
	/**
	 * Whether the new limit cuts a move that was planned to go past it.
	 * @param {ScrollAxis} axis - The axis.
	 * @param {number} limit - The furthest the axis now goes.
	 * @returns {boolean} True when the plan passes the new limit.
	 */
	limitCuts(axis, limit) {
		if (axis.mode === FLING) {
			return axis.motionVelocity > 0 && axis.motionEnd > limit;
		}
		return axis.to > limit;
	}
	/**
	 * Plan a move again from the place it has reached, inside the new limit.
	 * A throw keeps the speed it has now.
	 * @param {ScrollAxis} axis - The axis.
	 * @param {number} limit - The furthest the axis now goes.
	 * @returns {void}
	 */
	replanLimited(axis, limit) {
		const now = motionClock();
		const spent = Math.min(this.elapsedAt(now), axis.motionDuration);
		this.projectAt(axis, spent);
		if (axis.mode === FLING) {
			const speed = flingSpeed(axis.motionVelocity, spent);
			if (Math.abs(speed) < FLING_REST && Math.abs(speed) * FLING_DECAY_MS <= FLING_END_PX) {
				this.place(axis, axis.pos);
				return;
			}
			this.armThrow(axis, speed, now);
			this.requestFrame();
			return;
		}
		if (axis.mode === TWEEN) {
			this.tweenTo(axis, Math.min(axis.to, limit), now);
			return;
		}
		const aim = Math.min(axis.to, limit);
		const place = axis.pos;
		this.stopAxis(axis, now);
		axis.pos = place;
		axis.mode = GLIDE;
		axis.from = place;
		axis.to = aim;
		this.armCompositor(axis, {
			from: place,
			end: aim,
			duration: glideDuration(place, aim, this.glideSpan),
			velocity: 0,
			span: this.glideSpan,
		}, now);
		this.requestFrame();
	}
	// The scroll is over: nothing moves, no finger or wheel holds it, and no frame is owed.
	settle() {
		if (!this.endDue || this.holding() || this.inMotion() || this.running) {
			return;
		}
		this.endDue = false;
		this.viewport.dispatchEvent(new Event('scrollend'));
	}
	writeTranslate() {
		const left = this.rtl ? this.axisX.pos : -this.axisX.pos;
		const block = this.axisY.pos - this.extentBefore;
		this.content.style.translate = `${left}px ${-block}px`;
	}
	/*
	 * The box's padding and its direction. The content keeps its place from the
	 * start edge, so a box that turns right to left moves it to the other side.
	 */
	measure() {
		const style = globalThis.getComputedStyle(this.viewport);
		this.paddingLeft = Number.parseFloat(style.paddingLeft) || 0;
		this.paddingRight = Number.parseFloat(style.paddingRight) || 0;
		this.paddingTop = Number.parseFloat(style.paddingTop) || 0;
		this.paddingBottom = Number.parseFloat(style.paddingBottom) || 0;
		this.rtl = style.direction === 'rtl';
	}
	/**
	 * Read which way the inline axis runs again. A page can turn its direction
	 * with no box changing size, so the owner calls this when it reads its edges.
	 * @returns {void}
	 */
	syncDirection() {
		const rtl = globalThis.getComputedStyle(this.viewport).direction === 'rtl';
		if (rtl === this.rtl) {
			return;
		}
		this.rtl = rtl;
		this.writeTranslate();
	}
	// The box or its content changed size: each axis stays inside its new range.
	onResize() {
		if (this.removed) {
			return;
		}
		this.measure();
		this.keepInRange(this.axisX);
		this.keepInRange(this.axisY);
		this.writeTranslate();
		if (this.scrollDue) {
			this.requestFrame();
		}
	}
	keepInRange(axis) {
		const limit = this.limit(axis.key);
		if (axis.compositor && axis.pos > limit) {
			this.place(axis, limit);
			return;
		}
		if (axis.compositor && this.limitCuts(axis, limit)) {
			this.replanLimited(axis, limit);
			return;
		}
		if (axis.mode === TWEEN || axis.mode === GLIDE) {
			axis.to = Math.min(axis.to, limit);
		}
		this.moveAxis(axis, axis.pos);
	}
	/*
	 * The first wheel of a gesture decides who has it. Along an axis the box
	 * scrolls with room that way, the box. At an end the wheel is left to the
	 * listeners further out, and the guard keeps it if none takes it; with
	 * scrollChain the block axis passes on instead. Across the box, the page.
	 */
	onWheel(domEvent) {
		if (domEvent.defaultPrevented || domEvent.ctrlKey || keptWheels.has(domEvent)) {
			return;
		}
		if (this.wheelHolder === WHEEL_OUT) {
			keptWheels.add(domEvent);
			this.guardWheel(domEvent);
			this.armWheelQuiet();
			return;
		}
		const deltaX = wheelPixels(domEvent.deltaX, domEvent.deltaMode, this.viewport.clientWidth);
		const deltaY = wheelPixels(domEvent.deltaY, domEvent.deltaMode, this.viewport.clientHeight);
		if (this.wheelHolder !== WHEEL_BOX && !this.claimWheel(domEvent, deltaX, deltaY)) {
			return;
		}
		domEvent.preventDefault();
		this.armWheelQuiet();
		this.glideBy(this.axisX, this.rtl ? -deltaX : deltaX);
		this.glideBy(this.axisY, deltaY);
	}
	claimWheel(domEvent, deltaX, deltaY) {
		const horizontal = Math.abs(deltaX) > Math.abs(deltaY);
		const axis = horizontal ? this.axisX : this.axisY;
		let along = deltaY;
		if (horizontal) {
			along = this.rtl ? -deltaX : deltaX;
		}
		if (!this.scrolls(axis.key) || along === 0) {
			return false;
		}
		if (this.canMove(axis, along)) {
			this.wheelHolder = WHEEL_BOX;
			this.glideSpan = durationOf(globalThis.getComputedStyle(this.viewport).getPropertyValue('--duration-fast'), WHEEL_EASE_MS) / WHEEL_EASE_SPANS;
			return true;
		}
		if (!horizontal && this.scrollChain) {
			return false;
		}
		keptWheels.add(domEvent);
		this.guardWheel(domEvent);
		return false;
	}
	canMove(axis, along) {
		if (along > 0) {
			return axis.aim() < this.limit(axis.key) - SCROLL_EDGE_PX;
		}
		return axis.aim() > SCROLL_EDGE_PX;
	}
	glideBy(axis, delta) {
		if (delta === 0 || !this.scrolls(axis.key)) {
			return;
		}
		const now = motionClock();
		this.projectAt(axis, this.elapsedAt(now));
		const to = Math.min(this.limit(axis.key), Math.max(0, axis.aim() + delta));
		this.stopAxis(axis, now);
		axis.mode = GLIDE;
		axis.from = axis.pos;
		axis.to = to;
		this.armCompositor(axis, {
			from: axis.pos,
			end: to,
			duration: glideDuration(axis.pos, to, this.glideSpan),
			velocity: 0,
			span: this.glideSpan,
		}, now);
		this.requestFrame();
	}
	/*
	 * The guard hears the wheel last, on the window. Taken further out, the
	 * rest of the gesture is that listener's; taken by no one, the box keeps it.
	 */
	guardWheel(domEvent) {
		this.guardedWheel = domEvent;
		globalThis.addEventListener('wheel', this, WHEEL_GUARD);
	}
	onWheelOut(domEvent) {
		if (domEvent !== this.guardedWheel) {
			return;
		}
		this.guardedWheel = null;
		if (domEvent.defaultPrevented) {
			this.wheelHolder = WHEEL_OUT;
			this.armWheelQuiet();
			return;
		}
		domEvent.preventDefault();
	}
	armWheelQuiet() {
		globalThis.clearTimeout(this.wheelTimer);
		this.wheelTimer = globalThis.setTimeout(SyntheticScroll.onWheelQuiet, WHEEL_QUIET_MS, this);
	}
	endWheel() {
		this.wheelTimer = null;
		this.wheelHolder = null;
		this.settle();
	}
	// The keys move the box only while the box itself has focus: a key inside the content is the content's.
	onKey(domEvent) {
		if (domEvent.defaultPrevented || domEvent.altKey || domEvent.ctrlKey || domEvent.metaKey) {
			return;
		}
		if (domEvent.composedPath()[0] !== this.viewport) {
			return;
		}
		const axis = this.keyAxis(domEvent.key);
		if (!axis || !this.scrolls(axis.key)) {
			return;
		}
		domEvent.preventDefault();
		const now = motionClock();
		this.projectAt(axis, this.elapsedAt(now));
		this.tweenTo(axis, this.keyTarget(axis, domEvent), now);
	}
	// Page keys, Home, End and space move the block axis, or the inline one on a box that scrolls only that way.
	keyAxis(key) {
		switch (key) {
			case 'ArrowLeft':
			case 'ArrowRight': {
				return this.axisX;
			}
			case 'ArrowUp':
			case 'ArrowDown': {
				return this.axisY;
			}
			case 'PageUp':
			case 'PageDown':
			case 'Home':
			case 'End':
			case ' ': {
				return this.scrolls('y') ? this.axisY : this.axisX;
			}
			default: {
				return null;
			}
		}
	}
	keyTarget(axis, domEvent) {
		const page = this.viewSize(axis.key) * PAGE_SHARE;
		switch (domEvent.key) {
			case 'ArrowRight': {
				return axis.pos + (this.rtl ? -ARROW_PX : ARROW_PX);
			}
			case 'ArrowLeft': {
				return axis.pos + (this.rtl ? ARROW_PX : -ARROW_PX);
			}
			case 'ArrowDown': {
				return axis.pos + ARROW_PX;
			}
			case 'ArrowUp': {
				return axis.pos - ARROW_PX;
			}
			case 'PageDown': {
				return axis.pos + page;
			}
			case 'PageUp': {
				return axis.pos - page;
			}
			case ' ': {
				return axis.pos + (domEvent.shiftKey ? -page : page);
			}
			case 'Home': {
				return 0;
			}
			default: {
				return this.limit(axis.key);
			}
		}
	}
	makeDrag() {
		return createPointerDrag(this.viewport, {
			axis: this.axis,
			button: 0,
			receiver: this,
			enabled: this.takesPress,
			onPress: this.onPress,
			onStart: this.onDragStart,
			onMove: this.onDragMove,
			onEnd: this.onDragEnd,
		});
	}
	// A finger or a pen drags the content. A mouse is left to a grab pan, which scrolls through the API and hands a throw back here.
	takesPress(domEvent) {
		return domEvent.pointerType === 'touch' || domEvent.pointerType === 'pen';
	}
	// A touch catches a throw where it is. A mouse press is the grab pan's.
	onPress() {
		this.pressed = true;
		this.catcher.press(this.catchFling());
	}
	onDragStart(session) {
		this.dragging = true;
		this.releaseToStepper();
		this.axisX.stop();
		this.axisY.stop();
		this.dragClientX = session.clientX;
		this.dragClientY = session.clientY;
		this.dragFromX = this.axisX.pos;
		this.dragFromY = this.axisY.pos;
		this.samples.reset();
		this.noteSample();
	}
	// The content follows the finger: right to left, a drag to the right goes on toward the end.
	onDragMove(session) {
		const travelX = session.clientX - this.dragClientX;
		const travelY = session.clientY - this.dragClientY;
		const movedX = this.moveAxis(this.axisX, this.dragFromX + (this.rtl ? travelX : -travelX));
		const movedY = this.moveAxis(this.axisY, this.dragFromY - travelY);
		if (movedX || movedY) {
			this.writeTranslate();
			this.requestFrame();
		}
		this.noteSample();
	}
	/*
	 * A release throws the content on at the speed it was moving. A press that
	 * caught a throw presses nothing: the catcher owns that click.
	 */
	onDragEnd(session, domEvent) {
		this.pressed = false;
		const released = domEvent?.type === 'pointerup';
		this.catcher.release(domEvent);
		if (this.dragging) {
			this.dragging = false;
			if (released && !prefersReducedMotion()) {
				this.fling();
			}
		}
		if (this.inMotion()) {
			this.requestFrame();
		} else {
			this.settle();
		}
	}
	noteSample() {
		this.samples.note(this.axisX.pos, this.axisY.pos);
	}
	/**
	 * Throw the box at a speed given in scroll offsets per millisecond.
	 * scrollLeft counts down from 0 when the line runs right to left, so
	 * that speed is turned into travel from the start edge. An axis this
	 * engine does not scroll, and a speed too small to throw, are left.
	 * @param {{x?: number, y?: number}} speed - scrollLeft (x) and scrollTop (y), in px per ms.
	 * @returns {void}
	 */
	throwScroll(speed) {
		this.throwAxis(this.axisX, this.rtl ? -finiteNumber(speed?.x) : finiteNumber(speed?.x));
		this.throwAxis(this.axisY, finiteNumber(speed?.y));
		if (this.inMotion()) {
			this.requestFrame();
		}
	}
	// The speed over the last stretch of the drag. A finger that rested before it let go throws nothing.
	fling() {
		const speed = this.samples.release();
		if (!speed) {
			return;
		}
		this.throwAxis(this.axisX, speed.x);
		this.throwAxis(this.axisY, speed.y);
	}
	throwAxis(axis, velocity) {
		if (Math.abs(velocity) < FLING_MIN || !this.scrolls(axis.key)) {
			return;
		}
		this.armThrow(axis, velocity);
	}
	// A throw from the axis's current place at a speed, including one a resize continues below FLING_MIN.
	armThrow(axis, velocity, now = motionClock()) {
		if (!this.scrolls(axis.key) || velocity === 0) {
			return;
		}
		if (this.motion) {
			this.releaseToStepper(now);
		}
		axis.mode = FLING;
		axis.velocity = velocity;
		axis.from = axis.pos;
		axis.fling.arm(axis.pos, velocity);
		const duration = flingDuration(axis.pos, velocity, this.limit(axis.key));
		this.armCompositor(axis, {
			from: axis.pos,
			end: flingPosition(axis.pos, velocity, duration),
			duration,
			velocity,
			span: 0,
		}, now);
	}
	/**
	 * Stop a throw in flight. The press that does this is the catcher's.
	 * @returns {boolean} True when an axis was throwing.
	 */
	catchFling() {
		const throwing = this.axisX.mode === FLING || this.axisY.mode === FLING;
		if (throwing) {
			this.releaseToStepper();
			this.axisX.stop();
			this.axisY.stop();
		}
		return throwing;
	}
	onClick(domEvent) {
		this.catcher.click(domEvent);
	}
}
/**
 * Whether a box scrolls in script along an axis. A walk that looks for a
 * scroller by its overflow asks this too: the box clips that axis and is
 * still the one that scrolls.
 * @param {Element|null|undefined} element - A box.
 * @param {string} axis - 'x' or 'inline', 'y' or 'block'.
 * @returns {boolean} True when an engine on it scrolls that axis.
 */
export function scrollsSynthetically(element, axis) {
	const engine = engines.get(element);
	if (!engine) {
		return false;
	}
	return engine.scrolls(axis === 'y' || axis === 'block' ? 'y' : 'x');
}
