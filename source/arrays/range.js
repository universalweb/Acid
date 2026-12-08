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
 * import { rangeUp, rangeDown, assert } from '@universalweb/acid';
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
 * Create a numbered list of integers.
 *
 * @function range
 * @category array
 * @type {Function}
 * @param {Number} start - Value which determines the start of the range.
 * @param {Number} end - Value which determines the end of the range.
 * @param {Number} step - Value used to step between integers. Anything not above 0 adds nothing.
 * @returns {Array} - An array of integers.
 *
 * @example
 * import { range, assert } from '@universalweb/acid';
 * assert(range(0, 30, 5), [0, 5, 10, 15, 20, 25]);
 *
 * @example
 * import { range, assert } from '@universalweb/acid';
 * assert(range(0, 5, 0), []);
 * assert(range(0, 5, Number.NaN), []);
 */
export function range(start, end, step = 1, sourceArray = []) {
	if (!(step > 0)) {
		return sourceArray;
	}
	if (start < end) {
		return rangeUp(start, end, step, sourceArray);
	} else {
		return rangeDown(start, end, step, sourceArray);
	}
}
