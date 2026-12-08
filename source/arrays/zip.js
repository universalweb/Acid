function transpose(arrays) {
	const rowCount = arrays[0].length;
	const columnCount = arrays.length;
	const rows = [];
	for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
		const row = [];
		for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
			row.push(arrays[columnIndex][rowIndex]);
		}
		rows.push(row);
	}
	return rows;
}
/**
 * Merges together the values of each of the arrays with the values at the corresponding position.
 *
 * @function zip
 * @type {Function}
 * @category array
 * @param {Array} arrays - The arrays to process.
 * @returns {Array} - Returns the new array of regrouped elements.
 *
 * @example
 * import { zip, assert } from '@universalweb/acid';
 * assert(zip(['a', 'b'], [1, 2], [true, false]), [['a', 1, true], ['b', 2, false]]);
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
 * import { unZip, assert } from '@universalweb/acid';
 * assert(unZip([['a', 1, true], ['b', 2, false]]), [['a', 'b'], [1, 2], [true, false]]);
 *
 * @example
 * import { zip, unZip, assert } from '@universalweb/acid';
 * const letters = ['a', 'b'];
 * const counts = [1, 2];
 * assert(unZip(zip(letters, counts)), [letters, counts]);
 */
export function unZip(source) {
	return transpose(source);
}
