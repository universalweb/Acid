import { appendValue, assignEntry } from '../internal/writeResult.js';
import { keys } from '../objects/keys.js';
import { cloneType } from '../types/cloneType.js';
import { isArray } from '../types/isArray.js';
import { isFunction } from '../types/isFunction.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { isSet } from '../types/isSet.js';
/**
 * Maps an array, Set, Map or plain object into a new collection of the same type.
 *
 * @function forMap
 * @category utility
 * @type {Function}
 * @param {Array|Object|Map|Set} source - Object that will be looped through.
 * @param {Function} callback - Called with item and the clone, or with item, key and the clone for a Map or object.
 * @returns {Array|Object|Map|Set} - A new collection of the same type containing the mapped values.
 *
 * @example
 * import { forMap, assert } from '@universalweb/acid';
 * function double(item) {
 * 	return item * 2;
 * }
 * assert(forMap([1, 2], double), [2, 4]);
 * assert(forMap([1, , 3], double), [2, 6]);
 * assert([...forMap(new Set([1, 2]), double)], [2, 4]);
 * assert([...forMap(new Map([['a', 1]]), double)], [['a', 2]]);
 * assert(forMap({ a: 1 }, double), { a: 2 });
 */
export function forMap(source, callback) {
	const cloned = cloneType(source);
	if (isFunction(cloned.push) || isFunction(cloned.add)) {
		const isSetCloned = isSet(cloned);
		if (isArray(source)) {
			const arrayLength = source.length;
			for (let index = 0; index < arrayLength; index++) {
				// Holes are skipped, so a sparse array gives a dense result.
				if (index in source) {
					appendValue(cloned, callback(source[index], cloned), isSetCloned);
				}
			}
		} else {
			for (const item of source) {
				appendValue(cloned, callback(item, cloned), isSetCloned);
			}
		}
	} else if (isFunction(cloned.set)) {
		for (const [
			key,
			item,
		] of source.entries()) {
			assignEntry(cloned, key, callback(item, key, cloned), true);
		}
	} else if (isPlainObject(source)) {
		const sourceKeys = keys(source);
		const keyCount = sourceKeys.length;
		for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
			const key = sourceKeys[keyIndex];
			assignEntry(cloned, key, callback(source[key], key, cloned), false);
		}
	}
	return cloned;
}
