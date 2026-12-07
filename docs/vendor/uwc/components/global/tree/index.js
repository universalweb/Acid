/**
 * <i0-component name="tree" tag="ui-tree" version="1.3.1">
 *
 * NAME: tree
 * TAG: ui-tree
 * VERSION: 1.3.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A list of nested items. A row selects one value, or several, and a
 * press anywhere on a branch row opens or closes it. Only open branches
 * are drawn. The arrow keys move between the rows and open or close a
 * branch. A named tree submits value under single, and one entry per
 * values item under multiple.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-tree
 *   .state.items=${this.state.nodes}
 *   .state.expandDepth=${1}
 *   .state.value=${this.state.picked}
 *   @tree:change=${this.handleChange}></ui-tree>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // tree:change detail.data is value, values.
 * // tree:select detail.data is value, id, item, selected.
 * // The tree writes value. The handler writes the parent's key. The tree holds each node.
 * static state = {
 *   picked: '',
 *   nodes: [
 *     {
 *       id: 'ada',
 *       label: 'Ada',
 *       icon: 'file',
 *     },
 *     {
 *       id: 'team',
 *       label: 'Team',
 *       icon: 'folder',
 *       children: [
 *         {
 *           id: 'bea',
 *           label: 'Bea',
 *           icon: 'file',
 *         },
 *       ],
 *     },
 *   ],
 * };
 * handleChange(domEvent) {
 *   this.state.picked = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * tree:select { value:string, id:string, item:object, selected }
 * tree:change { value:any, values:array }
 * tree:toggle { id:string, expanded }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Thomas Marchi
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/disclosure-arrow/index.js';
import 'uwc/icon/index.js';
import { FormControl, WebComponent } from 'uwc';
import { sortRows } from 'uwc/core/sort/compare.js';
import { isArray } from 'uwc/core/utilities.js';
import { TreeKeys } from './keys.js';
export const TREE_MAX_DEPTH = 100;
export function treeItemId(item) {
	if (!item) {
		return '';
	}
	if (item.id != null && item.id !== '') {
		return String(item.id);
	}
	if (item.value != null && item.value !== '') {
		return String(item.value);
	}
	return '';
}
export function treeItemValue(item) {
	if (!item) {
		return '';
	}
	if (item.value != null && item.value !== '') {
		return item.value;
	}
	return treeItemId(item);
}
export function treeItemLabel(item) {
	if (!item) {
		return '';
	}
	if (item.label != null && item.label !== '') {
		return String(item.label);
	}
	return String(treeItemValue(item));
}
export function treeChildren(item) {
	const kids = item?.children;
	if (!Array.isArray(kids)) {
		return [];
	}
	return kids;
}
export function findTreeItem(items, needle, depth) {
	const walkDepth = depth ?? 0;
	if (!Array.isArray(items) || walkDepth >= TREE_MAX_DEPTH || needle == null || needle === '') {
		return null;
	}
	const target = String(needle);
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!item) {
			continue;
		}
		// Match id OR value — tree emits treeItemValue while form hosts may store either.
		if (treeItemId(item) === target || String(treeItemValue(item)) === target) {
			return item;
		}
		const found = findTreeItem(treeChildren(item), target, walkDepth + 1);
		if (found) {
			return found;
		}
	}
	return null;
}
export const PATH_SEPARATOR = '.';
export const DISPLAY_SEPARATOR = ' / ';
function findAtLevel(items, segment) {
	if (!Array.isArray(items) || !segment) {
		return null;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (item && treeItemId(item) === segment) {
			return item;
		}
	}
	return null;
}
/**
 * Dotted id-path from the tree root to `node` (identity). Empty if the node is
 * not in `items` or any hop lacks an id. Labels are never path keys — duplicate
 * sibling labels are lossless; an id containing `.` is a data error.
 * @param {object[]} items - Tree roots.
 * @param {object} node - Live node object from that tree.
 * @param {number} [depth] - Walk depth.
 * @returns {string} `'a.b.c'` or `''`.
 */
