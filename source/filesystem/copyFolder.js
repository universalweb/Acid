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
export async function copyFolder(sourceFolder, destinationFolder) {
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
			const folderDestination = path.join(destinationFolder, entry.name);
			await mkdir(folderDestination, {
				recursive: true,
			});
			await copyFolder(sourcePath, folderDestination);
		} else {
			await copyToPath(sourceFolder, destinationFolder, entry.name);
		}
	}
	return true;
}

