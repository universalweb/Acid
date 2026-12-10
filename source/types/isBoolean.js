/**
 * Checks if the value is a Boolean.
 *
 * @function isBoolean
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isBoolean, assert } from 'Acid';
 * assert(isBoolean(true), true);
 * assert(isBoolean(false), true);
 * assert(isBoolean(new Boolean(false)), false);
 * assert(isBoolean({ constructor: Boolean }), false);
 * assert([true, null].filter(isBoolean).length, 1);
 */
export function isBoolean(source) {
	return typeof source === 'boolean';
}
