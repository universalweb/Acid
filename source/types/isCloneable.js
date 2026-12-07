import { hasValue } from './hasValue.js';
const constructorNames = RegExp('Array|ArrayBuffer|Boolean|DataView|Date|Map|Object|Boolean|Number|BigInt|String|RegExp|Set|Error|EvalError|RangeError|ReferenceError|SyntaxError|TypeError|URIError');
/**
 * Checks if the value is a structured-cloneable type.
 *
 * @function isCloneable
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isCloneable, assert } from '@universalweb/acid';
 * assert(isCloneable(function (){}), false);
 */
export function isCloneable(source) {
	if (hasValue(source)) {
		const constructorName = source?.constructor?.name;
		return constructorNames.test(constructorName);
	}
	return false;
}
