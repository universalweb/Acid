/**
 * Checks if the value is a RegExp.
 *
 * @function isRegex
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isRegex, assert } from '@universalweb/acid';
 * assert(isRegex(/test/), true);
 * assert([/test/, null].filter(isRegex).length, 1);
 */
export function isRegex(source) {
	return source?.constructor === RegExp;
}
