/*
	menu/focus.js — roving focus, and focus returning to the trigger.
	Methods use the menu as this and fold onto UIMenu.
	Author: TM-UWC-i0
	Date: 2026-10-04
*/
import {
	focusIfConnected,
	isArray,
	nextStop,
} from 'uwc';
import { FOCUS_IN_PLACE } from 'uwc/core/dom/focus.js';
import { isFunction } from 'uwc/core/utilities.js';
export function focusItem(index, keepSubmenus) {
	const item = this.state.items[index];
	if (!item) {
		return;
	}
	/*
	 * Editable keeps DOM focus in the input. The cursor is row state,
	 * the same paint as focus-visible. A moved focus would blur the
	 * input and commit the draft. aria-activedescendant cannot name
	 * the button inside the item shadow.
	 * Hover keeps an open submenu up until its own open replaces it.
	 * An accordion stays open across a focus move. Only a toggle closes it.
	 */
	if (index !== this.activeIndex && keepSubmenus !== true && this.submenuUsesInline() !== true) {
		const destination = this.rowAt(index);
		const nested = destination?.refs?.submenu;
		const destinationOpen = nested?.isOpen?.() === true ||
			(destination?.state?.expanded === true && destination?.state?.submenu?.inline === true);
		if (destinationOpen) {
			this.closeSubmenusExcept(destination);
		} else {
			this.closeSubmenus();
		}
	}
	if (this.isEditable()) {
		this.activeIndex = index;
		this.list('items')?.reapplyRowState();
		this.lightRow(this.rowAt(index));
		return;
	}
	// Locate the row component by a stable field and call its focus().
	const row = this.findComponent('ui-menu-item', (candidate) => {
		return candidate.state.value === item.value;
	});
	if (row) {
		this.activeIndex = index;
		row.focus();
		this.lightRow(row);
		this.applySelectOnFocus(index);
	}
}
/**
 * Glide the hover pill onto a row's control: one tint per panel on the
 * stretch clocks, in place of each row painting its own (GlidePill). The lit
 * row is the roving row, and with focusOnHover off, the row under the
 * pointer. A row the panel no longer draws, such as one the virtual window
 * let go, hides it. A disabled row is never lit, so the pill stays on the
 * last row it lit. A resize of the scroll box or the rows (an accordion
 * opening, a scrollbar arriving) lands it on its row again.
 * @param {UIMenuItem|null} row - The lit row.
 * @returns {void}
 */
export function lightRow(row) {
	if (!this.refs.hover_pill) {
		return;
	}
	if (!row?.isConnected) {
		this.hideHoverPill();
		return;
	}
	const control = row.controlElement?.();
	if (!control || control.matches(':disabled, [aria-disabled="true"]')) {
		return;
	}
	this.hoverGlide.light(this.refs.hover_pill, control, [
		this.refs.scroll,
		this.refs.rows_pane,
	]);
	this.pillRow = row;
}
export function hideHoverPill() {
	this.pillRow = null;
	this.hoverGlide.hide();
}
/**
 * The rows changed under the pill: new items or a new filter. Once they have
 * drawn, the pill glides to where its row went, or leaves with it. While hover
 * moves the cursor, a cleared cursor (a typed draft) clears the pill too.
 * @returns {Promise<void>} Settles after the frame.
 */
export async function relightPill() {
	if (this.hoverGlide.shown !== true) {
		return;
	}
	await this.nextFrame();
	if (this.hoverGlide.shown !== true) {
		return;
	}
	if (this.activeIndex < 0 && this.state.focusOnHover !== false) {
		this.hideHoverPill();
		return;
	}
	this.lightRow(this.pillRow);
}
/**
 * The pointer left the rows. A cursor the keys placed stays lit, as does an
 * editable cursor and a row whose submenu is open. A pointer-only light goes,
 * the way a row's hover fill did.
 * @returns {void}
 */
export function handleRowsLeave() {
	const row = this.activeIndex >= 0 ? this.rowAt(this.activeIndex) : null;
	const control = row?.controlElement?.();
	if (control && (this.isEditable() || this.openSubmenuBox() || control.matches(':focus-visible'))) {
		this.lightRow(row);
		return;
	}
	this.hideHoverPill();
}
export function focusFirst() {
	const indexes = this.enabledIndexes();
	if (indexes.length) {
		this.focusItem(indexes[0]);
	}
}
/**
 * The expanded inline submenu on a direct row.
 * Expanded is the row's flag. isOpen() is not read: an inline menu is
 * not a popover.
 * @param {number} index - Source index.
 * @returns {UIMenu|null} That menu, or null.
 */
