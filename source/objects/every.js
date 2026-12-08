import { keys } from './keys.js';
/**
 * Iterates through the given object while the iteratee returns true.
 *
 * @function everyObject
 * @category object
 * @type {Function}
 * @param {Object} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
 * @returns {Boolean|undefined} - Returns true if all values returned are true or false if one value returns false.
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
 * assert(everyObject({}, isPositiveItem), undefined);
 * assert(everyObject(null, isPositiveItem), undefined);
 */
export function everyObject(source, iteratee) {
	if (!source) {
		return;
	}
	const objectKeys = keys(source);
	const propertyCount = objectKeys.length;
	if (!propertyCount) {
		return;
	}
	for (let index = 0; index < propertyCount; index++) {
		const key = objectKeys[index];
		if (iteratee(source[key], key, source, propertyCount, objectKeys) === false) {
			return false;
		}
	}
	return true;
}
