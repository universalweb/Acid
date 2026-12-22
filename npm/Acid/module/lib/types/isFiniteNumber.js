/**
 * True for a finite number. A numeric string is false. NaN and Infinity are false.
 *
 * @function isFiniteNumber
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `Number.isFinite(source)` is true.
 *
 * @example
 * import { isFiniteNumber, assert } from 'Acid';
 * assert(isFiniteNumber(1), true);
 * assert(isFiniteNumber(NaN), false);
 * assert(isFiniteNumber(Infinity), false);
 * assert(isFiniteNumber('1'), false);
 * assert(isFiniteNumber(new Number(1)), false);
 */
export function isFiniteNumber(source) {
	return Number.isFinite(source);
}
