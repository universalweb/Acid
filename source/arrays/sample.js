import { randomInt } from '../math/randomInt.js';
import { isUndefined } from '../types/isUndefined.js';
import { shuffle } from './shuffle.js';
/**
 * Produce a random sample from `source`. Without `amount` returns a single random element. With `amount` returns an array of `amount` unique elements (clamped to source length).
 *
 * @function sample
 * @category array
 * @param {Array} source - The array to pull sample(s) from.
 * @param {Number} [amount] - The amount of samples to take. Omit for a single random element.
 * @returns {*|Array|undefined} - The single element or an array of samples.
 *
 * @example
 * import { sample, assert } from '@universalweb/acid';
 * const one = sample([1, 2, 3, 4]);
 * assert([1, 2, 3, 4].includes(one), true);
 * const two = sample([1, 2, 3, 4], 2);
 * assert(two.length, 2);
 *
 * @example
 * import { sample, assert } from '@universalweb/acid';
 * function countDrawn(source, amount, draws) {
 * 	const seen = new Set();
 * 	for (let draw = 0; draw < draws; draw++) {
 * 		for (const item of [sample(source, amount)].flat()) {
 * 			seen.add(item);
 * 		}
 * 	}
 * 	return seen.size;
 * }
 * assert(countDrawn(['a', 'b'], undefined, 400), 2);
 * assert(countDrawn(['a', 'b'], 1, 400), 2);
 * assert(countDrawn([1, 2, 3], 2, 400), 3);
 * assert(sample([1, 2, 3], -2).length, 0);
 */
export function sample(source, amount) {
	if (!source) {
		return;
	}
	const arrayLength = source.length;
	if (isUndefined(amount)) {
		return source[randomInt(arrayLength, 0)];
	}
	if (amount >= arrayLength) {
		return shuffle(source);
	}
	if (amount === 1) {
		return [source[randomInt(arrayLength, 0)]];
	}
	if (amount > 1) {
		return shuffle(source, amount).slice(0, amount);
	}
	return [];
}