export function inlineSubmenuAt(index) {
	const row = this.rowAt(index);
	if (row?.state?.expanded !== true || row.state?.submenu?.inline !== true) {
		return null;
	}
	const menu = row.refs?.submenu;
	if (!menu?.isConnected || !isFunction(menu.focusFirst)) {
		return null;
	}
	return menu;
}
/**
 * Focus the enabled row one step from the cursor, leaving accordions open.
 * @param {number} delta - 1 or -1.
 * @returns {boolean} True when a row took focus.
 */
export function focusPast(delta) {
	const indexes = this.enabledIndexes();
	const position = indexes.indexOf(this.activeIndex);
	const next = position + delta;
	if (next < 0 || next >= indexes.length) {
		return false;
	}
	this.focusItem(indexes[next], true);
	return true;
}
/**
 * Focus the first row of the expanded inline submenu at index.
 * @param {number} index - Source index.
 * @returns {boolean} True when that submenu took focus.
 */
export function focusInlineFirst(index) {
	const menu = this.inlineSubmenuAt(index);
	if (!menu || !isFunction(menu.focusFirst)) {
		return false;
	}
	menu.focusFirst();
	return true;
}
/**
 * Collapse the accordion on this row. A flyout submenu is left alone.
 * @param {number} index - Source index.
 * @returns {boolean} True when an accordion closed.
 */
export function collapseInlineRow(index) {
	if (this.submenuUsesInline() !== true) {
		return false;
	}
	const row = this.rowAt(index);
	if (row?.state?.expanded !== true || row.state?.submenu?.inline !== true) {
		return false;
	}
	if (!isFunction(row.closeSubmenu)) {
		return false;
	}
	row.closeSubmenu();
	return true;
}
/**
 * Focus the row handleToggle was asked to land on. A pointer open
 * with autoOptionFocus lands on the selected row, or the first.
 * @returns {void}
 */
export function applyPendingFocus() {
	const pending = this.pendingFocus;
	this.pendingFocus = '';
	if (pending === 'selected') {
		this.focusSelected(false);
		return;
	}
	if (pending === 'last') {
		this.focusSelected(true);
		return;
	}
	if (pending === 'type') {
		this.applyTypeFocus();
		return;
	}
	if (pending === 'first') {
		this.focusFirst();
		return;
	}
	if (this.state.filter === true && !this.isEditable() && this.state.autoFilterFocus === true) {
		this.refs.filter?.focus();
		return;
	}
	if (this.state.autoOptionFocus === true) {
		this.focusSelected(false);
	}
}
/**
 * Selected row, or the first. preferLast uses the last when nothing
 * is selected. A command menu has no selected row.
 * @param {boolean} preferLast - Land on the last row when nothing is picked.
 * @returns {void}
 */
export function focusSelected(preferLast) {
	const selected = this.selectedIndex();
	if (selected >= 0) {
		this.focusItem(selected);
		return;
	}
	if (preferLast) {
		this.focusLast();
		return;
	}
	this.focusFirst();
}
/**
 * Index of the selected enabled row, or -1.
 * @returns {number} Row index.
 */
export function selectedIndex() {
	if (this.isMultiple()) {
		return this.firstSelectedIndex();
	}
	const root = this.rootMenu();
	if (root.selectionHasGroups()) {
		const path = root.selectedPath();
		const depth = this.ancestorValues().length;
		if (path.length > 1 && depth === path.length - 1) {
			const leaf = this.indexForValue(path[depth]);
			if (leaf >= 0) {
				return leaf;
			}
		}
	}
	if (!this.isSelection()) {
		return -1;
	}
	const items = this.state.items;
	if (!isArray(items)) {
		return -1;
	}
	const selected = this.state.value;
	const indexes = this.enabledIndexes();
	const count = indexes.length;
	for (let position = 0; position < count; position += 1) {
		const index = indexes[position];
		if (items[index]?.value === selected) {
			return index;
		}
	}
	return -1;
}
/**
 * Focus the last enabled row.
 * @returns {void}
 */
export function focusLast() {
	const indexes = this.enabledIndexes();
	if (indexes.length) {
		this.focusItem(indexes[indexes.length - 1]);
	}
}
/**
 * Move by one page of rows that fit in the panel, and stop at the ends.
 * A panel with no measurable height moves one row.
 * @param {number} direction - 1 down, -1 up.
 * @returns {void}
 */
export function movePage(direction) {
	const next = nextStop(this.enabledIndexes(), this.activeIndex, direction * this.pageStride(), false);
	if (next !== -1) {
		this.focusItem(next);
	}
}
/**
 * The selectOnFocus flag writes the value under the roving row and does not
 * close or emit the pick.
 * @param {number} index - Row index.
 * @returns {void}
 */
