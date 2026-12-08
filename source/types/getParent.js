import { noValue } from './noValue.js';
/**
 * Returns the parent prototype of the given object's prototype chain.
 *
 * @function getParent
 * @category type
 * @param {*} source - Object to retrieve the parent prototype from.
 * @returns {*} - Returns the parent prototype or null when none exists.
 *
 * @example
 * import { getParent, assert } from '@universalweb/acid';
 * class Parent {}
 * class Child extends Parent {}
 * assert(getParent(Child.prototype), Parent.prototype);
 */
export function getParent(source) {
	if (noValue(source)) {
		return null;
	}
	return Object.getPrototypeOf(source);
}
