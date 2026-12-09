/**
 * Checks if an object is a promise.
 *
 * @function isPromise
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True or false.
 *
 * @example
 * import { isPromise, assert } from '@universalweb/acid';
 * assert(isPromise(new Promise(() => {})), true);
 * assert(isPromise(null), false);
 * assert(isPromise(undefined), false);
 */
export function isPromise(source) {
	return source instanceof Promise;
}
