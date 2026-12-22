/**
 * Extracts all items in the array except the first item.
 *
 * @function rest
 * @type {Function}
 * @category array
 * @param {Array} array - Array to be sliced.
 * @returns {Array} - Returns a new array without the first item.
 *
 * @example
 * import { rest, assert } from 'Acid';
 * assert(rest([1, 2, 3, 4, 5]), [2, 3, 4, 5]);
 */
export function rest(array) {
	return array.slice(1, array.length);
}

