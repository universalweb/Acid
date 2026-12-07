/*
	menu/items.js — row shape, lookup, check fields, and the native option list.
	Methods use the menu as this and fold onto UIMenu. Helpers that do not
	use the menu stay plain functions.
	Author: TM-UWC-i0
	Date: 2026-10-04
*/
import { isArray } from 'uwc';
import { isFunction } from 'uwc/core/utilities.js';
const CHECK_MODES = new Set([
	'auto',
	'always',
	'active',
	'none',
]);
// A row that takes part in selection: not a separator, not a heading.
function itemIsRow(item) {
	return Boolean(item) && item.separator !== true && item.heading !== true;
}
function itemIsSelectable(item) {
	if (!itemIsRow(item)) {
		return false;
	}
	return item.checkable === true || item.checked === true || item.active === true;
}
// A checkbox row: its unchecked state is meaningful, so it shows an idle glyph.
function itemIsToggle(item) {
	return item?.checkable === true || item?.checked === true;
}
export function itemHasChildren(item) {
	return isArray(item?.items) && item.items.length > 0;
}
/*
 * A selection tree is a single select whose top level has a group.
 * Nested groups sit under that row, so one level is enough.
 */
export function levelHasGroups(items) {
	if (!isArray(items)) {
		return false;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		if (itemHasChildren(items[index])) {
			return true;
		}
	}
	return false;
}
/*
 * A panel of submenu groups has nothing to mark. A leaf, or a mix of
 * leaves and groups, keeps the column so the labels stay aligned.
 * A flat list has no group, so it is not this case.
 */
function groupPanelSkipsCheck(items) {
	if (!isArray(items)) {
		return false;
	}
	let sawGroup = false;
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!itemIsRow(item)) {
			continue;
		}
		if (itemHasChildren(item)) {
			sawGroup = true;
			continue;
		}
		return false;
	}
	return sawGroup;
}
/*
 * First leaf with this value, and the values that lead to it, root first and
 * leaf last. A group is not a pick, so the walk goes through its items
 * instead of returning the group.
 */
function firstLeafEntry(items, value, trail) {
	if (!isArray(items)) {
		return null;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!itemIsRow(item)) {
			continue;
		}
		if (itemHasChildren(item)) {
			const nested = firstLeafEntry(item.items, value, [...trail, item.value ?? '']);
			if (nested) {
				return nested;
			}
			continue;
		}
		if (item.value === value) {
			return {
				item,
				path: [...trail, item.value],
			};
		}
	}
	return null;
}
// First leaf with this value.
export function findLeafByValue(items, value) {
	return firstLeafEntry(items, value, [])?.item ?? null;
}
// The value path to the first leaf with this value, or an empty path.
export function leafPathByValue(items, value) {
	return firstLeafEntry(items, value, [])?.path ?? [];
}
/*
 * The item at the end of a value path. Missing step returns null.
 * The last step may be a leaf or a group.
 */
export function itemAtValuePath(items, path) {
	if (!isArray(path) || path.length === 0) {
		return null;
	}
	let level = items;
	let found = null;
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		found = null;
		if (!isArray(level)) {
			return null;
		}
		const levelCount = level.length;
		for (let cursor = 0; cursor < levelCount; cursor += 1) {
			const item = level[cursor];
			if (item && item.value === path[index]) {
				found = item;
				break;
			}
		}
		if (!found) {
			return null;
		}
		level = found.items;
	}
	return found;
}
/*
 * A native option is a real row. Separators, headings, and rows that
 * open a submenu have no <option>.
 */
function isNativeOption(item) {
	if (!itemIsRow(item)) {
		return false;
	}
	return itemHasChildren(item) !== true;
}
function itemsAreSelectable(items) {
	if (!isArray(items)) {
		return false;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		if (itemIsSelectable(items[index])) {
			return true;
		}
	}
	return false;
}
export function itemHasLead(item) {
	return Boolean(item?.icon || item?.leadText);
}
/*
 * The visible label and the width sizers share this string. A second copy
 * would let the trigger show one label and reserve space for another.
 */
