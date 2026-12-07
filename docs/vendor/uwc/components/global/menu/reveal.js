/*
	menu/reveal.js — the selection path and a pick that relays through a nested menu.
	Methods use the menu as this and fold onto UIMenu.
	Author: TM-UWC-i0
	Date: 2026-10-04
*/
import { isArray } from 'uwc';
import { isFunction, plainEqual } from 'uwc/core/utilities.js';
import {
	copyValues, itemLabel, leafPathByValue, levelHasGroups,
} from './items.js';
/**
 * Single selection whose items include a group. The panel is a tree.
 * Multiple and a flat select stay a listbox.
 * @returns {boolean} True when the rows are treeitems.
 */
export function selectionHasGroups() {
	if (!this.isSelection() || this.isMultiple()) {
		return false;
	}
	return levelHasGroups(this.state.items);
}
/**
 * Single nested face. path joins the labels. comma and leaf show the leaf.
 * @returns {boolean} True when the trigger shows the whole path.
 */
export function showsPathLabels() {
	if (this.isMultiple()) {
		return false;
	}
	return this.state.display === 'path';
}
/**
 * Labels along the live path, joined for the trigger.
 * @returns {string} The path, or '' when it does not resolve.
 */
export function pathLabelText() {
	const path = this.selectedPath();
	if (!path.length) {
		return '';
	}
	const labels = [];
	let level = this.state.items;
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		if (!isArray(level)) {
			break;
		}
		let found = null;
		const levelCount = level.length;
		for (let cursor = 0; cursor < levelCount; cursor += 1) {
			const item = level[cursor];
			if (item && item.value === path[index]) {
				found = item;
				break;
			}
		}
		if (!found) {
			break;
		}
		labels.push(itemLabel(found));
		level = found.items;
	}
	if (!labels.length) {
		return '';
	}
	return labels.join(' / ');
}
/**
 * A click or key engages an inline menu. A popover engages when it opens.
 * @returns {void}
 */
export function noteInlineEngagement() {
	const root = this.rootMenu();
	if (!root.isInline()) {
		return;
	}
	root.hoverEngaged = true;
	root.armLeaveWatch();
	root.armSurfaceScroll();
}
/**
 * The live path. A non-array is empty.
 * @returns {Array} Ancestor values, root first.
 */
export function selectedPath() {
	const path = this.state.livePath;
	if (!isArray(path)) {
		return [];
	}
	return path;
}
/**
 * Copy the inbound path into the live path. A non-empty path fills
 * an empty value with its leaf. A value the author already set stays.
 * @returns {void}
 */
export function seedLivePath() {
	/*
	 * A reconnect must not copy the seed over a live path.
	 * adoptInboundPath owns a later parent write.
	 */
	if (this.pathSeeded === true) {
		return;
	}
	this.pathSeeded = true;
	const next = copyValues(this.state.path);
	if (!plainEqual(this.state.livePath, next)) {
		this.state.livePath = next;
	}
	if (!next.length) {
		return;
	}
	if (this.state.value !== '' && this.state.value != null) {
		return;
	}
	this.state.value = next[next.length - 1] ?? '';
}
/**
 * A parent wrote path. The same seed is ignored by the proxy.
 * A different array replaces the live path and does not emit.
 * The leaf becomes the value.
 * @returns {void}
 */
export function adoptInboundPath() {
	const next = copyValues(this.state.path);
	if (plainEqual(this.selectedPath(), next)) {
		return;
	}
	this.state.livePath = next;
	const leaf = next.length ? next[next.length - 1] ?? '' : '';
	if (this.state.value !== leaf) {
		this.state.value = leaf;
	}
}
/**
 * A nested single value that arrives without its path (a page seed, a
 * plain form restore, a reset) takes the path of the first leaf that holds
 * it, the leaf the rows already mark, so a path face shows the whole path.
 * A pick and a path seed write the path first, so this stands down for them.
 * A cleared value clears the path.
 * @returns {void}
 */
export function alignPathToValue() {
	if (!this.selectionHasGroups()) {
		return;
	}
	const value = this.state.value;
	const path = this.selectedPath();
	if (path.length && path[path.length - 1] === value) {
		return;
	}
	if (value === '' || value === null || value === undefined) {
		this.writeLivePath([]);
		return;
	}
	this.writeLivePath(leafPathByValue(this.state.items, value));
}
/**
 * Replace the live path. The seed is left alone.
 * @param {Array} next - The new path.
 * @returns {boolean} True when the path changed.
 */
