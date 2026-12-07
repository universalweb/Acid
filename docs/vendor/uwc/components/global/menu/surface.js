/*
	menu/surface.js — the open flag, show and hide, and where the panel sits.
	Methods use the menu as this and fold onto UIMenu.
	Author: TM-UWC-i0
	Date: 2026-10-04
*/
import {
	allChildren,
	applyOpenFlag,
	focusIfConnected,
	focusPanel,
	writeOpenFlag,
} from 'uwc';
import { positionOverlay } from 'uwc/core/dom/anchor.js';
import { inlineIsRtl } from 'uwc/core/dom/direction.js';
import { FOCUS_IN_PLACE } from 'uwc/core/dom/focus.js';
import { HideOnScroll } from 'uwc/core/dom/hideOnScroll.js';
import { closeLayer, openLayer } from 'uwc/core/layers/layerStack.js';
import { isFunction, queueAsyncError } from 'uwc/core/utilities.js';
import { submenuCrossOffset } from './geometry.js';
import { columnsLayout } from './menu-pane.js';
/**
 * The rendered window changed. last is inclusive.
 * @param {number} first - First source index in the window.
 * @param {number} end - Exclusive window end from the controller.
 * @returns {void}
 */
export function emitLoadRange(first, end) {
	const last = end > first ? end - 1 : first;
	if (this.loadFirst === first && this.loadLast === last) {
		return;
	}
	this.loadFirst = first;
	this.loadLast = last;
	this.emit(`${this.featureName()}:load`, {
		first,
		last,
	});
}
/**
 * The button is drawn. An inline panel never draws one.
 * @returns {boolean} True when the trigger button is shown.
 */
export function showsTrigger() {
	if (this.isInline()) {
		return false;
	}
	return this.state.showTrigger !== false;
}
/**
 * The face is a native select. Other modes ignore the flag.
 * @returns {boolean} True when the select is the face.
 */
export function isNative() {
	if (this.state.native !== true || this.state.selection !== 'single' || this.isEditable() || this.isInline()) {
		return false;
	}
	return this.showsTrigger();
}
/**
 * No button and no text face: the face would still take a line.
 * An editable menu keeps the face so the input stays.
 * @returns {boolean} True when the face stays hidden.
 */
export function hideFace() {
	if (this.isEditable()) {
		return false;
	}
	return !this.showsTrigger();
}
/**
 * The button is hidden whenever the menu does not show a trigger,
 * and whenever the face is the text input.
 * @returns {boolean} True when the button is not shown.
 */
export function hideTrigger() {
	if (this.isEditable()) {
		return true;
	}
	return !this.showsTrigger();
}
/**
 * Show the panel when open is set, and hide it when open is cleared.
 * @returns {void}
 */
export function syncOpenFlag() {
	if (this.isNative()) {
		if (this.isOpen()) {
			this.hideToTrigger();
		}
		if (this.state.open === true) {
			this.state.open = false;
		}
		return;
	}
	applyOpenFlag(this);
}
/**
 * Host flag for the in-flow panel, and the open class so the panel
 * is visible without a popover toggle.
 * @returns {void}
 */
export function reflectInline() {
	const inline = this.isInline();
	if (inline) {
		this.setAttribute('data-panel', 'inline');
	} else {
		this.removeAttribute('data-panel');
	}
	const surface = this.refs.surface;
	if (!surface) {
		return;
	}
	if (inline) {
		surface.classList.add('is-open');
		this.scrollHide?.detach();
		return;
	}
	if (surface.matches(':popover-open') !== true) {
		surface.classList.remove('is-open');
	}
}
/**
 * Popover mode. auto, or no attribute when the panel is in flow.
 * @returns {string|false} The popover mode, or false to omit it.
 */
