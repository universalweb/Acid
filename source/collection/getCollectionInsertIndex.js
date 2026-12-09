/**
 * What index should the object be inserted at to keep a sorted array still sorted.
 *
 * @function getCollectionInsertIndex
 * @category array
 * @type {Function}
 * @param {Array} source - Array to be checked.
 * @param {Number} target - Object to check where to be inserted.
 * @param {String} propertyName - Property whose value is compared.
 * @returns {Number} - The index at which to insert.
 *
 * @example
 * import { getCollectionInsertIndex, assert } from '@universalweb/acid';
 * assert(getCollectionInsertIndex([{a:1},{a:3},{a:4}], {a:2}, 'a'), 1);
 *
 * @example
 * import { getCollectionInsertIndex, assert } from '@universalweb/acid';
 * assert(getCollectionInsertIndex([], { a: 2 }, 'a'), 0);
 * assert(getCollectionInsertIndex([{ a: 1 }], { a: 9 }, 'a'), 1);
 */
export function getCollectionInsertIndex(source, target, propertyName) {
	let insertIndex = 0;
	if (!source) {
		return insertIndex;
	}
	const sourceLength = source.length;
	for (let index = 0; index < sourceLength; index++) {
		if (target[propertyName] >= source[index][propertyName]) {
			insertIndex = index + 1;
		} else {
			break;
		}
	}
	return insertIndex;
}
