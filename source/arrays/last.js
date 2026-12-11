import { takeRight } from './takeRight.js';
/**
 * Extracts item(s) from an array starting from the last item in the array.
 * With no count it returns the last item; a count past the length returns the whole array.
 *
 * @function last
 * @type {Function}
 * @category array
 * @param {Array} array - Array to have items extracted from.
 * @param {Number} [indexFrom = 0] - Value which determines how many items are extracted from the array.
 * @returns {Array} - Items from the array.
 *
 * @example
 * import { last, assert } from 'Acid';
 * assert(last([1, 2, 3, 4, 5] , 2), [4, 5]);
 *
 * @example
 * import { last, assert } from 'Acid';
 * assert(last([1, 2, 3], 5), [1, 2, 3]);
 * assert(last([1, 2, 3]), 3);
 */
export function last(array, indexFrom) {
	return (indexFrom) ? takeRight(array, indexFrom) : array.at(-1);
}
