/*
	menu/navigation.js — the keys that move, open, and pick.
	Methods use the menu as this and fold onto UIMenu.
	Author: TM-UWC-i0
	Date: 2026-10-04
*/
import { nextStop } from 'uwc';
import { inlineIsRtl } from 'uwc/core/dom/direction.js';
import { holdsText, isFunction } from 'uwc/core/utilities.js';
// Indexes of selectable (non-separator, non-disabled) items, for roving.
export function enabledIndexes() {
	const items = Array.isArray(this.state.items) ? this.state.items : [];
	const out = [];
	for (let index = 0; index < items.length; index += 1) {
		const item = items[index];
		if (!item || item.separator || item.heading || item.disabled) {
			continue;
		}
		if (this.pickBlocked(item)) {
			continue;
		}
		if (!this.keepFilteredItem(item, index)) {
			continue;
		}
		out.push(index);
	}
	return out;
}
export function move(delta) {
	const next = nextStop(this.enabledIndexes(), this.activeIndex, delta, true);
	if (next !== -1) {
		this.focusItem(next);
	}
}
/**
 * The last visible row, walking into an expanded inline submenu.
 * Each menu along the walk remembers that row as its cursor so a
 * later ArrowDown still knows where the level sits.
 * @returns {UIMenuItem|null} The row, or null.
 */
export function lastVisibleRow() {
	const indexes = this.enabledIndexes();
	if (!indexes.length) {
		return null;
	}
	const index = indexes[indexes.length - 1];
	const nested = this.inlineSubmenuAt(index);
	if (nested && isFunction(nested.lastVisibleRow)) {
		const deep = nested.lastVisibleRow();
		if (deep) {
			this.activeIndex = index;
			return deep;
		}
	}
	this.activeIndex = index;
	return this.rowAt(index);
}
/**
 * True when the cursor is the first or last enabled row.
 * @param {number} edge - 1 for the last row, -1 for the first.
 * @returns {boolean} Whether the cursor is on that edge.
 */
export function atEdge(edge) {
	const indexes = this.enabledIndexes();
	if (!indexes.length || this.activeIndex < 0) {
		return false;
	}
	if (edge > 0) {
		return this.activeIndex === indexes[indexes.length - 1];
	}
	return this.activeIndex === indexes[0];
}
/**
 * The key bubbled out of an inline submenu this menu owns.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {boolean} True when a child accordion already declined it.
 */
export function cameFromInlineChild(domEvent) {
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		if (node === this) {
			return false;
		}
		if (!isFunction(node?.isInline) || node.isInline() !== true) {
			continue;
		}
		if (node.hostRow && this.ownsRow(node.hostRow)) {
			return true;
		}
	}
	return false;
}
/**
 * ArrowDown. An expanded inline row opens onto its first child.
 * The last row of a nested level does not take the key, so it bubbles
 * and the parent, still sitting on the host row, moves on.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {void}
 */
export function handleArrowDown(domEvent) {
	if (this.isMultiple() && domEvent.shiftKey === true) {
		domEvent.preventDefault();
		this.extendSelection(1);
		return;
	}
	if (this.submenuUsesInline()) {
		if (this.cameFromInlineChild(domEvent)) {
			if (this.atEdge(1)) {
				return;
			}
			domEvent.preventDefault();
			this.focusPast(1);
			return;
		}
		if (this.focusInlineFirst(this.activeIndex)) {
			domEvent.preventDefault();
			return;
		}
		if (this.hostRow && this.atEdge(1)) {
			return;
		}
	}
	domEvent.preventDefault();
	this.move(1);
}
/**
 * ArrowUp. The first row of a nested level focuses its host row.
 * Landing on an expanded inline row focuses that submenu's last
 * visible row.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {void}
 */
export function handleArrowUp(domEvent) {
	if (domEvent.altKey === true) {
		domEvent.preventDefault();
		this.pickFocused();
		return;
	}
	if (this.isMultiple() && domEvent.shiftKey === true) {
		domEvent.preventDefault();
		this.extendSelection(-1);
		return;
	}
	if (this.submenuUsesInline()) {
		if (this.hostRow && this.atEdge(-1)) {
			domEvent.preventDefault();
			this.hostRow.focus();
			return;
		}
		const indexes = this.enabledIndexes();
		const position = indexes.indexOf(this.activeIndex);
		const previous = position > 0 ? indexes[position - 1] : -1;
		const nested = previous >= 0 ? this.inlineSubmenuAt(previous) : null;
		if (nested && isFunction(nested.lastVisibleRow)) {
			domEvent.preventDefault();
			const deep = nested.lastVisibleRow();
			this.activeIndex = previous;
			deep?.focus();
			return;
		}
	}
	domEvent.preventDefault();
	this.move(-1);
}
/**
 * Keys from the trigger or the panel. A key a nested layer already
 * spent is left alone. The trigger opens; the panel moves and picks.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {void}
 */
