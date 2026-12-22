import { assignOwnProperty } from '../internal/writeResult.js';
import { keys } from './keys.js';
/**
 * Returns a new object where each key is transformed by the iteratee.
 *
 * @function mapKeys
 * @category object
 * @type {Function}
 * @param {Object} source - Source object.
 * @param {Function} iteratee - Receives (value, key, source) and returns the new key.
 * @returns {Object} - New object with transformed keys.
 *
 * @example
 * import { mapKeys, assert } from 'Acid';
 * assert(mapKeys({a: 1}, (value, key) => key.toUpperCase()), {A: 1});
 *
 * @example
 * import { mapKeys, assert } from 'Acid';
 * function keepKey(value, key) {
 * 	return key;
 * }
 * const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
 * const result = mapKeys(source, keepKey);
 * assert(Object.getPrototypeOf(result) === Object.prototype, true);
 * assert(Object.hasOwn(result, '__proto__'), true);
 * assert(result.polluted, undefined);
 */
export function mapKeys(source, iteratee) {
	const result = {};
	const sourceKeys = keys(source);
	const sourceKeyCount = sourceKeys.length;
	for (let index = 0; index < sourceKeyCount; index++) {
		const key = sourceKeys[index];
		const value = source[key];
		assignOwnProperty(result, iteratee(value, key, source), value);
	}
	return result;
}
