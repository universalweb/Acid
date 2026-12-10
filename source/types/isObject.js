import { isNull } from './isNull.js';
/**
 * True for any non-null object, including arrays, dates, and maps.
 * A function is not an object.
 *
 * @function isObject
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` is a non-null object.
 *
 * @example
 * import { isObject, assert } from 'Acid';
 * assert(isObject(null), false);
 * assert(isObject(undefined), false);
 * assert(isObject([]), true);
 * assert(isObject({}), true);
 * assert(isObject(new Date(0)), true);
 * assert(isObject(new Map()), true);
 * assert(isObject(function objectFn() {}), false);
 * assert(isObject('a'), false);
 */
export function isObject(source) {
	return isNull(source) === false && typeof source === 'object';
}
