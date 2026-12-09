import { mapArray } from '../arrays/map.js';
function argumentAtIndex(item, index, results, source, arrayLength, additionalArg) {
	return additionalArg[item];
}
function runReArg(callable, indexes, args) {
	if (indexes.length === 0) {
		return callable();
	}
	return callable(...mapArray(indexes, argumentAtIndex, [], undefined, args));
}
/**
 * Creates a function that invokes method with arguments arranged according to the specified indexes where the argument value at the first index is provided as the first argument, the argument value at the second index is provided as the second argument, and so on.
 *
 * @function reArg
 * @category function
 * @type {Function}
 * @param {Function} callable - The function to be invoked.
 * @param {Array} indexes - The arranged argument indexes.
 * @returns {Function} - Returns the new function.
 *
 * @example
 * import { reArg, assert } from '@universalweb/acid';
 * assert(reArg((a, b, c) => [a, b, c], [1, 2, 0])(1, 2, 3), [2, 3, 1]);
 */
export function reArg(callable, indexes) {
	return (...args) => {
		return runReArg(callable, indexes, args);
	};
}

