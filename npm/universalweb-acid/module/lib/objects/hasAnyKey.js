import { isUnkeyed } from '../internal/isUnkeyed.js';
/**
 * True when `source` has at least one own enumerable key.
 * Null, undefined, a symbol, and a bigint are false.
 *
 * @function hasAnyKey
 * @category object
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` has an own enumerable key.
 *
 * @example
 * import { hasAnyKey, assert } from 'Acid';
 * assert(hasAnyKey({}), false);
 * assert(hasAnyKey({ a: 1 }), true);
 * assert(hasAnyKey(null), false);
 * assert(hasAnyKey(undefined), false);
 * assert(hasAnyKey(Object.create(null)), false);
 * const holder = Object.create(null);
 * holder.a = 1;
 * assert(hasAnyKey(holder), true);
 * assert(hasAnyKey(1n), false);
 */
export function hasAnyKey(source) {
	if (isUnkeyed(source)) {
		return false;
	}
	for (const key in source) {
		if (Object.hasOwn(source, key)) {
			return true;
		}
	}
	return false;
}
