/**
 * Returns the base name of a path: the text after its last `/` or `\\` separator.
 *
 * @function getFilename
 * @category file
 * @param {*} source - Path to read the file name from.
 * @returns {String|undefined} - Returns the file name, or undefined for a falsy source.
 *
 * @example
 * import { getFilename, assert } from 'Acid';
 * assert(getFilename('./universalweb/test.js'),'test.js');
 *
 * @example
 * import { getFilename, assert } from 'Acid';
 * assert(getFilename('C:\\dir\\a.txt'), 'a.txt');
 */
export function getFilename(source) {
	if (source) {
		return source.substring(Math.max(source.lastIndexOf('/'), source.lastIndexOf('\\')) + 1);
	}
}
