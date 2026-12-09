import { everyArray } from '../arrays/every.js';
import { everyObject } from '../objects/every.js';
import { hasValue } from '../types/hasValue.js';
import { isArray } from '../types/isArray.js';
// The channel is the argument after sourceLength, the slot everyArray passes.
function invokeOverEveryArray(item, index, source, sourceLength, additionalArgument) {
	return item(...additionalArgument);
}
// The channel is the argument after objectKeys, the slot everyObject passes.
function invokeOverEveryObject(item, key, source, propertyCount, objectKeys, additionalArg) {
	return item(...additionalArg);
}
function runOverEvery(predicates, args) {
	if (!hasValue(predicates)) {
		return;
	}
	if (isArray(predicates)) {
		return everyArray(predicates, invokeOverEveryArray, args);
	}
	return everyObject(predicates, invokeOverEveryObject, args);
}
/**
 * Creates a function that checks if all of the predicates return truthy when invoked with the arguments it receives.
 *
 * @function overEvery
 * @category function
 * @type {Function}
 * @param {(Array.<function>|Object.<function>)} predicates - The list of functions to loop through.
 * @returns {Function} - Returns the new overEvery wrapped function.
 *
 * @example
 * import { overEvery, assert } from '@universalweb/acid';
 * assert(overEvery([Boolean, isFinite])('1'), true);
 *
 * @example
 * import { overEvery, assert } from '@universalweb/acid';
 * function isPositive(value) {
 * 	return value > 0;
 * }
 * function isWhole(value) {
 * 	return value === Math.trunc(value);
 * }
 * assert(overEvery({ positive: isPositive, whole: isWhole })(2), true);
 * assert(overEvery({ positive: isPositive })(-1), false);
 * assert(overEvery(null)(), undefined);
 */
export function overEvery(predicates) {
	return (...args) => {
		return runOverEvery(predicates, args);
	};
}