export function popoverMode() {
	if (this.isInline()) {
		return false;
	}
	/*
	 * The row that owns a submenu sits outside that popover. auto would
	 * light-dismiss it on the row's own pointerdown. manual stays open,
	 * and the root's close hides it.
	 */
	if (this.hostRow) {
		return 'manual';
	}
	return 'auto';
}
/**
 * Inline is one tab stop until focus is on a row. A popup panel is
 * not in the tab order. The imperative sync writes this same value.
 * @returns {string} The surface tabindex.
 */
export function surfaceTabIndex() {
	if (this.isInline() && !this.inlineRowFocused()) {
		return '0';
	}
	return '-1';
}
/**
 * Focus sits on a row inside the panel, so the panel is not the tab stop.
 * @returns {boolean} True when surfaceTabIndex drops the panel.
 */
export function inlineRowFocused() {
	if (!this.focusInSurface()) {
		return false;
	}
	return this.shadowRoot?.activeElement !== this.refs.surface;
}
/**
 * Write surfaceTabIndex onto the panel. Call it after focus has moved.
 * @returns {void}
 */
export function syncInlineTabStop() {
	if (!this.isInline()) {
		return;
	}
	const surface = this.refs.surface;
	if (!surface) {
		return;
	}
	surface.tabIndex = Number(this.surfaceTabIndex());
}
export function ensureScrollHide() {
	this.scrollHide ??= new HideOnScroll(this, 'closeFromScroll', {
		keepOpenRef: 'surface',
	});
	return this.scrollHide;
}
export function closeFromScroll() {
	if (this.isInline() || this.state.closeOnScroll === false) {
		return;
	}
	this.refs.surface?.hidePopover();
}
/**
 * Build the panel's scroller, rows, search and select-all for its first open.
 * A closed popup holds none of them. Once the panel has drawn, the full render runs
 * onRendered, which wires the row window's load range. A panel not drawn yet
 * builds them in its first render.
 * @returns {void}
 */
export function fillPanel() {
	if (this.panelBuilt === true) {
		return;
	}
	this.panelBuilt = true;
	if (this.refs.surface) {
		this.invalidateRender();
	}
}
/**
 * An inline panel is part of the page, so its parts build with the menu,
 * and a menu that turns inline builds them at once.
 * @returns {void}
 */
export function fillInlinePanel() {
	if (this.isInline()) {
		this.fillPanel();
	}
}
/**
 * A native open (the trigger's popovertarget, or showPopover from a
 * subclass) builds the panel before the popover shows.
 * @param {ToggleEvent} domEvent - beforetoggle.
 * @returns {void}
 */
