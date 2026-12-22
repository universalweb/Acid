import { getFilename } from './getFilename.js';
/**
 * Return the file extension: the text after the last `.` of the base name.
 * A base name with no dot, or whose only dot is its first character, has no extension and returns ''.
 *
 * @function getFileExtension
 * @category file
 * @param {*} source - Path to read the extension from.
 * @returns {String|undefined} - Returns the extension, or undefined for a falsy source.
 *
 * @example
 * import { getFileExtension, assert } from 'Acid';
 * assert(getFileExtension('test.js'),'js');
 *
 * @example
 * import { getFileExtension, assert } from 'Acid';
 * assert(getFileExtension('x.tar.gz'), 'gz');
 * assert(getFileExtension('file'), '');
 * assert(getFileExtension('a.b/c'), '');
 * assert(getFileExtension('.bashrc'), '');
 * assert(getFileExtension('dir/.env.local'), 'local');
 * assert(getFileExtension(''), undefined);
 */
export function getFileExtension(source) {
	if (source) {
		const filename = getFilename(source);
		const dotIndex = filename.lastIndexOf('.');
		return dotIndex > 0 ? filename.substring(dotIndex + 1) : '';
	}
}
