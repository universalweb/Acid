import { lowerCase } from './lowerCase.js';
const spacePattern = /[ ]+/g;
/**
 * Converts a string into single space separated words in snake case.
 *
 * @function snakeCase
 * @category string
 * @type {Function}
 * @param {String} source - String to be converted into snake case.
 * @returns {String} - Converted string in Snake case.
 *
 * @example
 * import { snakeCase, assert } from '@universalweb/acid';
 * assert(snakeCase('snake case'), 'snake_case');
 *
 * @example
 * import { snakeCase, assert } from '@universalweb/acid';
 * assert(snakeCase('Hello World_fooBar-baz'), 'hello_world_foo_bar_baz');
 */
export function snakeCase(source) {
	return lowerCase(source).replaceAll(spacePattern, '_');
}
