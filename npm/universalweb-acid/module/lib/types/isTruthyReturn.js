/**
 * Returns `returnIfTrue` when `source` is truthy, otherwise false.
 * `isTruthy` stays the loop predicate.
 *
 * @function isTruthyReturn
 * @category type
 * @param {*} source - Item to check.
 * @param {*} returnIfTrue - Value returned when `source` is truthy.
 * @returns {*} - `returnIfTrue` or false.
 *
 * @example
 * import { isTruthyReturn, assert } from 'Acid';
 * assert(isTruthyReturn(1, 'yes'), 'yes');
 * assert(isTruthyReturn(0, 'yes'), false);
 */
export function isTruthyReturn(source, returnIfTrue) {
	return Boolean(source) && returnIfTrue;
}
