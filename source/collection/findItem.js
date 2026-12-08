import { isUndefined } from '../types/isUndefined.js';
import { findIndexCache } from './findIndexCache.js';
/**
 * Finds an object in a collection by the given id and property name.
 *
 * @function findItem
 * @type {Function}
 * @category collection
 * @param {Array} collection - Collection to be checked for an item.
 * @param {Number|string} id - The value to look for.
 * @param {String} [propertyName = 'id'] - The name of the property to compare.
 * @returns {Object|Boolean} - The found object, or false when none matches.
 *
 * @example
 * import { findItem, assert } from '@universalweb/acid';
 * assert(findItem([{id: 1}, {id: 2}], 1), {id: 1});
 *
 * @example
 * import { findItem, assert } from '@universalweb/acid';
 * assert(findItem([{id: 1}, {id: 2}], 9), false);
 */
export function findItem(collection, id, propertyName = 'id') {
	const result = collection.find((element, index) => {
		return findIndexCache(element, index, collection, id, propertyName);
	});
	return isUndefined(result) ? false : result;
}
