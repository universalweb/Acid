import { getTypeName } from './getTypeName.js';
/**
 * Checks if an object is an async function.
 *
 * @function isAsync
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True or false.
 *
 * @example
 * import { isAsync, assert } from '@universalweb/acid';
 * assert(isAsync(async() => {}), true);
 * assert([async() => {}, null].filter(isAsync).length, 1);
 */
export function isAsync(source) {
	return getTypeName(source) === 'AsyncFunction';
}
