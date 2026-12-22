import { isArray } from '../types/isArray.js';
/**
 * True for an empty array. A typed array, a plain object, and null are false.
 *
 * @function isArrayEmpty
 * @category array
 * @param {*} source - Value to check.
 * @returns {Boolean} - True when `source` is an array of length 0.
 *
 * @example
 * import { isArrayEmpty, assert } from 'Acid';
 * assert(isArrayEmpty([]), true);
 * assert(isArrayEmpty(null), false);
 * assert(isArrayEmpty({}), false);
 * assert(isArrayEmpty(new Uint8Array()), false);
 */
export function isArrayEmpty(source) {
	return isArray(source) && source.length === 0;
}
