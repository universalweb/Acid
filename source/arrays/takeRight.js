/**
 * Returns a shallow copy of the array up to an amount starting from the right. An amount past the length returns the whole array.
 *
 * @function takeRight
 * @category array
 * @type {Function}
 * @param {Array} source - The source array to take right from.
 * @param {Array} [indexRight = 1] - Zero-based index from the right to begin extraction.
 * @returns {Array} - The aggregated array.
 *
 * @example
 * import { takeRight, assert } from 'Acid';
 * assert(takeRight([1,2,3], 2), [2, 3]);
 *
 * @example
 * import { takeRight, assert } from 'Acid';
 * assert(takeRight([1, 2, 3], 5), [1, 2, 3]);
 * assert(takeRight([1, 2, 3], 3), [1, 2, 3]);
 */
export function takeRight(source, indexRight = 1) {
	const arrayLength = source.length;
	return source.slice(Math.max(arrayLength - indexRight, 0), arrayLength);
}

