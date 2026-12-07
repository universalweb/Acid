/**
 * <i0-component name="menubar" tag="ui-menubar" version="1.3.1">
 *
 * NAME: menubar
 * TAG: ui-menubar
 * VERSION: 1.3.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-menubar — a horizontal application menu bar (File / Edit / View
 * …). Extends ui-menu to reuse its item layer. N triggers feed one
 * shared auto-popover; PaneTrack slides the live panes. ui-menubar-pane
 * stays a sibling file.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-menubar .state.menus=${[
 *     { label: 'File', items: [{ label: 'New', value: 'new', keyboard: '⌘N' }, { separator: true }, { label: 'Quit', value: 'quit', danger: true }] },
 *     { label: 'Edit', items: [{ label: 'Undo', value: 'undo', keyboard: '⌘Z' }, { label: 'Redo', value: 'redo' }] },
 *   ]} @menu:select=${this.run}></ui-menubar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIMenubar } from './index.js';
 *   const host = new UIMenubar();
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * menu:select { value:string, item:object, index:number, href:string, path:array, menu:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { componentPartial, pointerHovers } from 'uwc';
import { faceDisplay } from 'uwc/button/index.js';
import {
	layoutViewport,
	resetViewportSize,
	stampPaneStates,
} from 'uwc/core/dom/paneTrack.js';
import { rafCoalesce, rafCoalesceCancel } from 'uwc/core/dom/rafCoalesce.js';
import { SurfaceController } from 'uwc/core/dom/surfaceController.js';
import { UIMenu } from 'uwc/menu/index.js';
import { UIMenubarPane } from './menubar-pane.js';
/*
 * Shared by every closed menubar. Inherited readers only walk it; a write
 * while closed would alias every instance, so nothing in the item layer
 * mutates the array itself.
 */
const CLOSED_MENU_ITEMS = [];
/*
 * Heading rows are minted once per column object. A later flatten of the
 * same column must reuse the object so the row list does not see a new key.
 */
