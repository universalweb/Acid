import { keys } from '../objects/keys.js';
import { isEqual } from './isEqual.js';
/**
 * Using a deep comparison it checks if properties of two objects using an array are equal.
 *
 * @function propertyMatch
 * @type {Function}
 * @category utility
 * @param {Object} source - The source object to compare.
 * @param {Object} compared - Object to be compared to source.
 * @param {Array} properties - List of properties to compare defaults to keys(source).
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { propertyMatch, assert } from '@universalweb/acid';
 * assert(propertyMatch({
 *   a: 1,
 *   b: 2
 * }, {
 *   a: 1,
 *   b: 2
 * }, ['a', 'b']), true);
 *
 * @example
 * import { propertyMatch, assert } from '@universalweb/acid';
 * assert(propertyMatch({}, {}), true);
 */
export function propertyMatch(source, compared, properties = keys(source)) {
	if (!properties) {
		return false;
	}
	const propertyCount = properties.length;
	for (let propertyIndex = 0; propertyIndex < propertyCount; propertyIndex++) {
		const property = properties[propertyIndex];
		if (!isEqual(source[property], compared[property])) {
			return false;
		}
	}
	return true;
}

