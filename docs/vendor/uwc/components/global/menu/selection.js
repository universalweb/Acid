/*
	menu/selection.js — the value set, the chips, and the face chrome predicates.
	Methods use the menu as this and fold onto UIMenu.
	Author: TM-UWC-i0
	Date: 2026-10-04
*/
import {
	classList,
	componentHTML,
	focusIfConnected,
	isArray,
} from 'uwc';
import { isFunction, isPlainObject, plainEqual } from 'uwc/core/utilities.js';
import {
	copyValues,
	findLeafByValue,
	itemAtValuePath,
	itemHasChildren,
	itemHasLead,
	itemLabel,
	itemsHaveLeads,
} from './items.js';
export function isSelection() {
	const mode = this.state.selection;
	return mode === 'single' || mode === 'multiple';
}
/**
 * Several values. A pick toggles membership instead of replacing value.
 * @returns {boolean} True when selection is multiple.
 */
export function isMultiple() {
	return this.state.selection === 'multiple';
}
export function selectedItem() {
	const items = this.state.items;
	if (!isArray(items)) {
		return null;
	}
	const path = this.selectedPath();
	if (path.length) {
		const pinned = itemAtValuePath(items, path);
		if (pinned) {
			return pinned;
		}
	}
	const selected = this.state.value;
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		if (items[index]?.value === selected && !itemHasChildren(items[index])) {
			return items[index];
		}
	}
	return findLeafByValue(items, selected);
}
/**
 * Chip mode lets the subclass paint the picks. The joined labels
 * stay hidden, and a collapsed set still shows selectedItemsText.
 * @returns {boolean} True when the value span is hidden.
 */
export function hideCommaValue() {
	if (!this.isMultiple() || this.state.display !== 'chip') {
		return false;
	}
	if (this.selectedValues().length === 0) {
		return false;
	}
	return this.labelsCollapsed(this.selectedItems().length) !== true;
}
export function isPlaceholder() {
	if (this.isMultiple()) {
		return this.selectedValues().length === 0;
	}
	return !this.selectedItem();
}
/**
 * The one picked row, or null. Multiple uses it only for a single pick's lead.
 * @returns {object|null} The row.
 */
export function displayItem() {
	if (!this.isMultiple()) {
		return this.selectedItem();
	}
	const picked = this.selectedItems();
	if (picked.length === 1) {
		return picked[0];
	}
	return null;
}
export function hideValueLead() {
	return !itemHasLead(this.displayItem());
}
/*
 * Under fixed sizing, mixed leads keep the icon box while the pick has
 * none, or the trigger jumps by one icon. Adaptive sizing drops it.
 */
export function reserveValueLead() {
	if (!this.isFixed() || !this.hideValueLead()) {
		return false;
	}
	const items = this.state.items;
	if (!isArray(items)) {
		return false;
	}
	return itemsHaveLeads(items);
}
export function concealValueLead() {
	if (this.reserveValueLead()) {
		return false;
	}
	return this.hideValueLead();
}
export function syncSizers() {
	if (!this.isFixed()) {
		this.state.sizers = [];
		return;
	}
	const source = isArray(this.state.items) ? this.state.items : [];
	const count = source.length;
	const labels = new Array(count + 1);
	for (let index = 0; index < count; index += 1) {
		const item = source[index];
		labels[index] = item ? itemLabel(item) : '';
	}
	labels[count] = this.state.placeholder || '';
	this.state.sizers = labels;
}
export function sizerCell(label) {
	return componentHTML`<span class="menu-sizer" aria-hidden="true">${label}</span>`;
}
/* Words on the trigger. */
export function triggerText() {
	return this.state.text || '';
}
/* State words, unless the slot has words. */
export function faceText() {
	return this.slotText.face(this.triggerText());
}
/**
 * True when a selection button must keep prefix and value together.
 * The author label is that prefix. labelledby would hide the value.
 * @returns {boolean} Whether the composed name stays owned.
 */
export function selectionKeepsValue() {
	if (!this.isSelection()) {
		return false;
	}
	return this.authorAriaLabel() !== '';
}
/**
 * The multiple set. A non-array is empty.
 * @returns {Array} Picked values.
 */
export function selectedValues() {
	const values = this.state.liveValues;
	if (!isArray(values)) {
		return [];
	}
	return values;
}
/**
 * Copy the inbound seed into the live set once. Later parent writes
 * go through adoptInboundValues.
 * @returns {void}
 */
