/**
 * Checks if an object is an async function.
 * The constructor name matches across realms. An async generator is not an async function.
 *
 * @function isAsync
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True or false.
 *
 * @example
 * import { isAsync, assert } from 'Acid';
 * assert(isAsync(async() => {}), true);
 * assert([async() => {}, null].filter(isAsync).length, 1);
 */
export function isAsync(source) {
	return source?.constructor?.name === 'AsyncFunction';
}
