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
 *
 * @example
 * import { isF32, assert } from '@universalweb/acid';
 * class LocalFloat32Array extends Float32Array {}
 * assert(isF32(new LocalFloat32Array()), true);
 * assert(isF32({ constructor: Float32Array }), false);
 */
export function isF32(source) {
	return source instanceof Float32Array;
}
