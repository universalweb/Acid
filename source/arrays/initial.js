/**
 * Takes all but the last item in the array.
 *
 * @function initial
 * @category array
 * @type {Function}
 * @param {Array} array - Array to have items extracted from.
 * @returns {Array} - Returns a new array without the last item.
 *
 * @example
 * import { initial, assert } from 'Acid';
 * assert(initial([1, 2, 3, 4, 5]), [1, 2, 3, 4]);
 */
export function initial(array) {
	return array.slice(0, array.length - 1);
}

