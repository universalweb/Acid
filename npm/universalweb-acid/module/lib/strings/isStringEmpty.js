import { isString } from '../types/isString.js';
/**
 * True when `source` is a string whose trimmed value is empty.
 *
 * @function isStringEmpty
 * @category string
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True for '' or a whitespace-only string.
 *
 * @example
 * import { isStringEmpty, assert } from 'Acid';
 * assert(isStringEmpty(''), true);
 * assert(isStringEmpty(' '), true);
 * assert(isStringEmpty(' \n '), true);
 * assert(isStringEmpty('a'), false);
 * assert(isStringEmpty(null), false);
 * assert(isStringEmpty(1), false);
 */
export function isStringEmpty(source) {
	return isString(source) && source.trim() === '';
}
