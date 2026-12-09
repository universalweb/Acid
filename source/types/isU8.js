/**
 * Checks if the value is a Uint8Array.
 *
 * @function isU8
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isU8, assert } from '@universalweb/acid';
 * assert(isU8(new Uint8Array()), true);
 * assert([new Uint8Array(), null].filter(isU8).length, 1);
 *
 * @example
 * import { isU8, assert } from '@universalweb/acid';
 * class LocalUint8Array extends Uint8Array {}
 * assert(isU8(new LocalUint8Array()), true);
 * assert(isU8({ constructor: Uint8Array }), false);
 * assert(isU8(Buffer.from('a')), true);
 */
export function isU8(source) {
	return source instanceof Uint8Array;
}
