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
export function dispatchLoop(loops, source, iteratee, argument1, argument2, argument3) {
	if (!hasValue(source) || !iteratee) {
		return;
	}
	const loop = selectLoop(loops, source, isAsync(iteratee));
	return loop(source, iteratee, argument1, argument2, argument3);
}
