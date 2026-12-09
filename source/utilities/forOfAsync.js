import { isAnyGenerator } from '../internal/isAnyGenerator.js';
import { isSet } from '../types/isSet.js';
import { isTypedArray } from '../types/isTypedArray.js';
/**
 * Asynchronously iterates (for of) through a Set, a typed array, an iterable of [key, value] entries, or a generator function, awaiting the iteratee for each item.
 * A typed array or Buffer gives the iteratee (value, source) with no index.
 *
 * @function forOfAsync
 * @category utility
 * @type {Function}
 * @async
 * @param {Set|Map|Array|TypedArray|Function} source - Iterable or generator function that will be looped through.
 * @param {Function} iteratee - Awaited; called with (value, source) for a Set, typed array or generator item, and (value, key, source) for entries.
 * @param {Array} [generatorArgs] - Arguments for a generator function source.
 * @returns {Set|Map|Array|TypedArray|Function} - The source.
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
 *
 * @example
 * import { forOfAsync, assert } from '@universalweb/acid';
 * const seen = [];
 * async function collect(value) {
 * 	seen.push(value);
 * }
 * await forOfAsync(new Uint8Array([1, 2]), collect);
 * assert(seen, [1, 2]);
 * await forOfAsync(Buffer.from([3]), collect);
 * assert(seen, [1, 2, 3]);
 * class TagSet extends Set {}
 * await forOfAsync(new TagSet([4]), collect);
 * assert(seen, [1, 2, 3, 4]);
 */
export async function forOfAsync(source, iteratee, generatorArgs = []) {
	if (isSet(source) || isTypedArray(source)) {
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
