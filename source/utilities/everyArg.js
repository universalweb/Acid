import { everyArray } from '../arrays/every.js';
import { isAsync } from '../types/isAsync.js';
import { every } from './every.js';
function methodAcceptsItem(item, index, source, sourceLength, additionalArg) {
	return additionalArg(item);
}
function everyMethodAccepts(method, index, source, sourceLength, additionalArg) {
	return everyArray(additionalArg, methodAcceptsItem, method);
}
function runEveryArg(methods, args) {
	return everyArray(methods, everyMethodAccepts, args);
}
// every() selects the async loop from the iteratee, so these forwarders stay async.
async function methodAcceptsItemAsync(item, index, source, sourceLength, additionalArg) {
	return additionalArg(item);
}
async function everyMethodAcceptsAsync(method, index, source, sourceLength, additionalArg) {
	return every(additionalArg, methodAcceptsItemAsync, method);
}
function runEveryArgAsync(methods, args) {
	return every(methods, everyMethodAcceptsAsync, args);
}
/**
 * Returns a function that, given a set of arguments, returns true only when every supplied method evaluates truthy against every argument. The returned function is async when any of the methods is async.
 *
 * @function everyArg
 * @category utility
 * @type {Function}
 * @param {...Function} methods - Predicates each argument must satisfy.
 * @returns {Function} - The combined predicate.
 *
 * @example
 * import { everyArg, isNumber, assert } from 'Acid';
 * const allNumbers = everyArg(isNumber);
 * assert(allNumbers(1, 2, 3), true);
 * assert(allNumbers(1, 'a'), false);
 *
 * @example
 * import { everyArg, assert } from 'Acid';
 * async function isPositive(value) {
 * 	return value > 0;
 * }
 * const allPositive = everyArg(isPositive);
 * assert(await allPositive(1, 2), true);
 * assert(await allPositive(1, -1), false);
 *
 * @example
 * import { everyArg, isString, assert } from 'Acid';
 * const stringIsX = everyArg(isString, async function isX(value) {
 * 	return value === 'x';
 * });
 * assert(await stringIsX('a'), false);
 * assert(await stringIsX('x'), true);
 */
export function everyArg(...methods) {
	if (methods.some(isAsync)) {
		return async (...args) => {
			return runEveryArgAsync(methods, args);
		};
	}
	return (...args) => {
		return runEveryArg(methods, args);
	};
}
