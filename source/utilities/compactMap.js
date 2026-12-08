import { compactMapArray } from '../arrays/compactMap.js';
import { compactMapAsyncArray } from '../arrays/compactMapAsync.js';
import { dispatchLoop } from '../internal/dispatchLoop.js';
import { compactMapObject } from '../objects/compactMap.js';
import { compactMapAsyncObject } from '../objects/compactMapAsync.js';
import { forOfCompactMap } from './forOfCompactMap.js';
import { forOfCompactMapAsync } from './forOfCompactMapAsync.js';
const compactMapLoops = Object.freeze({
	array: compactMapArray,
	arrayAsync: compactMapAsyncArray,
	object: compactMapObject,
	objectAsync: compactMapAsyncObject,
	forOf: forOfCompactMap,
	forOfAsync: forOfCompactMapAsync,
});
/**
 * Iterates through the calling object and creates a new object based on the calling object's type with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
 *
 * @function compactMap
 * @category utility
 * @type {Function}
 * @param {Array | object | Function} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, the newly created map object and arguments unique to mapArray or mapObject depending on the object type.
 * @param {Object | Function} [results = {}] - Object that will be used to assign results.
 * @param {*} thisCall - An object to be given each time to an array iteratee as this.
 * @param {*} additionalArg - An object to be given each time to an array iteratee.
 * @returns {Array | object | Function} - A new object of the same calling object's type.
 *
 * @example
 * import { compactMap, assert } from '@universalweb/acid';
 * assert(compactMap({a: null, b: 2, c: 3}, (item) => {
 *   return item;
 * }), {b: 2, c: 3});
 *
 * @example
 * import { compactMap, assert } from '@universalweb/acid';
 * function keepAboveOne(item) {
 * 	if (item > 1) {
 * 		return item;
 * 	}
 * }
 * assert(compactMap([1, 2], keepAboveOne), [2]);
 * assert(compactMap(null, keepAboveOne), undefined);
 */
export function compactMap(source, iteratee, results, thisCall, additionalArg) {
	return dispatchLoop(compactMapLoops, source, iteratee, results, thisCall, additionalArg);
}
