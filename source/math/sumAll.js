import { add } from './add.js';
/**
 * Sum all numbers in a given array.
 *
 * @function sumAll
 * @category math
 * @type {Function}
 * @param {Number[]} source - Array of numbers.
 * @returns {Number} - Returns a single number.
 *
 * @example
 * import { sumAll, assert } from '@universalweb/acid';
 * assert(sumAll([10, 1, 2, 3]), 16);
 */
export function sumAll(source) {
	return source.reduce(add, 0);
}