export function writeLivePath(next) {
	const copy = copyValues(next);
	if (plainEqual(this.selectedPath(), copy)) {
		return false;
	}
	this.state.livePath = copy;
	return true;
}
export function hideToTrigger() {
	this.closeSubmenus();
	if (this.isInline()) {
		return;
	}
	const surface = this.refs.surface;
	if (!surface) {
		return;
	}
	this.restoreTriggerFocus();
	this.hideSurfacePopover(surface);
}
/**
 * Close one submenu and focus the row that opened it.
 * @returns {void}
 */
export function closeToParent() {
	const row = this.hostRow;
	if (this.isInline() && isFunction(row?.closeSubmenu)) {
		row.closeSubmenu();
		row.focus();
		return;
	}
	this.hideToTrigger();
	row?.focus();
}
/**
 * True when the live path has a group to open.
 * @returns {boolean} True when the live path has a group to open.
 */
export function willRevealSelection() {
	if (!this.selectionHasGroups()) {
		return false;
	}
	return this.selectedPath().length >= 2;
}
/**
 * Open the groups on the live path so the picked leaf is showing.
 * @returns {void}
 */
export function revealSelectionPath() {
	if (!this.willRevealSelection()) {
		return;
	}
	const path = this.selectedPath();
	this.pathToken = (this.pathToken || 0) + 1;
	this.stepSelectionPath(path, 0, this.pathToken);
}
/**
 * The keyboard open lands on the leaf. A pointer open does not.
 * @returns {void}
 */
export function focusRevealedLeaf() {
	const intent = this.rootMenu().revealIntent;
	if (intent !== 'selected' && intent !== 'last') {
		return;
	}
	this.focusSelected(intent === 'last');
}
/**
 * Open the group at this depth, then the next once that menu exists.
 * @param {Array} path - Live value path, leaf last.
 * @param {number} depth - Group index in that path.
 * @param {number} token - Cancelled when the panel closes.
 * @returns {void}
 */
export function stepSelectionPath(path, depth, token) {
	const root = this.rootMenu();
	if (root.pathToken !== token) {
		return;
	}
	if (!isArray(path) || depth >= path.length - 1) {
		this.focusRevealedLeaf();
		return;
	}
	const index = this.indexForValue(path[depth]);
	if (index < 0) {
		return;
	}
	const row = this.rowAt(index);
	if (!row) {
		return;
	}
	const intent = root.revealIntent;
	if (intent === 'selected' || intent === 'last') {
		this.activeIndex = index;
	}
	row.pathStep = {
		path,
		depth: depth + 1,
		token,
	};
	this.openSubmenuAt(index, false);
	const nested = row.refs?.submenu;
	if (nested?.isConnected && isFunction(nested.stepSelectionPath)) {
		row.pathStep = null;
		nested.stepSelectionPath(path, depth + 1, token);
	}
}
// ONE container listener for the row components' `menu-item:select` event (HARD RULE
// — no per-item listeners, no closest()). Resolves the index from state.items by value.
export function handleSelect(domEvent) {
	domEvent.stopPropagation();
	const data = domEvent.detail?.data ?? {};
	if (isArray(data.path)) {
		this.finishRelayedPick(data, domEvent.detail?.source);
		return;
	}
	const value = data.value;
	const items = this.state.items;
	let index = -1;
	if (isArray(items)) {
		const count = items.length;
		for (let cursor = 0; cursor < count; cursor += 1) {
			if (items[cursor] && items[cursor].value === value) {
				index = cursor;
				break;
			}
		}
	}
	this.pickEvent = domEvent;
	this.selectIndex(index);
}
/**
 * A row's own button was pressed. The root menu emits <feature>:action
 * with the button's id and the row, and the menus close as a pick closes
 * them. The row stays unpicked.
 * @param {CustomEvent} domEvent - menu-item:action from a row.
 * @returns {void}
 */
export function handleRowAction(domEvent) {
	domEvent.stopPropagation();
	const index = domEvent.detail?.source?.state?.rowIndex;
	const item = Number.isInteger(index) ? this.state.items[index] : null;
	if (!item || item.disabled) {
		return;
	}
	const root = this.rootMenu();
	root.emit(root.actionEventName(), {
		id: domEvent.detail?.data?.id,
		value: item.value,
		item,
		index,
	});
	root.hideToTrigger();
}
/**
 * A nested leaf arrived as menu-item:select. This menu prepends the
 * relaying row, then a nested owner forwards it. The root emits one
 * feature:select and closes the chain.
 * @param {object} data - Relay payload.
 * @param {UIMenuItem|null} row - The row that relayed the pick.
 * @returns {void}
 */
