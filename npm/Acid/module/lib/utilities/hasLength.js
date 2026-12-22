import { isNumber } from '../types/isNumber.js';
/**
 * Checks if the value has length greater than 0.
 * Null, undefined, a symbol, and a bigint are false.
 *
 * @function hasLength
 * @category utility
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { hasLength, assert } from 'Acid';
 * assert(hasLength([1]), true);
 * assert(hasLength(null), false);
 * assert(hasLength('a'), true);
 * assert(hasLength(''), false);
 * assert(hasLength(1n), false);
 */
export function hasLength(source) {
	const sourceLength = source?.length;
	return isNumber(sourceLength) && sourceLength > 0;
}
