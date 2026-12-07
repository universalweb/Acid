/*
	menu/entry.js — the filter query and the typeahead buffer.
	Methods use the menu as this and fold onto UIMenu.
	Author: TM-UWC-i0
	Date: 2026-10-04
*/
import { isArray } from 'uwc';
import { fillText } from 'uwc/core/format/text.js';
import { playClearMotion } from 'uwc/core/forms/clearMotion.js';
import { itemLabel } from './items.js';
export const FILTER_FIELDS = ['label'];
const FILTER_MODES = new Set([
	'contains',
	'startsWith',
	'endsWith',
	'none',
]);
/**
 * True while the panel search is showing a query.
 * @returns {boolean} True when rows are being filtered.
 */
export function filterActive() {
	if (this.filterQuery() === '') {
		return false;
	}
	return this.state.filter === true || this.isEditable();
}
/**
 * The panel search is hidden while the face input is the query.
 * @returns {boolean} True when ui-search-input stays hidden.
 */
export function hidePanelFilter() {
	if (this.isEditable()) {
		return true;
	}
	return this.state.filter !== true;
}
/**
 * The query, lower-cased with filterLocale when one is set.
 * An editable face trims surrounding whitespace before the match.
 * @returns {string} Query text.
 */
export function filterQuery() {
	let raw = this.state.filterValue ?? '';
	if (this.isEditable()) {
		raw = String(raw).trim();
	}
	return this.lowerText(raw);
}
/**
 * Lower-case a value with the menu locale.
 * @param {unknown} value - Field or query.
 * @returns {string} Lower-case text.
 */
export function lowerText(value) {
	const text = String(value ?? '');
	const locale = this.state.filterLocale;
	if (locale) {
		return text.toLocaleLowerCase(locale);
	}
	return text.toLocaleLowerCase();
}
/**
 * Item keys the filter reads. Empty falls back to label.
 * @returns {string[]} Field names.
 */
export function filterFieldNames() {
	const fields = this.state.filterFields;
	if (isArray(fields) && fields.length > 0) {
		return fields;
	}
	return FILTER_FIELDS;
}
/**
 * The match mode: contains, startsWith, endsWith, or none.
 * @returns {string} Match mode.
 */
export function matchMode() {
	const mode = this.state.filterMatchMode;
	if (FILTER_MODES.has(mode)) {
		return mode;
	}
	return 'contains';
}
/**
 * True when one filter field matches the query.
 * @param {object} item - Source row.
 * @returns {boolean} True when the row matches.
 */
export function itemMatchesQuery(item) {
	const mode = this.matchMode();
	// none: the caller chose these rows for the query, as a remote search does.
	if (mode === 'none') {
		return true;
	}
	const query = this.filterQuery();
	const fields = this.filterFieldNames();
	const count = fields.length;
	for (let index = 0; index < count; index += 1) {
		const raw = item?.[fields[index]];
		if (raw === undefined || raw === null || raw === '') {
			continue;
		}
		const text = this.lowerText(raw);
		if (mode === 'startsWith' && text.startsWith(query)) {
			return true;
		}
		if (mode === 'endsWith' && text.endsWith(query)) {
			return true;
		}
		if (mode === 'contains' && text.includes(query)) {
			return true;
		}
	}
	return false;
}
/**
 * A heading stays while a later row in its group matches.
 * @param {number} headingIndex - Index of the heading row.
 * @returns {boolean} True when the group has a match.
 */
export function groupHasMatch(headingIndex) {
	const items = this.state.items;
	if (!isArray(items)) {
		return false;
	}
	const count = items.length;
	for (let index = headingIndex + 1; index < count; index += 1) {
		const item = items[index];
		if (item?.heading === true) {
			return false;
		}
		if (!item || item.separator === true) {
			continue;
		}
		if (this.itemMatchesQuery(item)) {
			return true;
		}
	}
	return false;
}
/**
 * True when the row list is windowed. The wrapper then keeps a box
 * so the controller can pad it.
 * @returns {boolean} True when virtual config is set.
 */
export function hasVirtual() {
	return this.virtualConfig() != null;
}
/**
 * List virtual config. Null leaves the list unvirtualized. The list
 * freezes this on the first render.
 * @returns {object|null} Virtual options.
 */
