import { pickByProperty } from '../internal/pickByProperty.js';
/**
 * Returns the item whose value at propertyName is the highest. Items without a value there are skipped and the first of equal values wins. Does not mutate the collection.
 *
 * @function getHighest
 * @category collection
 * @type {Function}
 * @param {Array} collection - Collection to search.
 * @param {String|Function} [propertyName = 'id'] - Property whose value is compared, or a function given the item that returns the value.
 * @returns {Object|undefined} - The item with the highest value, or undefined when no item has one.
 *
 * @example
 * import { getHighest, assert } from 'Acid';
 * const collection = [{id: 1}, {id: 3}, {id: 2}];
 * assert(getHighest(collection), {id: 3});
 * assert(collection, [{id: 1}, {id: 3}, {id: 2}]);
 * assert(getHighest([{id: 1}, {id: 0}], 'id'), {id: 1});
 * assert(getHighest([{}, {id: 0}]), {id: 0});
 * assert(getHighest([{id: NaN}, {id: 2}, {id: 1}]), {id: 2});
 * assert(getHighest([{id: 2, tag: 'a'}, {id: 2, tag: 'b'}]), {id: 2, tag: 'a'});
 *
 * @example
 * import { getHighest, assert } from 'Acid';
 * function readDepth(item) {
 * 	return item.a.b;
 * }
 * assert(getHighest([{a: {b: 1}}, {a: {b: 3}}], readDepth), {a: {b: 3}});
 */
export function getHighest(collection, propertyName = 'id') {
	return pickByProperty(collection, propertyName, true);
}
