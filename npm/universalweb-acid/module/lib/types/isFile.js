import { isFunction } from './isFunction.js';
/**
 * True for a browser File. False where the platform has no File.
 *
 * @function isFile
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` is a File.
 *
 * @example
 * import { isFile, assert } from 'Acid';
 * assert(isFile(null), false);
 * assert(isFile({}), false);
 * assert(isFile('a'), false);
 */
export function isFile(source) {
	const fileConstructor = globalThis.File;
	return isFunction(fileConstructor) && source instanceof fileConstructor;
}
