const normalizeCase = /[ _-]+/g;
/**
 * Converts a string into Camel case format.
 *
 * @function camelCase
 * @category string
 * @type {Function}
 * @param {String} source - String to be converted into Camel case.
 * @returns {String} - Converted string in Camel case.
 *
 * @example
 * import { camelCase, assert } from '@universalweb/acid';
 * assert(camelCase('camel case'), 'camelCase');
 *
 * @example
 * import { camelCase, assert } from '@universalweb/acid';
 * assert(camelCase('  hello_world-FOO '), 'helloWorldFoo');
 * assert(camelCase(''), '');
 * assert(camelCase('-lead'), 'lead');
 */
export function camelCase(source) {
	const words = source.replaceAll(normalizeCase, ' ').trim()
		.split(' ');
	const wordCount = words.length;
	let result = words[0].toLowerCase();
	for (let wordIndex = 1; wordIndex < wordCount; wordIndex++) {
		const word = words[wordIndex];
		result += word[0].toUpperCase() + word.slice(1).toLowerCase();
	}
	return result;
}