export function handleBeforeToggle(domEvent) {
	if (domEvent.newState === 'open') {
		this.flushCloseReset();
		this.fillPanel();
	}
}
export function handleToggle(domEvent) {
	if (this.isInline()) {
		return;
	}
	writeOpenFlag(this, domEvent);
	const panelOpen = domEvent.newState === 'open';
	const expanded = panelOpen ? 'true' : 'false';
	// A native trigger takes the attribute; the iconFace button reads state.open.
	if (this.refs.trigger?.localName === 'button') {
		this.refs.trigger.setAttribute('aria-expanded', expanded);
	}
	this.refs.entry?.setAttribute('aria-expanded', expanded);
	this.refs.caret?.setAttribute('aria-expanded', expanded);
	/*
	 * Open lives on the inner button. A parent sheet reaches that button
	 * through ::part(trigger), which cannot take an attribute selector,
	 * so the host carries data-open for the selector that has to come first.
	 */
	this.toggleAttribute('data-open', panelOpen);
	const surface = this.refs.surface;
	if (!surface) {
		this.syncMenuLayer();
		return;
	}
	this.openTurn += 1;
	if (panelOpen) {
		this.pendingShow = false;
		/*
		 * Parts the first open built may still be drawing. The panel stays
		 * unrevealed, and takes no pointer, until they have.
		 */
		if (this.panelMounted()) {
			this.revealPanel(surface);
		} else {
			this.revealOnceMounted(surface, this.openTurn).catch(queueAsyncError);
		}
	} else {
		this.pathToken = 0;
		this.closeSubmenus();
		if (this.hostRow) {
			this.hostRow.noteSubmenuOpen(false);
		}
		if (!this.showsTrigger()) {
			this.restoreTriggerFocus();
		}
		this.hoverEngaged = false;
		// Every close ends the pin: a press elsewhere, Escape, a pick, a sibling panel.
		this.menuLatched = false;
		this.cancelSubmenuHover();
		this.scrollHide?.detach();
		surface.classList.remove('is-open');
		this.disarmSurfaceScroll();
		this.disarmLeaveWatch();
		this.pendingFocus = '';
		this.activeIndex = -1;
		if (this.isEditable()) {
			this.list('items')?.reapplyRowState();
		}
		this.clearTypeBuffer(this);
		this.deferCloseReset(surface);
		/*
		 * A close before the reveal pairs with no open event, and the reveal
		 * flags its open was given would carry into the next open.
		 */
		if (this.panelRevealed === true) {
			this.panelRevealed = false;
			this.emitPhase('close');
		} else {
			this.revealQuiet = false;
			this.keepFocus = false;
		}
	}
	this.syncMenuLayer();
}
/**
 * A closing panel stays painted through its leave (core/dom/popover-motion.css),
 * so it fades out showing what it showed. The close calls this, and
 * resetAfterClose runs once the leave has played. A subclass with a close of
 * its own calls it too, and overrides resetAfterClose.
 * @param {HTMLElement|null|undefined} surface - The closing panel.
 * @returns {void}
 */
export function deferCloseReset(surface) {
	this.closeResetPending = true;
	this.resetAfterLeave(surface).catch(queueAsyncError);
}
/**
 * Wait for the panel's leave, then reset what it showed while it is still closed.
 * @param {HTMLElement|null|undefined} surface - The closing panel.
 * @returns {Promise<void>} Settles after the leave, and the reset when the panel is still closed.
 */
export async function resetAfterLeave(surface) {
	if (surface) {
		await this.settleAnimations(surface);
	}
	if (this.isOpen() !== true) {
		this.flushCloseReset();
	}
}
/**
 * The reset a close left for after its leave. A reopen during the leave
 * runs it first, before the panel is revealed again.
 * @returns {void}
 */
export function flushCloseReset() {
	if (this.closeResetPending !== true) {
		return;
	}
	this.closeResetPending = false;
	this.resetAfterClose();
}
/**
 * What the panel shows changes back here: the pill and the filter.
 * @returns {void}
 */
export function resetAfterClose() {
	// The next open lights its first row in place, not from where this one ended.
	this.hideHoverPill();
	if (!this.isEditable() && this.state.resetFilterOnHide !== false && this.state.filterValue) {
		this.state.filterValue = '';
	}
}
/**
 * Every component the menu holds has mounted, so the panel measures at its
 * full size. Rows a first open built are still mounting until then.
 * @returns {boolean} True when none is still mounting.
 */
export function panelMounted() {
	const children = allChildren(this);
	const count = children.length;
	for (let index = 0; index < count; index += 1) {
		if (children[index].isMounted !== true) {
			return false;
		}
	}
	return true;
}
/**
 * Reveal the panel once the parts its first open built have mounted. A close
 * or a newer open in the meantime takes the turn, and this reveal drops.
 * @param {HTMLElement} surface - The panel.
 * @param {number} turn - The toggle turn that opened it.
 * @returns {Promise<void>} Settles after the reveal or the drop.
 */
export async function revealOnceMounted(surface, turn) {
	const mounted = this.awaitChildren('whenMounted');
	if (mounted) {
		await mounted;
	}
	if (turn !== this.openTurn || this.isOpen() !== true) {
		return;
	}
	this.revealPanel(surface);
}
/**
 * Place the open panel, show it and move focus into it.
 * @param {HTMLElement} surface - The panel.
 * @returns {void}
 */
