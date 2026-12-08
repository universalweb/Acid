import path from 'node:path';
import { fileURLToPath } from 'node:url';
/**
 * Resolves the absolute file path of the calling ESM module. Pass `import.meta` from the caller.
 *
 * @function currentFile
 * @category filesystem
 * @ignoreTest
 * @param {Object} importMeta - The caller's `import.meta`.
 * @returns {String} - Absolute file path.
 *
 * @example
 * import { currentFile } from '@universalweb/acid';
 * const filePath = currentFile(import.meta);
 */
export function currentFile(importMeta) {
	if (globalThis.__filename) {
		return globalThis.__filename;
	}
	return fileURLToPath(importMeta.url);
}
/**
 * Resolves the directory of the calling ESM module, optionally joined with additional segments.
 *
 * @function currentPath
 * @category filesystem
 * @param {Object} importMeta - The caller's `import.meta`.
 * @param {...String} joinPaths - Extra segments joined onto the directory.
 * @returns {String} - Absolute directory path.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { currentPath, assert } from '@universalweb/acid';
 * // A calling module passes its own import.meta.
 * const importMeta = { url: pathToFileURL(path.resolve('module.js')).href };
 * assert(currentPath(importMeta, 'assets', 'icons').endsWith(path.join('assets', 'icons')), true);
 */
export function currentPath(importMeta, ...joinPaths) {
	const currentPathString = globalThis.__dirname || path.dirname(fileURLToPath(importMeta.url));
	return joinPaths.length > 0 ? path.join(currentPathString, ...joinPaths) : currentPathString;
}
