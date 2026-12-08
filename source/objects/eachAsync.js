import { hasValue } from '../types/hasValue.js';
import { keys } from './keys.js';
/**
 * Asynchronously iterates through the given object.
 *
 * @function eachAsyncObject
 * @category object
 * @type {Function}
 * @param {Object|Function} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, calling object, key count, array of keys, and additionalArg.
 * @param {*} thisCall - Iteratee called with thisCall as this.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Object|Function|undefined} - Returns source.
 *
 * @example
 * import { eachAsyncObject, assert } from '@universalweb/acid';
 * const collected = {};
 * await eachAsyncObject({a: 1, b: 2, c: 3}, async (item, key) => {
 *   collected[key] = item;
 * });
 * assert(collected, {a: 1, b: 2, c: 3});
 *
 * @example
 * import { eachAsyncObject, assert } from '@universalweb/acid';
 * const calls = [];
 * async function recordCall(item, key, source, propertyCount, objectKeys, additionalArg) {
 * 	calls.push([item, key, source[key], propertyCount, objectKeys.join(), additionalArg].join());
 * }
 * await eachAsyncObject({ a: 1 }, recordCall, undefined, 'extra');
 * assert(calls, ['1,a,1,1,a,extra']);
 * assert(await eachAsyncObject(null, recordCall), undefined);
 */
export async function eachAsyncObject(source, iteratee, thisCall, additionalArg) {
	if (!source) {
		return;
	}
	const objectKeys = keys(source);
	const propertyCount = objectKeys.length;
	if (hasValue(thisCall)) {
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			await iteratee.call(thisCall, source[key], key, source, propertyCount, objectKeys, additionalArg);
		}
	} else {
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			await iteratee(source[key], key, source, propertyCount, objectKeys, additionalArg);
		}
	}
	return source;
}

