import { isEqual } from '../utilities/isEqual.js';
import { everyArray } from './every.js';
function matchesCompareItem(item, index, source, sourceLength, compareArray) {
	return isEqual(compareArray[index], item);
}
/**
 * Performs a shallow strict comparison between two objects.
 *
 * @function isMatchArray
 * @type {Function}
 * @category array
 * @param {Array} source - Source object.
 * @param {Array} compareArray - Object to compare to source.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isMatchArray, assert } from '@universalweb/acid';
 * assert(isMatchArray([1, 2, 3], [1, 2, 3]), true);
 *
 * @example
 * import { isMatchArray, assert } from '@universalweb/acid';
 * assert(isMatchArray([], []), true);
 */
export function isMatchArray(source, compareArray) {
	const sourceLength = source.length;
	if (sourceLength !== compareArray.length) {
		return false;
	}
	return everyArray(source, matchesCompareItem, compareArray);
}

