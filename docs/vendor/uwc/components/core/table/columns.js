/*
	The column contract the tables share: ui-table, ui-tree-table and
	ui-statistic-table. Which columns sort, the direction a header press
	picks, the header cell each table paints, and a cell's words from a
	renderCell function. No DOM.
	A sort has two directions. A press on the column the rows are sorted by
	turns it, and a press on any other column sorts it ascending. Rows with
	no sorted column keep the order they came in.
	Author: Thomas Marchi
	Date: 2026-11-11
*/
import { sortDirection } from '../sort/compare.js';
import { isCustomElementConstructor } from '../template/list.js';
import {
	isBoolean,
	isFunction,
	noValue,
} from '../utilities.js';
/**
 * Whether a column sorts. Its own sortable wins, else the table's.
 * @param {object} column - The column ({ key, label, sortable? }).
 * @param {boolean} sortable - The table's sortable.
 * @returns {boolean} True when a press on its header sorts the rows by it.
 */
export function columnSorts(column, sortable) {
	if (isBoolean(column?.sortable)) {
		return column.sortable;
	}
	return sortable === true;
}
/**
 * The direction a press on a column header picks.
 * @param {boolean} sorted - The rows are sorted by this column.
 * @param {string} direction - The direction they are sorted in.
 * @returns {string} desc for the column sorted ascending, else asc.
 */
export function nextSortDirection(sorted, direction) {
	if (sorted === true && sortDirection(direction) === 'asc') {
		return 'desc';
	}
	return 'asc';
}
/**
 * One header cell for a table to paint. aria-sort is set on the sorted column only.
 * A column a script sorted by is sorted whether or not a press could sort it.
 * @param {object} column - { key, label, align?, sortable? }. The key is what the rows sort by.
 * @param {boolean} sortable - The table's sortable.
 * @param {string} sortKey - The column the rows are sorted by, or '' for none.
 * @param {string} direction - asc or desc.
 * @returns {{id: string, key: string, label: string, align: string, sortable: boolean, sorted: boolean, direction: string, ariaSort: (string|null)}} The cell.
 */
export function headCell(column, sortable, sortKey, direction) {
	const key = String(column?.key ?? '');
	const sorts = key !== '' && columnSorts(column, sortable);
	const sorted = key !== '' && key === String(sortKey ?? '');
	const shown = sorted ? sortDirection(direction) : 'asc';
	let ariaSort = null;
	if (sorted) {
		ariaSort = shown === 'desc' ? 'descending' : 'ascending';
	}
	return {
		id: key,
		key,
		label: String(column?.label ?? ''),
		align: column?.align || 'start',
		sortable: sorts,
		sorted,
		direction: shown,
		ariaSort,
	};
}
/**
 * A cell's words from its column's renderCell function: the answer as text, or '' for nothing.
 * A component class is a cell the table mounts, not words, so it answers null.
 * @param {*} hook - The column's renderCell.
 * @param {object} cell - What the function reads: key, value, item, align and the field's text.
 * @returns {string|null} The words, or null when the column has no renderCell function.
 */
export function cellHookText(hook, cell) {
	if (!isFunction(hook) || isCustomElementConstructor(hook)) {
		return null;
	}
	const painted = hook(cell);
	return noValue(painted) ? '' : String(painted);
}
