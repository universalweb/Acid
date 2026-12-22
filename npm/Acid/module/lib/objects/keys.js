import { isUnkeyed } from '../internal/isUnkeyed.js';
/**
 * Get object's keys.
 * Null, undefined, a symbol, and a bigint return an empty array.
 *
 * @function keys
 * @category object
 * @param {*} source - The source object to pull keys from.
 * @returns {Array} - Array of keys.
 *
 * @example
 * import { keys, assert } from 'Acid';
 * assert(keys({a: 1, b: 2}), ['a', 'b']);
 * assert(keys(null), []);
 * assert(keys(0), []);
 * assert(keys(1n), []);
 * assert(keys('ab'), ['0', '1']);
 */
const objectKeys = Object.keys;
export function keys(source) {
	if (isUnkeyed(source)) {
		return [];
	}
	return objectKeys(source);
}