export function revealPanel(surface) {
	this.panelRevealed = true;
	this.position();
	// Reveal only after positioning → no centered-flash. is-open is the
	// gate of the shared popover motion (core/dom/popover-motion.css).
	surface.classList.add('is-open');
	if (this.revealQuiet !== true) {
		this.activeIndex = -1;
	}
	if (this.hostRow) {
		this.hostRow.noteSubmenuOpen(true);
		this.rootMenu().armOutsidePress();
	}
	/*
	 * A nested value is not a row of this level. The reveal carries
	 * the keyboard intent to the menu that holds the leaf.
	 */
	let revealIntent = '';
	if (!this.hostRow && this.willRevealSelection()) {
		if (this.pendingFocus === 'selected' || this.pendingFocus === 'last') {
			revealIntent = this.pendingFocus;
			this.pendingFocus = '';
		}
	}
	this.revealIntent = revealIntent;
	/*
	 * Focus the panel, not the first item: an opened menu must show no
	 * pre-highlighted item until hover, arrow, or click. Keyboard
	 * roving still works. The panel is the keydown target and
	 * ArrowDown enters the list. An editable face keeps focus in
	 * the input. aria-activedescendant cannot cross the item shadow,
	 * so the cursor is data-roving instead of a moved focus.
	 * A pointer-opened submenu keeps focus where it was.
	 */
	if (this.revealQuiet === true) {
		this.revealQuiet = false;
		this.keepFocus = false;
		this.pendingFocus = '';
	} else if (this.keepFocus) {
		this.keepFocus = false;
		this.pendingFocus = '';
		focusIfConnected(this.focusReturnTarget(), FOCUS_IN_PLACE);
	} else if (revealIntent) {
		focusPanel(surface);
	} else if (this.isEditable()) {
		const entry = this.refs.entry;
		if (entry?.isConnected) {
			entry.focus(FOCUS_IN_PLACE);
		}
		this.applyPendingFocus();
	} else {
		focusPanel(surface);
		this.applyPendingFocus();
	}
	this.hoverEngaged = true;
	this.armLeaveWatch();
	this.armSurfaceScroll();
	if (!this.isInline() && this.state.closeOnScroll !== false) {
		this.ensureScrollHide().attach();
	}
	this.emitPhase('open');
	if (!this.hostRow) {
		this.revealSelectionPath();
	}
}
/**
 * `<feature>:open` and `<feature>:close`. before-show and
 * before-hide are plain notifications, not vetoes, so there is no
 * cancelable before-open or before-close.
 * @param {string} action - open or close.
 * @returns {void}
 */
export function emitPhase(action) {
	if (this.hostRow) {
		return;
	}
	this.emit(`${this.featureName()}:${action}`);
}
/**
 * Remember a pointerdown on an anchor outside the popover.
 * @returns {void}
 */
export function noteAnchorPointerDown() {
	this.anchorPointerDown = true;
	if (this.isOpen()) {
		this.anchorWasOpen = true;
	}
}
/**
 * The gesture's pointerup. The was-open bit stays until click consumes it.
 * @returns {void}
 */
export function noteAnchorPointerUp() {
	this.anchorPointerDown = false;
}
/**
 * Click after light-dismiss. True when the panel was open at pointerdown,
 * so the click must leave it closed.
 * @returns {boolean} True when the click is the close, not a reopen.
 */
export function consumeAnchorToggle() {
	if (this.anchorWasOpen !== true) {
		return false;
	}
	this.anchorWasOpen = false;
	return true;
}
/**
 * Parent-surface scroll closes deeper levels. Scroll does not cross
 * shadow roots, so each open menu listens on its own panel.
 * @returns {void}
 */
