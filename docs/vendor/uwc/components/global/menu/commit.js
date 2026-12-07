/*
	menu/commit.js — the editable field and the pick that writes the value.
	Methods use the menu as this and fold onto UIMenu.
	Author: TM-UWC-i0
	Date: 2026-10-04
*/
import { isArray } from 'uwc';
import { isFunction, plainEqual } from 'uwc/core/utilities.js';
import { copyValues, itemHasChildren, itemLabel } from './items.js';
/**
 * A selection whose face is a text input.
 * @returns {boolean} True when typing filters and commits.
 */
export function isEditable() {
	return this.state.selection === 'single' && this.state.editable === true;
}
/**
 * Text-face naming. The caption is the default label.
 * @returns {object} Normalized aria suffix map.
 */
export function entryAria() {
	return this.namingAria({
		label: this.entryName(),
		expanded: this.expandedState(),
		haspopup: 'listbox',
		controls: 'menu-pop',
		invalid: this.invalidValue(),
	});
}
/**
 * Replace the live set. No change event.
 * @param {Array} next - The new set.
 * @returns {boolean} True when the set changed.
 */
export function assignValues(next) {
	const incoming = copyValues(next);
	if (plainEqual(this.selectedValues(), incoming)) {
		return false;
	}
	this.state.liveValues = incoming;
	return true;
}
/**
 * Replace the set and emit change when the membership changed.
 * @param {Array} next - The new set.
 * @returns {boolean} True when change was emitted.
 */
export function writeValues(next) {
	if (this.assignValues(next) !== true) {
		return false;
	}
	const values = this.selectedValues();
	this.emitSelectionChange({
		values,
		items: this.itemsForValues(values),
	});
	return true;
}
/**
 * The selection change. A preset widens the payload. The note on
 * changeNote is the row a multiple toggle just touched, when the
 * payload itself has no value.
 * @param {object} payload - Change fields.
 * @returns {void}
 */
export function emitSelectionChange(payload) {
	this.emit(`${this.featureName()}:change`, payload);
}
/**
 * Toggle one row in the multiple set.
 * @param {object} item - Source row.
 * @returns {void}
 */
export function commitMultiple(item) {
	const value = item.value ?? '';
	const current = this.selectedValues();
	const next = [];
	let removed = false;
	const count = current.length;
	for (let index = 0; index < count; index += 1) {
		if (current[index] === value) {
			removed = true;
			continue;
		}
		next.push(current[index]);
	}
	if (!removed) {
		if (this.atSelectionLimit()) {
			return;
		}
		next.push(value);
	}
	this.changeNote = {
		value,
		item,
	};
	this.writeValues(next);
	this.changeNote = null;
}
/**
 * Add values that are not already picked, stopping at the cap.
 * @param {Array} adding - Values to add.
 * @returns {void}
 */
export function addValues(adding) {
	const next = this.selectedValues().slice();
	const cap = this.selectionCap();
	const count = adding.length;
	for (let index = 0; index < count; index += 1) {
		const value = adding[index];
		if (next.includes(value)) {
			continue;
		}
		if (cap !== null && next.length >= cap) {
			break;
		}
		next.push(value);
	}
	this.writeValues(next);
}
/**
 * Drop these values and keep the rest, including picks the filter hides.
 * @param {Array} dropping - Values to remove.
 * @returns {void}
 */
export function removeValues(dropping) {
	const current = this.selectedValues();
	const next = [];
	const count = current.length;
	for (let index = 0; index < count; index += 1) {
		if (isArray(dropping) && dropping.includes(current[index])) {
			continue;
		}
		next.push(current[index]);
	}
	this.writeValues(next);
}
/**
 * First selected enabled row, or -1.
 * @returns {number} Source index.
 */
export function firstSelectedIndex() {
	const items = this.state.items;
	if (!isArray(items)) {
		return -1;
	}
	const indexes = this.enabledIndexes();
	const count = indexes.length;
	for (let position = 0; position < count; position += 1) {
		const index = indexes[position];
		if (this.valueSelected(items[index]?.value)) {
			return index;
		}
	}
	return -1;
}
/**
 * Shift+arrow adds the newly focused row. It does not toggle one off.
 * @param {number} delta - 1 down, -1 up.
 * @returns {void}
 */
