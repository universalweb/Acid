import { assignOwnProperty } from '../internal/writeResult.js';
import { hasValue } from '../types/hasValue.js';
import { keys } from './keys.js';
/**
 * Asynchronously iterates through the calling object and creates an object with the results of the iteratee on every element in the calling object.
 *
 * @function mapAsyncObject
 * @category object
 * @type {Function}
 * @param {Object|Function} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, array of keys, and additionalArg.
 * @param {Object|Function} [results = {}] - Object that will be used to assign results.
 * @param {*} thisCall - An object to be given each time to the iteratee.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Object|Function|undefined} - An object of the same calling object's type.
 *
 * @example
 * import { mapAsyncObject, assert } from 'Acid';
 * assert(await mapAsyncObject({a: 1, b: undefined, c: 3}, (item) => {
 *   return item;
 * }), {a: 1, b: undefined, c: 3});
 *
 * @example
 * import { mapAsyncObject, assert } from 'Acid';
 * async function copyItem(item) {
 * 	return item;
 * }
 * const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
 * const result = await mapAsyncObject(source, copyItem);
 * assert(Object.getPrototypeOf(result) === Object.prototype, true);
 * assert(Object.hasOwn(result, '__proto__'), true);
 * assert(result.polluted, undefined);
 *
 * @example
 * import { map, assert } from 'Acid';
 * async function addBase(item, key, results, source, count, keyList, offset) {
 * 	return item + this.base + offset;
 * }
 * assert(await map({a: 1}, addBase, {}, {base: 10}, 5), {a: 16});
 */
export async function mapAsyncObject(source, iteratee, results = {}, thisCall, additionalArg) {
	if (!source) {
		return;
	}
	const objectKeys = keys(source);
	const propertyCount = objectKeys.length;
	if (hasValue(thisCall)) {
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			assignOwnProperty(results, key, await iteratee.call(thisCall, source[key], key, results, source, propertyCount, objectKeys, additionalArg));
		}
	} else {
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			assignOwnProperty(results, key, await iteratee(source[key], key, results, source, propertyCount, objectKeys, additionalArg));
		}
	}
	return results;
}