export function armSurfaceScroll() {
	const surface = this.refs.surface;
	if (!surface || this.surfaceScrollEntry) {
		return;
	}
	this.surfaceScrollEntry = this.addEvent('scroll', this.handleSurfaceScroll, surface, {
		passive: true,
	});
}
export function disarmSurfaceScroll() {
	this.surfaceScrollEntry?.unsubscribe();
	this.surfaceScrollEntry = null;
}
/**
 * Scrolling this panel closes the submenus it opened.
 * @returns {void}
 */
export function handleSurfaceScroll() {
	if (this.state.closeOnScroll === false) {
		return;
	}
	this.closeSubmenus();
}
// The non-panel region whose hover keeps the menu open. For a dropdown it is the
// trigger button; ui-context-menu overrides it to the slotted target box (it has
// no trigger). Returns a rect-like ({left,top,right,bottom}) or null.
export function keepOpenRect() {
	const face = this.faceElement();
	return face ? face.getBoundingClientRect() : null;
}
/**
 * The control focus and placement use. Editable uses the text input.
 * @returns {Element|null} The face element.
 */
export function faceElement() {
	const native = this.refs.native;
	if (this.isNative() && native?.isConnected) {
		return native;
	}
	const entry = this.refs.entry;
	if (this.isEditable() && entry?.isConnected) {
		return entry;
	}
	const trigger = this.refs.trigger;
	if (trigger?.isConnected) {
		return trigger;
	}
	return null;
}
/* Placement anchor element. A rail field anchors on its whole shell, clear
   trail included. Split-button / menubar override when the visual anchor is
   a cluster or a bar trigger, not `#trigger`. */
export function anchorElement() {
	return this.flyoutAnchor ?? (this.railField() ? this.refs.control : null) ?? this.faceElement();
}
/**
 * Open the panel on the trigger. A keyboard open sets pendingFocus first.
 * @returns {void}
 */
export function show() {
	if (this.isNative()) {
		return;
	}
	/*
	 * A triggerless menu has no button to anchor on. Keep the element
	 * showFrom stored so the next open and the close land on it.
	 */
	if (this.showsTrigger() || this.isEditable()) {
		this.flyoutAnchor = null;
	}
	this.openSurface();
}
/**
 * Open on an arbitrary anchor. Same open path as show().
 * focus false leaves focus on the anchor, so a field keeps its caret while
 * the rows show; focusFirst() moves into them.
 * @param {Element|null} anchor - Placement anchor. Null uses the trigger.
 * @param {{focus?: boolean}} [options] - focus false keeps focus where it is.
 * @returns {void}
 */
export function showFrom(anchor, options) {
	if (this.isNative()) {
		return;
	}
	this.flyoutAnchor = anchor ?? null;
	/*
	 * The reveal spends the flag. An open menu has no reveal coming, and a
	 * close after a reveal does not clear it, so it would reach the next open.
	 */
	if (options?.focus === false && !this.isOpen()) {
		this.keepFocus = true;
	}
	this.openSurface();
}
/**
 * The one open. show and showFrom both come through here.
 * @returns {void}
 */
export function openSurface() {
	if (this.isNative() || this.isInline() || this.controlDisabled()) {
		return;
	}
	this.openGeneration += 1;
	this.fillPanel();
	const surface = this.refs.surface;
	if (!surface) {
		this.pendingShow = true;
		return;
	}
	// Already showing. Nothing is shown again, and focus stays where the reader has it.
	if (this.isOpen()) {
		this.pendingShow = false;
		return;
	}
	const editable = this.isEditable();
	if (editable) {
		this.entryHold = true;
	}
	this.showSurfacePopover(surface);
	const entry = this.refs.entry;
	if (editable && entry?.isConnected) {
		entry.focus(FOCUS_IN_PLACE);
	}
	if (editable) {
		this.entryHold = false;
	}
	// A show inside a render reaction is deferred. Keep the request until the panel is open.
	this.pendingShow = this.isOpen() !== true;
	this.syncMenuLayer();
}
/**
 * Close and return focus to the trigger when focus is in the panel.
 * @returns {void}
 */
