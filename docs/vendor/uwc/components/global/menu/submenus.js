/*
	menu/submenus.js — submenu presentation, hover intent, and open or close.
	Methods use the menu as this and fold onto UIMenu.
	Author: TM-UWC-i0
	Date: 2026-10-04
*/
import { isArray } from 'uwc';
import { widthBelow } from 'uwc/core/environment/breakpoints.js';
import { isFunction, isNode } from 'uwc/core/utilities.js';
import { aimsAtSubmenu, withinPaddedRect } from './geometry.js';
import { itemHasChildren } from './items.js';
const SUBMENU_POLICY_KEYS = [
	'checkMode',
	'checkIcon',
	'activeCheckIcon',
	'activeCheckFilled',
	'checkPosition',
	'size',
	'closeOnSelect',
	'focusOnHover',
	'submenuDelay',
	'submenuMode',
	'submenuBreakpoint',
];
function submenuPolicySame(left, right) {
	if (!left || !right) {
		return false;
	}
	const count = SUBMENU_POLICY_KEYS.length;
	for (let index = 0; index < count; index += 1) {
		const key = SUBMENU_POLICY_KEYS[index];
		if (left[key] !== right[key]) {
			return false;
		}
	}
	return left.inline === right.inline;
}
function submenuPolicyFrom(state) {
	const next = {};
	const count = SUBMENU_POLICY_KEYS.length;
	for (let index = 0; index < count; index += 1) {
		const key = SUBMENU_POLICY_KEYS[index];
		next[key] = state[key];
	}
	return next;
}
/**
 * Resolved accordion flag changed, or the inherited mode did.
 * The first pass only stamps rows. A later pass closes open submenus
 * so a flyout is not left mounted as an accordion, or the reverse.
 * @returns {void}
 */
export function syncSubmenuPresentation() {
	if (this.submenuModeLive !== true) {
		return;
	}
	const inline = this.submenuUsesInline();
	const mode = this.state.submenuMode || 'auto';
	const limit = this.state.submenuBreakpoint || 'md';
	const stamp = `${mode}\u0000${limit}\u0000${inline ? 1 : 0}`;
	if (this.submenuPresentKey === stamp) {
		return;
	}
	const refresh = this.submenuPresentKey !== '';
	this.submenuPresentKey = stamp;
	this.submenuPolicyCache = null;
	if (refresh) {
		this.closeSubmenus();
	}
	this.syncCheckPolicy();
}
/**
 * Width bucket the auto mode reads. A nested menu uses the root's
 * attribute, which reflectViewport already wrote.
 * @returns {string|null} The bucket, or null when it is not written yet.
 */
export function submenuBucket() {
	const root = this.rootMenu();
	const bucket = root.getAttribute?.('data-viewport-width');
	if (bucket) {
		return bucket;
	}
	return this.getAttribute('data-viewport-width');
}
/**
 * Nested menus render in flow. auto is inline below submenuBreakpoint
 * and flyout from that bucket up. widthBelow is the shared comparison.
 * @returns {boolean} True when a submenu is an accordion panel.
 */
export function submenuUsesInline() {
	const mode = this.state.submenuMode || 'auto';
	if (mode === 'inline') {
		return true;
	}
	if (mode === 'flyout') {
		return false;
	}
	const limit = this.state.submenuBreakpoint || 'md';
	return widthBelow(this.submenuBucket(), limit);
}
/**
 * The panel is part of the page, not a popover.
 * @returns {boolean} True when inline is set.
 */
export function isInline() {
	return this.state.inline === true;
}
/**
 * The menu that owns this row. A layout pane between them is skipped.
 * @param {UIMenuItem} row - A menu row.
 * @returns {UIMenu|null} That menu, or null.
 */
export function menuAbove(row) {
	let node = row?.parentComponent;
	while (node) {
		if (isFunction(node.rootMenu)) {
			return node;
		}
		node = node.parentComponent;
	}
	return null;
}
/**
 * Check policy and the row knobs a nested menu inherits.
 * Feature is not copied: a submenu must not emit the root's events.
 * inline is the resolved accordion flag, not this menu's own panel.
 * @returns {object} Policy for the nested menu.
 */
