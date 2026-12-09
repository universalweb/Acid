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
 *
 * @example
 * import { isF64, assert } from '@universalweb/acid';
 * class LocalFloat64Array extends Float64Array {}
 * assert(isF64(new LocalFloat64Array()), true);
 * assert(isF64({ constructor: Float64Array }), false);
 */
export function isF64(source) {
	return source instanceof Float64Array;
}
