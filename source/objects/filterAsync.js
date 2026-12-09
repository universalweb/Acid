import { keys } from './keys.js';
/**
 * Iterates through the calling object and creates an object with all elements that pass the test implemented by the iteratee.
 *
 * @function filterAsyncObject
 * @category object
 * @type {Function}
 * @param {Object|Function} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
 * @param {Object|Function} [results = {}] - Object that will be used to assign results.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Object|Function} - An object with properties that passed the test.
 *
 * @example
 * import { filterAsyncObject, assert } from '@universalweb/acid';
 * assert(await filterAsyncObject({a: false, b: true, c: true}, async (item) => item), {b: true, c: true});
 *
 * @example
 * import { filterAsyncObject, assert } from '@universalweb/acid';
 * async function matchesCall(item, key, results, source, propertyCount, objectKeys) {
 * 	return source[key] === item && propertyCount === 1 && objectKeys[0] === key;
 * }
 * assert(await filterAsyncObject({ a: 1 }, matchesCall), { a: 1 });
 * assert(await filterAsyncObject(null, matchesCall), {});
 *
 * @example
 * import { filterAsyncObject, assert } from '@universalweb/acid';
 * async function itemMatchesExtra(item, key, results, source, propertyCount, objectKeys, additionalArg) {
 * 	return item === additionalArg;
 * }
 * assert(await filterAsyncObject({ a: 1, b: 2 }, itemMatchesExtra, {}, 2), { b: 2 });
 */
export async function filterAsyncObject(source, iteratee, results = {}, additionalArg) {
	if (!source) {
		return results;
	}
	const objectKeys = keys(source);
	const propertyCount = objectKeys.length;
	for (let index = 0; index < propertyCount; index++) {
		const key = objectKeys[index];
		const item = source[key];
		if (await iteratee(item, key, results, source, propertyCount, objectKeys, additionalArg) === true) {
			results[key] = item;
		}
	}
	return results;
}
