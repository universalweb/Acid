import { keys } from './keys.js';
/**
 * Iterates through the given object while the iteratee returns true. An empty object returns true.
 *
 * @function everyAsyncObject
 * @category object
 * @type {Function}
 * @param {Object} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Boolean|undefined} - Returns true if all values returned are true or false if one value returns false.
 *
 * @example
 * import { everyAsyncObject, assert } from '@universalweb/acid';
 * const result =  await everyAsyncObject({a: true, b: true, c: true}, (item) => {
 *   return item;
 * });
 * assert(result, true);
 *
 * @example
 * import { everyAsyncObject, assert } from '@universalweb/acid';
 * async function isPositiveItem(item) {
 * 	return item > 0;
 * }
 * assert(await everyAsyncObject({ a: 1, b: -1 }, isPositiveItem), false);
 * assert(await everyAsyncObject({}, isPositiveItem), true);
 * assert(await everyAsyncObject(null, isPositiveItem), undefined);
 *
 * @example
 * import { everyAsyncObject, assert } from '@universalweb/acid';
 * async function itemMatchesExtra(item, key, source, propertyCount, objectKeys, additionalArg) {
 * 	return item === additionalArg;
 * }
 * assert(await everyAsyncObject({ a: 1, b: 1 }, itemMatchesExtra, 1), true);
 * assert(await everyAsyncObject({ a: 1 }, itemMatchesExtra, 2), false);
 */
export async function everyAsyncObject(source, iteratee, additionalArg) {
	if (!source) {
		return;
	}
	const objectKeys = keys(source);
	const propertyCount = objectKeys.length;
	for (let index = 0; index < propertyCount; index++) {
		const key = objectKeys[index];
		if (await iteratee(source[key], key, source, propertyCount, objectKeys, additionalArg) === false) {
			return false;
		}
	}
	return true;
}
