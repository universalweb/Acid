/**
 * Checks if the value is a Buffer.
 *
 * @function isBuffer
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isBuffer, assert } from '@universalweb/acid';
 * assert(isBuffer(Buffer.from('test')), true);
 * assert([Buffer.from('test'), null].filter(isBuffer).length, 1);
 */
export function isBuffer(source) {
	if (!globalThis.Buffer) {
		return false;
	}
	if (globalThis.Buffer.isBuffer) {
		return globalThis.Buffer.isBuffer(source);
	}
	return source?.constructor === globalThis.Buffer;
}
