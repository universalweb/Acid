import { assignOwnProperty } from '../internal/writeResult.js';
import { hasValue } from '../types/hasValue.js';
import { keys } from './keys.js';
/**
 * Iterates through the calling object and creates an object with the results of the iteratee on every element in the calling object.
 *
 * @function mapObject
 * @category object
 * @type {Function}
 * @param {Object|Function} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
 * @param {Object|Function} [results = {}] - Object that will be used to assign results.
 * @param {*} thisCall - An object to be given each time to the iteratee.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Object|Function|undefined} - An object of the same calling object's type.
 *
 * @example
 * import { mapObject, assert } from 'Acid';
 * assert(mapObject({a: 1, b: undefined, c: 3}, (item) => {
 *   return item;
 * }), {a: 1, b: undefined, c: 3});
 *
 * @example
 * import { mapObject, assert } from 'Acid';
 * function describeCall(item, key, results, source, propertyCount, objectKeys, additionalArg) {
 * 	return [item, key, source[key], propertyCount, objectKeys.join(), additionalArg, this.tag].join();
 * }
 * assert(mapObject({ a: 1 }, describeCall, {}, { tag: 'bound' }, 'extra'), { a: '1,a,1,1,a,extra,bound' });
 * assert(mapObject(null, describeCall), undefined);
 *
 * @example
 * import { mapObject, returnValue, assert } from 'Acid';
 * const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
 * const result = mapObject(source, returnValue);
 * assert(Object.getPrototypeOf(result) === Object.prototype, true);
 * assert(Object.hasOwn(result, '__proto__'), true);
 * assert(result.polluted, undefined);
 */
export function mapObject(source, iteratee, results = {}, thisCall, additionalArg) {
	if (!source) {
		return;
	}
	const objectKeys = keys(source);
	const propertyCount = objectKeys.length;
	if (hasValue(thisCall)) {
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			assignOwnProperty(results, key, iteratee.call(thisCall, source[key], key, results, source, propertyCount, objectKeys, additionalArg));
		}
	} else {
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			assignOwnProperty(results, key, iteratee(source[key], key, results, source, propertyCount, objectKeys, additionalArg));
		}
	}
	return results;
}
