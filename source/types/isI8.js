/**
 * Checks if the value is an Int8Array.
 *
 * @function isI8
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isI8, assert } from '@universalweb/acid';
 * assert(isI8(new Int8Array()), true);
 * assert([new Int8Array(), null].filter(isI8).length, 1);
 */
export function isI8(source) {
	return source?.constructor === Int8Array;
}
