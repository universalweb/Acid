import { assignOwnProperty } from '../internal/writeResult.js';
import { isFunction } from '../types/isFunction.js';
import { noValue } from '../types/noValue.js';
/**
 * Indexes a collection of items by the result of an iteratee or property name.
 * Like indexBy, but the second argument may be a function returning the key.
 *
 * @function keyBy
 * @category collection
 * @type {Function}
 * @param {Array} collection - Array of objects.
 * @param {Function|String} iteratee - Function returning the key, or a property name.
 * @returns {Object} - Object indexed by the resolved key. A nullish collection returns {}.
 *
 * @example
 * import { keyBy, assert } from 'Acid';
 * const result = keyBy([{id: 'a'}, {id: 'b'}], 'id');
 * assert(result, {a: {id: 'a'}, b: {id: 'b'}});
 *
 * @example
 * import { keyBy, assert } from 'Acid';
 * assert(keyBy(null, 'id'), {});
 * const keyed = keyBy([{id: '__proto__', polluted: true}, {id: 'a'}], 'id');
 * assert(Object.getPrototypeOf(keyed) === Object.prototype, true);
 * assert(Object.hasOwn(keyed, '__proto__'), true);
 * assert(keyed.polluted, undefined);
 */
export function keyBy(collection, iteratee) {
	const accumulator = {};
	if (noValue(collection)) {
		return accumulator;
	}
	const iterateeIsFunction = isFunction(iteratee);
	const itemCount = collection.length;
	for (let index = 0; index < itemCount; index++) {
		const item = collection[index];
		const key = iterateeIsFunction ? iteratee(item, index, collection) : item[iteratee];
		assignOwnProperty(accumulator, key, item);
	}
	return accumulator;
}
