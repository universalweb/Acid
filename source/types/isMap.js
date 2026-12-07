/**
 * Checks if the value is a Map.
 *
 * @function isMap
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isMap, assert } from '@universalweb/acid';
 * assert(isMap(new Map()), true);
 * assert([new Map(), null].filter(isMap).length, 1);
 */
export function isMap(source) {
	return source?.constructor === Map;
}
