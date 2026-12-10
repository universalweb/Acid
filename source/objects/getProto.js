/**
 * The prototype of `source`.
 *
 * @function getProto
 * @category object
 * @param {*} source - Object whose prototype is read.
 * @returns {Object|null} - The prototype, or null for a null-prototype object.
 *
 * @example
 * import { getProto, assert } from 'Acid';
 * assert(getProto({}), Object.prototype);
 * assert(getProto(Object.create(null)), null);
 */
export function getProto(source) {
	return Object.getPrototypeOf(source);
}
