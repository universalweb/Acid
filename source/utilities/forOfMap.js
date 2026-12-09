import { isValueCollection } from '../internal/isValueCollection.js';
import { appendValue, assignEntry, isAddCollection } from '../internal/writeResult.js';
import { cloneType } from '../types/cloneType.js';
import { isFunction } from '../types/isFunction.js';
import { isTypedArray } from '../types/isTypedArray.js';
import { returnValue } from './returnValue.js';
/**
 * Iterates through (using for of) the calling object and creates an object with the results of the iteratee on every element in the calling object.
 * A typed array or Buffer is iterated by value (the iteratee gets value, with no index).
 * Without a resultsObject a typed array or Buffer gives a typed array of the same type.
 *
 * @function forOfMap
 * @category utility
 * @type {Function}
 * @param {Map|Set|Array|TypedArray} source - Iterable that will be looped through.
 * @param {Function} iteratee - Transformation function; its return value is stored. Called with (value, results, source) for an array, Set or typed array, and (value, key, results, source) for entries.
 * @param {Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
 * @returns {Map|Set|Array|TypedArray} - An object with mapped values.
 *
 * @example
 * import { forOfMap, assert } from '@universalweb/acid';
 * assert(forOfMap([1, 2, 3], (item) => item * 2), [2, 4, 6]);
 *
 * @example
 * import { forOfMap, assert } from '@universalweb/acid';
 * function double(item) {
 * 	return item * 2;
 * }
 * const doubled = forOfMap(new Uint8Array([1, 2]), double);
 * assert(doubled, new Uint8Array([2, 4]));
 * assert(doubled.constructor.name, 'Uint8Array');
 * assert(forOfMap(Buffer.from([1, 2]), double).constructor.name, 'Buffer');
 * assert(forOfMap(new Uint8Array([1, 2]), double, []), [2, 4]);
 *
 * @example
 * import { forOfMap, assert } from '@universalweb/acid';
 * function double(item) {
 * 	return item * 2;
 * }
 * class TagSet extends Set {}
 * const mapped = forOfMap(new TagSet([1, 2]), double);
 * assert(mapped.constructor.name, 'TagSet');
 * assert([...mapped], [2, 4]);
 */
export function forOfMap(source, iteratee = returnValue, resultsObject) {
	if (isTypedArray(source) && !resultsObject) {
		const sourceLength = source.length;
		const typedResults = cloneType(source, [sourceLength]);
		for (let index = 0; index < sourceLength; index++) {
			typedResults[index] = iteratee(source[index], typedResults, source);
		}
		return typedResults;
	}
	const results = resultsObject || cloneType(source);
	if (isValueCollection(source)) {
		const isAddResults = isAddCollection(results);
		for (const value of source) {
			const result = iteratee(value, results, source);
			appendValue(results, result, isAddResults);
		}
		return results;
	}
	const hasSetMethod = isFunction(results.set);
	for (const [
		key,
		value,
	] of source) {
		const result = iteratee(value, key, results, source);
		assignEntry(results, key, result, hasSetMethod);
	}
	return results;
}
