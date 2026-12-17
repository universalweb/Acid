import { isSafeInt } from '../types/isSafeInt.js';
/**
 * Checks if `source.length` is a valid array-like length.
 * `0` is valid. A length must be an integer from `0` through `Number.MAX_SAFE_INTEGER`.
 * Null, undefined, a symbol, and a bigint are false.
 *
 * @function isLength
 * @category utility
 * @param {*} source - Value whose length is checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isLength, assert } from 'Acid';
 * assert(isLength([]), true);
 * assert(isLength(''), true);
 * assert(isLength([1]), true);
 * assert(isLength(null), false);
 * assert(isLength({ length: -1 }), false);
 * assert(isLength({ length: 1.5 }), false);
 */
export function isLength(source) {
	const sourceLength = source?.length;
	return isSafeInt(sourceLength) && sourceLength >= 0;
}
