import { isString } from '../types/isString.js';
import { isStringEmpty } from './isStringEmpty.js';
/**
 * True when `source` is a string whose trimmed value is not empty.
 *
 * @function isNonEmptyString
 * @category string
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True for a string that still has characters after trim.
 *
 * @example
 * import { isNonEmptyString, assert } from 'Acid';
 * assert(isNonEmptyString('a'), true);
 * assert(isNonEmptyString(' a '), true);
 * assert(isNonEmptyString(''), false);
 * assert(isNonEmptyString(' '), false);
 * assert(isNonEmptyString(' \n '), false);
 * assert(isNonEmptyString(null), false);
 * assert(isNonEmptyString(1), false);
 * assert(isNonEmptyString(new String('a')), false);
 */
export function isNonEmptyString(source) {
	return isString(source) && !isStringEmpty(source);
}
