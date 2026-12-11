import { isAsync } from './isAsync.js';
import { isAsyncGenerator } from './isAsyncGenerator.js';
import { isGenerator } from './isGenerator.js';
import { isPromise } from './isPromise.js';
/**
 * Checks if an object is a kind of async object such as async function, promise, generator, or async generator.
 *
 * @function isKindAsync
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True or false.
 *
 * @example
 * import { isKindAsync, assert } from 'Acid';
 * assert(isKindAsync(async() => {}), true);
 *
 * @example
 * import { isKindAsync, assert } from 'Acid';
 * assert(isKindAsync(async function* run() {}), true);
 */
export function isKindAsync(source) {
	if (source) {
		return isPromise(source) || isAsync(source) || isGenerator(source) || isAsyncGenerator(source);
	}
	return false;
}
