import { everyArray } from '../arrays/every.js';
import { hasValue } from '../types/hasValue.js';
import { isArray } from '../types/isArray.js';
import { isMap } from '../types/isMap.js';
import { isPrimitive } from '../types/isPrimitive.js';
import { isSet } from '../types/isSet.js';
import { toPath } from './toPath.js';
function followLink(item, index, pathArray, pathLength, cursor) {
	// A Set is the value. It is not a membership test.
	if (isSet(cursor.link)) {
		return false;
	}
	if (isMap(cursor.link)) {
		cursor.link = cursor.link.get(item);
	} else {
		cursor.link = cursor.link[item];
	}
	if (hasValue(cursor.link)) {
		return true;
	}
	// A nullish link with segments left means the path does not exist; only the last segment's own value is returned as is.
	if (index < pathLength - 1) {
		cursor.link = undefined;
	}
	return false;
}
/**
 * Returns property on an object.
 *
 * @function get
 * @category utility
 * @type {Function}
 * @param {String} propertyString - String used to retrieve properties.
 * @param {Object} target - Object which has a property retrieved from it.
 * @returns {Object} - Returns property from the given object.
 *
 * @example
 * import { get, assert } from 'Acid';
 * const objectTarget = {
 *   post: {
 *     like: ['a','b','c']
 *   }
 * };
 * assert(get('post.like[2]', objectTarget), 'c');
 * const nested = { a: { b: 2 } };
 * assert(get('a.b', nested), 2);
 * assert(get('a', null), undefined);
 * assert(get('a', 0), undefined);
 * assert(get('', nested) === nested, true);
 * assert(get([], nested) === nested, true);
 * assert(get('a', new Map([['a', 1]])), 1);
 *
 * @example
 * import { get, assert } from 'Acid';
 * assert(get('a.b', {a: null}), undefined);
 * assert(get('a.b.c', {a: {b: null}}), undefined);
 * assert(get('a', {a: null}), null);
 */
export function get(propertyString, target) {
	if (propertyString === '' || (isArray(propertyString) && propertyString.length === 0)) {
		return target;
	}
	if (isPrimitive(target)) {
		return undefined;
	}
	const cursor = {
		link: target,
	};
	const pathArray = isArray(propertyString) ? propertyString : toPath(propertyString);
	everyArray(pathArray, followLink, cursor);
	return cursor.link;
}

