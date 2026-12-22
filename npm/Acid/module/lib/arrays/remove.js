import { isArray } from '../types/isArray.js';
/**
 * Removes all occurrences of the passed in items from the array and returns the array. This mutates the given array. Clone the array if you desire to avoid mutation.
 *
 * @function remove
 * @category array
 * @param {Array} array - Array to be mutated.
 * @param {*|Array} removeThese - Items to remove from the array. An array is a set of values; anything else is one value.
 * @returns {Array} - The array this method was called on.
 *
 * @example
 * import { remove, assert } from 'Acid';
 * assert(remove([1, 2, 3, 3, 4, 3, 5], [1]), [2, 3, 3, 4, 3, 5]);
 * @example
 * import { remove, assert } from 'Acid';
 * assert(remove([3, 3, 4, 5], [3, 4]), [5]);
 *
 * @example
 * import { remove, assert } from 'Acid';
 * const kept = [1, 2, 3];
 * assert(remove(kept, [9]) === kept, true);
 * assert(remove([1, 2, 3], [1]), [2, 3]);
 * assert(remove([1, 2, 3], [3]), [1, 2]);
 * assert(remove([1, 1], [1]), []);
 * assert(remove([1, 2], [9]), [1, 2]);
 * assert(remove([1, 1, 2, 1], [1]), [2]);
 *
 * @example
 * import { remove, assert } from 'Acid';
 * assert(remove(['a', 'ab', 'c'], 'ab'), ['a', 'c']);
 * assert(remove([1, 2, 3], 2), [1, 3]);
 */
export function remove(array, removeThese) {
	const removals = isArray(removeThese) ? new Set(removeThese) : new Set([removeThese]);
	const arrayLength = array.length;
	let writeIndex = 0;
	for (let index = 0; index < arrayLength; index++) {
		const item = array[index];
		if (removals.has(item)) {
			continue;
		}
		array[writeIndex] = item;
		writeIndex++;
	}
	array.length = writeIndex;
	return array;
}
/**
 * Removes items that pass the method's test. This mutates the given array. Clone the array if you desire to avoid mutation.
 *
 * @function removeBy
 * @category array
 * @param {Array} source - Array to be mutated.
 * @param {Function} iteratee - Function used to check object. Return true to remove the value.
 * @returns {Array} - The array this method was called on.
 *
 * @example
 * import { removeBy, assert } from 'Acid';
 * assert(removeBy([1, 2, 3, 3, 4, 3, 5], (item) => { return Boolean(item % 2); }), [2, 4]);
 *
 * @example
 * import { removeBy, assert } from 'Acid';
 * const isOne = (item) => { return item === 1; };
 * const isThree = (item) => { return item === 3; };
 * const dropAll = () => { return true; };
 * const dropNone = () => { return false; };
 * const kept = [1, 2, 3];
 * assert(removeBy(kept, dropNone) === kept, true);
 * assert(removeBy([1, 2, 3], isOne), [2, 3]);
 * assert(removeBy([1, 2, 3], isThree), [1, 2]);
 * assert(removeBy([1, 1], dropAll), []);
 * assert(removeBy([1, 2], dropNone), [1, 2]);
 * assert(removeBy([1, 1, 2, 1], isOne), [2]);
 */
export function removeBy(source, iteratee) {
	const sourceLength = source.length;
	let writeIndex = 0;
	for (let index = 0; index < sourceLength; index++) {
		const item = source[index];
		// writeIndex is the index after earlier removals, the same index the splice loop passed.
		if (iteratee(item, writeIndex)) {
			continue;
		}
		source[writeIndex] = item;
		writeIndex++;
	}
	source.length = writeIndex;
	return source;
}

