import { isValueCollection } from '../internal/isValueCollection.js';
import { noValue } from '../types/noValue.js';
import { returnValue } from './returnValue.js';
/**
 * Iterates (for of) through the given object while the iteratee returns true using a for of loop.
 * A typed array or Buffer is iterated by value (the iteratee gets value, with no index).
 *
 * @function forOfEvery
 * @category utility
 * @type {Function}
 * @param {Object|Function|Class|Map|Set|Array|TypedArray} source - Object that will be looped through.
 * @param {Function} iteratee - Test function; iteration stops when it returns false. Called with (value, source, additionalArg) for an array, Set or typed array, and (value, key, source, additionalArg) for entries.
 * @param {*} [additionalArg] - Forwarded as the iteratee's last argument. `every` passes its channel here.
 * @returns {Boolean|undefined} - Returns true if all values returned are true or false if one value returns false; undefined when source is null or undefined.
 *
 * @example
 * import { forOfEvery, assert } from 'Acid';
 * assert(forOfEvery([true, true, true], (item) => item), true);
 * assert(forOfEvery([true, false, true], (item) => item), false);
 * assert(forOfEvery(null), undefined);
 *
 * @example
 * import { forOfEvery, assert } from 'Acid';
 * function isPositive(item) {
 * 	return item > 0;
 * }
 * assert(forOfEvery(new Uint8Array([1, 2]), isPositive), true);
 * assert(forOfEvery(new Uint8Array([1, 0]), isPositive), false);
 * class TagSet extends Set {}
 * assert(forOfEvery(new TagSet([1, 2]), isPositive), true);
 * assert(forOfEvery(new TagSet([1, 0]), isPositive), false);
 * function valueIsHolder(item, collection, holder) {
 * 	return item === holder;
 * }
 * assert(forOfEvery(new Set([1]), valueIsHolder, 1), true);
 * assert(forOfEvery(new Set([1]), valueIsHolder, 2), false);
 */
export function forOfEvery(source, iteratee = returnValue, additionalArg) {
	if (noValue(source)) {
		return;
	}
	if (isValueCollection(source)) {
		for (const value of source) {
			const result = iteratee(value, source, additionalArg);
			if (result === false) {
				return false;
			}
		}
	} else {
		for (const [
			key,
			value,
		] of source) {
			const result = iteratee(value, key, source, additionalArg);
			if (result === false) {
				return false;
			}
		}
	}
	return true;
}
