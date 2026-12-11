import { assignOwnProperty } from '../internal/writeResult.js';
import { hasValue } from '../types/hasValue.js';
import { returnValue } from '../utilities/returnValue.js';
import { keys } from './keys.js';
/**
 * Iterates through the calling object and creates an object with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
 *
 * @function compactMapObject
 * @category object
 * @type {Function}
 * @param {Object|Function} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
 * @param {Object|Function} [results = {}] - Object that will be used to assign results.
 * @param {*} thisCall - An object to be given each time to the iteratee.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Object|Function} - An object with mapped properties that are not null or undefined.
 *
 * @example
 * import { compactMapObject, assert } from 'Acid';
 * assert(compactMapObject({a: 1, b: undefined, c: 3}, (item) => {
 *   return item;
 * }), {a: 1, c: 3});
 *
 * @example
 * import { compactMapObject, assert } from 'Acid';
 * function describeCall(item, key, results, source, propertyCount, objectKeys) {
 * 	return [item, key, source[key], propertyCount, objectKeys.join()].join();
 * }
 * assert(compactMapObject({ a: 1 }, describeCall), { a: '1,a,1,1,a' });
 * assert(compactMapObject(null, describeCall), {});
 *
 * @example
 * import { compactMapObject, assert } from 'Acid';
 * function returnExtra(item, key, results, source, propertyCount, objectKeys, additionalArg) {
 * 	return additionalArg + this.tag;
 * }
 * const target = {};
 * const mapped = compactMapObject({ a: 1 }, returnExtra, target, { tag: '!' }, 'extra');
 * assert(mapped === target, true);
 * assert(mapped, { a: 'extra!' });
 *
 * @example
 * import { compactMapObject, assert } from 'Acid';
 * const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
 * const result = compactMapObject(source);
 * assert(Object.getPrototypeOf(result) === Object.prototype, true);
 * assert(Object.hasOwn(result, '__proto__'), true);
 * assert(result.polluted, undefined);
 */
export function compactMapObject(source, iteratee = returnValue, results = {}, thisCall, additionalArg) {
	if (!source) {
		return results;
	}
	const objectKeys = keys(source);
	const propertyCount = objectKeys.length;
	if (hasValue(thisCall)) {
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			const result = iteratee.call(thisCall, source[key], key, results, source, propertyCount, objectKeys, additionalArg);
			if (hasValue(result)) {
				assignOwnProperty(results, key, result);
			}
		}
	} else {
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			const result = iteratee(source[key], key, results, source, propertyCount, objectKeys, additionalArg);
			if (hasValue(result)) {
				assignOwnProperty(results, key, result);
			}
		}
	}
	return results;
}
