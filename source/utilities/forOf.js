import { isSet } from '../types/isSet.js';
import { isTypedArray } from '../types/isTypedArray.js';
/**
 * Iterates (for of) through a Set or typed array by value, or through an iterable of [key, value] entries such as a Map or an array of pairs.
 * A typed array or Buffer gives the iteratee (value, source) with no index.
 *
 * @function forOf
 * @category utility
 * @type {Function}
 * @param {Set|Map|Array|TypedArray} source - Iterable that will be looped through.
 * @param {Function} iteratee - Called with value and source for a Set or typed array; with value, key and source for entries.
 * @returns {Set|Map|Array|TypedArray} - The source.
 *
 * @example
 * import { forOf, assert } from '@universalweb/acid';
 * const seen = [];
 * function collect(value) {
 * 	seen.push(value);
 * }
 * forOf(new Uint8Array([1, 2]), collect);
 * assert(seen, [1, 2]);
 * forOf(Buffer.from([3]), collect);
 * assert(seen, [1, 2, 3]);
 * class TagSet extends Set {}
 * forOf(new TagSet([4]), collect);
 * assert(seen, [1, 2, 3, 4]);
 *
 * @example
 * import { forOf, assert } from '@universalweb/acid';
 * const seen = [];
 * function collect(value, key) {
 * 	seen.push([key, value]);
 * }
 * forOf(new Map([['a', 1]]), collect);
 * forOf([['b', 2]], collect);
 * assert(seen, [['a', 1], ['b', 2]]);
 */
export function forOf(source, iteratee) {
	if (isSet(source) || isTypedArray(source)) {
		for (const value of source) {
			iteratee(value, source);
		}
		return source;
	}
	for (const [
		key,
		value,
	] of source) {
		iteratee(value, key, source);
	}
	return source;
}
