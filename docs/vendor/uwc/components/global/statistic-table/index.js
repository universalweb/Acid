/**
 * <i0-component name="statistic-table" tag="ui-statistic-table" version="1.2.6">
 *
 * NAME: statistic-table
 * TAG: ui-statistic-table
 * VERSION: 1.2.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-statistic-table — A table of statistics whose columns line up
 * across every row. Each row is a ui-statistic-table-row on the table's
 * grid, and a screen reader reads the whole as a table of rows and
 * cells. Rows accept an array of cells, an object with a cells array,
 * or an object keyed by column id.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-statistic-table .state=${{
 *     heading: 'Operation stats',
 *     columns: [
 *       { id: 'category', label: 'category', width: '2fr' },
 *       { id: 'count', label: 'count' },
 *     ],
 *     items: [
 *       { key: 'connect', cells: ['connect', 500] },
 *       { key: 'render', cells: ['render', 320] },
 *     ],
 *     density: 'compact',
 *     icon: 'activity',
 *   }}></ui-statistic-table>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIStatisticTable } from './index.js';
 *   const host = new UIStatisticTable({ heading: 'Operation stats', columns, items });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * statistic-table:sort { value:string, direction:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Thomas Marchi
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/sort-button/index.js';
import {
	componentHTML, isArray, isObject, WebComponent,
} from 'uwc';
import { sortRows } from 'uwc/core/sort/compare.js';
import { headCell } from 'uwc/core/table/columns.js';
import { SortableTable } from 'uwc/core/table/sortableTable.js';
// A row's value in one column: a cell object's value, else its text, else the cell itself.
function statSortValue(entry, columnIndex) {
	const raw = entry.values[columnIndex];
	if (isObject(raw) && !isArray(raw)) {
		return raw.value ?? raw.text;
	}
	return raw;
}
function statItemKey(item) {
	return item.id;
}
// The rows move only when a sort reorders them: each glides to its new place.
const ROW_LIST = {
	keyFn: statItemKey,
	motion: {
		enter: 'fade-in',
		leave: 'fade-out',
		when: SortableTable.prototype.movesOnSort,
	},
};
/*
 * One row of a statistic table: the head, a row of values, or the empty
 * message. The host and its row are subgrids of the table's grid, so every
 * cell takes its column's track whichever row it sits in, and each row is a
 * real row for assistive technology, so the sorted column's aria-sort is
 * announced.
 */
export class UIStatisticTableRow extends WebComponent {
	static url = import.meta.url;
	static styles = {
		statisticTable: './index.css',
	};
	static state = {
		id: '',
		// head, row or empty.
		kind: 'row',
		cells: [],
	};
	cellKey(cell) {
		return cell.id;
	}
	// A column a press sorts is a sort button. aria-sort names the column the rows run by.
	renderCell(cell) {
		if (cell.empty) {
			return componentHTML`<div class="empty" role="cell">${cell.text}</div>`;
		}
		if (cell.head && cell.sortable) {
			return this.partial`<span class="stat-table-cell stat-table-head-cell truncate" role="columnheader" data-sortable aria-sort=${cell.ariaSort}><ui-sort-button .state.label=${cell.label} .state.value=${cell.key} .state.sorted=${cell.sorted} .state.direction=${cell.direction} .state.align=${cell.align}></ui-sort-button></span>`;
		}
		if (cell.head) {
			return componentHTML`<span class="stat-table-cell stat-table-head-cell truncate" role="columnheader" aria-sort=${cell.ariaSort}>${cell.text}</span>`;
		}
		return componentHTML`<span class="stat-table-cell stat-table-data-cell truncate" role="cell" data-tone=${cell.tone || ''}>${cell.text}</span>`;
	}
	render() {
		this.html`
			<div class="stat-table-row" role="row" data-grid data-columns="subgrid" data-span="all" data-kind=${this.state.kind}>
				${this.list('cells', this.renderCell, this.cellKey)}
			</div>
		`;
	}
}
customElements.define('ui-statistic-table-row', UIStatisticTableRow);
/**
 * Reusable CSS-grid stat table. One grid holds the head and every row, and
 * each row is a ui-statistic-table-row whose host and row are subgrids of it,
 * so the columns align across every row and assistive technology reads a
 * table of rows. Cell text is auto-escaped.
 *
 * Usage:
 *   <ui-statistic-table .state=${{
 *     heading: 'Operation stats',
 *     columns: [
 *       { id: 'category', label: 'category', width: '2fr' },
 *       { id: 'count', label: 'count' },
 *     ],
 *     items: [
 *       { key: 'connect', cells: ['connect', 500] },
 *       { key: 'render', cells: ['render', 320] },
 *     ],
 *     density: 'compact',
 *     icon: 'activity',
 *   }}></ui-statistic-table>.
 * density: normal | compact. Row or stat-table-cell `tone` paints bid/ask color.
 * icon: a Lucide name shown at the top right of the title area ('' = none).
 *
 * Rows (`items`) accept three shapes:
 *   - Array of cells:           [cell0, cell1, …]
 *   - Object with .cells array: { key, cells: [cell0, …] }
 *   - Object keyed by column id: { key, [col.id]: cellValue, … }.
 */
