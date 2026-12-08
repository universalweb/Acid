import { isAnyGenerator } from '../internal/isAnyGenerator.js';
import { appendValue, assignEntry } from '../internal/writeResult.js';
import { cloneType } from '../types/cloneType.js';
import { hasValue } from '../types/hasValue.js';
import { isArray } from '../types/isArray.js';
import { isFunction } from '../types/isFunction.js';
import { isSet } from '../types/isSet.js';
import { returnValue } from './returnValue.js';
/**
 * Asynchronously iterates (for of) through the calling object and creates an object with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
 *
 * @function forOfCompactMapAsync
 * @category utility
 * @type {Function}
 * @param {Object|Function} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
 * @param {Object|Function|Class|Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
 * @returns {Object|Function|Class|Map|Set|Array} - An object with mapped properties that are not null or undefined.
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
	const results = resultsObject || cloneType(source);
	if (isArray(source) || isSet(source)) {
		const isSetResults = isSet(results);
		for (const value of source) {
			const result = await iteratee(value, results, source);
			if (hasValue(result)) {
				appendValue(results, result, isSetResults);
			}
		}
		return results;
	}
	const hasSetMethod = isFunction(results.set);
	for await (const [
		key,
		value,
	] of source) {
		const result = await iteratee(value, key, results, source);
		if (hasValue(result)) {
			assignEntry(results, key, result, hasSetMethod);
		}
	}
	return results;
}
