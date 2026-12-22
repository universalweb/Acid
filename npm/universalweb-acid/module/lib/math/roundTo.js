const {
	round,
	floor,
	ceil,
} = Math;
// Moves the decimal point through the exponent text, so 1.005 shifts to 100.5 exactly instead of 1.005 * 100 = 100.49999.
function shiftDecimal(value, places) {
	const [
		mantissa,
		exponent = '0',
	] = String(value).split('e');
	return Number(`${mantissa}e${Number(exponent) + places}`);
}
function withPrecision(method, value, decimals) {
	if (!decimals || !Number.isFinite(value)) {
		return method(value);
	}
	return shiftDecimal(method(shiftDecimal(value, decimals)), -decimals);
}
/**
 * Rounds a number to the given number of decimals.
 *
 * @function roundTo
 * @category math
 * @type {Function}
 * @param {Number} value - The number to round.
 * @param {Number} [decimals=0] - The number of decimals to round to.
 * @returns {Number} - Returns the rounded number.
 *
 * @example
 * import { roundTo, assert } from 'Acid';
 * assert(roundTo(1.2345, 2), 1.23);
 *
 * @example
 * import { roundTo, assert } from 'Acid';
 * assert(roundTo(1.005, 2), 1.01);
 * assert(roundTo(1234.5678, -2), 1200);
 * assert(roundTo(1e-7, 8), 1e-7);
 * assert(roundTo(Infinity, 2), Infinity);
 */
export function roundTo(value, decimals = 0) {
	return withPrecision(round, value, decimals);
}
/**
 * Floors a number to the given number of decimals.
 *
 * @function floorTo
 * @category math
 * @type {Function}
 * @param {Number} value - The number to floor.
 * @param {Number} [decimals=0] - The number of decimals to floor to.
 * @returns {Number} - Returns the floored number.
 *
 * @example
 * import { floorTo, assert } from 'Acid';
 * assert(floorTo(1.99, 1), 1.9);
 *
 * @example
 * import { floorTo, assert } from 'Acid';
 * assert(floorTo(4.35, 2), 4.35);
 * assert(floorTo(1.1, 1), 1.1);
 */
export function floorTo(value, decimals = 0) {
	return withPrecision(floor, value, decimals);
}
/**
 * Ceils a number to the given number of decimals.
 *
 * @function ceilTo
 * @category math
 * @type {Function}
 * @param {Number} value - The number to ceil.
 * @param {Number} [decimals=0] - The number of decimals to ceil to.
 * @returns {Number} - Returns the ceiled number.
 *
 * @example
 * import { ceilTo, assert } from 'Acid';
 * assert(ceilTo(1.21, 1), 1.3);
 *
 * @example
 * import { ceilTo, assert } from 'Acid';
 * assert(ceilTo(1.1, 1), 1.1);
 */
export function ceilTo(value, decimals = 0) {
	return withPrecision(ceil, value, decimals);
}
