/**
 * Get the item at the supplied index starting at the end of the array.
 *
 * @function right
 * @type {Function}
 * @category array
 * @param {Array} source - Array to be sliced.
 * @param {Number} [amount = 0] - Amount from the right.
 * @returns {*} - Returns the object at the evaluated position.
 *
 * @example
 * import { right, assert } from 'Acid';
 * assert(right([1, 2, 3, 4, 5], 1), 4);
 *
 * @example
 * import { right, assert } from 'Acid';
 * assert(right([1, 2, 3]), 3);
 */
export function right(source, amount = 0) {
	return source[source.length - 1 - amount];
}

