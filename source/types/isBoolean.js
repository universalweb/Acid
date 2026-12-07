/**
 * Checks if the value is a Boolean.
 *
 * @function isBoolean
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isBoolean, assert } from '@universalweb/acid';
 * assert(isBoolean(true), true);
 * assert([true, null].filter(isBoolean).length, 1);
 */
export function isBoolean(source) {
	return source?.constructor === Boolean;
}
