import { appendValue, assignEntry, isAddCollection } from '../internal/writeResult.js';
import { keys } from '../objects/keys.js';
import { cloneType } from '../types/cloneType.js';
import { isArray } from '../types/isArray.js';
import { isFunction } from '../types/isFunction.js';
import { isIterable } from '../types/isIterable.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { isTypedArray } from '../types/isTypedArray.js';
/**
 * Maps an array, typed array, Buffer, Set, Map or plain object into a new collection of the same type.
 * A typed array or Buffer gives a typed array of the same type, and the callback gets item and the clone with no index.
 *
 * @function forMap
 * @category utility
 * @type {Function}
 * @param {Array|TypedArray|Object|Map|Set} source - Collection to loop through: an array, typed array, Set, Map, plain object, or a custom collection with its own forEach.
 * @param {Function} callback - Called with item and the clone, or with item, key and the clone for a Map or object.
 * @returns {Array|TypedArray|Object|Map|Set} - A new collection of the same type containing the mapped values.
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
 *
 * @example
 * import { forMap, assert } from '@universalweb/acid';
 * function double(item) {
 * 	return item * 2;
 * }
 * class Bag {
 * 	constructor() {
 * 		this.store = [];
 * 	}
 * 	push(item) {
 * 		this.store.push(item);
 * 	}
 * 	forEach(visit) {
 * 		const store = this.store;
 * 		const storeLength = store.length;
 * 		for (let index = 0; index < storeLength; index++) {
 * 			visit(store[index], index);
 * 		}
 * 	}
 * }
 * const bag = new Bag();
 * bag.push(1);
 * bag.push(2);
 * assert(forMap(bag, double).store, [2, 4]);
 *
 * @example
 * import { forMap, assert } from '@universalweb/acid';
 * function double(item) {
 * 	return item * 2;
 * }
 * assert(forMap(new Uint8Array([1, 2]), double), new Uint8Array([2, 4]));
 * assert(forMap(new Uint8Array([1, 2]), double).constructor.name, 'Uint8Array');
 * assert(forMap(Buffer.from([1, 2]), double).constructor.name, 'Buffer');
 *
 * @example
 * import { forMap, assert } from '@universalweb/acid';
 * function double(item) {
 * 	return item * 2;
 * }
 * class TagSet extends Set {}
 * const mapped = forMap(new TagSet([1, 2]), double);
 * assert(mapped.constructor.name, 'TagSet');
 * assert([...mapped], [2, 4]);
 *
 * @example
 * import { forMap, assert } from '@universalweb/acid';
 * function double(item) {
 * 	return item * 2;
 * }
 * class Tags {
 * 	constructor() {
 * 		this.store = [];
 * 	}
 * 	add(item) {
 * 		this.store.push(item);
 * 	}
 * 	forEach(visit) {
 * 		const store = this.store;
 * 		const storeLength = store.length;
 * 		for (let index = 0; index < storeLength; index++) {
 * 			visit(store[index], index);
 * 		}
 * 	}
 * }
 * const tags = new Tags();
 * tags.add(1);
 * tags.add(2);
 * assert(forMap(tags, double).store, [2, 4]);
 */
export function forMap(source, callback) {
	if (isTypedArray(source)) {
		const sourceLength = source.length;
		const clonedTyped = cloneType(source, [sourceLength]);
		for (let index = 0; index < sourceLength; index++) {
			clonedTyped[index] = callback(source[index], clonedTyped);
		}
		return clonedTyped;
	}
	const cloned = cloneType(source);
	if (isFunction(cloned.push) || isFunction(cloned.add)) {
		const isAddCloned = isAddCollection(cloned);
		if (isArray(source)) {
			const arrayLength = source.length;
			for (let index = 0; index < arrayLength; index++) {
				// Holes are skipped, so a sparse array gives a dense result.
				if (index in source) {
					appendValue(cloned, callback(source[index], cloned), isAddCloned);
				}
			}
		} else if (!isIterable(source) && isFunction(source.forEach)) {
			// A custom collection without the standard protocol is walked through its own forEach, as before 806943c4.
			source.forEach((item) => {
				return appendValue(cloned, callback(item, cloned), isAddCloned);
			});
		} else {
			for (const item of source) {
				appendValue(cloned, callback(item, cloned), isAddCloned);
			}
		}
	} else if (isFunction(cloned.set)) {
		if (!isFunction(source.entries) && isFunction(source.forEach)) {
			source.forEach((item, key) => {
				return assignEntry(cloned, key, callback(item, key, cloned), true);
			});
		} else {
			for (const [
				key,
				item,
			] of source.entries()) {
				assignEntry(cloned, key, callback(item, key, cloned), true);
			}
		}
	} else if (isPlainObject(source)) {
		const sourceKeys = keys(source);
		const keyCount = sourceKeys.length;
		for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
			const key = sourceKeys[keyIndex];
			assignEntry(cloned, key, callback(source[key], key, cloned), false);
		}
	} else if (isFunction(source.forEach)) {
		source.forEach((item, key) => {
			return assignEntry(cloned, key, callback(item, key, cloned), false);
		});
	}
	return cloned;
}
