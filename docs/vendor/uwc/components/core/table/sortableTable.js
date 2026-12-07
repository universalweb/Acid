/*
	SortableTable — the sort a table's column headers drive, for every table
	whose rows a header press can order: ui-table, ui-tree-table,
	ui-statistic-table and ui-collection. Not a custom element, and no sheet
	of its own.
	A member paints each sortable header as a ui-sort-button, binds
	handleSortChange to the header row's sort-button:change, and orders its
	rows by rowSortKey() and sortDirection with sortRows (core/sort/compare.js).
	A press emits <prefix>:sort { value, direction } before anything changes,
	where the prefix is the member's eventPrefix(). The event is cancelable:
	a listener that calls preventDefault takes the sort, and the table keeps
	its header and its rows as they were.
	With serverSort the rows come in sorted, from a server or the page's own
	code: a press marks the column and reports it, the table keeps the rows in
	the order it is given, and they glide to their places when the page hands
	in the sorted rows.
	sortBy(key, direction) is the same sort from a script, and it emits nothing.
	Author: Thomas Marchi
	Date: 2026-11-11
*/
import { WebComponent } from '../base.js';
import { sortDirection } from '../sort/compare.js';
import { nextSortDirection } from './columns.js';
export class SortableTable extends WebComponent {
	static state = {
		// Every column's header sorts the rows. A column's own sortable wins.
		sortable: false,
		// The column the rows are sorted by. '' keeps the order the rows came in.
		sortKey: '',
		// asc or desc.
		sortDirection: 'asc',
		// The rows come in sorted, so the table never orders them: a press marks the column, and the page asks for the rows.
		serverSort: false,
	};
	// True from a sort until the rows it reordered have moved.
	sortMoving = false;
	// True from a server sort until its rows come in.
	sortAwaiting = false;
	onConnect() {
		super.onConnect();
		this.observe([
			'sortKey',
			'sortDirection',
		], this.armSortMotion);
		this.observe('items', this.takeSortedRows);
	}
	/**
	 * The sort a press or a script asks for. With no direction, the sorted column turns and any other sorts ascending.
	 * @param {string} key - The column's key. '' keeps the order the rows came in.
	 * @param {string} [direction] - asc or desc.
	 * @returns {{sortKey: string, sortDirection: string}} The sort, as state.
	 */
	nextSort(key, direction) {
		const sortKey = String(key ?? '');
		if (direction) {
			return {
				sortKey,
				sortDirection: sortDirection(direction),
			};
		}
		return {
			sortKey,
			sortDirection: nextSortDirection(sortKey === this.state.sortKey, this.state.sortDirection),
		};
	}
	/**
	 * Sorts the rows by one column, or with serverSort marks the column the page sorts by.
	 * @param {string} key - The column's key. '' keeps the order the rows came in.
	 * @param {string} [direction] - asc or desc. With none, the sorted column turns and any other sorts ascending.
	 * @returns {string} The direction the rows run in now.
	 */
	sortBy(key, direction) {
		const next = this.nextSort(key, direction);
		this.assignState(next);
		return next.sortDirection;
	}
	/**
	 * The key the table orders its own rows by: sortKey, or '' when the rows come in sorted.
	 * @returns {string} The key, or '' to keep the order the rows came in.
	 */
	rowSortKey() {
		return this.state.serverSort === true ? '' : this.state.sortKey;
	}
	// A new sort moves the rows: now, or once a server sort's rows come in.
	armSortMotion() {
		if (this.state.serverSort === true) {
			this.sortAwaiting = true;
			return;
		}
		this.sortMoving = true;
	}
	// The rows a server sort asked for came in, so they glide to their places.
	takeSortedRows() {
		if (this.sortAwaiting === true) {
			this.sortAwaiting = false;
			this.sortMoving = true;
		}
	}
	/**
	 * A list's motion.when for rows that move only on a sort: true once for the refresh a sort caused. Runs as the table.
	 * @returns {boolean} The rows glide to their new places.
	 */
	movesOnSort() {
		const moving = this.sortMoving === true;
		this.sortMoving = false;
		return moving;
	}
	/*
	 * A header press names the column and the direction. The table reports it
	 * first, as its own cancelable event: a listener that calls preventDefault
	 * takes the sort, and nothing here changes.
	 */
	handleSortChange(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		const next = this.nextSort(data.value, data.direction);
		const proceed = this.emit(`${this.eventPrefix()}:sort`, {
			value: next.sortKey,
			direction: next.sortDirection,
		}, {
			cancelable: true,
		});
		if (proceed === false) {
			return;
		}
		this.assignState(next);
	}
}
