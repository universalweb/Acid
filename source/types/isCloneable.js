import { getTypeName } from './getTypeName.js';
import { isError } from './isError.js';
import { isTypedArray } from './isTypedArray.js';
const cloneableTypeNames = new Set([
	'Array',
	'ArrayBuffer',
	'BigInt',
	'Boolean',
	'DataView',
	'Date',
	'Error',
	'EvalError',
	'Map',
	'Number',
	'Object',
	'RangeError',
	'ReferenceError',
	'RegExp',
	'Set',
	'String',
	'SyntaxError',
	'TypeError',
	'URIError',
]);
/**
 * Checks if the value is a structured-cloneable type: an exact built-in constructor name, any typed array, or any Error.
 *
 * @function isCloneable
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isCloneable, assert } from '@universalweb/acid';
 * assert(isCloneable(function (){}), false);
 * assert(isCloneable(new Map()), true);
 * assert(isCloneable(new WeakMap()), false);
 * assert(isCloneable(new WeakSet()), false);
 * class CacheMap {}
 * assert(isCloneable(new CacheMap()), false);
 * assert(isCloneable(new Uint8Array(1)), true);
 * assert(isCloneable(new TypeError('x')), true);
 * assert(isCloneable(null), false);
 */
export function isCloneable(source) {
	return cloneableTypeNames.has(getTypeName(source)) || isTypedArray(source) || isError(source);
}
