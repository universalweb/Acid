/**
 * Checks if the value is a Uint32Array.
 *
 * @function isU32
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isU32, assert } from '@universalweb/acid';
 * assert(isU32(new Uint32Array()), true);
 * assert([new Uint32Array(), null].filter(isU32).length, 1);
 *
 * @example
 * import { isU32, assert } from '@universalweb/acid';
 * class LocalUint32Array extends Uint32Array {}
 * assert(isU32(new LocalUint32Array()), true);
 * assert(isU32({ constructor: Uint32Array }), false);
 */
export function isU32(source) {
	return source instanceof Uint32Array;
}
