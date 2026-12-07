/**
 * Checks if the value is a WeakMap.
 *
 * @function isWeakMap
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isWeakMap, assert } from '@universalweb/acid';
 * assert(isWeakMap(new WeakMap()), true);
 * assert([new WeakMap(), null].filter(isWeakMap).length, 1);
 */
export function isWeakMap(source) {
	return source?.constructor === WeakMap;
}
