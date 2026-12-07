/*
 * One panel-switch animation. Tabs, the stepper, ui-video-short and the media
 * swaps (stage, carousel, avatar, key art) share it. A transition has two
 * halves, so an owner may take the leave half from one transition and the
 * enter half from another. Out runs with fill forwards. In rests
 * transform-free (fill none) so a leftover transform does not become a
 * containing block.
 */
import { prefersReducedMotion } from '../environment/mediaQueries.js';
const FADE_OUT_MS = 140;
const FADE_IN_MS = 220;
const FADE_IN_EASE = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const FADE_OUT_EASE = 'cubic-bezier(0.4, 0, 1, 1)';
const SLIDE_OUT_MS = 170;
const SLIDE_IN_MS = 300;
const SLIDE_OFFSET = 20;
const SLIDE_EASE = 'cubic-bezier(0.34, 1.3, 0.64, 1)';
const REEL_OUT_MS = 300;
const REEL_IN_MS = 520;
const REEL_OFFSET = 30;
const REEL_SCALE = 0.9;
const REEL_TILT = 10;
const REEL_DEPTH = '64rem';
const REEL_OUT_EASE = 'cubic-bezier(0.3, 0.6, 0.4, 1)';
const REEL_IN_EASE = 'cubic-bezier(0.22, 1.25, 0.36, 1)';
const BLUR_OUT_MS = 120;
const BLUR_IN_MS = 280;
const BLUR_OUT_SHIFT = 0.5;
const BLUR_IN_SHIFT = 0.75;
const BLUR_RADIUS = '4px';
const BLUR_IN_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
/*
 * The media transitions. Forward and back are two motions, not one mirrored:
 * forward, the old picture recedes and the new one lands in front; back, the
 * new one comes forward out of depth and the old one lifts away toward the
 * end. Every half ends out of sight, so any leave half pairs with any enter
 * half. zIndex in the frames puts the nearer layer on top while two run at once.
 */
const GLIDE_TRAVEL = 18;
const GLIDE_RECEDE = 14;
const GLIDE_NEAR = 1.04;
const GLIDE_FAR = 0.92;
const GLIDE_LEAVE_MS = 380;
const GLIDE_LIFT_MS = 440;
const GLIDE_ENTER_MS = 680;
const PUSH_MS = 620;
const DISSOLVE_LEAVE_MS = 520;
const DISSOLVE_ENTER_MS = 620;
const DISSOLVE_NEAR = 1.035;
const DISSOLVE_FAR = 0.965;
const DISSOLVE_BLUR = '6px';
const ZOOM_NEAR = 1.18;
const ZOOM_FAR = 0.86;
const ZOOM_LEAVE_MS = 400;
const ZOOM_ENTER_MS = 660;
const STACK_THROW = 115;
const STACK_TILT = 8;
const STACK_UNDER = 0.9;
const STACK_LEAVE_MS = 460;
const STACK_ENTER_MS = 640;
const FLIP_TURN = 90;
const FLIP_LEAVE_MS = 240;
const FLIP_ENTER_MS = 600;
const WIPE_MS = 700;
const WIPE_DRIFT = 8;
const RECEDE_EASE = 'cubic-bezier(0.45, 0, 0.55, 1)';
const LIFT_EASE = 'cubic-bezier(0.5, 0, 0.75, 0.35)';
// Arrives and settles with no overshoot. ui-media-stage settles a dragged pair of pictures on it.
export const SETTLE_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const SWEEP_EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const TURN_EASE = 'cubic-bezier(0.55, 0, 1, 0.45)';
/**
 * A damped spring as a CSS linear() easing. damping under 1 overshoots a
 * little and settles; 0.8 overshoots about 1.5%. The curve is quick to arrive
 * and spends the rest of its time settling.
 * @param {number} damping - The damping ratio.
 * @param {number} samples - How many stops to sample.
 * @returns {string} The easing.
 */
