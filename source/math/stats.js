import { largest } from '../arrays/largest.js';
import { smallest } from '../arrays/smallest.js';
import { subtract } from './subtract.js';
/**
 * Returns the smallest value in a numeric array.
 *
 * @function min
 * @category math
 * @type {Function}
 * @param {Number[]} numbers - Array of numbers.
 * @returns {Number|undefined} - Smallest number or undefined when empty.
 *
 * @example
 * import { min, assert } from '@universalweb/acid';
 * assert(min([3, 1, 2]), 1);
 */
export function min(numbers) {
	if (!numbers?.length) {
		return;
	}
	return smallest(numbers);
}
/**
 * Returns the largest value in a numeric array.
 *
 * @function max
 * @category math
 * @type {Function}
 * @param {Number[]} numbers - Array of numbers.
 * @returns {Number|undefined} - Largest number or undefined when empty.
 *
 * @example
 * import { max, assert } from '@universalweb/acid';
 * assert(max([3, 1, 2]), 3);
 */
export function max(numbers) {
	if (!numbers?.length) {
		return;
	}
	return largest(numbers);
}
/**
 * Returns the arithmetic mean of a numeric array.
 *
 * @function mean
 * @category math
 * @type {Function}
 * @param {Number[]} numbers - Array of numbers.
 * @returns {Number|undefined} - Mean or undefined when empty.
 *
 * @example
 * import { mean, assert } from '@universalweb/acid';
 * assert(mean([1, 2, 3, 4]), 2.5);
 */
export function mean(numbers) {
	if (!numbers?.length) {
		return;
	}
	const numberCount = numbers.length;
	let total = 0;
	for (let index = 0; index < numberCount; index++) {
		total += numbers[index];
	}
	return total / numberCount;
}
/**
 * Returns the median value of a numeric array. Does not mutate the input.
 *
 * @function median
 * @category math
 * @type {Function}
 * @param {Number[]} numbers - Array of numbers.
 * @returns {Number|undefined} - Median or undefined when empty.
 *
 * @example
 * import { median, assert } from '@universalweb/acid';
 * assert(median([3, 1, 2]), 2);
 */
export function median(numbers) {
	if (!numbers?.length) {
		return;
	}
	const sorted = [...numbers].sort(subtract);
	const middleIndex = sorted.length >> 1;
	if (sorted.length % 2) {
		return sorted[middleIndex];
	}
	return (sorted[middleIndex - 1] + sorted[middleIndex]) / 2;
}
