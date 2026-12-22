import { isUnkeyed } from './isUnkeyed.js';
/**
 * Returns an array of all properties (enumerable or not) found directly upon a given object.
 *
 * @function getPropertyNames
 * @category object
 * @ignoreTest
 * @param {Object} source - The object whose enumerable and non-enumerable own properties are to be returned.
 * @returns {Object} - An array of strings that correspond to the properties found directly upon the given object.
 *
 * @example
 * import { getPropertyNames, assert } from 'Acid';
 * assert(getPropertyNames({ 0: 'a', 1: 'b', 2: 'c' }), ['0', '1', '2']);
 */
export const getPropertyNames = Object.getOwnPropertyNames;
/**
 * @deprecated Use getPropertyNames.
 */
export { getPropertyNames as getPropNames };
/**
 * Returns a property descriptor for an own property (that is, one directly present on an object and not in the object's prototype chain) of a given object.
 *
 * @function getPropertyDescriptor
 * @category object
 * @ignoreTest
 * @param {Object} target - The target object.
 * @param {String} property - The name of the property whose description is to be retrieved.
 * @returns {Object} - A property descriptor of the given property if it exists on the object, undefined otherwise.
 *
 * @example
 * getPropertyDescriptor({ bar: 42 }, 'bar');
 * // => { configurable: true, enumerable: true, value: 42, writable: true }
 */
export const getPropertyDescriptor = Object.getOwnPropertyDescriptor;
/**
 * @deprecated Use getPropertyDescriptor.
 */
export { getPropertyDescriptor as getPropDesc };
/**
 * Defines a new property directly on an object, or modifies an existing property on an object, and returns the object.
 *
 * @function defineProperty
 * @category object
 * @ignoreTest
 * @param {Object} target - The object on which to define the property.
 * @param {String} property - The name of the property whose description is to be retrieved.
 * @param {Object} descriptor - The descriptor for the property being defined or modified.
 * @returns {Object} - The object that was passed to the function.
 *
 * @example
 * defineProperty({}, 'key', {
 *  enumerable: false,
 *  configurable: false,
 *  writable: false,
 *  value: 'static'
 * }).key;
 * // => 'static'
 */
export const defineProperty = Object.defineProperty;
/**
 * @deprecated Use defineProperty.
 */
export { defineProperty as defProp };
/**
 * Returns true when `source` has its own (non-inherited) property `property`. Backed by `Object.hasOwn` — safe on null-prototype objects and on objects whose own `hasOwnProperty` has been shadowed.
 *
 * @function hasProp
 * @category object
 * @param {Object} source - The target object.
 * @param {String|Symbol} property - The property key to check.
 * @returns {Boolean} - True when `property` exists as an own key.
 *
 * @example
 * import { hasProp, assert } from 'Acid';
 * assert(hasProp(null, 'a'), false);
 * assert(hasProp({ a: 1 }, 'a'), true);
 * assert(hasProp(1n, 'a'), false);
 */
export function hasProp(source, property) {
	if (isUnkeyed(source)) {
		return false;
	}
	return Object.hasOwn(source, property);
}
