import { isUndefined } from '../types/isUndefined.js';
/**
 * Appends numbers counting up from start until end (excluded).
 *
 * @function rangeUp
 * @category array
 * @type {Function}
 * @param {Number} start - First value.
 * @param {Number} end - Upper bound.
 * @param {Number} step - Distance between values. Anything not above 0 adds nothing.
 * @param {Array} sourceArray - Array that receives the values.
 * @returns {Array} - The sourceArray.
 *
 * @example
 * import { rangeUp, rangeDown, assert } from 'Acid';
 * assert(rangeUp(0, 3, 0, []), []);
 * assert(rangeDown(3, 0, 0, []), []);
 */
export function rangeUp(start, end, step, sourceArray) {
	if (!(step > 0)) {
		return sourceArray;
	}
	let position = start;
	while (position < end) {
		sourceArray.push(position);
		position += step;
	}
	return sourceArray;
}
export function rangeDown(start, end, step, sourceArray) {
	if (!(step > 0)) {
		return sourceArray;
	}
	let position = start;
	while (position > end) {
		sourceArray.push(position);
		position -= step;
	}
	return sourceArray;
}
/**
 * Create a numbered list of integers. With only one number, counts from 0 toward it.
 *
 * @function range
 * @category array
 * @type {Function}
 * @param {Number} start - Value which determines the start of the range, or its end when end is undefined.
 * @param {Number} [end] - Value which determines the end of the range (excluded).
 * @param {Number} step - Value used to step between integers. Anything not above 0 adds nothing.
 * @returns {Array} - An array of integers.
 *
 * @example
 * import { range, assert } from 'Acid';
 * assert(range(0, 30, 5), [0, 5, 10, 15, 20, 25]);
 *
 * @example
 * import { range, assert } from 'Acid';
 * assert(range(0, 5, 0), []);
 * assert(range(0, 5, Number.NaN), []);
 *
 * @example
 * import { range, assert } from 'Acid';
 * assert(range(5), [0, 1, 2, 3, 4]);
 * assert(range(-3), [0, -1, -2]);
 * assert(range(0), []);
 * assert(range(), []);
 */
export function range(start, end, step = 1, sourceArray = []) {
	if (!(step > 0)) {
		return sourceArray;
	}
	// A lone number is the end; recursing instead would never stop for range().
	const startsAtZero = isUndefined(end);
	const rangeStart = startsAtZero ? 0 : start;
	const rangeEnd = startsAtZero ? start : end;
	if (rangeStart < rangeEnd) {
		return rangeUp(rangeStart, rangeEnd, step, sourceArray);
	} else {
		return rangeDown(rangeStart, rangeEnd, step, sourceArray);
	}
}
