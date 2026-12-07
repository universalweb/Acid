/*
	spatialStep — the arrow-key walk over boxes laid out in two dimensions.
	Tiles of mixed sizes do not sit in one order a step can follow, so an
	arrow there moves to the box that sits nearest on its side. A box that
	shares the arrow's band comes first (the row for Left and Right, the
	column for Up and Down), then the shortest gap, then the least drift off
	the line. The caller owns the policy: which boxes take part, how they are
	measured, and what happens when nothing lies on a side.
	ui-control-center walks its floor plan this way, and ui-metro its tiles.
	Author: Thomas Marchi
	Date: 2026-11-03
*/
/**
 * The way each arrow points on the screen: [x, y]. The walk is spatial, so
 * ArrowRight is right in a right-to-left box as well.
 */
export const ARROW_STEPS = new Map([
	[
		'ArrowRight',
		[
			1,
			0,
		],
	],
	[
		'ArrowLeft',
		[
			-1,
			0,
		],
	],
	[
		'ArrowDown',
		[
			0,
			1,
		],
	],
	[
		'ArrowUp',
		[
			0,
			-1,
		],
	],
]);
// The gap between two spans on one axis; 0 when they overlap.
function spanGap(startA, endA, startB, endB) {
	return Math.max(0, startB - endA, startA - endB);
}
/*
 * How far a box lies past the side an arrow points to: whether it misses the
 * arrow's band, its gap from that side plus the gap across the band, and how
 * far its centre drifts off the line. Null when it is not on that side; a box
 * that starts within a pixel of the side still counts, for a rounded edge.
 */
function sideScore(from, rect, stepX, stepY) {
	let gap = 0;
	if (stepX > 0) {
		gap = rect.left - from.right;
	} else if (stepX < 0) {
		gap = from.left - rect.right;
	} else if (stepY > 0) {
		gap = rect.top - from.bottom;
	} else {
		gap = from.top - rect.bottom;
	}
	if (gap < -1) {
		return null;
	}
	const vertical = stepX === 0;
	const across = vertical ? spanGap(from.left, from.right, rect.left, rect.right) : spanGap(from.top, from.bottom, rect.top, rect.bottom);
	// Twice the centres' offset, which ranks the same as the offset.
	const drift = vertical ? Math.abs(rect.left + rect.right - from.left - from.right) : Math.abs(rect.top + rect.bottom - from.top - from.bottom);
	return [
		Math.min(across, 1),
		gap + across,
		drift,
	];
}
// True when the score ranks ahead of the best so far, read term by term.
function scoreBeats(score, best) {
	if (best === null) {
		return true;
	}
	const count = score.length;
	for (let index = 0; index < count; index++) {
		if (score[index] !== best[index]) {
			return score[index] < best[index];
		}
	}
	return false;
}
/**
 * The box nearest on one side of another. A box that shares the arrow's band
 * wins over one that does not, then the shortest gap wins, then the least
 * drift off the line. On a tie the earlier box in rects wins.
 * @param {{left:number,right:number,top:number,bottom:number}} from - The box the walk leaves.
 * @param {Array<{left:number,right:number,top:number,bottom:number}|null>} rects - The candidates in the caller's order, in the same coordinates as from. A null entry takes no part: the box the walk leaves, a disabled item.
 * @param {number} stepX - 1 for right, -1 for left, 0 for a step up or down.
 * @param {number} stepY - 1 for down, -1 for up, 0 for a step left or right.
 * @returns {number} The index in rects of the nearest box, or -1 when none lies on that side.
 */
export function nearestOnSide(from, rects, stepX, stepY) {
	let target = -1;
	let best = null;
	const count = rects.length;
	for (let index = 0; index < count; index++) {
		const rect = rects[index];
		const score = rect ? sideScore(from, rect, stepX, stepY) : null;
		if (score && scoreBeats(score, best)) {
			best = score;
			target = index;
		}
	}
	return target;
}