export function submenuPolicy() {
	const next = submenuPolicyFrom(this.state);
	next.inline = this.submenuUsesInline();
	const cached = this.submenuPolicyCache;
	if (submenuPolicySame(cached, next)) {
		return cached;
	}
	this.submenuPolicyCache = next;
	return next;
}
/*
 * One pointer subscription on the root. Nested menus do not arm their
 * own. closeOnLeave false still arms it: hover intent needs the pointer
 * even when leaving must not close (context-menu). A pinned panel
 * (menuLatched) is the same case. Open nested surfaces count as inside,
 * and the padded rect still bridges the gap.
 */
export function armLeaveWatch() {
	if (this.hostRow || this.leaveEntry) {
		return;
	}
	this.pointerArmed = false;
	this.leaveEntry = this.addEvent('pointermove', this.handlePointerWatch, globalThis.document, {
		passive: true,
	});
}
export function disarmLeaveWatch() {
	this.leaveEntry?.unsubscribe();
	this.leaveEntry = null;
	this.pointerArmed = false;
}
export function handlePointerWatch(domEvent) {
	if (this.hostRow) {
		return;
	}
	const surface = this.refs.surface;
	if (!surface) {
		return;
	}
	if (!this.isInline() && surface.matches(':popover-open') !== true) {
		return;
	}
	const pointerX = domEvent.clientX ?? 0;
	const pointerY = domEvent.clientY ?? 0;
	if (this.pointerInside(domEvent, pointerX, pointerY)) {
		this.pointerArmed = true;
		this.aimFromPointer(domEvent, pointerX, pointerY);
		return;
	}
	if (this.pointerArmed !== true) {
		return;
	}
	if (this.isInline()) {
		this.releaseInline();
		return;
	}
	// A pinned panel stays, as closeOnLeave false does. The pointer above is still tracked for hover intent.
	if (this.state.closeOnLeave === false || this.menuLatched === true) {
		return;
	}
	this.closeSubmenus();
	surface.hidePopover();
}
/**
 * An inline root lets go of hover. The next click or key engages it again.
 * @returns {void}
 */
export function releaseInline() {
	this.hoverEngaged = false;
	this.cancelSubmenuHover();
	this.disarmLeaveWatch();
}
/*
 * A flyout is a manual popover. A popover root's light dismiss closes it.
 * An inline root has none, so a press outside the tree closes it here.
 */
export function armOutsidePress() {
	if (!this.isInline() || this.outsideEntry) {
		return;
	}
	this.outsideEntry = this.addEvent('pointerdown', this.handleOutsidePress, globalThis.document, {
		capture: true,
	});
}
export function disarmOutsidePress() {
	this.outsideEntry?.unsubscribe();
	this.outsideEntry = null;
}
/**
 * Any button outside this menu and its open submenus, a right press
 * included, closes the submenus and lets go of hover.
 * @param {PointerEvent} domEvent - pointerdown.
 * @returns {void}
 */
export function handleOutsidePress(domEvent) {
	if (this.pathHitsMenu(domEvent.composedPath())) {
		return;
	}
	this.disarmOutsidePress();
	this.closeSubmenus();
	this.releaseInline();
}
/**
 * The pointer is over this menu, an open nested surface, or the gap
 * the padded rect bridges.
 * @param {PointerEvent} domEvent - pointermove.
 * @param {number} pointerX - Client x.
 * @param {number} pointerY - Client y.
 * @returns {boolean} True when the pointer should keep the menu up.
 */
export function pointerInside(domEvent, pointerX, pointerY) {
	const path = domEvent.composedPath();
	if (this.pathHitsMenu(path)) {
		return true;
	}
	const pad = (Number(this.state.offset) || 6) + 6;
	const region = this.keepOpenRect();
	if (region && withinPaddedRect(region, pointerX, pointerY, pad)) {
		return true;
	}
	const rects = [];
	this.collectOpenRects(rects);
	const count = rects.length;
	for (let index = 0; index < count; index += 1) {
		if (withinPaddedRect(rects[index], pointerX, pointerY, pad)) {
			return true;
		}
	}
	return false;
}
/**
 * True when the event path touches this menu or a menu it roots.
 * @param {Array<EventTarget>} path - composedPath.
 * @returns {boolean} True when the path is inside the tree.
 */