function springEasing(damping, samples) {
	const natural = 6.9 / damping;
	const damped = natural * Math.sqrt(1 - (damping * damping));
	const stops = [];
	const last = samples - 1;
	for (let index = 0; index < last; index += 1) {
		const time = index / last;
		const decay = Math.exp(-damping * natural * time);
		const swing = Math.cos(damped * time) + ((damping * natural / damped) * Math.sin(damped * time));
		stops.push(Number((1 - (decay * swing)).toFixed(4)));
	}
	stops.push(1);
	return `linear(${stops.join(', ')})`;
}
// An engine without linear() takes a cubic curve with one small overshoot.
const SPRING_SETTLE = globalThis.CSS?.supports?.('transition-timing-function', 'linear(0, 1)') === true ? springEasing(0.8, 40) : 'cubic-bezier(0.22, 1.2, 0.36, 1)';
/*
 * One reel frame: the panel sits `value` percent along the axis, turned so the
 * edge that leads recedes, at `scale`. Rest and travel carry the same function
 * list, so the pair eases function by function.
 */
function reelShift(value, axis, tilt, scale) {
	if (axis === 'y') {
		return `perspective(${REEL_DEPTH}) translateY(${value}%) rotateX(${tilt}deg) scale(${scale})`;
	}
	if (axis === 'diagonal') {
		return `translate(${value}%, ${value}%) scale(${scale})`;
	}
	return `perspective(${REEL_DEPTH}) translateX(${value}%) rotateY(${-tilt}deg) scale(${scale})`;
}
function axisShift(value, axis, unit = '%') {
	if (axis === 'y') {
		return `translateY(${value}${unit})`;
	}
	if (axis === 'diagonal') {
		return `translate(${value}${unit}, ${value}${unit})`;
	}
	return `translateX(${value}${unit})`;
}
function didFinish() {
	return true;
}
function didAbort() {
	return false;
}
// Under reduced motion every transition is a short fade with no travel.
function reducedFrames() {
	return {
		out: [
			{
				opacity: 1,
			}, {
				opacity: 0,
			},
		],
		in: [
			{
				opacity: 0,
			}, {
				opacity: 1,
			},
		],
		outMs: 90,
		inMs: 120,
		outEase: 'linear',
		inEase: 'linear',
		inDelay: 0,
	};
}
/*
 * The panel modes. slide travels on the axis. reel travels further, tilts and
 * shrinks, and is timed so the two halves can run together on two layers.
 * blur travels a fixed half rem out and three quarters in, blurring as it
 * goes, so content inside a frame that stays put moves without a long trip.
 * fade, and any mode this does not name, rises a few pixels.
 */
