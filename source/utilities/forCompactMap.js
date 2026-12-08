import { appendDefinedValue, assignDefinedEntry } from '../internal/writeResult.js';
import { keys } from '../objects/keys.js';
import { cloneType } from '../types/cloneType.js';
import { isArray } from '../types/isArray.js';
import { isFunction } from '../types/isFunction.js';
import { isIterable } from '../types/isIterable.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { isSet } from '../types/isSet.js';
/**
 * Iterates source, cloning the source's type, and pushes/sets each non-null/undefined returned value onto the clone.
 *
 * @function forCompactMap
 * @category utility
 * @type {Function}
 * @param {Array|Object|Map|Set} source - Collection to loop through: an array, Set, Map, plain object, or a custom collection with its own forEach.
 * @param {Function} callback - Transformation function returning the new value.
 * @returns {Array|Object|Map|Set} - A new collection of the same type containing the mapped values.
 *
 * @example
 * import { forCompactMap, assert } from '@universalweb/acid';
 * assert(forCompactMap([1, 2, null, 3], (item) => item), [1, 2, 3]);
 *
 * @example
 * import { forCompactMap, assert } from '@universalweb/acid';
 * function keepAboveOne(item) {
 * 	if (item > 1) {
 * 		return item;
 * 	}
 * }
 * assert([...forCompactMap(new Set([1, 2]), keepAboveOne)], [2]);
 * assert([...forCompactMap(new Map([['a', 1], ['b', 2]]), keepAboveOne)], [['b', 2]]);
 * assert(forCompactMap({ a: 1, b: 2 }, keepAboveOne), { b: 2 });
 *
 * @example
 * import { forCompactMap, assert } from '@universalweb/acid';
 * function keepAboveOne(item) {
 * 	if (item > 1) {
 * 		return item;
 * 	}
 * }
 * class Pairs {
 * 	forEach(visit) {
 * 		visit(1, 'a');
 * 		visit(2, 'b');
 * 	}
 * }
 * const result = forCompactMap(new Pairs(), keepAboveOne);
 * assert(result.b, 2);
 * assert(result.a, undefined);
 */
export function forCompactMap(source, callback) {
	const cloned = cloneType(source);
	if (isFunction(cloned.push) || isFunction(cloned.add)) {
		const isSetCloned = isSet(cloned);
		if (isArray(source)) {
			const arrayLength = source.length;
			for (let index = 0; index < arrayLength; index++) {
				// Holes are skipped, so a sparse array gives a dense result.
				if (index in source) {
					appendDefinedValue(cloned, callback(source[index], cloned), isSetCloned);
				}
			}
		} else if (!isIterable(source) && isFunction(source.forEach)) {
			// A custom collection without the standard protocol is walked through its own forEach, as before 806943c4.
			source.forEach((item) => {
				return appendDefinedValue(cloned, callback(item, cloned), isSetCloned);
			});
		} else {
			for (const item of source) {
				appendDefinedValue(cloned, callback(item, cloned), isSetCloned);
			}
		}
	} else if (isFunction(cloned.set)) {
		if (!isFunction(source.entries) && isFunction(source.forEach)) {
			source.forEach((item, key) => {
				return assignDefinedEntry(cloned, key, callback(item, key, cloned), true);
			});
		} else {
			for (const [
				key,
				item,
			] of source.entries()) {
				assignDefinedEntry(cloned, key, callback(item, key, cloned), true);
			}
		}
	} else if (isPlainObject(source)) {
		const sourceKeys = keys(source);
		const keyCount = sourceKeys.length;
		for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
			const key = sourceKeys[keyIndex];
			assignDefinedEntry(cloned, key, callback(source[key], key, cloned), false);
		}
	} else if (isFunction(source.forEach)) {
		source.forEach((item, key) => {
			return assignDefinedEntry(cloned, key, callback(item, key, cloned), false);
		});
	}
	return cloned;
}
