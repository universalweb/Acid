import { assignOwnProperty } from '../internal/writeResult.js';
import { keys } from '../objects/keys.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { isTruthy } from '../types/isTruthy.js';
import { noValue } from '../types/noValue.js';
/**
 * Creates an array with all isFalsy values removed. The values false, null, 0, "", undefined, and NaN are isFalsy.
 *
 * @function compact
 * @category utility
 * @type {Function}
 * @param {Array|Object} source - Array or Object to be compacted.
 * @returns {Array|Object} - A new object or array containing the filtered values. A nullish source returns an empty array.
 *
 * @example
 * import { compact, assert } from 'Acid';
 * assert(compact([1,'B', 'Cat', false, null, 0 , '', undefined, NaN]), [1, 'B', 'Cat']);
 *
 * @example
 * import { compact, assert } from 'Acid';
 * assert(compact(null), []);
 * assert(compact(undefined), []);
 *
 * @example
 * import { compact, assert } from 'Acid';
 * const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
 * const result = compact(source);
 * assert(Object.getPrototypeOf(result) === Object.prototype, true);
 * assert(Object.hasOwn(result, '__proto__'), true);
 * assert(result.polluted, undefined);
 */
export function compact(source) {
	if (noValue(source)) {
		return [];
	}
	if (isPlainObject(source)) {
		const sourceKeys = keys(source);
		const sourceKeysLength = sourceKeys.length;
		const targetObject = {};
		for (let index = 0; index < sourceKeysLength; index++) {
			const keyName = sourceKeys[index];
			const item = source[keyName];
			if (isTruthy(item)) {
				assignOwnProperty(targetObject, keyName, item);
			}
		}
		return targetObject;
	}
	return source.filter(Boolean);
}