const COLUMN_HEADINGS = new WeakMap();
export class UIMenubar extends UIMenu {
	static url = import.meta.url;
	static styles = {
		menu: null,
		menuSurface: '../menu/menu-surface.css',
		slidePane: '../../core/dom/slide-pane.css',
		menubar: './index.css',
	};
	static state = {
		menus: [],
		/*
		 * Read-only alias of the open menu's rows. A stored second array
		 * would notify `items.*` while the pane's rows live under
		 * `menus.<i>.items`, so the lead would never hear the write.
		 * Assigning `state.items` is ignored (getter, no setter).
		 */
		get items() {
			const openMenu = this.openMenu;
			if (openMenu < 0) {
				return CLOSED_MENU_ITEMS;
			}
			const menus = this.state.menus;
			if (!Array.isArray(menus)) {
				return CLOSED_MENU_ITEMS;
			}
			return menus[openMenu]?.items ?? CLOSED_MENU_ITEMS;
		},
		align: 'start',
		offset: 4,
	};
	// Which top-level menu's panel is open (-1 = none). NOT reactive.
	openMenu = -1;
	focusedTrigger = 0;
	keyboardOpen = false;
	escFocusReturn = -1;
	onConnect() {
		super.onConnect?.();
		this.observe('menus', this.stampMenuIndexes);
		this.stampMenuIndexes();
		this.ensureSurfaceCtl();
	}
	ensureSurfaceCtl() {
		this.surfaceCtl ??= new SurfaceController(this, {
			surfaceRef: 'surface',
			closeMethod: 'closeFromScroll',
		});
		return this.surfaceCtl;
	}
	onDisconnect() {
		this.surfaceCtl?.detach();
		rafCoalesceCancel(this);
		super.onDisconnect?.();
	}
	closeFromScroll() {
		if (this.state.closeOnScroll === false) {
			return;
		}
		if (this.openMenu < 0) {
			return;
		}
		this.refs.surface?.hidePopover();
	}
	/* Stamp menuIndex + panelIndex so triggers and panes share one index. */
	stampMenuIndexes() {
		const menus = this.state.menus;
		if (!Array.isArray(menus)) {
			return;
		}
		const rawMenus = this.STATE.menus;
		const count = menus.length;
		for (let index = 0; index < count; index += 1) {
			const menu = menus[index];
			if (menu.menuIndex !== index) {
				menu.menuIndex = index;
			}
			if (menu.panelIndex !== index) {
				menu.panelIndex = index;
			}
			/*
			 * The proxy row and the source row are different objects, so a
			 * match through the proxy would miss and rebuild on every deep write.
			 */
			applyColumnItems(menu, rawMenus[index]);
		}
		this.syncPanelFlags();
	}
	syncPanelFlags() {
		stampPaneStates(this.findComponents('ui-menubar-pane') || [], this.openMenu);
	}
	/**
	 * After the leave: the panes go dark and the viewport drops its size, so the next open measures from the seed.
	 * @returns {void}
	 */
	resetAfterClose() {
		this.syncPanelFlags();
		resetViewportSize(this.refs.viewport);
	}
	/**
	 * Reapplies check fields on every pane. This bar has no items list of its own.
	 * @returns {void}
	 */
	syncCheckPolicy() {
		const panes = this.findComponents('ui-menubar-pane') || [];
		const paneCount = panes.length;
		for (let index = 0; index < paneCount; index += 1) {
			panes[index].list('items')?.reapplyRowState();
		}
	}
	/**
	 * The rows of every pane, pane by pane. This bar has no items list of its
	 * own: each menu's rows are its pane's items list.
	 * @returns {Array<UIMenuItem>} The direct rows.
	 */
	directRows() {
		const panes = this.findComponents('ui-menubar-pane') || [];
		const rows = [];
		const paneCount = panes.length;
		for (let index = 0; index < paneCount; index += 1) {
			const paneRows = panes[index].list('items')?.rows() || [];
			const rowCount = paneRows.length;
			for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
				rows.push(paneRows[rowIndex]);
			}
		}
		return rows;
	}
	layoutPanels() {
		const panelViewport = this.refs.viewport;
		const panes = this.findComponents('ui-menubar-pane') || [];
		const activePanel = this.openMenu;
		if (!panelViewport || !panes.length || activePanel < 0) {
			return;
		}
		let activePane = null;
		const paneCount = panes.length;
		for (let index = 0; index < paneCount; index += 1) {
			const pane = panes[index];
			if (Number(pane.state.panelIndex) === activePanel) {
				activePane = pane;
				break;
			}
		}
		layoutViewport(panelViewport, activePane, {
			minWidthEm: 11,
		});
	}
	scheduleLayout() {
		rafCoalesce(this, this.runPaneLayout);
	}
	runPaneLayout() {
		if (this.isDisconnected) {
			return;
		}
		this.layoutPanels();
		this.position();
	}
	triggerButton(index) {
		if (index < 0) {
			return null;
		}
		// Light html trigger rows — no child CE registry. Same accepted pattern
		// as the previous menubar (captured #bar ref, not a tree walk).
		return this.refs.bar?.querySelector(`button[data-menu="${index}"]`);
	}
	setTriggerExpanded(index, expanded) {
		this.triggerButton(index)?.setAttribute('aria-expanded', expanded ? 'true' : 'false');
	}
	setFocusedTrigger(index) {
		const previous = this.triggerButton(this.focusedTrigger);
		if (previous) {
			previous.tabIndex = -1;
		}
		this.focusedTrigger = index;
		const next = this.triggerButton(index);
		if (next) {
			next.tabIndex = 0;
			next.focus();
		}
	}
	async openMenuAt(index, viaKeyboard) {
		const surface = this.refs.surface;
		const menus = this.state.menus;
		if (!surface || !menus[index]) {
			return;
		}
		this.flushCloseReset();
		this.closeSubmenus();
		this.setTriggerExpanded(this.openMenu, false);
		this.openMenu = index;
		this.keyboardOpen = Boolean(viaKeyboard);
		this.setTriggerExpanded(index, true);
		/*
		 * `items` is a getter over the open menu, so the observe('items')
		 * subscription on UIMenu never sees a menus.* write. Reapply check
		 * fields onto the panes now that openMenu points at this menu.
		 */
		this.syncCheckPolicy();
		this.syncPanelFlags();
		if (surface.matches(':popover-open')) {
			this.scheduleLayout();
			await this.nextFrame();
			if (this.isDisconnected) {
				return;
			}
			if (viaKeyboard) {
				this.focusFirst();
			}
			return;
		}
		this.ensureSurfaceCtl().show();
	}
	moveTrigger(delta) {
		const count = this.state.menus.length;
		if (!count) {
			return;
		}
		const next = (this.focusedTrigger + delta + count) % count;
		this.setFocusedTrigger(next);
		if (this.openMenu >= 0) {
			this.openMenuAt(next, true);
		}
	}
	handleBarClick(domEvent) {
		const trigger = domEvent.target.closest('button[data-menu]');
		if (!trigger) {
			return;
		}
		// The item names the panel as its popover target. Cancelled, the click leaves this handler as the one toggle.
		domEvent.preventDefault();
		const index = Number(trigger.dataset.menu);
		this.setFocusedTrigger(index);
		if (this.openMenu === index && this.refs.surface?.matches(':popover-open')) {
			this.refs.surface.hidePopover();
		} else {
			this.openMenuAt(index, false);
		}
	}
	handleBarHover(domEvent) {
		// A finger lands on an item as a press, and its click switches the menu.
		if (this.openMenu < 0 || !pointerHovers(domEvent)) {
			return;
		}
		const trigger = domEvent.target.closest('button[data-menu]');
		if (!trigger) {
			return;
		}
		const index = Number(trigger.dataset.menu);
		if (index !== this.openMenu) {
			this.setFocusedTrigger(index);
			this.openMenuAt(index, false);
		}
	}
	handleBarKey(domEvent) {
		if (domEvent.defaultPrevented) {
			return;
		}
		switch (domEvent.key) {
			case 'ArrowRight': {
				domEvent.preventDefault();
				this.moveTrigger(1);
				break;
			}
			case 'ArrowLeft': {
				domEvent.preventDefault();
				this.moveTrigger(-1);
				break;
			}
			case 'ArrowDown':
			case 'Enter':
			case ' ': {
				domEvent.preventDefault();
				this.openMenuAt(this.focusedTrigger, true);
				break;
			}
			case 'Home': {
				domEvent.preventDefault();
				this.setFocusedTrigger(0);
				break;
			}
			case 'End': {
				domEvent.preventDefault();
				this.setFocusedTrigger(this.state.menus.length - 1);
				break;
			}
			default: {
				break;
			}
		}
	}
	handleKey(domEvent) {
		if (domEvent.defaultPrevented) {
			return;
		}
		switch (domEvent.key) {
			case 'ArrowRight': {
				domEvent.preventDefault();
				if (this.rowHasSubmenu(this.activeIndex)) {
					this.openSubmenuAt(this.activeIndex, true);
					break;
				}
				this.moveTrigger(1);
				break;
			}
			case 'ArrowLeft': {
				domEvent.preventDefault();
				if (this.openDirectSubmenu()) {
					this.closeInnermostSubmenu();
					break;
				}
				this.moveTrigger(-1);
				break;
			}
			default: {
				super.handleKey(domEvent);
				break;
			}
		}
	}
	handleToggle(domEvent) {
		const surface = this.refs.surface;
		if (!surface) {
			return;
		}
		if (domEvent.newState === 'open') {
			this.hoverEngaged = true;
			// Place, then reveal: a revealed panel takes the pointer, and unplaced it sits over its own item.
			this.runPaneLayout();
			surface.classList.add('is-open');
			this.activeIndex = -1;
			this.scheduleLayout();
			if (this.keyboardOpen) {
				this.focusFirst();
			}
			if (this.state.closeOnScroll !== false) {
				this.ensureSurfaceCtl().attach();
			}
			this.emitPhase('open');
			this.syncMenuLayer();
			return;
		}
		this.hoverEngaged = false;
		this.cancelSubmenuHover();
		this.closeSubmenus();
		this.surfaceCtl?.detach();
		surface.classList.remove('is-open');
		const closing = this.openMenu;
		this.openMenu = -1;
		this.setTriggerExpanded(closing, false);
		// The open pane stays on through the leave.
		this.deferCloseReset(surface);
		if (this.escFocusReturn >= 0) {
			this.setFocusedTrigger(this.escFocusReturn);
			this.escFocusReturn = -1;
		}
		this.emitPhase('close');
		this.syncMenuLayer();
	}
	/**
	 * Escape closes the bar and returns focus to the open item.
	 * A submenu above this layer closes first.
	 * @returns {void}
	 */
	closeMenuLayer() {
		this.escFocusReturn = this.openMenu;
		this.closeSubmenus();
		this.refs.surface?.hidePopover();
	}
	anchorElement() {
		return this.triggerButton(this.openMenu);
	}
	focusItem(index) {
		const item = this.state.items[index];
		if (!item) {
			return;
		}
		const pane = this.findComponent('ui-menubar-pane', (candidate) => {
			return this.isActivePane(candidate);
		});
		const row = pane?.findComponent('ui-menu-item', (candidate) => {
			return this.rowHasValue(candidate, item.value);
		});
		if (row) {
			this.activeIndex = index;
			row.focus();
			this.applySelectOnFocus(index);
		}
	}
	isActivePane(pane) {
		return pane.state.active === true;
	}
	rowHasValue(candidate, value) {
		return candidate.state.value === value;
	}
	/**
	 * The open pane's index rides on the path payload.
	 * @returns {object} Extra select fields.
	 */
	selectFields() {
		return {
			menu: this.openMenu,
		};
	}
	/*
	 * A menu shows its label, its icon, or both (faceDisplay, the rule ui-tab-button
	 * and ui-nav-trigger read). An icon-only item is named by its tooltip, else
	 * its label, and shows that name on hover. tooltip= is a behavior, so the
	 * row is a partial: a light componentHTML row refuses behaviors. The icon
	 * and the label stay hidden attributes (keep:light): a row function takes no
	 * part, and each flag is the row's own display.
	 */
	triggerRow(item) {
		const index = item.menuIndex;
		const tabIndex = index === this.focusedTrigger ? 0 : -1;
		const display = faceDisplay(item.display, item.icon, item.label);
		const iconOnly = display === 'icon';
		const itemName = item.tooltip || item.label || '';
		return componentPartial`<button type="button" class="menubar-trigger" role="menuitem" aria-haspopup="menu" aria-expanded="false" popovertarget="menu-pop" popovertargetaction="show" data-menu=${index} tabindex=${tabIndex} data-display=${display} data-direction="row" data-align="center" data-gap="xs" aria-label=${iconOnly ? itemName : undefined} tooltip=${iconOnly ? itemName : item.tooltip || ''}><ui-icon class="menubar-trigger-icon" ?hidden=${display === 'label'} .state.name=${item.icon || ''} .state.size=${'sm'}></ui-icon><span class="menubar-trigger-label" ?hidden=${iconOnly}>${item.label || ''}</span></button>`;
	}
	menuKey(item, index) {
		return item.id ?? item.label ?? index;
	}
	render() {
		this.html`
			<div #bar class="menubar" data-direction="row" data-align="center" data-gap="2xs" role="menubar"
				@click=${this.handleBarClick} @keydown=${this.handleBarKey} @pointerover=${this.handleBarHover}>
				${this.list('menus', this.triggerRow, this.menuKey)}
			</div>
			<div #surface class="menu-surface popover-motion glass" id="menu-pop" data-reveal popover="auto" role="menu"
				@toggle=${this.handleToggle} @menu-item:select=${this.handleSelect} @keydown=${this.handleKey} @pointerover=${this.handleHoverFocus}>
				<div #viewport class="slide-viewport">
					${this.list('menus', UIMenubarPane, this.menuKey)}
				</div>
			</div>
		`;
	}
}
/**
 * One stable heading row for a column. Repeated stamps reuse it and only
 * rewrite label or column when those changed.
 * @param {object} column - Column descriptor. The map key.
 * @param {number} columnNumber - 1-based column stamped onto the row.
 * @returns {object} The heading row.
 */
