export const escapeRegexRegex = /[\\^$.*+?()[\]{}|/]/g;
/**
 * Returns a regex-safe version of a string with special characters escaped.
 * Only regex syntax characters and `/` are escaped, so the result is also valid under the `u` flag.
 *
 * @function escapeRegex
 * @category regex
 * @type {Function}
 * @param {String} source - String to make regex-safe.
 * @returns {String} - Regex-safe version of the string.
 *
 * @example
 * import { escapeRegex, assert } from 'Acid';
 * assert(escapeRegex('.+'), '\\.\\+');
 *
 * @example
 * import { escapeRegex, assert } from 'Acid';
 * assert(new RegExp(escapeRegex('a, b#c-d (x)'), 'u').test('a, b#c-d (x)'), true);
 */
export function escapeRegex(source) {
	return source.replaceAll(escapeRegexRegex, '\\$&');
}
