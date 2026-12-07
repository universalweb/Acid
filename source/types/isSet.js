/**
 * Checks if the value is a Set.
 *
 * @function isSet
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isSet, assert } from '@universalweb/acid';
 * assert(isSet(new Set()), true);
 * assert([new Set(), null].filter(isSet).length, 1);
 */
export function isSet(source) {
	return source?.constructor === Set;
}
