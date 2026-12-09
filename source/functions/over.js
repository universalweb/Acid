import { mapArray } from '../arrays/map.js';
import { invokeOverArray } from '../internal/invokeOver.js';
import { mapObject } from '../objects/map.js';
import { hasValue } from '../types/hasValue.js';
import { isArray } from '../types/isArray.js';
// The channel is the argument after objectKeys, the slot mapObject passes.
function invokeOverObject(item, key, results, source, propertyCount, objectKeys, additionalArg) {
	return item(...additionalArg);
}
function runOver(iteratees, args) {
	if (!hasValue(iteratees)) {
		return;
	}
	if (isArray(iteratees)) {
		return mapArray(iteratees, invokeOverArray, [], undefined, args);
	}
	return mapObject(iteratees, invokeOverObject, {}, undefined, args);
}
/**
 * Creates a function that invokes iteratee with the arguments it receives and returns their results.
 *
 * @function over
 * @category function
 * @type {Function}
 * @param {(Array.<function>|Object.<function>)} iteratees - The list of functions to loop through.
 * @returns {Function} - Returns the new over wrapped function.
 *
 * @example
 * import { over, assert } from '@universalweb/acid';
 * assert(over([Math.max, Math.min])(1, 2, 3, 4), [4, 1]);
 *
 * @example
 * import { over, assert } from '@universalweb/acid';
 * function highest(...items) {
 * 	return Math.max(...items);
 * }
 * function lowest(...items) {
 * 	return Math.min(...items);
 * }
 * assert(over({ high: highest, low: lowest })(1, 2, 3, 4), { high: 4, low: 1 });
 * assert(over(null)(), undefined);
 */
export function over(iteratees) {
	return (...args) => {
		return runOver(iteratees, args);
	};
}
