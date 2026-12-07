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
 * assert(isFunction(() => {}), true)
 */
export function isFunction(source) {
	return source instanceof Function;
}
