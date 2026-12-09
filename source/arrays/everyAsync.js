/**
 * Iterates through the given array while the iteratee returns true else the loop exits & returns false.
 *
 * @function everyAsyncArray
 * @category array
 * @type {Function}
 * @param {Array} source - Array that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
 * @param {*} additionalArgument - An object to be given each time to the iteratee.
 * @returns {Boolean|undefined} - Returns true when every call returns non-false (true for an empty array), false at the first false, undefined when source is missing.
 *
 * @example
 * import { everyAsyncArray, assert } from '@universalweb/acid';
 * assert(everyAsyncArray([true, true, false], (item, index, source, sourceLength, additionalArgument) => {
 *   return item;
 * }), false);
 * assert(everyAsyncArray([true, true, true], (item, index, source, sourceLength, additionalArgument) => {
 *   return item;
 * }), true);
 */
export async function everyAsyncArray(source, iteratee, additionalArgument) {
	if (!source) {
		return;
	}
	const sourceLength = source.length;
	for (let index = 0; index < sourceLength; index++) {
		if (await iteratee(source[index], index, source, sourceLength, additionalArgument) === false) {
			return false;
		}
	}
	return true;
}
