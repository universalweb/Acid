import { escapeRegex } from '../regexps/escapeRegex.js';
/**
 * Replaces all occurrences of strings in an array with a value.
 *
 * @function replaceList
 * @category string
 * @type {Function}
 * @param {String} string - String to be replaced.
 * @param {Array} words - Strings to replace.
 * @param {String} value - The match replacement.
 * @returns {String} - The string with the replacement.
 *
 * @example
 * import { replaceList, assert } from '@universalweb/acid';
 * assert(replaceList('user name was user.', ['user'], 'this'), 'this name was this.');
 *
 * @example
 * import { replaceList, assert } from '@universalweb/acid';
 * assert(replaceList('catx xdog', ['cat', 'dog'], 'X'), 'catx xdog');
 * assert(replaceList('axb a.b', ['a.b'], 'X'), 'axb X');
 */
export function replaceList(string, words, value) {
	const alternation = words.map(escapeRegex).join('|');
	return string.replace(new RegExp(`\\b(?:${alternation})\\b`, 'gi'), value);
}