export function hide() {
	if (this.isInline() || this.isNative()) {
		return;
	}
	this.hideToTrigger();
}
/**
 * A press on the iconFace button. The press that light-dismissed an open
 * panel leaves it closed; any other press toggles it.
 * @returns {void}
 */
export function handleIconTrigger() {
	if (this.controlDisabled() || this.consumeAnchorToggle()) {
		return;
	}
	this.toggle();
}
/**
 * Open when closed, close when open.
 * @returns {void}
 */
export function toggle() {
	if (this.isNative()) {
		return;
	}
	if (this.isOpen()) {
		this.hide();
		return;
	}
	this.show();
}
/**
 * The panel is showing.
 * @returns {boolean} True when the popover is open.
 */
export function isOpen() {
	if (this.isInline()) {
		return true;
	}
	return this.refs.surface?.matches(':popover-open') === true;
}
/**
 * A popup level joins the stack. An inline panel does not, and a
 * selection tree registers only its root. Nested command levels do.
 * @returns {boolean} Whether this menu is a layer while its panel is open.
 */
export function ownsMenuLayer() {
	if (this.isNative()) {
		return false;
	}
	if (this.isInline() && !this.hostRow) {
		return false;
	}
	if (this.hostRow && this.selectionTreeEscapes() === true) {
		return false;
	}
	return true;
}
/**
 * Whether the panel is the open layer. A light dismiss answers false,
 * so the next read drops the layer.
 * @returns {boolean} Whether this level is showing.
 */
export function menuLayerOpen() {
	if (this.ownsMenuLayer() !== true) {
		return false;
	}
	if (this.isInline()) {
		return this.hostRow?.state?.expanded === true;
	}
	return this.isOpen() === true;
}
/**
 * Escape closes this one level. A command submenu returns to its row.
 * A root, and a selection tree, close to the trigger.
 * @returns {void}
 */
export function closeMenuLayer() {
	if (this.hostRow && this.selectionTreeEscapes() !== true) {
		this.closeToParent();
		return;
	}
	this.hideToTrigger();
}
/**
 * Join while the panel is open, and leave when it is not.
 * @returns {void}
 */
export function syncMenuLayer() {
	if (this.menuLayerOpen()) {
		openLayer(this, {
			close: 'closeMenuLayer',
			isOpen: 'menuLayerOpen',
		});
		return;
	}
	closeLayer(this);
}
/*
 * matchWidth floors the PANEL to the trigger width, the shared
 * positionOverlay rule every other dropdown uses. It used to grow the
 * trigger to the panel instead, so a select's trigger jumped wider the
 * first time it opened and stayed that way.
 */
export function position() {
	const anchor = this.anchorElement();
	const surface = this.refs.surface;
	if (!anchor || !surface) {
		return;
	}
	positionOverlay(surface, anchor, {
		placement: this.overlayPlacement(),
		offset: Number(this.state.offset) || 6,
		matchWidth: this.state.matchWidth === true || this.isSelection(),
		crossOffset: this.hostRow ? submenuCrossOffset(surface) : 0,
	});
}
/**
 * Placement string. A submenu requests right, and RTL asks for left so
 * computeAnchor can still flip when that side does not fit.
 * @returns {string} Placement.
 */
export function overlayPlacement() {
	let side = this.state.side || 'bottom';
	if (this.hostRow && inlineIsRtl(this)) {
		if (side === 'right') {
			side = 'left';
		} else if (side === 'left') {
			side = 'right';
		}
	}
	return `${side}-${this.alignValue()}`;
}
/**
 * Default caret. A named caret or the loading glyph replaces it.
 * @returns {boolean} True when the invert arrow is hidden.
 */
