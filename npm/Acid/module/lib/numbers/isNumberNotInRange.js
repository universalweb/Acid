import { isNumberInRange } from './isNumberInRange.js';
/**
 * Checks if a number is outside a range: the complement of isNumberInRange, so a number equal to either end is outside.
 *
 * @function isNumberNotInRange
 * @category number
 * @type {Function}
 * @param {Number} source - Number to be checked.
 * @param {Number} start - Beginning of range.
 * @param {Number} end - End of range.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isNumberNotInRange, assert } from 'Acid';
 * assert(isNumberNotInRange(1, 0, 2), false);
 * assert(isNumberNotInRange(1, 2, 5), true);
 *
 * @example
 * import { isNumberNotInRange, assert } from 'Acid';
 * assert(isNumberNotInRange(5, 5, 10), true);
 * assert(isNumberNotInRange(10, 5, 10), true);
 */
export function isNumberNotInRange(source, start, end) {
	return !isNumberInRange(source, start, end);
}
