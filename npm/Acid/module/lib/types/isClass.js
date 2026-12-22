import { isFunction } from './isFunction.js';
/**
 * True for a class constructor, including built-ins such as Map.
 * An arrow, a plain function, an async function, a generator, and a bound function are false.
 * A class prototype cannot be rewritten.
 *
 * @function isClass
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` is a class.
 *
 * @example
 * import { isClass, assert } from 'Acid';
 * assert(isClass(class Sample {}), true);
 * assert(isClass(Map), true);
 * assert(isClass(function plain() {}), false);
 * assert(isClass(async function asyncFn() {}), false);
 * assert(isClass(function* generatorFn() {}), false);
 * assert(isClass(() => {
 * 	return null;
 * }), false);
 * assert(isClass(null), false);
 */
export function isClass(source) {
	if (isFunction(source) === false || source.prototype === undefined) {
		return false;
	}
	return Object.getOwnPropertyDescriptor(source, 'prototype')?.writable === false;
}