export function hideDefaultCaret() {
	if (this.hideSelectionValue()) {
		return true;
	}
	if (this.state.loading === true || this.state.caretIcon) {
		return true;
	}
	return false;
}
/**
 * Named caret, hidden while loading.
 * @returns {boolean} True when the named caret is hidden.
 */
export function hideNamedCaret() {
	if (this.hideSelectionValue() || this.state.loading === true) {
		return true;
	}
	return !this.state.caretIcon;
}
/**
 * Spinner stands in for the caret unless loadingIcon names a glyph.
 * @returns {boolean} True when the spinner is hidden.
 */
export function hideLoadingSpinner() {
	if (this.hideSelectionValue() || this.state.loading !== true) {
		return true;
	}
	return Boolean(this.state.loadingIcon);
}
/**
 * The named loading glyph replaces the spinner.
 * @returns {boolean} True when the loading glyph is hidden.
 */
export function hideLoadingIcon() {
	if (this.hideSelectionValue() || this.state.loading !== true) {
		return true;
	}
	return !this.state.loadingIcon;
}
/**
 * The cluster leaves the face when every caret in it is hidden, so an icon
 * trigger spends no gap on it and its glyph stays centred.
 * @returns {boolean} True when the caret cluster is hidden.
 */
export function hideCaretCluster() {
	return this.hideDefaultCaret() && this.hideNamedCaret() && this.hideLoadingSpinner() && this.hideLoadingIcon();
}
/**
 * Whether the rows lay out in columns. The panel then widens past the
 * one-column cap, as a menubar pane with columns does.
 * @returns {boolean} True for layout columns with a count above 0.
 */
export function panelColumns() {
	return columnsLayout(this.state.layout, this.state.columnCount);
}
/**
 * Panel cap. The shared surface sheet reads --menu-max-height.
 * @returns {string} Inline style.
 */
export function panelMaxStyle() {
	const height = this.state.maxHeight || '14rem';
	return `--menu-max-height:${height}`;
}
/**
 * The list's scrolling box. scrollFade wears the shared fade (core
 * util-scroll-fade) with its adaptive modifier, which rides this box's own
 * scroll timeline. An engine without scroll timelines would keep a static
 * fade over the first and the last row at rest, so the list does not fade
 * there.
 * @returns {string} Scroller class list.
 */
export function scrollClass() {
	if (this.state.scrollFade === true && this.constructor.scrollTimelines === true) {
		return 'menu-scroll scroll-fade scroll-fade-adaptive';
	}
	return 'menu-scroll';
}
/**
 * Popup chrome stays on a flyout. An accordion panel is in flow and
 * drops the glass layer, whose shadow would otherwise win the cascade.
 * @returns {string} Surface class list.
 */
export function surfaceClass() {
	if (this.nestedInlinePanel()) {
		return 'menu-surface';
	}
	return 'menu-surface popover-motion glass';
}
/**
 * This menu is the accordion mounted under a row.
 * @returns {boolean} True when the host row relays picks and the panel is inline.
 */
export function nestedInlinePanel() {
	if (this.isInline() !== true) {
		return false;
	}
	const host = this.getRootNode()?.host;
	return isFunction(host?.relaySubmenuPick);
}
/**
 * Accessible name of a nested panel. The root panel keeps its own labelling.
 * The name is the row label, read after connect finds that row.
 * @returns {string|undefined} The parent row's label.
 */
export function surfaceName() {
	if (!this.hostRow) {
		return undefined;
	}
	const label = this.state.label;
	if (label) {
		return label;
	}
	return undefined;
}
/**
 * Write the nested panel's name once the host row is known.
 * @returns {void}
 */
export function syncSurfaceName() {
	const surface = this.refs.surface;
	if (!surface) {
		return;
	}
	const label = this.surfaceName();
	if (label) {
		if (surface.getAttribute('aria-label') !== label) {
			surface.setAttribute('aria-label', label);
		}
		return;
	}
	if (surface.hasAttribute('aria-label')) {
		surface.removeAttribute('aria-label');
	}
}
