import { subtract } from './subtract.js';
/**
 * Subtract all numbers in the array starting from left to right & return the difference.
 *
 * @function subtractAll
 * @category math
 * @type {Function}
 * @param {Number[]} source - Array of numbers.
 * @returns {Number} - Returns the final difference. An empty or missing array returns 0.
 *
 * @example
 * import { subtractAll, assert } from 'Acid';
 * assert(subtractAll([10, 1, 2, 3]), 4);
 *
 * @example
 * import { subtractAll, assert } from 'Acid';
 * assert(subtractAll([]), 0);
 * assert(subtractAll(), 0);
 * assert(subtractAll([10, 2, 3]), 5);
 */
export function subtractAll(source) {
	if (!source?.length) {
		return 0;
	}
	return source.reduce(subtract);
}
