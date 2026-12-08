import { hasValue } from '../types/hasValue.js';
/**
 * Tests a value against a regex, answering false for null and undefined instead of testing their string forms.
 *
 * @function testPattern
 * @category regex
 * @type {Function}
 * @param {RegExp} pattern - Regex to test with.
 * @param {*} source - Value to be tested.
 * @returns {Boolean} - Returns true when source has a value that matches.
 *
 * @example
 * import { testPattern, assert } from '@universalweb/acid';
 * const pattern = /null|undefined|test/;
 * assert(testPattern(pattern, null), false);
 * assert(testPattern(pattern, undefined), false);
 * assert(testPattern(pattern, 'test'), true);
 * assert(testPattern(pattern, 'miss'), false);
 */
export function testPattern(pattern, source) {
	return hasValue(source) && pattern.test(source);
}
