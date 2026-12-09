/**
 * Checks if the value is a Date.
 *
 * @function isDate
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isDate, assert } from '@universalweb/acid';
 * assert(isDate(new Date()), true);
 * assert([new Date(), null].filter(isDate).length, 1);
 *
 * @example
 * import { isDate, assert } from '@universalweb/acid';
 * class LocalDate extends Date {}
 * assert(isDate(new LocalDate()), true);
 * assert(isDate({ constructor: Date }), false);
 */
export function isDate(source) {
	return source instanceof Date;
}
