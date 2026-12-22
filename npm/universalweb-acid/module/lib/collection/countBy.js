import { eachArray } from '../arrays/each.js';
import { assignOwnProperty } from '../internal/writeResult.js';
// Only an own key is a count; a fresh {} inherits constructor and toString.
function tallyItem(counts, iteratee, item) {
	const result = iteratee(item);
	const runningCount = Object.hasOwn(counts, result) ? counts[result] : 0;
	assignOwnProperty(counts, result, runningCount + 1);
}
/**
 * Creates an object composed of keys generated from the results of running each element of collection through iteratee.
 *
 * @function countBy
 * @category collection
 * @type {Function}
 * @param {Array} collection - Array of objects.
 * @param {Function} iteratee - The iteratee to transform keys.
 * @returns {Object} - Returns the composed aggregate object.
 *
 * @example
 * import { countBy, assert } from 'Acid';
 * assert(countBy([{a:1}, {a:3}], (item) => { return 'a';}), {a: 2});
 *
 * @example
 * import { countBy, returnValue, assert } from 'Acid';
 * assert(countBy(['constructor', 'a', 'toString', 'constructor'], returnValue), {constructor: 2, a: 1, toString: 1});
 * const result = countBy(['__proto__', 'a'], returnValue);
 * assert(Object.getPrototypeOf(result) === Object.prototype, true);
 * assert(Object.hasOwn(result, '__proto__'), true);
 * assert(result['__proto__'], 1);
 */
export function countBy(collection, iteratee) {
	const object = {};
	eachArray(collection, (item) => {
		return tallyItem(object, iteratee, item);
	});
	return object;
}
