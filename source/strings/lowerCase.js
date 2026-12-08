import { spaceWords } from '../internal/spaceWords.js';
/**
 * Converts a string into single space sepperated words in lowerCase.
 *
 * @function lowerCase
 * @category string
 * @type {Function}
 * @param {String} source - String to be converted into upper case.
 * @returns {String} - Converted string in upper case.
 *
 * @example
 * import { lowerCase, assert } from '@universalweb/acid';
 * assert(lowerCase('lower-CASE'), 'lower case');
 *
 * @example
 * import { lowerCase, assert } from '@universalweb/acid';
 * assert(lowerCase('Hello World_fooBar-baz'), 'hello world foo bar baz');
 */
export function lowerCase(source) {
	return spaceWords(source).toLowerCase();
}
