import { dispatchLoop } from '../internal/dispatchLoop.js';
/**
 * Builds a loop function which picks the array, object or for of loop that suits each source it is given.
 *
 * @function generateLoop
 * @category utility
 * @type {Function}
 * @param {Function} arrayLoop - Loop for an array source.
 * @param {Function} arrayLoopAsync - Loop for an array source with an async iteratee.
 * @param {Function} objectLoop - Loop for a plain object or function source.
 * @param {Function} objectLoopAsync - Loop for a plain object or function source with an async iteratee.
 * @param {Function} forOfLoop - Loop for any other source.
 * @param {Function} forOfLoopAsync - Loop for a generator function source, or any other source with an async iteratee.
 * @returns {Function} - The dispatching loop.
 *
 * @example
 * import { generateLoop, eachArray, eachObject, assert } from '@universalweb/acid';
 * const walk = generateLoop(eachArray, undefined, eachObject);
 * const seen = [];
 * function collect(item) {
 * 	seen.push(item);
 * }
 * walk([1, 2], collect);
 * walk({ a: 3 }, collect);
 * assert(seen, [1, 2, 3]);
 */
export function generateLoop(arrayLoop, arrayLoopAsync, objectLoop, objectLoopAsync, forOfLoop, forOfLoopAsync) {
	const loops = Object.freeze({
		array: arrayLoop,
		arrayAsync: arrayLoopAsync,
		object: objectLoop,
		objectAsync: objectLoopAsync,
		forOf: forOfLoop,
		forOfAsync: forOfLoopAsync,
	});
	function generatedLoop(source, iteratee, argument1, argument2, argument3) {
		return dispatchLoop(loops, source, iteratee, argument1, argument2, argument3);
	}
	return generatedLoop;
}

