/**
 * Checks if the value is a Set. Subclasses of Set are included.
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
 *
 * @example
 * import { isSet, assert } from '@universalweb/acid';
 * class TagSet extends Set {}
 * assert(isSet(new TagSet()), true);
 * assert(isSet({ constructor: Set }), false);
 */
export function isSet(source) {
	return source instanceof Set;
}
