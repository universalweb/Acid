/**
 * Asynchronously Iterates through the given array in reverse. Each async function is awaited as to ensure synchronous order.
 *
 * @function eachRightAsync
 * @category array
 * @type {Function}
 * @async
 * @param {Array} source - Array that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, index, calling array, and array length.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Object|undefined} - The originally given array.
 *
 * @example
 * import { eachRightAsync, assert } from '@universalweb/acid';
 * const tempList = [];
 * await eachRightAsync([1, 2, 3], async (item) => {
 *   tempList.push(item);
 * });
 * assert(tempList, [3, 2, 1]);
 *
 * @example
 * import { eachRightAsync, assert } from '@universalweb/acid';
 * const seen = [];
 * async function recordExtra(item, index, source, arrayLength, additionalArg) {
 * 	seen.push(additionalArg);
 * }
 * await eachRightAsync([1], recordExtra, 'extra');
 * assert(seen, ['extra']);
 */
export async function eachRightAsync(source, iteratee, additionalArg) {
	if (!source) {
		return;
	}
	const arrayLength = source.length;
	for (let index = arrayLength - 1; index >= 0; index--) {
		await iteratee(source[index], index, source, arrayLength, additionalArg);
	}
	return source;
}