function classicFrames(direction, axis, mode) {
	if (mode === 'reel') {
		const rest = reelShift(0, axis, 0, 1);
		return {
			out: [
				{
					transform: rest,
					opacity: 1,
				},
				{
					transform: reelShift(-REEL_OFFSET * direction, axis, REEL_TILT * direction, REEL_SCALE),
					opacity: 0,
				},
			],
			in: [
				{
					transform: reelShift(REEL_OFFSET * direction, axis, -REEL_TILT * direction, REEL_SCALE),
					opacity: 0,
				},
				{
					transform: rest,
					opacity: 1,
				},
			],
			outMs: REEL_OUT_MS,
			inMs: REEL_IN_MS,
			outEase: REEL_OUT_EASE,
			inEase: REEL_IN_EASE,
		};
	}
	if (mode === 'blur') {
		return {
			out: [
				{
					transform: axisShift(0, axis, 'rem'),
					opacity: 1,
					filter: 'blur(0px)',
				},
				{
					transform: axisShift(-BLUR_OUT_SHIFT * direction, axis, 'rem'),
					opacity: 0,
					filter: `blur(${BLUR_RADIUS})`,
				},
			],
			in: [
				{
					transform: axisShift(BLUR_IN_SHIFT * direction, axis, 'rem'),
					opacity: 0,
					filter: `blur(${BLUR_RADIUS})`,
				},
				{
					transform: axisShift(0, axis, 'rem'),
					opacity: 1,
					filter: 'blur(0px)',
				},
			],
			outMs: BLUR_OUT_MS,
			inMs: BLUR_IN_MS,
			outEase: FADE_OUT_EASE,
			inEase: BLUR_IN_EASE,
		};
	}
	if (mode === 'slide') {
		return {
			out: [
				{
					transform: 'translate(0, 0)',
					opacity: 1,
				},
				{
					transform: axisShift(-SLIDE_OFFSET * direction, axis),
					opacity: 0,
				},
			],
			in: [
				{
					transform: axisShift(SLIDE_OFFSET * direction, axis),
					opacity: 0,
				},
				{
					transform: 'translate(0, 0)',
					opacity: 1,
				},
			],
			outMs: SLIDE_OUT_MS,
			inMs: SLIDE_IN_MS,
			outEase: FADE_OUT_EASE,
			inEase: SLIDE_EASE,
		};
	}
	return {
		out: [
			{
				opacity: 1,
				transform: 'translateY(0)',
			},
			{
				opacity: 0,
				transform: 'translateY(-4px)',
			},
		],
		in: [
			{
				opacity: 0,
				transform: 'translateY(6px)',
			},
			{
				opacity: 1,
				transform: 'translateY(0)',
			},
		],
		outMs: FADE_OUT_MS,
		inMs: FADE_IN_MS,
		outEase: FADE_OUT_EASE,
		inEase: FADE_IN_EASE,
	};
}
function depthShift(value, axis, scale) {
	return `${axisShift(value, axis)} scale(${scale})`;
}
/*
 * glide, the media default. Forward, the old picture recedes toward the start
 * and the new one lands in front from the end. Back, the old picture lifts
 * toward the end and fades in front while the new one comes forward out of
 * depth from the start.
 */
function glideFrames(direction, axis) {
	const rest = depthShift(0, axis, 1);
	const recede = depthShift(-GLIDE_RECEDE, axis, GLIDE_FAR);
	const near = depthShift(GLIDE_TRAVEL, axis, GLIDE_NEAR);
	if (direction < 0) {
		return {
			out: [
				{
					transform: rest,
					opacity: 1,
					zIndex: 2,
				},
				{
					opacity: 0,
					offset: 0.8,
				},
				{
					transform: near,
					opacity: 0,
					zIndex: 2,
				},
			],
			in: [
				{
					transform: recede,
					opacity: 0,
					zIndex: 1,
				},
				{
					transform: rest,
					opacity: 1,
					zIndex: 1,
				},
			],
			outMs: GLIDE_LIFT_MS,
			inMs: GLIDE_ENTER_MS,
			outEase: LIFT_EASE,
			inEase: SPRING_SETTLE,
			inDelay: 0,
		};
	}
	return {
		out: [
			{
				transform: rest,
				opacity: 1,
				zIndex: 1,
			},
			{
				transform: recede,
				opacity: 0,
				zIndex: 1,
			},
		],
		in: [
			{
				transform: near,
				opacity: 0,
				zIndex: 2,
			},
			{
				transform: rest,
				opacity: 1,
				zIndex: 2,
			},
		],
		outMs: GLIDE_LEAVE_MS,
		inMs: GLIDE_ENTER_MS,
		outEase: RECEDE_EASE,
		inEase: SPRING_SETTLE,
		inDelay: 0,
	};
}
/*
 * push moves both pictures one whole box along the axis, edge to edge. A half
 * that only travels holds opacity 1, so an owner that hides a picture at rest
 * (stacked slides) still shows it while it moves.
 */
function pushFrames(direction, axis) {
	return {
		out: [
			{
				transform: axisShift(0, axis),
				opacity: 1,
				zIndex: 1,
			},
			{
				transform: axisShift(-100 * direction, axis),
				opacity: 1,
				zIndex: 1,
			},
		],
		in: [
			{
				transform: axisShift(100 * direction, axis),
				opacity: 1,
				zIndex: 2,
			},
			{
				transform: axisShift(0, axis),
				opacity: 1,
				zIndex: 2,
			},
		],
		outMs: PUSH_MS,
		inMs: PUSH_MS,
		outEase: SETTLE_EASE,
		inEase: SETTLE_EASE,
		inDelay: 0,
	};
}
/*
 * dissolve crossfades through a soft focus. Forward, the old picture settles
 * back and the new one comes down from a touch larger. Back, the old one lifts
 * and the new one grows into place from a touch smaller.
 */
