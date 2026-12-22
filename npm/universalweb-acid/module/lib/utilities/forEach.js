/**
 * Calls the source's own forEach method with the callback and returns the source, so the call can be chained.
 *
 * @function forEach
 * @category utility
 * @type {Function}
 * @param {Array|Set|Map|Object} source - Any value with a forEach method.
 * @param {Function} callback - Function passed to source.forEach.
 * @returns {*} - Returns the source.
 *
 * @example
 * import { forEach, assert } from 'Acid';
 * const seen = [];
 * function collect(item) {
 * 	seen.push(item);
 * }
 * const source = [1, 2];
 * assert(forEach(source, collect) === source, true);
 * assert(seen, [1, 2]);
 */
export function forEach(source, callback) {
	source.forEach(callback);
	return source;
}
