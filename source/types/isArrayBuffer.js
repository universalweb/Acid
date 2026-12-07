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
 */
export function isArrayBuffer(source) {
	return source?.constructor === ArrayBuffer;
}
