import { camelCase } from './camelCase.js';
import { upperFirst } from './typography.js';
/**
 * Converts a string into Pascal case format: camelCase with the first letter upper-cased.
 *
 * @function pascalCase
 * @category string
 * @type {Function}
 * @param {String} source - String to be converted into Pascal case.
 * @returns {String} - Converted string in Pascal case.
 *
 * @example
 * import { pascalCase, assert } from 'Acid';
 * assert(pascalCase('hello world'), 'HelloWorld');
 * assert(pascalCase('helloWorld'), 'HelloWorld');
 * assert(pascalCase('  hello_world-FOO '), 'HelloWorldFoo');
 * assert(pascalCase(''), '');
 */
export function pascalCase(source) {
	return upperFirst(camelCase(source));
}