export function pathFor(items, node, depth) {
	const walkDepth = depth ?? 0;
	if (!node || !Array.isArray(items) || walkDepth >= TREE_MAX_DEPTH) {
		return '';
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!item) {
			continue;
		}
		const id = treeItemId(item);
		if (!id) {
			continue;
		}
		if (item === node) {
			return id;
		}
		const nested = pathFor(treeChildren(item), node, walkDepth + 1);
		if (nested) {
			return `${id}${PATH_SEPARATOR}${nested}`;
		}
	}
	return '';
}
/**
 * Walk a dotted id-path. Missing hop, empty segment, or empty path → `null`
 * (fail soft — never throw).
 * @param {object[]} items - Tree roots.
 * @param {string} path - `'a.b.c'`.
 * @returns {object|null} The live node, or null.
 */
export function nodeAt(items, path) {
	if (!Array.isArray(items) || path == null || path === '') {
		return null;
	}
	const parts = String(path).split(PATH_SEPARATOR);
	const partCount = parts.length;
	let level = items;
	let found = null;
	for (let index = 0; index < partCount; index += 1) {
		const segment = parts[index];
		if (!segment) {
			return null;
		}
		found = findAtLevel(level, segment);
		if (!found) {
			return null;
		}
		if (index < partCount - 1) {
			level = treeChildren(found);
		}
	}
	return found;
}
/**
 * Presentational trail of labels for a node. Slash-separated; distinct from
 * the dotted VALUE path. A label that contains `/` or `.` is display-only.
 * @param {object[]} items - Tree roots.
 * @param {object} node - Live node object from that tree.
 * @returns {string} `'Root / Branch / Leaf'` or the node's own label.
 */
export function displayPath(items, node) {
	const path = pathFor(items, node);
	if (!path) {
		return treeItemLabel(node);
	}
	const parts = path.split(PATH_SEPARATOR);
	const labels = [];
	let level = items;
	const partCount = parts.length;
	for (let index = 0; index < partCount; index += 1) {
		const item = findAtLevel(level, parts[index]);
		if (!item) {
			break;
		}
		labels.push(treeItemLabel(item));
		level = treeChildren(item);
	}
	if (labels.length === 0) {
		return treeItemLabel(node);
	}
	return labels.join(DISPLAY_SEPARATOR);
}
export function treeRowSignature(row) {
	// cells/icon/disabled included so tree-table column stamps and tree chrome
	// changes force recomputeRows (signature gate otherwise keeps stale rows).
	const cells = Array.isArray(row.cells) ? row.cells.map((cell) => {
		return `${cell?.key ?? ''}:${cell?.text ?? ''}`;
	}).join('|') : '';
	return `${row.id}\t${row.expanded ? 1 : 0}\t${row.selected ? 1 : 0}\t${row.focused ? 1 : 0}\t${row.label}\t${row.icon || ''}\t${row.disabled ? 1 : 0}\t${cells}`;
}
function itemMatchesFilter(item, filterText) {
	if (!filterText) {
		return true;
	}
	const label = treeItemLabel(item).toLowerCase();
	const idText = treeItemId(item).toLowerCase();
	return label.includes(filterText) || idText.includes(filterText);
}
function stampCopyKeys(row, item, copyKeys) {
	if (!copyKeys) {
		return;
	}
	const keyCount = copyKeys.length;
	for (let index = 0; index < keyCount; index += 1) {
		const key = copyKeys[index];
		if (key === 'children' || key === 'id' || key === 'label' || key === 'icon') {
			continue;
		}
		const raw = item[key];
		if (raw == null || typeof raw === 'object') {
			row[key] = raw == null ? '' : String(raw);
			continue;
		}
		row[key] = raw;
	}
}
// The value a node sorts by: the words it shows for the name, else its own field.
function treeSortValue(item, key) {
	if (key === 'label') {
		return treeItemLabel(item);
	}
	return item?.[key];
}
function collectVisible(items, depth, rowsOut, ctx) {
	if (!Array.isArray(items) || depth >= TREE_MAX_DEPTH) {
		return false;
	}
	// An order sorts each node's children among themselves, so a branch keeps its own rows under it.
	const level = ctx.orderKey ? sortRows(items, ctx.orderKey, ctx.orderDirection, ctx.orderKind, treeSortValue) : items;
	const count = level.length;
	let keptAny = false;
	for (let index = 0; index < count; index += 1) {
		const item = level[index];
		if (!item) {
			continue;
		}
		const id = treeItemId(item);
		const kids = treeChildren(item);
		const expandable = kids.length > 0 && depth < TREE_MAX_DEPTH;
		const selfMatch = itemMatchesFilter(item, ctx.filterText);
		const descend = expandable && (Boolean(ctx.filterText) || ctx.expandedSet.has(id));
		const row = {
			id,
			value: treeItemValue(item),
			label: treeItemLabel(item),
			icon: item.icon || '',
			depth,
			expandable,
			expanded: false,
			selected: ctx.selectedSet.has(id) || ctx.selectedSet.has(String(treeItemValue(item))),
			focused: ctx.focusedId === id,
			disabled: item.disabled === true,
		};
		stampCopyKeys(row, item, ctx.copyKeys);
		rowsOut.push(row);
		const childRows = [];
		let keptChild = false;
		if (descend) {
			keptChild = collectVisible(kids, depth + 1, childRows, ctx);
		}
		if (ctx.filterText && !selfMatch && !keptChild) {
			rowsOut.pop();
			continue;
		}
		const showChildren = ctx.filterText ? keptChild : descend;
		row.expanded = showChildren;
		if (showChildren) {
			const childCount = childRows.length;
			for (let childIndex = 0; childIndex < childCount; childIndex += 1) {
				rowsOut.push(childRows[childIndex]);
			}
		}
		keptAny = true;
	}
	return keptAny;
}
/**
 * The rows on show: every root, and the children of each open branch under it.
 * @param {object[]} items - Tree roots.
 * @param {object} options - expandedSet, filterText, selectedSet, focusedId, copyKeys, and order: { key, direction, kind }, which sorts the children of each node among themselves (core/sort/compare.js).
 * @returns {object[]} The rows, top to bottom.
 */
