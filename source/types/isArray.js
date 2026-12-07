/**
 * Checks if the value is an array. References Array.isArray.
 *
 * @function isArray
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isArray, assert } from '@universalweb/acid';
 * assert(isArray([]), true);
 * assert([[], null].filter(isArray).length, 1);
 * assert(isArray(2), false);
 */
export function isArray(source) {
	return Array.isArray(source);
}
/**
 * Checks if the value is not an array.
 *
 * @function isNotArray
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isNotArray, assert } from '@universalweb/acid';
 * assert(isNotArray([]), false);
 * assert(isNotArray(2), true);
 * assert([[], 2].filter(isNotArray).length, 1);
 */
export function isNotArray(source) {
	return !isArray(source);
}
