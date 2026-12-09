import { readdir } from 'node:fs/promises';
import path from 'node:path';
async function walkInto(directory, skip, collected) {
	const entries = await readdir(directory, {
		withFileTypes: true,
	});
	const entryCount = entries.length;
	for (let index = 0; index < entryCount; index++) {
		const entry = entries[index];
		const fullPath = path.join(directory, entry.name);
		if (skip?.(entry.name, fullPath)) {
			continue;
		}
		if (entry.isDirectory()) {
			await walkInto(fullPath, skip, collected);
		} else if (entry.isFile()) {
			collected.push(fullPath);
		}
	}
}
/**
 * Recursively walks a directory and yields each file path. Subdirectories whose names
 * pass the optional `skip` predicate are not descended into.
 *
 * @function walkDir
 * @category filesystem
 * @async
 * @type {Function}
 * @param {String} root - Root directory to walk.
 * @param {Object} [options] - Walk options.
 * @param {Function} [options.skip] - Predicate `(name, fullPath) => boolean`. Return true to skip.
 * @returns {Promise<String[]>} - Flat array of absolute file paths.
 *
 * @example
 * import { walkDir } from '@universalweb/acid';
 * const files = await walkDir('./source', { skip: (name) => name === 'node_modules' });
 */
export async function walkDir(root, { skip } = {}) {
	const collected = [];
	await walkInto(root, skip, collected);
	return collected;
}
