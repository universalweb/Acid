import { isSafeInt } from '../types/isSafeInt.js';
/**
 * Checks if `value` is a valid array-like length.
 * `0` is valid. The value must be an integer from `0` through `Number.MAX_SAFE_INTEGER`.
 *
 * @function isLength
 * @category utility
 * @param {*} value - Value to test as a length.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isLength, assert } from 'Acid';
 * assert(isLength(0), true);
 * assert(isLength(3), true);
 * assert(isLength(-1), false);
 * assert(isLength(1.5), false);
 * assert(isLength('3'), false);
 * assert(isLength([]), false);
 * assert(isLength(null), false);
 */
export function isLength(value) {
	return isSafeInt(value) && value >= 0;
}
