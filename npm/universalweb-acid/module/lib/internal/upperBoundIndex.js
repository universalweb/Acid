import { hasValue } from '../types/hasValue.js';
// Not exported from internal/index.js, so the docs walk skips this block. getNumberInsertIndex and getCollectionInsertIndex carry the examples.
/**
 * Binary search for the upper bound in a sorted array: the index of the first item greater than targetValue, so equal items stay before it.
 * A NaN target fails every >= test and settles at 0, the same answer the linear scan gave.
 *
 * @param {Array} source - Array sorted ascending by the compared value.
 * @param {*} targetValue - Value to find the insert index for.
 * @param {String} [propertyName] - When given, each item is compared by item[propertyName]; otherwise by the item itself.
 * @returns {Number} - The insert index. A falsy source returns 0.
 */
export function upperBoundIndex(source, targetValue, propertyName) {
	if (!source) {
		return 0;
	}
	const readsProperty = hasValue(propertyName);
	let lowIndex = 0;
	let highIndex = source.length;
	while (lowIndex < highIndex) {
		const middleIndex = (lowIndex + highIndex) >>> 1;
		const item = source[middleIndex];
		const itemValue = readsProperty ? item[propertyName] : item;
		if (targetValue >= itemValue) {
			lowIndex = middleIndex + 1;
		} else {
			highIndex = middleIndex;
		}
	}
	return lowIndex;
}