export function seedLiveValues() {
	/*
	 * A reconnect must not copy the seed over a live edit.
	 * adoptInboundValues owns a later parent write.
	 */
	if (this.valuesSeeded === true) {
		return;
	}
	this.valuesSeeded = true;
	const next = copyValues(this.state.values);
	if (plainEqual(this.state.liveValues, next)) {
		return;
	}
	this.state.liveValues = next;
}
/**
 * Change payload. A selection tree adds the live path. A flat select
 * stays { value, item }.
 * @param {*} value - The committed value.
 * @param {object|null} item - The leaf, or null.
 * @returns {object} The change payload.
 */
export function selectionChangePayload(value, item) {
	const payload = {
		value,
		item,
	};
	if (this.selectionHasGroups()) {
		payload.path = this.selectedPath().slice();
	}
	return payload;
}
/**
 * A parent wrote values. The same seed is ignored. A different array
 * replaces the live set and does not emit.
 * @returns {void}
 */
export function adoptInboundValues() {
	const next = copyValues(this.state.values);
	if (plainEqual(this.selectedValues(), next)) {
		return;
	}
	this.state.liveValues = next;
}
/**
 * True when the value is in the multiple set.
 * @param {*} value - Row value.
 * @returns {boolean} Membership.
 */
export function valueSelected(value) {
	const values = this.selectedValues();
	return values.includes(value);
}
/**
 * Picked rows, in values order. A value with no row is skipped.
 * @returns {Array} Item records.
 */
export function selectedItems() {
	return this.itemsForValues(this.selectedValues());
}
/**
 * Rows for these values, first match, values order.
 * @param {Array} values - The set.
 * @returns {Array} Item records.
 */
export function itemsForValues(values) {
	const items = this.state.items;
	const picked = [];
	if (!isArray(values) || !isArray(items)) {
		return picked;
	}
	const count = values.length;
	for (let index = 0; index < count; index += 1) {
		const value = values[index];
		const total = items.length;
		for (let cursor = 0; cursor < total; cursor += 1) {
			const item = items[cursor];
			if (item && item.value === value) {
				picked.push(item);
				break;
			}
		}
	}
	return picked;
}
/**
 * Cap, or null when the author did not set one. 0 is a real cap.
 * @returns {number|null} Maximum picks.
 */
export function selectionCap() {
	const limit = this.state.selectionLimit;
	if (limit === null || limit === undefined) {
		return null;
	}
	const cap = Number(limit);
	if (!Number.isFinite(cap)) {
		return null;
	}
	return cap;
}
/**
 * True when another pick would pass selectionLimit.
 * @returns {boolean} Whether the set is full.
 */
export function atSelectionLimit() {
	const cap = this.selectionCap();
	if (cap === null) {
		return false;
	}
	return this.selectedValues().length >= cap;
}
/**
 * An unselected row past the cap. Selected rows stay operable.
 * @param {object} item - Source row.
 * @returns {boolean} Whether the row cannot be added.
 */
export function pickBlocked(item) {
	if (!this.isMultiple() || !item) {
		return false;
	}
	if (this.valueSelected(item.value)) {
		return false;
	}
	return this.atSelectionLimit();
}
/**
 * Enabled option values the filter is showing. Submenu rows are not options.
 * @returns {Array} Values.
 */
export function visibleEnabledValues() {
	const items = this.state.items;
	const values = [];
	if (!isArray(items)) {
		return values;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!item || item.separator === true || item.heading === true || item.disabled === true) {
			continue;
		}
		if (itemHasChildren(item)) {
			continue;
		}
		if (!this.keepFilteredItem(item, index)) {
			continue;
		}
		values.push(item.value ?? '');
	}
	return values;
}
/**
 * All, some, or none of the visible enabled options.
 * @returns {'true'|'false'|'mixed'} Checkbox state.
 */
export function toggleAllChecked() {
	const visible = this.visibleEnabledValues();
	const count = visible.length;
	let selected = 0;
	for (let index = 0; index < count; index += 1) {
		if (this.valueSelected(visible[index])) {
			selected += 1;
		}
	}
	if (count === 0 || selected === 0) {
		return 'false';
	}
	if (selected === count) {
		return 'true';
	}
	return 'mixed';
}
// A stand-in row, so Select all reads its glyphs from the rows' own check policy.
const TOGGLE_ALL_ROW = Object.freeze({
	value: '',
});
/*
 * Select all wears the rows' check column: their idle glyph while nothing
 * is picked, their picked glyph once every visible option is, and a minus
 * while only some are. A menu whose rows draw no check draws none here.
 */
