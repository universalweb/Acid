import { isArrayBuffer } from '../types/isArrayBuffer.js';
import { isFunction } from '../types/isFunction.js';
import { isU8 } from '../types/isU8.js';
/**
 * URL-safe base64 of the bytes, with the padding removed.
 * A typed array or DataView is read from its underlying bytes, not its element values.
 *
 * @function toBase64Url
 * @category buffer
 * @param {Uint8Array|ArrayBuffer|ArrayBufferView} source - The bytes to encode.
 * @returns {String} - Unpadded base64url.
 *
 * @example
 * import { toBase64Url, assert } from 'Acid';
 * const bytes = new Uint8Array([104, 105]);
 * assert(toBase64Url(bytes), 'aGk');
 * assert(toBase64Url(bytes.buffer), 'aGk');
 * assert(toBase64Url(new Uint16Array([1])), 'AQA');
 */
export function toBase64Url(source) {
	let bytes;
	if (isU8(source)) {
		bytes = source;
	} else if (isArrayBuffer(source)) {
		bytes = new Uint8Array(source);
	} else {
		bytes = new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
	}
	if (isFunction(bytes.toBase64)) {
		return bytes.toBase64({
			alphabet: 'base64url',
			omitPadding: true,
		});
	}
	const platformBuffer = globalThis.Buffer;
	if (platformBuffer) {
		return platformBuffer.from(bytes).toString('base64url');
	}
	let binary = '';
	const byteCount = bytes.length;
	for (let index = 0; index < byteCount; index += 1) {
		binary += String.fromCharCode(bytes[index]);
	}
	return btoa(binary)
		.replaceAll('+', '-')
		.replaceAll('/', '_')
		.replaceAll('=', '');
}
