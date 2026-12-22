/**
 * Check if a value is truthy. False, null, 0, "", undefined, and NaN are false.
 * One argument, so it is safe as a loop predicate.
 *
 * @function isTruthy
 * @category type
 * @param {*} source - Item to check.
 * @returns {Boolean} - True when the item is truthy.
 *
 * @example
 * import { isTruthy, assert } from 'Acid';
 * assert(isTruthy(1), true);
 * assert(isTruthy(0), false);
 * assert([1, 0, 2].filter(isTruthy), [1, 2]);
 */
export function isTruthy(source) {
	return Boolean(source);
}
