import { spaceWords } from '../internal/spaceWords.js';
/**
 * Converts a string into Camel case format. Words split the same way as lowerCase and kebabCase, camel humps included.
 *
 * @function camelCase
 * @category string
 * @type {Function}
 * @param {String} source - String to be converted into Camel case.
 * @returns {String} - Converted string in Camel case.
 *
 * @example
 * import { camelCase, assert } from 'Acid';
 * assert(camelCase('camel case'), 'camelCase');
 *
 * @example
 * import { camelCase, assert } from 'Acid';
 * assert(camelCase('  hello_world-FOO '), 'helloWorldFoo');
 * assert(camelCase(''), '');
 * assert(camelCase('-lead'), 'lead');
 *
 * @example
 * import { camelCase, assert } from 'Acid';
 * assert(camelCase('helloWorld'), 'helloWorld');
 * assert(camelCase('HelloWorld'), 'helloWorld');
 * assert(camelCase('XMLHttp request'), 'xmlhttpRequest');
 */
export function camelCase(source) {
	const words = spaceWords(source).split(' ');
	const wordCount = words.length;
	let result = words[0].toLowerCase();
	for (let wordIndex = 1; wordIndex < wordCount; wordIndex++) {
		const word = words[wordIndex];
		result += word[0].toUpperCase() + word.slice(1).toLowerCase();
	}
	return result;
}
