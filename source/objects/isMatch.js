import { noValue } from '../types/noValue.js';
import { keys } from './keys.js';
/**
 * Performs a shallow strict comparison between two objects.
 *
 * @function isMatchObject
 * @type {Function}
 * @category object
 * @param {Object} source - Source object.
 * @param {Object} target - Object to compare to source.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { assert, isMatchObject } from 'Acid';
 * assert(isMatchObject({a: 1}, {a: 1}), true);
 *
 * @example
 * import { isMatchObject, assert } from 'Acid';
 * assert(isMatchObject({}, {}), true);
 *
 * @example
 * import { isMatchObject, assert } from 'Acid';
 * assert(isMatchObject(null, {}), false);
 * assert(isMatchObject({}, undefined), false);
 * assert(isMatchObject(null, null), true);
 */
export function isMatchObject(source, target) {
	if (source === target) {
		return true;
	}
	if (noValue(source) || noValue(target)) {
		return false;
	}
	const sourceKeys = keys(source);
	const targetKeys = keys(target);
	const keyCount = sourceKeys.length;
	if (keyCount !== targetKeys.length) {
		return false;
	}
	for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
		const key = sourceKeys[keyIndex];
		if (source[key] !== target[key]) {
			return false;
		}
	}
	return true;
}