function columnHeadingRow(column, columnNumber) {
	let row = COLUMN_HEADINGS.get(column);
	if (!row) {
		row = {
			heading: true,
			label: column.heading,
			disabled: true,
			column: columnNumber,
		};
		COLUMN_HEADINGS.set(column, row);
		return row;
	}
	if (row.label !== column.heading) {
		row.label = column.heading;
	}
	if (row.column !== columnNumber) {
		row.column = columnNumber;
	}
	return row;
}
/**
 * True when `menu.items` is already the source rows of `columns`, in order,
 * with `column` stamped. A field write under menus must not rebuild.
 * @param {object} menu - Menu whose `items` may already be the flatten.
 * @param {Array<object>} columns - The menu's columns.
 * @returns {boolean} True when another flatten would be the same sequence.
 */
function columnRowsMatch(menu, columns) {
	const items = menu.items;
	if (!Array.isArray(items) || menu.columnCount !== columns.length) {
		return false;
	}
	let cursor = 0;
	const columnCount = columns.length;
	for (let columnIndex = 0; columnIndex < columnCount; columnIndex += 1) {
		const column = columns[columnIndex];
		const columnNumber = columnIndex + 1;
		if (column?.heading) {
			const heading = items[cursor];
			if (!heading || heading.heading !== true || heading.label !== column.heading || heading.column !== columnNumber) {
				return false;
			}
			cursor += 1;
		}
		const columnItems = Array.isArray(column?.items) ? column.items : [];
		const itemCount = columnItems.length;
		for (let itemIndex = 0; itemIndex < itemCount; itemIndex += 1) {
			const row = items[cursor];
			if (row !== columnItems[itemIndex] || row?.column !== columnNumber) {
				return false;
			}
			cursor += 1;
		}
	}
	return cursor === items.length;
}
/**
 * Flatten columns into one row list. Source rows are kept and gain `column`.
 * Heading rows come from `columnHeadingRow`.
 * @param {Array<object>} columns - Column descriptors.
 * @returns {Array<object>} Rows in column order.
 */
