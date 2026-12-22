import { upperBoundIndex } from '../internal/upperBoundIndex.js';
/**
 * What index should the object be inserted at to keep a sorted array still sorted.
 * A binary search on propertyName: the index after any items whose value equals the target's.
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
 * import { getCollectionInsertIndex, assert } from 'Acid';
 * assert(getCollectionInsertIndex([{a:1},{a:3},{a:4}], {a:2}, 'a'), 1);
 *
 * @example
 * import { getCollectionInsertIndex, assert } from 'Acid';
 * assert(getCollectionInsertIndex([], { a: 2 }, 'a'), 0);
 * assert(getCollectionInsertIndex([{ a: 1 }], { a: 9 }, 'a'), 1);
 *
 * @example
 * import { getCollectionInsertIndex, assert } from 'Acid';
 * assert(getCollectionInsertIndex([{v: 1}, {v: 3}, {v: 3}, {v: 5}], {v: 3}, 'v'), 3);
 * assert(getCollectionInsertIndex([{v: 1}, {v: 3}, {v: 3}, {v: 5}], {v: 0}, 'v'), 0);
 * assert(getCollectionInsertIndex([{v: 1}, {v: 3}], {v: NaN}, 'v'), 0);
 * assert(getCollectionInsertIndex(null, {v: 1}, 'v'), 0);
 */
export function getCollectionInsertIndex(source, target, propertyName) {
	if (!source) {
		return 0;
	}
	return upperBoundIndex(source, target[propertyName], propertyName);
}
