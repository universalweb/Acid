/**
 * Loops through an array invoking an iteratee with (value, key). If the iteratee always yields true then true is returned.
 * If and when the iteratee yields false the loop stops & false is returned.
 *
 * @function untilFalseArray
 * @category array
 * @type {Function}
 * @param {Array} source - The array to iterate over.
 * @param {Function} iteratee - Transformation function which is passed item & key and expects a boolean to be returned.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Array} - Returns true if all returns are true or false if one value returns false.
 *
 * @example
 * import { untilFalseArray, assert } from '@universalweb/acid';
 * assert(untilFalseArray([true, true, false], (item) => {
 *   return item;
 * }), false);
 * assert(untilFalseArray([true, true, true], (item) => {
 *   return item;
 * }), true);
 *
 * @example
 * import { untilFalseArray, assert } from '@universalweb/acid';
 * function keepUntilExtra(item, index, additionalArg) {
 * 	return item !== additionalArg;
 * }
 * assert(untilFalseArray([1, 2, 3], keepUntilExtra, 2), false);
 * assert(untilFalseArray([1, 3], keepUntilExtra, 2), true);
 */
export function untilFalseArray(source, iteratee, additionalArg) {
	const sourceLength = source.length;
	for (let index = 0; index < sourceLength; index++) {
		if (iteratee(source[index], index, additionalArg) === false) {
			return false;
		}
	}
	return true;
}
