import { isUndefined } from '../types/isUndefined.js';
const SHARED_OWNER = -1;
/**
 * Creates an array that is the symmetric difference of the provided arrays.
 *
 * @function xor
 * @category array
 * @type {Function}
 * @param {...Array} sources - The array(s) to be filtered.
 * @returns {Array} - The filtered array.
 *
 * @example
 * import { xor, assert } from '@universalweb/acid';
 * assert(xor([2, 1], [2, 3, 5], [6]), [1, 3, 5, 6]);
 *
 * @example
 * import { xor, assert } from '@universalweb/acid';
 * assert(xor([1, 2], [2, 3]), [1, 3]);
 *
 * @example
 * import { xor, assert } from '@universalweb/acid';
 * assert(xor([1, 1, 2], [2, 3, 3]), [1, 3]);
 * assert(xor(), []);
 */
export function xor(...sources) {
	// Each item maps to the only source holding it, or SHARED_OWNER once a second source does.
	const ownerByItem = new Map();
	const sourceCount = sources.length;
	for (let sourceIndex = 0; sourceIndex < sourceCount; sourceIndex++) {
		const currentSource = sources[sourceIndex];
		const itemCount = currentSource?.length;
		for (let index = 0; index < itemCount; index++) {
			const item = currentSource[index];
			const owner = ownerByItem.get(item);
			if (isUndefined(owner)) {
				ownerByItem.set(item, sourceIndex);
			} else if (owner !== sourceIndex) {
				ownerByItem.set(item, SHARED_OWNER);
			}
		}
	}
	const xored = [];
	for (const [
		item,
		owner,
	] of ownerByItem) {
		if (owner !== SHARED_OWNER) {
			xored.push(item);
		}
	}
	return xored;
}

