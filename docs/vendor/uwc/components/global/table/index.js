/**
 * <i0-component name="table" tag="ui-table" version="1.4.4">
 *
 * NAME: table
 * TAG: ui-table
 * VERSION: 1.4.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-table — A data table whose column titles can sort its rows.
 * columns: [{ key, label, align?, renderCell?, iconKey?, iconToneKey?
 * }]; items: row objects. renderCell is the same duality as
 * ui-collection renderRow: a function returns a plain cell value
 * (auto-escaped text in the <td>) or a component class is list()'d
 * inside the <td>. Absent → String(item[key]) text. iconKey names the
 * row field holding a ui-icon name, painted before the text in the same
 * cell; iconToneKey names the field holding that icon's ui-icon tone.
 * The title area shows the heading and anything slotted into caption.
 * sortable turns the titles into sort buttons. table:sort reports a
 * press before anything changes and is cancelable, and serverSort keeps
 * the order items gives, for rows a server sorts.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-table
 *   .state.heading=${'Context'}
 *   .state.columns=${this.state.columns}
 *   .state.items=${this.state.parts}>
 *   <span slot="caption">45.2K of 200K</span>
 * </ui-table>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   columns: [
 *     {
 *       key: 'label',
 *       label: 'Part',
 *     },
 *     {
 *       key: 'tokens',
 *       label: 'Tokens',
 *       align: 'end',
 *     },
 *   ],
 *   parts: [
 *     {
 *       id: 'system',
 *       label: 'System prompt',
 *       tokens: '3.1K',
 *     },
 *     {
 *       id: 'notes',
 *       label: 'Notes',
 *       tokens: '12K',
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * table:row-click { item:object, index:number }
 * table:sort { value:string, direction:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-usage-table
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Thomas Marchi
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/sort-button/index.js';
import {
	componentHTML, isArray, isFunction, isSlotFilled, isString, noValue,
} from 'uwc';
import { RowKeys } from 'uwc/core/dom/rowKeys.js';
import { HoverPill } from 'uwc/core/indicator/hoverPill.js';
import { sortRows } from 'uwc/core/sort/compare.js';
import { cellHookText, headCell } from 'uwc/core/table/columns.js';
import { SortableTable } from 'uwc/core/table/sortableTable.js';
import { isCellComponent } from 'uwc/table-cell/index.js';
import { UITableRow } from 'uwc/table-row/index.js';
// A row's key: its id, its key, or its place in items, which a sort does not change.
function tableRowKey(item) {
	return item.id ?? item.key ?? item.index;
}
// A row's place in items, read from a drawn row and from a row element's state alike: the id the table's keys know it by.
function rowIndexOf(row) {
	return row?.index;
}
// The rows move only when a sort reorders them: each glides to its new place. Any other change of items patches at once.
const ROW_MOTION = {
	enter: 'fade-in',
	leave: 'fade-out',
	when: SortableTable.prototype.movesOnSort,
};
// A row field named by a column (iconKey, iconToneKey), or '' when it is not a string.
function rowField(item, fieldKey) {
	if (!fieldKey) {
		return '';
	}
	const field = item[fieldKey];
	return isString(field) ? field : '';
}
/**
 * Observe-time cell bag. Function hooks run here (plain value → `text`);
 * class hooks stamp `inner` for list('inner', Class) inside ui-table-cell.
 * The icon keys are always written, so a kept cell drops an icon its new row lacks.
 * @param {object} column - Column descriptor (`key`, `align`, `renderCell?`, `iconKey?`, `iconToneKey?`).
 * @param {object} item - Source row object.
 * @returns {object} Cell bag for ui-table-cell.
 */
