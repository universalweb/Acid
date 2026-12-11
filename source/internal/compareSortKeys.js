import { noValue } from '../types/noValue.js';
// Not exported from internal/index.js, so the docs walk skips this block.
/**
 * Ascending sort comparison of two keys; only null and undefined count as missing and sort first.
 * Called with the keys swapped, it is the descending comparison with missing keys last.
 *
 * @param {*} previousKey - Key of the earlier item.
 * @param {*} nextKey - Key of the later item.
 * @returns {Number} - Negative, zero, or positive for Array.prototype.sort. Two missing keys compare 0.
 */
export function compareSortKeys(previousKey, nextKey) {
	if (noValue(nextKey)) {
		return noValue(previousKey) ? 0 : 1;
	}
	if (noValue(previousKey)) {
		return -1;
	}
	if (previousKey < nextKey) {
		return -1;
	}
	if (previousKey > nextKey) {
		return 1;
	}
	return 0;
}