function dissolveFrames(direction) {
	const from = direction < 0 ? DISSOLVE_FAR : DISSOLVE_NEAR;
	const to = direction < 0 ? DISSOLVE_NEAR : DISSOLVE_FAR;
	return {
		out: [
			{
				transform: 'scale(1)',
				opacity: 1,
				zIndex: 1,
			},
			{
				transform: `scale(${to})`,
				opacity: 0,
				zIndex: 1,
			},
		],
		in: [
			{
				transform: `scale(${from})`,
				opacity: 0,
				filter: `blur(${DISSOLVE_BLUR})`,
				zIndex: 2,
			},
			{
				transform: 'scale(1)',
				opacity: 1,
				filter: 'blur(0px)',
				zIndex: 2,
			},
		],
		outMs: DISSOLVE_LEAVE_MS,
		inMs: DISSOLVE_ENTER_MS,
		outEase: RECEDE_EASE,
		inEase: SETTLE_EASE,
		inDelay: 0,
	};
}
/*
 * zoom goes through the picture. Forward, the old one swells past the viewer
 * and fades in front while the new one grows from further back. Back, the old
 * one shrinks away and the new one comes down from in front.
 */
function zoomFrames(direction) {
	if (direction < 0) {
		return {
			out: [
				{
					transform: 'scale(1)',
					opacity: 1,
					zIndex: 1,
				},
				{
					transform: `scale(${ZOOM_FAR})`,
					opacity: 0,
					zIndex: 1,
				},
			],
			in: [
				{
					transform: `scale(${ZOOM_NEAR})`,
					opacity: 0,
					zIndex: 2,
				},
				{
					transform: 'scale(1)',
					opacity: 1,
					zIndex: 2,
				},
			],
			outMs: ZOOM_LEAVE_MS,
			inMs: ZOOM_ENTER_MS,
			outEase: RECEDE_EASE,
			inEase: SPRING_SETTLE,
			inDelay: 0,
		};
	}
	return {
		out: [
			{
				transform: 'scale(1)',
				opacity: 1,
				zIndex: 2,
			},
			{
				transform: `scale(${ZOOM_NEAR})`,
				opacity: 0,
				zIndex: 2,
			},
		],
		in: [
			{
				transform: `scale(${ZOOM_FAR})`,
				opacity: 0,
				zIndex: 1,
			},
			{
				transform: 'scale(1)',
				opacity: 1,
				zIndex: 1,
			},
		],
		outMs: ZOOM_LEAVE_MS,
		inMs: ZOOM_ENTER_MS,
		outEase: LIFT_EASE,
		inEase: SPRING_SETTLE,
		inDelay: 0,
	};
}
function stackShift(value, axis, tilt) {
	if (axis === 'y') {
		return `translateY(${value}%) rotate(${tilt / 2}deg)`;
	}
	return `translateX(${value}%) rotate(${tilt}deg)`;
}
/*
 * stack is a deck. Forward, the top picture is thrown off toward the start,
 * turning as it goes, and the next rises from under it. Back, the last one
 * thrown comes back on top from the start and the old one sinks under it.
 */
