import { mapArray } from '../arrays/map.js';
import { isString } from '../types/isString.js';
function pluckProperty(item, index, results, source, arrayLength, additionalArg) {
	return additionalArg[item];
}
/**
 * Returns an array of the plucked sources from the object. Sources are plucked in the order given by the array.
 *
 * @function pluckObject
 * @category object
 * @type {Function}
 * @param {Object} source - Array used to determine what sources to be plucked.
 * @param {String|Array} targets - Property name.
 * @returns {Array|undefined} - An array of plucked sources.
 *
 * @example
 * import { pluckObject, assert } from '@universalweb/acid';
 * assert(pluckObject({a: 1, b:3}, ['a','b']), [1, 3]);
 */
export function pluckObject(source, targets) {
	if (!source) {
		return;
	} else if (isString(targets)) {
		return source[targets];
	}
	if (targets.length === 0) {
		return [];
	}
	return mapArray(targets, pluckProperty, [], undefined, source);
}

