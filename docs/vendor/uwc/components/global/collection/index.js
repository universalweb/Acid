/**
 * <i0-component name="collection" tag="ui-collection" version="2.4.0">
 *
 * NAME: collection
 * TAG: ui-collection
 * VERSION: 2.4.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Async paged virtual collection. Default rows are ui-item, and layout
 * tiles uses ui-tile-cell. selectable and reorder are independent owner
 * flags. Rows can move on the list motion, and listbox mode points at
 * an active row with one gliding pill. The bar is built only while
 * showBar is on. The paging-style toggle, Refresh, the pager and the
 * load-more foot are each built only while that one shows.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-collection .state=${this.state.collectionState}></ui-collection>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // reset true is the first page. The next call receives nextCursor.
 * // pagingStyle button appends that page when Load more is clicked.
 * // loadPage is the app's own loader.
 * static state = {
 *   collectionState: {
 *     pagingStyle: 'button',
 *   },
 * };
 * onConnect() {
 *   super.onConnect();
 *   this.state.collectionState.loader = this.loadPage;
 * }
 * loadPage(request) {
 *   if (request.reset === true) {
 *     return {
 *       items: [
 *         {
 *           id: 'a',
 *           label: 'One',
 *         },
 *         {
 *           id: 'b',
 *           label: 'Two',
 *         },
 *       ],
 *       nextCursor: 2,
 *       hasMore: true,
 *     };
 *   }
 *   return {
 *     items: [
 *       {
 *         id: 'c',
 *         label: 'Three',
 *       },
 *       {
 *         id: 'd',
 *         label: 'Four',
 *       },
 *     ],
 *     nextCursor: null,
 *     hasMore: false,
 *   };
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * collection:input { items:array, from:number, to:number }
 * collection:change { items:array, from:number, to:number }
 * collection:select { id:string, checked, item:object }
 * collection-item:change { id:string, checked, item:object }
 * collection-item:drag { id:string, clientX:number, clientY:number, pointerId:number }
 * collection:sort { value:string, direction:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-item
 * ui-tile-cell
 * ui-masonry
 * ui-sort-button
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Thomas Marchi
 * Date: 2026-12-02
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/filter-bar/index.js';
import 'uwc/sort-button/index.js';
import {
	classList,
	DragReorder,
	GlidePill,
	indexFromSlotMids,
	isArray,
	isFunction,
	isNumber,
	isPlainObject,
	isString,
	isTrue,
	noValue,
	restMidsFromSizes,
	scrollBox,
	scrollRootOf,
	slotPastNeighbours,
	toContent,
} from 'uwc';
import { linkAriaElement } from 'uwc/core/dom/aria.js';
import {
	FOCUS_IN_PLACE,
	focusIfConnected,
	handFocus,
	hasFocusWithin,
} from 'uwc/core/dom/focus.js';
import { findScrollableAncestor, scrollEventTarget } from 'uwc/core/dom/scrollRoot.js';
import { SpliceOrder } from 'uwc/core/dom/spliceOrder.js';
import { StickToBottom } from 'uwc/core/dom/stickToBottom.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import { sortRows } from 'uwc/core/sort/compare.js';
import { SortableTable } from 'uwc/core/table/sortableTable.js';
import { isCustomElementConstructor } from 'uwc/core/template/list.js';
import { UIItem } from 'uwc/item/index.js';
import { UITileCell } from 'uwc/tile-cell/index.js';
/*
 * `<ui-collection>` — the reusable collection component: a headless
 * CollectionEngine (cursor paging, dedupe, sentinel auto-load) wrapped in a
 * list shell with TWO switchable paging styles:
 *   - loadmore: cumulative (sentinel auto-load + LOAD MORE button), rows accumulate;
 *   - paged:    prev/next, one page at a time (replace) via the collection handle.
 * `anchor: 'end'` is a log. The first page is the newest rows and the list
 * scrolls to the bottom. Load earlier sits at the top. The sentinel stays
 * quiet until the reader scrolls up, and reaching the top loads one older
 * page, prepended.
 *
 * Loading (preferred API):
 *   this.collection('items', this.itemsConfig)  // instance config bag
 *   this.collection('items')?.attach / loadMore / …
 * Paint:
 *   ${this.filter('items', renderRow, keepItem, listOpts)}  // virtual by default
 *
 * Host merges flat listConfig fields (loader, keyFn, pagingStyle, filter, …)
 * via `.state=`; onConnect mirrors them into `this.itemsConfig` so the engine
 * applyConfig runs on writes. A reactive `filterArg` drives client-side
 * filtering (engine setFilterArg → retouch → re-filter, no reload). A
 * refresh assigns the next page in one write, so a row whose key returns
 * is the same node. `showBar` suppresses the meta/controls bar for a bare
 * embedded list.
 *
 * Built-in filter chrome: a non-empty `filters` array (ui-filter-bar
 * descriptors) mounts <ui-filter-bar> into `.collection-filters` and writes
 * `filterArg` from `filter-bar:change`. `filters: []` (the default) mounts
 * nothing — every existing collection is unchanged. Flat fields, not a nested
 * `filterBar` bag: collection already merges flat listConfig, and a nested
 * bag dies on replaceState (the same reason `itemsConfig` lives off state).
 * Forwarded: `filters`, `collapsible` (default false). Not forwarded: `size`
 * (collection chrome has its own scale; the bar keeps its md default) and
 * `value` (`filterArg` is the criteria bag).
 * Precedence: `filterArg` is the engine's source of truth and stays
 * externally settable. The built-in bar writes it. An external write always
 * reaches the engine. Last write wins. The bar chrome is not a controlled
 * mirror of `filterArg`.
 * `<slot name="controls">` is extra chrome (explorer slots custom filters
 * there). Custom filter UI: leave `filters` empty and slot your own.
 * The keep-predicate `filter` stays with the caller — collection owns the
 * chrome and the criteria plumbing, not the match policy.
 *
 * Selectable rows: when `renderRow` is omitted, rows paint as `<ui-item>`
 * (layout tiles paints `<ui-tile-cell>` instead)
 * (label → heading, id → value, optional description). Set `selectable`
 * to show a checkbox (`checkboxPosition`: 'start' | 'end', default start).
 * `selectable` and `reorder` are independent — both may be true at once.
 * The checkbox and a row click toggle selection; the grip starts a drag.
 * `dragHandle`, `control`, and `controlPosition` ride `rowState` and are
 * not copied onto caller items. `checked` stays item data. An item
 * `selectable: false` hides that row's checkbox; `true` shows it.
 * Emits `collection:select` with `{ id, item, checked }`.
 *
 * Virtualization is ON by default (`virtual: true` + `estimatedHeight` seed).
 * List options are install-frozen — toggle via a full remount, not a mid-life
 * write. Opt out with `virtual: false`. Bound the table with `tableMaxHeight`
 * (e.g. '16rem') so the list scrolls inside the collection rather than the page.
 * A row that holds focus stays mounted while the window scrolls past it: its
 * key is pinned on the list window (pinKey), and markFocusPin lays it out of
 * flow at its own slot while the window has left it.
 *
 * Listbox (opt-in `listbox: true`): `.collection-rows` declares `role="listbox"` and
 * owns `aria-activedescendant` pointing at the active row CE. Default OFF.
 * The relationship must live inside the collection shadow — the HOST cannot
 * point into a tree it hosts (not an ancestor scope). `listboxLabel` /
 * `activeId` are the label and option id. ui-command-palette is the one consumer.
 *
 * Reorder (opt-in `reorder: true`): pointer-drag via core/dom/dragReorder.
 * Mutates the SOURCE `items` array. `resolveIndex` returns an ABSOLUTE source
 * index (windowStart is added; never a window-relative index). Writes go
 * through `this.state` + `stateBus.notify('items')` — splice never traps.
 * Default rows emit `item:grab` / `item:change`. This host re-emits
 * `collection-item:drag` and `collection-item:change` with `{ id, … }`.
 * A custom `renderRow` emits `collection-item:drag` to participate.
 * Virtual reorder pins the dragged absolute index on ListVirtualController
 * so the row stays mounted while the window slides. Each frame reads where
 * the slots rest, from the row host's edge and the row sizes, and a row passes
 * a neighbour when its centre crosses the neighbour's (slotPastNeighbours),
 * so a crossing holds for a row's height either way. `edgeScroll` is on;
 * nearest scroller is `.collection-table` when `tableMaxHeight` bounds it.
 * `moveItem()` still accepts any source index (tests / programmatic callers).
 * ── EVENTS ───────────────────────────────────────────────────────────
 *   collection:input  { items, from, to }  live during drag
 *   collection:change { items, from, to }  commit (drop / programmatic)
 *   collection:select { id, checked, item }
 *   collection-item:change { id, checked, item }
 *   collection-item:drag { id, clientX, clientY, pointerId }
 */
/*
 * Host → collection control channel. The host EMITS one of these on itself and
 * the mounted <ui-collection> — which listens on its parent host — reacts. This
 * replaces `this.refs.list?.refresh()`: the host no longer needs a ref, no
 * longer needs to know the collection's method names, and a host whose
 * collection has not rendered yet simply has no listener rather than silently
 * hitting an undefined ref.
 */
export const COLLECTION_EVENT = Object.freeze({
	GO_TO_PAGE: 'collection:goToPage',
	REFRESH: 'collection:refresh',
});
const PAGED = 'paged';
const LOADMORE = 'loadmore';
const BUTTON = 'button';
// The height of a row with no measure: a list row, and a masonry card.
const LIST_ROW_SEED = 40;
const MASONRY_CARD_SEED = 240;
// A Load earlier reveal closes this share of its gap each frame, for at most this many frames.
const REVEAL_EASE = 0.25;
const REVEAL_GLIDE_FRAMES = 60;
const EMPTY_ITEMS = Object.freeze([]);
const IDLE_STATUS = Object.freeze({
	loading: false,
	error: '',
	hasMore: true,
	exhausted: false,
	page: 1,
	hasPrev: false,
	totalCount: 0,
	started: false,
});
/* pagingStyle → engine mode. 'button' = manual LOAD MORE only (no sentinel
   auto-load); 'paged' = prev/next replace; anything else = 'both' (scroll +
   button). */
