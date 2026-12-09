import { isAnyGenerator } from '../internal/isAnyGenerator.js';
import { isValueCollection } from '../internal/isValueCollection.js';
import { appendValue, assignEntry, isAddCollection } from '../internal/writeResult.js';
import { cloneType } from '../types/cloneType.js';
import { getType } from '../types/getType.js';
import { isFunction } from '../types/isFunction.js';
import { isTypedArray } from '../types/isTypedArray.js';
import { returnValue } from './returnValue.js';
/**
 * Asynchronously iterates (for of)through the calling object and creates a new object of the same calling object's type with all elements that pass the test implemented by the iteratee.
 * A typed array or Buffer is iterated by value (the iteratee gets value, with no index); without a resultsObject it gives a typed array of the same type.
 *
 * @function forOfFilterAsync
 * @category utility
 * @type {Function}
 * @param {Object|Function|Class|Map|Set|Array|TypedArray} source - Object that will be looped through.
 * @param {Function} iteratee - Awaited test function; an item is kept only when it returns true. Called with (value, results, source) for an array, Set, typed array or generator item, and (value, key, results, source) for entries. A generator item gets the plain results array.
 * @param {Object|Function|Class|Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
 * @returns {Object|Function|Class|Map|Set|Array|TypedArray} - An object with mapped properties.
 *
 * @example
 * import { forOfFilterAsync, assert } from '@universalweb/acid';
 * assert(await forOfFilterAsync([1, 2, 3, 4], async (item) => item % 2 === 0), [2, 4]);
 *
 * @example
 * import { forOfFilterAsync, assert } from '@universalweb/acid';
 * function* numbers() {
 * 	yield 1;
 * 	yield 2;
 * }
 * assert(await forOfFilterAsync(numbers, async (item) => item > 1), [2]);
 *
 * @example
 * import { forOfFilterAsync, assert } from '@universalweb/acid';
 * async function* numbers() {
 * 	yield 1;
 * 	yield 2;
 * }
 * async function isAboveOne(item) {
 * 	return item > 1;
 * }
 * assert(await forOfFilterAsync(numbers, isAboveOne), [2]);
 *
 * @example
 * import { forOfFilterAsync, assert } from '@universalweb/acid';
 * async function isEven(item) {
 * 	return item % 2 === 0;
 * }
 * const evens = await forOfFilterAsync(new Uint8Array([1, 2, 3, 4]), isEven);
 * assert(evens, new Uint8Array([2, 4]));
 * assert(evens.constructor.name, 'Uint8Array');
 * class TagSet extends Set {}
 * assert([...await forOfFilterAsync(new TagSet([1, 2]), isEven)], [2]);
 */
export async function forOfFilterAsync(source, iteratee = returnValue, resultsObject, generatorArgs = []) {
	if (isAnyGenerator(source)) {
		const resultsGenerator = [];
		for await (const item of source(...generatorArgs)) {
			if (await iteratee(item, resultsGenerator, source) === true) {
				resultsGenerator.push(item);
			}
		}
		return resultsGenerator;
	}
	if (isTypedArray(source) && !resultsObject) {
		const sourceLength = source.length;
		const collected = [];
		for (let index = 0; index < sourceLength; index++) {
			const value = source[index];
			if (await iteratee(value, collected, source) === true) {
				collected.push(value);
			}
		}
		return getType(source).from(collected);
	}
	const results = resultsObject || cloneType(source);
	if (isValueCollection(source)) {
		const isAddResults = isAddCollection(results);
		for (const value of source) {
			const result = await iteratee(value, results, source);
			if (result === true) {
				appendValue(results, value, isAddResults);
			}
		}
	} else {
		const hasSetMethod = isFunction(results.set);
		for await (const [
			key,
			value,
		] of source) {
			const result = await iteratee(value, key, results, source);
			if (result === true) {
				assignEntry(results, key, value, hasSetMethod);
			}
		}
	}
	return results;
}
