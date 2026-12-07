/*
	DESCRIPTION: Shared Metro part choreography for the control center, the nav
	panel and other Metro surfaces. Each part (a tile, or the block of rows
	under the tiles) is measured once against the plan's centre, then moved
	with the Web Animations API on transform and opacity alone, so the
	compositor runs it. An intro plays each part from its pose to rest. An
	outro plays from wherever the part is, an intro still in flight included,
	to its pose, and holds there until the next intro cancels it. The
	choreography keeps each held outro, so that cancel reaches it even once
	the engine no longer lists it. Every part
	keeps its own beat, its place spread over the golden ratio, so neighbours
	starts apart and none bunch up. A sweep moves the parts along the inline
	axis instead, and its beat follows the column: the part nearest the edge
	they travel toward goes first. Reduced motion keeps a short fade.
	── USAGE ────────────────────────────────────────────────────────────
	  await playTileIntro(parts, planElement, 'expand');
	  await playTileOutro(parts, planElement, 'fall');
	  await playTileOutro(parts, planElement, 'sweep-to-start', { rtl });
	  await playTileIntro(parts, planElement, 'sweep-from-end', { rtl });
	─────────────────────────────────────────────────────────────────────
	Author: Universal Web
	Date: 2026-11-02
*/
import { cancelElementMotion } from '../dom/flip.js';
import { prefersReducedMotion } from '../environment/mediaQueries.js';
import { getOrInit } from '../utilities.js';
export const TILE_MOTION_ID = 'metro-tile-motion';
// The golden ratio's fraction: places stepped by it spread evenly and never repeat.
const GOLDEN_FRACTION = 0.618034;
// The token curves: --ease-spring-subtle settles a touch past its mark, and the ease-in accelerates away.
const EASE_SPRING_SUBTLE = 'cubic-bezier(0.34, 1.3, 0.64, 1)';
const EASE_IN = 'cubic-bezier(0.55, 0, 1, 0.45)';
// Gravity: slow off the hop, then faster every frame.
const EASE_FALL = 'cubic-bezier(0.5, 0, 0.75, 0)';
const EXPAND_MS = 620;
const EXPAND_SPREAD_MS = 110;
const EXPAND_SCALE = 0.4;
// Each part starts most of the way to the centre, so the plan opens as one burst.
const EXPAND_PULL = 0.85;
const RISE_MS = 600;
const RISE_SPREAD_MS = 300;
const RISE_SCALE = 0.9;
const CONTRACT_MS = 380;
const CONTRACT_SPREAD_MS = 80;
const CONTRACT_SCALE = 0.3;
const SHRINK_MS = 320;
const SHRINK_SPREAD_MS = 90;
const SHRINK_SCALE = 0.2;
const FALL_MS = 780;
const FALL_SPREAD_MS = 180;
// The most a falling part turns, either way, in degrees.
const FALL_TILT = 18;
const FADE_MS = 160;
// How much of a sweep's beat comes from the golden place, so the parts of one column do not move as one block.
const SWEEP_JITTER = 0.18;
const SWEEP_IN_MS = 520;
const SWEEP_IN_SPREAD_MS = 150;
// How far a sweeping part starts from its cell, and how much further the last of the beat starts, so the late parts catch up.
const SWEEP_IN_REM = 3.5;
const SWEEP_IN_REACH_REM = 3.5;
const SWEEP_OUT_MS = 220;
const SWEEP_OUT_SPREAD_MS = 90;
const SWEEP_OUT_REM = 3;
/*
 * Where a part sits against the plan, and its beat. The pull is measured
 * from the part's own centre, so a part moved by all of it lands its centre
 * on the plan's. Across is how far along the inline axis the part's centre
 * sits, from 0 at the plan's start edge to 1 at its end edge.
 */
