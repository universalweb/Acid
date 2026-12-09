import { pickByProperty } from '../internal/pickByProperty.js';
/**
 * Returns the item whose value at propertyName is the lowest. Items without a value there are skipped and the first of equal values wins. Does not mutate the collection.
 *
 * @function getLowest
 * @category collection
 * @type {Function}
 * @param {Array} collection - Collection to search.
 * @param {String} [propertyName = 'id'] - Property whose value is compared.
 * @returns {Object|undefined} - The item with the lowest value, or undefined when no item has one.
 *
 * @example
 * import { getLowest, assert } from '@universalweb/acid';
 * const collection = [{id: 2}, {id: 1}, {id: 3}];
 * assert(getLowest(collection), {id: 1});
 * assert(collection, [{id: 2}, {id: 1}, {id: 3}]);
 * assert(getLowest([{id: 1}, {id: 0}], 'id'), {id: 0});
 * assert(getLowest([{id: 2}, {}, {id: 0}]), {id: 0});
 * assert(getLowest([{id: NaN}, {id: 2}, {id: 1}]), {id: 1});
 * assert(getLowest([]), undefined);
 */
export function getLowest(collection, propertyName = 'id') {
	return pickByProperty(collection, propertyName, false);
}