export function handleKey(domEvent) {
	if (domEvent.defaultPrevented) {
		return;
	}
	if (this.controlDisabled()) {
		return;
	}
	if (this.isInline()) {
		this.noteInlineEngagement();
	}
	if (domEvent.currentTarget === this.refs.trigger) {
		this.handleClosedKey(domEvent);
		return;
	}
	this.handlePanelKey(domEvent);
}
/**
 * True when this key opens a closed menu from its trigger.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {boolean} True for the open chords and type-ahead.
 */
export function closedKeyOpens(domEvent) {
	const key = domEvent.key;
	if (key === 'Enter' || key === ' ' || key === 'ArrowDown') {
		return true;
	}
	if (key === 'ArrowUp') {
		return domEvent.altKey !== true;
	}
	return this.isTypeKey(domEvent);
}
/**
 * A printable character that is not Space and not a shortcut.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {boolean} True when the key extends the type-ahead buffer.
 */
export function isTypeKey(domEvent) {
	if (domEvent.ctrlKey === true || domEvent.metaKey === true || domEvent.altKey === true) {
		return false;
	}
	const key = domEvent.key;
	if (!key || key.length !== 1 || key === ' ') {
		return false;
	}
	return true;
}
/**
 * Trigger keys. Enter, Space, ArrowDown and Alt+ArrowDown open on the
 * selected row, or the first. ArrowUp opens on the selected row, or
 * the last. A letter opens and jumps to the type-ahead match.
 * @param {KeyboardEvent} domEvent - keydown on the trigger.
 * @returns {void}
 */
export function handleClosedKey(domEvent) {
	const key = domEvent.key;
	if (key === 'ArrowUp' && domEvent.altKey === true) {
		domEvent.preventDefault();
		return;
	}
	if (key === 'Enter' || key === ' ' || key === 'ArrowDown') {
		domEvent.preventDefault();
		this.openFromKey('selected');
		return;
	}
	if (key === 'ArrowUp') {
		domEvent.preventDefault();
		this.openFromKey('last');
		return;
	}
	if (key === 'Backspace') {
		this.removeLastChip(domEvent);
		return;
	}
	if (!this.isTypeKey(domEvent)) {
		return;
	}
	domEvent.preventDefault();
	this.noteTypeChar(key);
	this.openFromKey('type');
}
/**
 * Remember where the keyboard open should land, then open. An already
 * open panel applies it now, because toggle will not fire again.
 * @param {string} pending - selected, last, or type.
 * @returns {void}
 */
/**
 * Backspace on a chip face drops the last pick. A comma face ignores it.
 * @param {KeyboardEvent} domEvent - keydown on the trigger.
 * @returns {void}
 */
export function removeLastChip(domEvent) {
	if (this.state.display !== 'chip' || !this.isMultiple() || this.controlDisabled()) {
		return;
	}
	const values = this.selectedValues();
	if (values.length === 0) {
		return;
	}
	domEvent.preventDefault();
	this.removeValues([values.at(-1)]);
}
export function openFromKey(pending) {
	this.pendingFocus = pending;
	if (this.isOpen()) {
		this.applyPendingFocus();
		return;
	}
	this.show();
}
/**
 * Panel keys. Up, Down, Home, End, Page, Enter, Space, Escape,
 * Alt+ArrowUp, Tab in a selection, and type-ahead.
 * @param {KeyboardEvent} domEvent - keydown on the panel.
 * @returns {void}
 */
export function handlePanelKey(domEvent) {
	if (this.isSelectAllKey(domEvent)) {
		domEvent.preventDefault();
		this.selectVisibleEnabled();
		return;
	}
	if (this.keyFromToggleAll(domEvent)) {
		this.handleToggleAllKey(domEvent);
		return;
	}
	if (this.keyFromFilter(domEvent)) {
		this.handleFilterKey(domEvent);
		return;
	}
	switch (domEvent.key) {
		case 'ArrowDown':
			this.handleArrowDown(domEvent);
			break;
		case 'ArrowUp':
			this.handleArrowUp(domEvent);
			break;
		case 'Home':
			domEvent.preventDefault();
			this.focusFirst();
			break;
		case 'End':
			domEvent.preventDefault();
			this.focusLast();
			break;
		case 'PageDown':
			domEvent.preventDefault();
			this.movePage(1);
			break;
		case 'PageUp':
			domEvent.preventDefault();
			this.movePage(-1);
			break;
		case 'ArrowRight':
		case 'ArrowLeft': {
			if (this.keyOpensSubmenu(domEvent.key)) {
				if (!this.rowHasSubmenu(this.activeIndex)) {
					// A row with its own buttons takes the deeper arrow into them.
					if (!this.isEditable() && this.rowAt(this.activeIndex)?.focusAction()) {
						domEvent.preventDefault();
					}
					break;
				}
				domEvent.preventDefault();
				this.openSubmenuAt(this.activeIndex, true);
				break;
			}
			if (this.hostRow && this.isInline()) {
				domEvent.preventDefault();
				this.closeToParent();
				break;
			}
			if (this.collapseInlineRow(this.activeIndex)) {
				domEvent.preventDefault();
				break;
			}
			if (!this.hostRow) {
				break;
			}
			domEvent.preventDefault();
			this.closeToParent();
			break;
		}
		case 'Enter':
		case ' ':
			domEvent.preventDefault();
			this.pickEvent = domEvent;
			this.selectIndex(this.activeIndex);
			break;
		case 'Tab':
			this.pickOnTab();
			break;
		default:
			if (this.isTypeKey(domEvent)) {
				domEvent.preventDefault();
				this.noteTypeChar(domEvent.key);
				this.applyTypeFocus();
			}
			break;
	}
}
/**
 * Alt+ArrowUp picks the focused row and closes.
 * @returns {void}
 */
