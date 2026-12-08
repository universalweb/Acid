import { isAnyGenerator } from '../internal/isAnyGenerator.js';
import { isSet } from '../types/isSet.js';
/**
 * Asynchronously iterates (for of) through a Set, an iterable of [key, value] entries, or a generator function, awaiting the iteratee for each item.
 *
 * @function forOfAsync
 * @category utility
 * @type {Function}
 * @async
 * @param {Set|Map|Function} source - Iterable or generator function that will be looped through.
 * @param {Function} iteratee - Called with item and source; Map entries pass value, key and source.
 * @param {Array} [generatorArgs] - Arguments for a generator function source.
 * @returns {Set|Map|Function} - The source.
 *
 * @example
 * import { forOfAsync, assert } from '@universalweb/acid';
 * const seen = [];
 * function* numbers() {
 * 	yield 1;
 * 	yield 2;
 * }
 * await forOfAsync(numbers, (item) => {
 * 	seen.push(item);
 * });
 * assert(seen, [1, 2]);
 *
 * @example
 * import { forOfAsync, assert } from '@universalweb/acid';
 * async function* numbers() {
 * 	yield 1;
 * 	yield 2;
 * }
 * const seen = [];
 * function collect(item) {
 * 	seen.push(item);
 * }
 * await forOfAsync(numbers, collect);
 * assert(seen, [1, 2]);
 */
export async function forOfAsync(source, iteratee, generatorArgs = []) {
	if (isSet(source)) {
		for (const value of source) {
			await iteratee(value, source);
		}
		return source;
	}
	if (isAnyGenerator(source)) {
		for await (const item of source(...generatorArgs)) {
			await iteratee(item, source);
		}
		return source;
	}
	for (const [
		key,
		value,
	] of source) {
		await iteratee(value, key, source);
	}
	return source;
}
