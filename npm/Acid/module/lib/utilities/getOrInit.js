/**
 * The value stored at `key`, or the value `factory` returns and stores when the key is missing.
 * A stored undefined is treated as missing.
 *
 * @function getOrInit
 * @category utility
 * @param {Map} map - The map to read and write.
 * @param {*} key - The key to look up.
 * @param {Function} factory - Called with no arguments when the key is missing.
 * @returns {*} - The stored or newly built value.
 *
 * @example
 * import { getOrInit, assert } from 'Acid';
 * const store = new Map();
 * let built = 0;
 * function buildEntry() {
 * 	built += 1;
 * 	return built;
 * }
 * assert(getOrInit(store, 'a', buildEntry), 1);
 * assert(getOrInit(store, 'a', buildEntry), 1);
 * assert(built, 1);
 * assert(getOrInit(store, 'b', buildEntry), 2);
 */
export function getOrInit(map, key, factory) {
	let entry = map.get(key);
	if (entry === undefined) {
		entry = factory();
		map.set(key, entry);
	}
	return entry;
}