function paintCell(column, item) {
	const key = column.key;
	const raw = item[key];
	const hook = column.renderCell;
	const text = noValue(raw) ? '' : String(raw);
	const align = column.align || 'start';
	const cell = {
		key,
		text,
		align,
		icon: rowField(item, column.iconKey),
		iconTone: rowField(item, column.iconToneKey),
		inner: [],
	};
	if (isCellComponent(hook)) {
		cell.renderCell = hook;
		cell.inner = [
			{
				key,
				text,
				align,
				value: raw,
				item,
			},
		];
		return cell;
	}
	if (isFunction(hook)) {
		cell.item = item;
		cell.value = raw;
		cell.text = cellHookText(hook, cell);
	}
	return cell;
}
export class UITable extends SortableTable {
	static url = import.meta.url;
	static styles = {
		glidePill: '../../core/indicator/glide-pill.css',
		rowPill: '../../core/table/row-pill.css',
		table: './index.css',
	};
	static state = {
		columns: [],
		items: [],
		/*
		 * A press anywhere on a row is its main action. The rows hold one tab
		 * stop: Up and Down move it, Home and End go to the first and the last
		 * row, and Enter or Space press the row. A press on a control in a cell
		 * stays that control's.
		 */
		pressable: false,
		// A rule between the columns, for wide tables.
		columnLines: false,
		// The place in items of the row that holds the tab stop while pressable. The table writes it as the focus moves. A page may set it.
		activeIndex: -1,
		/*
		 * Derived rows for list() — stamped with `index` and per-column `cells`.
		 * Rebuilt only when source items or columns identity/length change
		 * (never on every parent patch).
		 */
		indexedItems: [],
		// Written from columns and the sort for the header. A page does not bind it.
		headCells: [],
		heading: '',
		emptyMessage: 'No data.',
		density: 'md',
		// True while the caption slot holds content; the caption shows for it or a heading.
		captionFilled: false,
	};
	// Last source identity/length used to build indexedItems (plain fields).
	indexedSourceRef = null;
	indexedSourceLen = -1;
	indexedColumnsRef = null;
	indexedColumnsLen = -1;
	// The rows in the order items gave them, each with its index. indexedItems is these in the sort's order.
	sourceRows = [];
	/*
	 * The row pill takes a row's layout box, which a transform does not move,
	 * so a row still gliding to the place a sort gave it keeps the pill on it.
	 */
	rowPill = new HoverPill(this, {
		pill: 'pill',
		items: 'rowHolders',
		fit: 'box',
	});
	rowKeys = new RowKeys(this, 'ui-table-row', {
		rowsKey: 'indexedItems',
		rowId: rowIndexOf,
	});
	onConnect() {
		super.onConnect();
		this.syncIndexedItems();
		this.syncHead();
		this.observe([
			'items',
			'columns',
		], this.syncIndexedItems);
		this.observe([
			'columns',
			'sortable',
			'sortKey',
			'sortDirection',
		], this.syncHead);
		this.observe([
			'sortKey',
			'sortDirection',
			'serverSort',
		], this.applySort);
		this.observe(['pressable'], this.seedRows);
		this.observe([
			'pressable',
			'activeIndex',
		], this.syncRowFlags);
		this.on('table-row:click', this.handleRowClick);
	}
	onDisconnect() {
		this.rowPill.hide();
	}
	eventPrefix() {
		return 'table';
	}
	syncHead() {
		const columns = this.state.columns;
		const count = isArray(columns) ? columns.length : 0;
		const cells = [];
		for (let index = 0; index < count; index += 1) {
			const column = columns[index] || {};
			const cell = headCell(column, this.state.sortable, this.state.sortKey, this.state.sortDirection);
			cell.label = column.label || column.key || '';
			cell.id = cell.key || String(index);
			cells.push(cell);
		}
		this.state.headCells = cells;
	}
	sortColumn() {
		const columns = this.state.columns;
		const count = isArray(columns) ? columns.length : 0;
		for (let index = 0; index < count; index += 1) {
			if (columns[index]?.key === this.state.sortKey) {
				return columns[index];
			}
		}
		return null;
	}
	// The rows by the sorted column's field, read as its sortAs says, or as items gave them when the page sorts them. Each keeps the index items gave it.
	applySort() {
		this.state.indexedItems = sortRows(this.sourceRows, this.rowSortKey(), this.state.sortDirection, this.sortColumn()?.sortAs);
		this.seedRows();
		// Rows a sort or new items move: the pill follows the row it marks to its new place, and goes with a row that left.
		this.rowPill.relight();
	}
	// While pressable, the first row holds the tab stop when activeIndex names no drawn row.
	seedRows() {
		if (this.state.pressable === true) {
			this.rowKeys.seed();
		}
	}
	/**
	 * What each row reads from the table: whether a press on it is its main
	 * action, and whether it holds the tab stop.
	 * @param {object} item - A drawn row.
	 * @returns {{pressable:boolean, focused:boolean}} The row's flags.
	 */
	rowFlags(item) {
		const pressable = this.state.pressable === true;
		return {
			pressable,
			focused: pressable && String(rowIndexOf(item)) === this.rowKeys.activeId(),
		};
	}
	// A new pressable or activeIndex reaches every row in place.
	syncRowFlags() {
		this.list('indexedItems')?.reapplyRowState();
	}
	/**
	 * Enter or Space on the row that holds the tab stop presses it, as a pointer press does.
	 * @param {string} id - The row's place in items.
	 * @returns {void}
	 */
	activateRow(id) {
		this.rowKeys.rowElement(id)?.press();
	}
	rowHolders() {
		return [this.refs.body];
	}
	handlePointerOver(domEvent) {
		this.rowPill.pointerOver(domEvent);
	}
	handlePointerLeave() {
		this.rowPill.pointerLeave();
	}
	handleFocusIn(domEvent) {
		this.rowPill.focusIn(domEvent);
	}
	handleFocusOut(domEvent) {
		this.rowPill.focusOut(domEvent, this.refs.body);
	}
	// The keys walk the rows only while they are pressable. Bound on the rows' box, so a key on a sort button never reaches them.
	handleKeydown(domEvent) {
		if (this.state.pressable === true) {
			this.rowKeys.handleKeydown(domEvent);
		}
	}
	onRendered() {
		this.syncCaption();
	}
	syncCaption() {
		const filled = isSlotFilled(this.refs.caption);
		if (filled !== this.state.captionFilled) {
			this.state.captionFilled = filled;
		}
	}
	// The caption box stays in the DOM (slot): it holds the caption slot, whose slotchange writes captionFilled.
	captionHidden() {
		return !this.state.heading && !this.state.captionFilled;
	}
	hideHeading() {
		return !this.state.heading;
	}
	hideEmpty() {
		return this.state.items.length > 0;
	}
	headingPart() {
		if (this.hideHeading()) {
			return '';
		}
		return this.htmlElement`<span class="table-heading">${this.state.heading}</span>`;
	}
	emptyPart() {
		if (this.hideEmpty()) {
			return '';
		}
		return this.htmlElement`<div class="table-empty">${this.state.emptyMessage}</div>`;
	}
	/**
	 * Rebuild indexedItems only when items or columns are a new reference or a
	 * different length. Rebuilding on every parent rebind floods preview with
	 * wasted sets on indexedItems.
	 */
	syncIndexedItems() {
		const items = this.state.items;
		if (!isArray(items)) {
			this.sourceRows = [];
			if (this.state.indexedItems.length > 0) {
				this.state.indexedItems = [];
			}
			this.indexedSourceRef = null;
			this.indexedSourceLen = -1;
			this.indexedColumnsRef = null;
			this.indexedColumnsLen = -1;
			return;
		}
		const columns = this.state.columns;
		const count = items.length;
		const columnCount = isArray(columns) ? columns.length : 0;
		if (
			items === this.indexedSourceRef &&
			count === this.indexedSourceLen &&
			columns === this.indexedColumnsRef &&
			columnCount === this.indexedColumnsLen
		) {
			return;
		}
		const next = [];
		for (let index = 0; index < count; index += 1) {
			const item = items[index] || {};
			const cells = new Array(columnCount);
			for (let columnIndex = 0; columnIndex < columnCount; columnIndex += 1) {
				cells[columnIndex] = paintCell(columns[columnIndex], item);
			}
			next.push({
				...item,
				index,
				cells,
			});
		}
		this.indexedSourceRef = items;
		this.indexedSourceLen = count;
		this.indexedColumnsRef = columns;
		this.indexedColumnsLen = columnCount;
		this.sourceRows = next;
		this.applySort();
	}
	// A row's press, from the pointer or the keys. A pressed row of a pressable table takes the tab stop.
	handleRowClick(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		if (this.state.pressable === true) {
			this.state.activeIndex = data.index;
		}
		this.emit('table:row-click', {
			item: data.item,
			index: data.index,
		});
	}
	headKey(cell) {
		return cell.id;
	}
	// A column a press sorts is a sort button. aria-sort names the column the rows run by.
	renderHead(cell) {
		if (cell.sortable) {
			return this.partial`<th class="table-header-cell" data-sortable data-text-align=${cell.align} aria-sort=${cell.ariaSort}><ui-sort-button .state.label=${cell.label} .state.value=${cell.key} .state.sorted=${cell.sorted} .state.direction=${cell.direction} .state.align=${cell.align}></ui-sort-button></th>`;
		}
		return componentHTML`<th class="table-header-cell" data-text-align=${cell.align} aria-sort=${cell.ariaSort}>${cell.label}</th>`;
	}
	render() {
		this.html`
			<div class="table-frame" data-density=${this.state.density} ?data-pressable=${this.state.pressable} ?data-column-lines=${this.state.columnLines}>
				<span #pill class="table-pill row-pill glide-pill" data-pace="fast" aria-hidden="true"></span>
				<div class="table-caption" data-direction="row" data-wrap data-align="center" data-justify="between" data-column-gap="sm" data-row-gap="xs" ?hidden=${this.captionHidden}>
					${this.headingPart}
					<slot name="caption" #caption @slotchange=${this.syncCaption}></slot>
				</div>
				<table class="table">
					<thead class="table-head" @sort-button:change=${this.handleSortChange}>
						<tr class="table-header-row">${this.list('headCells', this.renderHead, this.headKey)}</tr>
					</thead>
					<tbody
						#body
						class="table-body"
						@pointerover=${this.handlePointerOver}
						@pointerleave=${this.handlePointerLeave}
						@focusin=${this.handleFocusIn}
						@focusout=${this.handleFocusOut}
						@keydown=${this.handleKeydown}>
						${this.list('indexedItems', UITableRow, {
							keyFn: tableRowKey,
							motion: ROW_MOTION,
							rowState: this.rowFlags,
						})}
					</tbody>
				</table>
				${this.emptyPart}
			</div>
		`;
	}
}
customElements.define('ui-table', UITable);
