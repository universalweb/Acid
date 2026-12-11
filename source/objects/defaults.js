import { assignOwnProperty } from '../internal/writeResult.js';
import { isUndefined } from '../types/isUndefined.js';
import { keys } from './keys.js';
/**
 * Returns a new object that fills missing keys on `target` from later source objects.
 * Existing own keys on `target` (other than undefined) are preserved; an inherited member such as `constructor` does not count as existing.
 *
 * @function defaults
 * @category object
 * @type {Function}
 * @param {Object} target - Object whose defined values take precedence.
 * @param {...Object} sources - Source objects providing fallback values.
 * @returns {Object} - A new object combining target with defaults.
 *
 * @example
 * import { defaults, assert } from 'Acid';
 * assert(defaults({a: 1}, {a: 2, b: 2}), {a: 1, b: 2});
 *
 * @example
 * import { defaults, assert } from 'Acid';
 * const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
 * const result = defaults({}, source);
 * assert(Object.getPrototypeOf(result) === Object.prototype, true);
 * assert(Object.hasOwn(result, '__proto__'), true);
 * assert(result.polluted, undefined);
 * assert(defaults({}, {constructor: 1}), {constructor: 1});
 */
export function defaults(target, ...sources) {
	const result = {
		...target,
	};
	const sourceCount = sources.length;
	for (let sourceIndex = 0; sourceIndex < sourceCount; sourceIndex++) {
		const source = sources[sourceIndex];
		const sourceKeys = keys(source);
		const sourceKeyCount = sourceKeys.length;
		for (let index = 0; index < sourceKeyCount; index++) {
			const key = sourceKeys[index];
			if (!Object.hasOwn(result, key) || isUndefined(result[key])) {
				assignOwnProperty(result, key, source[key]);
			}
		}
	}
	return result;
}
