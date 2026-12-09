import { mapArray } from '../arrays/map.js';
import { isArray } from '../types/isArray.js';
import { isFunction } from '../types/isFunction.js';
import { isNumber } from '../types/isNumber.js';
import { isRegex } from '../types/isRegex.js';
import { isString } from '../types/isString.js';
import { filterObject } from './filter.js';
function omitListedKey(item, key, results, source, propertyCount, objectKeys, additionalArg) {
	return !additionalArg.has(key);
}
function omitPatternKey(item, key, results, source, propertyCount, objectKeys, additionalArg) {
	return !additionalArg.test(key);
}
function omitExactKey(item, key, results, source, propertyCount, objectKeys, additionalArg) {
	return key !== additionalArg;
}
function omitRejectedKey(item, key, results, source, propertyCount, objectKeys, additionalArg) {
	return !additionalArg(item, key);
}
/**
 * Returns a clone of the given object without the given properties.
 *
 * @function omit
 * @category object
 * @type {Function}
 * @param {Object} source - Object from which keys are extracted.
 * @param {Array|RegExp|String|Number|Function} blacklist - Keys to omit (an array matches whole keys), a RegExp tested against each key, a single key, or a predicate.
 * @returns {Object|undefined} - A new object with the removed.
 *
 * @example
 * import { omit, assert } from '@universalweb/acid';
 * assert(omit({a:1, b:2}, ['a']), {b:2});
 * assert(omit({a:1, b:2}, 'a'), {b:2});
 * assert(omit({1:'test', b:2}, 1), {b:2});
 * assert(omit({a: 1, ab: 2}, ['a']), {ab: 2});
 * assert(omit({'a.b': 1, axb: 2}, ['a.b']), {axb: 2});
 * assert(omit({1: 'x', 10: 'y'}, [1]), {10: 'y'});
 */
export function omit(source, blacklist) {
	if (!source) {
		return {};
	}
	if (isArray(blacklist)) {
		const blacklistKeys = new Set(mapArray(blacklist, String));
		return filterObject(source, omitListedKey, {}, blacklistKeys);
	}
	if (isRegex(blacklist)) {
		return filterObject(source, omitPatternKey, {}, blacklist);
	}
	if (isString(blacklist)) {
		return filterObject(source, omitExactKey, {}, blacklist);
	}
	if (isNumber(blacklist)) {
		return filterObject(source, omitExactKey, {}, blacklist.toString());
	}
	if (isFunction(blacklist)) {
		return filterObject(source, omitRejectedKey, {}, blacklist);
	}
	return {
		...source,
	};
}

