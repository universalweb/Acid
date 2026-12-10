/**
 * Checks if the value is a BigInt.
 *
 * @function isBigInt
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isBigInt, assert } from 'Acid';
 * assert(isBigInt(BigInt(123)), true);
 * assert(isBigInt(1n), true);
 * assert(isBigInt(Object(1n)), false);
 * assert([BigInt(123), null].filter(isBigInt).length, 1);
 */
export function isBigInt(source) {
	return typeof source === 'bigint';
}
