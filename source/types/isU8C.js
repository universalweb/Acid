/**
 * Checks if the value is a Uint8ClampedArray.
 *
 * @function isU8C
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isU8C, assert } from '@universalweb/acid';
 * assert(isU8C(new Uint8ClampedArray()), true);
 * assert([new Uint8ClampedArray(), null].filter(isU8C).length, 1);
 *
 * @example
 * import { isU8C, assert } from '@universalweb/acid';
 * class LocalUint8ClampedArray extends Uint8ClampedArray {}
 * assert(isU8C(new LocalUint8ClampedArray()), true);
 * assert(isU8C({ constructor: Uint8ClampedArray }), false);
 */
export function isU8C(source) {
	return source instanceof Uint8ClampedArray;
}
