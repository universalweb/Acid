/**
 * Checks if the value is an Int32Array.
 *
 * @function isI32
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isI32, assert } from '@universalweb/acid';
 * assert(isI32(new Int32Array()), true);
 * assert([new Int32Array(), null].filter(isI32).length, 1);
 *
 * @example
 * import { isI32, assert } from '@universalweb/acid';
 * class LocalInt32Array extends Int32Array {}
 * assert(isI32(new LocalInt32Array()), true);
 * assert(isI32({ constructor: Int32Array }), false);
 */
export function isI32(source) {
	return source instanceof Int32Array;
}