export function extendSelection(delta) {
	const indexes = this.enabledIndexes();
	const count = indexes.length;
	if (!count) {
		return;
	}
	const position = indexes.indexOf(this.activeIndex);
	let nextIndex = -1;
	if (position === -1) {
		nextIndex = delta > 0 ? indexes[0] : indexes[count - 1];
	} else {
		const next = position + delta;
		if (next < 0 || next >= count) {
			return;
		}
		nextIndex = indexes[next];
	}
	this.focusItem(nextIndex);
	const item = this.state.items[nextIndex];
	if (!item || this.valueSelected(item.value)) {
		return;
	}
	this.addValues([item.value ?? '']);
	this.emit(this.selectEventName(), this.rootSelectPayload({
		value: item.value,
		item,
		index: nextIndex,
		href: item.href,
		path: [
			{
				item,
				index: nextIndex,
			},
		],
	}));
}
/**
 * Write the selection when the value changed.
 * @param {number} index - Row index.
 * @returns {object|null} The row, or null when it cannot be picked.
 */
export function commitValue(index) {
	const item = this.state.items[index];
	if (!item || item.disabled || item.separator || item.heading) {
		return null;
	}
	const next = item.value ?? '';
	this.entryDirty = false;
	if (this.isEditable() && this.state.filterValue) {
		this.state.filterValue = '';
	}
	const grouped = this.selectionHasGroups();
	if (next !== this.state.value) {
		if (grouped) {
			this.writeLivePath([next]);
		}
		this.state.value = next;
		this.emitSelectionChange(this.selectionChangePayload(next, item));
	} else if (this.state.deselectable === true) {
		if (grouped) {
			this.writeLivePath([]);
		}
		this.state.value = '';
		if (this.isEditable()) {
			this.syncEntryFromValue();
		}
		this.emitSelectionChange(this.selectionChangePayload('', item));
	} else if (grouped && this.writeLivePath([next])) {
		this.emitSelectionChange(this.selectionChangePayload(next, item));
	} else if (this.isEditable()) {
		this.syncEntryFromValue();
	}
	return item;
}
/**
 * Pick a row. immediate closes before the key's default, so Tab can
 * move on. Anything else uses the check-swap close.
 * @param {number} index - Row index.
 * @param {boolean} [immediate] - Close now, skipping the check-swap wait.
 * @returns {void}
 */
export function selectIndex(index, immediate) {
	const item = this.state.items[index];
	if (!item || item.disabled || item.separator || item.heading) {
		return;
	}
	if (itemHasChildren(item)) {
		this.pickEvent = null;
		this.openSubmenuAt(index, true);
		return;
	}
	if (this.pickBlocked(item)) {
		return;
	}
	/*
	 * The panel stays up, so the next arrow continues from this row.
	 */
	if (this.isInline() || this.isMultiple()) {
		this.activeIndex = index;
	}
	if (this.isMultiple()) {
		this.commitMultiple(item);
	} else if (this.isSelection()) {
		this.commitValue(index);
	}
	const path = [
		{
			item,
			index,
		},
	];
	this.runCommand(item, this.pickEvent);
	this.pickEvent = null;
	if (this.hostRow) {
		this.hostRow.relaySubmenuPick({
			value: item.value,
			item,
			index,
			href: item.href,
			path,
			choice: this.isChoiceMenu(this.state.items),
			level: this,
			immediate: immediate === true,
		});
		return;
	}
	this.emit(this.selectEventName(), this.rootSelectPayload({
		value: item.value,
		item,
		index,
		href: item.href,
		path,
	}));
	// Navigation is native when the row is an <a href> — do not location.assign.
	if (immediate === true) {
		if (!this.isInline() && this.pickCloses(item)) {
			this.hideToTrigger();
		}
		return;
	}
	this.closeAfterSelect(item);
}
/*
 * A pick in a choice menu changes the checks: a new glyph, or the same
 * circle filling. Hiding in that turn cuts the motion before it paints.
 * Wait one frame for the rows to render, then until each check settles.
 * A fill flip is the glyph cross-fade, so both the row that fills and
 * the row that empties hold the close. Action menus and links
 * close at once. hidePopover on an already hidden popover is a no-op.
 */
/**
 * Call the row's command once. A pointer pick passes the menu-item:select
 * event. A keyboard pick passes the keydown.
 * @param {object} item - Picked row.
 * @param {Event|null} domEvent - The select event, or the keydown.
 * @returns {void}
 */
/**
 * Event name for a root pick. A preset overrides it when its public
 * event is not `<feature>:select`.
 * @returns {string} The select event name.
 */
export function selectEventName() {
	return `${this.featureName()}:select`;
}
/**
 * Event name for a press on a row's own button. A preset overrides it
 * when its public event is not `<feature>:action`.
 * @returns {string} The action event name.
 */
export function actionEventName() {
	return `${this.featureName()}:action`;
}
/**
 * Fields this menu adds to a root pick. Null leaves the path payload as it is.
 * @returns {object|null} Extra fields, or null.
 */
export function selectFields() {
	return null;
}
/**
 * The root pick payload, plus this menu's extra fields.
 * @param {object} fields - value, item, index, href, path.
 * @returns {object} The payload to emit.
 */
