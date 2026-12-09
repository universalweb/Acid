/**
 * Checks if the value is a Uint16Array.
 *
 * @function isU16
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isU16, assert } from '@universalweb/acid';
 * assert(isU16(new Uint16Array()), true);
 * assert([new Uint16Array(), null].filter(isU16).length, 1);
 *
 * @example
 * import { isU16, assert } from '@universalweb/acid';
 * class LocalUint16Array extends Uint16Array {}
 * assert(isU16(new LocalUint16Array()), true);
 * assert(isU16({ constructor: Uint16Array }), false);
 */
export function isU16(source) {
	return source instanceof Uint16Array;
}