export function applySelectOnFocus(index) {
	if (this.isMultiple() || this.isEditable() || this.state.selectOnFocus !== true || !this.isSelection()) {
		return;
	}
	this.commitValue(index);
}
/**
 * The row in this event that this menu owns. A nested row bubbles
 * through this surface and is ignored here. Its own menu sees it.
 * @param {Event} domEvent - pointerover or pointermove.
 * @returns {UIMenuItem|null} The direct row, or null.
 */
export function rowFromEvent(domEvent) {
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		const rowIndex = node?.state?.rowIndex;
		if (!Number.isInteger(rowIndex) || rowIndex < 0) {
			continue;
		}
		if (!this.ownsRow(node)) {
			continue;
		}
		return node;
	}
	return null;
}
/**
 * Hover moves the roving focus onto this menu's row under the pointer.
 * @param {PointerEvent} domEvent - pointerover.
 * @returns {void}
 */
export function handleHoverFocus(domEvent) {
	const row = this.rowFromEvent(domEvent);
	if (!row) {
		return;
	}
	this.aimHover(row, domEvent.clientX ?? 0, domEvent.clientY ?? 0);
}
/**
 * Focus entered the menu from outside.
 * @returns {void}
 */
export function handleFocusIn() {
	if (this.controlDisabled()) {
		return;
	}
	this.syncInlineTabStop();
	if (this.focusInside) {
		return;
	}
	this.focusInside = true;
	this.emitPhase('focus');
	if (this.isInline()) {
		this.enterInlineList();
	}
}
/**
 * Tab landed on the panel. Move into the selected row, or the first.
 * A click that already focused a row stays there.
 * @returns {void}
 */
export function enterInlineList() {
	const surface = this.refs.surface;
	if (!surface) {
		return;
	}
	if (this.shadowRoot?.activeElement !== surface) {
		return;
	}
	this.focusSelected(false);
}
/**
 * Focus left the menu. A move into the panel or onto a row stays inside.
 * An editable draft commits when focus leaves the component, and an open
 * panel closes. The input blur commits the same draft; a clean field is
 * not committed again.
 * @param {FocusEvent} domEvent - focusout.
 * @returns {void}
 */
export function handleFocusOut(domEvent) {
	if (this.ownsFocusTarget(domEvent.relatedTarget)) {
		return;
	}
	if (this.entryHold !== true && this.isEditable()) {
		this.commitEntry();
		if (this.isOpen()) {
			this.hide();
		}
	}
	if (!this.focusInside) {
		return;
	}
	this.focusInside = false;
	this.syncInlineTabStop();
	this.emitPhase('blur');
}
/**
 * The node is the menu, its shadow, or a row inside a nested shadow.
 * @param {Node|null} node - The node that focus moved to or from.
 * @returns {boolean} True when focus is still in this menu.
 */
export function ownsFocusTarget(node) {
	if (!node) {
		return false;
	}
	if (node === this) {
		return true;
	}
	if (this.shadowRoot?.contains(node)) {
		return true;
	}
	if (this.contains(node)) {
		return true;
	}
	const host = node.getRootNode()?.host;
	if (!host) {
		return false;
	}
	if (host === this || this.shadowRoot?.contains(host)) {
		return true;
	}
	const outer = host.getRootNode();
	if (outer?.host === this) {
		return true;
	}
	if (outer?.host && this.shadowRoot?.contains(outer.host)) {
		return true;
	}
	return false;
}
/*
 * The menu button pattern: a close with focus in the panel puts focus
 * back on the trigger first. Left to the popover, focus falls to the body,
 * and an editor around the menu that saves on blur (ui-inplace) reads
 * that as leaving. A triggerless menu uses the same restore on every
 * closed toggle. ui-context-menu points the target at the node it saved.
 */
/**
 * Focus is on the panel or a row inside it.
 * @returns {boolean} True when a close should move focus back.
 */
export function focusInSurface() {
	const surface = this.refs.surface;
	if (!surface) {
		return false;
	}
	const active = this.shadowRoot?.activeElement;
	if (!active) {
		return false;
	}
	if (active === surface) {
		return true;
	}
	return surface.contains(active);
}
/**
 * The trigger, or the showFrom anchor when the button is not drawn.
 * @returns {Element|null} Where focus returns on close.
 */
export function focusReturnTarget() {
	if (!this.showsTrigger() && this.flyoutAnchor) {
		return this.flyoutAnchor;
	}
	return this.faceElement();
}
/**
 * Put focus back before the popover closes, so it does not fall to the body.
 * @returns {void}
 */
export function restoreTriggerFocus() {
	if (!this.focusInSurface()) {
		return;
	}
	focusIfConnected(this.focusReturnTarget(), FOCUS_IN_PLACE);
}
