import { noValue } from '../types/noValue.js';
/**
 * Chunks an array according to a user defined number.
 * Holes are skipped, so each chunk holds size kept items. A size below 1 counts as 1 and a fractional size is truncated.
 *
 * @function chunk
 * @category array
 * @type {Function}
 * @param {Array} array - Array to be chunked.
 * @param {Number} size - Number which determines the size of each chunk.
 * @returns {Array} - A chunked version of the source array.
 *
 * @example
 * import { chunk, assert } from 'Acid';
 * assert(chunk([1,2,3], 1), [[1],[2],[3]]);
 *
 * @example
 * import { chunk, assert } from 'Acid';
 * assert(chunk([, 1, 2], 2), [[1, 2]]);
 * assert(chunk([1, , 2, 3], 2), [[1, 2], [3]]);
 * assert(chunk([1, 2, 3], 0), [[1], [2], [3]]);
 * assert(chunk([1, 2, 3], 2.5), [[1, 2], [3]]);
 * assert(chunk(null), []);
 */
export function chunk(array, size = 1) {
	const chunked = [];
	if (noValue(array)) {
		return chunked;
	}
	const wholeSize = Math.trunc(size);
	// NaN fails the comparison too, so a non-numeric size falls back to 1.
	const chunkSize = wholeSize >= 1 ? wholeSize : 1;
	const arrayLength = array.length;
	let keptCount = 0;
	let currentChunk;
	for (let index = 0; index < arrayLength; index++) {
		if (!(index in array)) {
			continue;
		}
		if (keptCount % chunkSize === 0) {
			currentChunk = [];
			chunked.push(currentChunk);
		}
		currentChunk.push(array[index]);
		keptCount++;
	}
	return chunked;
}
