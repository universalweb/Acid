/**
 * Check if a value is falsy. False, null, 0, "", undefined, and NaN are true.
 * One argument, so it is safe as a loop predicate.
 *
 * @function isFalsy
 * @category type
 * @param {*} source - Item to check.
 * @returns {Boolean} - True when the item is falsy.
 *
 * @example
 * import { isFalsy, assert } from 'Acid';
 * assert(isFalsy(0), true);
 * assert(isFalsy(1), false);
 * assert([0, 1, ''].filter(isFalsy), [0, '']);
 */
export function isFalsy(source) {
	return Boolean(source) === false;
}
