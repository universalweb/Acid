/**
 * Asynchronously iterates through the calling array and creates an array with the results of the iteratee (invoked and awaited one at a time) on every element in the calling array. If you want things happenign in parallel, use mapAllAsyncArray.
 *
 * @function mapAsyncArray
 * @category array
 * @type {Function}
 * @async
 * @param {Array} source - Array that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Array} - An array of the same calling array's type.
 *
 * @example
 * import { mapAsyncArray, assert } from '@universalweb/acid';
 * assert(await mapAsyncArray([1, 2, 3], async (item) => {
 *   return item * 2;
 * }), [2, 4, 6]);
 *
 * @example
 * import { mapAsyncArray, assert } from '@universalweb/acid';
 * assert(await mapAsyncArray([1, 2], async (item, index, results, arrayOriginal, arrayLength) => {
 * 	return arrayOriginal[index] + arrayLength;
 * }), [3, 4]);
 *
 * @example
 * import { mapAsyncArray, assert } from '@universalweb/acid';
 * async function returnExtra(item, index, results, source, arrayLength, additionalArg) {
 * 	return additionalArg;
 * }
 * assert(await mapAsyncArray([1], returnExtra, 'extra'), ['extra']);
 */
export async function mapAsyncArray(source, iteratee, additionalArg) {
	const results = [];
	if (!source) {
		return results;
	}
	const arrayLength = source.length;
	for (let index = 0; index < arrayLength; index++) {
		results[index] = await iteratee(source[index], index, results, source, arrayLength, additionalArg);
	}
	return results;
}

