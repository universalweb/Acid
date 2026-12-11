import { pickByProperty } from '../internal/pickByProperty.js';
/**
 * Returns the item whose value at propertyName is the lowest. Items without a value there are skipped and the first of equal values wins. Does not mutate the collection.
 *
 * @function getLowest
 * @category collection
 * @type {Function}
 * @param {Array} collection - Collection to search.
 * @param {String|Function} [propertyName = 'id'] - Property whose value is compared, or a function given the item that returns the value.
 * @returns {Object|undefined} - The item with the lowest value, or undefined when no item has one.
 *
 * @example
 * import { getLowest, assert } from 'Acid';
 * const collection = [{id: 2}, {id: 1}, {id: 3}];
 * assert(getLowest(collection), {id: 1});
 * assert(collection, [{id: 2}, {id: 1}, {id: 3}]);
 * assert(getLowest([{id: 1}, {id: 0}], 'id'), {id: 0});
 * assert(getLowest([{id: 2}, {}, {id: 0}]), {id: 0});
 * assert(getLowest([{id: NaN}, {id: 2}, {id: 1}]), {id: 1});
 * assert(getLowest([]), undefined);
 *
 * @example
 * import { getLowest, assert } from 'Acid';
 * function readDepth(item) {
 * 	return item.a.b;
 * }
 * assert(getLowest([{a: {b: 3}}, {a: {b: NaN}}, {a: {b: 1}}], readDepth), {a: {b: 1}});
 */
export function getLowest(collection, propertyName = 'id') {
	return pickByProperty(collection, propertyName, false);
}
