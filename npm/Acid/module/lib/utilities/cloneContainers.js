import { assignOwnProperty } from '../internal/writeResult.js';
import { keys } from '../objects/keys.js';
import { isArray } from '../types/isArray.js';
import { isMap } from '../types/isMap.js';
import { isObject } from '../types/isObject.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { isSet } from '../types/isSet.js';
/**
 * Clone arrays and plain objects. A new Map or Set keeps the same entries.
 * Functions, dates, regexes, typed arrays, and class instances are returned as themselves.
 *
 * @function cloneContainers
 * @category utility
 * @param {*} value - Value to clone.
 * @returns {*} - A container the caller owns, or `value` when it is not one.
 *
 * @example
 * import { cloneContainers, assert } from 'Acid';
 * function readValue() {
 * 	return 1;
 * }
 * assert(cloneContainers(readValue) === readValue, true);
 * class Box {
 * 	constructor() {
 * 		this.n = 1;
 * 	}
 * }
 * const box = new Box();
 * assert(cloneContainers(box) === box, true);
 * const source = [1, { a: 2 }];
 * const cloned = cloneContainers(source);
 * assert(cloned, [1, { a: 2 }]);
 * assert(cloned === source, false);
 * assert(cloned[1] === source[1], false);
 * const entry = { a: 1 };
 * const sourceMap = new Map([['k', entry]]);
 * const clonedMap = cloneContainers(sourceMap);
 * assert(clonedMap === sourceMap, false);
 * assert(clonedMap.get('k') === entry, true);
 *
 * @example
 * import { cloneContainers, assert } from 'Acid';
 * const pollutedSource = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
 * const clonedPolluted = cloneContainers(pollutedSource);
 * assert(Object.getPrototypeOf(clonedPolluted) === Object.prototype, true);
 * assert(Object.hasOwn(clonedPolluted, '__proto__'), true);
 * assert(clonedPolluted.polluted, undefined);
 */
export function cloneContainers(value) {
	if (isObject(value) === false) {
		return value;
	}
	if (isArray(value)) {
		const clonedItems = new Array(value.length);
		const itemCount = value.length;
		for (let index = 0; index < itemCount; index++) {
			clonedItems[index] = cloneContainers(value[index]);
		}
		return clonedItems;
	}
	if (isMap(value)) {
		return new Map(value);
	}
	if (isSet(value)) {
		return new Set(value);
	}
	if (isPlainObject(value)) {
		const clonedObject = {};
		const objectKeys = keys(value);
		const keyCount = objectKeys.length;
		for (let index = 0; index < keyCount; index++) {
			const key = objectKeys[index];
			assignOwnProperty(clonedObject, key, cloneContainers(value[key]));
		}
		return clonedObject;
	}
	return value;
}
