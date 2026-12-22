import { isFunction } from '../types/isFunction.js';
import { noValue } from '../types/noValue.js';
/**
 * Keeps the first item for each key, where the key comes from an iteratee or a property name. Keys are compared with a Set (SameValueZero), so NaN matches NaN.
 *
 * @function uniqueBy
 * @category array
 * @type {Function}
 * @param {Array} source - The array to be filtered.
 * @param {Function|String} iteratee - Function passed item and index that returns the key, or a property name read from each item.
 * @returns {Array} - A new array holding the first item for each key. A nullish source returns [].
 *
 * @example
 * import { uniqueBy, assert } from 'Acid';
 * assert(uniqueBy([{id: 1, n: 'a'}, {id: 1, n: 'b'}, {id: 2}], 'id'), [{id: 1, n: 'a'}, {id: 2}]);
 * assert(uniqueBy(null, 'id'), []);
 *
 * @example
 * import { uniqueBy, assert } from 'Acid';
 * assert(uniqueBy([1.1, 1.9, NaN, 2.5, NaN], Math.floor), [1.1, NaN, 2.5]);
 * assert(uniqueBy([null, {id: 1}, undefined], 'id'), [null, {id: 1}]);
 */
export function uniqueBy(source, iteratee) {
	const result = [];
	if (noValue(source)) {
		return result;
	}
	const iterateeIsFunction = isFunction(iteratee);
	const seenKeys = new Set();
	const itemCount = source.length;
	for (let index = 0; index < itemCount; index++) {
		const item = source[index];
		const key = iterateeIsFunction ? iteratee(item, index) : item?.[iteratee];
		if (!seenKeys.has(key)) {
			seenKeys.add(key);
			result.push(item);
		}
	}
	return result;
}