export function flattenTree(items, options) {
	const rows = [];
	const selectedSet = options.selectedSet instanceof Set ? options.selectedSet : new Set();
	const order = options.order;
	collectVisible(Array.isArray(items) ? items : [], 0, rows, {
		expandedSet: options.expandedSet instanceof Set ? options.expandedSet : new Set(),
		filterText: options.filterText || '',
		selectedSet,
		focusedId: options.focusedId || '',
		copyKeys: options.copyKeys || null,
		orderKey: order?.key ?? '',
		orderDirection: order?.direction,
		orderKind: order?.kind,
	});
	return rows;
}
export function seedExpandedIds(items, expandDepth, expandedSet, depth) {
	const walkDepth = depth ?? 0;
	if (!Array.isArray(items) || walkDepth >= expandDepth || walkDepth >= TREE_MAX_DEPTH) {
		return;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!item) {
			continue;
		}
		const kids = treeChildren(item);
		if (kids.length === 0) {
			continue;
		}
		expandedSet.add(treeItemId(item));
		seedExpandedIds(kids, expandDepth, expandedSet, walkDepth + 1);
	}
}
export function collectAllExpandableIds(items, expandedSet, depth) {
	const walkDepth = depth ?? 0;
	if (!Array.isArray(items) || walkDepth >= TREE_MAX_DEPTH) {
		return;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!item) {
			continue;
		}
		const kids = treeChildren(item);
		if (kids.length === 0) {
			continue;
		}
		expandedSet.add(treeItemId(item));
		collectAllExpandableIds(kids, expandedSet, walkDepth + 1);
	}
}
const BRANCH_PRESSES = new Set([
	'both', 'toggle', 'select',
]);
/**
 * A known branchPress, else both.
 * @param {string} value - The branchPress state.
 * @returns {string} both, toggle or select.
 */
function branchPressValue(value) {
	if (BRANCH_PRESSES.has(value)) {
		return value;
	}
	return 'both';
}
/**
 * A press on a branch row opens or closes it, unless branchPress is select. A
 * filter shows every branch with a match open, so a press has nothing to close.
 * @param {object|null} row - The pressed row.
 * @param {string} branchPress - both, toggle or select.
 * @param {boolean} filtering - A filter narrows the rows.
 * @returns {boolean} The press opens or closes the row.
 */
export function rowPressToggles(row, branchPress, filtering) {
	return row?.expandable === true && filtering !== true && branchPressValue(branchPress) !== 'select';
}
/**
 * A press selects its row, unless branchPress is toggle and the press opened or closed it.
 * @param {object|null} row - The pressed row.
 * @param {string} branchPress - both, toggle or select.
 * @param {boolean} filtering - A filter narrows the rows.
 * @returns {boolean} The press selects the row.
 */
