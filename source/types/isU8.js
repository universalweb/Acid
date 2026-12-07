/**
 * Checks if the value is a Uint8Array.
 *
 * @function isU8
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isU8, assert } from '@universalweb/acid';
 * assert(isU8(new Uint8Array()), true);
 * assert([new Uint8Array(), null].filter(isU8).length, 1);
 */
export function isU8(source) {
	return source?.constructor === Uint8Array;
}
