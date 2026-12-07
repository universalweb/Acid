/**
 * <i0-component name="json-inspector" tag="ui-json-inspector" version="1.3.7">
 *
 * NAME: json-inspector
 * TAG: ui-json-inspector
 * VERSION: 1.3.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-json-inspector — A collapsible tree view of any value or JSON
 * text, with search and copy. It takes any JS value or a JSON string,
 * such as raw tx/block payloads or agent tool I/O. Type-tinted values,
 * a per-row copy of the path, the value, or both, live search/filter,
 * and a starting depth limit. The toolbar never sets the inspector's
 * minimum width: the filter field takes a 12rem basis and grows into
 * the row, and the buttons wrap under it in a narrow container.
 * ARCHITECTURE — FLAT ROWS, PARENT OWNS THE DATA.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-json-inspector
 *   .data=${this.state.payload}
 *   .state.expandDepth=${1}
 *   .state.filter=${'signer'}></ui-json-inspector>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   payload: {
 *     signer: 'ada',
 *     block: {
 *       height: 4182907,
 *     },
 *   },
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-json-row
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import { WebComponent } from 'uwc';
import { truncateText } from 'uwc/core/format/text.js';
import { UIJsonRow } from 'uwc/json-row/index.js';
// Characters of a long string the preview keeps before its ellipsis.
const STRING_PREVIEW_MAX = 60;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
const MAX_DEPTH = 100;
// Indent of a copied container value.
const COPY_INDENT = 2;
function isContainer(value) {
	return value !== null && typeof value === 'object';
}
function typeOf(value) {
	if (value === null) {
		return 'null';
	}
	if (Array.isArray(value)) {
		return 'array';
	}
	return typeof value;
}
function entriesOf(value) {
	if (Array.isArray(value)) {
		return value.map((item, index) => {
			return {
				keyLabel: String(index),
				value: item,
				isIndex: true,
			};
		});
	}
	return Object.keys(value).map((key) => {
		return {
			keyLabel: key,
			value: value[key],
			isIndex: false,
		};
	});
}
function rowSignature(row) {
	return `${row.path}\t${row.expanded ? 1 : 0}\t${row.matched ? 1 : 0}\t${row.copyPath ? 1 : 0}\t${row.preview}`;
}
/*
 * A JSON-ready copy of a value under the tree's own limits: a reference back
 * to an ancestor is [Circular], and nothing past MAX_DEPTH is walked. BigInt
 * has no JSON form, so it keeps its literal text.
 */
