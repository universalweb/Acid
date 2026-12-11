import { assignOwnProperty } from '../internal/writeResult.js';
/**
 * Returns a clone of the source object with the plucked properties. A whitelisted key the source does not have is left out.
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
 * import { pick, assert } from 'Acid';
 * assert(pick({a:1, b:2, c:3}, ['a','b']), {a:1, b:2});
 *
 * @example
 * import { pick, assert } from 'Acid';
 * assert(pick({a: 1}, ['b']), {});
 * assert(pick({a: undefined}, ['a']), {a: undefined});
 *
 * @example
 * import { pick, assert } from 'Acid';
 * const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
 * const result = pick(source, ['__proto__', 'a']);
 * assert(Object.getPrototypeOf(result) === Object.prototype, true);
 * assert(Object.hasOwn(result, '__proto__'), true);
 * assert(result.polluted, undefined);
 */
export function pick(source, whitelist, target = {}) {
	if (!source) {
		return;
	}
	if (!whitelist) {
		return target;
	}
	// Object() boxes a primitive source so the in check cannot throw.
	const sourceObject = Object(source);
	const propertyCount = whitelist.length;
	for (let index = 0; index < propertyCount; index++) {
		const propertyName = whitelist[index];
		if (propertyName in sourceObject) {
			assignOwnProperty(target, propertyName, source[propertyName]);
		}
	}
	return target;
}

