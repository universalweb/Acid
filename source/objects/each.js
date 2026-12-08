import { hasValue } from '../types/hasValue.js';
import { keys } from './keys.js';
/**
 * Iterates through the given object.
 *
 * @function eachObject
 * @category object
 * @type {Function}
 * @param {Object|Function} source - Object that will be looped through.
 * @param {Function} iteratee - Transformation function which is passed item, key, calling object, key count, and array of keys.
 * @param {*} thisCall - An object to be given each time to the iteratee.
 * @param {*} additionalArg - An object to be given each time to the iteratee.
 * @returns {Object|Function|undefined} - Returns the calling object.
 *
 * @example
 * import { eachObject, assert } from '@universalweb/acid';
 * assert(eachObject({a: 1, b: 2, c: 3}, (item) => {
 *   console.log(item);
 * }), {a: 1, b: 2, c: 3});
 *
 * @example
 * import { eachObject, assert } from '@universalweb/acid';
 * const calls = [];
 * function recordCall(item, key, source, propertyCount, objectKeys, additionalArg) {
 * 	calls.push([item, key, source[key], propertyCount, objectKeys.join(), additionalArg, this.tag].join());
 * }
 * eachObject({ a: 1 }, recordCall, { tag: 'bound' }, 'extra');
 * assert(calls, ['1,a,1,1,a,extra,bound']);
 * assert(eachObject(null, recordCall), undefined);
 */
export function eachObject(source, iteratee, thisCall, additionalArg) {
	if (!source) {
		return;
	}
	const objectKeys = keys(source);
	const propertyCount = objectKeys.length;
	if (hasValue(thisCall)) {
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			iteratee.call(thisCall, source[key], key, source, propertyCount, objectKeys, additionalArg);
		}
	} else {
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			iteratee(source[key], key, source, propertyCount, objectKeys, additionalArg);
		}
	}
	return source;
}

