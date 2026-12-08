/**
 * Checks if the value is an Error object, including subclasses such as TypeError.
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
 * assert(isError(new TypeError('x')), true);
 * assert(isError({ message: 'x' }), false);
 */
export function isError(source) {
	return source instanceof Error;
}
