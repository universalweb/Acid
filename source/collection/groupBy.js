import { isFunction } from '../types/isFunction.js';
import { noValue } from '../types/noValue.js';
function readProperty(item, propertyName) {
	return item?.[propertyName];
}
/**
 * Creates an object composed of keys generated from `iteratee(item)` or the item's value at a property name, where each key maps to the array of items that produced it. Insertion order is preserved. Backed by native `Object.groupBy` (ES2024 / Node 21+ / Safari 17.4+), so the result has a null prototype.
 *
 * @function groupBy
 * @category collection
 * @type {Function}
 * @param {Array} collection - Array of items.
 * @param {Function|String} iteratee - Maps an item to its bucket key, or a property name read from each item.
 * @returns {Object} - The grouped buckets, keyed by iteratee output. A nullish collection returns an empty null-prototype object.
 *
 * @example
 * import { groupBy, assert } from 'Acid';
 * assert(groupBy([6.1, 4.2, 6.3], Math.floor), { '4': [4.2], '6': [6.1, 6.3] });
 *
 * @example
 * import { groupBy, assert } from 'Acid';
 * const grouped = groupBy([{t: 'a'}, {t: 'b'}, {t: 'a'}], 't');
 * assert(grouped.a, [{t: 'a'}, {t: 'a'}]);
 * assert(grouped.b, [{t: 'b'}]);
 * const empty = groupBy(null, 't');
 * assert(Object.getPrototypeOf(empty) === null, true);
 * assert(Object.keys(empty).length, 0);
 */
export function groupBy(collection, iteratee) {
	if (noValue(collection)) {
		return Object.create(null);
	}
	if (isFunction(iteratee)) {
		return Object.groupBy(collection, iteratee);
	}
	return Object.groupBy(collection, (item) => {
		return readProperty(item, iteratee);
	});
}
