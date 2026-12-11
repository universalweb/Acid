/**
 * Inserts text into a string at a given position.
 *
 * @function insertInRange
 * @category string
 * @type {Function}
 * @param {String} string - String to insert the text into.
 * @param {Number} index - Point of insertion.
 * @param {String} text - The string to be inserted.
 * @returns {String} - The string with the text inserted at the given point.
 *
 * @example
 * import { insertInRange, assert } from 'Acid';
 * assert(insertInRange('A from Lucy.', 1, ' tab'), 'A tab from Lucy.');
 */
export function insertInRange(string, index, text) {
	return string.slice(0, index) + text + string.slice(index);
}
/**
 * Plucks a letter using the index starting from the right.
 *
 * @function rightString
 * @category string
 * @type {Function}
 * @param {String} string - String to extract the letter from.
 * @param {Number} [index=1] - The starting position.
 * @returns {String} - A letter at the given index.
 *
 * @example
 * import { rightString, assert } from 'Acid';
 * assert(rightString('rightString'), 'g');
 * assert(rightString('rightString', 2), 'n');
 */
export function rightString(string, index = 1) {
	return string.at(-index);
}
/**
 * Splits up a string into chunks.
 *
 * @function chunkString
 * @category string
 * @type {Function}
 * @param {String} string - String to chunked.
 * @param {Number} [size] - The max string length per chunk, in UTF-16 code units. Truncated; below 1, NaN or missing counts as 1.
 * @returns {Array} - An array with strings that are <= size parameter. An empty string returns [].
 *
 * @example
 * import { chunkString, assert } from 'Acid';
 * assert(chunkString('chunk', 2), ['ch', 'un', 'k']);
 *
 * @example
 * import { chunkString, assert } from 'Acid';
 * assert(chunkString('', 2), []);
 * assert(chunkString('abc'), ['a', 'b', 'c']);
 * assert(chunkString('abc', 0), ['a', 'b', 'c']);
 * assert(chunkString('a\nbc', 2), ['a\n', 'bc']);
 */
export function chunkString(string, size) {
	const wholeSize = Math.trunc(size);
	// NaN fails the comparison too, so a missing or non-numeric size falls back to 1.
	const chunkSize = wholeSize >= 1 ? wholeSize : 1;
	const stringLength = string.length;
	const chunks = [];
	for (let index = 0; index < stringLength; index += chunkSize) {
		chunks.push(string.slice(index, index + chunkSize));
	}
	return chunks;
}
/**
 * Truncates everything before the index starting from the right.
 *
 * @function initialString
 * @category string
 * @type {Function}
 * @param {String} string - String to extract the initial letters from.
 * @param {Number} [index=1] - Starting point from the right.
 * @returns {String} - A string with the characters before the index starting from the right.
 *
 * @example
 * import { initialString, assert } from 'Acid';
 * assert(initialString('initialString', 2), 'initialStri');
 *
 * @example
 * import { initialString, assert } from 'Acid';
 * assert(initialString('abc', 0), 'abc');
 * assert(initialString('abc', 5), '');
 */
export function initialString(string, index = 1) {
	return string.slice(0, Math.max(string.length - index, 0));
}
/**
 * Truncates everything after a index.
 *
 * @function restString
 * @category string
 * @type {Function}
 * @param {String} string - String to extract the rest of the letters from.
 * @param {Number} [index=1] - Starting point.
 * @returns {String} - A string without the characters up-to to the index.
 *
 * @example
 * import { restString, assert } from 'Acid';
 * assert(restString('restString', 2), 'stString');
 */
export function restString(string, index = 1) {
	return string.substring(index);
}
