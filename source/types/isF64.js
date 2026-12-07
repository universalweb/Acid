/**
 * Checks if the value is a Float64Array.
 *
 * @function isF64
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isF64, assert } from '@universalweb/acid';
 * assert(isF64(new Float64Array()), true);
 * assert([new Float64Array(), null].filter(isF64).length, 1);
 */
export function isF64(source) {
	return source?.constructor === Float64Array;
}