function flattenColumns(columns) {
	const rows = [];
	const columnCount = columns.length;
	for (let columnIndex = 0; columnIndex < columnCount; columnIndex += 1) {
		const column = columns[columnIndex];
		const columnNumber = columnIndex + 1;
		if (column?.heading) {
			rows.push(columnHeadingRow(column, columnNumber));
		}
		const columnItems = Array.isArray(column?.items) ? column.items : [];
		const itemCount = columnItems.length;
		for (let itemIndex = 0; itemIndex < itemCount; itemIndex += 1) {
			const item = columnItems[itemIndex];
			if (item && item.column !== columnNumber) {
				item.column = columnNumber;
			}
			rows.push(item);
		}
	}
	return rows;
}
/**
 * Publish `menu.items` from `menu.columns`. Skips when the current items
 * already are those source rows: `observe('menus')` also fires for a
 * `checked` write, and a rebuild would replace the array and drop the write.
 * Reads go through the raw menu. Writes go through the proxy so the publish
 * still notifies.
 * @param {object} menu - Proxied menus[] entry. Receives the publish.
 * @param {object} rawMenu - Same entry, unwrapped. Identity checks read this.
 * @returns {void}
 */
function applyColumnItems(menu, rawMenu) {
	const source = rawMenu ?? menu;
	const columns = source.columns;
	if (!Array.isArray(columns) || columns.length === 0) {
		if (source.columnCount) {
			menu.columnCount = 0;
		}
		return;
	}
	if (columnRowsMatch(source, columns)) {
		return;
	}
	menu.columnCount = columns.length;
	menu.items = flattenColumns(columns);
}
customElements.define('ui-menubar', UIMenubar);