export function rootSelectPayload(fields) {
	const extra = this.selectFields();
	if (!extra) {
		return fields;
	}
	return {
		...fields,
		...extra,
	};
}
export function runCommand(item, domEvent) {
	if (!isFunction(item?.command)) {
		return;
	}
	item.command({
		item,
		domEvent: domEvent || null,
	});
}
export async function closeAfterSelect(item) {
	if (this.isInline() || !this.pickCloses(item)) {
		this.closeSubmenus();
		return;
	}
	const surface = this.refs.surface;
	if (!surface) {
		return;
	}
	if (this.holdsForCheckSwap(item)) {
		const generation = this.openGeneration;
		await this.nextFrame();
		await this.checksSettled();
		// An open asked for while the check moved keeps the panel.
		if (this.openGeneration !== generation) {
			return;
		}
	}
	this.hideToTrigger();
}
export function holdsForCheckSwap(item, items = this.state.items) {
	if (!item || item.href) {
		return false;
	}
	return this.isChoiceMenu(items);
}
export function checksSettled() {
	const rows = this.directRows();
	const waits = [];
	const rowCount = rows.length;
	for (let index = 0; index < rowCount; index += 1) {
		waits.push(rows[index].glyphsSettled());
	}
	return Promise.all(waits);
}
/**
 * Show the committed label, or the free-text value, in the input.
 * A dirty draft is left alone.
 * @returns {void}
 */
export function syncEntryFromValue() {
	if (!this.isEditable()) {
		return;
	}
	if (this.entryDirty === true) {
		return;
	}
	const item = this.selectedItem();
	const next = item ? itemLabel(item) : (this.state.value ?? '');
	if (this.state.entry !== next) {
		this.state.entry = next;
	}
}
/**
 * Accessible name for the text face. The caption only. The typed
 * value stays the input's value.
 * @returns {string|undefined} Caption, or undefined when there is none.
 */
export function entryName() {
	const caption = this.state.label;
	if (caption) {
		return caption;
	}
	return undefined;
}
/**
 * Caret glyphs. The button face and the editable toggle share them. While
 * every caret is hidden, as on an icon trigger, the cluster is not built.
 * @returns {HTMLElement|string} The caret cluster, or nothing.
 */
export function caretCluster() {
	if (this.hideCaretCluster()) {
		return '';
	}
	return this.htmlElement`
		<span class="menu-caret-cluster">
			<ui-invert-arrow class="menu-caret" ?hidden=${this.hideDefaultCaret} .state.size=${'xs'}></ui-invert-arrow>
			<ui-icon class="menu-caret" ?hidden=${this.hideNamedCaret} .state.name=${this.state.caretIcon} .state.size=${'sm'}></ui-icon>
			<ui-spinner class="menu-caret" ?hidden=${this.hideLoadingSpinner} .state.size=${'sm'}></ui-spinner>
			<ui-icon class="menu-caret" ?hidden=${this.hideLoadingIcon} .state.name=${this.state.loadingIcon} .state.size=${'sm'} .state.spin=${true}></ui-icon>
		</span>
	`;
}
/**
 * Typing filters and announces the draft. It does not commit.
 * @param {InputEvent} domEvent - input.
 * @returns {void}
 */
export function handleEntryInput(domEvent) {
	domEvent.stopPropagation();
	if (this.controlDisabled()) {
		return;
	}
	const text = domEvent.target?.value ?? '';
	this.entryDirty = true;
	if (this.state.entry !== text) {
		this.state.entry = text;
	}
	if (this.state.filterValue !== text) {
		this.state.filterValue = text;
	}
	if (this.activeIndex !== -1) {
		this.activeIndex = -1;
		this.list('items')?.reapplyRowState();
	}
	this.emit(`${this.featureName()}:input`, {
		value: text,
	});
	if (!this.isOpen()) {
		this.show();
	}
}
/**
 * Keys on the text face. Arrows move the cursor and leave focus here.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {void}
 */
