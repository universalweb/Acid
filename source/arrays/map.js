import { hasValue } from '../types/hasValue.js';
/**
 * Iterates through the calling array and creates an object with the results of the iteratee on every element in the calling array.
 *
 * @function mapArray
 * @category array
 * @type {Function}
 * @param {Array} source - Array that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
 * @param {Array} results - Array that will be used to assign results.
 * @param {*} thisCall - An object to be given each time to the iteratee.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Array} - An array of the same calling array's type.
 *
 * @example
 * import { mapArray, assert } from '@universalweb/acid';
 * assert(mapArray([1, 2, 3], (item) => {
 *   return item * 2;
 * }), [2, 4, 6]);
 *
 * @example
 * import { mapArray, assert } from '@universalweb/acid';
 * function describeCall(item, index, results, source, arrayLength, additionalArg) {
 * 	return [item, index, source.length, arrayLength, additionalArg, this.tag].join();
 * }
 * assert(mapArray([5], describeCall, [], { tag: 'bound' }, 'extra'), ['5,0,1,1,extra,bound']);
 * assert(mapArray(null, describeCall), []);
 */
export function mapArray(source, iteratee, results = [], thisCall, additionalArg) {
	if (!source) {
		return results;
	}
	const arrayLength = source.length;
	if (hasValue(thisCall)) {
		for (let index = 0; index < arrayLength; index++) {
			results[index] = iteratee.call(thisCall, source[index], index, results, source, arrayLength, additionalArg);
		}
	} else {
		for (let index = 0; index < arrayLength; index++) {
			results[index] = iteratee(source[index], index, results, source, arrayLength, additionalArg);
		}
	}
	return results;
}