function jsonSafe(value, ancestors, depth) {
	if (typeof value === 'bigint') {
		return `${value}n`;
	}
	if (!isContainer(value)) {
		return value;
	}
	if (typeof value.toJSON === 'function') {
		return value.toJSON();
	}
	if (ancestors.has(value)) {
		return '[Circular]';
	}
	if (depth >= MAX_DEPTH) {
		return '[…]';
	}
	ancestors.add(value);
	const entries = entriesOf(value);
	const safe = Array.isArray(value) ? [] : {};
	const entryCount = entries.length;
	for (let entryIndex = 0; entryIndex < entryCount; entryIndex++) {
		const entry = entries[entryIndex];
		safe[entry.keyLabel] = jsonSafe(entry.value, ancestors, depth + 1);
	}
	ancestors.delete(value);
	return safe;
}
export class UIJsonInspector extends WebComponent {
	static url = import.meta.url;
	static styles = {
		jsonInspector: './index.css',
	};
	static state = {
		rootLabel: 'root',
		expandDepth: 1,
		filter: '',
		copyPath: true,
		items: [],
	};
	expandedSet = new Set();
	// Toggles made while a filter is active, by path. A new filter text clears them.
	filterOverrides = new Map();
	// Copy text of each row's value, by path, for the current data.
	valueTexts = new Map();
	rootValue = null;
	rawData = null;
	ready = false;
	rowsSignature = '';
	get data() {
		return this.rawData;
	}
	set data(value) {
		this.rawData = value;
		if (this.ready) {
			this.ingest();
		}
	}
	onConnect() {
		this.ready = true;
		this.ingest();
		this.observe([
			'expandDepth',
			'rootLabel',
		], this.ingest);
		this.observe(['filter'], this.syncFilter);
		this.observe(['copyPath'], this.recomputeRows);
	}
	ingest() {
		this.rootValue = this.parseData(this.rawData);
		this.expandedSet = new Set();
		this.filterOverrides = new Map();
		this.valueTexts = new Map();
		// New data reaches the rows even when every preview reads the same.
		this.rowsSignature = '';
		this.seedExpanded(this.rootValue, this.rootPath(), 0, new Set());
		this.recomputeRows();
	}
	// A new filter text starts again from what the filter reveals.
	syncFilter() {
		this.filterOverrides = new Map();
		this.recomputeRows();
	}
	isFiltering() {
		return this.state.filter.trim() !== '';
	}
	parseData(raw) {
		if (typeof raw !== 'string') {
			return raw;
		}
		// A string MIGHT be serialized JSON; parse-or-keep is the only honest test
		// (validity isn't checkable without parsing), so try/catch is correct here.
		try {
			return JSON.parse(raw);
		} catch {
			return raw;
		}
	}
	rootPath() {
		return this.state.rootLabel || 'root';
	}
	childPath(parentPath, entry) {
		if (entry.isIndex) {
			return `${parentPath}[${entry.keyLabel}]`;
		}
		if (IDENTIFIER.test(entry.keyLabel)) {
			return `${parentPath}.${entry.keyLabel}`;
		}
		// Non-identifier key (spaces, dots, leading digit, 0x…) → bracket+quote so
		// the copied path actually resolves. JSON.stringify quotes AND escapes.
		return `${parentPath}[${JSON.stringify(entry.keyLabel)}]`;
	}
	seedExpanded(value, path, depth, seen) {
		if (depth >= this.state.expandDepth || depth >= MAX_DEPTH || !isContainer(value) || seen.has(value)) {
			return;
		}
		seen.add(value);
		this.expandedSet.add(path);
		for (const entry of entriesOf(value)) {
			this.seedExpanded(entry.value, this.childPath(path, entry), depth + 1, seen);
		}
		seen.delete(value);
	}
	collectAllPaths(value, path, seen, depth, paths) {
		if (!isContainer(value) || seen.has(value) || depth >= MAX_DEPTH) {
			return;
		}
		seen.add(value);
		paths.add(path);
		for (const entry of entriesOf(value)) {
			this.collectAllPaths(entry.value, this.childPath(path, entry), seen, depth + 1, paths);
		}
		seen.delete(value);
	}
	allContainerPaths() {
		const paths = new Set();
		this.collectAllPaths(this.rootValue, this.rootPath(), new Set(), 0, paths);
		return paths;
	}
	/*
	 * The whole value as text: the value copy copies it, and the copy at the
	 * row's end appends it to the path. A container is
	 * pretty JSON, seeded with the row's ancestors so a cycle reads [Circular]
	 * exactly where the tree shows it. Cached per path until new data.
	 */
	valueTextFor(path, value, valueType, cyclic, ancestors) {
		const cached = this.valueTexts.get(path);
		if (cached !== undefined) {
			return cached;
		}
		let text;
		if (cyclic) {
			text = '[Circular]';
		} else if (isContainer(value)) {
			text = JSON.stringify(jsonSafe(value, new Set(ancestors), 0), null, COPY_INDENT);
		} else if (valueType === 'string') {
			text = JSON.stringify(value);
		} else {
			text = this.previewFor(value, valueType, 0);
		}
		this.valueTexts.set(path, text);
		return text;
	}
	previewFor(value, valueType, childCount) {
		switch (valueType) {
			case 'string': {
				return `"${truncateText(value, STRING_PREVIEW_MAX)}"`;
			}
			case 'null': {
				return 'null';
			}
			case 'undefined': {
				return 'undefined';
			}
			case 'function': {
				return 'ƒ ()';
			}
			case 'array': {
				return childCount === 0 ? '[ ]' : `[ ${childCount} ]`;
			}
			case 'object': {
				return childCount === 0 ? '{ }' : `{ ${childCount} }`;
			}
			default: {
				return String(value);
			}
		}
	}
	entryMatches(entry, value, valueType, filterText) {
		if (String(entry.keyLabel).toLowerCase().includes(filterText)) {
			return true;
		}
		if (valueType === 'string' || valueType === 'number' || valueType === 'boolean' || valueType === 'null') {
			return String(value).toLowerCase().includes(filterText);
		}
		return false;
	}
	recomputeRows() {
		const filterText = this.state.filter.trim().toLowerCase();
		const rows = [];
		this.collect({
			keyLabel: this.state.rootLabel,
			value: this.rootValue,
			isIndex: false,
		}, this.rootPath(), 0, rows, filterText, new Set());
		// Skip the write when the flattened result is render-identical — an idempotent
		// recompute (Expand-all twice, a filter keystroke that doesn't change the set)
		// would otherwise reassign a structurally-equal array and trip the wasted-set
		// guard (no new array in state → no echo, matching the controlled-primitive rule).
		const signature = rows.map(rowSignature).join('\n');
		if (signature === this.rowsSignature) {
			return;
		}
		this.rowsSignature = signature;
		this.state.items = rows;
	}
	collect(entry, path, depth, rowsOut, filterText, seen) {
		const value = entry.value;
		const valueType = typeOf(value);
		const container = isContainer(value);
		const cyclic = container && seen.has(value);
		const childEntries = container && !cyclic ? entriesOf(value) : [];
		// Hard depth cap is the real backstop: a value reached through reactive state
		// is a lazy clone with no stable identity, so `seen` can't catch its cycle —
		// only refusing to descend past MAX_DEPTH guarantees termination.
		const expandable = childEntries.length > 0 && depth < MAX_DEPTH;
		const filtering = filterText !== '';
		const selfMatches = filtering && this.entryMatches(entry, value, valueType, filterText);
		// A toggle made under the active filter wins over what the filter or the expand set would show.
		const override = this.filterOverrides.get(path);
		const descend = expandable && (filtering || (override ?? this.expandedSet.has(path)));
		const row = {
			id: path,
			path,
			keyLabel: String(entry.keyLabel),
			isIndex: entry.isIndex,
			depth,
			valueType,
			expandable,
			expanded: false,
			childCount: childEntries.length,
			preview: cyclic ? '[Circular]' : this.previewFor(value, valueType, childEntries.length),
			valueText: this.state.copyPath ? this.valueTextFor(path, value, valueType, cyclic, seen) : '',
			matched: selfMatches,
			copyPath: this.state.copyPath,
		};
		rowsOut.push(row);
		let childRows = [];
		const keptChild = descend && this.collectChildren(value, path, depth, childEntries, childRows, filterText, seen);
		if (filtering && !selfMatches && !keptChild) {
			// Ancestor-inclusion: nothing here or below matched → drop the whole subtree.
			rowsOut.pop();
			return false;
		}
		// Without a filter `descend` already folds in the expand set, so it doubles as
		// "should these children show". Under a filter a kept subtree opens on its own.
		let showChildren = descend;
		if (filtering) {
			showChildren = expandable && (override ?? keptChild);
			if (showChildren && !keptChild) {
				// A match with nothing matching below opens to all of its children.
				childRows = [];
				this.collectChildren(value, path, depth, childEntries, childRows, '', seen);
			}
		}
		row.expanded = showChildren;
		if (showChildren) {
			rowsOut.push(...childRows);
		}
		return true;
	}
	collectChildren(value, path, depth, childEntries, childRows, filterText, seen) {
		seen.add(value);
		let keptChild = false;
		for (const childEntry of childEntries) {
			if (this.collect(childEntry, this.childPath(path, childEntry), depth + 1, childRows, filterText, seen)) {
				keptChild = true;
			}
		}
		seen.delete(value);
		return keptChild;
	}
	/*
	 * Under a filter the toggle is an override for that path, so it works on
	 * rows the filter opened and on matches it left closed.
	 */
	handleToggle(domEvent) {
		const data = domEvent.detail?.data;
		const path = data?.path;
		if (path == null) {
			return;
		}
		const expanded = data.expanded === true;
		if (this.isFiltering()) {
			this.filterOverrides.set(path, expanded);
		} else if (expanded) {
			this.expandedSet.add(path);
		} else {
			this.expandedSet.delete(path);
		}
		this.recomputeRows();
	}
	expandAll() {
		const paths = this.allContainerPaths();
		this.expandedSet = paths;
		this.overrideAll(paths, true);
		this.recomputeRows();
	}
	collapseAll() {
		this.expandedSet = new Set();
		this.overrideAll(this.isFiltering() ? this.allContainerPaths() : null, false);
		this.recomputeRows();
	}
	// Under a filter, Expand all and Collapse all set the same override on every container.
	overrideAll(paths, expanded) {
		this.filterOverrides = new Map();
		if (!paths || !this.isFiltering()) {
			return;
		}
		for (const path of paths) {
			this.filterOverrides.set(path, expanded);
		}
	}
	clearFilter() {
		this.state.filter = '';
	}
	rowKey(row) {
		return row.id;
	}
	hasRows() {
		return this.state.items.length > 0;
	}
	clearHidden() {
		return this.state.filter === '';
	}
	render() {
		this.html`
			<div class="json-inspector" data-direction="column" data-gap="xs">
				<div class="json-inspector-toolbar" data-direction="row" data-wrap data-align="center" data-gap="xs">
					<input #search class="json-inspector-search" type="search" dir="auto" placeholder="Filter keys & values…" $value="filter" aria-label="Filter">
					${this.clearPart}
					<ui-button class="json-inspector-button" .state.variant=${'outline'} .state.tone=${'muted'} .state.size=${'xs'} .state.text=${'Expand all'} @button:click=${this.expandAll}></ui-button>
					<ui-button class="json-inspector-button" .state.variant=${'outline'} .state.tone=${'muted'} .state.size=${'xs'} .state.text=${'Collapse all'} @button:click=${this.collapseAll}></ui-button>
				</div>
				<div class="json-inspector-tree" data-direction="column" role="tree" @json-row:toggle=${this.handleToggle}>
					${this.list('items', UIJsonRow, this.rowKey)}
					${this.emptyPart}
				</div>
			</div>
		`;
	}
	// Clear is in the DOM only while a filter is set. It reads state.filter alone.
	clearPart() {
		if (this.clearHidden()) {
			return '';
		}
		return this.htmlElement`<ui-button class="json-inspector-button json-inspector-clear" .state.variant=${'outline'} .state.tone=${'muted'} .state.size=${'xs'} .state.text=${'Clear'} @button:click=${this.clearFilter}></ui-button>`;
	}
	// The no-match line is in the DOM only while the tree has no rows. It reads state.items alone.
	emptyPart() {
		if (this.hasRows()) {
			return '';
		}
		return this.htmlElement`<div class="json-inspector-empty">No matches</div>`;
	}
}
customElements.define('ui-json-inspector', UIJsonInspector);