export function handleEntryKey(domEvent) {
	if (domEvent.defaultPrevented || this.controlDisabled()) {
		return;
	}
	const key = domEvent.key;
	if (key === 'ArrowDown') {
		domEvent.preventDefault();
		if (!this.isOpen()) {
			this.openFromKey('selected');
			return;
		}
		this.move(1);
		return;
	}
	if (key === 'ArrowUp') {
		domEvent.preventDefault();
		if (domEvent.altKey === true && this.isOpen()) {
			this.pickFocused();
			return;
		}
		if (!this.isOpen()) {
			this.openFromKey('last');
			return;
		}
		this.move(-1);
		return;
	}
	if (key === 'Enter') {
		domEvent.preventDefault();
		this.commitEntryKey();
		return;
	}
	if (key === 'Escape') {
		// Open: the stack closes the popup and the draft stays.
		// Closed and dirty: restore the committed label.
		// Closed and clean: the key reaches the layer below.
		if (this.isOpen() !== true && this.entryDirty === true) {
			domEvent.preventDefault();
			this.discardEntry();
		}
		return;
	}
	if (key === 'Home' || key === 'End') {
		if (this.activeIndex !== -1) {
			this.activeIndex = -1;
			this.list('items')?.reapplyRowState();
			this.hideHoverPill();
		}
	}
}
/**
 * The one option whose label equals the draft. The compare is
 * trimmed and case-folded with filterLocale. Zero matches, or
 * more than one, return null. Disabled rows do not count.
 * @returns {{item: object, index: number}|null} The match.
 */
export function exactLabelMatch() {
	const draft = this.lowerText(String(this.state.entry ?? '').trim());
	if (!draft) {
		return null;
	}
	const items = this.state.items;
	if (!isArray(items)) {
		return null;
	}
	let found = null;
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!item || item.disabled || item.separator === true || item.heading === true) {
			continue;
		}
		const label = item.label;
		if (label === undefined || label === null || label === '') {
			continue;
		}
		if (this.lowerText(String(label).trim()) !== draft) {
			continue;
		}
		if (found) {
			return null;
		}
		found = {
			item,
			index,
		};
	}
	return found;
}
/**
 * Enter picks the cursor row. With no cursor, the draft commits.
 * @returns {void}
 */
export function commitEntryKey() {
	const index = this.activeIndex;
	if (index >= 0) {
		const item = this.state.items[index];
		if (item && !item.disabled && item.separator !== true && item.heading !== true && this.keepFilteredItem(item, index)) {
			this.selectIndex(index);
			return;
		}
	}
	const picked = this.commitEntry();
	if (picked !== true && this.isOpen()) {
		this.hide();
	}
}
/**
 * Blur, or Enter with no cursor. An exact label match picks that
 * option. An emptied draft commits ''. forceSelection otherwise
 * restores the committed label. The free-text value is the raw
 * draft, and its change item is null.
 * @returns {boolean} True when a row was picked.
 */
export function commitEntry() {
	if (this.entryDirty !== true) {
		return false;
	}
	const match = this.exactLabelMatch();
	if (match) {
		this.entryDirty = false;
		this.selectIndex(match.index);
		return true;
	}
	const text = String(this.state.entry ?? '');
	if (text.trim() === '') {
		this.entryDirty = false;
		this.activeIndex = -1;
		if (this.state.filterValue) {
			this.state.filterValue = '';
		}
		if ((this.state.value ?? '') === '') {
			this.syncEntryFromValue();
			return false;
		}
		this.state.value = '';
		this.emitSelectionChange({
			value: '',
			item: null,
		});
		this.syncEntryFromValue();
		return false;
	}
	if (this.state.forceSelection === true) {
		this.discardEntry();
		return false;
	}
	this.entryDirty = false;
	this.activeIndex = -1;
	if (this.state.filterValue) {
		this.state.filterValue = '';
	}
	if (text === (this.state.value ?? '')) {
		this.syncEntryFromValue();
		return false;
	}
	this.state.value = text;
	this.emitSelectionChange({
		value: text,
		item: null,
	});
	return false;
}
/**
 * Escape restores the committed label and drops the draft.
 * @returns {void}
 */
export function discardEntry() {
	this.entryDirty = false;
	this.activeIndex = -1;
	if (this.state.filterValue) {
		this.state.filterValue = '';
	}
	this.syncEntryFromValue();
	this.list('items')?.reapplyRowState();
}
/**
 * The caret press must not blur the input, or the draft would commit.
 * @param {MouseEvent} domEvent - mousedown.
 * @returns {void}
 */
export function keepEntryFocus(domEvent) {
	domEvent.preventDefault();
}
/**
 * The caret toggles the panel. It does not commit.
 * @param {MouseEvent} domEvent - click.
 * @returns {void}
 */
export function handleCaretToggle(domEvent) {
	domEvent.preventDefault();
	domEvent.stopPropagation();
	if (this.controlDisabled()) {
		return;
	}
	this.toggle();
}
/**
 * Focus left the input. A move into the menu is not a commit.
 * Opening holds the commit so showPopover can borrow focus.
 * @param {FocusEvent} domEvent - blur.
 * @returns {void}
 */
export function handleEntryBlur(domEvent) {
	if (this.entryHold === true) {
		return;
	}
	if (this.ownsFocusTarget(domEvent.relatedTarget)) {
		return;
	}
	this.commitEntry();
}