export function pathHitsMenu(path) {
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		if (node === this || node === this.refs.surface) {
			return true;
		}
		if (isFunction(node?.rootMenu) && node.rootMenu() === this) {
			return true;
		}
		// The composed path ends at the window. Window is not a Node.
		if (!isNode(node)) {
			continue;
		}
		const host = node.getRootNode()?.host;
		if (host === this) {
			return true;
		}
		if (isFunction(host?.rootMenu) && host.rootMenu() === this) {
			return true;
		}
	}
	return false;
}
/**
 * Boxes of this panel and every open submenu under it.
 * @param {Array<object>} rects - Collected boxes.
 * @returns {void}
 */
export function collectOpenRects(rects) {
	const surface = this.refs.surface;
	if (surface && (this.isInline() || this.isOpen())) {
		rects.push(surface.getBoundingClientRect());
	}
	const rows = this.directRows();
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		const menu = rows[index].refs.submenu;
		if (menu?.isOpen()) {
			menu.collectOpenRects(rects);
		}
	}
}
/**
 * Move hover toward the row under the pointer, unless the pointer is
 * still aimed at the submenu that is already open.
 * @param {PointerEvent} domEvent - pointermove or pointerover.
 * @param {number} pointerX - Client x.
 * @param {number} pointerY - Client y.
 * @returns {void}
 */
export function aimFromPointer(domEvent, pointerX, pointerY) {
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const row = path[index];
		const rowIndex = row?.state?.rowIndex;
		if (!Number.isInteger(rowIndex) || rowIndex < 0) {
			continue;
		}
		const menu = row.getRootNode()?.host;
		if (!isFunction(menu?.aimHover)) {
			continue;
		}
		menu.aimHover(row, pointerX, pointerY);
		return;
	}
}
/**
 * One hover step for the menu that owns the row. The safe triangle
 * holds the open submenu, and the hover pill with it. Anything else moves
 * the row and the pill, and after submenuDelay opens that row or closes the
 * submenu it replaced. The pill also lights a row hover reaches again after
 * it left the rows, and with focusOnHover off it follows the pointer alone.
 * @param {UIMenuItem} row - Direct row under the pointer.
 * @param {number} pointerX - Client x.
 * @param {number} pointerY - Client y.
 * @returns {void}
 */
export function aimHover(row, pointerX, pointerY) {
	if (this.submenuUsesInline()) {
		this.hoverRow(row);
		return;
	}
	if (this.intentHolds(pointerX, pointerY)) {
		this.notePointer(pointerX, pointerY);
		return;
	}
	this.hoverRow(row);
	this.scheduleSubmenuHover(row.state.rowIndex);
	this.notePointer(pointerX, pointerY);
}
/**
 * Move the cursor and the pill onto the row under the pointer. With
 * focusOnHover on, the focus move lights the row itself. The open panel hears
 * every pointer move, so a row the pill already marks is not lit again: a
 * pointer moving over one row measures nothing.
 * @param {UIMenuItem} row - Direct row under the pointer.
 * @returns {void}
 */
export function hoverRow(row) {
	const rowIndex = row.state.rowIndex;
	if (this.state.focusOnHover !== false && rowIndex !== this.activeIndex) {
		this.focusItem(rowIndex, true);
	}
	if (!this.hoverGlide.marks(row.controlElement?.())) {
		this.lightRow(row);
	}
}
/**
 * The open submenu's box, when a direct row has one open.
 * @returns {object|null} The box, or null.
 */
export function openSubmenuBox() {
	const rows = this.directRows();
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		const menu = rows[index].refs.submenu;
		if (menu?.isOpen() && menu.refs.surface) {
			return menu.refs.surface.getBoundingClientRect();
		}
	}
	return null;
}
/**
 * True when the pointer is still moving toward the open submenu.
 * focusOnHover must not close that submenu on the way.
 * @param {number} pointerX - Client x.
 * @param {number} pointerY - Client y.
 * @returns {boolean} True when the open submenu stays.
 */
export function intentHolds(pointerX, pointerY) {
	if (this.lastPointerX === null || this.lastPointerY === null) {
		return false;
	}
	const box = this.openSubmenuBox();
	if (!box) {
		return false;
	}
	return aimsAtSubmenu(pointerX, pointerY, this.lastPointerX, this.lastPointerY, box);
}
/**
 * Remember the pointer that the next move is measured from.
 * @param {number} pointerX - Client x.
 * @param {number} pointerY - Client y.
 * @returns {void}
 */
