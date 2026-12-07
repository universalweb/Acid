/**
 * <i0-component name="menu-item" tag="ui-menu-item" version="1.3.1">
 *
 * NAME: menu-item
 * TAG: ui-menu-item
 * VERSION: 1.3.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One row of a ui-menu, ui-context-menu, ui-menubar or ui-split-button
 * dropdown. Order is the check column, the row's own lead icon, the
 * label and its description, the hotkey, and the row's own end icon.
 * iconTone colours the lead glyph. Empty keeps the row's ink. A real
 * <a> when href is set, else a button. Emits menu-item:select for one
 * container listener on the parent. The row's own buttons (actions) sit
 * beside its control, over its end: a press emits menu-item:action and
 * leaves the row unpicked.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-menu .state.items=${[
 *     { label: 'Rename', value: 'rename', keyboard: '⌘R' },
 *     { label: 'Euro', value: 'eur', icon: 'currency-eur', iconTone: 'success', checkable: true, checked: true },
 *     { label: 'Docs', value: 'docs', href: '#docs' },
 *   ]}></ui-menu>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIMenuItem } from './index.js';
 *   const host = new UIMenuItem({ label: 'Rename', value: 'rename' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * menu-item:select { value:string, href:string }
 * menu-item:action { id:string, value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import { isArray, WebComponent } from 'uwc';
import { inlineIsRtl } from 'uwc/core/dom/direction.js';
import { isFunction, isString } from 'uwc/core/utilities.js';
/*
	ui-menu-item — one row of a <ui-menu> / <ui-context-menu> / <ui-menubar> /
	ui-split-button dropdown. Own CE so list() routes assignState; emits
	menu-item:select by name for ONE container listener on the parent.
	When `href` is set the control is a real <a> (⌘-click / middle-click / open
	in new tab work natively); otherwise a <button>.
	Order: check column, the row's own lead, the label and its description,
	the hotkey, the row's own end icon. checkEnd moves the check column to
	after the end icon. The row's own buttons (actions) sit beside the
	control, over its end.
*/
export class UIMenuItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		menuItem: './index.css',
	};
	static state = {
		label: '',
		// Second line under the label. Empty hides it.
		description: '',
		value: '',
		keyboard: '',
		icon: '',
		activeIcon: '',
		// A text lead (a currency sign, an initial) instead of a glyph. Wins over icon.
		leadText: '',
		/*
		 * A person's face as the lead: a photo address, or true for the label's
		 * initials. A photo that fails shows the initials. Wins over leadText and icon.
		 */
		avatar: '',
		/*
		 * The lead glyph's ui-icon tone (muted, subtle, success, warning, danger,
		 * info, accent). The label keeps its ink. Empty is the row's own ink.
		 */
		iconTone: '',
		endIcon: '',
		/*
		 * The row's hover text, or a rich card (a template or an element) that
		 * says more than the label. Empty draws none.
		 */
		tooltip: '',
		/*
		 * The row's own buttons at its end: { id, icon, label }. Each is an icon
		 * button named by its label. A press emits menu-item:action and leaves
		 * the row unpicked. Empty draws none.
		 */
		actions: [],
		/*
		 * Menu-owned check column. The menu list sets these on the row. A host
		 * never sets them on the item. The row's own icon is a separate column.
		 */
		checkIdle: '',
		checkActive: '',
		/*
		 * The picked check is the idle circle, filled. Set with the other check
		 * fields. The row fills only while it is selected, and only when the
		 * check glyph is circle.
		 */
		checkFilled: false,
		/*
		 * The menu stamped the check column. An empty active glyph then means
		 * no check, including checkMode none. A row mounted on its own leaves
		 * this false and still falls back to check.
		 */
		checkOwned: false,
		// end places the check column after the row's own end icon.
		checkEnd: false,
		/*
		 * Owner-stamped control role. menuitem and menuitemcheckbox are the
		 * menu roles. option is the selection-mode role; the row then exposes
		 * aria-selected instead of aria-checked.
		 */
		rowRole: '',
		danger: false,
		checked: false,
		checkable: false,
		active: false,
		disabled: false,
		separator: false,
		heading: false,
		column: 0,
		href: '',
		target: '',
		// Owner stamp. The picked option keeps a tint when the menu asks for it.
		highlight: false,
		/*
		 * Keyboard cursor while focus stays in an editable input. Not the
		 * committed selection, and not the caller's active flag.
		 */
		roving: false,
		// Nested rows. Empty means this row is a leaf. The menu stamps the array.
		items: null,
		// Check policy and row knobs for the nested menu. The menu stamps it.
		submenu: null,
		// Chevron glyph. Empty uses chevron-right.
		submenuIcon: '',
		// The nested menu mounts on the first open and stays.
		submenuMounted: false,
		// aria-expanded. The nested menu writes it.
		expanded: false,
		// aria-setsize / aria-posinset. Separators and headings stay at 0.
		setSize: 0,
		posInSet: 0,
		// aria-level. 0 omits it. A selection tree stamps 1 at the root.
		level: 0,
		// Source index in the owning menu. -1 until the menu stamps it.
		rowIndex: -1,
		/*
		 * null follows the menu. false keeps the panel open for this row
		 * and, on a group row, for a pick inside its list. true closes
		 * even when the menu would stay open.
		 */
		closeOnSelect: null,
	};
	// 'first' focuses the submenu. 'keep' leaves focus on this row. '' is idle.
	pendingSubmenuFocus = '';
	// The root's path reveal, consumed once the nested menu is connected.
	pathStep = null;
	// This open was already announced. A close clears it.
	groupOpenNoted = false;
	onConnect() {
		this.observe('column', this.syncColumnAttr, {
			immediate: true,
		});
	}
	syncColumnAttr() {
		const column = Number(this.state.column) || 0;
		if (column > 0) {
			this.style.gridColumn = String(column);
			return;
		}
		this.style.gridColumn = '';
	}
	isSelected() {
		return this.state.checked === true || this.state.active === true;
	}
	/*
	 * The row's own lead. activeIcon replaces icon while the row is selected.
	 * The check column is not this glyph.
	 */
	/**
	 * Label plus the optional second line. One block so the link and the
	 * button share it.
	 * @returns {HTMLElement} The copy column.
	 */
	labelBlock() {
		return this.htmlElement`
			<span class="menu-copy" data-direction="column">
				<span class="menu-label">${this.labelText}</span>
				${this.descriptionPart}
			</span>
		`;
	}
	// The words the row shows: its label, else its value.
	labelText() {
		return this.state.label || this.state.value;
	}
	/*
	 * The tooltip says what the row does not show. With none of its own, the
	 * label shows there only while the row cuts it, a column of a grid panel
	 * narrower than its words, so tooltipCut measures the label. A tooltip
	 * that says more than the label always shows.
	 */
	rowTip() {
		return this.state.tooltip || this.labelText();
	}
	rowCut() {
		const tooltip = this.state.tooltip || '';
		if (tooltip && tooltip !== this.labelText()) {
			return false;
		}
		return '.menu-label';
	}
	// The row's own trailing parts are in the DOM only while they have words or a glyph. Each reads state alone.
	descriptionPart() {
		if (!this.state.description) {
			return '';
		}
		return this.htmlElement`<span class="menu-description">${this.state.description}</span>`;
	}
	leadIconPart() {
		if (this.hideLeadIcon()) {
			return '';
		}
		return this.htmlElement`<ui-icon #lead_icon class="menu-lead-icon" .state.name=${this.leadIconName} .state.text=${this.state.leadText} .state.tone=${this.leadIconTone} .state.size=${'sm'} .state.swap=${'spring'}></ui-icon>`;
	}
	kbdPart() {
		if (this.hideKbd()) {
			return '';
		}
		return this.htmlElement`<span class="menu-kbd">${this.state.keyboard}</span>`;
	}
	endIconPart() {
		if (this.hideEndIcon()) {
			return '';
		}
		return this.htmlElement`<ui-icon #end_icon class="menu-end-icon" .state.name=${this.state.endIcon} .state.size=${'sm'} .state.swap=${'spring'}></ui-icon>`;
	}
	hasActions() {
		return isArray(this.state.actions) && this.state.actions.length > 0;
	}
	// How many own buttons the row's end keeps room for. The sheet multiplies it.
	actionsRoom() {
		if (!this.hasActions()) {
			return '';
		}
		return `--menu-item-action-count: ${this.state.actions.length}`;
	}
	/*
	 * The row's own buttons sit beside its control, never inside it: a button
	 * holds no other button. The sheet lays them over the row's end, so the
	 * row's tint runs under them. A disabled row draws none.
	 */
	actionsPart() {
		if (!this.hasActions() || this.state.disabled) {
			return '';
		}
		return this.htmlElement`<span class="menu-item-actions" data-direction="row" data-align="center" @keydown=${this.handleActionKey}>${this.list('actions', this.actionButton)}</span>`;
	}
	// One own button: a glyph named by its label, out of the Tab order as the row is.
	actionButton(action) {
		return this.partial`<ui-icon-button class="menu-item-action" .state.icon=${action.icon} .state.tooltip=${action.label} .state.size=${'xs'} .state.iconSize=${'sm'} .state.tone=${'muted'} .state.tabIndex=${-1} @icon-button:click=${this.handleActionPress}></ui-icon-button>`;
	}
	/**
	 * A press on one of the row's own buttons. The owner menu names the row
	 * and relays it. The row stays unpicked.
	 * @param {CustomEvent} domEvent - icon-button:click.
	 * @param {object} action - The pressed action.
	 * @returns {void}
	 */
	handleActionPress(domEvent, action) {
		domEvent.stopPropagation();
		this.emit('menu-item:action', {
			id: action?.id,
			value: this.state.value,
		});
	}
	/**
	 * Keys on the row's own buttons. Enter and Space press the button and stay
	 * off the menu, which would pick the row. The two arrows walk the buttons.
	 * Up, Down and Escape go on to the menu.
	 * @param {KeyboardEvent} domEvent - keydown inside the buttons.
	 * @returns {void}
	 */
	handleActionKey(domEvent) {
		switch (domEvent.key) {
			case 'Enter':
			case ' ': {
				domEvent.stopPropagation();
				break;
			}
			case 'ArrowRight':
			case 'ArrowLeft': {
				domEvent.preventDefault();
				domEvent.stopPropagation();
				this.stepAction(domEvent);
				break;
			}
			default: {
				break;
			}
		}
	}
	/**
	 * Moves focus one own button on from the one the key came from. The deeper
	 * arrow walks on, the back arrow walks back, and back from the first
	 * returns to the row. Right to left the two arrows swap.
	 * @param {KeyboardEvent} domEvent - ArrowRight or ArrowLeft.
	 * @returns {void}
	 */
	stepAction(domEvent) {
		const buttons = this.list('actions')?.rows() ?? [];
		const deeper = inlineIsRtl(this) ? 'ArrowLeft' : 'ArrowRight';
		const next = this.actionIndexOf(domEvent, buttons) + (domEvent.key === deeper ? 1 : -1);
		if (next < 0) {
			this.focus();
			return;
		}
		buttons[next]?.focus();
	}
	/**
	 * The own button a key came from, as its place among the buttons.
	 * @param {KeyboardEvent} domEvent - The key.
	 * @param {Array<Element>} buttons - The row's own buttons, in order.
	 * @returns {number} The place, or -1 when the key came from none.
	 */
	actionIndexOf(domEvent, buttons) {
		const path = domEvent.composedPath();
		const count = buttons.length;
		for (let index = 0; index < count; index += 1) {
			if (path.includes(buttons[index])) {
				return index;
			}
		}
		return -1;
	}
	/**
	 * Moves focus to the row's first own button. The menu's deeper arrow
	 * calls it on a row with no submenu.
	 * @returns {boolean} False when the row has no button to take focus.
	 */
	focusAction() {
		const first = this.list('actions')?.rows()?.[0];
		if (!first) {
			return false;
		}
		first.focus();
		return true;
	}
	leadIconName() {
		if (this.isSelected() && this.state.activeIcon) {
			return this.state.activeIcon;
		}
		return this.state.icon || '';
	}
	hideLeadIcon() {
		if (this.state.avatar) {
			return true;
		}
		if (this.state.leadText || this.leadIconName()) {
			return false;
		}
		return true;
	}
	// The face is built only for a row that has one. The label already names the row.
	leadAvatar() {
		const avatar = this.state.avatar;
		if (!avatar) {
			return '';
		}
		return this.htmlElement`<ui-avatar class="menu-lead-avatar" aria-hidden="true" .state.name=${this.state.label || this.state.value} .state.src=${isString(avatar) ? avatar : ''} .state.size=${'xs'}></ui-avatar>`;
	}
	leadIconTone() {
		return this.state.iconTone || 'default';
	}
	/*
	 * The selection glyph. A checkbox row mounted on its own, with no menu
	 * policy, still shows check when it is selected. checkMode none stamps
	 * checkOwned and an empty active glyph, so that fallback does not fire.
	 */
	checkIconName() {
		if (this.isSelected()) {
			if (this.state.checkActive) {
				return this.state.checkActive;
			}
			if (this.state.checkOwned === true) {
				return '';
			}
			if (this.state.checkable === true || this.state.checked === true) {
				return 'check';
			}
			return '';
		}
		return this.state.checkIdle || '';
	}
	/*
	 * No glyph, no column. An empty box padded the label.
	 */
	hideCheck() {
		return this.checkIconName() === '';
	}
	hideCheckStart() {
		if (this.state.checkEnd === true) {
			return true;
		}
		return this.hideCheck();
	}
	hideCheckEnd() {
		if (this.state.checkEnd !== true) {
			return true;
		}
		return this.hideCheck();
	}
	/*
	 * Fill is currentColor, so a picked check paints in the success colour
	 * set on .menu-check. A glyph that is not circle ignores it.
	 */
	checkShowsFilled() {
		if (this.state.checkFilled !== true) {
			return false;
		}
		if (this.isSelected() !== true) {
			return false;
		}
		return this.checkIconName() === 'circle';
	}
	/**
	 * The check icon that is in the column. The other copy stays hidden.
	 * @returns {Element|undefined} The visible check icon.
	 */
	visibleCheck() {
		if (this.state.checkEnd === true) {
			return this.refs.check_end;
		}
		return this.refs.check_icon;
	}
	/**
	 * Settles once the check column has finished a glyph swap or a circle fill
	 * (see ui-icon glyphSettled).
	 * @returns {Promise<Array<void>>} Resolves at once when nothing is in flight.
	 */
	glyphsSettled() {
		return Promise.all([this.visibleCheck()?.glyphSettled?.()]);
	}
	hideKbd() {
		return !this.state.keyboard;
	}
	hideEndIcon() {
		return !this.state.endIcon;
	}
	focus() {
		this.refs.control?.focus();
	}
	/*
	 * The row's own control: the box the menu's hover pill lands on. An
	 * accordion row's open panel sits below it, outside this box.
	 */
	controlElement() {
		return this.refs.control || null;
	}
	itemRole() {
		const stamped = this.state.rowRole;
		if (stamped === 'menuitem' || stamped === 'menuitemcheckbox' || stamped === 'option' || stamped === 'treeitem') {
			return stamped;
		}
		if (this.state.checkable === true || this.state.checked === true) {
			return 'menuitemcheckbox';
		}
		return 'menuitem';
	}
	ariaChecked() {
		const role = this.itemRole();
		if (role === 'option' || role === 'treeitem') {
			return undefined;
		}
		return this.state.checked ? 'true' : 'false';
	}
	ariaSelected() {
		const role = this.itemRole();
		if (role !== 'option' && role !== 'treeitem') {
			return undefined;
		}
		return this.isSelected() ? 'true' : 'false';
	}
	/**
	 * Tree depth. Zero omits the attribute.
	 * @returns {string|undefined} The level.
	 */
	ariaLevel() {
		const level = Number(this.state.level);
		if (level > 0) {
			return String(level);
		}
		return undefined;
	}
	/**
	 * The row opens a nested menu.
	 * @returns {boolean} True when items is a non-empty array.
	 */
	hasSubmenu() {
		return isArray(this.state.items) && this.state.items.length > 0;
	}
	/**
	 * Chevron name. The menu stamps submenuIcon.
	 * @returns {string} Icon name.
	 */
	submenuIconName() {
		return this.state.submenuIcon || 'chevron-right';
	}
	/**
	 * Popup kind for a submenu row.
	 * @returns {string|undefined} menu, or omitted.
	 */
	submenuPopup() {
		if (!this.hasSubmenu()) {
			return undefined;
		}
		if (this.itemRole() === 'treeitem') {
			return undefined;
		}
		return 'menu';
	}
	/**
	 * Expanded state for a submenu row.
	 * @returns {string|undefined} true or false, or omitted.
	 */
	submenuExpanded() {
		if (!this.hasSubmenu()) {
			return undefined;
		}
		return this.state.expanded === true ? 'true' : 'false';
	}
	/**
	 * Set size for a real row. Zero omits it.
	 * @returns {string|undefined} The set size.
	 */
	submenuSetSize() {
		const size = Number(this.state.setSize);
		if (size > 0) {
			return String(size);
		}
		return undefined;
	}
	/**
	 * Position of a real row in the set. Zero omits it.
	 * @returns {string|undefined} The position.
	 */
	submenuPosInSet() {
		const position = Number(this.state.posInSet);
		if (position > 0) {
			return String(position);
		}
		return undefined;
	}
	/**
	 * The trailing chevron. Absent on a leaf.
	 * @returns {HTMLElement|string} The icon, or nothing.
	 */
	submenuChevron() {
		if (!this.hasSubmenu()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="menu-submenu-icon" aria-hidden="true" .state.name=${this.submenuIconName} .state.size=${'sm'}></ui-icon>`;
	}
	/**
	 * The nested menu, mounted on the first open.
	 * @returns {HTMLElement|string} The menu, or nothing.
	 */
	submenuPanel() {
		if (this.state.submenuMounted !== true) {
			return '';
		}
		const label = this.state.label || this.state.value;
		return this.htmlElement`
			<ui-menu #submenu class="menu-submenu"
				?hidden=${this.submenuHidden}
				.state.showTrigger=${false}
				.state.side=${'right'}
				.state.align=${'start'}
				.state.items=${this.state.items}
				.state.label=${label}
				.state=${this.state.submenu}></ui-menu>
		`;
	}
	/**
	 * A collapsed accordion stays mounted and is hidden (keep:ref): refs.submenu
	 * is read by focus.js, reveal.js, submenus.js and the row's handlers, and the
	 * nested menu keeps its rows and state. A flyout host
	 * is only a zero box for its popover, so it is never hidden this way.
	 * @returns {boolean} True when the nested menu is hidden.
	 */
	submenuHidden() {
		if (this.state.submenu?.inline !== true) {
			return false;
		}
		return this.state.expanded !== true;
	}
	/**
	 * Pointerdown outside the nested popover light-dismisses it before click.
	 * @returns {void}
	 */
	handleSubmenuPointerDown() {
		if (!this.hasSubmenu()) {
			return;
		}
		const nested = this.refs.submenu;
		if (isFunction(nested?.noteAnchorPointerDown)) {
			nested.noteAnchorPointerDown();
		}
	}
	/**
	 * Pointerup clears the down flag. The was-open bit stays for the click.
	 * @returns {void}
	 */
	handleSubmenuPointerUp() {
		const nested = this.refs.submenu;
		if (isFunction(nested?.noteAnchorPointerUp)) {
			nested.noteAnchorPointerUp();
		}
	}
	/**
	 * Open the nested menu. A click that light-dismissed it does not reopen it.
	 * @param {boolean} fromKeyboard - True when a key opened it.
	 * @returns {void}
	 */
	openSubmenu(fromKeyboard) {
		if (!this.hasSubmenu()) {
			return;
		}
		if (this.state.submenu?.inline === true) {
			this.pendingSubmenuFocus = fromKeyboard === true ? 'first' : '';
			if (this.state.submenuMounted !== true) {
				this.state.submenuMounted = true;
			}
			this.state.expanded = true;
			/*
			 * A tracked state write patches in place and skips onRendered.
			 * The focus token has to run after the render that clears hidden,
			 * so force the structural pass that does call onRendered.
			 */
			this.invalidateRender();
			this.announceGroupOpen();
			this.refs.submenu?.syncMenuLayer?.();
			return;
		}
		const nested = this.refs.submenu;
		if (isFunction(nested?.consumeAnchorToggle) && nested.consumeAnchorToggle()) {
			return;
		}
		let submenuFocus = 'keep';
		if (fromKeyboard === true) {
			submenuFocus = 'first';
		} else if (this.pathStep) {
			submenuFocus = 'open';
		}
		this.pendingSubmenuFocus = submenuFocus;
		if (this.state.submenuMounted !== true) {
			this.state.submenuMounted = true;
			this.announceGroupOpen();
			return;
		}
		this.showMountedSubmenu();
		this.announceGroupOpen();
	}
	/**
	 * Tell the root this group went from closed to open.
	 * A later open while it stays open does not tell again.
	 * @returns {void}
	 */
	announceGroupOpen() {
		if (this.groupOpenNoted === true) {
			return;
		}
		this.groupOpenNoted = true;
		this.groupOwner()?.noteGroupOpened(this);
	}
	/**
	 * Retry a popover open, or focus an accordion that is already connected.
	 * @returns {void}
	 */
	onRendered() {
		if (this.state.submenu?.inline === true) {
			this.focusPendingInline();
			this.followPathStep();
			return;
		}
		if (this.pendingSubmenuFocus) {
			this.showMountedSubmenu();
		}
		this.followPathStep();
	}
	/**
	 * Continue a path reveal once the nested menu has connected.
	 * @returns {void}
	 */
	followPathStep() {
		const step = this.pathStep;
		if (!step) {
			return;
		}
		const menu = this.refs.submenu;
		if (!menu?.isConnected || !isFunction(menu.stepSelectionPath)) {
			return;
		}
		this.pathStep = null;
		menu.stepSelectionPath(step.path, step.depth, step.token);
	}
	/**
	 * The menu that owns this row. A pane between them is skipped.
	 * @returns {object|null} The menu, or null.
	 */
	groupOwner() {
		let node = this.parentComponent;
		while (node) {
			if (isFunction(node.noteGroupOpened)) {
				return node;
			}
			node = node.parentComponent;
		}
		return null;
	}
	/**
	 * After the render that shows the accordion, ask the nested menu to
	 * take a keyboard focus token. A hidden panel cannot hold focus, so
	 * a collapsed section leaves the token for the un-hide render.
	 * @returns {void}
	 */
	focusPendingInline() {
		if (this.pendingSubmenuFocus !== 'first' || this.submenuHidden()) {
			return;
		}
		const menu = this.refs.submenu;
		if (!menu?.isConnected || !isFunction(menu.takeInlineFocus)) {
			return;
		}
		menu.takeInlineFocus();
	}
	/**
	 * Show the nested menu once it has upgraded and connected.
	 * An element still inside a template has neither, and writing its
	 * fields there is wiped when the class initializers run.
	 * @returns {void}
	 */
	showMountedSubmenu() {
		const menu = this.refs.submenu;
		if (!menu?.isConnected || !isFunction(menu.showFrom)) {
			return;
		}
		const submenuFocus = this.pendingSubmenuFocus;
		this.pendingSubmenuFocus = '';
		if (submenuFocus === 'first') {
			menu.pendingFocus = 'first';
			menu.keepFocus = false;
		} else if (submenuFocus === 'keep') {
			menu.pendingFocus = '';
			menu.keepFocus = true;
		} else if (submenuFocus === 'open') {
			menu.pendingFocus = '';
			menu.keepFocus = false;
			menu.revealQuiet = true;
		} else {
			return;
		}
		if (menu.isOpen()) {
			if (submenuFocus === 'first') {
				menu.focusFirst();
			}
			return;
		}
		menu.showFrom(this);
	}
	/**
	 * Close the nested menu. An accordion stays mounted and hides.
	 * @returns {void}
	 */
	closeSubmenu() {
		if (!this.hasSubmenu()) {
			return;
		}
		if (this.state.submenu?.inline === true) {
			this.pendingSubmenuFocus = '';
			this.groupOpenNoted = false;
			if (this.state.expanded === true) {
				this.state.expanded = false;
			}
			this.refs.submenu?.syncMenuLayer?.();
			return;
		}
		const menu = this.refs.submenu;
		if (!isFunction(menu?.isOpen) || !isFunction(menu.hide) || !isFunction(menu.isInline)) {
			return;
		}
		if (menu.isInline()) {
			return;
		}
		if (!menu.isOpen()) {
			return;
		}
		menu.hide();
	}
	/**
	 * The nested menu opened or closed.
	 * @param {boolean} isOpen - True when the submenu is open.
	 * @returns {void}
	 */
	noteSubmenuOpen(isOpen) {
		const expanded = isOpen === true;
		if (expanded !== true) {
			this.groupOpenNoted = false;
		}
		if (this.state.expanded !== expanded) {
			this.state.expanded = expanded;
		}
	}
	/**
	 * Emit menu-item:select with the fields the owner menu reads.
	 * path is the given array, or empty when it is not one, so the
	 * owner's listener takes the relay. choice and immediate are
	 * booleans. level is the given level, or null when it is missing.
	 * This row is not prepended here. The owner does that before it
	 * relays again.
	 * @param {object} data - The pick the nested menu forwarded.
	 * @returns {void}
	 */
	relaySubmenuPick(data) {
		const path = isArray(data?.path) ? data.path : [];
		this.emit('menu-item:select', {
			value: data?.value,
			href: data?.href,
			item: data?.item,
			index: data?.index,
			path,
			choice: data?.choice === true,
			level: data?.level ?? null,
			immediate: data?.immediate === true,
		});
	}
	handleClick(domEvent) {
		if (this.state.disabled) {
			domEvent.preventDefault();
			return;
		}
		if (this.hasSubmenu()) {
			domEvent.preventDefault();
			if (this.state.submenu?.inline === true && this.state.expanded === true) {
				this.closeSubmenu();
				return;
			}
			this.openSubmenu(false);
			return;
		}
		// Real link: still emit so parent can close the popover / log select;
		// let the browser handle navigation (no location.assign).
		this.emit('menu-item:select', {
			value: this.state.value,
			href: this.state.href || undefined,
		});
		if (this.state.href && this.state.href !== '#') {
			// Parent still closes via selectIndex → closeAfterSelect.
			return;
		}
		if (this.state.href === '#') {
			domEvent.preventDefault();
		}
	}
	/*
	 * The start and end check icons stay hidden attributes (keep:motion): the
	 * icon plays its spring swap as the glyph changes, and commit.js waits on
	 * glyphsSettled, which reads refs.check_icon and refs.check_end through
	 * visibleCheck. An icon that arrives in a part has no change to animate.
	 */
	render() {
		if (this.state.heading) {
			this.html`<div class="menu-heading">${this.state.label}</div>`;
			return;
		}
		if (this.state.separator) {
			this.html`<div class="menu-separator" role="separator"></div>`;
			return;
		}
		if (this.state.href) {
			this.html`
				<a #control
					class="menu-item"
					data-direction="row"
					data-align="center"
					data-gap="sm"
					role=${this.itemRole}
					href=${this.state.href}
					target=${this.state.target || undefined}
					rel=${this.state.target === '_blank' ? 'noopener noreferrer' : undefined}
					tabindex="-1"
					?data-danger=${this.state.danger}
					?data-checked=${this.state.checked}
					?data-active=${this.state.active}
					?data-check-end=${this.state.checkEnd}
					?data-highlight=${this.state.highlight}
					?data-roving=${this.state.roving}
					?data-actions=${this.hasActions}
					style=${this.actionsRoom}
					aria-disabled=${this.state.disabled ? 'true' : 'false'}
					aria-checked=${this.ariaChecked}
					aria-selected=${this.ariaSelected}
					aria-haspopup=${this.submenuPopup}
					aria-expanded=${this.submenuExpanded}
					aria-setsize=${this.submenuSetSize}
					aria-posinset=${this.submenuPosInSet}
					aria-level=${this.ariaLevel}
					tooltip=${this.rowTip}
					tooltipCut=${this.rowCut}
					@pointerdown=${this.handleSubmenuPointerDown}
					@pointerup=${this.handleSubmenuPointerUp}
					@click=${this.handleClick}>
					<ui-icon #check_icon class="menu-check" ?hidden=${this.hideCheckStart} .state.name=${this.checkIconName} .state.size=${'sm'} .state.filled=${this.checkShowsFilled} .state.swap=${'spring'}></ui-icon>
					${this.leadIconPart}
					${this.leadAvatar}
					${this.labelBlock}
					${this.kbdPart}
					${this.endIconPart}
					<ui-icon #check_end class="menu-check" ?hidden=${this.hideCheckEnd} .state.name=${this.checkIconName} .state.size=${'sm'} .state.filled=${this.checkShowsFilled} .state.swap=${'spring'}></ui-icon>
					${this.submenuChevron}
				</a>
				${this.actionsPart}
				${this.submenuPanel}
			`;
			return;
		}
		this.html`
			<button #control
				type="button"
				class="menu-item"
				data-direction="row"
				data-align="center"
				data-gap="sm"
				role=${this.itemRole}
				tabindex="-1"
				?data-danger=${this.state.danger}
				?data-checked=${this.state.checked}
				?data-active=${this.state.active}
				?data-check-end=${this.state.checkEnd}
				?data-highlight=${this.state.highlight}
				?data-roving=${this.state.roving}
				?data-actions=${this.hasActions}
				style=${this.actionsRoom}
				?disabled=${this.state.disabled}
				aria-disabled=${this.state.disabled ? 'true' : 'false'}
				aria-checked=${this.ariaChecked}
				aria-selected=${this.ariaSelected}
				aria-haspopup=${this.submenuPopup}
				aria-expanded=${this.submenuExpanded}
				aria-setsize=${this.submenuSetSize}
				aria-posinset=${this.submenuPosInSet}
				aria-level=${this.ariaLevel}
				tooltip=${this.rowTip}
				tooltipCut=${this.rowCut}
				@pointerdown=${this.handleSubmenuPointerDown}
				@pointerup=${this.handleSubmenuPointerUp}
				@click=${this.handleClick}>
				<ui-icon #check_icon class="menu-check" ?hidden=${this.hideCheckStart} .state.name=${this.checkIconName} .state.size=${'sm'} .state.filled=${this.checkShowsFilled} .state.swap=${'spring'}></ui-icon>
				${this.leadIconPart}
				${this.leadAvatar}
				${this.labelBlock}
				${this.kbdPart}
				${this.endIconPart}
				<ui-icon #check_end class="menu-check" ?hidden=${this.hideCheckEnd} .state.name=${this.checkIconName} .state.size=${'sm'} .state.filled=${this.checkShowsFilled} .state.swap=${'spring'}></ui-icon>
				${this.submenuChevron}
			</button>
			${this.actionsPart}
			${this.submenuPanel}
		`;
	}
}
customElements.define('ui-menu-item', UIMenuItem);
