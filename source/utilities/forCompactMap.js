import { appendValue, assignEntry } from '../internal/writeResult.js';
import { keys } from '../objects/keys.js';
import { cloneType } from '../types/cloneType.js';
import { hasValue } from '../types/hasValue.js';
import { isArray } from '../types/isArray.js';
import { isFunction } from '../types/isFunction.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { isSet } from '../types/isSet.js';
/**
 * Iterates source, cloning the source's type, and pushes/sets each non-null/undefined returned value onto the clone.
 *
 * @function forCompactMap
 * @category utility
 * @type {Function}
 * @param {Array|Object|Map|Set} source - Object that will be looped through.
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
					const result = callback(source[index], cloned);
					if (hasValue(result)) {
						appendValue(cloned, result, isSetCloned);
					}
				}
			}
		} else {
			for (const item of source) {
				const result = callback(item, cloned);
				if (hasValue(result)) {
					appendValue(cloned, result, isSetCloned);
				}
			}
		}
	} else if (isFunction(cloned.set)) {
		for (const [
			key,
			item,
		] of source.entries()) {
			const result = callback(item, key, cloned);
			if (hasValue(result)) {
				assignEntry(cloned, key, result, true);
			}
		}
	} else if (isPlainObject(source)) {
		const sourceKeys = keys(source);
		const keyCount = sourceKeys.length;
		for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
			const key = sourceKeys[keyIndex];
			const result = callback(source[key], key, cloned);
			if (hasValue(result)) {
				assignEntry(cloned, key, result, false);
			}
		}
	}
	return cloned;
}