export function notePointer(pointerX, pointerY) {
	this.lastPointerX = pointerX;
	this.lastPointerY = pointerY;
}
/**
 * Hover may open a submenu. A popover sets the flag when it opens.
 * An inline menu sets it on the first click or key. isOpen() is not
 * the flag: an inline menu is open for its whole life.
 * @returns {boolean} True when hover may open a submenu.
 */
export function hoverOpenAllowed() {
	return this.rootMenu().hoverEngaged === true;
}
/**
 * Wait before opening the submenu under the pointer.
 * @param {number} index - Source index.
 * @returns {void}
 */
export function scheduleSubmenuHover(index) {
	if (this.submenuUsesInline()) {
		return;
	}
	if (this.hoverOpenAllowed() !== true) {
		return;
	}
	const items = this.state.items;
	const item = isArray(items) ? items[index] : null;
	if (!item || item.disabled || item.separator === true || item.heading === true) {
		return;
	}
	if (itemHasChildren(item)) {
		const row = this.rowAt(index);
		if (isFunction(row?.refs.submenu?.isOpen) && row.refs.submenu.isOpen()) {
			return;
		}
	} else if (!this.openSubmenuBox()) {
		return;
	}
	if (this.hoverIndex === index && this.hoverTimer?.id) {
		return;
	}
	this.hoverIndex = index;
	const delay = this.hoverDelay();
	(this.hoverTimer ??= this.createTimeout(openHoveredSubmenu, delay)).run(openHoveredSubmenu, delay);
}
/**
 * Milliseconds before a hover opens. The state wins, including 0.
 * @returns {number} Delay.
 */
export function hoverDelay() {
	const delay = Number(this.state.submenuDelay);
	if (Number.isFinite(delay) && delay >= 0) {
		return delay;
	}
	return 150;
}
/**
 * Open the row the hover timer remembered. Pointer open keeps focus.
 * @param {UIMenu} menu - The menu that armed the timer.
 * @returns {void}
 */
function openHoveredSubmenu(menu) {
	if (menu.submenuUsesInline()) {
		return;
	}
	const index = menu.hoverIndex;
	if (menu.rowHasSubmenu(index)) {
		menu.openSubmenuAt(index, false);
		return;
	}
	menu.closeSubmenus();
}
/**
 * Drop a pending hover open.
 * @returns {void}
 */
export function cancelSubmenuHover() {
	this.hoverTimer?.clear();
	this.hoverIndex = -1;
}
/**
 * The menu that is not inside a row. A nested menu walks its host row.
 * @returns {UIMenu} The root menu.
 */
export function rootMenu() {
	if (this.menuRoot) {
		return this.menuRoot;
	}
	return this;
}
/**
 * The root menu above this row. The row's shadow host is a menu, unless
 * a pane that is not a menu holds the row. Then the pane's parent is the
 * menu. One hop: that menu already stored the ultimate root.
 * @param {UIMenuItem} rowHost - The row this menu is mounted under.
 * @returns {UIMenu} The root, or this menu when the row has none.
 */
export function rootAbove(rowHost) {
	const owner = rowHost.getRootNode()?.host;
	if (isFunction(owner?.rootMenu)) {
		return owner.rootMenu();
	}
	const paneOwner = owner?.parentComponent;
	if (isFunction(paneOwner?.rootMenu)) {
		return paneOwner.rootMenu();
	}
	return this;
}
/**
 * Rows of this menu, not rows of an open submenu: the rows menuRows() draws
 * on the items key, in source order. A submenu draws its rows in its own
 * list, and a native face draws none. A subclass whose render() draws
 * something else on that key, or its rows elsewhere, overrides this.
 * @returns {Array<UIMenuItem>} Direct rows.
 */
export function directRows() {
	return this.list('items')?.rows() || [];
}
/**
 * True when this menu owns the row.
 * A pane that is not a menu holds its rows in its own shadow. The menu
 * is that pane's parent. A host that is itself a menu owns the row, so
 * a nested menu is not claimed by the menu outside it.
 * @param {UIMenuItem} row - A menu row.
 * @returns {boolean} Whether the row belongs to this menu.
 */
export function ownsRow(row) {
	const host = row?.getRootNode()?.host;
	if (host === this) {
		return true;
	}
	if (isFunction(host?.rootMenu)) {
		return false;
	}
	return host?.parentComponent === this;
}
/**
 * The direct row at a source index.
 * @param {number} index - Source index.
 * @returns {UIMenuItem|null} The row, or null.
 */
