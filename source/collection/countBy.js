import { eachArray } from '../arrays/each.js';
function tallyItem(counts, iteratee, item) {
	const result = iteratee(item);
	counts[result] ||= 0;
	counts[result]++;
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
 * import { countBy, assert } from '@universalweb/acid';
 * assert(countBy([{a:1}, {a:3}], (item) => { return 'a';}), {a: 2});
 */
export function countBy(collection, iteratee) {
	const object = {};
	eachArray(collection, (item) => {
		return tallyItem(object, iteratee, item);
	});
	return object;
}