export function virtualConfig() {
	const virtual = this.state.virtual;
	if (!virtual || virtual === true) {
		return null;
	}
	const estimatedHeight = Number(virtual.estimatedHeight);
	if (!(estimatedHeight > 0)) {
		return null;
	}
	const config = {
		enabled: true,
		estimatedHeight,
	};
	const overscan = Number(virtual.overscan);
	if (overscan >= 0) {
		config.overscan = overscan;
	}
	return config;
}
/**
 * Keep-test for filter(). Reads the live query. Membership updates
 * through refreshView, because the list freezes this function.
 * @param {object} item - Source row.
 * @param {number} index - Source index.
 * @returns {boolean} True when the row stays in the panel.
 */
export function keepFilteredItem(item, index) {
	if (item?.visible === false) {
		return false;
	}
	if (!this.filterActive()) {
		return true;
	}
	if (!item) {
		return false;
	}
	if (item.heading === true) {
		return this.groupHasMatch(index);
	}
	if (item.separator === true) {
		return false;
	}
	return this.itemMatchesQuery(item);
}
/**
 * Option rows the filter is currently showing.
 * @returns {number} Count.
 */
export function visibleOptionCount() {
	const items = this.state.items;
	if (!isArray(items)) {
		return 0;
	}
	let visible = 0;
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!item || item.heading === true || item.separator === true) {
			continue;
		}
		if (this.keepFilteredItem(item, index)) {
			visible += 1;
		}
	}
	return visible;
}
/**
 * Polite live text. A query announces the result count. A selection
 * with no query, or Select all and Cmd+A under one, announces the picked
 * count.
 * @returns {string} Live text.
 */
export function liveMessage() {
	if (this.filterActive() && this.state.announcePicks !== true) {
		return fillText(this.state.filterMessage, this.visibleOptionCount());
	}
	if (!this.isSelection()) {
		return '';
	}
	if (this.isMultiple()) {
		const count = this.selectedValues().length;
		if (count === 0) {
			return this.state.emptySelectionMessage;
		}
		return fillText(this.state.selectionMessage, count);
	}
	if (!this.selectedItem()) {
		return this.state.emptySelectionMessage;
	}
	return fillText(this.state.selectionMessage, 1);
}
/**
 * Visible empty copy. The empty slot replaces it when the caller fills it.
 * @returns {string} Empty text.
 */
export function emptyText() {
	if (this.filterActive()) {
		if (this.state.filterUsesEmptyMessage === true) {
			return this.state.emptyMessage;
		}
		return this.state.emptyFilterMessage;
	}
	return this.state.emptyMessage;
}
/**
 * Hide the empty region while any option is showing.
 * @returns {boolean} True when the empty region is hidden.
 */
export function hideEmpty() {
	return this.visibleOptionCount() > 0;
}
/**
 * Rebuild the filtered rows. The query itself also emits filter.
 * @returns {void}
 */
export function refreshFilteredRows() {
	this.list('items')?.refreshView();
}
/**
 * Query changed. Refresh membership and tell the caller.
 * @returns {void}
 */
export function syncFilter() {
	this.state.announcePicks = false;
	this.refreshFilteredRows();
	this.emit(`${this.featureName()}:filter`, {
		value: this.state.filterValue ?? '',
	});
}
/**
 * Search field input. The field already stores the text.
 * @param {CustomEvent} domEvent - search-input:input.
 * @returns {void}
 */
export function handleFilterInput(domEvent) {
	const value = domEvent.detail?.data?.value ?? '';
	if (this.state.filterValue === value) {
		return;
	}
	this.state.filterValue = value;
}
/**
 * The key went to the panel search.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {boolean} True when the filter is in the path.
 */
export function keyFromFilter(domEvent) {
	const filter = this.refs.filter;
	if (!filter || filter.hidden) {
		return false;
	}
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		if (path[index] === filter) {
			return true;
		}
	}
	return false;
}
/**
 * ArrowDown leaves the filter for the first row. Escape is the search
 * field's: a query clears there and spends the key, and an empty field
 * does not.
 * @param {KeyboardEvent} domEvent - keydown from the filter.
 * @returns {void}
 */
