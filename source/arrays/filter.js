/**
 * Iterates through the calling array and creates an array with all elements that pass the test implemented by the iteratee.
 *
 * @function filterArray
 * @category array
 * @type {Function}
 * @category array
 * @param {Array} source - Array that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, index, the newly created object, calling array, and array length.
 * @param {Array} results - Array that will be used to assign results.
 * @param {*} additionalArgument - An object to be given each time to the iteratee.
 * @returns {Array} - An array with properties that passed the test.
 *
 * @example
 * import { filterArray, assert } from '@universalweb/acid';
 * assert(filterArray([false, true, true], (item) => {
 *   return item;
 * }), [true, true]);
 *
 * @example
 * import { filterArray, assert } from '@universalweb/acid';
 * function matchesExtra(item, index, results, source, arrayLength, additionalArgument) {
 * 	return source[index] === item && arrayLength === 2 && item === additionalArgument;
 * }
 * assert(filterArray([1, 2], matchesExtra, [], 2), [2]);
 * assert(filterArray(null, matchesExtra), []);
 */
export function filterArray(source, iteratee, results = [], additionalArgument) {
	if (!source) {
		return results;
	}
	const arrayLength = source.length;
	for (let index = 0; index < arrayLength; index++) {
		const item = source[index];
		if (iteratee(item, index, results, source, arrayLength, additionalArgument) === true) {
			results.push(item);
		}
	}
	return results;
}