export function rowAt(index) {
	return this.findComponent('ui-menu-item', (candidate) => {
		return this.rowIsAt(candidate, index);
	});
}
/**
 * True when the row is this menu's row at index.
 * @param {UIMenuItem} candidate - A menu row.
 * @param {number} index - Source index.
 * @returns {boolean} Whether it is that row.
 */
export function rowIsAt(candidate, index) {
	if (!this.ownsRow(candidate)) {
		return false;
	}
	return candidate.state.rowIndex === index;
}
/**
 * The row's item has a non-empty items array.
 * @param {number} index - Source index.
 * @returns {boolean} True when the row opens a submenu.
 */
export function rowHasSubmenu(index) {
	const items = this.state.items;
	if (!isArray(items)) {
		return false;
	}
	return itemHasChildren(items[index]);
}
/**
 * Open the submenu on a row. Keyboard open focuses its first row.
 * @param {number} index - Source index.
 * @param {boolean} fromKeyboard - True when a key opened it.
 * @returns {void}
 */
export function openSubmenuAt(index, fromKeyboard) {
	const row = this.rowAt(index);
	if (!row) {
		return;
	}
	this.closeSubmenusExcept(row);
	row.openSubmenu(fromKeyboard === true);
}
/**
 * A group opened. The root emits group-change with the value path.
 * A command menu does not.
 * @param {UIMenuItem} row - The group row.
 * @returns {void}
 */
export function noteGroupOpened(row) {
	const root = this.rootMenu();
	if (!root.selectionHasGroups()) {
		return;
	}
	const index = row?.state?.rowIndex;
	const items = this.state.items;
	if (!Number.isInteger(index) || !isArray(items)) {
		return;
	}
	const item = items[index];
	if (!itemHasChildren(item)) {
		return;
	}
	const path = this.ancestorValues();
	path.push(item.value ?? '');
	root.emitGroupChange(item, path);
}
/**
 * `<feature>:group-change` when a group opens.
 * @param {object} item - The group row.
 * @param {Array} path - Value path through that group.
 * @returns {void}
 */
export function emitGroupChange(item, path) {
	this.emit(`${this.featureName()}:group-change`, {
		item,
		path: isArray(path) ? path.slice() : [],
	});
}
/**
 * Close every direct submenu except one row.
 * @param {UIMenuItem|null} keep - The row whose submenu stays.
 * @returns {void}
 */
export function closeSubmenusExcept(keep) {
	const rows = this.directRows();
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		if (rows[index] !== keep) {
			rows[index].closeSubmenu();
		}
	}
}
/**
 * Close every open submenu of this menu.
 * @returns {void}
 */
export function closeSubmenus() {
	this.closeSubmenusExcept(null);
}
/**
 * The open submenu of a direct row, if one is showing.
 * @returns {UIMenu|null} The nested menu, or null.
 */
export function openDirectSubmenu() {
	const rows = this.directRows();
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		const menu = rows[index].refs?.submenu;
		if (this.submenuIsOpen(menu)) {
			return menu;
		}
	}
	return null;
}
/**
 * True when a nested popover menu is showing.
 * @param {UIMenu|null} menu - A nested menu.
 * @returns {boolean} Whether it is an open popover.
 */
export function submenuIsOpen(menu) {
	if (!isFunction(menu?.isInline)) {
		return false;
	}
	if (menu.isInline()) {
		return menu.hostRow?.state?.expanded === true;
	}
	if (!isFunction(menu.isOpen)) {
		return false;
	}
	return menu.isOpen() === true;
}
/**
 * The deepest open submenu under this menu.
 * @returns {UIMenu|null} That menu, or null when none is open.
 */
export function innermostOpenMenu() {
	const showing = this.openDirectSubmenu();
	if (!showing) {
		return null;
	}
	const deeper = showing.innermostOpenMenu();
	if (deeper) {
		return deeper;
	}
	return showing;
}
/**
 * Close the deepest open submenu and focus the row that opened it.
 * @returns {void}
 */
export function closeInnermostSubmenu() {
	const menu = this.innermostOpenMenu();
	if (!isFunction(menu?.closeToParent)) {
		return;
	}
	menu.closeToParent();
}
