function longestLength(arrays, columnCount) {
	let longest = 0;
	for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
		const columnLength = arrays[columnIndex]?.length ?? 0;
		if (columnLength > longest) {
			longest = columnLength;
		}
	}
	return longest;
}
// The longest input sets the row count; a shorter or nullish input leaves undefined cells.
function transpose(arrays) {
	const columnCount = arrays?.length ?? 0;
	const rowCount = longestLength(arrays, columnCount);
	const rows = [];
	for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
		const row = [];
		for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
			row.push(arrays[columnIndex]?.[rowIndex]);
		}
		rows.push(row);
	}
	return rows;
}
/**
 * Merges together the values of each of the arrays with the values at the corresponding position.
 * The longest array sets the length; a missing cell is undefined and a nullish array counts as empty.
 *
 * @function zip
 * @type {Function}
 * @category array
 * @param {Array} arrays - The arrays to process.
 * @returns {Array} - Returns the new array of regrouped elements.
 *
 * @example
 * import { zip, assert } from 'Acid';
 * assert(zip(['a', 'b'], [1, 2], [true, false]), [['a', 1, true], ['b', 2, false]]);
 *
 * @example
 * import { zip, unZip, assert } from 'Acid';
 * assert(zip(), []);
 * assert(unZip([]), []);
 * assert(zip([1, 2], [3, 4, 5]), [[1, 3], [2, 4], [undefined, 5]]);
 * assert(zip(null, [1]), [[undefined, 1]]);
 */
export function zip(...arrays) {
	return transpose(arrays);
}
/**
 * Takes an array of grouped elements and creates an array regrouping the elements to their pre-zip array configuration.
 *
 * @function unZip
 * @type {Function}
 * @category array
 * @param {Array} source - The array of grouped elements to process.
 * @returns {Array} - Returns the new array of regrouped elements.
 *
 * @example
 * import { unZip, assert } from 'Acid';
 * assert(unZip([['a', 1, true], ['b', 2, false]]), [['a', 'b'], [1, 2], [true, false]]);
 *
 * @example
 * import { zip, unZip, assert } from 'Acid';
 * const letters = ['a', 'b'];
 * const counts = [1, 2];
 * assert(unZip(zip(letters, counts)), [letters, counts]);
 */
export function unZip(source) {
	return transpose(source);
}
