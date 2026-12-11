import { isArray } from '../types/isArray.js';
import { isPlainObject } from '../types/isPlainObject.js';
/**
 * Freezes arrays and plain objects, then their own property values, recursively. Other objects (Date, Map, class instances) are left unfrozen and not walked. A container that is already frozen is not walked again, which also ends cycles. Primitives pass through.
 *
 * @function deepFreeze
 * @category object
 * @type {Function}
 * @param {*} source - Value to freeze.
 * @returns {*} - The same source.
 *
 * @example
 * import { deepFreeze, assert } from 'Acid';
 * const nested = {list: [1, {deep: true}], when: new Date(0)};
 * nested.self = nested;
 * assert(deepFreeze(nested) === nested, true);
 * assert(Object.isFrozen(nested.list), true);
 * assert(Object.isFrozen(nested.list[1]), true);
 * assert(Object.isFrozen(nested.when), false);
 * assert(deepFreeze(5), 5);
 *
 * @example
 * import { deepFreeze, assert } from 'Acid';
 * const inner = {};
 * deepFreeze(Object.freeze({inner}));
 * assert(Object.isFrozen(inner), false);
 */
export function deepFreeze(source) {
	if ((isArray(source) || isPlainObject(source)) && !Object.isFrozen(source)) {
		Object.freeze(source);
		const ownKeys = Reflect.ownKeys(source);
		const keyCount = ownKeys.length;
		for (let index = 0; index < keyCount; index++) {
			deepFreeze(source[ownKeys[index]]);
		}
	}
	return source;
}
