import { filterArray } from '../arrays/filter.js';
import { filterAsyncArray } from '../arrays/filterAsync.js';
import { dispatchLoop } from '../internal/dispatchLoop.js';
import { filterObject } from '../objects/filter.js';
import { filterAsyncObject } from '../objects/filterAsync.js';
import { forOfFilter } from './forOfFilter.js';
import { forOfFilterAsync } from './forOfFilterAsync.js';
const filterLoops = Object.freeze({
	array: filterArray,
	arrayAsync: filterAsyncArray,
	object: filterObject,
	objectAsync: filterAsyncObject,
	forOf: forOfFilter,
	forOfAsync: forOfFilterAsync,
});
/**
 * Iterates through the calling object and creates a new object of the same calling object's type with all elements that pass the test implemented by the iteratee.
 *
 * @function filter
 * @category utility
 * @type {Function}
 * @param {Array | object | Function} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, the newly created map object and arguments unique to mapArray or mapObject depending on the object type.
 * @param {Object | Function} [results = {}] - Object that will be used to assign results.
 * @param {*} additionalArgument - An object to be given each time to an array iteratee.
 * @returns {Array | object | Function} - A new object of the same calling object's type.
 *
 * @example
 * import { filter, assert } from '@universalweb/acid';
 * assert(filter({a: false, b: true, c: true}, (item) => {
 *   return item;
 * }), {b: true, c: true});
 *
 * @example
 * import { filter, assert } from '@universalweb/acid';
 * function isTwo(item) {
 * 	return item === 2;
 * }
 * assert(filter([1, 2], isTwo), [2]);
 * assert(filter(null, isTwo), undefined);
 */
export function filter(source, iteratee, results, additionalArgument) {
	return dispatchLoop(filterLoops, source, iteratee, results, additionalArgument);
}

