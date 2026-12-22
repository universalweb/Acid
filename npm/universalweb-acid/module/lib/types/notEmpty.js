import { objectSize } from '../objects/size.js';
import { hasLength } from '../utilities/hasLength.js';
import { hasValue } from './hasValue.js';
import { isArray } from './isArray.js';
import { isPlainObject } from './isPlainObject.js';
import { isString } from './isString.js';
/**
 * Checks if the value is not empty: a string or array with items, a plain object with keys, or any other value that is not null or undefined.
 *
 * @function notEmpty
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { notEmpty, assert } from 'Acid';
 * assert(notEmpty([1]), true);
 */
export function notEmpty(source) {
	if (isString(source) || isArray(source)) {
		return hasLength(source);
	} else if (isPlainObject(source)) {
		return objectSize(source) > 0;
	}
	return hasValue(source);
}
