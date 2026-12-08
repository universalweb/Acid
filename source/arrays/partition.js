import { hasValue } from '../types/hasValue.js';
/**
 * Split array into two arrays: one whose elements all satisfy predicate and one whose elements all do not satisfy predicate.
 *
 * @function partition
 * @type {Function}
 * @category array
 * @param {Array} array - Takes an array to split.
 * @param {Function} predicate - Function run on each item in the array.
 * @returns {Array} - One array split into two arrays.
 *
 * @example
 * import { partition, assert } from '@universalweb/acid';
 * const result = partition([
 *  {user: 'barney', age: 36, active: false},
 *  {user: 'fred', age: 40, active: true},
 *  {user: 'pebbles', age: 1, active: false}
 * ], (item) => item.active);
 * assert(result, [
 *   [{user: 'fred', age: 40, active: true}],
 *   [{user: 'barney', age: 36, active: false}, {user: 'pebbles', age: 1, active: false}]
 * ]);
 *
 * @example
 * import { partition, assert } from '@universalweb/acid';
 * function isFirstIndex(item, index) {
 * 	return index === 0;
 * }
 * assert(partition(['a', 'b'], isFirstIndex), [['a'], ['b']]);
 * assert(partition(null, isFirstIndex), [[], []]);
 */
export function partition(array, predicate) {
	const accepted = [];
	const rejected = [];
	if (array) {
		const arrayLength = array.length;
		for (let index = 0; index < arrayLength; index++) {
			const item = array[index];
			if (predicate(item, index)) {
				// A passing null or undefined item belongs to neither list.
				if (hasValue(item)) {
					accepted.push(item);
				}
			} else {
				rejected.push(item);
			}
		}
	}
	return [accepted, rejected];
}

