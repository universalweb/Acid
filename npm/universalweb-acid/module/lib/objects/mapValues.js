import { assignOwnProperty } from '../internal/writeResult.js';
import { keys } from './keys.js';
/**
 * Returns a new object where each value is transformed by the iteratee. Keys are preserved.
 *
 * @function mapValues
 * @category object
 * @type {Function}
 * @param {Object} source - Source object.
 * @param {Function} iteratee - Receives (value, key, source) and returns the new value.
 * @returns {Object} - New object with transformed values.
 *
 * @example
 * import { mapValues, assert } from 'Acid';
 * assert(mapValues({a: 1, b: 2}, (value) => value * 10), {a: 10, b: 20});
 *
 * @example
 * import { mapValues, returnValue, assert } from 'Acid';
 * const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
 * const result = mapValues(source, returnValue);
 * assert(Object.getPrototypeOf(result) === Object.prototype, true);
 * assert(Object.hasOwn(result, '__proto__'), true);
 * assert(result.polluted, undefined);
 */
export function mapValues(source, iteratee) {
	const result = {};
	const sourceKeys = keys(source);
	const sourceKeyCount = sourceKeys.length;
	for (let index = 0; index < sourceKeyCount; index++) {
		const key = sourceKeys[index];
		assignOwnProperty(result, key, iteratee(source[key], key, source));
	}
	return result;
}
