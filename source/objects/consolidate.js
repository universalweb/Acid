import { returnValue } from '../utilities/returnValue.js';
import { compactMapObject } from './compactMap.js';
/**
 * Copy the values (which are not undefined or null) of all enumerable own properties from one or more source objects to a new object. It will return a new object.
 * Sources are copied in order, so a later non-nullish value replaces an earlier one.
 *
 * @function consolidate
 * @category object
 * @param {...Object} sources - The source object(s).
 * @returns {Object} - Returns the target object.
 *
 * @example
 * import { consolidate, assert } from 'Acid';
 * assert(consolidate({b: 2}, {a: 1}), {b: 2, a: 1});
 *
 * @example
 * import { consolidate, assert } from 'Acid';
 * assert(consolidate({a: 1}, {a: null, b: undefined, c: 2}), {a: 1, c: 2});
 * const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
 * const result = consolidate(source);
 * assert(Object.getPrototypeOf(result) === Object.prototype, true);
 * assert(Object.hasOwn(result, '__proto__'), true);
 * assert(result.polluted, undefined);
 */
export function consolidate(...sources) {
	const result = {};
	const sourceCount = sources.length;
	for (let sourceIndex = 0; sourceIndex < sourceCount; sourceIndex++) {
		compactMapObject(sources[sourceIndex], returnValue, result);
	}
	return result;
}
