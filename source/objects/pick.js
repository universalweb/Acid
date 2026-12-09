/**
 * Returns a clone of the source object with the plucked properties.
 *
 * @function pick
 * @type {Function}
 * @category object
 * @param {Object} source - Object to be cloned.
 * @param {Array} whitelist - Array of property names used to determine what values to pluck.
 * @param {Object} [target = {}] - Object to be populated with plucked values.
 * @returns {Object|undefined} - A new object with plucked properties.
 *
 * @example
 * import { pick, assert } from '@universalweb/acid';
 * assert(pick({a:1, b:2, c:3}, ['a','b']), {a:1, b:2});
 */
export function pick(source, whitelist, target = {}) {
	if (!source) {
		return;
	}
	if (!whitelist) {
		return target;
	}
	const propertyCount = whitelist.length;
	for (let index = 0; index < propertyCount; index++) {
		const propertyName = whitelist[index];
		target[propertyName] = source[propertyName];
	}
	return target;
}

