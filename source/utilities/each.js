import { eachArray } from '../arrays/each.js';
import { eachAsyncArray } from '../arrays/eachAsync.js';
import { dispatchLoop } from '../internal/dispatchLoop.js';
import { eachObject } from '../objects/each.js';
import { eachAsyncObject } from '../objects/eachAsync.js';
import { forOf } from './forOf.js';
import { forOfAsync } from './forOfAsync.js';
const eachLoops = Object.freeze({
	array: eachArray,
	arrayAsync: eachAsyncArray,
	object: eachObject,
	objectAsync: eachAsyncObject,
	forOf,
	forOfAsync,
});
/**
 * Iterates through the given object.
 *
 * @function each
 * @category utility
 * @type {Function}
 * @param {Array | object | Function} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, the newly created map object and arguments unique to mapArray or mapObject depending on the object type.
 * @param {*} thisCall - An object to be given each time to the iteratee. For a generator function source, its argument array.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Array | object | Function} - The originally given object.
 *
 * @example
 * import { each, assert } from '@universalweb/acid';
 * const list = {};
 * each({a: 1, b: 2, c: 3}, (item, key) => {
 *   list[key] = item;
 * });
 * assert(list, {a: 1, b: 2, c: 3});
 *
 * @example
 * import { each, assert } from '@universalweb/acid';
 * const collected = [];
 * function* letters() {
 * 	yield 'a';
 * 	yield 'b';
 * }
 * await each(letters, (item) => {
 * 	collected.push(item);
 * });
 * assert(collected, ['a', 'b']);
 *
 * @example
 * import { each, assert } from '@universalweb/acid';
 * const collected = [];
 * function collect(item) {
 * 	collected.push(item);
 * }
 * async function* letters(suffix) {
 * 	yield 'a' + suffix;
 * 	yield 'b' + suffix;
 * }
 * await each(letters, collect, ['!']);
 * assert(collected, ['a!', 'b!']);
 * assert(each(null, collect), undefined);
 * assert(each([1]), undefined);
 */
export function each(source, iteratee, thisCall, additionalArg) {
	return dispatchLoop(eachLoops, source, iteratee, thisCall, additionalArg);
}

