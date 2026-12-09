import { appendDefinedValue, assignDefinedEntry, isAddCollection } from '../internal/writeResult.js';
import { keys } from '../objects/keys.js';
import { cloneType } from '../types/cloneType.js';
import { getType } from '../types/getType.js';
import { isArray } from '../types/isArray.js';
import { isFunction } from '../types/isFunction.js';
import { isIterable } from '../types/isIterable.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { isTypedArray } from '../types/isTypedArray.js';
/**
 * Iterates source, cloning the source's type, and pushes/sets each non-null/undefined returned value onto the clone.
 * A typed array or Buffer gives a typed array of the same type holding only the kept values, and the callback gets item and the kept values so far with no index.
 *
 * @function forCompactMap
 * @category utility
 * @type {Function}
 * @param {Array|TypedArray|Object|Map|Set} source - Collection to loop through: an array, typed array, Set, Map, plain object, or a custom collection with its own forEach.
 * @param {Function} callback - Transformation function returning the new value.
 * @returns {Array|TypedArray|Object|Map|Set} - A new collection of the same type containing the mapped values.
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
 *
 * @example
 * import { forCompactMap, assert } from '@universalweb/acid';
 * function keepAboveOne(item) {
 * 	if (item > 1) {
 * 		return item;
 * 	}
 * }
 * const result = forCompactMap(new Uint8Array([1, 2, 3]), keepAboveOne);
 * assert(result, new Uint8Array([2, 3]));
 * assert(result.constructor.name, 'Uint8Array');
 * assert(forCompactMap(Buffer.from([1, 2]), keepAboveOne).constructor.name, 'Buffer');
 *
 * @example
 * import { forCompactMap, assert } from '@universalweb/acid';
 * function keepAboveOne(item) {
 * 	if (item > 1) {
 * 		return item;
 * 	}
 * }
 * class TagSet extends Set {}
 * assert([...forCompactMap(new TagSet([1, 2]), keepAboveOne)], [2]);
 */
export function forCompactMap(source, callback) {
	if (isTypedArray(source)) {
		const sourceLength = source.length;
		const keptValues = [];
		for (let index = 0; index < sourceLength; index++) {
			appendDefinedValue(keptValues, callback(source[index], keptValues), false);
		}
		return getType(source).from(keptValues);
	}
	const cloned = cloneType(source);
	if (isFunction(cloned.push) || isFunction(cloned.add)) {
		const isAddCloned = isAddCollection(cloned);
		if (isArray(source)) {
			const arrayLength = source.length;
			for (let index = 0; index < arrayLength; index++) {
				// Holes are skipped, so a sparse array gives a dense result.
				if (index in source) {
					appendDefinedValue(cloned, callback(source[index], cloned), isAddCloned);
				}
			}
		} else if (!isIterable(source) && isFunction(source.forEach)) {
			// A custom collection without the standard protocol is walked through its own forEach, as before 806943c4.
			source.forEach((item) => {
				return appendDefinedValue(cloned, callback(item, cloned), isAddCloned);
			});
		} else {
			for (const item of source) {
				appendDefinedValue(cloned, callback(item, cloned), isAddCloned);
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