export function itemLabel(item) {
	return item.label || String(item.value);
}
// Labels compare as a reader orders them: numbers by value, case and accents aside.
const LABEL_ORDER = new Intl.Collator(undefined, {
	numeric: true,
	sensitivity: 'base',
});
function compareLabels(left, right) {
	return LABEL_ORDER.compare(itemLabel(left), itemLabel(right));
}
// True when every run of rows reads in label order, a group's own rows included.
function inLabelOrder(items) {
	let previous = null;
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!itemIsRow(item)) {
			previous = null;
			continue;
		}
		if (previous && compareLabels(previous, item) > 0) {
			return false;
		}
		if (itemHasChildren(item) && !inLabelOrder(item.items)) {
			return false;
		}
		previous = item;
	}
	return true;
}
// One run of rows in label order, after the rows already placed. The sort is stable, so equal labels keep their order.
function placeRun(run, ordered) {
	run.sort(compareLabels);
	const runCount = run.length;
	for (let index = 0; index < runCount; index += 1) {
		ordered.push(run[index]);
	}
	run.length = 0;
}
// A row whose group reads out of order is copied with that group in order.
function withOrderedGroup(item) {
	if (!itemHasChildren(item) || inLabelOrder(item.items)) {
		return item;
	}
	return {
		...item,
		items: labelOrdered(item.items),
	};
}
// The rows in label order within each run; separators and headings stay where they stand.
function labelOrdered(items) {
	const ordered = [];
	const run = [];
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = withOrderedGroup(items[index]);
		if (itemIsRow(item)) {
			run.push(item);
			continue;
		}
		placeRun(run, ordered);
		ordered.push(item);
	}
	placeRun(run, ordered);
	return ordered;
}
/**
 * sort label keeps the rows in label order. The menu writes an ordered copy,
 * so the caller's array keeps its order, and this runs once more on that
 * write and finds the list in order.
 * @returns {void}
 */
export function syncSortedItems() {
	const items = this.state.items;
	if (this.state.sort !== 'label' || !isArray(items) || inLabelOrder(items)) {
		return;
	}
	this.state.items = labelOrdered(items);
}
export function itemsHaveLeads(items) {
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		if (itemHasLead(items[index])) {
			return true;
		}
	}
	return false;
}
/**
 * A fresh array. Reset must not alias the live set.
 * @param {Array|undefined} values - The set to copy.
 * @returns {Array} A shallow copy, or [].
 */
export function copyValues(values) {
	if (!isArray(values)) {
		return [];
	}
	return values.slice();
}
/**
 * Null items are stored as []. An empty source has no row, so a
 * popover closes. A filter miss keeps the source and stays open.
 * An inline menu is not a popover, so an empty list leaves it.
 * Opening a menu that is already empty still shows the empty copy,
 * because this runs when the list becomes empty.
 * @returns {void}
 */
export function normalizeItems() {
	const items = this.state.items;
	if (items == null) {
		this.state.items = [];
		return;
	}
	if (!isArray(items) || items.length > 0 || this.isInline()) {
		return;
	}
	if (this.state.open === true) {
		this.state.open = false;
	}
	if (this.isOpen()) {
		this.hide();
	}
}
/**
 * Empty the source list.
 * @returns {void}
 */
export function clearItems() {
	this.state.items = [];
}
export function checkModeValue() {
	const mode = this.state.checkMode;
	if (CHECK_MODES.has(mode)) {
		return mode;
	}
	return 'auto';
}
export function checkPositionValue() {
	if (this.state.checkPosition === 'end') {
		return 'end';
	}
	return 'start';
}
/**
 * True when this menu shows a check column. A pane passes its own rows.
 * A panel of submenu groups with no leaf does not, unless checkMode
 * is always or active. A flat list is not that panel.
 * Omitted, the rows are this menu's items.
 * @param {Array} [items] - Rows tested when checkMode is auto.
 * @returns {boolean} Whether the menu is a choice menu.
 */