export function rowPressSelects(row, branchPress, filtering) {
	return branchPressValue(branchPress) !== 'toggle' || rowPressToggles(row, branchPress, filtering) !== true;
}
/**
 * Opens a closed branch or closes an open one.
 * @param {Set<string>} expandedSet - Ids of the open branches.
 * @param {string} id - The branch.
 * @returns {boolean} The branch is open now.
 */
export function flipExpanded(expandedSet, id) {
	if (expandedSet.has(id)) {
		expandedSet.delete(id);
		return false;
	}
	expandedSet.add(id);
	return true;
}
/**
 * The drawn row with an id.
 * @param {object[]} rows - Rows from flattenTree.
 * @param {string} id - The row's id.
 * @returns {object|null} The row, or null.
 */
export function findTreeRow(rows, id) {
	const count = rows.length;
	const needle = String(id);
	for (let index = 0; index < count; index += 1) {
		if (rows[index].id === needle) {
			return rows[index];
		}
	}
	return null;
}
/*
 * The row contract ui-tree-node and ui-tree-table-row share: a press selects the
 * row, the caret opens or closes it without selecting, and a disabled row does
 * neither. Not a custom element and no sheet of its own, so a table row never
 * loads the tree's styles. A subclass names its events through eventPrefix().
 */
export class TreeRow extends WebComponent {
	static state = {
		id: '',
		value: '',
		label: '',
		icon: '',
		depth: 0,
		expandable: false,
		expanded: false,
		selected: false,
		disabled: false,
		// The row holds the owner's roving focus (TreeKeys), so it is the one tab stop.
		focused: false,
	};
	tabIndex() {
		return this.state.focused ? 0 : -1;
	}
	// The owner's keys move the focus onto the row's own box.
	focusFace() {
		this.refs.face?.focus();
	}
	// A press anywhere on the row. The owner's branchPress says whether it opens, closes or selects the row.
	handleActivate() {
		if (this.state.disabled === true) {
			return;
		}
		this.emit(`${this.eventPrefix()}:select`, {
			id: this.state.id,
			value: this.state.value,
		});
	}
	/*
	 * The caret opens or closes the row without selecting it, so its press stops
	 * at the caret. It is not focusable: the press focuses the row, the owner's
	 * roving focus, rather than a control hidden from assistive technology.
	 */
	handleToggle(domEvent) {
		if (this.state.expandable !== true || this.state.disabled === true) {
			return;
		}
		domEvent.stopPropagation();
		this.emit(`${this.eventPrefix()}:toggle`, {
			id: this.state.id,
			expanded: this.state.expanded !== true,
		});
	}
	indentVar() {
		return `--depth:${this.state.depth}`;
	}
	ariaLevel() {
		return this.state.depth + 1;
	}
	ariaExpanded() {
		return this.state.expandable ? String(this.state.expanded) : null;
	}
	isLeaf() {
		return this.state.expandable !== true;
	}
	iconHidden() {
		return !this.state.icon;
	}
}
export class UITreeNode extends TreeRow {
	static url = import.meta.url;
	static styles = {
		tree: './index.css',
	};
	eventPrefix() {
		return 'tree-node';
	}
	render() {
		this.html`
			<div #face class="tree-node" data-direction="row" data-align="center" data-gap="sm" role="treeitem"
				data-depth=${this.state.depth}
				?data-selected=${this.state.selected}
				?data-focused=${this.state.focused}
				?data-disabled=${this.state.disabled}
				?data-expanded=${this.state.expanded}
				aria-level=${this.ariaLevel}
				aria-selected=${this.state.selected ? 'true' : 'false'}
				aria-expanded=${this.ariaExpanded}
				aria-disabled=${this.state.disabled ? 'true' : 'false'}
				tabindex=${this.tabIndex}
				style=${this.indentVar}
				@click=${this.handleActivate}>
				<span class="tree-node-caret" data-direction="row" data-inline data-align="center" data-justify="center" ?data-leaf=${this.isLeaf} aria-hidden="true" @click=${this.handleToggle}>
					<ui-disclosure-arrow .state.expanded=${this.state.expanded} .state.size=${'sm'}></ui-disclosure-arrow>
				</span>
				${this.iconPart}
				<span class="tree-node-label truncate">${this.state.label}</span>
			</div>
		`;
	}
	iconPart() {
		if (this.iconHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="tree-node-icon" .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>`;
	}
}
customElements.define('ui-tree-node', UITreeNode);
export class UITree extends FormControl {
	static url = import.meta.url;
	static styles = {
		tree: './index.css',
	};
	static state = {
		items: [],
		rows: [],
		value: '',
		values: [],
		multiple: false,
		branchPress: 'both',
		filter: '',
		expandDepth: 1,
		activeIndex: '',
		disabled: false,
		emptyMessage: 'No items.',
		showFilter: false,
	};
	expandedSet = new Set();
	rowsSignature = '';
	ready = false;
	treeKeys = new TreeKeys(this, 'ui-tree-node');
	/**
	 * Single returns the value. Multiple returns the values array.
	 * @returns {*|Array} The model.
	 */
	readValue() {
		if (this.state.multiple === true) {
			const values = this.state.values;
			return isArray(values) ? values : [];
		}
		return this.state.value;
	}
	/**
	 * Silent. A press still emits through activateRow.
	 * @param {*} next - The next model.
	 * @returns {void}
	 */
	writeValue(next) {
		if (this.state.multiple === true) {
			this.state.values = isArray(next) ? next.slice() : [];
			return;
		}
		if (next === null || next === undefined) {
			this.state.value = '';
			return;
		}
		this.state.value = next;
	}
	/**
	 * The active row's face, else a selected row's, else the first row's.
	 * @returns {HTMLElement|null} The face a bubble can focus.
	 */
	validityAnchor() {
		const activeId = this.state.activeIndex;
		if (activeId !== '' && activeId != null) {
			const activeFace = this.treeKeys.rowElement(String(activeId))?.refs?.face ?? null;
			if (activeFace) {
				return activeFace;
			}
		}
		const nodes = this.findComponents('ui-tree-node');
		const count = nodes.length;
		if (count === 0) {
			return null;
		}
		for (let index = 0; index < count; index += 1) {
			const node = nodes[index];
			if (node.state?.selected === true) {
				return node.refs?.face ?? nodes[0].refs?.face ?? null;
			}
		}
		return nodes[0].refs?.face ?? null;
	}
	onConnect() {
		super.onConnect();
		this.ready = true;
		this.ingest();
		this.observe(['items', 'expandDepth'], this.ingest);
		this.observe([
			'filter', 'value', 'values', 'activeIndex', 'multiple',
		], this.recomputeRows);
		this.observe([
			'values',
			'multiple',
		], this.syncFormControl);
		this.on('keydown', this.handleKeydown);
	}
	ingest() {
		this.expandedSet = new Set();
		seedExpandedIds(this.state.items, Number(this.state.expandDepth) || 0, this.expandedSet, 0);
		this.recomputeRows();
	}
	selectedSet() {
		const next = new Set();
		if (this.state.multiple === true) {
			const values = this.state.values;
			if (Array.isArray(values)) {
				const count = values.length;
				for (let index = 0; index < count; index += 1) {
					next.add(String(values[index]));
				}
			}
			return next;
		}
		if (this.state.value !== '' && this.state.value != null) {
			next.add(String(this.state.value));
		}
		return next;
	}
	filterText() {
		return String(this.state.filter || '').trim().toLowerCase();
	}
	recomputeRows() {
		const rows = flattenTree(this.state.items, {
			expandedSet: this.expandedSet,
			filterText: this.filterText(),
			selectedSet: this.selectedSet(),
			focusedId: String(this.state.activeIndex || ''),
		});
		const signature = rows.map(treeRowSignature).join('\n');
		if (signature === this.rowsSignature) {
			this.treeKeys.seed();
			return;
		}
		this.rowsSignature = signature;
		this.state.rows = rows;
		this.treeKeys.seed();
	}
	rowById(id) {
		return findTreeRow(this.state.rows, id);
	}
	emitSelection(id) {
		const item = findTreeItem(this.state.items, id);
		const value = item ? treeItemValue(item) : id;
		const selectedSet = this.selectedSet();
		this.emit('tree:select', {
			value,
			id,
			item,
			selected: selectedSet.has(String(id)) || selectedSet.has(String(value)),
		});
		if (this.state.multiple === true) {
			this.emit('tree:change', {
				value: this.state.values,
				values: this.state.values,
			});
			return;
		}
		this.emit('tree:change', {
			value: this.state.value,
			values: this.state.values,
		});
	}
	applySingle(id) {
		const item = findTreeItem(this.state.items, id);
		this.state.value = item ? treeItemValue(item) : id;
		this.state.activeIndex = id;
		this.recomputeRows();
		this.emitSelection(id);
	}
	applyMultiple(id) {
		const item = findTreeItem(this.state.items, id);
		const token = String(item ? treeItemValue(item) : id);
		const current = Array.isArray(this.state.values) ? this.state.values.slice() : [];
		const count = current.length;
		let found = -1;
		for (let index = 0; index < count; index += 1) {
			if (String(current[index]) === token) {
				found = index;
				break;
			}
		}
		if (found >= 0) {
			current.splice(found, 1);
		} else {
			current.push(item ? treeItemValue(item) : id);
		}
		this.state.values = current;
		this.state.activeIndex = id;
		this.recomputeRows();
		this.emitSelection(id);
	}
	/*
	 * The ONE entry point for "select this row", so the pointer path and the
	 * keyboard path cannot drift on what `disabled` means. They had drifted: the
	 * click path refused a disabled row and Enter/Space went straight to
	 * applySingle/applyMultiple with no check, so a keyboard user could select a
	 * node a mouse user could not.
	 */
	activateRow(id) {
		const row = this.rowById(id);
		if (row?.disabled === true) {
			return;
		}
		if (this.state.multiple === true) {
			this.applyMultiple(id);
			return;
		}
		this.applySingle(id);
	}
	/*
	 * A press anywhere on a row. The pressed row takes the focus; a branch opens
	 * or closes and the row is selected, as branchPress says.
	 */
	handleNodeSelect(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (id == null || id === '' || this.controlDisabled() === true) {
			return;
		}
		const row = this.rowById(id);
		if (row?.disabled === true) {
			return;
		}
		const filtering = this.filterText() !== '';
		this.state.activeIndex = id;
		if (rowPressToggles(row, this.state.branchPress, filtering)) {
			this.toggleRow(id);
		}
		if (rowPressSelects(row, this.state.branchPress, filtering)) {
			this.activateRow(id);
		}
	}
	handleNodeToggle(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (id == null || id === '' || this.controlDisabled() === true) {
			return;
		}
		this.toggleRow(id);
	}
	/**
	 * Opens or closes a branch and emits tree:toggle: a press, the caret and the arrow keys all land here.
	 * @param {string} id - The branch's id.
	 */
	toggleRow(id) {
		const expanded = flipExpanded(this.expandedSet, id);
		this.recomputeRows();
		this.emit('tree:toggle', {
			id,
			expanded,
		});
	}
	// The arrows, Home, End, Enter and Space: the tree family's keys (keys.js). A disabled tree takes none.
	handleKeydown(domEvent) {
		if (this.controlDisabled() === true) {
			return;
		}
		this.treeKeys.handleKeydown(domEvent);
	}
	expandAll() {
		this.expandedSet = new Set();
		collectAllExpandableIds(this.state.items, this.expandedSet, 0);
		this.recomputeRows();
	}
	collapseAll() {
		this.expandedSet = new Set();
		this.recomputeRows();
	}
	rowKey(row) {
		return row.id;
	}
	hasRows() {
		return this.state.rows.length > 0;
	}
	filterHidden() {
		return this.state.showFilter !== true;
	}
	filterPart() {
		if (this.filterHidden()) {
			return '';
		}
		return this.htmlElement`<input #search class="tree-search" type="search" dir="auto" placeholder="Filter…" aria-label="Filter tree" $value="filter">`;
	}
	emptyPart() {
		if (this.hasRows()) {
			return '';
		}
		return this.htmlElement`<div class="tree-empty">${this.state.emptyMessage}</div>`;
	}
	render() {
		this.html`
			<div class="tree" data-direction="column" data-gap="sm" ?data-disabled=${this.controlDisabled}>
				${this.filterPart}
				<div class="tree-root" data-direction="column" role="tree" tabindex="-1"
					@tree-node:select=${this.handleNodeSelect}
					@tree-node:toggle=${this.handleNodeToggle}
					@focusin=${this.handleTreeFocusIn}>
					${this.list('rows', UITreeNode, this.rowKey)}
					${this.emptyPart}
				</div>
			</div>
		`;
	}
	// A press between the rows focuses the tree's box, and the focus moves on to the row that holds it.
	handleTreeFocusIn(domEvent) {
		this.treeKeys.handleFocusIn(domEvent);
	}
}
customElements.define('ui-tree', UITree);
