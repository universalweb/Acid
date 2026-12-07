/**
 * Checks if the value is an Error object.
 *
 * @function isError
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isError, assert } from '@universalweb/acid';
 * assert(isError(new Error()), true);
 * assert([new Error(), null].filter(isError).length, 1);
 */
export function isError(source) {
	return source?.constructor === Error;
}
