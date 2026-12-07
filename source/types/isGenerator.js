import { getTypeName } from './getTypeName.js';
/**
 * Checks if a value is a GeneratorFunction.
 *
 * @function isGenerator
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isGenerator, assert } from '@universalweb/acid';
 * assert(isGenerator(function* (){}), true);
 * assert([function* (){}, null].filter(isGenerator).length, 1);
 */
export function isGenerator(source) {
	return getTypeName(source) === 'GeneratorFunction';
}
