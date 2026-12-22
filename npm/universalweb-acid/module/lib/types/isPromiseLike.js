import { isFunction } from './isFunction.js';
import { isObject } from './isObject.js';
/**
 * True for a non-null object with a function `then`. A function is not thenable.
 *
 * @function isPromiseLike
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` is promise-like.
 *
 * @example
 * import { isPromiseLike, assert } from 'Acid';
 * assert(isPromiseLike({
 * 	then() {
 * 		return null;
 * 	},
 * }), true);
 * assert(isPromiseLike(Promise.resolve(1)), true);
 * assert(isPromiseLike(function thenableFn() {}), false);
 * assert(isPromiseLike(null), false);
 * assert(isPromiseLike({ then: 1 }), false);
 */
export function isPromiseLike(source) {
	return isObject(source) && isFunction(source.then);
}
