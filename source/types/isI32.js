/**
 * Checks if the value is an Int32Array.
 *
 * @function isI32
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isI32, assert } from '@universalweb/acid';
 * assert(isI32(new Int32Array()), true);
 * assert([new Int32Array(), null].filter(isI32).length, 1);
 */
export function isI32(source) {
	return source?.constructor === Int32Array;
}
