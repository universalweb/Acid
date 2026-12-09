const mathNativeMax = Math.max;
/**
 * Plucks the largest value from an array.
 *
 * @function largest
 * @type {Function}
 * @category array
 * @param {Array} array - Array from which largest number is taken.
 * @returns {Number} - The largest number.
 *
 * @example
 * import { largest, assert } from '@universalweb/acid';
 * assert(largest([1,2,3]), 3);
 *
 * @example
 * import { largest, assert } from '@universalweb/acid';
 * function buildValues(count) {
 * 	const values = [];
 * 	for (let index = 0; index < count; index++) {
 * 		values.push(index);
 * 	}
 * 	return values;
 * }
 * assert(largest(buildValues(300000)), 299999);
 *
 * @example
 * import { largest, assert } from '@universalweb/acid';
 * assert(Number.isNaN(largest([1, NaN, 3])), true);
 * assert(largest([]), -Infinity);
 * assert(Object.is(largest([-0, 0]), 0), true);
 */
export function largest(array) {
	let result = -Infinity;
	const itemCount = array.length;
	// Pairwise Math.max acts like spreading (BigInt throws, NaN sticks, +0 beats -0) without the argument limit.
	for (let index = 0; index < itemCount; index++) {
		result = mathNativeMax(result, array[index]);
	}
	return result;
}
