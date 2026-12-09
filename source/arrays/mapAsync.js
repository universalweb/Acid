import { hasValue } from '../types/hasValue.js';
/**
 * Asynchronously iterates through the calling array and creates an array with the results of the iteratee (invoked and awaited one at a time) on every element in the calling array. If you want things happenign in parallel, use mapAllAsyncArray.
 *
 * @function mapAsyncArray
 * @category array
 * @type {Function}
 * @async
 * @param {Array} source - Array that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
 * @param {Array} results - Array that will be used to assign results.
 * @param {*} thisCall - An object to be given each time to the iteratee.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Array} - An array of the same calling array's type.
 *
 * @example
 * import { mapAsyncArray, assert } from 'Acid';
 * assert(await mapAsyncArray([1, 2, 3], async (item) => {
 *   return item * 2;
 * }), [2, 4, 6]);
 *
 * @example
 * import { mapAsyncArray, assert } from 'Acid';
 * assert(await mapAsyncArray([1, 2], async (item, index, results, arrayOriginal, arrayLength) => {
 * 	return arrayOriginal[index] + arrayLength;
 * }), [3, 4]);
 *
 * @example
 * import { mapAsyncArray, assert } from 'Acid';
 * async function describeCall(item, index, results, source, arrayLength, additionalArg) {
 * 	return [item, index, source.length, arrayLength, additionalArg, this.tag].join();
 * }
 * const target = [];
 * assert(await mapAsyncArray([5], describeCall, target, { tag: 'bound' }, 'extra') === target, true);
 * assert(target, ['5,0,1,1,extra,bound']);
 * assert(await mapAsyncArray(null, describeCall), []);
 */
export async function mapAsyncArray(source, iteratee, results = [], thisCall, additionalArg) {
	if (!source) {
		return results;
	}
	const arrayLength = source.length;
	if (hasValue(thisCall)) {
		for (let index = 0; index < arrayLength; index++) {
			results[index] = await iteratee.call(thisCall, source[index], index, results, source, arrayLength, additionalArg);
		}
	} else {
		for (let index = 0; index < arrayLength; index++) {
			results[index] = await iteratee(source[index], index, results, source, arrayLength, additionalArg);
		}
	}
	return results;
}

