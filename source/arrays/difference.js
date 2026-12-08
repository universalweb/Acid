/**
 * Checks for primitive differences between a source array to other arrays, then returns a new array containing those differences.
 *
 * @function difference
 * @category array
 * @type {Function}
 * @param {...Array} sources - List of arrays to be compared.
 * @returns {Array} - An array which contains the differences between the source and compare array.
 *
 * @example
 * import { difference, assert } from '@universalweb/acid';
 * assert(difference([1, 2, 3], [1, 2]), [3]);
 *
 * @example
 * import { difference, assert } from '@universalweb/acid';
 * assert(difference([3, 1, 3, 2, 1], [2, 2]), [3, 1]);
 * assert(difference(), []);
 */
export function difference(...sources) {
	// Holds the other sources' items, then each item already emitted.
	const excluded = new Set();
	const sourceCount = sources.length;
	for (let sourceIndex = 1; sourceIndex < sourceCount; sourceIndex++) {
		const comparator = sources[sourceIndex];
		const comparatorLength = comparator?.length;
		for (let index = 0; index < comparatorLength; index++) {
			excluded.add(comparator[index]);
		}
	}
	const differences = [];
	const firstSource = sources[0];
	const firstLength = firstSource?.length;
	for (let index = 0; index < firstLength; index++) {
		const item = firstSource[index];
		if (!excluded.has(item)) {
			differences.push(item);
			excluded.add(item);
		}
	}
	return differences;
}

