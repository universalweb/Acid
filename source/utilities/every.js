import { everyArray } from '../arrays/every.js';
import { everyAsyncArray } from '../arrays/everyAsync.js';
import { dispatchLoop } from '../internal/dispatchLoop.js';
import { everyObject } from '../objects/every.js';
import { everyAsyncObject } from '../objects/everyAsync.js';
import { forOfEvery } from './forOfEvery.js';
import { forOfEveryAsync } from './forOfEveryAsync.js';
const everyLoops = Object.freeze({
	array: everyArray,
	arrayAsync: everyAsyncArray,
	object: everyObject,
	objectAsync: everyAsyncObject,
	forOf: forOfEvery,
	forOfAsync: forOfEveryAsync,
});
/**
 * Iterates through the given object while the iteratee returns true.
 *
 * @function every
 * @category utility
 * @type {Function}
 * @param {Object | Array | Function} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
 * @param {*} additionalArgument - An object to be given each time to an array iteratee.
 * @returns {Boolean|undefined} - Returns true if all values returned are true or false if one value returns false.
 *
 * @example
 * import { every, assert } from '@universalweb/acid';
 * assert(every({a: false, b: true, c: true}, (item) => {
 *  return item;
 * }), false);
 *
 * @example
 * import { every, assert } from '@universalweb/acid';
 * function isPositiveItem(item) {
 * 	return item > 0;
 * }
 * assert(every([1, -1], isPositiveItem), false);
 * assert(every({}, isPositiveItem), true);
 * assert(every([], isPositiveItem), true);
 * assert(every(null, isPositiveItem), undefined);
 */
export function every(source, iteratee, additionalArgument) {
	return dispatchLoop(everyLoops, source, iteratee, additionalArgument);
}
