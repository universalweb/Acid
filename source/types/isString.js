/**
 * Checks if the value is a string.
 *
 * @function isString
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isString, assert } from 'Acid';
 * assert(isString('hello'), true);
 * assert(isString('a'), true);
 * assert(isString(new String('a')), false);
 * assert(isString({ constructor: String }), false);
 * assert(isString(Object.create(String.prototype)), false);
 * assert(['hello', 1].filter(isString).length, 1);
 * assert(isString(1), false);
 */
export function isString(source) {
	return typeof source === 'string';
}
/**
 * Checks if the value is not a string.
 *
 * @function isNotString
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isNotString, assert } from 'Acid';
 * assert(isNotString(1), true);
 * assert(isNotString('hello'), false);
 */
export function isNotString(source) {
	return !isString(source);
}
