/*
	X and Y guide lines for a cartesian point chart. The chart keeps the
	policy (which rows, what a click selects). This module is the math and
	the state shape. State holds plain values only: a row object is a list
	item, and proxy-aliasing one into state aliases the list.
*/
export const CROSSHAIR_MODES = new Set([
	'both',
	'x',
	'y',
	'none',
]);
export function normalizeCrosshair(value) {
	const key = String(value || 'both').toLowerCase();
	return CROSSHAIR_MODES.has(key) ? key : 'both';
}
export function chartCrosshairStateDefaults(overrides = {}) {
	return {
		crosshair: 'both',
		crosshairKey: '',
		crosshairX: 0,
		crosshairY: 0,
		crosshairR: 6,
		crosshairTip: '',
		crosshairColor: '',
		/* The guides glide to the next point; a pointer that comes back places them at once. */
		crosshairGlide: false,
		plotBox: null,
		...overrides,
	};
}
/**
 * Pointer position in viewBox units. meet is preserveAspectRatio="xMidYMid
 * meet": the scale is uniform and the spare axis is a letterbox. none
 * stretches each axis on its own, as a sparkline's plot does.
 * @param {{left:number, top:number, width:number, height:number}} rect - Element rect.
 * @param {number} viewWidth - viewBox width.
 * @param {number} viewHeight - viewBox height.
 * @param {number} clientX - Pointer x.
 * @param {number} clientY - Pointer y.
 * @param {string} [fit] - meet or none.
 * @returns {{x:number, y:number}} ViewBox point.
 */
export function viewPoint(rect, viewWidth, viewHeight, clientX, clientY, fit = 'meet') {
	const width = Number(rect?.width) || 0;
	const height = Number(rect?.height) || 0;
	if (width <= 0 || height <= 0 || viewWidth <= 0 || viewHeight <= 0) {
		return {
			x: 0,
			y: 0,
		};
	}
	if (fit === 'none') {
		return {
			x: (((Number(clientX) || 0) - (Number(rect.left) || 0)) * viewWidth) / width,
			y: (((Number(clientY) || 0) - (Number(rect.top) || 0)) * viewHeight) / height,
		};
	}
	const scale = Math.min(width / viewWidth, height / viewHeight);
	const offsetX = (width - (viewWidth * scale)) / 2;
	const offsetY = (height - (viewHeight * scale)) / 2;
	return {
		x: ((Number(clientX) || 0) - (Number(rect.left) || 0) - offsetX) / scale,
		y: ((Number(clientY) || 0) - (Number(rect.top) || 0) - offsetY) / scale,
	};
}
/**
 * Nearest row. `column` is least |dx|, and rows within 0.5 of that |dx| tie
 * on least |dy|. `row` is the same with the axes swapped. `distance` is least
 * euclidean distance. Rows carry numeric cx/cy.
 * @param {Array<{cx:number, cy:number}>} marks - Candidate rows.
 * @param {number} x - Pointer x in viewBox units.
 * @param {number} y - Pointer y in viewBox units.
 * @param {string} snap - `column`, `row`, or `distance`.
 * @returns {object|null} The row, or null.
 */
export function nearestMark(marks, x, y, snap) {
	const count = Array.isArray(marks) ? marks.length : 0;
	if (count === 0) {
		return null;
	}
	if (snap === 'distance') {
		let nearest = null;
		let bestDistance = Infinity;
		for (let index = 0; index < count; index += 1) {
			const row = marks[index];
			const dx = Number(row.cx) - x;
			const dy = Number(row.cy) - y;
			const distance = (dx * dx) + (dy * dy);
			if (distance < bestDistance) {
				bestDistance = distance;
				nearest = row;
			}
		}
		return nearest;
	}
	const axis = snap === 'row' ? 'y' : 'x';
	let bestDelta = Infinity;
	for (let index = 0; index < count; index += 1) {
		const row = marks[index];
		const delta = Math.abs(axis === 'y' ? Number(row.cy) - y : Number(row.cx) - x);
		if (delta < bestDelta) {
			bestDelta = delta;
		}
	}
	return nearestOnAxis(marks, bestDelta, x, y, axis);
}
/**
 * Least distance on `axis`, then least distance on the other. `x` is a
 * column (vertical bars). `y` is a row (horizontal bars).
 * @param {Array<{cx:number, cy:number}>} marks - Candidate rows.
 * @param {number} bestDelta - The winning distance on `axis`.
 * @param {number} x - Pointer x.
 * @param {number} y - Pointer y.
 * @param {string} axis - `x` or `y`.
 * @returns {object|null} The row, or null.
 */
function nearestOnAxis(marks, bestDelta, x, y, axis) {
	let best = null;
	let bestOther = Infinity;
	const count = marks.length;
	for (let index = 0; index < count; index += 1) {
		const row = marks[index];
		const dx = Math.abs(Number(row.cx) - x);
		const dy = Math.abs(Number(row.cy) - y);
		const primary = axis === 'y' ? dy : dx;
		const other = axis === 'y' ? dx : dy;
		if (primary > bestDelta + 0.5) {
			continue;
		}
		if (other < bestOther) {
			bestOther = other;
			best = row;
		}
	}
	return best;
}
