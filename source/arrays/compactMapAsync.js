import { hasValue } from '../types/hasValue.js';
import { returnValue } from '../utilities/returnValue.js';
import { eachAsyncArray } from './eachAsync.js';
/**
 * Asynchronously iterates through the calling array and creates an array with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling array.
 *
 * @function compactMapAsyncArray
 * @type {Function}
 * @category array
 * @async
 * @param {Array} source - Array to be compacted.
 * @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
 * @returns {Array} - Array values after being put through an iterator.
 *
 * @example
 * import { compactMapAsyncArray, assert } from '@universalweb/acid';
 * assert(await compactMapAsyncArray([1, 2, 3, null], async (item) => item), [1, 2, 3]);
 *
 * @example
 * import { compactMapAsyncArray, assert } from '@universalweb/acid';
 * assert(await compactMapAsyncArray([1, 2], async (item, index, results, arrayOriginal, arrayLength) => {
 * 	return arrayOriginal[index] + arrayLength;
 * }), [3, 4]);
 */
export async function compactMapAsyncArray(source, iteratee = returnValue) {
	const results = [];
	await eachAsyncArray(source, async (item, index, arrayOriginal, arrayLength) => {
		const result = await iteratee(item, index, results, arrayOriginal, arrayLength);
		if (hasValue(result)) {
			results.push(result);
		}
	});
	return results;
}

