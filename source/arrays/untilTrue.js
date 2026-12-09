/**
 * Loops through an array invoking an iteratee with (value, key). If the iteratee always yields false then true is returned.
 * If and when the iteratee yields true the loop stops & false is returned.
 *
 * @function untilTrueArray
 * @category array
 * @type {Function}
 * @param {Array} source - The array to iterate over.
 * @param {Function} iteratee - Transformation function which is passed item & key and expects a boolean to be returned.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Array} - Returns true if all returns are false or false if one value returns true.
 *
 * @example
 * import { untilTrueArray, assert } from '@universalweb/acid';
 * assert(untilTrueArray([true], (item) => item), false);
 * assert(untilTrueArray([false, false, false], (item) => item), true);
 *
 * @example
 * import { untilTrueArray, assert } from '@universalweb/acid';
 * function hitsExtra(item, index, additionalArg) {
 * 	return item === additionalArg;
 * }
 * assert(untilTrueArray([1, 2], hitsExtra, 2), false);
 * assert(untilTrueArray([1, 3], hitsExtra, 2), true);
 */
export function untilTrueArray(source, iteratee, additionalArg) {
	const sourceLength = source.length;
	for (let index = 0; index < sourceLength; index++) {
		if (iteratee(source[index], index, additionalArg) === true) {
			return false;
		}
	}
	return true;
}