export function handleFilterKey(domEvent) {
	if (domEvent.key !== 'ArrowDown') {
		return;
	}
	domEvent.preventDefault();
	this.focusFirst();
}
/**
 * Clear the selection. The control sits beside the trigger, so the
 * click does not open the panel.
 * @param {MouseEvent} domEvent - click.
 * @returns {void}
 */
export async function handleClear(domEvent) {
	domEvent.preventDefault();
	domEvent.stopPropagation();
	if (this.controlDisabled()) {
		return;
	}
	if (this.isMultiple()) {
		if (this.selectedValues().length > 0 && await playClearMotion(this, this.clearTextElement())) {
			this.state.clearing = false;
			this.clearMultiple();
		}
		return;
	}
	if (this.state.value === '' && this.selectedPath().length === 0) {
		return;
	}
	if (!await playClearMotion(this, this.clearTextElement())) {
		return;
	}
	this.state.clearing = false;
	this.entryDirty = false;
	if (this.isEditable() && this.state.filterValue) {
		this.state.filterValue = '';
	}
	this.writeLivePath([]);
	this.state.value = '';
	this.emitSelectionChange(this.selectionChangePayload('', null));
}
/**
 * The words the clear sweeps out: the typed entry, or the picked label.
 * @returns {Element|null} The element that draws them.
 */
export function clearTextElement() {
	return this.isEditable() ? this.refs.entry : this.refs.value_current;
}
/**
 * Append a character, or cycle when the same letter repeats inside
 * 500 ms. The buffer clears 500 ms after the last key.
 * @param {string} char - The typed character.
 * @returns {void}
 */
export function noteTypeChar(char) {
	const letter = String(char).toLocaleLowerCase();
	const now = Date.now();
	const expired = now - this.typeStamp > 500;
	const cycle = expired === false && this.typeBuffer.length === 1 && this.typeBuffer === letter;
	this.typeStamp = now;
	this.typeCycle = cycle;
	if (cycle) {
		this.armTypeReset();
		return;
	}
	if (expired) {
		this.typeBuffer = letter;
	} else {
		this.typeBuffer += letter;
	}
	this.armTypeReset();
}
/**
 * Restart the 500 ms buffer reset.
 * @returns {void}
 */
export function armTypeReset() {
	(this.typeTimer ??= this.createTimeout(this.clearTypeBuffer, 500)).run();
}
/**
 * Drop the type-ahead buffer. The timer calls this with the component.
 * @param {UIMenu} component - This menu.
 * @returns {void}
 */
export function clearTypeBuffer(component) {
	const host = component || this;
	host.typeBuffer = '';
	host.typeCycle = false;
}
/**
 * Focus the type-ahead match. A repeated letter cycles; a string
 * focuses the first row whose label starts with the buffer.
 * @returns {void}
 */
export function applyTypeFocus() {
	if (this.typeCycle) {
		this.focusTypeCycle(this.typeBuffer);
		return;
	}
	this.focusTypePrefix(this.typeBuffer);
}
/**
 * First enabled row whose label starts with the buffer.
 * @param {string} buffer - Lower-case prefix.
 * @returns {void}
 */
export function focusTypePrefix(buffer) {
	if (!buffer) {
		return;
	}
	const items = this.state.items;
	if (!isArray(items)) {
		return;
	}
	const indexes = this.enabledIndexes();
	const count = indexes.length;
	for (let position = 0; position < count; position += 1) {
		const index = indexes[position];
		const label = itemLabel(items[index]).toLocaleLowerCase();
		if (label.startsWith(buffer)) {
			this.focusItem(index);
			return;
		}
	}
}
/**
 * Next enabled row, wrapping, whose label starts with the letter.
 * @param {string} letter - The single repeated letter.
 * @returns {void}
 */
export function focusTypeCycle(letter) {
	const items = this.state.items;
	if (!isArray(items) || !letter) {
		return;
	}
	const indexes = this.enabledIndexes();
	const count = indexes.length;
	if (!count) {
		return;
	}
	const start = indexes.indexOf(this.activeIndex);
	for (let step = 1; step <= count; step += 1) {
		const index = indexes[(start + step + count) % count];
		const label = itemLabel(items[index]).toLocaleLowerCase();
		if (label.startsWith(letter)) {
			this.focusItem(index);
			return;
		}
	}
}
