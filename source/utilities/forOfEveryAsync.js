import { isAnyGenerator } from '../internal/isAnyGenerator.js';
import { isArray } from '../types/isArray.js';
import { isSet } from '../types/isSet.js';
import { returnValue } from './returnValue.js';
/**
 * Asynchronously iterates (for of) through the given object while the iteratee returns true using a for of loop.
 *
 * @function forOfEveryAsync
 * @category utility
 * @type {Function}
 * @param {Object|Function|Class|Map|Set|Array} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
 * @returns {Boolean} - Returns true if all values returned are true or false if one value returns false.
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
 */
export async function forOfEveryAsync(source, iteratee = returnValue, generatorArgs = []) {
	if (isAnyGenerator(source)) {
		for await (const item of source(...generatorArgs)) {
			const result = await iteratee(item, source);
			if (result === false) {
				return false;
			}
		}
	} else if (isArray(source) || isSet(source)) {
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