function resolveMode(pagingStyle) {
	if (pagingStyle === PAGED) {
		return PAGED;
	}
	if (pagingStyle === BUTTON) {
		return BUTTON;
	}
	return 'both';
}
/**
 * True when a descendant row's host id matches the listbox activeId.
 * @param {Element} row - Candidate component.
 * @param {string} activeId - Option id to match.
 * @returns {boolean} Strict true on a hit (findComponent requires === true).
 */
function optionHasId(row, activeId) {
	return Boolean(row) && row.id === activeId;
}
/**
 * Collection rows store their title on `label`. The shared row reads `heading`.
 * @param {object|null|undefined} item - Source item. Never written.
 * @returns {string} Title for the row.
 */
function rowHeading(item) {
	if (item?.label != null) {
		return item.label;
	}
	return item?.heading ?? '';
}
/**
 * Drag and selection address a row by `id`, then `key`.
 * @param {object|null|undefined} item - Source item.
 * @returns {string|number} Stable row id.
 */
function rowValue(item) {
	if (item?.id != null && item.id !== '') {
		return item.id;
	}
	if (item?.key != null && item.key !== '') {
		return item.key;
	}
	return '';
}
/*
 * renderRow and keyFn may be a method name on the shadow host. A method
 * handed through state does not stay a function, so the name is the
 * contract. The list calls these with the collection as this.
 */
function hostMethod(owner, value) {
	if (isFunction(value)) {
		return value;
	}
	if (isString(value) && isFunction(owner?.[value])) {
		return owner[value];
	}
	return null;
}
function paintHostRow(item, index) {
	const owner = this.getRootNode()?.host || this;
	const paint = hostMethod(owner, this.state.renderRow);
	return paint.call(owner, item, index);
}
/**
 * `item:grab` / `item:change` carry `value`. Custom rows carry `id`.
 * @param {object|null|undefined} data - Event detail data.
 * @returns {string|number} Row id, or '' when the event names none.
 */
function eventRowId(data) {
	if (!data) {
		return '';
	}
	if (data.id != null && data.id !== '') {
		return data.id;
	}
	if (data.value != null && data.value !== '') {
		return data.value;
	}
	return '';
}
/**
 * Public selection snapshot. Callers read `label`, not the row's `heading`.
 * @param {object|null} item - Source item after the checked write.
 * @param {string|number} id - Row id from the event.
 * @param {boolean} checked - Next checked value.
 * @returns {object} Item snapshot.
 */
function selectionSnapshot(item, id, checked) {
	return {
		id,
		label: rowHeading(item),
		description: item?.description ?? '',
		checked,
		disabled: item?.disabled === true,
	};
}
/**
 * Page number for the item at `index` in a cumulative (loadmore) window.
 * Supports a window that started mid-list via goto (base page ≠ 1).
 * @param {number} index - Absolute index in the accumulated items array.
 * @param {number} pageSize - Loader page size (items per page).
 * @param {number} loadedPage - Engine status.page (highest/last loaded page).
 * @param {number} itemCount - Accumulated item count.
 * @returns {number} 1-based page for URL / chrome.
 */
