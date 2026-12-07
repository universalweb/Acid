/**
 * <i0-component name="menu" tag="ui-menu" version="1.25.0">
 *
 * NAME: menu
 * TAG: ui-menu
 * VERSION: 1.25.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Dropdown menu and single-choice select on a native top-layer popover.
 * Rows are ui-menu-item. label is the caption beside the button. text
 * is the button text. The default slot is the trigger words and wins
 * when it has words. Slotted words name the trigger through
 * aria-labelledby and are not copied into aria-label. A filled trigger
 * slot with its own words names the button. Text stays the name when
 * that slot has no words. On a selection button, aria.label replaces
 * only the name prefix, and the picked label or the placeholder stays.
 * A selection with icon set shows that glyph in the trigger, ahead of
 * the value, and does not set data-icon. A row's iconTone colours its
 * lead glyph, and a single pick's tone colours the value lead and the
 * iconFace button. iconFace on a selection makes the trigger a
 * ui-icon-button, sized by size, with no value text or caret. A single
 * pick shows that row's icon and that row's label in the tooltip. A
 * multiple set keeps one glyph, the menu icon or list-checks, in
 * neutral ink, with the pick count on a decorative badge and the picked
 * labels in the tooltip. showValue draws the label beside the glyph,
 * leaves the tooltip off, and hides the count. An unsized host is
 * fit-content and keeps its content width in a flex, grid, or block
 * parent. fullwidth fills it. One hover pill per panel glides between
 * rows on the stretch clocks. A command menu's icon trigger centres its
 * glyph, and tooltip names it unless aria.label does. A name whose two
 * halves match is said once. Editable, native and inline ignore
 * iconFace. A filled slot then uses that composed aria-label instead of
 * aria-labelledby. A plain menu, and the entry and native faces, still
 * let aria.label replace the whole name. selection single writes value
 * and stamps each row as an option without copying the caller items.
 * selection multiple toggles liveValues and keeps values as the inbound
 * seed. deselectable defaults to false. When it is true, a second pick
 * of the current single value clears it. It stamps
 * aria-multiselectable, and stays open unless closeOnSelect is true. A
 * choice menu marks rows with a check column (checkMode) and holds its
 * close until a pick's new check has landed. Escape closes the menu
 * with focus back on its trigger, and so does a pick made while focus
 * is in the panel; focus a pick handler moved elsewhere stays there.
 * open defaults to false: true shows the panel, false hides it, and a
 * disabled control forces it false. The popover toggle writes it back.
 * An editable menu renders the input and the caret and omits the
 * trigger button. A plain menu renders the trigger and omits the input
 * and the caret. editable can change after connect. clearItems() sets
 * items to []. Null items are stored as []. An empty source closes a
 * non-inline panel. An emptied editable draft commits '' and emits
 * change even when forceSelection is set. Focus leaving the component
 * commits that draft and closes the panel. The editable caret and clear
 * button are not tab stops. The plain face's clear button stays
 * tabbable. native, default false, draws a real select instead of the
 * trigger when the menu is a single selection that is not editable, not
 * inline, and still shows its trigger. The panel does not open. An item
 * with value '' is an ordinary option. Host focus lands on the face. A
 * popup builds its head, its scroller (the hover pill, the empty copy
 * and the rows pane), its search and its select-all on the first open.
 * fillPanel() builds them from openSurface, from the surface's
 * beforetoggle on a popovertarget press, and from the context menu's
 * openAtPointer. The surface and the live region stay built, because
 * the surface is the popover a native trigger opens. An inline menu
 * builds those parts at connect. warmPanel preloads the row class and
 * the pane at connect. An open whose parts are still mounting waits for
 * them before the reveal. A close before that reveal emits no close and
 * clears revealQuiet and keepFocus. The clear control is built while it
 * shows, and kept for the next time it shows.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-menu .state.text=${'Sort'} .state.items=${[
 *     { label: 'Newest first', value: 'newest', checkable: true, checked: true },
 *     { label: 'Name', value: 'name', checkable: true },
 *   ]} @menu:select=${this.onSort}></ui-menu>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIMenu } from './index.js';
 *   const host = new UIMenu({ text: 'Actions', items: [{ label: 'Rename', value: 'rename' }] });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * menu:select { value:string, item:object, index:number, href:string, path:Array }
 * menu:action { id:string, value:string, item:object, index:number }
 * menu:change { value:string, item:object }
 * menu:open
 * menu:close
 * menu:focus
 * menu:blur
 * menu:filter { value:string }
 * menu:load { first:number, last:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-select
 * ui-icon-menu
 * ui-overlay-badge
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon-button/index.js';
import 'uwc/icon/index.js';
import 'uwc/invert-arrow/index.js';
import 'uwc/overlay-badge/index.js';
import 'uwc/search-input/index.js';
import 'uwc/spinner/index.js';
import {
	componentHTML, focusControl, FormControl, GlidePill, scrollTimelines, SlotText,
} from 'uwc';
import {
	assign,
	isArray,
	isFunction,
	isPlainObject,
	queueAsyncError,
} from 'uwc/core/utilities.js';
import { UIMenuItem } from 'uwc/menu-item/index.js';
import * as commitTopic from './commit.js';
import * as entryTopic from './entry.js';
import * as focusTopic from './focus.js';
import * as itemTopic from './items.js';
import { UIMenuPane } from './menu-pane.js';
import * as namingTopic from './naming.js';
import * as navigationTopic from './navigation.js';
import * as revealTopic from './reveal.js';
import * as selectionTopic from './selection.js';
import * as submenusTopic from './submenus.js';
import * as surfaceTopic from './surface.js';
const {
	copyValues,
	findLeafByValue,
	leafPathByValue,
	itemAtValuePath,
	itemHasChildren,
	itemHasLead,
	itemLabel,
	itemsHaveLeads,
	levelHasGroups,
	rowKey,
	...itemMethods
} = itemTopic;
const {
	FILTER_FIELDS,
	...entryMethods
} = entryTopic;
/*
 * Row classes whose styles a menu has started warming. One warm per class,
 * not one per menu: a board connects a menu on every card.
 */
