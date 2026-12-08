// Which entries a documentation walk visits and which files it reads.
const DEFAULT_SKIP_NAMES = new Set(['node_modules', '.git']);
export function defaultSkip(entryName) {
	return entryName.startsWith('.') || DEFAULT_SKIP_NAMES.has(entryName);
}
export function hasExtension(filePath, extensions) {
	const extensionCount = extensions.length;
	for (let extensionIndex = 0; extensionIndex < extensionCount; extensionIndex++) {
		if (filePath.endsWith(extensions[extensionIndex])) {
			return true;
		}
	}
	return false;
}
