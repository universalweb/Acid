import { mapAsyncArray } from '../arrays/mapAsync.js';
import { invokeOverArray } from '../internal/invokeOver.js';
import { eachAsyncObject } from '../objects/eachAsync.js';
import { hasValue } from '../types/hasValue.js';
import { isArray } from '../types/isArray.js';
// eachAsyncObject passes the channel last and does not store a return, so the result object is this.
async function invokeOverAsyncObject(item, key, source, propertyCount, objectKeys, additionalArg) {
	this[key] = await item(...additionalArg);
}
async function runOverAsync(iteratees, args) {
	if (!hasValue(iteratees)) {
		return;
	}
	if (isArray(iteratees)) {
		return mapAsyncArray(iteratees, invokeOverArray, args);
	}
	const results = {};
	await eachAsyncObject(iteratees, invokeOverAsyncObject, results, args);
	return results;
}
/**
 * Creates a function that asynchronously invokes iteratee with the arguments it receives and returns their results.
 *
 * @function overAsync
 * @category function
 * @type {Function}
 * @param {(Array.<function>|Object.<function>)} iteratees - The list of functions to loop through.
 * @returns {Function} - Returns the new over wrapped function.
 *
 * @example
 * import { overAsync, assert } from '@universalweb/acid';
 * assert(await overAsync([async (...items) => Math.max(...items)])(1, 2, 3, 4), [4]);
 *
 * @example
 * import { overAsync, assert } from '@universalweb/acid';
 * async function highest(...items) {
 * 	return Math.max(...items);
 * }
 * async function lowest(...items) {
 * 	return Math.min(...items);
 * }
 * assert(await overAsync({ high: highest, low: lowest })(1, 2, 3, 4), { high: 4, low: 1 });
 * assert(await overAsync(null)(), undefined);
 */
export function overAsync(iteratees) {
	return async (...args) => {
		return runOverAsync(iteratees, args);
	};
}