function partPose(element, index, plan, rtl) {
	const box = element.getBoundingClientRect();
	const middleX = box.left + (box.width / 2);
	const share = plan.width > 0 ? Math.min(1, Math.max(0, (middleX - plan.left) / plan.width)) : 0;
	return {
		element,
		box,
		pullX: (plan.left + (plan.width / 2)) - middleX,
		pullY: (plan.top + (plan.height / 2)) - (box.top + (box.height / 2)),
		across: rtl ? 1 - share : share,
		place: (index * GOLDEN_FRACTION) % 1,
	};
}
// Every part is measured before any starts, so none is read while another already moves.
function posesOf(parts, planElement, rtl) {
	const plan = planElement.getBoundingClientRect();
	const poses = [];
	const partCount = parts.length;
	for (let index = 0; index < partCount; index += 1) {
		poses.push(partPose(parts[index], index, plan, rtl));
	}
	return poses;
}
// Intro: out from the centre, growing as it fades in, and settling a touch past its cell.
function expandMotion(pose) {
	return {
		keyframes: [
			{
				transform: `translate(${pose.pullX * EXPAND_PULL}px, ${pose.pullY * EXPAND_PULL}px) scale(${EXPAND_SCALE})`,
				opacity: 0,
			},
			{
				opacity: 1,
				offset: 0.45,
			},
			{
				transform: 'none',
				opacity: 1,
			},
		],
		timing: {
			duration: EXPAND_MS,
			delay: pose.place * EXPAND_SPREAD_MS,
			easing: EASE_SPRING_SUBTLE,
		},
	};
}
// Intro: up into its cell, from further the later it comes.
function riseMotion(pose) {
	return {
		keyframes: [
			{
				transform: `translateY(${1 + (pose.place * 1.25)}rem) scale(${RISE_SCALE})`,
				opacity: 0,
			},
			{
				opacity: 1,
				offset: 0.66,
			},
			{
				transform: 'none',
				opacity: 1,
			},
		],
		timing: {
			duration: RISE_MS,
			delay: pose.place * RISE_SPREAD_MS,
			easing: EASE_SPRING_SUBTLE,
		},
	};
}
// Outro: in to the centre, shrinking as it fades. The intro's beat runs backwards, so the last in leads out.
function contractMotion(pose) {
	return {
		keyframes: [
			{
				transform: `translate(${pose.pullX}px, ${pose.pullY}px) scale(${CONTRACT_SCALE})`,
				opacity: 0,
			},
		],
		timing: {
			duration: CONTRACT_MS,
			delay: (1 - pose.place) * CONTRACT_SPREAD_MS,
			easing: EASE_IN,
		},
	};
}
// Outro: each part shrinks into its own centre as it fades.
function shrinkMotion(pose) {
	return {
		keyframes: [
			{
				transform: `scale(${SHRINK_SCALE})`,
				opacity: 0,
			},
		],
		timing: {
			duration: SHRINK_MS,
			delay: pose.place * SHRINK_SPREAD_MS,
			easing: EASE_IN,
		},
	};
}
/*
 * Outro: a small hop, then down past the bottom of the screen, drifting and
 * turning by its beat. The drop clears the viewport by half the part's height,
 * which covers the corners a turn lifts. The fade at the end is only a guard.
 */
function fallMotion(pose) {
	const sway = pose.place - 0.5;
	const drop = (globalThis.innerHeight - pose.box.top) + (pose.box.height * 0.5);
	return {
		keyframes: [
			{
				transform: `translate(0, -0.375rem) rotate(${sway * -4}deg)`,
				offset: 0.14,
				easing: EASE_FALL,
			},
			{
				opacity: 1,
				offset: 0.85,
			},
			{
				transform: `translate(${sway * 3}rem, ${drop}px) rotate(${sway * FALL_TILT * 2}deg)`,
				opacity: 0,
			},
		],
		timing: {
			duration: FALL_MS,
			delay: pose.place * FALL_SPREAD_MS,
		},
	};
}
/*
 * The beat of a sweep. The part nearest the edge the parts travel toward
 * goes first and the rest follow by how far across they sit. Toward is -1
 * for the start edge and 1 for the end edge.
 */
function sweepBeat(pose, toward) {
	const lead = toward < 0 ? pose.across : 1 - pose.across;
	return (lead * (1 - SWEEP_JITTER)) + (pose.place * SWEEP_JITTER);
}
// The sign of a step toward the inline end on screen: right, or left under rtl.
function inlineSign(options) {
	return options?.rtl === true ? -1 : 1;
}
/*
 * Intro: in from the far side toward the edge the sweep travels to. A part
 * later in the beat starts later and from further, so it catches up and the
 * column lands as one, a touch past its cell.
 */
function sweepInMotion(pose, options, toward) {
	const beat = sweepBeat(pose, toward);
	const reach = SWEEP_IN_REM + (beat * SWEEP_IN_REACH_REM);
	return {
		keyframes: [
			{
				transform: `translateX(${-toward * inlineSign(options) * reach}rem)`,
				opacity: 0,
			},
			{
				opacity: 1,
				offset: 0.4,
			},
			{
				transform: 'none',
				opacity: 1,
			},
		],
		timing: {
			duration: SWEEP_IN_MS,
			delay: beat * SWEEP_IN_SPREAD_MS,
			easing: EASE_SPRING_SUBTLE,
		},
	};
}
// Intro from the end edge, travelling toward the start: the next pivot arriving.
function sweepFromEndMotion(pose, options) {
	return sweepInMotion(pose, options, -1);
}
function sweepFromStartMotion(pose, options) {
	return sweepInMotion(pose, options, 1);
}
// Outro: away toward one edge, fading as it speeds up, the part nearest that edge first.
function sweepOutMotion(pose, options, toward) {
	return {
		keyframes: [
			{
				transform: `translateX(${toward * inlineSign(options) * SWEEP_OUT_REM}rem)`,
				opacity: 0,
			},
		],
		timing: {
			duration: SWEEP_OUT_MS,
			delay: sweepBeat(pose, toward) * SWEEP_OUT_SPREAD_MS,
			easing: EASE_IN,
		},
	};
}
// Outro to the start edge: the pivot on show giving way to the next one.
function sweepToStartMotion(pose, options) {
	return sweepOutMotion(pose, options, -1);
}
function sweepToEndMotion(pose, options) {
	return sweepOutMotion(pose, options, 1);
}
// Reduced motion: the parts only fade, in or out.
function fadeInMotion() {
	return {
		keyframes: [
			{
				opacity: 0,
			},
			{
				opacity: 1,
			},
		],
		timing: {
			duration: FADE_MS,
		},
	};
}
function fadeOutMotion() {
	return {
		keyframes: [
			{
				opacity: 0,
			},
		],
		timing: {
			duration: FADE_MS,
		},
	};
}
const INTROS = new Map([
	[
		'expand',
		expandMotion,
	],
	[
		'rise',
		riseMotion,
	],
	[
		'sweep-from-end',
		sweepFromEndMotion,
	],
	[
		'sweep-from-start',
		sweepFromStartMotion,
	],
]);
const OUTROS = new Map([
	[
		'contract',
		contractMotion,
	],
	[
		'fall',
		fallMotion,
	],
	[
		'shrink',
		shrinkMotion,
	],
	[
		'sweep-to-start',
		sweepToStartMotion,
	],
	[
		'sweep-to-end',
		sweepToEndMotion,
	],
]);
/*
 * The outros holding each part's pose. Chrome 150 collects a finished
 * forwards-filled animation that no script holds and keeps applying it:
 * getAnimations() stops listing it, so no cancel finds it, and every later
 * intro ends on that pose, so the parts vanish once their entrance ends.
 * Kept here, an outro stays in reach of stopTileMotion. Weak on the part,
 * so a part that leaves the page drops its entry.
 */
