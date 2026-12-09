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
 *
 * @example
 * import { isRegex, assert } from '@universalweb/acid';
 * class LocalRegExp extends RegExp {}
 * assert(isRegex(new LocalRegExp()), true);
 * assert(isRegex({ constructor: RegExp }), false);
 */
export function isRegex(source) {
	return source instanceof RegExp;
}
