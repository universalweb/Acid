import { isUnsafeKey } from '../internal/unsafeKey.js';
import { isArray } from '../types/isArray.js';
import { isMap } from '../types/isMap.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { isSet } from '../types/isSet.js';
function assignOwnKeys(target, source) {
	const sourceKeys = Object.keys(source);
	const keyCount = sourceKeys.length;
	for (let index = 0; index < keyCount; index++) {
		const key = sourceKeys[index];
		if (isUnsafeKey(key)) {
			continue;
		}
		target[key] = source[key];
	}
}
function unionSets(existing, incoming) {
	const united = new Set(existing);
	for (const item of incoming) {
		united.add(item);
	}
	return united;
}
function mergeMaps(existing, incoming) {
	const merged = new Map(existing);
	for (const [
		key,
		value,
	] of incoming) {
		merged.set(key, value);
	}
	return merged;
}
/**
 * Merge two values into a new tree. Plain objects recurse and incoming wins.
 * Arrays concatenate, sets union, and maps merge. Unsafe keys are skipped.
 * A mismatched pair returns the incoming value.
 *
 * @function mergeFresh
 * @category utility
 * @param {*} existing - Value already held.
 * @param {*} incoming - Value being folded in.
 * @returns {*} - A fresh container, or `incoming` when the kinds differ.
 *
 * @example
 * import { mergeFresh, assert } from 'Acid';
 * const original = [1, 2, 4];
 * const merged = mergeFresh(original, [3]);
 * assert(merged, [1, 2, 4, 3]);
 * assert(merged === original, false);
 * assert(original, [1, 2, 4]);
 * const parsed = JSON.parse('{"__proto__":{"marker":1},"safe":2}');
 * const fresh = mergeFresh({}, parsed);
 * assert(Object.getPrototypeOf(fresh) === Object.prototype, true);
 * assert(fresh.marker, undefined);
 * assert(fresh, { safe: 2 });
 * assert(mergeFresh(new Set([1]), new Set([1, 2])), new Set([1, 2]));
 * assert(mergeFresh(new Map([['a', 1]]), new Map([['a', 2], ['b', 3]])), new Map([['a', 2], ['b', 3]]));
 */
export function mergeFresh(existing, incoming) {
	if (isPlainObject(existing) && isPlainObject(incoming)) {
		const mergedObject = {};
		assignOwnKeys(mergedObject, existing);
		const incomingKeys = Object.keys(incoming);
		const keyCount = incomingKeys.length;
		for (let index = 0; index < keyCount; index++) {
			const key = incomingKeys[index];
			if (isUnsafeKey(key)) {
				continue;
			}
			mergedObject[key] = mergeFresh(existing[key], incoming[key]);
		}
		return mergedObject;
	}
	if (isArray(existing) && isArray(incoming)) {
		return existing.concat(incoming);
	}
	if (isSet(existing) && isSet(incoming)) {
		return unionSets(existing, incoming);
	}
	if (isMap(existing) && isMap(incoming)) {
		return mergeMaps(existing, incoming);
	}
	return incoming;
}