export function visiblePageFor(index, pageSize, loadedPage, itemCount) {
	if (!(pageSize > 0)) {
		return loadedPage >= 1 ? loadedPage : 1;
	}
	const count = itemCount > 0 ? itemCount : 0;
	const pagesLoaded = Math.max(1, Math.ceil(count / pageSize) || 1);
	const basePage = Math.max(1, (loadedPage >= 1 ? loadedPage : 1) - pagesLoaded + 1);
	const safeIndex = index > 0 ? index : 0;
	return basePage + Math.floor(safeIndex / pageSize);
}
export class UICollection extends SortableTable {
	static url = import.meta.url;
	static styles = {
		glidePill: '../../core/indicator/glide-pill.css',
		collection: './index.css',
	};
	static state = {
		items: [],
		// Host listConfig flat fields (mirrored into this.itemsConfig)
		loader: null,
		renderRow: null,
		keyFn: null,
		/*
		 * Lane flags for a custom row. Called as the shadow host, the same way
		 * renderRow and keyFn are, and merged into the row. Null keeps the
		 * default ui-item flags.
		 */
		rowFlags: null,
		renderHead: null,
		pageHref: null,
		startPage: 1,
		itemNoun: 'items',
		emptyMessage: 'Nothing here yet.',
		loadingMessage: 'Loading…',
		pagingStyle: LOADMORE,
		/*
		 * 'start' (default) appends later pages and keeps Load more at the end.
		 * 'end' is a log: the first page is the newest rows, later pages are
		 * prior rows prepended above them, and Load more sits at the top.
		 */
		anchor: 'start',
		// Client-side filtering: `filter` is a pure keep-predicate (item, arg) =>
		// boolean handed to the engine; `filterArg` is its reactive second arg
		// (a tab / query). A filterArg write retouches the row array through
		// setFilterArg — instant re-filter over the accumulated window, no reload.
		filter: null,
		filterArg: null,
		/*
		 * Built-in ui-filter-bar chrome. Empty `filters` mounts nothing.
		 * `collapsible` forwards to that bar; see module header for precedence
		 * vs an external `filterArg` write.
		 */
		filters: [],
		collapsible: false,
		/*
		 * ── CHROME ───────────────────────────────────────────────────────
		 * `showBar` is the master switch for the meta/controls bar. The rest are
		 * TRISTATE: true forces on, false forces off, and null (the default)
		 * AUTO-DERIVES from whether a `loader` exists.
		 *
		 * A collection with no loader is already fully materialised, so paging,
		 * refresh and load-more have nothing to act on — showing them is offering
		 * the user a button that cannot do anything. Deriving beats a `local: true`
		 * preset because it needs no caller bookkeeping and cannot fall out of sync
		 * with reality: the moment a loader is set, the controls come back.
		 */
		showBar: true,
		showCount: null,
		showPagingToggle: null,
		showRefresh: null,
		showPager: null,
		showLoadMore: null,
		/* Mask the scroll box edges (core util-scroll-fade): true | 'start' | 'end'. */
		scrollFade: false,
		// Default row (<ui-item>) when renderRow is null.
		// selectable: show a checkbox; checkboxPosition: 'start' | 'end'.
		selectable: false,
		checkboxPosition: 'start',
		// Virtual list window (list()/filter 4th-arg options). Default ON —
		// estimatedHeight is the seed for unmeasured rows; measure + ResizeObserver
		// self-heal. tableMaxHeight bounds .collection-table so scroll lives inside the
		// collection (null = grow with content; page/ancestor is the scroll root).
		virtual: true,
		estimatedHeight: 40,
		overscan: 4,
		tableMaxHeight: null,
		// At either end of a bounded table the block wheel goes on to the page (core util data-scroll-chain).
		scrollChain: false,
		/*
		 * Masonry size hint: estimateHeight(item, columnWidth) returns a card's
		 * height before it is measured, so the layout is right before the card
		 * mounts. A function, so it rides the `.state=` bag as loader does.
		 */
		estimateHeight: null,
		/*
		 * How the rows are ARRANGED: 'list' (default, a single column) | 'grid'
		 * (responsive equal-height tracks) | 'tiles' (that same grid, windowed
		 * by the row, with enter and leave motion) | 'masonry' (packed columns,
		 * natural heights). Sizing comes from --collection-column and
		 * --collection-gap, so a caller tunes the shape without a second stylesheet.
		 *
		 * This component owns FEATURES — filtering, paging, load-more, virtual
		 * scroll, selection, reorder. It should not also dictate structure, which
		 * is why the layout is a choice and why .collection-table paints nothing.
		 */
		layout: 'list',
		/*
		 * Row motion: true, or { enter, leave, move, duration, stagger, when },
		 * where enter and leave name an animations.css class without its
		 * `animation-` prefix. A row that drops out plays its outro, the rows
		 * that stay slide to their new places, and a row that arrives plays a
		 * staggered intro, so a sort, a filter and an appended page all move.
		 * null moves every layout, except a log (anchor end), whose prepend the
		 * collection holds in place, and a reorder list, whose drag moves its own
		 * rows. false keeps every layout still. Read at first paint. `when` runs
		 * as this collection.
		 */
		motion: null,
		// Opt-in pointer-drag reorder of the SOURCE items array (see header).
		reorder: false,
		/*
		 * Opt-in listbox semantics. Default OFF — existing consumers
		 * (explorer, accounts, schedule-board, reorder) are untouched.
		 * When true, `.collection-rows` (same shadow as the row CEs) is the listbox
		 * and owns aria-activedescendant. The HOST must not: hosting a
		 * shadow is not an ancestor scope, so host→row reflection is inert.
		 */
		listbox: false,
		listboxLabel: '',
		activeId: '',
		/*
		 * With listbox on, one glide pill (core/indicator/glide-pill.css) sits
		 * on the active option and glides to the next one, in place of a fill
		 * on each row. It lands on the row's controlElement() when the row has
		 * one, and presses in with a row a pointer holds. The rows' own sheet
		 * clears their fill while the pill is there.
		 */
		activePill: false,
		// Loader page size (items per page). When > 0 and pageHref is set in
		// loadmore mode, the URL tracks the *visible* page from the virtual
		// window (scroll up lowers /page/N/, not only the highest loaded page).
		pageSize: 0,
		/*
		 * How far ahead of the end a page starts loading: pixels, or a percent of
		 * the scroller's height. 100% is one screen, so the next page is in before
		 * the reader reaches the end. Read when the sentinel arms.
		 */
		prefetch: '100%',
		// 0-or-1 slot so host renderHead componentHTML`` mounts via list() (content
		// spots stringify ComponentHTMLTemplate — only list/htmlElement accept it).
		_head: [],
	};
	/* The active pill's controller (activePill). */
	activeGlide = new GlidePill({
		fit: 'box',
	});
	/* Last page written to the URL — skip redundant history.replaceState. */
	urlPage = 0;
	/* True while a Load earlier press should reveal the page it prepends. */
	priorReveal = false;
	/* Scroll metrics taken when an end-anchored load starts. */
	priorMetrics = null;
	endScroller = null;
	/*
	 * True from the first paint of a newest page until the scroller has
	 * actually landed on the end. A sentinel that is still on screen during
	 * that window must not unpin the reader.
	 */
	settlingEnd = false;
	settleGeneration = 0;
	// The scroller a drag reads the pointer and the slots against.
	slotScroller = null;
	/*
	 * Engine config lives OFF state. `this.state = {…}` is replaceState
	 * (`{ ...incoming }`, no static-default re-merge) and would wipe a nested
	 * bag — then onConnect throwing on `.itemsConfig.loader =` is the defect.
	 * Same shape as command/explorer/accounts-list `listConfig`.
	 */
	itemsConfig = {
		loader: null,
		keyFn: null,
		mode: 'both',
		startPage: 1,
		dedupe: true,
	};
	onInit() {
		/**
		 * Do not declare `drag = null` as a class field — fields initialize
		 * AFTER super()/onInit and would wipe this controller.
		 * @engram i0://engram/atom/pblwmjrnijeh3j7f6lajomvd5g
		 */
		this.drag = new DragReorder({
			owner: this,
			host: this,
			resolveIndex: 'resolveDragIndex',
			onMove: 'moveItem',
			onCommit: 'commitDrag',
			onEnd: 'handleDragEnd',
			locked: 'dragIsLocked',
			edgeScroll: true,
		});
		this.order = new SpliceOrder(this, 'rowElements');
		this.endStick = new StickToBottom();
		// The key of the row that holds focus, and that row while markFocusPin lays it at its slot.
		this.focusPinKey = null;
		this.focusPinRow = null;
		this.focusSettle = this.createTimeout(this.onFocusSettled, 0);
	}
	onConnect() {
		super.onConnect();
		if (!isArray(this.state.items)) {
			this.state.items = [];
		}
		this.syncItemsConfig();
		this.syncHeadSlot();
		this.observe([
			'sortKey',
			'sortDirection',
		], this.applySort);
		this.observe('serverSort', this.sortLocalItems);
		this.syncSelectableChrome();
		this.observe(['selectable', 'checkboxPosition'], this.syncSelectableChrome);
		this.syncReorderChrome();
		this.observe('reorder', this.syncReorderChrome);
		// Seed so a deep-linked startPage is not briefly replaced with /page/1/
		// before the first load settles (visible index 0 on an empty list).
		const startPage = Number(this.state.startPage);
		if (Number.isFinite(startPage) && startPage > 1) {
			this.urlPage = startPage;
		}
		this.observe([
			'loader',
			'keyFn',
			'startPage',
			'pagingStyle',
			'filter',
			'anchor',
			'prefetch',
		], this.syncItemsConfig);
		this.observe('renderHead', this.syncHeadSlot);
		this.observe('filterArg', this.syncFilterArg);
		this.syncFilterArg();
		this.on('items:loading', this.notePriorScroll);
		this.on('items:loading', this.holdLoadMoreFocus);
		this.on('items:error', this.clearPriorReveal);
		this.on('items:error', this.returnLoadMoreFocus);
		this.on('items:loaded', this.handleListLoaded);
		this.on('items:loaded', this.returnLoadMoreFocus);
		this.observe([
			'listbox',
			'listboxLabel',
			'activeId',
			'activePill',
		], this.syncListboxActive);
		/*
		 * Listen on the HOST, not on ourselves — the host emits control events on
		 * itself and has no reason to know we exist. addEvent tracks the entry, so
		 * it is released with this component on disconnect.
		 */
		const host = this.parentComponent;
		if (host) {
			this.addEvent(COLLECTION_EVENT.REFRESH, this.handleRefreshRequest, host);
			this.addEvent(COLLECTION_EVENT.GO_TO_PAGE, this.handleGoToPageRequest, host);
		}
	}
	onDisconnect() {
		this.drag?.end({
			cancelled: true,
		});
		this.activeGlide.destroy();
		this.focusPinKey = null;
		this.markFocusPin();
	}
	handleRefreshRequest() {
		this.refresh();
	}
	handleGoToPageRequest(domEvent) {
		this.goToPage(domEvent.detail?.data);
	}
	/**
	 * Keep the instance config bag in sync with flat host listConfig / chrome
	 * fields, then re-ensure so applyConfig runs (the bag is not a state proxy).
	 */
	syncItemsConfig() {
		const cfg = this.itemsConfig;
		cfg.loader = this.state.loader;
		cfg.keyFn = this.state.keyFn || null;
		cfg.startPage = this.state.startPage;
		cfg.mode = resolveMode(this.state.pagingStyle);
		cfg.anchor = this.anchorName();
		cfg.prefetch = this.state.prefetch;
		cfg.dedupe = true;
		cfg.filter = this.state.filter;
		this.collection('items', cfg);
	}
	/**
	 * Engine status lives on state when the handle has seeded it. replaceState
	 * is a shallow `{ ...incoming }` with no default re-merge, so render and
	 * computed spots must not dereference the nested bag raw.
	 * @returns {object} Live status bag, or idle defaults.
	 */
	statusChrome() {
		const live = this.state.itemsStatus;
		if (isPlainObject(live)) {
			return live;
		}
		return IDLE_STATUS;
	}
	itemList() {
		const items = this.state.items;
		return isArray(items) ? items : EMPTY_ITEMS;
	}
	statusError() {
		return this.statusChrome().error;
	}
	statusPage() {
		return this.statusChrome().page;
	}
	/* Push the reactive filterArg into the engine — setFilterArg retouches the
	   row array so the filter() spot re-runs over the accumulated window. */
	syncFilterArg() {
		this.collection('items')?.setFilterArg(this.state.filterArg);
	}
	onRendered() {
		this.collection('items')?.attach({
			sentinel: this.refs.pl_sentinel,
			scrollRoot: this.tableScrollRoot,
		});
		this.bindEndScroll();
		this.wireVirtualUrlSync();
		this.syncListboxActive();
	}
	handleListLoaded(domEvent) {
		this.syncUrl();
		this.syncListboxActive();
		if (!this.anchorsEnd()) {
			return;
		}
		const edge = domEvent?.detail?.data?.edge;
		if (edge === 'replace') {
			this.priorReveal = false;
			this.settleAtEnd();
			return;
		}
		if (edge !== 'prepend') {
			this.priorReveal = false;
			return;
		}
		const reveal = this.priorReveal;
		this.priorReveal = false;
		/* The spot drains after this event, so the next frame sees the rows the page added. */
		this.nextFrame().then(() => {
			if (this.isDisconnected) {
				return;
			}
			const added = this.itemList().length - (this.priorMetrics?.count ?? 0);
			this.priorMetrics = null;
			if (reveal) {
				this.settlingEnd = false;
				this.revealPriorRows(added);
				return;
			}
			if (this.endStick.pinned || this.settlingEnd) {
				this.followEndNow();
			}
			if (this.settlingEnd) {
				this.settleGeneration += 1;
				this.followEndLater(4, this.settleGeneration);
			}
		});
	}
	/**
	 * Resolve activedescendant against a row in THIS shadow. Host→row is
	 * inert (hosting a tree is not ancestor scope); `.collection-rows` and the
	 * option CEs share one tree, so the reflection is real.
	 */
	syncListboxActive() {
		const rows = this.refs.pl_rows;
		if (!rows) {
			return;
		}
		if (!isTrue(this.state.listbox)) {
			rows.removeAttribute('role');
			rows.removeAttribute('aria-label');
			rows.removeAttribute('aria-activedescendant');
			linkAriaElement(rows, 'ariaActiveDescendantElement', null);
			this.lightActivePill(null);
			return;
		}
		rows.setAttribute('role', 'listbox');
		const label = this.state.listboxLabel;
		if (label) {
			rows.setAttribute('aria-label', label);
		} else {
			rows.removeAttribute('aria-label');
		}
		const activeId = this.state.activeId;
		let option = null;
		if (activeId) {
			rows.setAttribute('aria-activedescendant', activeId);
			option = this.findComponent((row) => {
				return optionHasId(row, activeId);
			});
		} else {
			rows.removeAttribute('aria-activedescendant');
		}
		linkAriaElement(rows, 'ariaActiveDescendantElement', option || null);
		this.lightActivePill(option);
	}
	/**
	 * Glide the active pill onto the active option's control, or hide it when
	 * no option is active or mounted. The rows slide and rise by transform,
	 * so the pill takes their layout box (fit 'box') and meets each row where
	 * it lands. The rules box is watched: a filter that changes the rows
	 * moves the pill with its row.
	 * @param {HTMLElement|null} option - The active option row.
	 * @returns {void}
	 */
	lightActivePill(option) {
		const pill = this.refs.pl_pill;
		if (!pill || !this.pillShown() || !option?.isConnected) {
			this.activeGlide.hide();
			return;
		}
		const control = isFunction(option.controlElement) ? option.controlElement() : null;
		this.activeGlide.light(pill, control ?? option, [this.refs.pl_rules]);
	}
	// The pill only marks an active option, so it needs listbox semantics too.
	pillShown() {
		return isTrue(this.state.activePill) && isTrue(this.state.listbox);
	}
	/* The pill stays a hidden attribute (keep:measure): lightActivePill hands refs.pl_pill to activeGlide.light, which fits it to the active row's box. */
	pillHidden() {
		return !this.pillShown();
	}
	/**
	 * Hook ListSpot virtual window changes so pageHref tracks scroll position
	 * (not only the highest loaded page after each load).
	 */
	wireVirtualUrlSync() {
		const spot = this.list('items')?.spot;
		if (!spot) {
			return;
		}
		spot.onVirtualWindow = this.handleVirtualWindow;
	}
	handleVirtualWindow(windowStart) {
		this.syncUrl(windowStart);
		this.syncListboxActive();
		this.markFocusPin();
		if (this.drag?.active !== true) {
			return;
		}
		this.retargetDragRow();
	}
	virtualController() {
		return this.list('items')?.spot?.virtualController ?? null;
	}
	/*
	 * Focus that enters a row pins it at once, before a scroll can unmount it.
	 * Focus that leaves is read once it lands: a move to another row pins that
	 * row, and a move out of the rows lets the pin go.
	 */
	handleRowsFocusIn() {
		this.syncFocusPin();
	}
	handleRowsFocusOut() {
		this.focusSettle.run();
	}
	onFocusSettled(component) {
		const collection = component || this;
		collection.syncFocusPin();
	}
	/**
	 * Pin the row that holds focus on the virtual window by its key, so the
	 * window keeps it mounted while it scrolls past and while the items move.
	 * @returns {void}
	 */
	syncFocusPin() {
		this.focusPinKey = this.keyOfRow(this.focusedRow());
		this.syncRowPin();
	}
	// A row's own drag holds the pin while it runs; otherwise the focused row does.
	syncRowPin() {
		const controller = this.virtualController();
		if (!isFunction(controller?.pinKey)) {
			return;
		}
		if (this.drag?.active === true) {
			controller.pinIndex(this.drag.dragIndex);
			return;
		}
		controller.pinKey(this.focusPinKey);
	}
	/**
	 * The row that holds focus: the child of the rows the focused element is in.
	 * @returns {Element|null} The row, or null when focus is outside the rows.
	 */
	focusedRow() {
		const rows = this.refs.pl_rows;
		let node = this.shadowRoot?.activeElement ?? null;
		while (node && node.parentElement !== rows) {
			node = node.parentElement;
		}
		return rows ? node : null;
	}
	/**
	 * The list key a mounted row was drawn under.
	 * @param {Element|null} row - A child of the rows.
	 * @returns {*} Its keyFn result, or null when no mounted row is that element.
	 */
	keyOfRow(row) {
		const keyMap = this.list('items')?.spot?.keyMap;
		if (!row || !keyMap) {
			return null;
		}
		for (const [
			itemKey,
			element,
		] of keyMap) {
			if (element === row) {
				return itemKey;
			}
		}
		return null;
	}
	/**
	 * Lay the focus-pinned row at its own slot while the window has left it:
	 * out of flow and a scroll away from the view, so it keeps focus, and a
	 * reveal or a focus() scrolls to where it sits. Its slot starts the window's
	 * pinOffset from the first row the window lays out.
	 * @returns {void}
	 */
	markFocusPin() {
		const row = this.focusPinOutside();
		const previous = this.focusPinRow;
		if (previous && previous !== row) {
			previous.classList.remove('is-focus-pin');
			previous.style.insetBlockStart = '';
		}
		this.focusPinRow = row;
		if (!row) {
			return;
		}
		const padStart = Number.parseFloat(globalThis.getComputedStyle(this.refs.pl_rows).paddingBlockStart) || 0;
		row.classList.add('is-focus-pin');
		row.style.insetBlockStart = `${padStart + this.virtualController().pinOffset}px`;
	}
	/**
	 * The focus-pinned row while the window keeps it mounted outside the rows it
	 * lays out. Masonry places its pin itself, and a row's drag holds the pin.
	 * @returns {Element|null} The row, or null.
	 */
	focusPinOutside() {
		const controller = this.virtualController();
		if (!controller || !this.refs.pl_rows || this.focusPinKey === null || this.drag?.active === true || this.packsMasonry()) {
			return null;
		}
		const index = controller.pinnedIndex;
		if (controller.pinnedKey !== this.focusPinKey || index < 0 || (index >= controller.windowStart && index < controller.windowEnd)) {
			return null;
		}
		return this.list('items')?.get(this.focusPinKey) ?? null;
	}
	/**
	 * Keep drag.dragRow on the live mounted node after a window shift, and
	 * mark a sparse pin so it leaves flow (pads stay on the scroll window).
	 * @returns {void}
	 */
	retargetDragRow() {
		const drag = this.drag;
		if (!drag?.active) {
			return;
		}
		const row = this.rowAt(drag.dragIndex);
		if (!row) {
			return;
		}
		const previous = drag.dragRow;
		if (row !== previous) {
			previous?.classList.remove('is-dragging', 'is-virtual-pin');
			drag.dragRow = row;
			row.classList.add('is-dragging');
			drag.relayoutFollow();
		}
		const {
			windowStart, windowEnd,
		} = this.virtualWindow();
		const outside = drag.dragIndex < windowStart || drag.dragIndex >= windowEnd;
		row.classList.toggle('is-virtual-pin', outside);
	}
	/**
	 * Replace the URL via pageHref. In loadmore + pageSize mode, `windowStart`
	 * is the first virtual-window index (scroll position). Paged mode always
	 * uses the engine page.
	 * @param {number} [windowStart] - Virtual window start index when known.
	 */
	syncUrl(windowStart) {
		const hrefFn = this.state.pageHref;
		if (!isFunction(hrefFn)) {
			return;
		}
		if (!this.checkVisibility()) {
			return;
		}
		// Leave the deep-linked URL alone until a page of items is in hand —
		// an empty list + windowStart 0 would otherwise rewrite /page/5/ → /.
		if (!this.itemList().length) {
			return;
		}
		const page = this.resolveUrlPage(windowStart);
		if (page === this.urlPage) {
			return;
		}
		this.urlPage = page;
		const url = hrefFn(page);
		if (url) {
			globalThis.history.replaceState(globalThis.history.state, '', url);
		}
	}
	resolveUrlPage(windowStart) {
		const status = this.statusChrome();
		if (this.state.pagingStyle === PAGED) {
			return status.page >= 1 ? status.page : 1;
		}
		const pageSize = Number(this.state.pageSize);
		if (!(pageSize > 0)) {
			return status.page >= 1 ? status.page : 1;
		}
		let index = windowStart;
		if (!Number.isFinite(index)) {
			index = this.list('items')?.spot?.virtualController?.windowStart ?? 0;
		}
		return visiblePageFor(index, pageSize, status.page, this.itemList().length);
	}
	refresh() {
		this.collection('items')?.reset();
	}
	goToPage(page) {
		const target = Number.isFinite(page) && page >= 1 ? page : 1;
		if (target === this.statusChrome().page && this.itemList().length) {
			return;
		}
		this.collection('items')?.gotoPage(target);
	}
	toggleStyle() {
		this.state.pagingStyle = this.state.pagingStyle === LOADMORE ? PAGED : LOADMORE;
		this.syncItemsConfig();
	}
	anchorsEnd() {
		return this.state.anchor === 'end';
	}
	anchorName() {
		return this.anchorsEnd() ? 'end' : 'start';
	}
	loadMoreLabel() {
		return this.anchorsEnd() ? 'Load earlier' : 'Load more';
	}
	loadMoreIcon() {
		return this.anchorsEnd() ? 'chevron-up' : 'chevron-down';
	}
	endLabel() {
		return this.anchorsEnd() ? 'Start of results' : 'End of results';
	}
	/**
	 * The box that actually scrolls. A bounded list scrolls inside the table.
	 * Otherwise it is the nearest overflow ancestor, or the page.
	 * @returns {Element|null} Scroller, or null before the table exists.
	 */
	scrollEl() {
		const table = this.refs.pl_table;
		if (!table) {
			return null;
		}
		if (this.state.tableMaxHeight) {
			return table;
		}
		return findScrollableAncestor(table) || globalThis.document.scrollingElement;
	}
	bindEndScroll() {
		if (!this.anchorsEnd()) {
			return;
		}
		const scroller = this.scrollEl();
		if (!scroller || scroller === this.endScroller) {
			return;
		}
		this.endScroller = scroller;
		// The page's scroller fires its scroll at the document; its metrics stay on the scroller.
		this.addEvent('scroll', this.handleEndScroll, scrollEventTarget(scroller));
		// releaseEnd does not call preventDefault, so the scroll thread is not blocked.
		this.addEvent('wheel', this.releaseEnd, scroller, {
			passive: true,
		});
		this.addEvent('touchmove', this.releaseEnd, scroller, {
			passive: true,
		});
	}
	handleEndScroll() {
		if (!this.anchorsEnd() || !this.endScroller) {
			return;
		}
		/*
		 * The first paint and each measure move scrollTop without a reader.
		 * Those events are not a choice to leave the newest rows.
		 */
		if (this.settlingEnd) {
			return;
		}
		const pinned = this.endStick.pinned;
		this.endStick.noteScroll(this.endScroller);
		if (pinned && !this.endStick.pinned) {
			this.settlingEnd = false;
			this.armPriorSentinel();
		}
		if (this.priorMetrics) {
			this.priorMetrics.scrollTop = this.endScroller.scrollTop;
		}
	}
	/* A wheel or a drag is the reader leaving the newest rows. */
	releaseEnd() {
		if (!this.anchorsEnd()) {
			return;
		}
		this.settlingEnd = false;
		this.settleGeneration += 1;
		if (this.endScroller) {
			this.endStick.noteScroll(this.endScroller);
		}
		this.resumeLoads();
		this.armPriorSentinel();
	}
	/*
	 * Older pages stay unloaded until the reader leaves the newest rows.
	 * The top sentinel then loads them the way a start-anchored end
	 * sentinel loads newer ones.
	 */
	armPriorSentinel() {
		if (!this.anchorsEnd()) {
			return;
		}
		this.collection('items')?.armPrior();
	}
	/* Snapshot the scroller before an end-anchored load changes its height. */
	notePriorScroll() {
		if (!this.anchorsEnd()) {
			return;
		}
		const scroller = this.scrollEl();
		if (!scroller) {
			this.priorMetrics = null;
			return;
		}
		if (!this.settlingEnd) {
			this.endStick.noteScroll(scroller);
		}
		const rows = this.refs.pl_rows;
		this.priorMetrics = {
			scrollTop: scroller.scrollTop,
			scrollHeight: scroller.scrollHeight,
			rowsTop: rows ? rows.getBoundingClientRect().top : 0,
			bounded: Boolean(this.state.tableMaxHeight),
			count: this.itemList().length,
		};
	}
	clearPriorReveal() {
		this.priorReveal = false;
	}
	refreshVirtual() {
		this.list('items')?.spot?.refreshAdoptMounted?.();
	}
	followEndNow() {
		const scroller = this.scrollEl();
		if (!scroller || !this.endStick) {
			return;
		}
		this.endStick.pin();
		const last = this.itemList().length - 1;
		if (last >= 0) {
			this.list('items')?.scrollToIndex(last);
		}
		scroller.scrollTop = scroller.scrollHeight;
		this.refreshVirtual();
		// follow() keeps where it left the reader, so their first scroll up unpins at once.
		this.endStick.follow(scroller);
	}
	/* First page, and a reader who is still at the newest row. */
	settleAtEnd() {
		this.settlingEnd = true;
		this.settleGeneration += 1;
		this.endStick.pin();
		this.followEndNow();
		this.followEndLater(8, this.settleGeneration);
	}
	followEndLater(frameCount, generation) {
		if (generation !== this.settleGeneration) {
			return;
		}
		if (frameCount <= 0) {
			this.settlingEnd = false;
			return;
		}
		this.nextFrame().then(() => {
			if (this.isDisconnected || generation !== this.settleGeneration) {
				return;
			}
			if (!this.endStick?.pinned) {
				this.settlingEnd = false;
				return;
			}
			this.followEndNow();
			const scroller = this.scrollEl();
			const distance = scroller ? scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight : 0;
			const overflows = scroller ? scroller.scrollHeight > scroller.clientHeight + 2 : false;
			/*
			 * An empty box reports distance 0 before the rows exist. Stopping
			 * there leaves the log on its first post once they paint.
			 */
			if (frameCount > 1 && (!overflows || distance > 2)) {
				this.followEndLater(frameCount - 1, generation);
				return;
			}
			this.settlingEnd = false;
		});
	}
	/**
	 * After Load earlier in a bounded list, scroll up into the prior page: the
	 * first row that was already there lands one row above the bottom. The
	 * engine's loads wait for the reveal, because a page that lands moves the
	 * reader's place. They resume when it lands or the reader takes over.
	 * @param {number} added - Rows the press prepended.
	 */
	revealPriorRows(added) {
		const table = this.refs.pl_table;
		if (!this.state.tableMaxHeight || !table || !(added > 0)) {
			return;
		}
		this.collection('items')?.pause();
		this.glidePriorRows(added, this.settleGeneration, REVEAL_GLIDE_FRAMES);
	}
	/**
	 * Ease the table toward the prior rows, aiming again every frame. The rows
	 * the reveal brings into the window are measured on the way, and each
	 * measure moves the scroller: a platform smooth scroll stops at that write,
	 * this one carries on from where it is. A wheel or a drag ends it
	 * (releaseEnd). Reduced motion lands at once.
	 * @param {number} added - Rows the press prepended.
	 * @param {number} generation - settleGeneration when the reveal began.
	 * @param {number} framesLeft - Frames before it lands at once.
	 */
	glidePriorRows(added, generation, framesLeft) {
		this.nextFrame().then(() => {
			const table = this.refs.pl_table;
			const target = this.priorRowsTop(added);
			if (this.isDisconnected || generation !== this.settleGeneration || !table || !Number.isFinite(target)) {
				this.resumeLoads();
				return;
			}
			const gap = target - table.scrollTop;
			if (gap >= 0 && framesLeft === REVEAL_GLIDE_FRAMES) {
				this.resumeLoads();
				return;
			}
			// Under 2px a quarter step rounds back to the same pixel, so it lands there.
			if (Math.abs(gap) <= 2 || framesLeft <= 1 || prefersReducedMotion()) {
				table.scrollTop = target;
				this.resumeLoads();
				return;
			}
			table.scrollTop += gap * REVEAL_EASE;
			this.glidePriorRows(added, generation, framesLeft - 1);
		});
	}
	/**
	 * Where the table rests when the old first row is one row above the
	 * bottom. A page shorter than that shows whole, from its top; the page
	 * above it is the prefetch's to load, out of view, once the reveal lands.
	 * @param {number} added - Rows the press prepended; that index is the old first row.
	 * @returns {number} The table's scrollTop, or NaN with no row to aim at.
	 */
	priorRowsTop(added) {
		const table = this.refs.pl_table;
		const row = this.list('items')?.at(added);
		if (!table || !row) {
			return Number.NaN;
		}
		const box = row.getBoundingClientRect();
		const rowHeight = box.height || this.rowSeed();
		const rowTop = box.top - table.getBoundingClientRect().top - table.clientTop + table.scrollTop;
		return Math.max(0, rowTop - table.clientHeight + rowHeight);
	}
	/* The reveal landed, or the reader took over: the engine loads again. */
	resumeLoads() {
		this.collection('items')?.resume();
	}
	async handleLoadMore() {
		if (this.anchorsEnd()) {
			this.resumeLoads();
			this.priorReveal = true;
			await this.collection('items')?.loadMore();
			this.priorReveal = false;
			return;
		}
		// The sentinel sits right after the rows, so it marks where the new ones begin.
		const startTop = this.sentinelTop();
		await this.collection('items')?.loadMore();
		await this.nextFrame();
		this.revealLoadedRows(startTop);
	}
	/*
	 * The Load more button leaves while a page loads, whether a press or the
	 * engine's own prefetch began it. When it holds focus, the foot takes that
	 * focus for the load, so it never falls to the page. The status already
	 * reads loading here, so loadMoreBox answers null while the button is still
	 * in the tree until the patch: the ref is read as it is, and a button that
	 * left holds no focus to hand on.
	 */
	holdLoadMoreFocus() {
		handFocus(this.refs.loadmore ?? null, this.loadBarBox(), FOCUS_IN_PLACE);
	}
	/*
	 * After a load, once the patch has put it back, the button takes the focus
	 * the foot holds; at the end of the list the foot keeps it. Focus the reader
	 * moved out of the foot stays where it is. A press that a prefetch follows
	 * is two loads: the foot holds focus through both.
	 */
	async returnLoadMoreFocus() {
		await this.nextFrame();
		if (!hasFocusWithin(this.loadBarBox())) {
			return;
		}
		focusIfConnected(this.loadMoreBox(), FOCUS_IN_PLACE);
	}
	/* The load-more foot, or null while it is out: refs.loadbar would answer the detached foot. */
	loadBarBox() {
		return this.loadMoreBarHidden() ? null : this.refs.loadbar ?? null;
	}
	/* The Load more button, or null while it is out, as loadBarBox. */
	loadMoreBox() {
		return this.loadMoreBarHidden() || this.loadMoreHidden() ? null : this.refs.loadmore ?? null;
	}
	/*
	 * The sentinel's top in a bounded list's scroll content, or NaN when the list
	 * is not bounded. Before a load it is where the new rows begin; after it,
	 * where they end.
	 */
	sentinelTop() {
		const table = this.refs.pl_table;
		const sentinel = this.refs.pl_sentinel;
		if (!this.state.tableMaxHeight || !table || !sentinel) {
			return Number.NaN;
		}
		return sentinel.getBoundingClientRect().top - table.getBoundingClientRect().top - table.clientTop + table.scrollTop;
	}
	/**
	 * After a Load more press, a bounded list scrolls to the rows that arrived,
	 * from wherever the reader was: the first new row lands a row below the top,
	 * so the last old row stays as an anchor. It never goes so far that the
	 * sentinel shows, and stops a row short of that, so the press loads one page
	 * and loading further stays the reader's own scroll. A short page shows whole;
	 * a long one shows its first rows.
	 * @param {number} startTop - Where the new rows begin, read before the load.
	 */
	revealLoadedRows(startTop) {
		const table = this.refs.pl_table;
		const endTop = this.sentinelTop();
		if (!Number.isFinite(startTop) || !Number.isFinite(endTop) || endTop <= startTop) {
			return;
		}
		const rowHeight = this.rowSeed();
		const stopTop = endTop - table.clientHeight - rowHeight;
		const targetTop = Math.min(startTop - rowHeight, stopTop);
		if (targetTop <= table.scrollTop) {
			return;
		}
		table.scrollTo({
			top: targetTop,
			behavior: prefersReducedMotion() ? 'auto' : 'smooth',
		});
	}
	handlePrev() {
		this.collection('items')?.goPrev();
	}
	handleNext() {
		this.collection('items')?.goNext();
	}
	/**
	 * No loader means the caller handed us the whole array — nothing to page,
	 * refresh or load more of.
	 * @returns {boolean} True for a fully-materialised local list.
	 */
	isLocal() {
		return !isFunction(this.state.loader);
	}
	/**
	 * Resolve one tristate chrome flag. Explicit true/false wins; null derives.
	 * @param {string} key - State key holding the tristate.
	 * @param {boolean} auto - Value to use for a local list when unset.
	 * @returns {boolean} Whether to show that piece of chrome.
	 */
	chromeVisible(key, auto) {
		const explicit = this.state[key];
		if (explicit === true || explicit === false) {
			return explicit;
		}
		return this.isLocal() ? auto : true;
	}
	countHidden() {
		return !this.chromeVisible('showCount', true);
	}
	pagingToggleHidden() {
		return !this.chromeVisible('showPagingToggle', false);
	}
	refreshHidden() {
		return !this.chromeVisible('showRefresh', false);
	}
	pagerHidden() {
		if (!this.chromeVisible('showPager', false)) {
			return true;
		}
		return this.state.pagingStyle !== PAGED;
	}
	loadMoreBarHidden() {
		if (!this.chromeVisible('showLoadMore', false)) {
			return true;
		}
		return this.state.pagingStyle === PAGED;
	}
	/**
	 * How many items survive the engine's keep-predicate. This is the ONE place
	 * that walk lives — `hasVisibleItems` reads it too, so the empty gate and the
	 * count can never disagree.
	 * @returns {number} Visible row count.
	 */
	visibleCount() {
		const items = this.itemList();
		const count = items.length;
		const keep = this.collection('items')?.keepItem;
		if (!keep) {
			return count;
		}
		let visible = 0;
		for (let index = 0; index < count; index += 1) {
			if (keep(items[index])) {
				visible += 1;
			}
		}
		return visible;
	}
	/**
	 * The one count readout. A LOCAL list knows its own totals, so it reports
	 * "N noun" and narrows to "M of N noun" under an active filter — the host has
	 * no reason to render a second copy of this beside the component that owns it.
	 * A REMOTE list still reports loaded-vs-server-total, which is the only thing
	 * it can honestly say.
	 * @returns {string} Human count.
	 */
	countLabel() {
		const noun = this.state.itemNoun;
		const total = this.itemList().length;
		if (this.isLocal()) {
			const visible = this.visibleCount();
			if (visible === total) {
				return `${total.toLocaleString('en-US')} ${noun}`;
			}
			return `${visible.toLocaleString('en-US')} of ${total.toLocaleString('en-US')} ${noun}`;
		}
		if (this.state.pagingStyle === PAGED) {
			return `page ${this.statusChrome().page} · ${noun}`;
		}
		const serverTotal = Number(this.statusChrome().totalCount || 0);
		if (serverTotal > 0) {
			return `${total.toLocaleString('en-US')} of ${serverTotal.toLocaleString('en-US')} ${noun}`;
		}
		return `${total.toLocaleString('en-US')} ${noun}`;
	}
	// The toggle names the paging style a press switches to.
	styleToggleLabel() {
		return this.state.pagingStyle === PAGED ? 'Load more' : 'Paged';
	}
	styleToggleIcon() {
		return this.state.pagingStyle === PAGED ? 'list' : 'layout-grid';
	}
	// The head row carries the sort, so a change of sort draws the head again.
	syncHeadSlot() {
		if (!isFunction(this.state.renderHead)) {
			this.state._head = [];
			return;
		}
		this.state._head = [
			{
				key: 'head',
				sortKey: this.state.sortKey,
				sortDirection: this.state.sortDirection,
			},
		];
	}
	/*
	 * list() row for the optional head: host may return componentHTML`` /
	 * componentPartial`` / Element / string. It is handed the sort, so its
	 * ui-sort-buttons show which column the rows run by.
	 */
	paintHead(head) {
		const headFn = this.state.renderHead;
		if (!isFunction(headFn)) {
			return '';
		}
		return headFn({
			key: head?.sortKey ?? '',
			direction: head?.sortDirection ?? 'asc',
		});
	}
	eventPrefix() {
		return 'collection';
	}
	/*
	 * A sort orders the rows. A loader loads them again from the first page,
	 * and reads sortKey and sortDirection off the collection, its this. A local
	 * list sorts the rows it holds, unless serverSort says the page hands them
	 * in sorted.
	 */
	applySort() {
		this.syncHeadSlot();
		if (this.isLocal()) {
			this.sortLocalItems();
			return;
		}
		this.refresh();
	}
	// A loader's rows come in sorted, so the collection orders only rows it was handed.
	rowSortKey() {
		return this.isLocal() ? super.rowSortKey() : '';
	}
	sortLocalItems() {
		const sortKey = this.rowSortKey();
		if (!sortKey) {
			return;
		}
		// The raw rows, so the list keeps each row's identity and moves it rather than drawing it again.
		const raw = this.STATE?.items;
		this.state.items = sortRows(isArray(raw) ? raw : this.itemList(), sortKey, this.state.sortDirection);
	}
	headKey() {
		return 'head';
	}
	/*
	 * 4th arg for filter() — keyFn and (by default) virtual window options.
	 * Install-frozen: first paint wins for virtual/keyFn (ListSpot freezes options).
	 * Virtual list requires a sole-content wrapper host: `.collection-rows>${filter}</div>`
	 * with NO whitespace (parser elides only when open-tag and close-tag abut the expr).
	 */
	/**
	 * The arrangement, normalised. An unknown value falls back to 'list' rather
	 * than reaching the stylesheet as a data attribute nothing styles.
	 * @returns {string} 'list' | 'grid' | 'masonry'.
	 */
	layoutMode() {
		const layout = this.state.layout;
		if (layout === 'grid' || layout === 'masonry' || layout === 'tiles') {
			return layout;
		}
		return 'list';
	}
	/**
	 * Which layouts the virtual window can serve. A list sums row heights into
	 * padding. Masonry packs cards into columns. A grid and a tiles face window
	 * whole rows: a row is as tall as its tallest cell, and the column count is
	 * the auto-fill track count.
	 * @returns {boolean} True when the virtual window can be used.
	 */
	canVirtualize() {
		return this.state.virtual !== false;
	}
	// Masonry with the window on: the list window packs and places the cards, not the sheet.
	packsMasonry() {
		return this.layoutMode() === 'masonry' && this.canVirtualize();
	}
	/*
	 * The height of a row with no measure. The list default is a list row; a
	 * masonry card is several times that, so masonry takes its own seed unless
	 * the owner set one.
	 */
	rowSeed() {
		const estimatedHeight = this.state.estimatedHeight;
		const given = isNumber(estimatedHeight) && estimatedHeight > 0 ? estimatedHeight : LIST_ROW_SEED;
		if (this.layoutMode() === 'masonry' && given === LIST_ROW_SEED) {
			return MASONRY_CARD_SEED;
		}
		return given;
	}
	/**
	 * The list's own scroll box: the table while tableMaxHeight bounds it.
	 * Unbounded, the list scrolls with whatever scrolls the page. The window
	 * asks once the list is attached, because the first paint reads the list
	 * options before the table exists. The engine's sentinel observer asks the
	 * same, so its root is the table before the table overflows.
	 * @returns {Element|null} The bounded table, or null.
	 */
	tableScrollRoot() {
		return this.state.tableMaxHeight ? this.refs.pl_table ?? null : null;
	}
	rowListOptions() {
		const keyFn = this.state.keyFn;
		const options = {
			rowState: this.rowState,
		};
		if (isFunction(keyFn)) {
			options.keyFn = keyFn;
		}
		const motion = this.state.motion;
		if (isTrue(motion) || isPlainObject(motion)) {
			options.motion = motion;
		} else if (noValue(motion) && this.movesByDefault()) {
			options.motion = true;
		}
		if (!this.canVirtualize()) {
			return options;
		}
		const overscan = this.state.overscan;
		options.virtual = {
			estimatedHeight: this.rowSeed(),
			overscan: isNumber(overscan) && overscan >= 0 ? overscan : 4,
		};
		options.virtual.scrollRoot = this.tableScrollRoot;
		if (this.anchorsEnd()) {
			options.virtual.hold = true;
		}
		if (this.layoutMode() === 'masonry') {
			options.virtual.layout = 'masonry';
			if (isFunction(this.state.estimateHeight)) {
				options.virtual.estimate = this.state.estimateHeight;
			}
		}
		if (this.layoutMode() === 'grid' || this.layoutMode() === 'tiles') {
			options.virtual.layout = 'grid';
		}
		return options;
	}
	/**
	 * Whether rows move when motion is unset. A log's older page is held in
	 * place under the reader, and a reorder drag flies its own rows.
	 * @returns {boolean} True when the list motion is on by default.
	 */
	movesByDefault() {
		return !this.anchorsEnd() && !isTrue(this.state.reorder);
	}
	/**
	 * Per-item `selectable` wins. Otherwise the collection flag.
	 * @param {object|null|undefined} item - Source item.
	 * @returns {boolean} True when this row shows a checkbox.
	 */
	rowShowsCheck(item) {
		const own = item?.selectable;
		if (own === true || own === false) {
			return own;
		}
		return Boolean(this.state.selectable);
	}
	/**
	 * Checkbox when this row is selectable. An empty string hides the control.
	 * @param {object|null|undefined} item - Source item.
	 * @returns {''|'check'} Choice control for the row.
	 */
	rowControl(item) {
		if (this.rowShowsCheck(item)) {
			return 'check';
		}
		return '';
	}
	/*
	 * The component that owns this collection. A collection in light DOM has
	 * no shadow host, so a host function runs as the collection.
	 */
	boundHost() {
		return this.getRootNode()?.host || this;
	}
	/**
	 * Default ui-item view, or the host's rowFlags when that function is set.
	 * Host flags are called as the shadow host. The source item is never written.
	 * @param {object} item - Source item.
	 * @param {number} index - Row index.
	 * @returns {object|null} Flags merged into the row, or null.
	 */
	rowState(item, index) {
		const hostFlags = hostMethod(this.boundHost(), this.state.rowFlags);
		if (hostFlags) {
			return hostFlags.call(this.boundHost(), item, index);
		}
		if (this.rowKind !== UIItem) {
			return null;
		}
		const position = this.state.checkboxPosition === 'end' ? 'end' : 'start';
		return {
			heading: rowHeading(item),
			value: rowValue(item),
			description: item?.description ?? '',
			dragHandle: isTrue(this.state.reorder),
			control: this.rowControl(item),
			controlPosition: position,
			size: 'sm',
		};
	}
	/**
	 * A host write of selectable, checkbox side, or reorder is not a row edit.
	 * @returns {void}
	 */
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	/**
	 * Scroll box classes. `scrollFade` reuses the core `util-scroll-fade` module
	 * (already adopted into every shadow root) rather than re-declaring the mask —
	 * true fades both edges, 'start' / 'end' / 'x' pick a single direction.
	 * @returns {string} Class string for .collection-table.
	 */
	tableClass() {
		const fade = this.state.scrollFade;
		const masked = fade === true || fade === 'start' || fade === 'end' || fade === 'x';
		return classList('collection-table', {
			'scroll-fade': fade === true,
			'scroll-fade-start': fade === 'start',
			'scroll-fade-end': fade === 'end',
			'scroll-fade-inline': fade === 'x',
			'scroll-fade-adaptive': masked,
		});
	}
	/* Inline max-height on .collection-table when the host bounds the scroll box. */
	tableScrollStyle() {
		const maxHeight = this.state.tableMaxHeight;
		if (noValue(maxHeight) || maxHeight === false || maxHeight === '') {
			return '';
		}
		const value = isNumber(maxHeight) ? `${maxHeight}px` : String(maxHeight);
		return `max-block-size:${value};overflow-x:hidden;overflow-y:auto`;
	}
	metaStatus() {
		if (this.statusChrome().loading) {
			return 'syncing…';
		}
		if (this.statusChrome().error) {
			return `error: ${this.statusChrome().error}`;
		}
		return '';
	}
	statusText() {
		if (this.statusChrome().loading) {
			return this.state.loadingMessage;
		}
		if (this.statusChrome().error) {
			return this.statusChrome().error;
		}
		return this.state.emptyMessage;
	}
	/* Any row currently visible? Unfiltered → any items; filtered → any item the
	   engine keep-predicate admits, so a filtered-to-empty view still surfaces the
	   empty message. Reads state.items (retouched on load AND on filterArg change),
	   so the empty gate stays reactive to both. */
	hasVisibleItems() {
		return this.visibleCount() > 0;
	}
	/* Foot visibility (button / loadmore modes): each returns the HIDDEN condition
	   of one part. Mutually exclusive: the LOAD MORE button while a next page
	   exists and idle; the end-of-list loading indicator while a load-more is in
	   flight; the short end-of-results marker once exhausted. */
	loadMoreHidden() {
		const status = this.statusChrome();
		return !(status.started && status.hasMore && !status.loading);
	}
	loadingMoreHidden() {
		return !(this.statusChrome().loading && this.itemList().length > 0);
	}
	endHidden() {
		const status = this.statusChrome();
		return !(status.started && !status.hasMore && this.itemList().length > 0);
	}
	prevDisabled() {
		return this.statusChrome().loading || !this.statusChrome().hasPrev;
	}
	nextDisabled() {
		return this.statusChrome().loading || !this.statusChrome().hasMore;
	}
	/**
	 * Row renderer for filter() — host `renderRow` wins; otherwise `<ui-item>`.
	 * @returns {Function|typeof WebComponent} Light-row function or row component class.
	 */
	resolveRow() {
		const row = this.state.renderRow;
		if (isString(row) || (isFunction(row) && !isCustomElementConstructor(row))) {
			return paintHostRow;
		}
		if (row) {
			return row;
		}
		if (this.layoutMode() === 'tiles') {
			return UITileCell;
		}
		return UIItem;
	}
	// The tiles face draws one hairline between its cells: the rules box wraps the grid of rows.
	rulesWrap() {
		return this.layoutMode() === 'tiles' ? 'wrap' : null;
	}
	/* Host attribute is the public checkbox side. The row places the control. */
	syncSelectableChrome() {
		const selectable = Boolean(this.state.selectable);
		this.toggleAttribute('data-selectable', selectable);
		const position = this.state.checkboxPosition === 'end' ? 'end' : 'start';
		this.dataset.checkboxPosition = position;
		this.reapplyRows();
	}
	syncReorderChrome() {
		this.toggleAttribute('data-reorder', isTrue(this.state.reorder));
		this.reapplyRows();
	}
	dragIsLocked() {
		return !isTrue(this.state.reorder);
	}
	indexOfId(id) {
		const items = this.state.items;
		if (!isArray(items)) {
			return -1;
		}
		const needle = String(id);
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			if (!item) {
				continue;
			}
			if (String(item.id ?? item.key ?? '') === needle) {
				return index;
			}
		}
		return -1;
	}
	virtualWindow() {
		const vc = this.virtualController();
		const count = isArray(this.state.items) ? this.state.items.length : 0;
		const windowStart = vc?.windowStart ?? 0;
		const windowEnd = vc?.windowEnd ?? count;
		return {
			windowStart,
			windowEnd,
		};
	}
	rowAt(index) {
		return this.list('items')?.at(index) ?? null;
	}
	/**
	 * Scroll the row at `index` to the top of the list's scroller. A virtual
	 * window that has not reached it draws it on the way.
	 * @param {number} index - The row's index among the items.
	 * @returns {void}
	 */
	scrollToIndex(index) {
		this.list('items')?.scrollToIndex(index);
	}
	rowElements() {
		const handle = this.list('items');
		const items = this.state.items;
		const elements = [];
		if (!handle || !isArray(items)) {
			return elements;
		}
		const {
			windowStart, windowEnd,
		} = this.virtualWindow();
		const dragRow = this.drag?.dragRow;
		for (let index = windowStart; index < windowEnd; index += 1) {
			const row = handle.at(index);
			if (!row || row === dragRow) {
				continue;
			}
			elements.push(row);
		}
		return elements;
	}
	/**
	 * Reorder the SOURCE items array. Live drag emits collection:input;
	 * programmatic / drop emit collection:change.
	 * @param {number} fromIndex - Absolute source index.
	 * @param {number} toIndex - Absolute source index.
	 * @param {boolean} [live] - True during pointer drag.
	 * @returns {boolean} True when the array mutated.
	 */
	moveItem(fromIndex, toIndex, live) {
		if (this.order.splice(fromIndex, toIndex) !== true) {
			return false;
		}
		const payload = {
			items: this.state.items,
			from: fromIndex,
			to: toIndex,
		};
		if (isTrue(live)) {
			this.emit('collection:input', payload);
		} else {
			this.emit('collection:change', payload);
		}
		if (this.drag?.active) {
			this.virtualController()?.pinIndex(toIndex);
		}
		return true;
	}
	commitDrag(fromIndex, toIndex) {
		this.emit('collection:change', {
			items: this.state.items,
			from: fromIndex,
			to: toIndex,
		});
	}
	handleDragEnd(info) {
		this.syncFocusPin();
		info?.row?.classList.remove('is-virtual-pin');
		this.slotScroller = null;
		this.order.settle(info?.cancelled === true);
	}
	captureDragOrder() {
		this.order.capture();
	}
	handleDragBegin(domEvent) {
		if (!isTrue(this.state.reorder) || this.drag.active) {
			return;
		}
		const data = domEvent.detail?.data;
		const id = eventRowId(data);
		const fromIndex = this.indexOfId(id);
		if (fromIndex < 0) {
			return;
		}
		const row = this.rowAt(fromIndex);
		if (!row) {
			return;
		}
		this.captureDragOrder();
		this.slotScroller = scrollRootOf(this);
		this.drag.edgeScroll = this.tableScroller();
		this.drag.start(domEvent, fromIndex, row);
		if (this.drag.active) {
			this.virtualController()?.pinIndex(fromIndex);
		}
		if (domEvent.type === 'item:grab') {
			this.emit('collection-item:drag', {
				id,
				clientX: data?.clientX,
				clientY: data?.clientY,
				pointerId: data?.pointerId,
			});
		}
	}
	/**
	 * Bounded tables scroll inside `.collection-table`. Nearest-from-host
	 * would miss that descendant and pan the page instead.
	 * @returns {Element|true} Table scroller, or nearest-ancestor fallback.
	 */
	tableScroller() {
		const table = this.shadowRoot?.querySelector('.collection-table');
		if (table && this.state.tableMaxHeight) {
			return table;
		}
		return true;
	}
	/**
	 * The source index a dragged row moves to. A row in the window passes its
	 * neighbours by its centre (slotPastNeighbours). A row pinned outside the
	 * window is out of flow, so the window's rows are the slots it can enter.
	 * @param {{clientX: number, clientY: number}} pointerEvent - Pointer position.
	 * @returns {number} Absolute source index.
	 */
	resolveDragIndex(pointerEvent) {
		const drag = this.drag;
		const {
			windowStart, windowEnd,
		} = this.virtualWindow();
		const space = scrollBox(this.slotScroller || scrollRootOf(this));
		const point = toContent(pointerEvent.clientX, pointerEvent.clientY, space);
		const restMids = this.restSlotMids(windowStart, windowEnd, space);
		const slot = drag.dragIndex - windowStart;
		if (slot >= 0 && slot < restMids.length) {
			return windowStart + slotPastNeighbours(restMids, point.y - drag.grabOffsetY + (drag.grabHeight / 2), slot);
		}
		return windowStart + indexFromSlotMids(restMids, point.y, slot);
	}
	/**
	 * Where each mounted slot's centre rests, in content space and the current
	 * order: from the row host's content edge, past its top pad, by each row's
	 * size and the row gap. A row still gliding to its slot (FLIP) is painted
	 * off it, so a row's box gives its size only, never its place.
	 * @param {number} windowStart - First mounted source index.
	 * @param {number} windowEnd - End of the mounted window (exclusive).
	 * @param {object} space - scrollBox of the drag's scroller.
	 * @returns {Array<number>} One rest centre per mounted slot.
	 */
	restSlotMids(windowStart, windowEnd, space) {
		const host = this.refs.pl_rows;
		const handle = this.list('items');
		if (!host || !handle) {
			return [];
		}
		const rows = [];
		for (let index = windowStart; index < windowEnd; index += 1) {
			rows.push(handle.at(index));
		}
		return restMidsFromSizes(host, rows, space);
	}
	handleItemChange(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		// Deep-write checked on the bound item so list assignState stays in sync
		// when the same id reappears (virtual recycle / re-filter).
		const items = this.state.items;
		const itemCount = items.length;
		const id = eventRowId(data);
		const checked = Boolean(data.checked);
		let source = null;
		for (let index = 0; index < itemCount; index += 1) {
			const item = items[index];
			if (item && (item.id === id || item.key === id)) {
				source = item;
				if (item.checked !== checked) {
					item.checked = checked;
				}
				break;
			}
		}
		const payload = {
			id,
			checked,
			item: data.item ?? selectionSnapshot(source, id, checked),
		};
		this.emit('collection:select', payload);
		if (domEvent.type === 'item:change') {
			this.emit('collection-item:change', payload);
		}
	}
	hasFilterBar() {
		const series = this.state.filters;
		return isArray(series) && series.length > 0;
	}
	handleFilterBarChange(domEvent) {
		const value = domEvent.detail?.data?.value;
		this.state.filterArg = isPlainObject(value) ? value : {};
	}
	filterBarMarkup() {
		if (!this.hasFilterBar()) {
			return '';
		}
		return this.htmlElement`
			<div class="collection-filters">
				<ui-filter-bar
					.state.filters=${this.state.filters}
					.state.value=${this.state.filterArg}
					.state.collapsible=${this.state.collapsible}
					@filter-bar:change=${this.handleFilterBarChange}></ui-filter-bar>
			</div>
		`;
	}
	/*
	 * The meta and controls bar, built only while showBar is on: a list with
	 * the bar off holds no count, no controls slot and no buttons.
	 */
	barMarkup() {
		if (!isTrue(this.state.showBar)) {
			return '';
		}
		return this.htmlElement`
			<div class="collection-bar" data-direction="row" data-wrap data-align="center" data-justify="between" data-column-gap="base" data-row-gap="sm">
				<div class="collection-meta" data-direction="row" data-inline data-wrap data-align="baseline" data-column-gap="xs" data-row-gap="2xs">
					${this.countPart}
					<span class="collection-status">${this.metaStatus}</span>
				</div>
				<div class="collection-controls" data-direction="row" data-inline data-wrap data-align="center" data-gap="xs">
					<slot name="controls"></slot>
					${this.pagingToggleMarkup}
					${this.refreshMarkup}
				</div>
			</div>
		`;
	}
	// The paging-style toggle, built only while it shows.
	pagingToggleMarkup() {
		if (this.pagingToggleHidden()) {
			return '';
		}
		return this.htmlElement`<ui-button class="collection-button" .state.variant=${'outline'} .state.tone=${'muted'} .state.size=${'xs'} .state.text=${this.styleToggleLabel} .state.leadicon=${this.styleToggleIcon} @button:click=${this.toggleStyle}></ui-button>`;
	}
	// Refresh, built only while it shows.
	refreshMarkup() {
		if (this.refreshHidden()) {
			return '';
		}
		return this.htmlElement`<ui-button class="collection-button" .state.variant=${'outline'} .state.tone=${'muted'} .state.size=${'xs'} .state.text=${'Refresh'} .state.leadicon=${'refresh-cw'} @button:click=${this.refresh}></ui-button>`;
	}
	// The paged style's Prev and Next, built only while the pager shows.
	pagerMarkup() {
		if (this.pagerHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="collection-pager">
				<ui-button class="collection-button" .state.variant=${'outline'} .state.tone=${'muted'} .state.size=${'xs'} .state.text=${'Prev'} .state.leadicon=${'chevron-left'} .state.disabled=${this.prevDisabled} @button:click=${this.handlePrev}></ui-button>
				<span class="collection-page-label">page ${this.statusPage}</span>
				<ui-button class="collection-button" .state.variant=${'outline'} .state.tone=${'muted'} .state.size=${'xs'} .state.text=${'Next'} .state.trailicon=${'chevron-right'} .state.disabled=${this.nextDisabled} @button:click=${this.handleNext}></ui-button>
			</div>
		`;
	}
	// The load-more foot, built only while the load-more style can show it.
	loadMoreMarkup() {
		if (this.loadMoreBarHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="collection-loadmore-bar" #loadbar tabindex="-1">
				${this.loadMorePart}
				${this.loadingMorePart}
				${this.endPart}
			</div>
		`;
	}
	loadingWords() {
		return 'Loading';
	}
	/*
	 * What the one live region says: the loading words while more items load,
	 * else the end words while the end shows, else nothing. It reads state alone
	 * (itemsStatus, items, the paging style and its chrome flags, anchor).
	 */
	liveWords() {
		if (this.loadMoreBarHidden()) {
			return '';
		}
		if (!this.loadingMoreHidden()) {
			return this.loadingWords();
		}
		if (!this.endHidden()) {
			return this.endLabel();
		}
		return '';
	}
	/*
	 * The count, the empty message and the three foot states are in the DOM only
	 * while they show. The foot blocks carry no aria-live: the live region in
	 * render holds their words, so a block that arrives is not left to be
	 * announced on its own.
	 */
	countPart() {
		if (this.countHidden()) {
			return '';
		}
		return this.htmlElement`<span class="collection-num">${this.countLabel}</span>`;
	}
	emptyPart() {
		if (this.hasVisibleItems()) {
			return '';
		}
		return this.htmlElement`<div class="collection-empty" ?data-error=${this.statusError}>${this.statusText}</div>`;
	}
	loadMorePart() {
		if (this.loadMoreHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-button #loadmore class="collection-loadmore" .state.variant=${'solid'} .state.tone=${'primary'} .state.text=${this.loadMoreLabel} @button:click=${this.handleLoadMore}>
				<ui-icon slot="trail" class="collection-loadmore-arrow" aria-hidden="true" .state.name=${this.loadMoreIcon} .state.size=${'sm'}></ui-icon>
			</ui-button>
		`;
	}
	loadingMorePart() {
		if (this.loadingMoreHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="collection-loading-more" data-direction="row" data-inline data-align="center" data-gap="xs" aria-hidden="true">
				<span class="collection-spinner"></span>
				<span>${this.loadingWords}</span>
			</div>
		`;
	}
	endPart() {
		if (this.endHidden()) {
			return '';
		}
		return this.htmlElement`<div class="collection-end" data-direction="row" data-inline data-align="center" data-gap="sm" aria-hidden="true">${this.endLabel}</div>`;
	}
	sentinelMarkup() {
		return this.htmlElement`<div class="collection-sentinel" #pl_sentinel aria-hidden="true"></div>`;
	}
	render() {
		this.toggleAttribute('data-bounded', Boolean(this.state.tableMaxHeight));
		/*
		 * filter() needs the class or function value, not a method ref (a method
		 * ref would be a light-row renderer). The installed list keeps the renderer
		 * it was installed with, so the kind is read only while no list is
		 * installed: rowState then always matches the rows on screen.
		 */
		if (!this.list('items')) {
			this.rowKind = this.resolveRow();
		}
		const prior = this.anchorsEnd();
		this.html`
			<div class="collection-shell" data-anchor=${this.anchorName} data-direction="column" data-gap="md" @item:change=${this.handleItemChange} @item:grab=${this.handleDragBegin} @collection-item:change=${this.handleItemChange} @collection-item:drag=${this.handleDragBegin} @sort-button:change=${this.handleSortChange}>
				${this.filterBarMarkup}
				${this.barMarkup}
				${prior ? this.loadMoreMarkup() : ''}
				<div class=${this.tableClass()} part="table" data-direction="column" style=${this.tableScrollStyle} ?data-bounded=${Boolean(this.state.tableMaxHeight)} ?data-scroll-chain=${this.state.scrollChain} #pl_table>
					${this.list('_head', this.paintHead, this.headKey)}
					${prior ? this.sentinelMarkup() : ''}
						<div class="collection-rules" data-rules=${this.rulesWrap} ?data-pill=${this.pillShown} #pl_rules><span #pl_pill class="collection-pill glide-pill" data-pace="fast" aria-hidden="true" ?hidden=${this.pillHidden}></span><div class="collection-rows" data-layout=${this.layoutMode} ?data-packed=${this.packsMasonry} #pl_rows @focusin=${this.handleRowsFocusIn} @focusout=${this.handleRowsFocusOut}>${this.filter('items', this.rowKind, this.collection('items')?.keepItem, this.rowListOptions())}</div></div>
					${this.emptyPart}
					${prior ? '' : this.sentinelMarkup()}
				</div>
				${this.pagerMarkup}
				${prior ? '' : this.loadMoreMarkup()}
				<div class="visually-hidden" aria-live="polite" aria-atomic="true">${this.liveWords}</div>
			</div>
		`;
	}
}
customElements.define('ui-collection', UICollection);
