import { hasValue } from './hasValue.js';
/**
 * Checks if the value is an Arguments object.
 *
 * @function isArguments
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isArguments, assert } from '@universalweb/acid';
 * assert(isArguments((function() { return arguments;})()), true);
 * assert(isArguments([]), false);
 * assert(isArguments('[object Arguments]'), false);
 * assert(isArguments({ toString() { return '[object Arguments]'; } }), false);
 */
// An own toString can forge the tag, so the brand check goes through Object.prototype.toString.
const objectToString = Object.prototype.toString;
const objectArguments = '[object Arguments]';
export function isArguments(source) {
	return (hasValue(source)) ? objectToString.call(source) === objectArguments : false;
}
