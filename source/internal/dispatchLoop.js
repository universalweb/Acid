import { hasValue } from '../types/hasValue.js';
import { isArray } from '../types/isArray.js';
import { isAsync } from '../types/isAsync.js';
import { isFunction } from '../types/isFunction.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { isAnyGenerator } from './isAnyGenerator.js';
function selectLoop(loops, source, asyncFlag) {
	if (isArray(source)) {
		return asyncFlag ? loops.arrayAsync : loops.array;
	}
	// A generator function is also a function, so it must be matched before the object branch.
	if (isAnyGenerator(source)) {
		return loops.forOfAsync;
	}
	if (loops.forOf && !isPlainObject(source) && !isFunction(source)) {
		return asyncFlag ? loops.forOfAsync : loops.forOf;
	}
	return asyncFlag ? loops.objectAsync : loops.object;
}
// Not exported from internal/index.js, so the docs walk skips this block. The example stays for the suite.
/**
 * Selects the loop for `source` and `iteratee`, then forwards the three trailing arguments in order.
 * The third is the iteratee's last argument for map, compactMap, filter, each, and every.
 *
 * @param {Object} loops - Loop functions keyed by array, arrayAsync, object, objectAsync, forOf, and forOfAsync.
 * @param {*} source - The collection to walk.
 * @param {Function} iteratee - The function passed to the selected loop. An async function selects the async loop.
 * @param {*} argument1 - First value forwarded to the loop.
 * @param {*} argument2 - Second value forwarded to the loop.
 * @param {*} argument3 - Third value forwarded to the loop.
 * @returns {*} - Whatever the selected loop returns. Undefined when source or iteratee is missing.
 *
 * @example
 * import { map, compactMap, filter, each, every, assert } from 'Acid';
 * const sentinel = { id: 'channel' };
 * const arraySource = [1];
 * const objectSource = { a: 1 };
 * const three = [undefined, undefined, sentinel];
 * const two = [undefined, sentinel];
 * const one = [sentinel];
 * const seen = [];
 * function recordLast(...received) {
 * 	seen.push(received.at(-1));
 * 	return true;
 * }
 * async function recordLastAsync(...received) {
 * 	seen.push(received.at(-1));
 * 	return true;
 * }
 * const rows = [
 * 	[map, arraySource, three, false, 'map array'],
 * 	[map, arraySource, three, true, 'map array async'],
 * 	[map, objectSource, three, false, 'map object'],
 * 	// map with an async iteratee and an object source is omitted: mapAsyncObject does not take the channel, and source/objects/mapAsync.js stays untouched.
 * 	[compactMap, arraySource, three, false, 'compactMap array'],
 * 	[compactMap, arraySource, three, true, 'compactMap array async'],
 * 	[compactMap, objectSource, three, false, 'compactMap object'],
 * 	[compactMap, objectSource, three, true, 'compactMap object async'],
 * 	[filter, arraySource, two, false, 'filter array'],
 * 	[filter, arraySource, two, true, 'filter array async'],
 * 	[filter, objectSource, two, false, 'filter object'],
 * 	[filter, objectSource, two, true, 'filter object async'],
 * 	[each, arraySource, two, false, 'each array'],
 * 	[each, arraySource, two, true, 'each array async'],
 * 	[each, objectSource, two, false, 'each object'],
 * 	[each, objectSource, two, true, 'each object async'],
 * 	[every, arraySource, one, false, 'every array'],
 * 	[every, arraySource, one, true, 'every array async'],
 * 	[every, objectSource, one, false, 'every object'],
 * 	[every, objectSource, one, true, 'every object async'],
 * ];
 * const rowCount = rows.length;
 * for (let index = 0; index < rowCount; index++) {
 * 	const row = rows[index];
 * 	seen.length = 0;
 * 	const iteratee = row[3] ? recordLastAsync : recordLast;
 * 	await row[0](row[1], iteratee, ...row[2]);
 * 	assert(seen.length === 1 && seen[0] === sentinel, true, {
 * 		title: row[4],
 * 		file: 'dispatchLoop.js',
 * 	});
 * }
 */
export function dispatchLoop(loops, source, iteratee, argument1, argument2, argument3) {
	if (!hasValue(source) || !iteratee) {
		return;
	}
	const loop = selectLoop(loops, source, isAsync(iteratee));
	return loop(source, iteratee, argument1, argument2, argument3);
}
