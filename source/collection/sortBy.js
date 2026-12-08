import { isFunction } from '../types/isFunction.js';
import { isUndefined } from '../types/isUndefined.js';
function compare(left, right) {
	if (left < right) {
		return -1;
	}
	if (left > right) {
		return 1;
	}
	return 0;
}
function compareRecords(left, right) {
	return compare(left.key, right.key);
}
/**
 * Returns a new array sorted by the value returned from an iteratee or property name.
 * Stable sort, ascending order. Does not mutate the source.
 *
 * @function sortBy
 * @category collection
 * @type {Function}
 * @param {Array} collection - Array of items to sort.
 * @param {Function|String} iteratee - Function returning the comparison key, or a property name.
 * @returns {Array} - New sorted array.
 *
 * @example
 * import { sortBy, assert } from '@universalweb/acid';
 * assert(sortBy([{n: 3}, {n: 1}, {n: 2}], 'n'), [{n: 1}, {n: 2}, {n: 3}]);
 *
 * @example
 * import { sortBy, assert } from '@universalweb/acid';
 * const values = [];
 * for (let index = 0; index < 1000; index++) {
 * 	values.push((index * 7919) % 1000);
 * }
 * let callCount = 0;
 * function readValue(value) {
 * 	callCount++;
 * 	return value;
 * }
 * function isInPlace(value, index) {
 * 	return value === index;
 * }
 * const sorted = sortBy(values, readValue);
 * assert(callCount, 1000);
 * assert(sorted.every(isInPlace), true);
 * assert(sortBy([3, undefined, 1], readValue), [1, 3, undefined]);
 * assert(sortBy([null, undefined], 'n'), [null, undefined]);
 */
export function sortBy(collection, iteratee) {
	const items = [...collection];
	const itemCount = items.length;
	// Native sort never compares undefined items and puts them last, so they get no key.
	const sorted = [];
	for (let index = 0; index < itemCount; index++) {
		const item = items[index];
		if (!isUndefined(item)) {
			sorted.push(item);
		}
	}
	const definedCount = sorted.length;
	// A lone item is never compared, so its key is never read.
	if (definedCount > 1) {
		const iterateeIsFunction = isFunction(iteratee);
		const records = [];
		for (let index = 0; index < definedCount; index++) {
			const item = sorted[index];
			records.push({
				key: iterateeIsFunction ? iteratee(item) : item[iteratee],
				item,
			});
		}
		records.sort(compareRecords);
		for (let index = 0; index < definedCount; index++) {
			sorted[index] = records[index].item;
		}
	}
	for (let index = definedCount; index < itemCount; index++) {
		sorted.push(undefined);
	}
	return sorted;
}
