import {
	copyFile,
	mkdir,
	readdir,
	stat,
} from 'node:fs/promises';
import path from 'node:path';
async function copyToPath(sourceFolder, destinationFolder, file) {
	const sourcePath = path.join(sourceFolder, file);
	const destinationPath = path.join(destinationFolder, file);
	await copyFile(sourcePath, destinationPath);
}
/**
 * Recursively copies a folder's files and subfolders into a destination folder, creating the destination and any missing parents first. Symbolic links are followed and their targets copied.
 *
 * @function copyFolder
 * @category filesystem
 * @async
 * @type {Function}
 * @param {String} sourceFolder - Folder to copy from.
 * @param {String} destinationFolder - Folder to copy into; created when missing.
 * @returns {Promise<true>} - Resolves true once every entry is copied.
 *
 * @example
 * import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
 * import { tmpdir } from 'node:os';
 * import { join } from 'node:path';
 * import { assert, copyFolder, readText } from 'Acid';
 * const sourceFolder = await mkdtemp(join(tmpdir(), 'acid-copyFolder-'));
 * await writeFile(join(sourceFolder, 'top.txt'), 'top');
 * await mkdir(join(sourceFolder, 'inner'));
 * await writeFile(join(sourceFolder, 'inner', 'note.txt'), 'hi');
 * const copyRoot = `${sourceFolder}-copy`;
 * const destinationFolder = join(copyRoot, 'missing');
 * assert(await copyFolder(sourceFolder, destinationFolder), true);
 * assert(await readText(join(destinationFolder, 'top.txt')), 'top');
 * assert(await readText(join(destinationFolder, 'inner', 'note.txt')), 'hi');
 * await rm(sourceFolder, { recursive: true, force: true });
 * await rm(copyRoot, { recursive: true, force: true });
 */
export async function copyFolder(sourceFolder, destinationFolder) {
	await mkdir(destinationFolder, {
		recursive: true,
	});
	const entries = await readdir(sourceFolder, {
		withFileTypes: true,
	});
	const entryCount = entries.length;
	for (let index = 0; index < entryCount; index++) {
		const entry = entries[index];
		const sourcePath = path.join(sourceFolder, entry.name);
		// A link's own entry never reads as a folder, so stat follows it to its target.
		const entryStats = entry.isSymbolicLink() ? await stat(sourcePath) : entry;
		if (entryStats.isDirectory()) {
			await copyFolder(sourcePath, path.join(destinationFolder, entry.name));
		} else {
			await copyToPath(sourceFolder, destinationFolder, entry.name);
		}
	}
	return true;
}

