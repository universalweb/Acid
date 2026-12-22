import { everyArray } from '../arrays/every.js';
import { isUnkeyed } from '../internal/isUnkeyed.js';
import { get } from '../utilities/get.js';
import { toPath } from '../utilities/toPath.js';
const hasOwn = Object.hasOwn;
function hasKeyPath(source, property) {
	const pathArray = toPath(property);
	if (pathArray.length === 1) {
		return hasOwn(source, property);
	}
	const lastPath = pathArray.pop();
	const initialPathObject = get(pathArray, source);
	if (initialPathObject) {
		return hasOwn(initialPathObject, lastPath);
	}
	return false;
}
function matchKeyPath(property, index, properties, propertyCount, source) {
	return hasKeyPath(source, property);
}
/**
 * Checks to see if an object has all of the given property names.
 *
 * @function hasKeys
 * @category object
 * @type {Function}
 * @param {Object} source - Source object to check for keys.
 * @param {...String} properties - List of strings to check.
 * @returns {Boolean|undefined} - Returns true or false.
 *
 * @example
 * import { hasKeys, assert } from 'Acid';
 * assert(hasKeys({a: {b: { c: 1}}}, 'a', 'a.b', 'a.b.c'), true);
 *
 * @example
 * import { hasKeys, assert } from 'Acid';
 * assert(hasKeys({ a: { b: 1 } }, 'a.b'), true);
 * assert(hasKeys({ a: { b: 1 } }, 'a.c'), false);
 * assert(hasKeys(null, 'a'), false);
 * assert(hasKeys({}), true);
 * assert(hasKeys({ a: 1 }, 'a'), true);
 */
export function hasKeys(source, ...properties) {
	if (isUnkeyed(source)) {
		return false;
	}
	return everyArray(properties, matchKeyPath, source);
}
/**
 * Checks to see if an object has any of the given property names.
 *
 * @function hasAnyKeys
 * @category object
 * @type {Function}
 * @param {Object} source - Source object to check for keys.
 * @param {Array} properties - List of strings to check.
 * @returns {Boolean} - Returns true or false. Nullish, symbol, and bigint sources return false.
 *
 * @example
 * import { hasAnyKeys, assert } from 'Acid';
 * assert(hasAnyKeys({a: {b: { yes : 1}}}, 'no', 'nope', 'a.b.yes'), true);
 * assert(hasAnyKeys({a: {b: { yes : 1}}}, 'no', 'nope', 'a.b.noped'), false);
 *
 * @example
 * import { hasAnyKeys, assert } from 'Acid';
 * assert(hasAnyKeys({ a: { b: 1 } }, 'a.b'), true);
 * assert(hasAnyKeys({ a: { b: 1 } }, 'a.c'), false);
 * assert(hasAnyKeys({ '': 1 }, ''), true);
 *
 * @example
 * import { hasAnyKeys, assert } from 'Acid';
 * assert(hasAnyKeys(null, 'a'), false);
 * assert(hasAnyKeys(undefined, 'a'), false);
 */
export function hasAnyKeys(source, ...properties) {
	if (isUnkeyed(source)) {
		return false;
	}
	const propertyCount = properties.length;
	for (let index = 0; index < propertyCount; index++) {
		if (hasKeyPath(source, properties[index])) {
			return true;
		}
	}
	return false;
}
