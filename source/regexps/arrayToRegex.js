import { mapArray } from '../arrays/map.js';
import { escapeRegex } from './escapeRegex.js';
/**
 * Convert array of strings to regex.
 *
 * @function arrayToRegex
 * @category regex
 * @type {Function}
 * @param {Object} source - Array of strings.
 * @param {Boolean} [makeSafe] - Escape each entry before joining.
 * @returns {Object} - Returns a regex safe version of the string.
 *
 * @example
 * import { arrayToRegex, assert } from '@universalweb/acid';
 * assert(String(arrayToRegex(['a','b'])), String(/a|b/));
 */
export function arrayToRegex(source, makeSafe) {
	if (makeSafe) {
		return arrayToRegex(mapArray(source, escapeRegex));
	}
	return RegExp(source.join('|'));
}
