import { keys } from './keys.js';
/**
 * Iterates through the calling object and creates an object with all elements that pass the test implemented by the iteratee.
 *
 * @function filterObject
 * @category object
 * @type {Function}
 * @param {Object|Function} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
 * @param {Object|Function} [results = {}] - Object that will be used to assign results.
 * @returns {Object|Function} - An object with properties that passed the test.
 *
 * @example
 * import { filterObject, assert } from '@universalweb/acid';
 * assert(filterObject({a: false, b: true, c: true}, (item) => item), {b: true, c: true});
 *
 * @example
 * import { filterObject, assert } from '@universalweb/acid';
 * function matchesCall(item, key, results, source, propertyCount, objectKeys) {
 * 	return source[key] === item && propertyCount === 1 && objectKeys[0] === key;
 * }
 * assert(filterObject({ a: 1 }, matchesCall), { a: 1 });
 * assert(filterObject(null, matchesCall), {});
 */
export function filterObject(source, iteratee, results = {}) {
	if (!source) {
		return results;
	}
	const objectKeys = keys(source);
	const propertyCount = objectKeys.length;
	for (let index = 0; index < propertyCount; index++) {
		const key = objectKeys[index];
		const item = source[key];
		if (iteratee(item, key, results, source, propertyCount, objectKeys) === true) {
			results[key] = item;
		}
	}
	return results;
}
