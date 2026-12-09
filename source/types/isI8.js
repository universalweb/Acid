/**
 * Checks if the value is an Int8Array.
 *
 * @function isI8
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isI8, assert } from '@universalweb/acid';
 * assert(isI8(new Int8Array()), true);
 * assert([new Int8Array(), null].filter(isI8).length, 1);
 *
 * @example
 * import { isI8, assert } from '@universalweb/acid';
 * class LocalInt8Array extends Int8Array {}
 * assert(isI8(new LocalInt8Array()), true);
 * assert(isI8({ constructor: Int8Array }), false);
 */
export function isI8(source) {
	return source instanceof Int8Array;
}
