import { forEach } from '../utilities/forEach.js';
import { eachArray } from './each.js';
/**
 * Creates an array that is the symmetric difference of the provided arrays.
 *
 * @function xor
 * @category array
 * @type {Function}
 * @param {...Array} sources - The array(s) to be filtered.
 * @returns {Array|undefined} - The filtered array.
 *
 * @example
 * import { xor, assert } from '@universalweb/acid';
 * assert(xor([2, 1], [2, 3, 5], [6]), [1, 3, 5, 6]);
 *
 * @example
 * import { xor, assert } from '@universalweb/acid';
 * assert(xor([1, 2], [2, 3]), [1, 3]);
 */
export function xor(...sources) {
	const xorMap = new Map();
	const xored = [];
	eachArray(sources, (currentArray, parentIndex) => {
		eachArray(currentArray, (child) => {
			let childRoot = xorMap.get(child);
			if (!childRoot) {
				childRoot = {
					count: 1,
					parentIndex,
					child,
				};
				xorMap.set(child, childRoot);
			} else if (childRoot.parentIndex === parentIndex) {
				return;
			} else {
				childRoot.count++;
			}
		});
	});
	forEach(xorMap, (item) => {
		if (item.count === 1) {
			xored.push(item.child);
		}
	});
	return xored;
}

