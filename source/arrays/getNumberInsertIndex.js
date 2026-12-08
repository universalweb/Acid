/**
 * What index should the number be inserted at to keep a sorted array still sorted.
 *
 * @function getNumberInsertIndex
 * @category array
 * @type {Function}
 * @param {Array} source - Array to be checked.
 * @param {Number} target - Number to check where to be inserted.
 * @returns {Number} - The index at which to insert.
 *
 * @example
 * import { getNumberInsertIndex, assert } from '@universalweb/acid';
 * assert(getNumberInsertIndex([30, 39, 50], 40), 2);
 *
 * @example
 * import { getNumberInsertIndex, assert } from '@universalweb/acid';
 * assert(getNumberInsertIndex([], 4), 0);
 * assert(getNumberInsertIndex([5, 6], 1), 0);
 * assert(getNumberInsertIndex([5, 6], 9), 2);
 */
export function getNumberInsertIndex(source, target) {
	let insertIndex = 0;
	if (!source) {
		return insertIndex;
	}
	const sourceLength = source.length;
	for (let index = 0; index < sourceLength; index++) {
		if (target >= source[index]) {
			insertIndex = index + 1;
		} else {
			break;
		}
	}
	return insertIndex;
}