export function isChoiceMenu(items = this.state.items) {
	const mode = this.checkModeValue();
	if (mode === 'none') {
		return false;
	}
	if (mode === 'always' || mode === 'active') {
		return true;
	}
	if (this.isMultiple() === true) {
		return true;
	}
	if (this.isSelection() || this.rootMenu().selectionHasGroups()) {
		if (groupPanelSkipsCheck(items)) {
			return false;
		}
		return true;
	}
	return itemsAreSelectable(items);
}
export function idleCheckFor(item) {
	if (this.state.checkIcon) {
		return this.state.checkIcon;
	}
	const mode = this.checkModeValue();
	if (mode === 'always') {
		return 'circle';
	}
	if (mode === 'active' || mode === 'none') {
		return '';
	}
	if (this.isSelection() || this.rootMenu().selectionHasGroups() || itemIsToggle(item)) {
		return 'circle';
	}
	return '';
}
/**
 * Check-column fields for one row. Separators and headings get none.
 * The row's own icon is not part of this.
 * @param {object} item - Source row.
 * @param {Array} items - Rows that decide auto choice.
 * @returns {object|null} Check fields and rowRole, or null.
 */
export function checkFlags(item, items) {
	if (!itemIsRow(item)) {
		return null;
	}
	const choice = this.isChoiceMenu(items);
	const idle = choice ? this.idleCheckFor(item) : '';
	const fillActive = choice && this.state.activeCheckFilled === true && idle === 'circle';
	let active = '';
	if (fillActive) {
		active = idle;
	} else if (choice) {
		active = this.state.activeCheckIcon || 'check';
	}
	const tree = this.rootMenu().selectionHasGroups();
	let rowRole = 'menuitem';
	if (tree) {
		rowRole = 'treeitem';
	} else if (this.isSelection()) {
		rowRole = 'option';
	} else if (itemIsToggle(item)) {
		rowRole = 'menuitemcheckbox';
	}
	const flags = {
		checkIdle: idle,
		checkActive: active,
		checkFilled: fillActive,
		checkEnd: this.checkPositionValue() === 'end',
		checkOwned: true,
		rowRole,
		roving: false,
	};
	if (tree) {
		flags.level = this.treeLevel();
	}
	if (this.isSelection() || tree) {
		flags.checkable = true;
		if (this.isMultiple()) {
			flags.checked = this.valueSelected(item.value);
			flags.disabled = item.disabled === true || this.pickBlocked(item);
		} else {
			flags.checked = this.rowIsChosen(item);
		}
		flags.highlight = this.rowHighlighted(item);
		flags.roving = this.isEditable() && this.activeIndex >= 0 && items[this.activeIndex] === item;
	}
	return flags;
}
/**
 * The picked option keeps a tint while highlightSelected is on.
 * @param {object} item - Source row.
 * @returns {boolean} True when this row is the tinted pick.
 */
export function rowHighlighted(item) {
	if (this.state.highlightSelected === false) {
		return false;
	}
	if (this.isMultiple()) {
		return this.valueSelected(item.value);
	}
	return this.rowIsChosen(item);
}
/**
 * Depth of this menu's rows. The root is 1.
 * @returns {number} aria-level.
 */
export function treeLevel() {
	let level = 1;
	let row = this.hostRow;
	while (row) {
		level += 1;
		row = this.menuAbove(row)?.hostRow ?? null;
	}
	return level;
}
/**
 * Values of the groups above this menu, root first.
 * @returns {Array} Ancestor values.
 */
export function ancestorValues() {
	const values = [];
	let row = this.hostRow;
	while (row) {
		values.unshift(row.state?.value ?? '');
		row = this.menuAbove(row)?.hostRow ?? null;
	}
	return values;
}
/**
 * The picked leaf. A group is never chosen. A live path pins the leaf.
 * Without one, the root value matches the first leaf.
 * @param {object} item - Source row.
 * @returns {boolean} True when this row is the selection.
 */
export function rowIsChosen(item) {
	if (!item || itemHasChildren(item)) {
		return false;
	}
	const root = this.rootMenu();
	const path = root.selectedPath();
	if (path.length) {
		const ancestors = this.ancestorValues();
		if (ancestors.length + 1 !== path.length) {
			return false;
		}
		const count = ancestors.length;
		for (let index = 0; index < count; index += 1) {
			if (ancestors[index] !== path[index]) {
				return false;
			}
		}
		return item.value === path[count];
	}
	if (root !== this) {
		return findLeafByValue(root.state.items, root.state.value) === item;
	}
	return item.value === this.state.value;
}
/**
 * Presentation flags for one menu row. The list merges them into the row
 * and does not write the source item.
 * @param {object} item - Source row.
 * @returns {object|null} Check fields, or null for a separator or heading.
 */
