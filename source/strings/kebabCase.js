import { lowerCase } from './lowerCase.js';
const spacePattern = /[ ]+/g;
/**
 * Converts a string into single space separated words in Kebab case.
 *
 * @function kebabCase
 * @category string
 * @type {Function}
 * @param {String} source - String to be converted into Kebab case.
 * @returns {String} - Converted string in Kebab case.
 *
 * @example
 * import { kebabCase, assert } from '@universalweb/acid';
 * assert(kebabCase('kebab case'), 'kebab-case');
 *
 * @example
 * import { kebabCase, assert } from '@universalweb/acid';
 * assert(kebabCase('Hello World_fooBar-baz'), 'hello-world-foo-bar-baz');
 * assert(kebabCase('XMLHttp request'), 'xmlhttp-request');
 */
export function kebabCase(source) {
	return lowerCase(source).replaceAll(spacePattern, '-');
}
