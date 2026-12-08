import { zipObject } from '../objects/zip.js';
/**
 * Creates an object by pairing each property name with the value at the same position. This is zipObject with the arguments swapped.
 *
 * @function arraysToObject
 * @type {Function}
 * @category utility
 * @param {Array} source - The property values.
 * @param {Array} properties - The property names, which decide the keys of the result.
 * @returns {Object} - Returns the new object.
 *
 * @example
 * import { arraysToObject, assert } from '@universalweb/acid';
 * assert(arraysToObject([1, 2, 3], ['a', 'b', 'c']), {a:1, b:2, c: 3});
 *
 * @example
 * import { arraysToObject, assert } from '@universalweb/acid';
 * assert(arraysToObject([1, 2, 3], ['a', 'b']), { a: 1, b: 2 });
 * assert(arraysToObject([1], ['a', 'b']), { a: 1, b: undefined });
 */
export function arraysToObject(source, properties) {
	return zipObject(properties, source);
}