function stackFrames(direction, axis) {
	const rest = stackShift(0, axis, 0);
	const thrown = stackShift(-STACK_THROW, axis, -STACK_TILT);
	if (direction < 0) {
		return {
			out: [
				{
					transform: 'scale(1)',
					opacity: 1,
					zIndex: 1,
				},
				{
					transform: `scale(${STACK_UNDER})`,
					opacity: 0,
					zIndex: 1,
				},
			],
			in: [
				{
					transform: thrown,
					opacity: 1,
					zIndex: 2,
				},
				{
					transform: rest,
					opacity: 1,
					zIndex: 2,
				},
			],
			outMs: STACK_LEAVE_MS,
			inMs: STACK_ENTER_MS,
			outEase: SETTLE_EASE,
			inEase: SPRING_SETTLE,
			inDelay: 0,
		};
	}
	return {
		out: [
			{
				transform: rest,
				opacity: 1,
				zIndex: 2,
			},
			{
				transform: thrown,
				opacity: 1,
				zIndex: 2,
			},
		],
		in: [
			{
				transform: `scale(${STACK_UNDER})`,
				opacity: 0.4,
				zIndex: 1,
			},
			{
				transform: 'scale(1)',
				opacity: 1,
				zIndex: 1,
			},
		],
		outMs: STACK_LEAVE_MS,
		inMs: STACK_ENTER_MS,
		outEase: TURN_EASE,
		inEase: SPRING_SETTLE,
		inDelay: 0,
	};
}
function flipTurn(angle, axis) {
	if (axis === 'y') {
		return `perspective(${REEL_DEPTH}) rotateX(${angle}deg)`;
	}
	return `perspective(${REEL_DEPTH}) rotateY(${angle}deg)`;
}
/*
 * flip turns the old picture edge on, then turns the new one in from the other
 * edge. The enter waits for the leave, and back turns the other way.
 */
function flipFrames(direction, axis) {
	const turn = FLIP_TURN * direction;
	return {
		out: [
			{
				transform: flipTurn(0, axis),
				opacity: 1,
			},
			{
				transform: flipTurn(-turn, axis),
				opacity: 0,
			},
		],
		in: [
			{
				transform: flipTurn(turn, axis),
				opacity: 0,
			},
			{
				transform: flipTurn(0, axis),
				opacity: 1,
			},
		],
		outMs: FLIP_LEAVE_MS,
		inMs: FLIP_ENTER_MS,
		outEase: TURN_EASE,
		inEase: SPRING_SETTLE,
		inDelay: FLIP_LEAVE_MS,
	};
}
// The clip a wipe starts from: closed toward the edge the new picture comes from.
function wipeCover(direction, axis) {
	if (axis === 'y') {
		return direction < 0 ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)';
	}
	return direction < 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
}
/*
 * wipe draws the new picture across the old one from the edge it comes from,
 * each drifting a little the way the change goes, so the edge reads as depth.
 */
function wipeFrames(direction, axis) {
	return {
		out: [
			{
				transform: axisShift(0, axis),
				opacity: 1,
				zIndex: 1,
			},
			{
				opacity: 1,
				offset: 0.6,
			},
			{
				transform: axisShift(-WIPE_DRIFT * direction, axis),
				opacity: 0,
				zIndex: 1,
			},
		],
		in: [
			{
				clipPath: wipeCover(direction, axis),
				transform: axisShift(WIPE_DRIFT * direction, axis),
				opacity: 1,
				zIndex: 2,
			},
			{
				clipPath: 'inset(0 0 0 0)',
				transform: axisShift(0, axis),
				opacity: 1,
				zIndex: 2,
			},
		],
		outMs: WIPE_MS,
		inMs: WIPE_MS,
		outEase: SWEEP_EASE,
		inEase: SWEEP_EASE,
		inDelay: 0,
	};
}
// none cuts: the old picture is gone and the new one is in place at once.
function cutFrames() {
	return {
		out: [
			{
				opacity: 0,
			},
			{
				opacity: 0,
			},
		],
		in: [
			{
				opacity: 1,
			},
			{
				opacity: 1,
			},
		],
		outMs: 0,
		inMs: 0,
		outEase: 'linear',
		inEase: 'linear',
		inDelay: 0,
	};
}
const TRANSITIONS = new Map([
	[
		'glide',
		glideFrames,
	],
	[
		'push',
		pushFrames,
	],
	[
		'dissolve',
		dissolveFrames,
	],
	[
		'zoom',
		zoomFrames,
	],
	[
		'stack',
		stackFrames,
	],
	[
		'flip',
		flipFrames,
	],
	[
		'wipe',
		wipeFrames,
	],
	[
		'reel',
		classicFrames,
	],
	[
		'slide',
		classicFrames,
	],
	[
		'blur',
		classicFrames,
	],
	[
		'fade',
		classicFrames,
	],
	[
		'none',
		cutFrames,
	],
]);
// Every transition name, in the order a picker lists them.
export const PANEL_TRANSITIONS = [...TRANSITIONS.keys()];
/**
 * Whether panelSwitchFrames knows a transition name.
 * @param {*} transition - A transition name.
 * @returns {boolean} True for a known name.
 */
