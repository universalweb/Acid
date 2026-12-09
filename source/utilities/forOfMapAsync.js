import { isAnyGenerator } from '../internal/isAnyGenerator.js';
import { isValueCollection } from '../internal/isValueCollection.js';
import { appendValue, assignEntry, isAddCollection } from '../internal/writeResult.js';
import { cloneType } from '../types/cloneType.js';
import { isFunction } from '../types/isFunction.js';
import { isTypedArray } from '../types/isTypedArray.js';
import { returnValue } from './returnValue.js';
/**
 * Asynchronously iterates (for of) through the calling object and creates an object with the results of the iteratee on every element in the calling object.
 * A typed array or Buffer is iterated by value (the iteratee gets value, with no index).
 * Without a resultsObject a typed array or Buffer gives a typed array of the same type.
 *
 * @function forOfMapAsync
 * @category utility
 * @type {Function}
 * @param {Map|Set|Array|TypedArray} source - Iterable that will be looped through.
 * @param {Function} iteratee - Awaited transformation function; its return value is stored. Called with (value, results, source) for an array, Set, typed array or generator item, and (value, key, results, source) for entries. A generator item gets the plain results array.
 * @param {Map|Set|Array} resultsObject - Object that will be used to assign results.
 * @returns {Map|Set|Array|TypedArray} - An object with the mapped values.
 *
 * @example
 * import { forOfMapAsync, assert } from '@universalweb/acid';
 * assert(await forOfMapAsync([1, 2, 3], async (item) => item * 2), [2, 4, 6]);
 *
 * @example
 * import { forOfMapAsync, assert } from '@universalweb/acid';
 * function* numbers() {
 * 	yield 1;
 * 	yield 2;
 * }
 * assert(await forOfMapAsync(numbers, async (item) => item * 2), [2, 4]);
 *
 * @example
 * import { forOfMapAsync, assert } from '@universalweb/acid';
 * async function* numbers() {
 * 	yield 1;
 * 	yield 2;
 * }
 * async function double(item) {
 * 	return item * 2;
 * }
 * assert(await forOfMapAsync(numbers, double), [2, 4]);
 *
 * @example
 * import { forOfMapAsync, assert } from '@universalweb/acid';
 * async function double(item) {
 * 	return item * 2;
 * }
 * const doubled = await forOfMapAsync(new Uint8Array([1, 2]), double);
 * assert(doubled, new Uint8Array([2, 4]));
 * assert(doubled.constructor.name, 'Uint8Array');
 * class TagSet extends Set {}
 * const mapped = await forOfMapAsync(new TagSet([1, 2]), double);
 * assert(mapped.constructor.name, 'TagSet');
 * assert([...mapped], [2, 4]);
 */
export async function forOfMapAsync(source, iteratee = returnValue, resultsObject, generatorArgs = []) {
	if (isAnyGenerator(source)) {
		const resultsGenerator = [];
		for await (const item of source(...generatorArgs)) {
			resultsGenerator.push(await iteratee(item, resultsGenerator, source));
		}
		return resultsGenerator;
	}
	if (isTypedArray(source) && !resultsObject) {
		const sourceLength = source.length;
		const typedResults = cloneType(source, [sourceLength]);
		for (let index = 0; index < sourceLength; index++) {
			typedResults[index] = await iteratee(source[index], typedResults, source);
		}
		return typedResults;
	}
	const results = resultsObject || cloneType(source);
	if (isValueCollection(source)) {
		const isAddResults = isAddCollection(results);
		for (const value of source) {
			const result = await iteratee(value, results, source);
			appendValue(results, result, isAddResults);
		}
		return results;
	}
	const hasSetMethod = isFunction(results.set);
	for await (const [
		key,
		value,
	] of source) {
		const result = await iteratee(value, key, results, source);
		assignEntry(results, key, result, hasSetMethod);
	}
	return results;
}
