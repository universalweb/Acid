/**
 * <i0-component name="tree-table" tag="ui-tree-table" version="1.3.7">
 *
 * NAME: tree-table
 * TAG: ui-tree-table
 * VERSION: 1.3.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A table of nested rows. The name column indents with the branch, and
 * the other columns sit beside it. A press anywhere on a branch row
 * opens or closes it. The arrow keys move between the rows and open or
 * close a branch.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-tree-table
 *   .state.items=${this.state.nodes}
 *   .state.columns=${this.state.columns}
 *   .state.expandDepth=${1}
 *   .state.value=${this.state.picked}
 *   @tree-table:select=${this.handleSelect}></ui-tree-table>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // tree-table:select detail.data is value, id, item.
 * // The table writes value. The handler writes the parent's key. The table holds each row.
 * static state = {
 *   picked: '',
 *   columns: [
 *     {
 *       key: 'label',
 *       label: 'Name',
 *     },
 *     {
 *       key: 'size',
 *       label: 'Size',
 *       align: 'end',
 *     },
 *     {
 *       key: 'kind',
 *       label: 'Kind',
 *     },
 *   ],
 *   nodes: [
 *     {
 *       id: 'src',
 *       label: 'src',
 *       icon: 'folder',
 *       size: '12kb',
 *       kind: 'Folder',
 *       children: [
 *         {
 *           id: 'app',
 *           label: 'app.js',
 *           icon: 'file',
 *           size: '12kb',
 *           kind: 'js',
 *         },
 *       ],
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * tree-table:select { value:string, id:string, item:object }
 * tree-table:toggle { id:string, expanded }
 * tree-table:sort { value:string, direction:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Thomas Marchi
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/disclosure-arrow/index.js';
import 'uwc/icon/index.js';
import 'uwc/sort-button/index.js';
import { componentHTML, noValue } from 'uwc';
import { HoverPill } from 'uwc/core/indicator/hoverPill.js';
import { cellHookText, headCell } from 'uwc/core/table/columns.js';
import { SortableTable } from 'uwc/core/table/sortableTable.js';
import {
	findTreeItem,
	findTreeRow,
	flattenTree,
	flipExpanded,
	rowPressSelects,
	rowPressToggles,
	seedExpandedIds,
	TREE_MAX_DEPTH,
	treeChildren,
	treeItemId,
	treeItemValue,
	TreeRow,
	treeRowSignature,
} from 'uwc/tree/index.js';
import { TreeKeys } from 'uwc/tree/keys.js';
// The name column when the columns name none.
const NAME_COLUMN = Object.freeze({
	key: 'label',
	label: 'Name',
});
// A column's track when it sets no width: the name column, then every other.
const NAME_TRACK = 'minmax(12rem, 1.6fr)';
const CELL_TRACK = 'minmax(5rem, 1fr)';
/*
 * Rows move as they open, close and sort: a row that stays glides to its new
 * place, a branch's rows come down in under it, and a closed branch's rows go
 * up into it. The default key, the row's id, follows a row wherever it moves.
 */