export function rowState(item, index) {
	return this.stampRow(item, index, this.state.items);
}
/**
 * Check fields and submenu stamps for one row of `items`.
 * A menubar pane passes its own rows. The open-menu getter is a
 * different array, so the pane cannot use `state.items`.
 * @param {object} item - Source row.
 * @param {number} index - Index in `items`.
 * @param {Array} items - The rows this stamp describes.
 * @returns {object|null} Row fields, or null for a separator or heading.
 */
export function stampRow(item, index, items) {
	const flags = this.checkFlags(item, items);
	if (!flags) {
		return null;
	}
	this.ensureRowPositions(items);
	if (this.rowSetSize > 0) {
		flags.setSize = this.rowSetSize;
		flags.posInSet = this.rowPosInSet[index] || 0;
	}
	flags.rowIndex = index;
	if (itemHasChildren(item)) {
		flags.items = item.items;
		flags.submenu = this.submenuPolicy();
		/*
		 * The group glyph is authored on the root. A nested menu does
		 * not carry that key, so its own default would replace it.
		 */
		flags.submenuIcon = this.rootMenu().state.submenuIcon || 'chevron-right';
		return flags;
	}
	flags.items = null;
	flags.submenu = null;
	flags.submenuIcon = '';
	return flags;
}
/**
 * Stamp set size and positions once per items or filter change.
 * @param {Array} [items] - Rows to measure. Defaults to this menu's items.
 * @returns {void}
 */
export function ensureRowPositions(items) {
	let source = items;
	if (!isArray(source)) {
		source = this.state.items;
	}
	if (!isArray(source)) {
		source = [];
	}
	const key = this.rowPositionKey();
	if (this.rowPosDirty !== true && this.rowPosInSet && this.rowPosItems === source && this.rowPosKey === key) {
		return;
	}
	const positions = new Array(source.length);
	let count = 0;
	const total = source.length;
	for (let index = 0; index < total; index += 1) {
		const item = source[index];
		if (!itemIsRow(item) || !this.keepFilteredItem(item, index)) {
			positions[index] = 0;
			continue;
		}
		count += 1;
		positions[index] = count;
	}
	this.rowSetSize = count;
	this.rowPosInSet = positions;
	this.rowPosItems = source;
	this.rowPosKey = key;
	this.rowPosDirty = false;
}
/**
 * Filter inputs that change which rows take a set position.
 * @returns {string} Stamp.
 */
export function rowPositionKey() {
	const fields = this.state.filterFields;
	const fieldKey = isArray(fields) ? fields.join('\u0000') : '';
	return `${this.filterQuery()}\u0000${this.state.filter}\u0000${this.state.filterMatchMode}\u0000${fieldKey}`;
}
/**
 * Reapplies check fields and, in a select, rebuilds the width sizers.
 * @returns {void}
 */
export function syncRows() {
	this.syncSizers();
	this.list('items')?.reapplyRowState();
}
/**
 * Reapply this menu's rows, then every mounted submenu, so a path
 * change tints the leaf that lives under a group.
 * @returns {void}
 */
export function syncTreeRows() {
	this.syncRows();
	const rows = this.directRows();
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		const menu = rows[index].refs?.submenu;
		if (isFunction(menu?.syncTreeRows)) {
			menu.syncTreeRows();
		}
	}
}
/**
 * Reapplies check fields onto the mounted rows.
 * @returns {void}
 */
export function syncCheckPolicy() {
	this.syncRows();
}
/**
 * Stable row key. value when the row has one, so a filtered view and
 * a deep write agree. A heading or a separator falls back to its index.
 * @param {object} item - Source row.
 * @param {number} index - Index handed in by the list.
 * @returns {string|number} Row key.
 */
