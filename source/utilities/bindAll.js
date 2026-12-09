import { mapArray } from '../arrays/map.js';
import { assign } from '../objects/assign.js';
import { mapObject } from '../objects/map.js';
import { hasValue } from '../types/hasValue.js';
import { isArray } from '../types/isArray.js';
import { isFunction } from '../types/isFunction.js';
function bindOrKeep(item, bindThis) {
	if (isFunction(item)) {
		return item.bind(bindThis);
	}
	return item;
}
function bindItemArray(item, index, results, source, arrayLength, additionalArg) {
	return bindOrKeep(item, additionalArg);
}
function bindItemObject(item, key, results, source, propertyCount, objectKeys, additionalArg) {
	return bindOrKeep(item, additionalArg);
}
function bindCollection(collection, bindThis) {
	if (!hasValue(collection)) {
		return;
	}
	if (isArray(collection)) {
		return mapArray(collection, bindItemArray, [], undefined, bindThis);
	}
	return mapObject(collection, bindItemObject, {}, undefined, bindThis);
}
/**
 * Loops through an object or an array and binds the given object to all functions encountered. Optionally accepts an object which to assign the newly bound functions to.
 *
 * @function bindAll
 * @category utility
 * @type {Function}
 * @param {Object|Function|Array} collection - The functions to bind.
 * @param {*} bindThis - Object to be bound to functions.
 * @param {Object|Function|Array} targetAssign - Object to assign newly bound functions to.
 * @returns {Object|Function|Array} - Returns the collection of bound functions or the assign target provided.
 *
 * @example
 * import { assert, bindAll } from '@universalweb/acid';
 * const bounded = bindAll([function () { return this;}], 'Bounded');
 * assert(bounded[0](), 'Bounded');
 */
export function bindAll(collection, bindThis, targetAssign) {
	const results = bindCollection(collection, bindThis);
	return (targetAssign) ? assign(targetAssign, results) : results;
}