export function toggleAllGlyph() {
	const flags = this.checkFlags(TOGGLE_ALL_ROW, this.state.items);
	const active = flags?.checkActive || '';
	if (active === '') {
		return '';
	}
	switch (this.toggleAllChecked()) {
		case 'true': {
			return active;
		}
		case 'mixed': {
			return flags.checkIdle === 'circle' ? 'circle-minus' : 'minus';
		}
		default: {
			return flags.checkIdle || '';
		}
	}
}
export function toggleAllFilled() {
	return this.toggleAllChecked() === 'true' && this.checkFlags(TOGGLE_ALL_ROW, this.state.items)?.checkFilled === true;
}
export function hideToggleAllGlyph() {
	return this.toggleAllGlyph() === '';
}
/**
 * The Select all row's words once every visible option is picked.
 * @returns {string} clearAllText, or selectAllText when it is empty.
 */
export function clearAllWords() {
	return this.state.clearAllText || this.state.selectAllText;
}
/**
 * Select the visible enabled rows, or clear them when they are all picked.
 * @returns {void}
 */
export function applyToggleAll() {
	this.changeNote = null;
	this.state.announcePicks = true;
	const visible = this.visibleEnabledValues();
	if (this.toggleAllChecked() === 'true') {
		this.removeValues(visible);
		return;
	}
	this.addValues(visible);
}
/**
 * Ctrl or Cmd+A selects. It does not clear.
 * @returns {void}
 */
export function selectVisibleEnabled() {
	this.state.announcePicks = true;
	this.addValues(this.visibleEnabledValues());
}
/**
 * Clear the multiple set and return focus to the face.
 * @returns {void}
 */
export function clearMultiple() {
	if (this.selectedValues().length === 0) {
		return;
	}
	this.writeValues([]);
	focusIfConnected(this.faceElement());
}
/**
 * The clear-all button rests while nothing is picked or the menu is blocked.
 * @returns {boolean} True when it has nothing to clear.
 */
export function clearAllDisabled() {
	return this.controlDisabled() || this.selectedValues().length === 0;
}
/**
 * The clear-all button beside Select all clears every pick, the ones the
 * filter hides included. It rests once nothing is picked, so focus moves to
 * Select all.
 * @param {CustomEvent} domEvent - icon-button:click.
 * @returns {void}
 */
export function handleClearAll(domEvent) {
	domEvent.stopPropagation();
	if (this.clearAllDisabled()) {
		return;
	}
	this.changeNote = null;
	this.state.announcePicks = true;
	this.writeValues([]);
	focusIfConnected(this.refs.toggle_all);
}
/**
 * Select all, or clear the visible rows when they are all picked.
 * @param {MouseEvent} domEvent - click.
 * @returns {void}
 */
export function handleToggleAll(domEvent) {
	domEvent.preventDefault();
	domEvent.stopPropagation();
	if (this.controlDisabled()) {
		return;
	}
	this.applyToggleAll();
}
/**
 * Chips outside the trigger button. The base paints none. A subclass
 * overrides this; interactive chips cannot sit inside the button.
 * @returns {HTMLElement|string} Nothing.
 */
export function selectionChips() {
	return '';
}
/**
 * Multiple chip display. The field is one rail: chips, then the
 * trigger, then the clear trail. Comma display stays a plain control,
 * and an icon face has no field, so its count stands in for the chips.
 * @returns {boolean} True when the face is the chip field.
 */
export function chipField() {
	if (!this.isMultiple() || this.iconFaceOn()) {
		return false;
	}
	return this.state.display === 'chip';
}
/**
 * The field is one rail: the chips of a chip field, the trigger, then the
 * clear trail. A face that shows the clear joins it the same way, so the
 * clear is a segment of the field, never a glyph over the words.
 * @returns {boolean} True when the face wears the rail shell.
 */
export function railField() {
	if (this.chipField()) {
		return true;
	}
	return this.isSelection() && this.state.showClear === true && !this.iconFaceOn();
}
/**
 * Field classes. A rail field wears the shared rail shell.
 * @returns {object|string} menu-control, plus rail-shell.
 */
export function controlClass() {
	if (this.railField()) {
		return classList('menu-control', 'rail-shell');
	}
	return 'menu-control';
}
/**
 * Clear-control classes. A rail field pins it as the rail trail.
 * @returns {object|string} menu-clear, plus the trail.
 */
export function clearClass() {
	if (this.railField()) {
		return classList('menu-clear', 'toggle-group-rail', 'toggle-group-rail-trail');
	}
	return 'menu-clear';
}
/**
 * Cross-axis of the field. A rail field stretches so the trail
 * fills the shell. The layout layer would otherwise center it.
 * @returns {string} stretch, or center.
 */
export function controlAlign() {
	if (this.railField()) {
		return 'stretch';
	}
	return 'center';
}
/**
 * Whether a pick closes. null and undefined follow the mode:
 * multiple stays open, every other mode closes. true or false wins.
 * @returns {boolean} True when a pick hides the panel.
 */
