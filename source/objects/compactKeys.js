import { hasValue } from '../types/hasValue.js';
import { keys } from './keys.js';
/**
 * Extracts all keys from an object whose values are not null or undefined.
 *
 * @function compactKeys
 * @category object
 * @type {Function}
 * @param {Object} object - Object from which keys are extracted.
 * @returns {Array} - Returns an array of key values.
 *
 * @example
 * import { compactKeys, assert } from '@universalweb/acid';
 * assert(compactKeys({a: 1, b: 0, c: undefined, d: false, e: null}), ['a', 'b', 'd']);
 */
export function compactKeys(object) {
	const compactedKeys = [];
	if (!object) {
		return compactedKeys;
	}
	const sourceKeys = keys(object);
	const keyCount = sourceKeys.length;
	for (let index = 0; index < keyCount; index++) {
		const key = sourceKeys[index];
		if (hasValue(object[key])) {
			compactedKeys.push(key);
		}
	}
	return compactedKeys;
}