export function finishRelayedPick(data, row) {
	const rowIndex = row?.state?.rowIndex;
	const items = this.state.items;
	const known = Number.isInteger(rowIndex) && rowIndex >= 0 && isArray(items);
	const rowItem = known ? items[rowIndex] ?? null : null;
	const tail = isArray(data.path) ? data.path : [];
	const path = known ? [
		{
			item: rowItem,
			index: rowIndex,
		}, ...tail,
	] : tail;
	const relay = {
		value: data.value,
		href: data.href,
		item: data.item,
		index: data.index,
		path,
		choice: data.choice === true,
		level: data.level ?? null,
		immediate: data.immediate === true,
	};
	if (this.hostRow) {
		this.hostRow.relaySubmenuPick(relay);
		return;
	}
	const leaf = path.length ? path[path.length - 1] : null;
	const item = data.item || leaf?.item;
	const index = data.index ?? leaf?.index;
	if (this.isSelection() && !this.isMultiple()) {
		this.commitNestedValue(data, path);
	}
	this.emit(this.selectEventName(), this.rootSelectPayload({
		value: data.value,
		item,
		index,
		href: data.href,
		path,
	}));
	this.closeRelayedPick(data);
}
/**
 * Wait on the picked level's checks, close every submenu, then the root
 * when it closes on select.
 * @param {object} data - Relay payload. choice and level describe the leaf menu.
 * @returns {Promise<void>} Resolves when the chain has closed.
 */
/**
 * A nested leaf commits the root value and the live path. The seed
 * path stays. The change carries the value path, not the relay steps.
 * @param {object} data - Relay payload.
 * @param {Array} relayPath - Ancestor steps, root first, leaf last.
 * @returns {void}
 */
export function commitNestedValue(data, relayPath) {
	const values = [];
	const count = isArray(relayPath) ? relayPath.length : 0;
	for (let index = 0; index < count; index += 1) {
		const stepItem = relayPath[index]?.item;
		if (!stepItem) {
			continue;
		}
		values.push(stepItem.value ?? '');
	}
	const item = data.item || null;
	const next = data.value ?? '';
	const pathChanged = this.writeLivePath(values);
	if (next !== this.state.value) {
		this.state.value = next;
		this.emitSelectionChange(this.selectionChangePayload(next, item));
		return;
	}
	if (this.state.deselectable === true) {
		this.writeLivePath([]);
		this.state.value = '';
		this.emitSelectionChange(this.selectionChangePayload('', item));
		return;
	}
	if (pathChanged) {
		this.emitSelectionChange(this.selectionChangePayload(next, item));
	}
}
export async function closeRelayedPick(data) {
	if (!this.pickCloses(data.item, data.path, data.level)) {
		return;
	}
	if (data.immediate === true) {
		this.closeSubmenus();
		if (!this.isInline()) {
			this.hideToTrigger();
		}
		return;
	}
	if (data.choice === true && isFunction(data.level?.checksSettled)) {
		await this.nextFrame();
		await data.level.checksSettled();
	}
	this.closeSubmenus();
	if (this.isInline()) {
		return;
	}
	this.hideToTrigger();
}
/**
 * The row that hosts this menu, found once the element is connected.
 * A field written before upgrade is cleared by the class initializer.
 * @returns {void}
 */
export function adoptHostRow() {
	if (!this.menuRoot) {
		const rowHost = this.getRootNode()?.host;
		if (isFunction(rowHost?.relaySubmenuPick)) {
			this.menuRoot = this.rootAbove(rowHost);
		} else {
			this.menuRoot = this;
		}
	}
	if (this.hostRow) {
		return;
	}
	const host = this.getRootNode()?.host;
	if (!isFunction(host?.relaySubmenuPick)) {
		return;
	}
	this.hostRow = host;
	if (!this.flyoutAnchor) {
		this.flyoutAnchor = host;
	}
	this.syncSurfaceName();
	const submenuFocus = host.pendingSubmenuFocus;
	if (this.isInline() || host.state?.submenu?.inline === true) {
		this.takeInlineFocus();
		return;
	}
	if (submenuFocus !== 'first' && submenuFocus !== 'keep') {
		return;
	}
	host.pendingSubmenuFocus = '';
	if (submenuFocus === 'first') {
		this.pendingFocus = 'first';
		this.keepFocus = false;
	} else {
		this.pendingFocus = '';
		this.keepFocus = true;
	}
	if (!this.isOpen()) {
		this.pendingShow = true;
	}
}
/**
 * A keyboard expand left a focus token. Take it once this menu's rows
 * exist. Connect is too early: the rows render after adoptHostRow.
 * @returns {void}
 */
export function takeInlineFocus() {
	const host = this.hostRow;
	if (!host || host.pendingSubmenuFocus !== 'first') {
		return;
	}
	if (this.isInline() !== true && host.state?.submenu?.inline !== true) {
		return;
	}
	if (host.state?.expanded !== true) {
		return;
	}
	const indexes = this.enabledIndexes();
	if (!indexes.length || !this.rowAt(indexes[0])) {
		return;
	}
	host.pendingSubmenuFocus = '';
	this.focusFirst();
}
