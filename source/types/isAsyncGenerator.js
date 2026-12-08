import { getTypeName } from './getTypeName.js';
/**
 * Checks if a value is an AsyncGeneratorFunction.
 *
 * @function isAsyncGenerator
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isAsyncGenerator, assert } from '@universalweb/acid';
 * assert(isAsyncGenerator(async function* () {}), true);
 * assert(isAsyncGenerator(function* () {}), false);
 * assert([async function* () {}, null].filter(isAsyncGenerator).length, 1);
 */
export function isAsyncGenerator(source) {
	return getTypeName(source) === 'AsyncGeneratorFunction';
}
