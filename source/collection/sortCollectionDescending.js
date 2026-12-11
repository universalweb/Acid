import { compareSortKeys } from '../internal/compareSortKeys.js';
export function sortCollectionDescendingFilter(previous, next, propertyName, ifMatch) {
	const previousKey = previous[propertyName];
	const nextKey = next[propertyName];
	if (previousKey === nextKey && ifMatch) {
		return ifMatch(previous, next, propertyName);
	}
	return compareSortKeys(nextKey, previousKey);
}
/**
 * Sorts an array in place using a key in descending order. Items whose key is null or undefined sort last.
 *
 * @function sortCollectionDescending
 * @category collection
 * @type {Function}
 * @param {Array} collection - Collection to be sorted.
 * @param {String} propertyName - The property name to sort by based on it's value.
 * @param {Function} ifMatch - A function which returns a number for the sort function if two object properties match.
 * @returns {Array} - The sorted array and or a clone of the array sorted.
 *
 * @example
 * import { sortCollectionDescending, assert } from 'Acid';
 * const result = [{id: 1}, {id: 0}];
 * const collect = [{id: 0}, {id: 1}];
 * const prop = 'id';
 * assert(sortCollectionDescending(collect, prop), result);
 *
 * @example
 * import { sortCollectionDescending, assert } from 'Acid';
 * assert(sortCollectionDescending([{id: 0}, {id: -1}, {id: 2}]), [{id: 2}, {id: 0}, {id: -1}]);
 * assert(sortCollectionDescending([{id: null}, {id: 2}, {id: 0}]), [{id: 2}, {id: 0}, {id: null}]);
 */
export function sortCollectionDescending(collection, propertyName = 'id', ifMatch) {
	return collection.sort((previous, next) => {
		return sortCollectionDescendingFilter(previous, next, propertyName, ifMatch);
	});
}

