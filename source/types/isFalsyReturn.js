/**
 * Returns `returnIfTrue` when `source` is falsy, otherwise false.
 * `isFalsy` stays the loop predicate.
 *
 * @function isFalsyReturn
 * @category type
 * @param {*} source - Item to check.
 * @param {*} returnIfTrue - Value returned when `source` is falsy.
 * @returns {*} - `returnIfTrue` or false.
 *
 * @example
 * import { isFalsyReturn, assert } from 'Acid';
 * assert(isFalsyReturn(0, 'empty'), 'empty');
 * assert(isFalsyReturn(1, 'empty'), false);
 */
export function isFalsyReturn(source, returnIfTrue) {
	return Boolean(source) === false && returnIfTrue;
}
