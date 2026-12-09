/**
 * Checks if the value is an Int16Array.
 *
 * @function isI16
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isI16, assert } from '@universalweb/acid';
 * assert(isI16(new Int16Array()), true);
 * assert([new Int16Array(), null].filter(isI16).length, 1);
 *
 * @example
 * import { isI16, assert } from '@universalweb/acid';
 * class LocalInt16Array extends Int16Array {}
 * assert(isI16(new LocalInt16Array()), true);
 * assert(isI16({ constructor: Int16Array }), false);
 */
export function isI16(source) {
	return source instanceof Int16Array;
}