export function closesOnSelect() {
	const choice = this.state.closeOnSelect;
	if (choice === true || choice === false) {
		return choice;
	}
	if (this.isMultiple()) {
		return false;
	}
	return true;
}
/*
 * A switch or a selectable list is one row, not a second menu policy.
 * The leaf wins, then a group row on the path, then a nested menu that
 * already stays open. Anything else uses the menu that owns the pick.
 */
function itemCloseFlag(item) {
	if (!item) {
		return null;
	}
	if (item.closeOnSelect === true) {
		return true;
	}
	if (item.closeOnSelect === false) {
		return false;
	}
	return null;
}
/**
 * Whether this pick hides the panel.
 * @param {object|null} item - The picked row.
 * @param {Array|null} [path] - Root-first steps, each `{ item, index }`.
 * @param {object|null} [level] - The menu that owns the leaf, when it is nested.
 * @returns {boolean} True when the panel hides.
 */
export function pickCloses(item, path, level) {
	const leaf = itemCloseFlag(item);
	if (leaf !== null) {
		return leaf;
	}
	if (isArray(path)) {
		const count = path.length;
		for (let index = count - 1; index >= 0; index -= 1) {
			const flag = itemCloseFlag(path[index]?.item);
			if (flag !== null) {
				return flag;
			}
		}
	}
	/*
	 * The relay path can omit the group row. The nested menu's host row
	 * still carries that row's closeOnSelect, copied from the source item.
	 */
	let menu = level;
	while (menu?.hostRow) {
		const flag = itemCloseFlag(menu.hostRow.state);
		if (flag !== null) {
			return flag;
		}
		if (!isFunction(menu.menuAbove)) {
			break;
		}
		menu = menu.menuAbove(menu.hostRow);
	}
	if (level && level !== this && isFunction(level.closesOnSelect) && level.closesOnSelect() === false) {
		return false;
	}
	return this.closesOnSelect();
}
/**
 * The multiple listbox sets aria-multiselectable. Omitted otherwise.
 * @returns {string|undefined} true, or no attribute.
 */
export function multiSelectable() {
	if (this.isMultiple()) {
		return 'true';
	}
	return undefined;
}
/*
 * The square icon button. A command menu takes it from icon.
 * iconFace takes it on a selection, so the trigger is only an icon: the
 * picked row's on a single selection, and on a multiple one the menu's
 * icon with the count of picks on it. Editable, native and inline faces
 * ignore it.
 */
export function iconFaceOn() {
	if (this.state.iconFace !== true || !this.isSelection()) {
		return false;
	}
	if (this.isEditable() || this.isNative() || this.isInline()) {
		return false;
	}
	return true;
}
/*
 * The square icon trigger of a command menu. iconFace renders a
 * ui-icon-button instead (iconTriggerFace), so it never reaches here.
 */
export function showIconTrigger() {
	if (this.isSelection()) {
		return false;
	}
	return Boolean(this.state.icon);
}
/*
 * A set icon shows on every native face, including a selection. data-icon
 * stays off there: the square icon trigger is a command menu.
 */
export function hideTriggerIcon() {
	return !this.state.icon;
}
export function hideTriggerLabel() {
	if (this.isSelection()) {
		return true;
	}
	return Boolean(this.state.icon);
}
/*
 * The value words. Hidden off a selection. Hiding the slot also hides the
 * caret. iconFace has no value words: its ui-icon-button puts the label in
 * the tooltip.
 */
export function hideSelectionValue() {
	return !this.isSelection();
}
/**
 * The editable clear control is not a tab stop. The plain face keeps one.
 * @returns {string|null} -1 on the editable face, otherwise no attribute.
 */
export function clearTabIndex() {
	if (this.isEditable()) {
		return '-1';
	}
	return null;
}
/**
 * The clear control shows in a selection while a value is set. An icon
 * face has no field to join it to, so it shows none.
 * @returns {boolean} True when the clear control is hidden.
 */
export function hideClear() {
	if (!this.isSelection() || this.state.showClear !== true || this.iconFaceOn()) {
		return true;
	}
	if (this.controlDisabled()) {
		return true;
	}
	if (this.isMultiple()) {
		return this.selectedValues().length === 0;
	}
	return this.state.value === '';
}
/**
 * Glyph for the clear control. Empty is x.
 * @returns {string} Icon name.
 */
export function clearIconName() {
	const icon = this.state.clearIcon;
	if (isPlainObject(icon)) {
		return icon.name || 'x';
	}
	return icon || 'x';
}
/**
 * Accessible name of the clear control. Empty is Clear.
 * @returns {string} The button name.
 */
export function clearLabel() {
	const words = this.state.clearText;
	if (words) {
		return words;
	}
	return 'Clear';
}
export function hideSelectionLead() {
	if (!this.isSelection()) {
		return true;
	}
	return this.concealValueLead();
}
