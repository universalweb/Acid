import { isAnyGenerator } from '../internal/isAnyGenerator.js';
import { isValueCollection } from '../internal/isValueCollection.js';
import { appendDefinedValue, assignDefinedEntry, isAddCollection } from '../internal/writeResult.js';
import { cloneType } from '../types/cloneType.js';
import { getType } from '../types/getType.js';
import { hasValue } from '../types/hasValue.js';
import { isFunction } from '../types/isFunction.js';
import { isTypedArray } from '../types/isTypedArray.js';
import { returnValue } from './returnValue.js';
/**
 * Asynchronously iterates (for of) through the calling object and creates an object with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
 * A typed array or Buffer is iterated by value (the iteratee gets value, with no index); without a resultsObject it gives a typed array of the same type.
 *
 * @function forOfCompactMapAsync
 * @category utility
 * @type {Function}
 * @param {Object|Function|Map|Set|Array|TypedArray} source - Object that will be looped through.
 * @param {Function} iteratee - Awaited transformation function; null and undefined results are dropped. Called with (value, results, source) for an array, Set, typed array or generator item, and (value, key, results, source) for entries. A generator item gets the plain results array.
 * @param {Object|Function|Class|Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
 * @returns {Object|Function|Class|Map|Set|Array|TypedArray} - An object with mapped properties that are not null or undefined.
 *
 * @example
 * import { forOfCompactMapAsync, assert } from '@universalweb/acid';
 * assert(await forOfCompactMapAsync([1, null, 2, undefined, 3], async (item) => item), [1, 2, 3]);
 *
 * @example
 * import { forOfCompactMapAsync, assert } from '@universalweb/acid';
 * function* numbers() {
 * 	yield 1;
 * 	yield 2;
 * }
 * assert(await forOfCompactMapAsync(numbers, async (item) => item), [1, 2]);
 *
 * @example
 * import { forOfCompactMapAsync, assert } from '@universalweb/acid';
 * async function* numbers() {
 * 	yield 1;
 * 	yield 2;
 * }
 * async function keepItem(item) {
 * 	return item;
 * }
 * assert(await forOfCompactMapAsync(numbers, keepItem), [1, 2]);
 *
 * @example
 * import { forOfCompactMapAsync, assert } from '@universalweb/acid';
 * async function keepAboveOne(item) {
 * 	if (item > 1) {
 * 		return item;
 * 	}
 * }
 * const kept = await forOfCompactMapAsync(new Uint8Array([1, 2, 3]), keepAboveOne);
 * assert(kept, new Uint8Array([2, 3]));
 * assert(kept.constructor.name, 'Uint8Array');
 * class TagSet extends Set {}
 * assert([...await forOfCompactMapAsync(new TagSet([1, 2]), keepAboveOne)], [2]);
 */
export async function forOfCompactMapAsync(source, iteratee = returnValue, resultsObject, generatorArgs = []) {
	if (isAnyGenerator(source)) {
		const resultsGenerator = [];
		for await (const item of source(...generatorArgs)) {
			const result = await iteratee(item, resultsGenerator, source);
			if (hasValue(result)) {
				resultsGenerator.push(result);
			}
		}
		return resultsGenerator;
	}
	if (isTypedArray(source) && !resultsObject) {
		const sourceLength = source.length;
		const collected = [];
		for (let index = 0; index < sourceLength; index++) {
			appendDefinedValue(collected, await iteratee(source[index], collected, source), false);
		}
		return getType(source).from(collected);
	}
	const results = resultsObject || cloneType(source);
	if (isValueCollection(source)) {
		const isAddResults = isAddCollection(results);
		for (const value of source) {
			appendDefinedValue(results, await iteratee(value, results, source), isAddResults);
		}
		return results;
	}
	const hasSetMethod = isFunction(results.set);
	for await (const [
		key,
		value,
	] of source) {
		assignDefinedEntry(results, key, await iteratee(value, key, results, source), hasSetMethod);
	}
	return results;
}
