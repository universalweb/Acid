import { upperBoundIndex } from '../internal/upperBoundIndex.js';
/**
 * What index should the number be inserted at to keep a sorted array still sorted.
 * A binary search: the index after any items equal to the target. A NaN target returns 0.
 *
 * @function getNumberInsertIndex
 * @category array
 * @type {Function}
 * @param {Array} source - Array to be checked.
 * @param {Number} target - Number to check where to be inserted.
 * @returns {Number} - The index at which to insert.
 *
 * @example
 * import { getNumberInsertIndex, assert } from 'Acid';
 * assert(getNumberInsertIndex([30, 39, 50], 40), 2);
 *
 * @example
 * import { getNumberInsertIndex, assert } from 'Acid';
 * assert(getNumberInsertIndex([], 4), 0);
 * assert(getNumberInsertIndex([5, 6], 1), 0);
 * assert(getNumberInsertIndex([5, 6], 9), 2);
 *
 * @example
 * import { getNumberInsertIndex, assert } from 'Acid';
 * assert(getNumberInsertIndex([1, 3, 3, 5], 3), 3);
 * assert(getNumberInsertIndex([1, 3, 3, 5], 0), 0);
 * assert(getNumberInsertIndex([1, 3, 3, 5], 9), 4);
 * assert(getNumberInsertIndex([1, 3], NaN), 0);
 * assert(getNumberInsertIndex(null, 1), 0);
 */
export function getNumberInsertIndex(source, target) {
	return upperBoundIndex(source, target);
}
