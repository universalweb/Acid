import { toArray } from '../internal/array.js';
import { randomInt } from '../math/randomInt.js';
/**
 * Shuffle an array and return a new array (unbiased Fisher–Yates).
 *
 * @function shuffle
 * @category array
 * @param {Array} target - Target Array to be shuffled.
 * @param {Number} [amount] - The number of leading positions to draw at random. Defaults to the whole array.
 * @returns {Array} - An array with the shuffled results.
 *
 * @example
 * import { shuffle, assert } from '@universalweb/acid';
 * assert(shuffle([1, 2, 3, 4]), (result) => result.length === 4 && result.every((n) => [1, 2, 3, 4].includes(n)));
 *
 * @example
 * import { shuffle, assert } from '@universalweb/acid';
 * function countPermutations(draws) {
 * 	const seen = new Set();
 * 	for (let draw = 0; draw < draws; draw++) {
 * 		seen.add(shuffle([1, 2, 3]).join(''));
 * 	}
 * 	return seen.size;
 * }
 * assert(countPermutations(3000), 6);
 */
export function shuffle(target, amount = target.length) {
	const shuffleArray = toArray(target);
	const arrayLength = shuffleArray.length;
	const positionCount = Math.min(amount, arrayLength);
	for (let index = 0; index < positionCount; index++) {
		const swapIndex = randomInt(arrayLength, index);
		const value = shuffleArray[index];
		shuffleArray[index] = shuffleArray[swapIndex];
		shuffleArray[swapIndex] = value;
	}
	return shuffleArray;
}

