import { readFile, stat, writeFile } from 'node:fs/promises';
import { isNull } from '../types/isNull.js';
async function statOrNull(path) {
	try {
		return await stat(path);
	} catch {
		// A missing or unreadable path is an expected outcome here, not a failure.
		return null;
	}
}
/**
 * Reads a file as UTF-8 text.
 *
 * @function readText
 * @category filesystem
 * @async
 * @type {Function}
 * @param {String} path - Absolute or relative file path.
 * @returns {Promise<String>} - File contents.
 *
 * @example
 * import { readText } from '@universalweb/acid';
 * const text = await readText('./README.md');
 */
export function readText(path) {
	return readFile(path, 'utf8');
}
/**
 * Reads and parses a JSON file.
 *
 * @function readJSON
 * @category filesystem
 * @async
 * @type {Function}
 * @param {String} path - Absolute or relative file path.
 * @returns {Promise<*>} - Parsed JSON value.
 *
 * @example
 * import { readJSON } from '@universalweb/acid';
 * const pkg = await readJSON('./package.json');
 */
export async function readJSON(path) {
	return JSON.parse(await readFile(path, 'utf8'));
}
/**
 * Writes a string to a file as UTF-8.
 *
 * @function writeText
 * @category filesystem
 * @async
 * @type {Function}
 * @param {String} path - Destination path.
 * @param {String} contents - String contents to write.
 * @returns {Promise<void>}
 *
 * @example
 * import { tmpdir } from 'node:os';
 * import { join } from 'node:path';
 * import { assert, readText, writeText } from '@universalweb/acid';
 * const filePath = join(tmpdir(), 'acid-writeText.txt');
 * await writeText(filePath, 'hi');
 * assert(await readText(filePath), 'hi');
 */
export function writeText(path, contents) {
	return writeFile(path, contents, 'utf8');
}
/**
 * Stringifies a value and writes it to a file as UTF-8.
 *
 * @function writeJSON
 * @category filesystem
 * @async
 * @type {Function}
 * @param {String} path - Destination path.
 * @param {*} value - JSON-serializable value.
 * @param {Number} [indent=2] - JSON.stringify indentation.
 * @returns {Promise<void>}
 *
 * @example
 * import { tmpdir } from 'node:os';
 * import { join } from 'node:path';
 * import { assert, readJSON, writeJSON } from '@universalweb/acid';
 * const filePath = join(tmpdir(), 'acid-writeJSON.json');
 * await writeJSON(filePath, {ok: true});
 * assert(await readJSON(filePath), {ok: true});
 */
export function writeJSON(path, value, indent = 2) {
	return writeFile(path, JSON.stringify(value, null, indent), 'utf8');
}
/**
 * Checks whether a path exists on the filesystem.
 *
 * @function pathExists
 * @category filesystem
 * @async
 * @type {Function}
 * @param {String} path - Path to check.
 * @returns {Promise<Boolean>} - True when the path exists.
 *
 * @example
 * import { pathExists } from '@universalweb/acid';
 * await pathExists('./package.json');
 */
export async function pathExists(path) {
	return !isNull(await statOrNull(path));
}
/**
 * Returns true if the path is an existing directory.
 *
 * @function isDirectoryPath
 * @category filesystem
 * @async
 * @type {Function}
 * @param {String} path - Path to check.
 * @returns {Promise<Boolean>} - True when the path is a directory.
 *
 * @example
 * import { isDirectoryPath } from '@universalweb/acid';
 * await isDirectoryPath('./source');
 */
export async function isDirectoryPath(path) {
	return (await statOrNull(path))?.isDirectory() ?? false;
}
/**
 * Returns true if the path is an existing regular file.
 *
 * @function isFilePath
 * @category filesystem
 * @async
 * @type {Function}
 * @param {String} path - Path to check.
 * @returns {Promise<Boolean>} - True when the path is a regular file.
 *
 * @example
 * import { isFilePath } from '@universalweb/acid';
 * await isFilePath('./package.json');
 */
export async function isFilePath(path) {
	return (await statOrNull(path))?.isFile() ?? false;
}
