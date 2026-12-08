/**
 * Chunks an array according to a user defined number.
 *
 * @function chunk
 * @category array
 * @type {Function}
 * @param {Array} array - Array to be chunked.
 * @param {Number} size - Number which determines the size of each chunk.
 * @returns {Array} - A chunked version of the source array.
 *
 * @example
 * import { chunk, assert } from '@universalweb/acid';
 * assert(chunk([1,2,3], 1), [[1],[2],[3]]);
 */
export function chunk(array, size = 1) {
	const chunked = [];
	let chunkIndex = 0;
	const arrayLength = array.length;
	for (let index = 0; index < arrayLength; index++) {
		if (!(index in array)) {
			continue;
		}
		if (!(index % size)) {
			chunked.push([]);
			if (index) {
				chunkIndex++;
			}
		}
		chunked[chunkIndex].push(array[index]);
	}
	return chunked;
}