export function rowKey(item, index) {
	if (item && item.value !== undefined && item.value !== '') {
		return item.value;
	}
	return index;
}
/**
 * Direct row whose value is this path step.
 * @param {*} itemValue - The step value.
 * @returns {number} Source index, or -1.
 */
export function indexForValue(itemValue) {
	const items = this.state.items;
	if (!isArray(items)) {
		return -1;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (item && item.value === itemValue && itemIsRow(item)) {
			return index;
		}
	}
	return -1;
}
/**
 * Rebuild the native option list from items. The row list keeps
 * the items key, so this face never answers list('items').
 * @returns {void}
 */
export function syncNativeItems() {
	if (!this.isNative()) {
		const nativeItems = this.state.nativeItems;
		if (isArray(nativeItems) && nativeItems.length > 0) {
			this.state.nativeItems = [];
		}
		return;
	}
	const items = this.state.items;
	const rows = [];
	if (isArray(items)) {
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			if (isNativeOption(item)) {
				rows.push({
					index,
					item,
				});
			}
		}
	}
	this.state.nativeItems = rows;
}
/**
 * An item whose value is '' is the blank row. The placeholder lead
 * is not added beside it.
 * @returns {boolean} True when a real option has value ''.
 */
export function hasEmptyOption() {
	const items = this.state.items;
	if (!isArray(items)) {
		return false;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (isNativeOption(item) && item.value === '') {
			return true;
		}
	}
	return false;
}
/**
 * Hide the placeholder lead once a row matches the value. A value
 * of 0 still matches, so the lead does not stay up.
 * @returns {boolean} True when the lead is hidden.
 */
export function hideNativeLead() {
	return this.selectedItem() != null;
}
/**
 * Prefix only. The select announces its own value. A caption uses
 * menu_caption instead, and an empty prefix sets no name.
 * @returns {string|undefined} The aria-label, or none.
 */
export function nativeAriaLabel() {
	if (this.state.label) {
		return undefined;
	}
	const text = this.triggerText() || '';
	if (!text) {
		return undefined;
	}
	return text;
}
/**
 * Caption id. menu_face and menu_value are not in this face.
 * @returns {string|undefined} menu_caption, or none.
 */
export function nativeAriaLabelledBy() {
	if (this.state.label) {
		return 'menu_caption';
	}
	return undefined;
}
/**
 * Show the committed item. The option is chosen by its items index.
 * A string compare treats an empty value as already selected.
 * @returns {void}
 */
export function syncNativeValue() {
	if (!this.isNative()) {
		return;
	}
	const control = this.refs.native;
	const options = control?.options;
	if (!control?.isConnected || !options) {
		return;
	}
	const option = this.nativeOptionForValue(options);
	if (!option || option.selected === true) {
		return;
	}
	option.selected = true;
}
/**
 * The option for the current value. No match selects the placeholder
 * lead, which is the option without a source index.
 * @param {HTMLOptionsCollection} options - The select's options.
 * @returns {HTMLOptionElement|null} The option to show.
 */
export function nativeOptionForValue(options) {
	const selected = this.selectedItem();
	const items = this.state.items;
	let marker = null;
	if (selected && isArray(items)) {
		const sourceIndex = items.indexOf(selected);
		if (sourceIndex >= 0) {
			marker = String(sourceIndex);
		}
	}
	const count = options.length;
	for (let index = 0; index < count; index += 1) {
		const option = options[index];
		if (marker === null) {
			if (option.hasAttribute('data-index') === false) {
				return option;
			}
			continue;
		}
		if (option.getAttribute('data-index') === marker) {
			return option;
		}
	}
	return null;
}
/**
 * The native pick. Same path as a row: selectIndex commits and emits.
 * The composed change does not leave the control.
 * @param {Event} domEvent - change.
 * @returns {void}
 */
export function handleNativeChange(domEvent) {
	if (!this.isNative()) {
		return;
	}
	domEvent.stopPropagation();
	const control = domEvent.target;
	const picked = control?.selectedIndex;
	if (!Number.isInteger(picked) || picked < 0) {
		return;
	}
	const option = control.options[picked];
	const index = Number(option?.getAttribute('data-index'));
	if (!Number.isInteger(index) || index < 0) {
		return;
	}
	this.selectIndex(index, true);
}
