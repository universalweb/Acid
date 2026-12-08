import { testPattern } from '../regexps/testPattern.js';
const htmlRegex = /\.html$/;
/**
 * Checks if the string has a .html extension.
 *
 * @function isFileHTML
 * @category file
 * @param {String} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isFileHTML, assert } from '@universalweb/acid';
 * assert(isFileHTML('test.html'), true);
 */
export function isFileHTML(source) {
	return testPattern(htmlRegex, source);
}
