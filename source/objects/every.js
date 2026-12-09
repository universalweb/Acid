import { keys } from './keys.js';
/**
 * Iterates through the given object while the iteratee returns true.
 *
 * @function everyObject
 * @category object
 * @type {Function}
 * @param {Object} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Boolean|undefined} - true when no call returns false (true for an empty object), false at the first false, undefined when source is missing.
 *
 * @example
 * import { everyObject, assert } from '@universalweb/acid';
 * const result =  everyObject({a: true, b: true, c: true}, (item) => {
 *   return item;
 * });
 * assert(result, true);
 *
 * @example
 * import { everyObject, assert } from '@universalweb/acid';
 * function isPositiveItem(item) {
 * 	return item > 0;
 * }
 * assert(everyObject({ a: 1, b: -1 }, isPositiveItem), false);
 * assert(everyObject({}, isPositiveItem), true);
 * assert(everyObject(null, isPositiveItem), undefined);
 *
 * @example
 * import { everyObject, assert } from '@universalweb/acid';
 * function itemMatchesExtra(item, key, source, propertyCount, objectKeys, additionalArg) {
 * 	return item === additionalArg;
 * }
 * assert(everyObject({ a: 1, b: 1 }, itemMatchesExtra, 1), true);
 * assert(everyObject({ a: 1 }, itemMatchesExtra, 2), false);
 */
export function everyObject(source, iteratee, additionalArg) {
	if (!source) {
		return;
	}
	const objectKeys = keys(source);
	const propertyCount = objectKeys.length;
	for (let index = 0; index < propertyCount; index++) {
		const key = objectKeys[index];
		if (iteratee(source[key], key, source, propertyCount, objectKeys, additionalArg) === false) {
			return false;
		}
	}
	return true;
}
