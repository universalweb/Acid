import { isNumber } from '../types/isNumber.js';
/**
 * Constrains a number to lie within an inclusive range.
 * A non-number or NaN returns NaN. Infinity moves to the nearer bound.
 *
 * @function clamp
 * @category math
 * @type {Function}
 * @param {Number} value - The number to clamp.
 * @param {Number} lower - The lower bound (inclusive).
 * @param {Number} upper - The upper bound (inclusive).
 * @returns {Number} - Returns the clamped value.
 *
 * @example
 * import { clamp, assert } from 'Acid';
 * assert(clamp(15, 0, 10), 10);
 * assert(clamp(-5, 0, 10), 0);
 * assert(clamp(5, 0, 10), 5);
 * assert(clamp(12, 0, 10), 10);
 * assert(clamp(NaN, 0, 10), NaN);
 * assert(clamp('5', 0, 10), NaN);
 * assert(clamp('12', 0, 10), NaN);
 * assert(clamp(Infinity, 0, 10), 10);
 */
export function clamp(value, lower, upper) {
	const valueIsNumber = isNumber(value) && Number.isNaN(value) === false;
	const lowerIsNumber = isNumber(lower) && Number.isNaN(lower) === false;
	const upperIsNumber = isNumber(upper) && Number.isNaN(upper) === false;
	if (valueIsNumber === false || lowerIsNumber === false || upperIsNumber === false) {
		return NaN;
	}
	if (value < lower) {
		return lower;
	}
	if (value > upper) {
		return upper;
	}
	return value;
}
