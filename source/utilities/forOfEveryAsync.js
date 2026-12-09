import { isAnyGenerator } from '../internal/isAnyGenerator.js';
import { isValueCollection } from '../internal/isValueCollection.js';
import { noValue } from '../types/noValue.js';
import { returnValue } from './returnValue.js';
/**
 * Asynchronously iterates (for of) through the given object while the iteratee returns true using a for of loop.
 * A typed array or Buffer is iterated by value (the iteratee gets value, with no index).
 *
 * @function forOfEveryAsync
 * @category utility
 * @type {Function}
 * @param {Object|Function|Class|Map|Set|Array|TypedArray} source - Object that will be looped through.
 * @param {Function} iteratee - Awaited test function; iteration stops when it returns false. Called with (value, source) for an array, Set, typed array or generator item, and (value, key, source) for entries.
 * @returns {Boolean|undefined} - Returns true if all values returned are true or false if one value returns false; undefined when source is null or undefined.
 *
 * @example
 * import { forOfEveryAsync, assert } from '@universalweb/acid';
 * assert(await forOfEveryAsync([true, true, true], async (item) => item), true);
 * assert(await forOfEveryAsync([true, false, true], async (item) => item), false);
 *
 * @example
 * import { forOfEveryAsync, assert } from '@universalweb/acid';
 * function* numbers() {
 * 	yield 1;
 * 	yield 2;
 * }
 * assert(await forOfEveryAsync(numbers, async (item) => item > 0), true);
 *
 * @example
 * import { forOfEveryAsync, assert } from '@universalweb/acid';
 * async function* numbers() {
 * 	yield 1;
 * 	yield 2;
 * }
 * async function isPositiveItem(item) {
 * 	return item > 0;
 * }
 * assert(await forOfEveryAsync(numbers, isPositiveItem), true);
 *
 * @example
 * import { forOfEveryAsync, assert } from '@universalweb/acid';
 * async function isPositive(item) {
 * 	return item > 0;
 * }
 * assert(await forOfEveryAsync(null), undefined);
 * assert(await forOfEveryAsync(new Uint8Array([1, 2]), isPositive), true);
 * assert(await forOfEveryAsync(new Uint8Array([1, 0]), isPositive), false);
 * class TagSet extends Set {}
 * assert(await forOfEveryAsync(new TagSet([1, 2]), isPositive), true);
 */
export async function forOfEveryAsync(source, iteratee = returnValue, generatorArgs = []) {
	if (noValue(source)) {
		return;
	}
	if (isAnyGenerator(source)) {
		for await (const item of source(...generatorArgs)) {
			const result = await iteratee(item, source);
			if (result === false) {
				return false;
			}
		}
	} else if (isValueCollection(source)) {
		for (const value of source) {
			const result = await iteratee(value, source);
			if (result === false) {
				return false;
			}
		}
	} else {
		for (const [
			key,
			value,
		] of source) {
			const result = await iteratee(value, key, source);
			if (result === false) {
				return false;
			}
		}
	}
	return true;
}
