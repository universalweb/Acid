/**
 * Joins a parent path and a key with a dot. A falsy parent returns the key alone.
 *
 * @function joinPath
 * @category utility
 * @param {*} parentPath - The path already built. Falsy means there is no parent.
 * @param {*} key - The next segment.
 * @returns {String} - The joined path.
 *
 * @example
 * import { joinPath, assert } from 'Acid';
 * assert(joinPath('a', 'b'), 'a.b');
 * assert(joinPath('', 'a'), 'a');
 * assert(joinPath('a', 0), 'a.0');
 */
export function joinPath(parentPath, key) {
	if (parentPath) {
		return `${parentPath}.${String(key)}`;
	}
	return String(key);
}
