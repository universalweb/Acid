import { keys } from '../objects/keys.js';
import { isArray } from '../types/isArray.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { equalLeaf } from './equalLeaf.js';
function arraysMatch(source, target) {
	const itemCount = source.length;
	if (itemCount !== target.length) {
		return false;
	}
	for (let index = 0; index < itemCount; index++) {
		if (isEqualPlain(source[index], target[index]) === false) {
			return false;
		}
	}
	return true;
}
function plainObjectsMatch(source, target) {
	const sourceKeys = keys(source);
	const keyCount = sourceKeys.length;
	if (keyCount !== keys(target).length) {
		return false;
	}
	for (let index = 0; index < keyCount; index++) {
		const key = sourceKeys[index];
		if (Object.hasOwn(target, key) === false || isEqualPlain(source[key], target[key]) === false) {
			return false;
		}
	}
	return true;
}
/**
 * Deep-compare arrays and plain objects with the `isEqual` leaf.
 * Dates, maps, sets, and class instances match only by `===`.
 *
 * @function isEqualPlain
 * @category utility
 * @param {*} source - Source value.
 * @param {*} target - Value to be compared.
 * @returns {Boolean} - True when the two values match.
 *
 * @example
 * import { isEqualPlain, assert } from 'Acid';
 * assert(isEqualPlain(NaN, NaN), true);
 * assert(isEqualPlain([NaN], [NaN]), true);
 * assert(isEqualPlain({ a: NaN }, { a: NaN }), true);
 * assert(isEqualPlain(0, -0), true);
 * assert(isEqualPlain({ a: [1] }, { a: [1] }), true);
 * assert(isEqualPlain(new Date(0), new Date(0)), false);
 * assert(isEqualPlain(new Set([1]), new Set([1])), false);
 * const sameDate = new Date(0);
 * assert(isEqualPlain(sameDate, sameDate), true);
 */
export function isEqualPlain(source, target) {
	if (equalLeaf(source, target)) {
		return true;
	}
	if (isArray(source) && isArray(target)) {
		return arraysMatch(source, target);
	}
	if (isPlainObject(source) && isPlainObject(target)) {
		return plainObjectsMatch(source, target);
	}
	return false;
}
