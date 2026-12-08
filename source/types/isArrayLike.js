import { keys } from '../objects/keys.js';
import { isArray } from './isArray.js';
import { isFunction } from './isFunction.js';
import { isNumber } from './isNumber.js';
import { isTypedArray } from './isTypedArray.js';
import { noValue } from './noValue.js';
const canonicalIndexRegex = /^(?:0|[1-9]\d*)$/;
/**
 * Checks if an object has a .length property that's greater than or equal to 0 & is not a function. If strict is enabled it will check to see if there is an item returned in range of the number returned bu the length property.
 *
 * @function isArrayLike
 * @category type
 * @param {*} source - Object to be checked.
 * @param {*} strictFlag - Strict flag to also check to see if keys are whole intigers greater than or equal to 0.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isArrayLike, assert } from '@universalweb/acid';
 * assert(isArrayLike([]), true);
 * assert(isArrayLike(2), false);
 *
 * @example
 * import { isArrayLike, assert } from '@universalweb/acid';
 * assert(isArrayLike({ length: 2, foo: 1, bar: 2 }, true), false);
 * assert(isArrayLike({ 0: 'a', length: 1 }, true), true);
 * assert(isArrayLike({ 1: 'b', length: 1 }, true), false);
 * assert(isArrayLike({ '01': 'a', length: 2 }, true), false);
 */
export function isArrayLike(source, strictFlag) {
	if (noValue(source) || isFunction(source)) {
		return false;
	}
	if (isArray(source) || isTypedArray(source)) {
		return true;
	}
	const sourceLength = source.length;
	if (noValue(sourceLength) || !isNumber(sourceLength) || sourceLength < 0) {
		return false;
	}
	if (strictFlag) {
		const sourceKeys = keys(source);
		if (sourceKeys) {
			const keyCount = sourceKeys.length;
			for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
				const key = sourceKeys[keyIndex];
				if (key !== 'length' && !(canonicalIndexRegex.test(key) && Number(key) < sourceLength)) {
					return false;
				}
			}
			return true;
		}
		return false;
	}
	return true;
}
