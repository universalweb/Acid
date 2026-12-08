/**
 * Checks if the value is a function.
 *
 * @function isFunction
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isFunction, assert } from '@universalweb/acid';
 * assert(isFunction(() => {}), true);
 * assert(isFunction(class {}), true);
 * assert(isFunction(Object.create(Function.prototype)), false);
 * assert(isFunction(null), false);
 */
export function isFunction(source) {
	return typeof source === 'function';
}
