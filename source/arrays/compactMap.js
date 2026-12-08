import { hasValue } from '../types/hasValue.js';
import { returnValue } from '../utilities/returnValue.js';
/**
 * Iterates through the calling array and creates an array with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling array.
 *
 * @function compactMapArray
 * @category array
 * @type {Function}
 * @param {Array} source - Array that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
 * @param {Array = []} results - Array that will be used to assign results. Default value is a new empty array.
 * @param {*} thisCall - An object to be given each time to the iteratee.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Array} - An array with mapped properties that are not null or undefined.
 *
 * @example
 * import { compactMapArray, assert } from '@universalweb/acid';
 * assert(compactMapArray([null, 2, 3], (item) => {
 *   return item;
 * }), [2, 3]);
 *
 * @example
 * import { compactMapArray, assert } from '@universalweb/acid';
 * assert(compactMapArray([1], (item, index, results, arrayOriginal, arrayLength, additionalArg) => {
 * 	return additionalArg;
 * }, [], undefined, 'extra'), ['extra']);
 *
 * @example
 * import { compactMapArray, assert } from '@universalweb/acid';
 * function addBase(item) {
 * 	return item + this.base;
 * }
 * assert(compactMapArray([1, 2], addBase, [], { base: 10 }), [11, 12]);
 * assert(compactMapArray(null, addBase), []);
 */
export function compactMapArray(source, iteratee = returnValue, results = [], thisCall, additionalArg) {
	if (!source) {
		return results;
	}
	const arrayLength = source.length;
	if (hasValue(thisCall)) {
		for (let index = 0; index < arrayLength; index++) {
			const returned = iteratee.call(thisCall, source[index], index, results, source, arrayLength, additionalArg);
			if (hasValue(returned)) {
				results.push(returned);
			}
		}
	} else {
		for (let index = 0; index < arrayLength; index++) {
			const returned = iteratee(source[index], index, results, source, arrayLength, additionalArg);
			if (hasValue(returned)) {
				results.push(returned);
			}
		}
	}
	return results;
}
