import { isValueCollection } from '../internal/isValueCollection.js';
import { appendValue, assignEntry, isAddCollection } from '../internal/writeResult.js';
import { cloneType } from '../types/cloneType.js';
import { getType } from '../types/getType.js';
import { isFunction } from '../types/isFunction.js';
import { isTypedArray } from '../types/isTypedArray.js';
import { returnValue } from './returnValue.js';
/**
 * Iterates (for of) through the calling object and creates a new object of the same calling object's type with all elements that pass the test implemented by the iteratee.
 * A typed array or Buffer is iterated by value (the iteratee gets value, with no index); without a resultsObject it gives a typed array of the same type.
 *
 * @function forOfFilter
 * @category utility
 * @type {Function}
 * @param {Object|Function|Class|Map|Set|Array|TypedArray} source - Object that will be looped through.
 * @param {Function} iteratee - Test function; an item is kept only when it returns true. Called with (value, results, source) for an array, Set or typed array, and (value, key, results, source) for entries.
 * @param {Object|Function|Class|Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
 * @returns {Object|Function|Class|Map|Set|Array|TypedArray} - An object with mapped properties.
 *
 * @example
 * import { forOfFilter, assert } from '@universalweb/acid';
 * assert(forOfFilter([1, 2, 3, 4], (item) => item % 2 === 0), [2, 4]);
 *
 * @example
 * import { forOfFilter, assert } from '@universalweb/acid';
 * function isEven(item) {
 * 	return item % 2 === 0;
 * }
 * const evens = forOfFilter(new Uint8Array([1, 2, 3, 4]), isEven);
 * assert(evens, new Uint8Array([2, 4]));
 * assert(evens.constructor.name, 'Uint8Array');
 * assert(forOfFilter(Buffer.from([1, 2]), isEven).constructor.name, 'Buffer');
 * class TagSet extends Set {}
 * assert([...forOfFilter(new TagSet([1, 2]), isEven)], [2]);
 */
export function forOfFilter(source, iteratee = returnValue, resultsObject) {
	if (isTypedArray(source) && !resultsObject) {
		const sourceLength = source.length;
		const collected = [];
		for (let index = 0; index < sourceLength; index++) {
			const value = source[index];
			if (iteratee(value, collected, source) === true) {
				collected.push(value);
			}
		}
		return getType(source).from(collected);
	}
	const results = resultsObject || cloneType(source);
	if (isValueCollection(source)) {
		const isAddResults = isAddCollection(results);
		for (const value of source) {
			const result = iteratee(value, results, source);
			if (result === true) {
				appendValue(results, value, isAddResults);
			}
		}
	} else {
		const hasSetMethod = isFunction(results.set);
		for (const [
			key,
			value,
		] of source) {
			const result = iteratee(value, key, results, source);
			if (result === true) {
				assignEntry(results, key, value, hasSetMethod);
			}
		}
	}
	return results;
}
