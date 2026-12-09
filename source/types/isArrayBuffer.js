/**
 * Checks if the value is an ArrayBuffer.
 *
 * @function isArrayBuffer
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isArrayBuffer, assert } from '@universalweb/acid';
 * assert(isArrayBuffer(new ArrayBuffer()), true);
 * assert([new ArrayBuffer(), null].filter(isArrayBuffer).length, 1);
 *
 * @example
 * import { isArrayBuffer, assert } from '@universalweb/acid';
 * class LocalArrayBuffer extends ArrayBuffer {}
 * assert(isArrayBuffer(new LocalArrayBuffer()), true);
 * assert(isArrayBuffer({ constructor: ArrayBuffer }), false);
 */
export function isArrayBuffer(source) {
	return source instanceof ArrayBuffer;
}
