import { assignOwnProperty } from '../internal/writeResult.js';
import { isArray } from '../types/isArray.js';
import { noValue } from '../types/noValue.js';
/**
 * Parses a query string (with or without a leading '?') into a flat object.
 * Repeated keys become arrays. Values are URI-decoded.
 *
 * @function parseQuery
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {String} [source=location.search] - Query string. Defaults to current location.search when in a browser.
 * @returns {Object} - Plain object of query parameters.
 *
 * @example
 * import { parseQuery, assert } from 'Acid';
 * assert(parseQuery('?a=1&b=2'), {a: '1', b: '2'});
 *
 * @example
 * import { parseQuery, assert } from 'Acid';
 * assert(parseQuery('?constructor=1&toString=2&a=1&a=2'), {constructor: '1', toString: '2', a: ['1', '2']});
 * const result = parseQuery('?__proto__=x');
 * assert(Object.getPrototypeOf(result) === Object.prototype, true);
 * assert(Object.hasOwn(result, '__proto__'), true);
 * assert(result['__proto__'], 'x');
 */
export function parseQuery(source) {
	const input = source ?? globalThis.location?.search ?? '';
	const result = {};
	const params = new URLSearchParams(input.startsWith('?') ? input.slice(1) : input);
	for (const [
		key,
		value,
	] of params) {
		if (Object.hasOwn(result, key)) {
			const existing = result[key];
			assignOwnProperty(result, key, isArray(existing) ? [...existing, value] : [existing, value]);
		} else {
			assignOwnProperty(result, key, value);
		}
	}
	return result;
}
/**
 * Serializes a flat object to a query string. Array values become repeated keys.
 * Skips null/undefined values. Does not include a leading '?'.
 *
 * @function stringifyQuery
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {Object} source - Object of query parameters.
 * @returns {String} - URL-encoded query string.
 *
 * @example
 * import { stringifyQuery, assert } from 'Acid';
 * assert(stringifyQuery({a: 1, b: [2, 3]}), 'a=1&b=2&b=3');
 */
export function stringifyQuery(source) {
	const params = new URLSearchParams();
	const keys = Object.keys(source);
	const keysLength = keys.length;
	for (let index = 0; index < keysLength; index++) {
		const key = keys[index];
		const value = source[key];
		if (noValue(value)) {
			continue;
		}
		if (isArray(value)) {
			const valueLength = value.length;
			for (let valueIndex = 0; valueIndex < valueLength; valueIndex++) {
				params.append(key, value[valueIndex]);
			}
		} else {
			params.append(key, value);
		}
	}
	return params.toString();
}
