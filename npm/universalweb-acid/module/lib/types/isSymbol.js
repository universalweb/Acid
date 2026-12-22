/**
 * True when `source` is a symbol.
 *
 * @function isSymbol
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `typeof source` is `symbol`.
 *
 * @example
 * import { isSymbol, assert } from 'Acid';
 * assert(isSymbol(Symbol('k')), true);
 * assert(isSymbol('a'), false);
 * assert(isSymbol(null), false);
 */
export function isSymbol(source) {
	return typeof source === 'symbol';
}
