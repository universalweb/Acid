const mathNativeMin = Math.min;
/**
 * Plucks the smallest value from an array.
 *
 * @function smallest
 * @category array
 * @type {Function}
 * @param {Array} array - Array from which smallest number is taken.
 * @returns {Number} - The smallest number.
 *
 * @example
 * import { smallest, assert } from '@universalweb/acid';
 * assert(smallest([1, 2, 3]), 1);
 *
 * @example
 * import { smallest, assert } from '@universalweb/acid';
 * function buildValues(count) {
 * 	const values = [];
 * 	for (let index = 0; index < count; index++) {
 * 		values.push(index);
 * 	}
 * 	return values;
 * }
 * assert(smallest(buildValues(300000)), 0);
 *
 * @example
 * import { smallest, assert } from '@universalweb/acid';
 * assert(Number.isNaN(smallest([1, NaN, 3])), true);
 * assert(smallest([]), Infinity);
 * assert(Object.is(smallest([0, -0]), -0), true);
 */
export function smallest(array) {
	let result = Infinity;
	const itemCount = array.length;
	// Pairwise Math.min acts like spreading (BigInt throws, NaN sticks, -0 beats +0) without the argument limit.
	for (let index = 0; index < itemCount; index++) {
		result = mathNativeMin(result, array[index]);
	}
	return result;
}
