import { hasValue } from '../types/hasValue.js';
import { returnValue } from '../utilities/returnValue.js';
/**
 * Asynchronously iterates through the calling array and creates an array with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling array.
 *
 * @function compactMapAsyncArray
 * @type {Function}
 * @category array
 * @async
 * @param {Array} source - Array to be compacted.
 * @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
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
 *
 * @example
 * import { compactMapAsyncArray, assert } from '@universalweb/acid';
 * async function returnExtra(item, index, results, source, arrayLength, additionalArg) {
 * 	return additionalArg;
 * }
 * assert(await compactMapAsyncArray([1], returnExtra, 'extra'), ['extra']);
 */
export async function compactMapAsyncArray(source, iteratee = returnValue, additionalArg) {
	const results = [];
	if (!source) {
		return results;
	}
	const arrayLength = source.length;
	for (let index = 0; index < arrayLength; index++) {
		const result = await iteratee(source[index], index, results, source, arrayLength, additionalArg);
		if (hasValue(result)) {
			results.push(result);
		}
	}
	return results;
}

