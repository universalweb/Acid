import { everyArray } from '../arrays/every.js';
import { everyObject } from '../objects/every.js';
import { keys } from '../objects/keys.js';
import { isArray } from '../types/isArray.js';
import { isFunction } from '../types/isFunction.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { isRegex } from '../types/isRegex.js';
import { isString } from '../types/isString.js';
import { noValue } from '../types/noValue.js';
import { every } from './every.js';
// The channel is the last argument. Object loops pass it sixth, array loops fifth, and for-of after the entry.
function containedInHolder(item, second, third, fourth, fifth, sixth) {
	const holder = sixth ?? fifth ?? fourth ?? third ?? second;
	return has(holder, item);
}
function itemMatchesRegex(item) {
	return this.test(item);
}
function propertyMatches(item, key, searchObject, propertyCount, objectKeys, additionalArg) {
	return additionalArg[key] === item;
}
/**
 * Checks if an object contains something. For basic searches.
 *
 * @function has
 * @category utility
 * @param {Array|String|Object} source - Object to be checked.
 * @param {String|Array|Function|RegExp} search - Object that is being searched for.
 * @param {Number} position - Index at which to start searching.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { has, assert } from 'Acid';
 * assert(has('Hello World', 'Hello'), true);
 * assert(has(['Hello', 'World'], 'Hello'), true);
 *
 * @example
 * import { has, assert } from 'Acid';
 * assert(has('abc', []), true);
 * assert(has('Hello World', { greeting: 'Hello', place: 'World' }), true);
 * assert(has('Hello', { missing: 'World' }), false);
 * assert(has('ab', new Set(['a', 'b'])), true);
 * assert(has('ab', new Set(['a', 'z'])), false);
 * assert(has('ab', new Map([[1, 'a'], [2, 'b']])), true);
 * assert(has('ab', new Map([[1, 'z']])), false);
 * assert(has(['Hello', 'World'], /Hello/), true);
 * assert(has(['Hello', 'World'], /nope/), false);
 * assert(has({ a: 1, b: 2 }, { a: 1 }), true);
 * assert(has({ a: 1 }, { a: 2 }), false);
 */
export function has(source, search, position) {
	if (noValue(source) || noValue(search)) {
		return false;
	}
	if (source === search) {
		return true;
	}
	if (isString(source)) {
		if (isString(search)) {
			return source.includes(search, position);
		}
		if (isRegex(search)) {
			return search.test(source);
		}
		if (isFunction(search)) {
			return search(source);
		}
		if (isArray(search)) {
			return everyArray(search, containedInHolder, source);
		}
		return every(search, containedInHolder, source);
	}
	if (isArray(source)) {
		if (isRegex(search)) {
			return source.some(itemMatchesRegex, search);
		}
		if (isFunction(search)) {
			return source.some(search);
		}
		if (isArray(search)) {
			return everyArray(search, containedInHolder, source);
		}
		return source.includes(search, position);
	}
	if (isPlainObject(source)) {
		const sourceKeys = keys(source);
		const sourceKeyCount = sourceKeys.length;
		if (isRegex(search)) {
			for (let index = 0; index < sourceKeyCount; index++) {
				if (search.test(source[sourceKeys[index]])) {
					return true;
				}
			}
			return false;
		}
		if (isFunction(search)) {
			for (let index = 0; index < sourceKeyCount; index++) {
				const key = sourceKeys[index];
				if (search(source[key], key, source)) {
					return true;
				}
			}
			return false;
		}
		if (isPlainObject(search)) {
			return everyObject(search, propertyMatches, source);
		}
		for (let index = 0; index < sourceKeyCount; index++) {
			if (source[sourceKeys[index]] === search) {
				return true;
			}
		}
		return false;
	}
	return false;
}
