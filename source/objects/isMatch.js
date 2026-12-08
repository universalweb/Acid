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
 * import { assert, isMatchObject } from '@universalweb/acid';
 * assert(isMatchObject({a: 1}, {a: 1}), true);
 *
 * @example
 * import { isMatchObject, assert } from '@universalweb/acid';
 * assert(isMatchObject({}, {}), true);
 */
export function isMatchObject(source, target) {
	if (source === target) {
		return true;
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