const heldOutros = new WeakMap();
function makeHeldList() {
	return [];
}
// Keep an outro that holds its part's pose in reach until stopTileMotion cancels it.
function holdOutro(part, animation) {
	getOrInit(heldOutros, part, makeHeldList).push(animation);
}
// Cancel every outro holding the part's pose, and forget them.
function releaseOutros(part) {
	const held = heldOutros.get(part);
	if (!held) {
		return;
	}
	heldOutros.delete(part);
	const heldCount = held.length;
	for (let index = 0; index < heldCount; index += 1) {
		held[index].cancel();
	}
}
// Start every pose's motion and settle when the last has finished or been cancelled. A forwards fill holds the part's pose, so it is kept.
function playPoses(poses, motionFor, fill, options) {
	const finishing = [];
	const poseCount = poses.length;
	for (let index = 0; index < poseCount; index += 1) {
		const pose = poses[index];
		const motion = motionFor(pose, options);
		const animation = pose.element.animate(motion.keyframes, {
			...motion.timing,
			fill,
			id: TILE_MOTION_ID,
		});
		if (fill === 'forwards') {
			holdOutro(pose.element, animation);
		}
		finishing.push(animation.finished);
	}
	return Promise.allSettled(finishing);
}
/**
 * Cancel the choreography on every part: each snaps back to rest. A held
 * outro goes through the reference playTileOutro kept, so it is cancelled
 * even when the engine no longer lists it.
 * @param {Element[]} parts - The tiles and the rows' block.
 * @returns {void}
 */
export function stopTileMotion(parts) {
	const partCount = parts.length;
	for (let index = 0; index < partCount; index += 1) {
		releaseOutros(parts[index]);
		cancelElementMotion(parts[index], TILE_MOTION_ID);
	}
}
/**
 * Play the parts in. A held outro is cancelled first, so the parts are
 * measured at rest. An unknown kind expands.
 * @param {Element[]} parts - The tiles and the rows' block.
 * @param {Element} planElement - The box the parts move about: its centre, and the span a sweep's beat runs across.
 * @param {string} kind - expand, rise, sweep-from-end or sweep-from-start.
 * @param {object} [options] - { rtl }: true flips a sweep's sides, so the start edge is on the right.
 * @returns {Promise<Array<object>>} Settles when every part has landed.
 */
export function playTileIntro(parts, planElement, kind, options) {
	stopTileMotion(parts);
	const poses = posesOf(parts, planElement, options?.rtl === true);
	if (prefersReducedMotion()) {
		return playPoses(poses, fadeInMotion, 'backwards', options);
	}
	return playPoses(poses, INTROS.get(kind) ?? expandMotion, 'backwards', options);
}
/**
 * Play the parts out and hold them there. An unknown kind contracts.
 * @param {Element[]} parts - The tiles and the rows' block.
 * @param {Element} planElement - The box the parts move about: its centre, and the span a sweep's beat runs across.
 * @param {string} kind - contract, fall, shrink, sweep-to-start or sweep-to-end.
 * @param {object} [options] - { rtl }: true flips a sweep's sides, so the start edge is on the right.
 * @returns {Promise<Array<object>>} Settles when every part has left.
 */
export function playTileOutro(parts, planElement, kind, options) {
	const poses = posesOf(parts, planElement, options?.rtl === true);
	if (prefersReducedMotion()) {
		return playPoses(poses, fadeOutMotion, 'forwards', options);
	}
	return playPoses(poses, OUTROS.get(kind) ?? contractMotion, 'forwards', options);
}
