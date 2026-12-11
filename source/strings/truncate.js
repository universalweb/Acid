function truncateDown(string, maxLength, stringLength) {
	const hardCut = stringLength - maxLength;
	let index = hardCut;
	for (; index < stringLength && index >= 0; index--) {
		if (string[index] === ' ') {
			break;
		}
	}
	// No space before the boundary: cut hard there rather than at -1.
	if (index >= 0) {
		return string.slice(0, index).trim();
	}
	return string.slice(0, hardCut).trim();
}
function truncateUp(string, maxLength, stringLength) {
	let index = maxLength;
	for (; index < stringLength && index > 0; index++) {
		if (string[index] === ' ') {
			break;
		}
	}
	// No space after the boundary: cut hard there rather than at the end.
	if (index < stringLength) {
		return string.substring(index, stringLength).trim();
	}
	return string.slice(maxLength).trim();
}
/**
 * Drops at least maxLength characters from the end of the string, then backs up to the previous space so no word is cut, and trims the result. With no space before that point it cuts exactly there. A string no longer than maxLength is returned unchanged.
 *
 * @function truncate
 * @type {Function}
 * @category string
 * @param {String} string - String to be truncated.
 * @param {Number} maxLength - The minimum number of characters to drop from the end before backing up to a word boundary.
 * @returns {String} - The truncated string.
 *
 * @example
 * import { truncate, assert } from 'Acid';
 * assert(truncate('Where is Lucy?', 2), 'Where is');
 * assert(truncate('abcdef', 2), 'abcd');
 */
export function truncate(string, maxLength) {
	const stringLength = string.length;
	return (stringLength > maxLength) ? truncateDown(string, maxLength, stringLength) : string;
}
/**
 * Drops at least maxLength characters from the start of the string, then moves forward to the next space so no word is cut, and trims the result. With no space after that point it cuts exactly there. A string no longer than maxLength is returned unchanged.
 *
 * @function truncateRight
 * @type {Function}
 * @category string
 * @param {String} string - String to be truncated.
 * @param {Number} maxLength - The minimum number of characters to drop from the start before moving forward to a word boundary.
 * @returns {String} - The truncated string.
 *
 * @example
 * import { truncateRight, assert } from 'Acid';
 * assert(truncateRight('Where is Lucy?', 6), 'Lucy?');
 * assert(truncateRight('abcdef', 2), 'cdef');
 */
export function truncateRight(string, maxLength) {
	const stringLength = string.length;
	return (stringLength > maxLength) ? truncateUp(string, maxLength, stringLength) : string;
}
