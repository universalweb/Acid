/**
 * Checks if the value is a number.
 *
 * @function isNumber
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isNumber, assert } from 'Acid';
 * assert(isNumber(1), true);
 * assert(isNumber(NaN), true);
 * assert(isNumber(new Number(1)), false);
 * assert(isNumber({ constructor: Number }), false);
 * assert(isNumber('1'), false);
 * assert([1, null].filter(isNumber).length, 1);
 */
export function isNumber(source) {
	return typeof source === 'number';
}
/**
 * Checks if the value is not a number.
 *
 * @function isNotNumber
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isNotNumber, assert } from 'Acid';
 * assert(isNotNumber(1), false);
 */
export function isNotNumber(source) {
	return !isNumber(source);
}
