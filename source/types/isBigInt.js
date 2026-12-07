/**
 * Checks if the value is a BigInt.
 *
 * @function isBigInt
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isBigInt, assert } from '@universalweb/acid';
 * assert(isBigInt(BigInt(123)), true);
 * assert([BigInt(123), null].filter(isBigInt).length, 1);
 */
export function isBigInt(source) {
	return source?.constructor === BigInt;
}
