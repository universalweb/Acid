/*
	DESCRIPTION: The arrow-key walk over a chart's marks. Each mark row carries
	its geometry in the chart's view box, so a step reads the rows and never the
	page. A chart names its walk (static keyWalk on UICrosshairChart):
	- spatial: an arrow goes to the mark nearest on its side (nearestOnSide over
	  the rows' boxes), so bars, cells and tiles step the way they sit;
	- series: Left and Right go along the mark's own series, Up and Down to the
	  mark of another series at the same place, the higher one first;
	- order: Right and Down go to the next row, Left and Up to the one before,
	  as the slices of a pie follow each other round.
	Home and End go to the first and the last mark, or in a series walk to the
	ends of the mark's own series. A step with nothing on its side stays put.
	Author: Thomas Marchi
*/
import {
	ARROW_STEPS,
	nearestOnSide,
} from 'uwc/core/dom/spatialStep.js';
/* The keys the walk answers. Enter, Space and Escape belong to the chart. */
export const WALK_KEYS = new Set([
	'ArrowRight',
	'ArrowLeft',
	'ArrowUp',
	'ArrowDown',
	'Home',
	'End',
]);
/* An order walk: the next row or the one before. */
const ORDER_STEPS = new Map([
	[
		'ArrowRight',
		1,
	],
	[
		'ArrowDown',
		1,
	],
	[
		'ArrowLeft',
		-1,
	],
	[
		'ArrowUp',
		-1,
	],
]);
/*
 * A point is a box two units across its centre, so a mark at the same place on
 * the arrow's axis (another series in the same column) is not on that side.
 */
const POINT_HALF = 1;
/**
 * The box a mark draws, in view box units: a rect row's x, y, width (or w) and
 * height (or h), else a point row's centre.
 * @param {object} row - A mark row.
 * @returns {{left:number,right:number,top:number,bottom:number}} The box.
 */
export function markBox(row) {
	const width = row.width ?? row.w;
	const height = row.height ?? row.h;
	if (Number.isFinite(row.x) && Number.isFinite(row.y) && Number.isFinite(width) && Number.isFinite(height)) {
		return {
			left: row.x,
			right: row.x + width,
			top: row.y,
			bottom: row.y + height,
		};
	}
	const centreX = Number(row.cx) || 0;
	const centreY = Number(row.cy) || 0;
	return {
		left: centreX - POINT_HALF,
		right: centreX + POINT_HALF,
		top: centreY - POINT_HALF,
		bottom: centreY + POINT_HALF,
	};
}
// The mark nearest on the arrow's side; Home and End are the first and the last row.
function stepSpatial(rows, from, key) {
	const count = rows.length;
	if (key === 'Home') {
		return 0;
	}
	if (key === 'End') {
		return count - 1;
	}
	const step = ARROW_STEPS.get(key);
	const boxes = [];
	for (let index = 0; index < count; index += 1) {
		boxes.push(index === from ? null : markBox(rows[index]));
	}
	return nearestOnSide(markBox(rows[from]), boxes, step[0], step[1]);
}
// The next row or the one before, in the chart's own order.
function stepOrder(rows, from, key) {
	const count = rows.length;
	if (key === 'Home') {
		return 0;
	}
	if (key === 'End') {
		return count - 1;
	}
	const next = from + ORDER_STEPS.get(key);
	return next >= 0 && next < count ? next : -1;
}
// A mark's place along its series: its valueIndex, else its place in the rows.
function seriesPlace(row, index) {
	return row.valueIndex ?? index;
}
// Whether a place along the series beats the best so far for this key (null: none yet).
function alongBeats(key, rowPlace, place, best) {
	switch (key) {
		case 'ArrowLeft': {
			return rowPlace < place && (best === null || rowPlace > best);
		}
		case 'ArrowRight': {
			return rowPlace > place && (best === null || rowPlace < best);
		}
		case 'Home': {
			return rowPlace < place && (best === null || rowPlace < best);
		}
		default: {
			return rowPlace > place && (best === null || rowPlace > best);
		}
	}
}
/*
 * Left and Right: the nearest place before or after the mark's own, in its
 * series. Home and End: that series' first and last mark.
 */
function stepAlong(rows, from, key) {
	const series = rows[from].seriesId ?? '';
	const place = seriesPlace(rows[from], from);
	let target = -1;
	let targetPlace = null;
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		const row = rows[index];
		if (index === from || (row.seriesId ?? '') !== series) {
			continue;
		}
		const rowPlace = seriesPlace(row, index);
		if (alongBeats(key, rowPlace, place, targetPlace)) {
			target = index;
			targetPlace = rowPlace;
		}
	}
	return target;
}
// Where one mark ranks against another, top to bottom: positive when it sits lower, row order on a tie.
function rankAcross(rowY, rowIndex, otherY, otherIndex) {
	if (rowY !== otherY) {
		return rowY - otherY;
	}
	return rowIndex - otherIndex;
}
/*
 * Up and Down: the marks of every series at the mark's own place, ranked top
 * to bottom. Up is the nearest one above, Down the nearest one below; two that
 * sit on each other keep their row order, so each stays in reach.
 */
function stepAcross(rows, from, key) {
	const place = seriesPlace(rows[from], from);
	const fromY = Number(rows[from].cy) || 0;
	const upward = key === 'ArrowUp';
	let target = -1;
	let targetY = 0;
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		if (index === from || seriesPlace(rows[index], index) !== place) {
			continue;
		}
		const rowY = Number(rows[index].cy) || 0;
		const side = rankAcross(rowY, index, fromY, from);
		if (upward ? side >= 0 : side <= 0) {
			continue;
		}
		const closer = target === -1 || (upward ? rankAcross(rowY, index, targetY, target) > 0 : rankAcross(rowY, index, targetY, target) < 0);
		if (closer) {
			target = index;
			targetY = rowY;
		}
	}
	return target;
}
function stepSeries(rows, from, key) {
	if (key === 'ArrowUp' || key === 'ArrowDown') {
		return stepAcross(rows, from, key);
	}
	return stepAlong(rows, from, key);
}
/**
 * The row a walk key moves the cursor to.
 * @param {Array<object>} rows - The marks the cursor may land on, in the chart's order.
 * @param {number} from - The index of the mark the cursor is on.
 * @param {string} key - One of WALK_KEYS.
 * @param {string} walk - spatial, series or order; anything else walks spatially.
 * @returns {number} The index to move to, or -1 to stay.
 */
export function stepMark(rows, from, key, walk) {
	switch (walk) {
		case 'series': {
			return stepSeries(rows, from, key);
		}
		case 'order': {
			return stepOrder(rows, from, key);
		}
		default: {
			return stepSpatial(rows, from, key);
		}
	}
}
