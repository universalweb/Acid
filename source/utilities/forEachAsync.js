import { keys } from '../objects/keys.js';
import { isPlainObject } from '../types/isPlainObject.js';
function collectEntry(collector, item, key) {
	collector.values.push(item);
	collector.keys.push(key);
}
/**
 * Iterates the source with `forEach` to collect (value, key) pairs, then awaits the callback sequentially for each pair and stores the awaited return value. For Array/Set/Map sources returns an Array indexed in iteration order. For plain objects returns an object mapped by the original keys.
 *
 * @function forEachAsync
 * @category utility
 * @async
 * @type {Function}
 * @param {Array|Set|Map|Object} source - Source iterable supporting `.forEach` or a plain object.
 * @param {Function} callback - Async callback invoked with `(value, key, source)`. Its resolved value is captured.
 * @returns {Promise<Array|Object>} - Awaited results positioned by original index or keyed by original key.
 *
 * @example
 * import { forEachAsync, assert } from '@universalweb/acid';
 * const doubled = await forEachAsync([1, 2, 3], async (item) => item * 2);
 * assert(doubled, [2, 4, 6]);
 * const keyed = await forEachAsync({a: 1, b: 2}, async (item) => item + 10);
 * assert(keyed, {a: 11, b: 12});
 */
export async function forEachAsync(source, callback) {
	const sourceIsPlainObject = isPlainObject(source);
	const values = [];
	const collectedKeys = [];
	if (sourceIsPlainObject) {
		const sourceKeys = keys(source);
		const sourceKeyCount = sourceKeys.length;
		for (let index = 0; index < sourceKeyCount; index++) {
			const key = sourceKeys[index];
			values.push(source[key]);
			collectedKeys.push(key);
		}
	} else {
		const collector = {
			values,
			keys: collectedKeys,
		};
		source.forEach((item, key) => {
			return collectEntry(collector, item, key);
		});
	}
	const collectedCount = values.length;
	if (sourceIsPlainObject) {
		const keyedResults = {};
		for (let index = 0; index < collectedCount; index++) {
			keyedResults[collectedKeys[index]] = await callback(values[index], collectedKeys[index], source);
		}
		return keyedResults;
	}
	const results = new Array(collectedCount);
	for (let index = 0; index < collectedCount; index++) {
		results[index] = await callback(values[index], collectedKeys[index], source);
	}
	return results;
}
