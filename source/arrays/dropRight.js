import { drop } from './drop.js';
/**
 * Removes all items from an array before a specified index. Mutates the given array: the returned items are removed from it.
 *
 * @function dropRight
 * @type {Function}
 * @category array
 * @param {Array} array - Source array.
 * @param {Number} amount - Amount of items to drop from the array.
 * @param {Number} [upTo = array.length] - Index to stop at.
 * @returns {Array} - An array with all values removed before a user defined index.
 *
 * @example
 * import { dropRight, assert } from '@universalweb/acid';
 * assert(dropRight([1, 2, 3]), [1, 2]);
 * assert(dropRight([1, 2, 3], 2), [1]);
 *
 * @example
 * import { dropRight, assert } from '@universalweb/acid';
 * const source = [1, 2, 3];
 * assert(dropRight(source), [1, 2]);
 * assert(source, [3]);
 */
export function dropRight(array, amount = 1, upTo = array.length) {
	return drop(array, 0, upTo - amount);
}