const ROW_LIST = {
	motion: {
		enter: 'fade-in-down',
		leave: 'fade-out-up',
	},
};
// A column that draws a cell of its own. The name column is the tree cell, and the icon column is the row's icon.
function drawsCell(column) {
	const key = column?.key;
	return Boolean(key) && key !== 'label' && key !== 'icon';
}
function trackOf(column, fallback) {
	return column?.width || fallback;
}
// Every node by id, so a cell reads its own node's field.
function indexTreeItems(items, byId, depth) {
	if (!Array.isArray(items) || depth >= TREE_MAX_DEPTH) {
		return;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!item) {
			continue;
		}
		byId.set(treeItemId(item), item);
		indexTreeItems(treeChildren(item), byId, depth + 1);
	}
}
export class UITreeTableRow extends TreeRow {
	static url = import.meta.url;
	static styles = {
		treeTable: './index.css',
	};
	static state = {
		cells: [],
	};
	eventPrefix() {
		return 'tree-table-row';
	}
	cellKey(item, index) {
		return item?.key ?? index;
	}
	renderCell(item) {
		return componentHTML`<span class="tree-table-td truncate" role="gridcell" data-text-align=${item.align || 'start'}>${item.text}</span>`;
	}
	render() {
		this.html`
			<div #face class="tree-table-row" role="row"
				aria-level=${this.ariaLevel}
				aria-expanded=${this.ariaExpanded}
				aria-selected=${this.state.selected ? 'true' : 'false'}
				aria-disabled=${this.state.disabled ? 'true' : 'false'}
				tabindex=${this.tabIndex}
				?data-selected=${this.state.selected}
				?data-focused=${this.state.focused}
				?data-disabled=${this.state.disabled}
				style=${this.indentVar}
				@click=${this.handleActivate}>
				<div class="tree-table-tree" role="gridcell" data-direction="row" data-align="center" data-gap="xs">
					<span class="tree-table-caret" data-interactive data-direction="row" data-inline data-align="center" data-justify="center" ?data-leaf=${this.isLeaf} aria-hidden="true" @click=${this.handleToggle}>
						<ui-disclosure-arrow .state.expanded=${this.state.expanded} .state.size=${'sm'}></ui-disclosure-arrow>
					</span>
					${this.iconPart}
					<span class="tree-table-label truncate">${this.state.label}</span>
				</div>
				${this.list('cells', this.renderCell, this.cellKey)}
			</div>
		`;
	}
	iconPart() {
		if (this.iconHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="tree-table-icon" .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>`;
	}
}
customElements.define('ui-tree-table-row', UITreeTableRow);
export class UITreeTable extends SortableTable {
	static url = import.meta.url;
	static styles = {
		glidePill: '../../core/indicator/glide-pill.css',
		rowPill: '../../core/table/row-pill.css',
		treeTable: './index.css',
	};
	static state = {
		items: [],
		columns: [],
		rows: [],
		value: '',
		branchPress: 'both',
		expandDepth: 1,
		emptyMessage: 'No rows.',
		headCells: [],
		// The id of the row that holds the focus. The first row that is not disabled when it names none.
		activeIndex: '',
	};
	expandedSet = new Set();
	itemsById = new Map();
	rowsSignature = '';
	treeKeys = new TreeKeys(this, 'ui-tree-table-row');
	/*
	 * The row pill, as ui-table draws it. It takes a row's layout box, so a row
	 * still gliding to the place a branch or a sort gave it keeps the pill on it.
	 */
	rowPill = new HoverPill(this, {
		pill: 'row_pill',
		items: 'rowHolders',
		fit: 'box',
	});
	onDisconnect() {
		this.rowPill.hide();
	}
	onConnect() {
		super.onConnect();
		this.ingest();
		this.observe(['items', 'columns'], this.ingest);
		this.observe(['expandDepth'], this.reseed);
		this.observe(['value', 'activeIndex'], this.recomputeRows);
		this.on('keydown', this.handleKeydown);
		this.observe([
			'sortable', 'sortKey', 'sortDirection', 'serverSort',
		], this.resort);
	}
	eventPrefix() {
		return 'tree-table';
	}
	columnFor(key) {
		const columns = this.state.columns;
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			if (columns[index]?.key === key) {
				return columns[index];
			}
		}
		return null;
	}
	// The name column comes first, as every row draws its tree cell first, then each column that draws a cell.
	syncHead() {
		const columns = this.state.columns;
		const count = columns.length;
		const sortable = this.state.sortable;
		const sortKey = this.state.sortKey;
		const direction = this.state.sortDirection;
		const cells = [headCell(this.columnFor('label') ?? NAME_COLUMN, sortable, sortKey, direction)];
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			if (drawsCell(column)) {
				cells.push(headCell(column, sortable, sortKey, direction));
			}
		}
		this.state.headCells = cells;
	}
	/*
	 * New rows keep the branches that were open, since a server sort hands in
	 * the same tree in a new order. A node the table has not held yet opens to
	 * expandDepth, and a node that is gone drops out.
	 */
	ingest() {
		const known = this.itemsById;
		const opened = this.expandedSet;
		const seeded = new Set();
		this.itemsById = new Map();
		this.expandedSet = new Set();
		indexTreeItems(this.state.items, this.itemsById, 0);
		seedExpandedIds(this.state.items, Number(this.state.expandDepth) || 0, seeded, 0);
		for (const id of seeded) {
			if (!known.has(id)) {
				this.expandedSet.add(id);
			}
		}
		for (const id of opened) {
			if (this.itemsById.has(id)) {
				this.expandedSet.add(id);
			}
		}
		this.syncHead();
		this.recomputeRows();
	}
	// A new expandDepth opens the tree again to that depth.
	reseed() {
		this.expandedSet = new Set();
		seedExpandedIds(this.state.items, Number(this.state.expandDepth) || 0, this.expandedSet, 0);
		this.recomputeRows();
	}
	// A sort keeps which branches are open: only the head and the order of the rows change.
	resort() {
		this.syncHead();
		this.recomputeRows();
	}
	/*
	 * One cell: the node's field as text, or what the column's renderCell
	 * function makes of it (a size in bytes shown as 12 KB). The rows sort by
	 * the field, never by the words.
	 */
	cellFor(row, column) {
		const key = column.key;
		const item = this.itemsById.get(row.id) ?? null;
		const value = item?.[key];
		const align = column.align || 'start';
		let text = noValue(value) ? '' : String(value);
		if (column.renderCell) {
			text = cellHookText(column.renderCell, {
				key,
				value,
				item,
				text,
				align,
			}) ?? text;
		}
		return {
			id: `${row.id}:${key}`,
			key,
			text,
			align,
		};
	}
	attachCells(rows) {
		const columns = this.state.columns;
		const count = rows.length;
		const colCount = columns.length;
		for (let index = 0; index < count; index += 1) {
			const row = rows[index];
			const cells = [];
			for (let colIndex = 0; colIndex < colCount; colIndex += 1) {
				const column = columns[colIndex];
				if (drawsCell(column)) {
					cells.push(this.cellFor(row, column));
				}
			}
			row.cells = cells;
		}
	}
	// The order each branch's rows run in: the sorted column's field, read as its sortAs says. No sort, or a sort the page makes, keeps the given order.
	rowOrder() {
		const key = this.rowSortKey();
		if (!key) {
			return null;
		}
		return {
			key,
			direction: this.state.sortDirection,
			kind: this.columnFor(key)?.sortAs,
		};
	}
	recomputeRows() {
		const selectedSet = new Set();
		if (this.state.value !== '' && this.state.value != null) {
			selectedSet.add(String(this.state.value));
		}
		const rows = flattenTree(this.state.items, {
			expandedSet: this.expandedSet,
			filterText: '',
			selectedSet,
			focusedId: String(this.state.activeIndex || ''),
			order: this.rowOrder(),
		});
		this.attachCells(rows);
		const signature = rows.map(treeRowSignature).join('\n');
		if (signature === this.rowsSignature) {
			this.treeKeys.seed();
			return;
		}
		this.rowsSignature = signature;
		this.state.rows = rows;
		this.treeKeys.seed();
		// A branch that opens or closes, or a sort, moves the rows: the pill follows its row, and goes with a row that left.
		this.rowPill.relight();
	}
	// A press anywhere on a row takes the focus: a branch opens or closes and the row is selected, as branchPress says.
	handleRowSelect(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return;
		}
		const row = findTreeRow(this.state.rows, id);
		if (row?.disabled === true) {
			return;
		}
		this.state.activeIndex = id;
		if (rowPressToggles(row, this.state.branchPress, false)) {
			this.toggleRow(id);
		}
		if (rowPressSelects(row, this.state.branchPress, false)) {
			this.activateRow(id);
		}
	}
	/**
	 * Selects a row and emits tree-table:select: a press and Enter or Space land here. A disabled row is never selected.
	 * @param {string} id - The row's id.
	 */
	activateRow(id) {
		if (findTreeRow(this.state.rows, id)?.disabled === true) {
			return;
		}
		const item = findTreeItem(this.state.items, id);
		this.state.value = item ? treeItemValue(item) : id;
		this.state.activeIndex = id;
		this.recomputeRows();
		this.emit('tree-table:select', {
			value: this.state.value,
			id,
			item,
		});
	}
	// The arrows, Home, End, Enter and Space: the tree family's keys (uwc/tree/keys.js).
	handleKeydown(domEvent) {
		this.treeKeys.handleKeydown(domEvent);
	}
	// A press between the rows focuses their box, and the focus moves on to the row that holds it. A row the keys reach takes the pill.
	handleBodyFocusIn(domEvent) {
		this.treeKeys.handleFocusIn(domEvent);
		this.rowPill.focusIn(domEvent);
	}
	handleBodyFocusOut(domEvent) {
		this.rowPill.focusOut(domEvent, this.refs.body);
	}
	handleRowOver(domEvent) {
		this.rowPill.pointerOver(domEvent);
	}
	handleRowLeave() {
		this.rowPill.pointerLeave();
	}
	rowHolders() {
		return [this.refs.body];
	}
	handleRowToggle(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return;
		}
		this.toggleRow(id);
	}
	/**
	 * Opens or closes a branch and emits tree-table:toggle: a press and the caret both land here.
	 * @param {string} id - The branch's id.
	 */
	toggleRow(id) {
		const expanded = flipExpanded(this.expandedSet, id);
		this.recomputeRows();
		this.emit('tree-table:toggle', {
			id,
			expanded,
		});
	}
	// One track per drawn column, in the order the head and the rows draw them. A column's width wins.
	gridStyle() {
		const columns = this.state.columns;
		const count = columns.length;
		const tracks = [trackOf(this.columnFor('label'), NAME_TRACK)];
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			if (drawsCell(column)) {
				tracks.push(trackOf(column, CELL_TRACK));
			}
		}
		return `--tree-table-cols:${tracks.join(' ')}`;
	}
	headKey(cell) {
		return cell.id;
	}
	// A column a press sorts is a sort button. aria-sort names the column the rows run by.
	renderHead(cell) {
		if (cell.sortable) {
			return this.partial`<div class="tree-table-th" role="columnheader" data-sortable aria-sort=${cell.ariaSort}><ui-sort-button .state.label=${cell.label} .state.value=${cell.key} .state.sorted=${cell.sorted} .state.direction=${cell.direction} .state.align=${cell.align}></ui-sort-button></div>`;
		}
		return componentHTML`<div class="tree-table-th truncate" role="columnheader" data-text-align=${cell.align} aria-sort=${cell.ariaSort}>${cell.label}</div>`;
	}
	hasRows() {
		return this.state.rows.length > 0;
	}
	emptyPart() {
		if (this.hasRows()) {
			return '';
		}
		return this.htmlElement`<div class="tree-table-empty">${this.state.emptyMessage}</div>`;
	}
	render() {
		this.html`
			<div class="tree-table" role="treegrid" style=${this.gridStyle}>
				<div class="tree-table-head" role="row" @sort-button:change=${this.handleSortChange}>
					${this.list('headCells', this.renderHead, this.headKey)}
				</div>
				<div #body class="tree-table-body" tabindex="-1"
					@focusin=${this.handleBodyFocusIn}
					@focusout=${this.handleBodyFocusOut}
					@pointerover=${this.handleRowOver}
					@pointerleave=${this.handleRowLeave}
					@tree-table-row:select=${this.handleRowSelect}
					@tree-table-row:toggle=${this.handleRowToggle}>
					<span #row_pill class="tree-table-pill row-pill glide-pill" data-pace="fast" aria-hidden="true"></span>
					${this.list('rows', UITreeTableRow, ROW_LIST)}
					${this.emptyPart}
				</div>
			</div>
		`;
	}
}
customElements.define('ui-tree-table', UITreeTable);
