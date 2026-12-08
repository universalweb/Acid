import { keys } from './keys.js';
/**
 * Creates an object from two arrays, one of property identifiers and one of corresponding values.
 *
 * @function zipObject
 * @type {Function}
 * @category object
 * @param {Array} properties - The property identifiers.
 * @param {Array} values - The property values.
 * @returns {Object} - Returns the new object.
 *
 * @example
 * import { zipObject, assert } from '@universalweb/acid';
 * assert(zipObject(['a', 'b'], [1, 2]), { a: 1, b: 2 });
 */
export function zipObject(properties, values) {
	const source = {};
	const propertyCount = properties?.length ?? 0;
	for (let index = 0; index < propertyCount; index++) {
		source[properties[index]] = values[index];
	}
	return source;
}
/**
 * Takes an array of grouped elements and creates an array regrouping the elements to their pre-zip object configuration.
 *
 * @function unZipObject
 * @type {Function}
 * @category object
 * @param {Object} object - The object to process.
 * @returns {Array} - Returns two arrays one of keys and the other of values inside a single array.
 *
 * @example
 * import { unZipObject, assert } from '@universalweb/acid';
 * assert(unZipObject({ a: 1, b: 2 }), [['a', 'b'], [1, 2]]);
 */
export function unZipObject(object) {
	const objectKeys = keys(object) ?? [];
	const keyCount = objectKeys.length;
	const objectValues = [];
	for (let index = 0; index < keyCount; index++) {
		objectValues.push(object[objectKeys[index]]);
	}
	return [
		objectKeys,
		objectValues,
	];
}