export class UIStatisticTable extends SortableTable {
	static url = import.meta.url;
	static styles = {
		statisticTable: './index.css',
	};
	static state = {
		heading: '',
		hint: '',
		icon: '',
		columns: [],
		items: [],
		emptyMessage: 'no rows',
		density: 'normal',
		// The head row, then each row of values in the sort's order, or the empty message. Rebuilt when columns, items or the sort change.
		rowItems: [],
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'columns',
			'items',
			'emptyMessage',
			'sortable',
			'sortKey',
			'sortDirection',
			'serverSort',
		], this.syncRows);
		this.observe('density', this.reflectDensity);
		this.syncRows();
		this.reflectDensity();
	}
	// The table's accessible name is its heading.
	tableLabel() {
		return this.state.heading || null;
	}
	reflectDensity() {
		this.dataset.density = this.state.density || 'normal';
	}
	// The title area shows for a heading, a hint or an icon; any one is enough.
	hideHead() {
		return !this.state.heading && !this.state.hint && !this.state.icon;
	}
	hideHeading() {
		return !this.state.heading;
	}
	hideHint() {
		return !this.state.hint;
	}
	hideIcon() {
		return !this.state.icon;
	}
	headingPart() {
		if (this.hideHeading()) {
			return '';
		}
		return this.htmlElement`<h3>${this.state.heading}</h3>`;
	}
	hintPart() {
		if (this.hideHint()) {
			return '';
		}
		return this.htmlElement`<p class="hint">${this.state.hint}</p>`;
	}
	iconPart() {
		if (this.hideIcon()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="stat-table-icon" .state.name=${this.state.icon} .state.size=${'md'}></ui-icon>`;
	}
	headPart() {
		if (this.hideHead()) {
			return '';
		}
		return this.htmlElement`
			<header class="stat-table-head" data-direction="row" data-align="start" data-justify="between" data-gap="md">
				<div class="stat-table-titles" data-direction="column" data-gap="2xs">
					${this.headingPart}
					${this.hintPart}
				</div>
				${this.iconPart}
			</header>
		`;
	}
	gridTemplate() {
		const columns = this.state.columns;
		const columnsLength = columns.length;
		const parts = new Array(columnsLength);
		for (let index = 0; index < columnsLength; index += 1) {
			parts[index] = columns[index].width ?? '1fr';
		}
		return parts.join(' ');
	}
	resolveCells(row, columns) {
		if (isArray(row)) {
			return row;
		}
		if (!isObject(row)) {
			return [row];
		}
		if (isArray(row.cells)) {
			return row.cells;
		}
		const columnsLength = columns.length;
		const cells = new Array(columnsLength);
		for (let columnIndex = 0; columnIndex < columnsLength; columnIndex += 1) {
			cells[columnIndex] = row[columns[columnIndex].id] ?? '';
		}
		return cells;
	}
	eventPrefix() {
		return 'statistic-table';
	}
	// A column's key: its id, else its place.
	columnKey(column, index) {
		return String(column?.id ?? index);
	}
	// The column the table orders its rows by, or -1 when the rows keep the order they came in.
	sortColumnIndex() {
		const sortKey = this.rowSortKey();
		if (!sortKey) {
			return -1;
		}
		const columns = this.state.columns;
		const columnsLength = columns.length;
		for (let index = 0; index < columnsLength; index += 1) {
			if (this.columnKey(columns[index], index) === sortKey) {
				return index;
			}
		}
		return -1;
	}
	// The rows with their cells read out, in the sorted column's order. Each keeps the key its place in items gave it.
	sortedEntries(items, columns) {
		const entries = [];
		const itemsLength = items.length;
		for (let rowIndex = 0; rowIndex < itemsLength; rowIndex += 1) {
			const row = items[rowIndex];
			entries.push({
				rowKey: isObject(row) && row.key != null ? row.key : rowIndex,
				rowTone: isObject(row) && row.tone ? String(row.tone) : '',
				values: this.resolveCells(row, columns),
			});
		}
		const columnIndex = this.sortColumnIndex();
		if (columnIndex < 0) {
			return entries;
		}
		return sortRows(entries, columnIndex, this.state.sortDirection, columns[columnIndex].sortAs, statSortValue);
	}
	// The head row: one header cell per column, marked when the rows run by it.
	headRow(columns) {
		const cells = [];
		const columnsLength = columns.length;
		for (let index = 0; index < columnsLength; index += 1) {
			const column = columns[index];
			const key = this.columnKey(column, index);
			const cell = headCell({
				key,
				label: column.label ?? column.id ?? '',
				align: column.align,
				sortable: column.sortable,
			}, this.state.sortable, this.state.sortKey, this.state.sortDirection);
			cell.id = `h-${key}`;
			cell.text = cell.label;
			cell.head = true;
			cells.push(cell);
		}
		return {
			id: 'head',
			kind: 'head',
			cells,
		};
	}
	// One row of values. A cell object's tone wins over its row's.
	valueRow(entry) {
		const values = entry.values;
		const valuesLength = values.length;
		const cells = [];
		for (let cellIndex = 0; cellIndex < valuesLength; cellIndex += 1) {
			const raw = values[cellIndex];
			let text = '';
			let tone = entry.rowTone;
			if (isObject(raw) && !isArray(raw)) {
				text = raw.text ?? raw.value ?? '';
				if (raw.tone) {
					tone = String(raw.tone);
				}
			} else {
				text = raw == null ? '' : String(raw);
			}
			cells.push({
				id: `c-${cellIndex}`,
				text: String(text),
				tone,
			});
		}
		return {
			id: `r-${entry.rowKey}`,
			kind: 'row',
			cells,
		};
	}
	syncRows() {
		const columns = this.state.columns;
		const items = this.state.items;
		const next = [this.headRow(columns)];
		if (!items.length) {
			next.push({
				id: 'empty',
				kind: 'empty',
				cells: [
					{
						id: 'empty',
						text: this.state.emptyMessage,
						empty: true,
					},
				],
			});
			this.state.rowItems = next;
			return;
		}
		const entries = this.sortedEntries(items, columns);
		const entriesLength = entries.length;
		for (let rowIndex = 0; rowIndex < entriesLength; rowIndex += 1) {
			next.push(this.valueRow(entries[rowIndex]));
		}
		this.state.rowItems = next;
	}
	render() {
		this.html`
			<section class="stat-table-wrap" data-density=${this.state.density || 'normal'}>
				${this.headPart}
				<div class="stat-table-grid" data-grid role="table" aria-label=${this.tableLabel} style=${`--grid-columns: ${this.gridTemplate()};`} @sort-button:change=${this.handleSortChange}>
					${this.list('rowItems', UIStatisticTableRow, ROW_LIST)}
				</div>
			</section>
		`;
	}
}
customElements.define('ui-statistic-table', UIStatisticTable);