export function pickFocused() {
	if (this.activeIndex >= 0) {
		this.selectIndex(this.activeIndex);
		return;
	}
	this.hide();
}
/**
 * Tab in a selection picks the focused option and closes without
 * taking the key, so focus keeps moving. A command menu leaves Tab
 * alone. The close is immediate: the check-swap wait would run after
 * the browser had already moved focus, then pull it back.
 * @returns {void}
 */
/**
 * Right opens a group. Left closes one. RTL swaps the two keys.
 * @param {string} key - ArrowRight or ArrowLeft.
 * @returns {boolean} True when the key opens the submenu.
 */
export function keyOpensSubmenu(key) {
	const deeper = inlineIsRtl(this) ? 'ArrowLeft' : 'ArrowRight';
	return key === deeper;
}
/**
 * A selection tree closes the whole popup on Escape and returns
 * focus to the trigger. A command menu still closes one level.
 * @returns {boolean} True when Escape belongs to the root.
 */
export function selectionTreeEscapes() {
	const root = this.rootMenu();
	if (!root.selectionHasGroups()) {
		return false;
	}
	return root.isInline() !== true;
}
export function pickOnTab() {
	const root = this.rootMenu();
	if (!this.isSelection() && !root.selectionHasGroups()) {
		return;
	}
	if (root.isMultiple()) {
		if (!this.isInline()) {
			this.hideToTrigger();
		}
		return;
	}
	if (this.activeIndex >= 0) {
		this.selectIndex(this.activeIndex, true);
		return;
	}
	root.hideToTrigger();
}
/**
 * How many enabled rows fit in the open panel.
 * @returns {number} At least 1.
 */
export function pageStride() {
	const surface = this.refs.surface;
	const row = this.findComponent('ui-menu-item', (candidate) => {
		return candidate.state.separator !== true &&
			candidate.state.heading !== true &&
			candidate.state.disabled !== true;
	});
	const panel = surface?.clientHeight || 0;
	const rowHeight = row?.offsetHeight || 0;
	if (panel <= 0 || rowHeight <= 0) {
		return 1;
	}
	const stride = Math.floor(panel / rowHeight);
	if (stride < 1) {
		return 1;
	}
	return stride;
}
/**
 * Ctrl or Cmd+A in a multiple menu. A field that holds text keeps the chord,
 * so in the panel search it selects the query, never the rows.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {boolean} True when the chord selects every visible row.
 */
export function isSelectAllKey(domEvent) {
	if (!this.isMultiple()) {
		return false;
	}
	if (domEvent.ctrlKey !== true && domEvent.metaKey !== true) {
		return false;
	}
	if (domEvent.key !== 'a' && domEvent.key !== 'A') {
		return false;
	}
	return !holdsText(domEvent.composedPath()[0]);
}
/**
 * The Select all row, its button or its clear-all, is in this key's path.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {boolean} True when the key came from that row.
 */
export function keyFromToggleAll(domEvent) {
	const toggle = this.refs.toggle_all;
	if (!toggle) {
		return false;
	}
	const clearAll = this.refs.clear_all;
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		if (path[index] === toggle || (clearAll && path[index] === clearAll)) {
			return true;
		}
	}
	return false;
}
/**
 * ArrowDown enters the list. Space and Enter stay with the button,
 * which toggles on click. Escape belongs to the layer stack.
 * @param {KeyboardEvent} domEvent - keydown from the select-all button.
 * @returns {void}
 */
export function handleToggleAllKey(domEvent) {
	if (domEvent.key !== 'ArrowDown') {
		return;
	}
	domEvent.preventDefault();
	this.focusFirst();
}
