/**
 * Checks if the value is a Float32Array.
 *
 * @function isF32
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isF32, assert } from '@universalweb/acid';
 * assert(isF32(new Float32Array()), true);
 * assert([new Float32Array(), null].filter(isF32).length, 1);
 */
export function isF32(source) {
	return source?.constructor === Float32Array;
}