export function isPanelTransition(transition) {
	return TRANSITIONS.has(transition);
}
function transitionFrames(mode, direction, axis) {
	const build = TRANSITIONS.get(mode) || classicFrames;
	return build(direction, axis, mode);
}
/**
 * Keyframes for one swap. mode names the transition for both halves. leave and
 * enter each override one half, so the old picture may zoom away while the new
 * one dissolves in. direction is 1 forward and -1 back, and the media
 * transitions give back a motion of its own. axis is x, y or diagonal for a
 * transition that travels. An unknown name fades. Reduced motion is a short
 * fade for every transition.
 * @param {{ mode?: string, leave?: string, enter?: string, direction?: number, axis?: string }} [options] - The transition, its halves, the way it travels and the line it travels on.
 * @returns {{ out: Array<object>, in: Array<object>, outMs: number, inMs: number, outEase: string, inEase: string, inDelay: number }} Keyframes, durations and easings for both halves, and how long the enter waits.
 */
export function panelSwitchFrames(options = {}) {
	if (prefersReducedMotion()) {
		return reducedFrames();
	}
	const direction = options.direction || 1;
	const axis = options.axis || 'x';
	const leave = transitionFrames(options.leave || options.mode, direction, axis);
	const enter = transitionFrames(options.enter || options.mode, direction, axis);
	return {
		out: leave.out,
		in: enter.in,
		outMs: leave.outMs,
		inMs: enter.inMs,
		outEase: leave.outEase,
		inEase: enter.inEase,
		inDelay: enter.inDelay ?? 0,
	};
}
/**
 * Start the leave half. Null when the node cannot animate.
 * @param {Element|null|undefined} element - What is leaving.
 * @param {object} motion - Result of panelSwitchFrames.
 * @returns {Animation|null} The running leave, held at its last frame until cancelled.
 */
export function playPanelOut(element, motion) {
	if (!element) {
		return null;
	}
	const animation = element.animate(motion.out, {
		duration: motion.outMs,
		easing: motion.outEase,
		fill: 'forwards',
	});
	animation.finished.catch(didAbort);
	return animation;
}
/**
 * Start the enter half. Fill is none so the transform does not stick. With a
 * delay the first frame holds until the start, so a staggered part stays out
 * of sight instead of showing at rest first. The transition's own inDelay
 * (flip waits for its leave) adds to the delay.
 * @param {Element|null|undefined} element - What is arriving.
 * @param {object} motion - Result of panelSwitchFrames.
 * @param {number} [delay] - Milliseconds before the enter starts.
 * @returns {Animation|null} The running enter.
 */
export function playPanelIn(element, motion, delay = 0) {
	if (!element) {
		return null;
	}
	const start = delay + (motion.inDelay || 0);
	return element.animate(motion.in, {
		duration: motion.inMs,
		easing: motion.inEase,
		delay: start,
		fill: start > 0 ? 'backwards' : 'none',
	});
}
/**
 * Wait until the leave finishes. False when there is no animation or it was cancelled.
 * @param {Animation|null|undefined} animation - The leave from playPanelOut.
 * @returns {Promise<boolean>} True once the leave ran to its end.
 */
export async function settlePanelOut(animation) {
	if (!animation?.finished) {
		return false;
	}
	const settled = await animation.finished.then(didFinish, didAbort);
	return settled === true;
}
