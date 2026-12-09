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
 * @param {Array = []} results - Array that will be used to assign results. Default value is a new empty array.
 * @param {*} thisCall - An object to be given each time to the iteratee.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Array} - Array values after being put through an iterator.
 *
 * @example
 * import { compactMapAsyncArray, assert } from 'Acid';
 * assert(await compactMapAsyncArray([1, 2, 3, null], async (item) => item), [1, 2, 3]);
 *
 * @example
 * import { compactMapAsyncArray, assert } from 'Acid';
 * assert(await compactMapAsyncArray([1, 2], async (item, index, results, arrayOriginal, arrayLength) => {
 * 	return arrayOriginal[index] + arrayLength;
 * }), [3, 4]);
 *
 * @example
 * import { compactMapAsyncArray, assert } from 'Acid';
 * async function returnExtra(item, index, results, source, arrayLength, additionalArg) {
 * 	return additionalArg + this.tag;
 * }
 * const target = [];
 * const mapped = await compactMapAsyncArray([1], returnExtra, target, { tag: '!' }, 'extra');
 * assert(mapped === target, true);
 * assert(mapped, ['extra!']);
 */
export async function compactMapAsyncArray(source, iteratee = returnValue, results = [], thisCall, additionalArg) {
	if (!source) {
		return results;
	}
	const arrayLength = source.length;
	if (hasValue(thisCall)) {
		for (let index = 0; index < arrayLength; index++) {
			const returned = await iteratee.call(thisCall, source[index], index, results, source, arrayLength, additionalArg);
			if (hasValue(returned)) {
				results.push(returned);
			}
		}
	} else {
		for (let index = 0; index < arrayLength; index++) {
			const returned = await iteratee(source[index], index, results, source, arrayLength, additionalArg);
			if (hasValue(returned)) {
				results.push(returned);
			}
		}
	}
	return results;
}