const warmedRowClasses = new WeakSet();
export class UIMenu extends FormControl {
	static url = import.meta.url;
	static styles = {
		glidePill: '../../core/indicator/glide-pill.css',
		popoverMotion: '../../core/dom/popover-motion.css',
		menuSurface: './menu-surface.css',
		menuCaption: './menu-caption.css',
		menu: './index.css',
		rail: '../../core/dom/rail.css',
	};
	/*
	 * Row constructor for list(). A subclass that paints its own option
	 * sets this to its UIMenuItem subclass and keeps this render.
	 */
	static rowClass = UIMenuItem;
	// Whether the engine runs the scroll timeline scrollFade rides. A static, so a test can set it.
	static scrollTimelines = scrollTimelines;
	static state = {
		items: [],
		/*
		 * Forwarded onto ui-menu-pane. stack is the column. columns is the
		 * grid, sized by columnCount. There is no third layout.
		 */
		layout: 'stack',
		columnCount: 0,
		/*
		 * Caption beside the button. Empty hides it. The button's own words
		 * are text, read through triggerText(). Light-DOM text in the
		 * default slot is that face instead. A selection uses this caption
		 * as the accessible-name prefix, and the trigger words only when
		 * the caption is empty.
		 */
		label: '',
		/* Author screen-reader attributes. Owned keys stay on the faces. */
		aria: {},
		text: 'Menu',
		// none is a command menu. single is one value. multiple toggles values.
		selection: 'none',
		/*
		 * Inbound multiple seed. A parent binding re-applies this array.
		 * Picks never write it. liveValues is the set the menu shows.
		 */
		values: [],
		liveValues: [],
		/*
		 * Inbound path seed for a single nested selection. Ancestor values,
		 * root first, leaf last. A parent binding re-applies this array.
		 * A pick never writes it. livePath is the path the menu shows.
		 */
		path: [],
		livePath: [],
		/*
		 * comma joins multiple labels. chip paints chips and hides that join.
		 * leaf and path are single nested faces: leaf is the picked row,
		 * path joins the labels with ' / '. In single mode comma reads as
		 * leaf. chip applies only while multiple. path and leaf apply only
		 * while single.
		 */
		display: 'comma',
		selectAllText: 'Select all',
		// The Select all row's words once every visible option is picked: a press then clears them. Empty keeps selectAllText.
		clearAllText: 'Clear all',
		selectedItemsText: '{0} items selected',
		// null shows every label. A count past this collapses to selectedItemsText.
		maxSelectedLabels: null,
		// null does not cap. Extra rows disable once the set reaches it.
		selectionLimit: null,
		// Header checkbox while multiple. false hides it.
		showToggleAll: true,
		/*
		 * A clear-all icon button on the end of the Select all row, while that
		 * row shows: it clears every pick, the ones the filter hides included.
		 * false leaves it out.
		 */
		showClearAll: true,
		/*
		 * '' keeps the rows in the order the items give. label orders them A to
		 * Z by label, numbers by value and case aside, within each run between
		 * separators and headings, a group's own rows too. The caller's array
		 * keeps its order: the menu orders a copy.
		 */
		sort: '',
		// True while the face's clear motion plays. The menu writes it.
		clearing: false,
		placeholder: 'Select…',
		/*
		 * The selection face is a text input. Typing writes filterValue
		 * through the same keep-test as the panel search, and emits
		 * <feature>:input. Enter picks the cursor row. With no cursor,
		 * an exact label match picks that option. Otherwise
		 * forceSelection restores the committed label, or the typed
		 * text is stored. An emptied draft commits value ''. Blur uses
		 * that same commit. Focus stays in
		 * the input. The cursor is data-roving on the row, because
		 * aria-activedescendant cannot cross the item shadow.
		 */
		editable: false,
		/*
		 * Editable commit when the draft is not exactly one option
		 * label. True restores the committed label and emits nothing.
		 * False stores the typed text. An emptied draft commits ''
		 * in either mode. An exact label match picks that option.
		 */
		forceSelection: false,
		// The input text. A pick shows the row label. Free text shows the value.
		entry: '',
		// '' | compact (chip) | text (quiet until hover or open) | filled.
		variant: '',
		/*
		 * '' | xs | sm | lg. Empty is the md text control. A text
		 * trigger reads --control-size for that size, and
		 * --menu-trigger-hit replaces it. An icon trigger keeps its
		 * own step: xs 1.75rem, sm 2rem, empty 2.75rem, lg 3.25rem.
		 * A coarse pointer floors the icon box at 44px.
		 */
		size: '',
		// aria-invalid and a danger outline on the trigger.
		invalid: false,
		// The host fills its container. A sized host sizes the field. An icon trigger keeps the hit box.
		fullwidth: false,
		/*
		 * adaptive: the trigger hugs the current selection. fixed: hidden
		 * sizers, including the placeholder, hold the widest label.
		 */
		sizing: 'adaptive',
		// The fixed sizing's hidden labels. Empty while adaptive or not a select.
		sizers: [],
		// Event prefix. A preset names its own so menu:select does not leak.
		feature: 'menu',
		// Which viewport side the panel opens from (bottom | top | left | right).
		side: 'bottom',
		/*
		 * Cross-axis alignment under the trigger: start | center | end.
		 * Empty is auto: start in selection mode, center otherwise.
		 */
		align: '',
		offset: 6,
		/*
		 * Grow the trigger to the dropdown's content width so button + panel read as one
		 * block (edges flush under the center placement). `min-` sizing, so a trigger
		 * whose own label is wider is never clipped. Off = natural trigger width.
		 */
		matchWidth: false,
		/*
		 * Close when the pointer leaves the trigger+panel region (the dropdown default).
		 * ui-context-menu opts out — a cursor-summoned menu must persist until pick / Esc,
		 * not vanish on a stray drift.
		 */
		closeOnLeave: true,
		// Close when the page (or any ancestor scroll root) scrolls. Shared
		// HideOnScroll util — menubar/nav-section also use it.
		closeOnScroll: true,
		/*
		 * null follows the mode: multiple stays open, every other mode
		 * closes. true or false is the author's choice. A nested menu
		 * copies this value, so null lets that menu resolve its own mode.
		 */
		closeOnSelect: null,
		/*
		 * A second pick of the current single value clears it. Multiple
		 * already toggles, so this does not apply there. Default false:
		 * a select stays selected.
		 */
		deselectable: false,
		/*
		 * false draws no button. show() and showFrom(anchor) open the
		 * panel, and a close returns focus to that anchor.
		 */
		showTrigger: true,
		/*
		 * A real <select> instead of the trigger. It applies only to a
		 * single selection that is not editable, not inline, and still
		 * shows its trigger. Phones keep the OS picker. Every other
		 * mode ignores the flag. nativeItems is the face's own list,
		 * rebuilt from items, so the row spot stays list('items').
		 */
		native: false,
		nativeItems: [],
		/*
		 * The panel stays in the page: no popover, no trigger, and no
		 * close on leave, scroll, or pick. It is one tab stop.
		 */
		inline: false,
		/*
		 * The popover writes this from handleToggle. true shows the
		 * panel. false hides it. A disabled control forces it false.
		 */
		open: false,
		// Chevron on a row that has items. Logical: the glyph flips in RTL.
		submenuIcon: 'chevron-right',
		// Hover open waits this long. A popover allows it once open. An inline menu waits for a click or a key.
		submenuDelay: 150,
		/*
		 * auto follows the viewport: inline accordion below submenuBreakpoint,
		 * flyout at that bucket and above. flyout and inline are fixed.
		 * Nested menus inherit both, plus the resolved inline flag.
		 */
		submenuMode: 'auto',
		submenuBreakpoint: 'md',
		/*
		 * How a choice menu marks its check column. The row's own icon,
		 * leadText and activeIcon stay in the lead column and are not this.
		 *   auto   (default) a menu with any checkable / checked / active row
		 *          is a choice menu. Checkbox rows (checkable, checked) show an
		 *          idle circle; rows picked by `active` (a current location,
		 *          like nav) show nothing until picked.
		 *   always every row shows the idle glyph, circle by default.
		 *   active only the picked row shows a glyph.
		 *   none   no selection glyphs; the picked row is marked by its style.
		 * In a choice menu every row keeps the check column, so a check landing
		 * never shifts a label. A panel whose rows only open submenus reserves
		 * nothing under auto. A leaf, or a mix of leaves and groups, keeps it.
		 * always, active and none still win. A flat list is unchanged.
		 * A menu with no selectable row (Cut/Copy/Paste) reserves nothing.
		 */
		checkMode: 'auto',
		/*
		 * Idle check glyph. Given, it shows on every row (it implies always).
		 * `activeCheckIcon` is the picked row's glyph, check by default.
		 */
		checkIcon: '',
		activeCheckIcon: '',
		/*
		 * The picked check is the idle circle, filled, instead of a second
		 * glyph. Only an idle circle takes it; any other idle glyph still
		 * uses activeCheckIcon.
		 */
		activeCheckFilled: false,
		/*
		 * start places the check column before the row's own lead icon.
		 * end places it after the row's own end icon.
		 */
		checkPosition: 'start',
		/*
		 * Trigger icon. When set, a command menu is icon-only (the label
		 * remains the accessible name). On a selection it paints ahead of
		 * the value and does not square the trigger. Empty = no glyph.
		 */
		icon: '',
		/*
		 * Hover label for the icon trigger of a command menu. It names the
		 * trigger too, unless aria.label does. Empty = no tooltip.
		 */
		tooltip: '',
		/*
		 * Single-selection trigger is only the picked row's icon. The row
		 * label is the tooltip and stays the accessible name. The value
		 * text and the caret stay hidden. showValue draws that label
		 * beside the glyph and leaves the tooltip off. Editable, native
		 * and inline ignore it. ui-icon-menu turns this on.
		 */
		iconFace: false,
		// Beside the iconFace glyph. Off keeps the icon-only trigger.
		showValue: false,
		/*
		 * The iconFace glyph's motion recipe, ui-icon's animated key: it
		 * plays under a pointer and eases back as the pointer leaves.
		 * Empty = still.
		 */
		iconAnimated: '',
		/*
		 * The iconFace glyph's swap preset, forwarded to ui-icon. Empty is
		 * the house cross-fade. spring is the spin. ui-icon-menu sets spring.
		 */
		iconSwap: '',
		/*
		 * A pointer open leaves the panel unhighlighted. true focuses the
		 * selected row, or the first row, as the panel opens. A keyboard
		 * open focuses a row either way.
		 */
		autoOptionFocus: false,
		/*
		 * Arrow, Home, End, Page and type-ahead write the selection while
		 * the panel is open. The pick event still waits for Enter or click.
		 */
		selectOnFocus: false,
		// Hover moves the roving focus. false leaves that to the keys.
		focusOnHover: true,
		/*
		 * In selection mode the picked row keeps a tint. false leaves it
		 * plain until hover or focus. The tint is --menu-option-selected.
		 */
		highlightSelected: true,
		/*
		 * Panel search. The field is ui-search-input. Rows stay on filter():
		 * the keep-test reads filterValue, and a change calls refreshView.
		 */
		filter: false,
		filterValue: '',
		filterPlaceholder: 'Search…',
		// contains | startsWith | endsWith. Anything else is contains.
		filterMatchMode: 'contains',
		filterFields: FILTER_FIELDS,
		// Passed to toLocaleLowerCase. Empty uses the runtime locale.
		filterLocale: '',
		resetFilterOnHide: true,
		// Pointer open focuses the filter instead of a row.
		autoFilterFocus: false,
		emptyMessage: 'No available options',
		emptyFilterMessage: 'No results found',
		// A filter miss uses emptyMessage instead of emptyFilterMessage.
		filterUsesEmptyMessage: false,
		filterMessage: '{0} results are available',
		selectionMessage: '{0} items selected',
		emptySelectionMessage: 'No selected item',
		/*
		 * Runtime. Select all or Cmd+A changed the picks since the last query
		 * edit, so the live region reads the picked count, not the result count.
		 */
		announcePicks: false,
		// Clear control in the trigger while a selection value is set.
		showClear: false,
		// Spinner (or loadingIcon) replaces the caret. Rows still render.
		loading: false,
		// Panel max block size. scrollHeight is an Element property.
		maxHeight: '14rem',
		/*
		 * Fade the list's scrolling edges with the shared adaptive fade: no
		 * fade at the edge the list rests on, fading in as it scrolls away.
		 */
		scrollFade: false,
		// Glyph names. Empty keeps the invert arrow, x, and ui-spinner.
		caretIcon: '',
		clearIcon: '',
		// Empty names the clear control Clear.
		clearText: '',
		loadingIcon: '',
		// virtual is read on the first render only. estimatedHeight is px.
		virtual: null,
	};
	/*
	 * reflectViewport owns the one viewport:change subscription. A resize
	 * across submenuBreakpoint switches auto between flyout and accordion.
	 */
	applyViewportBucket() {
		super.applyViewportBucket();
		this.syncSubmenuPresentation();
	}
	onDisconnect() {
		this.disarmOutsidePress();
		this.syncMenuLayer();
		this.hideHoverPill();
	}
	/**
	 * A selection joins the form. A command menu does not.
	 * @returns {boolean} Whether this menu publishes.
	 */
	isFormControl() {
		return this.isSelection();
	}
	/**
	 * A command menu is never filled, even when value is set.
	 * @returns {boolean} Whether the selection model is filled.
	 */
	isFilled() {
		if (this.isSelection() !== true) {
			return false;
		}
		return super.isFilled();
	}
	/**
	 * Multiple returns the live set. Single returns state.value.
	 * @returns {*|Array} The model.
	 */
	readValue() {
		if (this.isMultiple()) {
			return this.selectedValues();
		}
		return this.state.value;
	}
	/**
	 * Silent. A user pick emits through writeValues or commitValue.
	 * @param {*} next - The next model.
	 * @returns {void}
	 */
	writeValue(next) {
		if (this.isMultiple()) {
			this.assignValues(isArray(next) ? next : []);
			return;
		}
		if (next === null || next === undefined) {
			this.state.value = '';
			return;
		}
		this.state.value = next;
	}
	/**
	 * Multiple stores the live set. Single also stores the path.
	 * A platform restore is the string or the FormData, not this object.
	 * @returns {*|Array} The snapshot.
	 */
	formState() {
		if (this.isMultiple()) {
			return copyValues(this.selectedValues());
		}
		return {
			value: this.state.value ?? '',
			path: copyValues(this.selectedPath()),
		};
	}
	/**
	 * A single snapshot restores the path. A string restore does not.
	 * @param {*} state - The snapshot, a string, or a FormData.
	 * @returns {void}
	 */
	restoreFormState(state) {
		if (this.isMultiple()) {
			if (state instanceof FormData) {
				this.assignValues(state.getAll(this.state.name));
				return;
			}
			this.assignValues(copyValues(isArray(state) ? state : []));
			return;
		}
		if (isPlainObject(state)) {
			this.state.livePath = copyValues(state.path);
			this.writeValue(state.value);
			return;
		}
		this.writeValue(state);
	}
	/**
	 * Please select an item.
	 * @returns {string} The valueMissing message.
	 */
	missingMessage() {
		return 'Please select an item.';
	}
	/**
	 * The trigger, the editable input, or the native select.
	 * @returns {Element|null} The face that can take the bubble.
	 */
	validityAnchor() {
		return this.faceElement();
	}
	/**
	 * Inert while the author or the form has disabled the control.
	 * @returns {void}
	 */
	reflectBlocked() {
		this.toggleAttribute('inert', this.controlDisabled());
	}
	/**
	 * Warm the row and pane styles while the panel waits for its first open,
	 * so the rows that open builds draw before its toggle reveals the panel.
	 * @returns {void}
	 */
	warmPanel() {
		const rowClass = this.constructor.rowClass;
		if (warmedRowClasses.has(rowClass)) {
			return;
		}
		warmedRowClasses.add(rowClass);
		rowClass.preload().catch(queueAsyncError);
		UIMenuPane.preload().catch(queueAsyncError);
	}
	onConnect() {
		super.onConnect();
		this.warmPanel();
		this.observe([
			'items',
			'sort',
		], this.syncSortedItems, {
			immediate: true,
		});
		this.observe('inline', this.fillInlinePanel, {
			immediate: true,
		});
		this.seedLiveValues();
		this.seedLivePath();
		this.alignPathToValue();
		this.captureResetValue();
		this.observe('values', this.adoptInboundValues);
		this.observe('path', this.adoptInboundPath);
		this.observe([
			'value',
			'items',
		], this.alignPathToValue);
		this.normalizeItems();
		this.observe('items', this.normalizeItems);
		this.adoptHostRow();
		this.submenuModeLive = true;
		this.reflectViewport();
		this.observe([
			'submenuMode',
			'submenuBreakpoint',
		], this.syncSubmenuPresentation);
		this.observe([
			'items',
			'value',
			'liveValues',
			'selection',
			'selectionLimit',
			'placeholder',
			'sizing',
			'checkIcon',
			'activeCheckIcon',
			'activeCheckFilled',
			'checkMode',
			'checkPosition',
			'highlightSelected',
			'livePath',
			'display',
		], this.syncTreeRows);
		this.observe([
			'fullwidth',
			'invalid',
			'variant',
			'size',
		], this.reflectChrome);
		this.observe('filterValue', this.syncFilter);
		this.observe([
			'filter',
			'filterMatchMode',
			'filterFields',
			'filterLocale',
		], this.refreshFilteredRows);
		this.observe([
			'items',
			'filterValue',
		], this.relightPill);
		this.syncRows();
		this.reflectChrome();
		this.observe([
			'liveValues',
			'selection',
			'editable',
			'native',
		], this.syncFormControl);
		this.observe([
			'disabled',
			'formDisabled',
		], this.reflectBlocked, {
			immediate: true,
		});
		this.on('focusin', this.handleFocusIn);
		this.on('focusout', this.handleFocusOut);
		this.observe('inline', this.reflectInline, {
			immediate: true,
		});
		this.observe('open', this.syncOpenFlag);
		this.observe([
			'items',
			'native',
			'selection',
			'editable',
			'inline',
			'showTrigger',
		], this.syncNativeItems);
		this.syncNativeItems();
		this.observeAsync([
			'value',
			'items',
		], this.syncNativeValue);
		this.observe([
			'value',
			'items',
			'editable',
			'selection',
		], this.syncEntryFromValue);
		this.syncFormControl();
		this.syncEntryFromValue();
	}
	onRendered() {
		/*
		 * The virtual window belongs to the row spot. A native option
		 * list never carries rowState, so it cannot take the callback.
		 */
		const spots = this.list('items')?.spots;
		if (spots) {
			const spotCount = spots.length;
			for (let index = 0; index < spotCount; index += 1) {
				const spot = spots[index];
				if (isFunction(spot?.rowState)) {
					spot.onVirtualWindow = this.emitLoadRange;
				}
			}
		}
		this.reflectInline();
		this.adoptHostRow();
		this.takeInlineFocus();
		if (!this.isInline() && this.pendingShow && !this.isOpen()) {
			this.openSurface();
		}
		/*
		 * The slot is in the shadow now. A patch pass skips this hook;
		 * the slot's slotchange covers a later assignment.
		 */
		this.slotText.sync(this.refs.label_slot);
		this.handleTriggerSlot({
			target: this.refs.trigger_slot,
		});
		/*
		 * Only an explicit open flag shows from here. show() can have the
		 * popover open before its toggle writes state.open, and a submenu's
		 * first onRendered lands in that gap. Applying the default false
		 * would close it in the same turn.
		 */
		if (this.state.open === true) {
			this.syncOpenFlag();
		}
		this.syncNativeValue();
		this.syncMenuLayer();
	}
	/*
	 * Light-DOM text is the trigger face. The first sync is onRendered.
	 * slotchange follows a later assignment. A disconnected slot is ignored.
	 */
	slotText = new SlotText(this);
	/* True once slot=trigger has content. Text must not rename that face. */
	triggerFaceSlotted = false;
	// Tracks the keyboard-focused item; NOT reactive (open/close must not re-render
	// the panel, which would tear down the live native popover).
	activeIndex = -1;
	/*
	 * The hover pill's controller and the row it lit. Not reactive: the pill
	 * moves by its own custom properties, never a render.
	 */
	hoverGlide = new GlidePill();
	pillRow = null;
	// Type-ahead. Not reactive: a key must not re-render the open panel.
	typeBuffer = '';
	typeStamp = 0;
	typeCycle = false;
	typeTimer = null;
	// handleToggle consumes this once the panel is actually open.
	pendingFocus = '';
	/*
	 * True once the panel holds its scroller, rows, search and select-all: from
	 * its first open, or from connect for an inline panel. Not reactive:
	 * fillPanel sets it and forces the full render.
	 */
	panelBuilt = false;
	// Every toggle takes the next turn, so a reveal still waiting on its rows drops after a newer one.
	openTurn = 0;
	// True from the reveal of an open to its close, which emits close only then.
	panelRevealed = false;
	// True from a close until its leave ends or the next open: the filter and the pill reset then.
	closeResetPending = false;
	// True while focus sits inside this menu, trigger or row.
	focusInside = false;
	/*
	 * The row that hosts this menu, when this menu is a submenu.
	 * A submenu does not emit its own feature events.
	 */
	hostRow = null;
	// The outermost menu. Set once on connect so a deep level does not walk.
	menuRoot = null;
	// Bumps when the panel closes so a path reveal in flight stops.
	pathToken = 0;
	// 'selected' or 'last' while a keyboard open is revealing a nested value.
	revealIntent = '';
	// A path reveal opened this panel. Do not move focus while it shows.
	revealQuiet = false;
	/*
	 * Pointer-open of a submenu must not move focus. Keyboard open leaves
	 * this false and sets pendingFocus to first.
	 */
	keepFocus = false;
	// show() ran before the panel existed. onRendered opens once it does.
	pendingShow = false;
	// Counts open requests, so a close waiting on a check swap can tell that one came after its pick.
	openGeneration = 0;
	/*
	 * The event command receives. A pointer pick stores the menu-item:select
	 * event. A keyboard pick stores the keydown. The payload never carries it.
	 */
	pickEvent = null;
	/*
	 * True from pointerdown to pointerup on an anchor that sits outside
	 * the popover. Light-dismiss hides the panel on that pointerdown.
	 * Split-button's caret and a submenu row share this flag.
	 */
	anchorPointerDown = false;
	// The panel was open at pointerdown, so the following click must not reopen it.
	anchorWasOpen = false;
	// One policy object for every submenu row. A fresh object each row re-renders the list.
	submenuPolicyCache = null;
	// True after onConnect, so a subclass that never calls super does not sync.
	submenuModeLive = false;
	// Last mode/breakpoint/accordion stamp. Empty until the first sync.
	submenuPresentKey = '';
	// Set size for the current items and filter. Positions are 1-based, 0 when the row is out.
	rowSetSize = 0;
	rowPosInSet = null;
	rowPosItems = null;
	rowPosKey = '';
	rowPosDirty = true;
	// The editable face has uncommitted text. Not reactive.
	entryDirty = false;
	// True while showPopover may move focus. Blur must not commit yet.
	entryHold = false;
	// The live document pointermove subscription while open (null when closed), and
	// whether the pointer has entered the region yet — both NON-reactive.
	leaveEntry = null;
	pointerArmed = false;
	// Set when a popover opens, or when an inline menu is clicked or keyed.
	hoverEngaged = false;
	/*
	 * A pinned panel: it stays open when the pointer leaves it. A subclass
	 * sets this when a press or a key opens the panel and leaves it false for
	 * a hover open (ui-split-button, ui-nav-section). Every close clears it.
	 * Not reactive.
	 */
	menuLatched = false;
	hoverIndex = -1;
	lastPointerX = null;
	lastPointerY = null;
	surfaceScrollEntry = null;
	// Document pointerdown on an inline root while a flyout is open. Null otherwise.
	outsideEntry = null;
	/**
	 * Host focus, a label, and the form land on the face. The host
	 * itself is outside the shadow, so focus would otherwise stop there.
	 * @param {FocusOptions} [options] - Native focus options.
	 * @returns {void}
	 */
	focus(options) {
		focusControl(this, this.faceElement(), options);
	}
	/**
	 * The Select all row. Absent unless this menu is multiple and the author
	 * left showToggleAll on. Once every visible option is picked its words
	 * read clearAllText, and a press clears them. It is a button named by the
	 * words it shows: the glyph mirrors the rows' check column, the rows carry
	 * each pick, and the live region reads the count. Both words share one
	 * cell, so the row keeps its width as they cross-fade.
	 * @returns {HTMLElement|string} The button, or nothing.
	 */
	toggleAllFace() {
		if (!this.isMultiple() || this.state.showToggleAll !== true) {
			return '';
		}
		return this.htmlElement`
			<div class="menu-toggle-all-row" data-direction="row" data-align="center" data-gap="2xs">
				<button #toggle_all type="button" class="menu-toggle-all" data-direction="row" data-align="center" data-gap="sm"
					data-picked=${this.toggleAllChecked}
					?disabled=${this.controlDisabled}
					@click=${this.handleToggleAll}>
					${this.toggleAllGlyphPart()}
					<span class="menu-toggle-all-words">
						<span class="menu-toggle-all-select">${this.state.selectAllText}</span>
						<span class="menu-toggle-all-clear">${this.clearAllWords}</span>
					</span>
				</button>
				${this.clearAllPart}
			</div>
		`;
	}
	/**
	 * The clear-all icon button on the end of the Select all row, while
	 * showClearAll is on. It rests while nothing is picked.
	 * @returns {HTMLElement|string} The button, or nothing.
	 */
	clearAllPart() {
		if (this.state.showClearAll !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button #clear_all class="menu-clear-all"
				.state.icon=${'list-x'}
				.state.size=${'xs'}
				.state.iconSize=${'sm'}
				.state.tone=${'muted'}
				.state.tooltip=${this.state.clearAllText}
				.state.disabled=${this.clearAllDisabled}
				@icon-button:click=${this.handleClearAll}></ui-icon-button>
		`;
	}
	/**
	 * The Select all glyph, in the DOM only while the rows draw a check column.
	 * Called, not bare: the check policy reads the root menu, which is a field.
	 * @returns {HTMLElement|string} The icon, or nothing.
	 */
	toggleAllGlyphPart() {
		if (this.hideToggleAllGlyph()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon class="menu-toggle-all-check" aria-hidden="true"
				.state.name=${this.toggleAllGlyph}
				.state.filled=${this.toggleAllFilled}
				.state.size=${'sm'}
				.state.swap=${'spring'}></ui-icon>
		`;
	}
	/**
	 * The button face. An editable menu does not render it. The trigger and its
	 * label stay hidden attributes. The trigger is keep:focus: it holds focus and
	 * is the popover invoker, and focus.js, surface.js and the anchor code read
	 * refs.trigger. The label is keep:slot: it wraps the slot whose slotchange sets
	 * the flag that names the trigger, and its id menu_face is in aria-labelledby,
	 * where a hidden span still names and an absent one does not.
	 * @returns {HTMLElement|string} The trigger, or nothing.
	 */
	triggerFace() {
		if (this.isEditable() || this.isNative()) {
			return '';
		}
		if (this.iconFaceOn()) {
			return this.iconTriggerFace();
		}
		return this.htmlElement`
			<button #trigger class="menu-trigger" data-direction="row" data-inline data-align="center" data-gap="sm" part="trigger" type="button"
				role=${this.triggerRole}
				?hidden=${this.hideTrigger}
				?data-icon=${this.showIconTrigger}
				?data-invalid=${this.state.invalid}
				tooltip=${this.triggerTip}
				aria=${this.triggerAria()}
				popovertarget="menu-pop"
				?disabled=${this.controlDisabled}
				@keydown=${this.handleKey}>
				<slot name="trigger" #trigger_slot @slotchange=${this.handleTriggerSlot}>
					${this.triggerIconPart}
					<span class="menu-trigger-label" id="menu_face" ?hidden=${this.hideTriggerLabel()}>${this.faceText()}<slot #label_slot @slotchange=${this.handleLabelSlot}></slot></span>
					${this.valueLeadPart}
					${this.valueSlotPart}
					${this.caretCluster}
				</slot>
			</button>
		`;
	}
	// Each part below is in the DOM only while its condition holds, and each condition reads state alone.
	triggerIconPart() {
		if (this.hideTriggerIcon()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="menu-trigger-icon" .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>`;
	}
	valueLeadPart() {
		if (this.hideSelectionLead()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="menu-value-lead" ?data-reserved=${this.reserveValueLead} .state.name=${this.triggerIcon} .state.text=${this.triggerLeadText} .state.tone=${this.triggerIconTone} .state.size=${'sm'}></ui-icon>`;
	}
	/*
	 * The value words keep their ?hidden span inside: the trigger's aria-labelledby
	 * names menu_value, and a hidden span still names where an absent one does not.
	 */
	valueSlotPart() {
		if (this.hideSelectionValue()) {
			return '';
		}
		return this.htmlElement`
			<span class="menu-value-slot">
				<slot name="value">
					<span class="menu-value">${this.list('sizers', this.sizerCell)}<span #value_current class="menu-value-current truncate" id="menu_value" ?hidden=${this.hideCommaValue} ?data-placeholder=${this.isPlaceholder}>${this.selectedLabel}</span></span>
				</slot>
			</span>
		`;
	}
	captionPart() {
		if (!this.state.label) {
			return '';
		}
		return this.htmlElement`<span class="menu-caption" id="menu_caption">${this.state.label}</span>`;
	}
	/*
	 * Called, not bare: the count walks each row's own visible flag, which a
	 * filter refresh changes without writing state.
	 */
	emptyPart() {
		if (this.hideEmpty()) {
			return '';
		}
		return this.htmlElement`
			<div class="menu-empty">
				<slot name="empty">${this.emptyText}</slot>
			</div>
		`;
	}
	/**
	 * The iconFace trigger is a ui-icon-button, so the menu's size is the icon
	 * button's own size step, and its hover, focus and disabled looks are the
	 * icon button's. It is not the popover invoker: a press toggles the panel,
	 * and the press that light-dismissed an open panel leaves it closed. On a
	 * multiple selection the badge over its corner counts the picks. The icon
	 * button stays a hidden attribute (keep:focus): it is the focus and popover
	 * target that refs.trigger answers.
	 * @returns {HTMLElement} The icon button in its badge.
	 */
	iconTriggerFace() {
		return this.htmlElement`
			<ui-overlay-badge class="menu-icon-badge"
				.state.label=${this.iconFaceCount}
				.state.size=${'sm'}
				.state.pulseOnChange=${true}
				.state.decorative=${true}>
				<ui-icon-button #trigger class="menu-icon-trigger" part="trigger"
					?hidden=${this.hideTrigger}
					.state.icon=${this.iconTriggerName}
					.state.tone=${this.iconTriggerTone}
					.state.animated=${this.iconTriggerAnimated}
					.state.swap=${this.iconTriggerSwap}
					.state.size=${this.iconTriggerSize}
					.state.text=${this.iconFaceWords}
					.state.tooltip=${this.iconFaceTip}
					.state.aria=${this.triggerAria}
					.state.expanded=${this.openFlagText}
					.state.hasPopup=${this.popupKind}
					.state.disabled=${this.controlDisabled}
					@pointerdown=${this.noteAnchorPointerDown}
					@pointerup=${this.noteAnchorPointerUp}
					@icon-button:click=${this.handleIconTrigger}
					@keydown=${this.handleKey}></ui-icon-button>
			</ui-overlay-badge>
		`;
	}
	/**
	 * The text face. A plain menu does not render it.
	 * @returns {HTMLElement|string} The input, or nothing.
	 */
	entryFace() {
		if (!this.isEditable()) {
			return '';
		}
		return this.htmlElement`
			<input #entry class="menu-trigger menu-entry" type="text" dir="auto" autocomplete="off"
				?data-invalid=${this.state.invalid}
				?disabled=${this.controlDisabled}
				role="combobox"
				aria-autocomplete="list"
				aria=${this.entryAria()}
				placeholder=${this.state.placeholder}
				$value="entry"
				@input=${this.handleEntryInput}
				@keydown=${this.handleEntryKey}
				@blur=${this.handleEntryBlur}>
		`;
	}
	/**
	 * The caret control beside the text face. A plain menu does not render it.
	 * @returns {HTMLElement|string} The caret button, or nothing.
	 */
	caretHit() {
		if (!this.isEditable()) {
			return '';
		}
		return this.htmlElement`
			<button #caret type="button" class="menu-caret-hit" tabindex="-1" aria-label="Toggle" aria-expanded="false"
				?disabled=${this.controlDisabled}
				@mousedown=${this.keepEntryFocus}
				@click=${this.handleCaretToggle}>
				${this.caretCluster}
			</button>
		`;
	}
	/**
	 * The placeholder lead. Blank when the placeholder is empty.
	 * Omitted when a row already uses value ''. The option stays a hidden
	 * attribute (keep:native): a native select picks its selected option from the
	 * option list, so a placeholder option that came and went would change it.
	 * @returns {HTMLElement|string} The lead option, or nothing.
	 */
	nativeLead() {
		if (this.hasEmptyOption()) {
			return '';
		}
		return this.htmlElement`<option value="" disabled ?hidden=${this.hideNativeLead()}>${this.state.placeholder || ''}</option>`;
	}
	/**
	 * One native option. The index is the items index, stored on the
	 * row, because the list index is the native list's own.
	 * @param {{index: number, item: object}} row - Option and its source index.
	 * @returns {object} The option template.
	 */
	nativeOption(row) {
		const item = row.item;
		/*
		 * An empty interpolation drops the attribute, and an option
		 * with no value uses its label. The blank row must stay value="".
		 */
		if (item.value === '') {
			return componentHTML`<option data-index=${row.index} value="" ?disabled=${item.disabled}>${itemLabel(item)}</option>`;
		}
		return componentHTML`<option data-index=${row.index} value=${item.value} ?disabled=${item.disabled}>${itemLabel(item)}</option>`;
	}
	/**
	 * Key for a native option. The items index, so a filter of the
	 * source does not renumber it.
	 * @param {{index: number}} row - Option row.
	 * @returns {number} The items index.
	 */
	nativeOptionKey(row) {
		return row.index;
	}
	/**
	 * The native face. A plain or editable menu does not render it.
	 * Options are the select's only content, so the spot elides onto it.
	 * @returns {HTMLElement|string} The select, or nothing.
	 */
	nativeFace() {
		if (!this.isNative()) {
			return '';
		}
		return this.htmlElement`<select #native class="menu-trigger menu-native" ?data-invalid=${this.state.invalid} ?disabled=${this.controlDisabled} aria=${this.nativeAria()} @change=${this.handleNativeChange}>${this.nativeLead()}${this.list('nativeItems', this.nativeOption, {
			keyFn: this.nativeOptionKey,
		})}</select>`;
	}
	/**
	 * Panel rows. The native face creates none.
	 * @returns {object|string} The filtered row list, or nothing.
	 */
	menuRows() {
		if (this.isNative()) {
			return '';
		}
		return this.filter('items', this.constructor.rowClass, this.keepFilteredItem, {
			keyFn: rowKey,
			rowState: this.rowState,
			virtual: this.virtualConfig(),
		});
	}
	/**
	 * The face. A variant overrides this instead of render(). One root,
	 * because htmlElement cannot return sibling nodes. The face stays a hidden
	 * attribute (keep:ref): it holds #control, which focus.js and the rail code
	 * read, and subclasses override this method.
	 * @returns {HTMLElement} The face.
	 */
	menuFace() {
		return this.htmlElement`
			<div class="menu-face" data-direction="row" data-inline data-align="center" data-gap="xs"
				?data-clearing=${this.state.clearing}
				data-variant=${this.variantAttr}
				data-size=${this.sizeAttr}
				?hidden=${this.hideFace}
				?data-disabled=${this.controlDisabled}
				?data-selection=${this.isSelection}>
				${this.captionPart}
				<div #control class=${this.controlClass} data-direction="row" data-inline data-align=${this.controlAlign}>
					${this.selectionChips()}
					${this.triggerFace()}
					${this.entryFace()}
					${this.caretHit()}
					${this.nativeFace()}
					${this.clearFace}
				</div>
			</div>
		`;
	}
	/**
	 * The clear control, built while it shows, so a menu that never shows it
	 * holds no button or icon. It is kept for the next time it shows.
	 * @returns {HTMLElement|string} The clear button, or nothing.
	 */
	clearFace() {
		if (this.hideClear()) {
			return '';
		}
		return this.htmlElement`
			<button type="button" class=${this.clearClass} aria-label=${this.clearLabel} tabindex=${this.clearTabIndex()} @click=${this.handleClear}>
				<ui-icon .state.name=${this.clearIconName} .state.size=${'sm'}></ui-icon>
			</button>
		`;
	}
	/**
	 * The panel's first content, above the header slot. The base draws
	 * nothing. A subclass that heads its rows with a block of its own (who
	 * is signed in, a summary) returns it here and keeps this panel.
	 * @returns {HTMLElement|string} The block, or nothing.
	 */
	panelHeader() {
		return '';
	}
	/**
	 * The panel search. Built only while the filter option is on and the face
	 * is not the query.
	 * @returns {HTMLElement|string} The search field, or nothing.
	 */
	panelFilter() {
		if (this.hidePanelFilter()) {
			return '';
		}
		return this.htmlElement`
			<ui-search-input #filter class="menu-filter"
				.state.value=${this.state.filterValue}
				.state.placeholder=${this.state.filterPlaceholder}
				.state.debounce=${0}
				.state.size=${'sm'}
				@search-input:input=${this.handleFilterInput}></ui-search-input>
		`;
	}
	/**
	 * The rows, in the pane that lays out their columns.
	 * @returns {HTMLElement} The pane.
	 */
	rowsPane() {
		return this.htmlElement`
			<ui-menu-pane #rows_pane
				.state.layout=${this.state.layout}
				.state.columnCount=${this.state.columnCount}><div class="menu-rows" ?data-virtual=${this.hasVirtual}>${this.menuRows()}</div></ui-menu-pane>
		`;
	}
	/**
	 * The scroller under the head: the hover pill, the empty copy and the
	 * rows pane.
	 * @returns {HTMLElement} The scroller.
	 */
	panelScroll() {
		return this.htmlElement`
			<div #scroll class=${this.scrollClass} @pointerleave=${this.handleRowsLeave}>
				<span #hover_pill class="menu-hover-pill glide-pill" data-pace="fast" aria-hidden="true"></span>
				${this.emptyPart()}
				${this.rowsPane()}
			</div>
		`;
	}
	/**
	 * The panel. Variants render this surface. The popover mode, the role,
	 * and the cap stay on the bindings a subclass already overrides. The
	 * head, select-all, search and the scroller with its rows wait for the
	 * first open (fillPanel), so a closed popup holds none of them. The
	 * surface stays: it is the popover a native trigger opens, and its
	 * beforetoggle builds the rest.
	 * @returns {HTMLElement} The popover panel.
	 */
	panelSurface() {
		return this.htmlElement`
			<div #surface class=${this.surfaceClass} id="menu-pop" data-reveal popover=${this.popoverMode} role=${this.surfaceRole} aria-label=${this.surfaceName} aria-multiselectable=${this.multiSelectable} tabindex=${this.surfaceTabIndex}
				?data-columns=${this.panelColumns}
				style=${this.panelMaxStyle}
				@beforetoggle=${this.handleBeforeToggle} @toggle=${this.handleToggle} @menu-item:select=${this.handleSelect} @menu-item:action=${this.handleRowAction} @keydown=${this.handleKey} @pointerover=${this.handleHoverFocus} @pointerdown=${this.noteInlineEngagement}>
				${this.panelBuilt ? this.panelHeader() : ''}
				<slot name="header"></slot>
				${this.panelBuilt ? this.toggleAllFace() : ''}
				${this.panelBuilt ? this.panelFilter() : ''}
				${this.panelBuilt ? this.panelScroll() : ''}
				<slot name="footer"></slot>
				<div class="menu-live visually-hidden" aria-live="polite">${this.liveMessage}</div>
			</div>
		`;
	}
	render() {
		this.rowPosDirty = true;
		this.html`
			${this.menuFace()}
			${this.panelSurface()}
		`;
	}
}
/*
 * Topic methods use the menu as this. Fold them onto the prototype the
 * same way core/base.js folds WebComponent. assign copies every export,
 * so the plain helpers named above stay functions and are not folded.
 */
assign(
	UIMenu.prototype,
	itemMethods,
	entryMethods,
	commitTopic,
	selectionTopic,
	navigationTopic,
	focusTopic,
	submenusTopic,
	revealTopic,
	namingTopic,
	surfaceTopic
);
customElements.define('ui-menu', UIMenu);
