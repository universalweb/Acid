import { isUndefined } from './isUndefined.js';
// %TypedArray%.prototype[Symbol.toStringTag] returns the type name for any typed array (subclasses and other realms included) and undefined
// for anything else; invoking the cached getter is the brand check, so call is required here.
const typedArrayTagGetter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Int8Array.prototype), Symbol.toStringTag).get;
/**
 * Checks if an object is a TypedArray. A TypedArray object is an array-like view of an underlying binary data buffer.
 *
 * @function isTypedArray
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isTypedArray, assert } from '@universalweb/acid';
 * assert(isTypedArray([]), false);
 * assert(isTypedArray(new Int8Array()), true);
 * assert(isTypedArray(new DataView(new ArrayBuffer(1))), false);
 * assert(isTypedArray(new ArrayBuffer(1)), false);
 * assert(isTypedArray(null), false);
 * class FooArray extends Array {}
 * assert(isTypedArray(new FooArray()), false);
 */
export function isTypedArray(source) {
	return !isUndefined(typedArrayTagGetter.call(source));
}
