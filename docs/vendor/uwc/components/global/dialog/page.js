/*
	DESCRIPTION: The page variant's entrances at the edge: their names, the
	words the sheet paints for them, the closed pose the sheet gives the page,
	and the path a drag carries the page back along.
	edge and grow are every variant's entrances. diagonal, swing, tilt, iris
	and rise are the page's alone. The first four travel a path, so the drag
	follows the grabbed point along it, and an iris, which does not move, opens
	out from its corner. rise comes straight up its side, so its drag is the
	edge's.
	The dialog keeps the policy: which entrance a variant takes, and when a
	drag reads a path. ui-drawer reads the same words until it becomes the
	dialog's edge preset.
	── USAGE ────────────────────────────────────────────────────────────
	  import { canonicalEntrance, samplePath, transformShift } from 'uwc/dialog/page.js';
	  const pose = transformShift(style.transform);     // { x, y } in px
	  const path = samplePath(grab, pivot, closedPose); // { points, length }
	─────────────────────────────────────────────────────────────────────
	Author: Thomas Marchi
*/
const ENTRANCES = new Set([
	'edge',
	'grow',
	'diagonal',
	'swing',
	'tilt',
	'iris',
	'rise',
]);
const CORNERS = new Set([
	'top-end',
	'top-start',
	'bottom-end',
	'bottom-start',
]);
// The entrances only a page takes. Another variant given one arrives on its edge.
export const PAGE_ENTRANCES = new Set([
	'diagonal',
	'swing',
	'tilt',
	'iris',
	'rise',
]);
// The page entrances that travel a path of their own, so a drag follows the grabbed point along it.
export const PATH_ENTRANCES = new Set([
	'diagonal',
	'swing',
	'tilt',
	'iris',
]);
// The entrances that leave from a corner rather than a side.
export const CORNER_ENTRANCES = new Set([
	'diagonal',
	'swing',
	'iris',
]);
export const INLINE_SIDES = new Set([
	'start',
	'end',
]);
const CLOSE_PLACEMENTS = new Set([
	'outside',
	'edge',
	'inside',
]);
const CLOSE_ALIGNS = new Set([
	'start',
	'center',
	'end',
]);
const GRAB_PAGES = new Set([
	'touch',
	'always',
	'never',
]);
// Points along a grabbed point's path: enough that the polyline reads as the curve.
const PATH_SAMPLES = 48;
const RADIANS_PER = {
	deg: Math.PI / 180,
	grad: Math.PI / 200,
	rad: 1,
	turn: Math.PI * 2,
};
/*
 * The shift a computed transform ends on, in px: matrix() carries it at 4 and
 * 5, matrix3d() at 12 and 13. none and anything unread are no shift.
 */
export function transformShift(transform) {
	const match = (/^matrix(3d)?\((.+)\)$/).exec(transform || '');
	if (!match) {
		return {
			x: 0,
			y: 0,
		};
	}
	const values = match[2].split(',');
	const at = match[1] ? 12 : 4;
	return {
		x: Number.parseFloat(values[at]) || 0,
		y: Number.parseFloat(values[at + 1]) || 0,
	};
}
// The angle a computed rotate ends on, in radians. none and anything unread are 0.
export function rotateRadians(rotate) {
	const match = (/(-?[\d.]+(?:e[-+]?\d+)?)(deg|grad|rad|turn)\s*$/).exec(rotate || '');
	if (!match) {
		return 0;
	}
	return Number.parseFloat(match[1]) * RADIANS_PER[match[2]];
}
export function canonicalEntrance(entrance) {
	if (ENTRANCES.has(entrance)) {
		return entrance;
	}
	return 'edge';
}
export function canonicalCorner(corner) {
	if (CORNERS.has(corner)) {
		return corner;
	}
	return 'top-end';
}
export function canonicalPlacement(placement) {
	if (CLOSE_PLACEMENTS.has(placement)) {
		return placement;
	}
	return 'outside';
}
export function canonicalAlign(align) {
	if (CLOSE_ALIGNS.has(align)) {
		return align;
	}
	return 'start';
}
export function canonicalGrab(grab) {
	if (GRAB_PAGES.has(grab)) {
		return grab;
	}
	return 'touch';
}
/*
 * Diagonal is clamped away from 0 and 90 because the travel length divides by
 * tan(angle). Swing is a magnitude; the corner picks the direction. Tilt is
 * signed because it cocks the edge page either way.
 */
export function clampedAngle(entrance, angle) {
	const raw = Number(angle);
	const value = Number.isFinite(raw) ? raw : 45;
	if (entrance === 'diagonal') {
		return Math.min(75, Math.max(15, value));
	}
	if (entrance === 'swing') {
		return Math.min(80, Math.max(0, value));
	}
	if (entrance === 'tilt') {
		return Math.min(45, Math.max(-45, value));
	}
	return value;
}
/*
 * Where a grabbed point sits when the page is `shut` of the way shut, 0 to 1.
 * The pose is the page's closed shift and turn: its rules turn the page about
 * its pivot and shift it along the turned axes, so the point does the same.
 * CSS turns clockwise, and so do screen angles, with y pointing down.
 */
function posePoint(grab, pivot, pose, shut) {
	const angle = pose.turn * shut;
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	const x = grab.x - pivot.x + (pose.x * shut);
	const y = grab.y - pivot.y + (pose.y * shut);
	return {
		x: pivot.x + (x * cos) - (y * sin),
		y: pivot.y + (x * sin) + (y * cos),
	};
}
// The grabbed point's path from open to shut as a polyline, and its length.
export function samplePath(grab, pivot, pose) {
	const points = [];
	let pathLength = 0;
	for (let index = 0; index <= PATH_SAMPLES; index++) {
		const point = posePoint(grab, pivot, pose, index / PATH_SAMPLES);
		const previous = points[index - 1];
		if (previous) {
			pathLength += Math.hypot(point.x - previous.x, point.y - previous.y);
		}
		points.push(point);
	}
	return {
		points,
		length: pathLength,
	};
}
/*
 * How far shut the page is when its grabbed point comes nearest the pointer,
 * 0 to 1: the nearest spot on each segment of the path, and the closest wins.
 */
export function nearestClosed(points, pointerX, pointerY) {
	const last = points.length - 1;
	let shut = 0;
	let nearest = Infinity;
	for (let index = 1; index <= last; index++) {
		const from = points[index - 1];
		const to = points[index];
		const spanX = to.x - from.x;
		const spanY = to.y - from.y;
		const span = (spanX * spanX) + (spanY * spanY);
		const reach = ((pointerX - from.x) * spanX) + ((pointerY - from.y) * spanY);
		const along = span > 0 ? Math.min(1, Math.max(0, reach / span)) : 0;
		const distance = Math.hypot(from.x + (spanX * along) - pointerX, from.y + (spanY * along) - pointerY);
		if (distance < nearest) {
			nearest = distance;
			shut = (index - 1 + along) / last;
		}
	}
	return shut;
}
// An iris does not move: the travel is how much farther from its corner the pointer is than the grab was.
export function radialTravel(pointerX, pointerY, path) {
	return Math.hypot(pointerX - path.x, pointerY - path.y) - path.reach;
}
