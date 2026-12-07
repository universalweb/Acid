/**
 * <i0-component name="command-palette" tag="ui-command-palette" version="1.3.1">
 *
 * NAME: command-palette
 * TAG: ui-command-palette
 * CATEGORY: base>overlays>dialogs
 * TAGS: commands, palette, hotkey, actions, filter, keyboard, quick-open
 * VERSION: 1.3.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-command-palette — the ⌘K palette over a fixed set of commands.
 * Typing narrows the rows in place, one pill glides to the active row
 * under the keys and the pointer, and Enter or a click runs it. It
 * composes UIModal (glass, focus trap, backdrop), UISearchInput, a
 * virtual UICollection of ui-command-item rows on the list motion,
 * ui-empty-state, and this.hotKey('mod+k'). ui-search-palette is the
 * same shell over data it does not hold.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-button @button:click=${this.handleOpen}>Commands</ui-button>
 * <ui-command-palette
 *   .state.items=${this.state.items}
 *   .state.open=${this.state.open}
 *   @command-palette:select=${this.handleSelect}
 *   @command-palette:close=${this.handleClose}></ui-command-palette>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // command-palette:select detail.data is item.
 * // command-palette:close carries no detail.data. The palette sets its own open false.
 * // The parent has to set open false too, or the next Commands press is not a change.
 * static state = {
 *   open: false,
 *   picked: '',
 *   items: [
 *     {
 *       label: 'Copy',
 *       description: 'Copy the address',
 *       value: 'copy',
 *       keyboard: 'mod+c',
 *       group: 'Edit',
 *     },
 *     {
 *       label: 'Switch theme',
 *       value: 'theme',
 *       group: 'View',
 *     },
 *   ],
 * };
 * handleOpen() {
 *   this.state.open = true;
 * }
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.item.value;
 * }
 * handleClose() {
 *   this.state.open = false;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * command-palette:select { item:object }
 * command-palette:open
 * command-palette:close
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-search-palette
 * ui-command-item
 * ui-modal
 * ui-collection
 * ui-search-input
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/empty-state/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/keyboard/index.js';
import 'uwc/media-lightbox/index.js';
import 'uwc/modal/index.js';
import 'uwc/search-input/index.js';
import {
	isArray, isFunction, nextStop, WebComponent,
} from 'uwc';
import { COLLECTION_EVENT } from 'uwc/collection/index.js';
import { optionIdFor, UICommandItem } from 'uwc/command-item/index.js';
import { previewKind } from 'uwc/command-preview/index.js';
import { linkAriaElement } from 'uwc/core/dom/aria.js';
import { ResizeWatch } from 'uwc/core/dom/resizeWatch.js';
const NO_IMAGES = [];
const ROW_STYLES = new URL('./command-rows.css', import.meta.url).href;
/**
 * Default keep-predicate for UICollection.filter / filterArg.
 * Case-insensitive substring over label, then keywords.
 * @param {object} item - Command item.
 * @param {string} query - Live filterArg.
 * @returns {boolean} Whether the row stays visible.
 */
export function matchCommandItem(item, query) {
	if (!item || item.separator) {
		return !query;
	}
	if (!query) {
		return true;
	}
	const needle = String(query).toLowerCase();
	const label = String(item.label ?? '').toLowerCase();
	if (label.includes(needle)) {
		return true;
	}
	const keywords = item.keywords;
	if (typeof keywords === 'string') {
		return keywords.toLowerCase().includes(needle);
	}
	if (!Array.isArray(keywords)) {
		return false;
	}
	const keywordCount = keywords.length;
	for (let index = 0; index < keywordCount; index += 1) {
		if (String(keywords[index]).toLowerCase().includes(needle)) {
			return true;
		}
	}
	return false;
}
function commandItemKey(item, index) {
	return item.key ?? item.value ?? index;
}
const COLUMN_WIDTH_REM = 16;
const MAXIMUM_COLUMNS = 6;
/**
 * How many columns an expanded palette lays its groups in: about 16rem each, 1 to 6.
 * @param {number} width - The rows' inline size in px.
 * @param {number} remPixels - Pixels in one rem.
 * @returns {number} Column count.
 */
export function columnCountFor(width, remPixels) {
	const fit = Math.floor(width / (COLUMN_WIDTH_REM * remPixels));
	return Math.min(MAXIMUM_COLUMNS, Math.max(1, fit));
}
/**
 * Fills columns left to right with whole groups, starting a new column when the next group would pass a height.
 * @param {number[]} weights - Each group's row count, its header included.
 * @param {number} limit - The tallest a column may be. A group taller than it still takes a column to itself.
 * @returns {number[]} The 1-based column of each group.
 */
function fillColumns(weights, limit) {
	const placed = [];
	let column = 1;
	let height = 0;
	const groupCount = weights.length;
	for (let groupIndex = 0; groupIndex < groupCount; groupIndex += 1) {
		if (height > 0 && height + weights[groupIndex] > limit) {
			column += 1;
			height = 0;
		}
		height += weights[groupIndex];
		placed.push(column);
	}
	return placed;
}
/**
 * Splits groups, kept in list order, into at most columnCount columns so the tallest column is as short as it can be.
 * The first columns take the first groups, so the rows read down one column, then down the next. The tallest height is
 * found by binary search between the largest group and the sum of all, fillColumns answering whether a height fits.
 * @param {number[]} weights - Each group's row count, its header included.
 * @param {number} columnCount - The most columns to use.
 * @returns {number[]} The 1-based column of each group. Fewer columns than columnCount may be used.
 */
export function balancedColumns(weights, columnCount) {
	if (weights.length === 0) {
		return [];
	}
	let low = Math.max(...weights);
	let high = weights.reduce(sumWeights, 0);
	while (low < high) {
		const middle = Math.floor((low + high) / 2);
		const placed = fillColumns(weights, middle);
		if (placed[placed.length - 1] <= columnCount) {
			high = middle;
		} else {
			low = middle + 1;
		}
	}
	return fillColumns(weights, low);
}
function sumWeights(total, weight) {
	return total + weight;
}
export class UICommandPalette extends WebComponent {
	static url = import.meta.url;
	static styles = {
		command: './index.css',
	};
	static state = {
		items: [],
		open: false,
		query: '',
		/*
		 * Milliseconds. 0 applies the query on the same input. Opening does
		 * not wait: the first window is the collection load.
		 */
		debounce: 0,
		placeholder: 'Type a command or search…',
		emptyMessage: 'No results found.',
		hotkey: 'mod+k',
		/*
		 * The layer behind the palette: dim, or clear, which draws nothing so the
		 * page stays in view while a press outside still closes it. Empty dims.
		 */
		backdrop: '',
		// The dialog's accessible name.
		label: 'Command palette',
		/*
		 * Where the palette sits: 'center', or 'top', which hangs it near the
		 * top so the field stays still while the rows grow and shrink.
		 */
		placement: 'center',
		/*
		 * True while the rows are fetched: the field shows its spinner, and the
		 * rows on view dim if the wait runs long.
		 */
		loading: false,
		filterFn: null,
		activeIndex: -1,
		rowStyles: ROW_STYLES,
		// The active row's preview in a pane beside the list or above the field. A row with none shows its basics.
		showPreview: true,
		// 'side' beside the list, 'top' above the field, 'auto' side from 56rem of viewport and top below it.
		previewPlacement: 'auto',
		// True once a visible row has had a preview this open session. The palette writes it, so the pane stays put while the active row moves.
		previewSeen: false,
		/*
		 * The open Quick Look: { kind, item, images }, or null. Space opens it for the active row
		 * when the pane is off (showPreview false). The palette writes it.
		 */
		quickLook: null,
		// A toggle in the field widens the palette and lays its groups in columns, once two groups are on view.
		expandable: true,
		expanded: false,
		// How many columns fit the rows' width, 1 to 6. The palette writes it.
		columnCount: 1,
		// How many of them the rows fill, from the groups on view. The palette writes it.
		columnsUsed: 1,
	};
	/* Stable collection config — merged via `.state=`. filter is installed in
	   onConnect so the keep-predicate can read instance filterFn / query. */
	listConfig = {
		loader: null,
		renderRow: UICommandItem,
		keyFn: commandItemKey,
		filter: null,
		showBar: false,
		/*
		 * The loader returns every command at once, so the list builds no
		 * load-more foot, and the list's live region never speaks its words.
		 */
		showLoadMore: false,
		virtual: true,
		estimatedHeight: 36,
		overscan: 4,
		tableMaxHeight: '20rem',
		pagingStyle: 'button',
		itemNoun: 'commands',
		listbox: true,
		listboxLabel: 'Commands',
		// One pill glides to the active row, under the keys and the pointer.
		activePill: true,
		/*
		 * Results move as the query narrows them: a row that drops out fades
		 * where it stood, the rows that stay slide to their new places, and a
		 * row that comes in rises on a short stagger.
		 */
		motion: {
			enter: 'fade-in-up',
			leave: 'fade-out',
		},
	};
	// The expanded list's config: the palette's own with the virtual window off. Built in onConnect.
	columnConfig = null;
	listboxWatch = null;
	listboxWatched = null;
	virtualStampHooked = false;
	queryFieldSynced = false;
	/*
	 * True while the active row moves because the pointer rests on it. That
	 * row is in view already, and scrolling it to the edge under a still
	 * pointer would move another row under it.
	 */
	pointerActive = false;
	/*
	 * True after the last input was row navigation: an arrow, Home, End, or the pointer moving the
	 * active row. Typing, an edit or a paste clears it. Space reads it (see handleKeydown).
	 */
	navigatedLast = false;
	/*
	 * True from an open until its session ends. close(), the modal's own close and a write of
	 * open false all end it once (handleModalClose), so the next open starts clean.
	 */
	sessionOpen = false;
	onConnect() {
		const command = this;
		// The engine's request carries the signal a newer load aborts.
		this.listConfig.loader = function loadCommandItems(request) {
			return command.loadItems(request);
		};
		this.listConfig.filter = function keepCommandItem(item, query) {
			return command.runFilter(item, query);
		};
		this.modalFocusTarget = function modalFocusTarget() {
			return command.refs.query;
		};
		this.matchActiveRow = function matchActiveRow(candidate) {
			return command.rowMatchesActive(candidate);
		};
		// The expanded list asks for the rows the palette already holds: a search palette's search runs once, in the list below.
		this.columnConfig = {
			...this.listConfig,
			loader() {
				return command.itemsPage();
			},
			virtual: false,
			tableMaxHeight: '36rem',
		};
		this.hotKey(this.state.hotkey, this.handleHotkey);
		this.observe('open', this.syncOpen);
		this.observe('items', this.handleItemsChange);
		this.observe('query', this.handleQueryChange);
		this.observe('activeIndex', this.handleActiveChange);
		this.observe('showPreview', this.syncPreviewSeen);
		this.observe([
			'showPreview',
			'previewPlacement',
			'previewSeen',
			'expandable',
			'expanded',
		], this.reflectHost);
		this.observe('expanded', this.handleExpandedChange);
		this.observe('columnCount', this.handleColumnCountChange);
		/*
		 * One listener. Input keydown is composed and bubbles to the host.
		 * A second listener on the input runs every key twice.
		 */
		this.on('keydown', this.handleKeydown);
		if (this.state.open) {
			this.resetActive();
			this.syncPreviewSeen();
		}
		this.reflectHost();
	}
	onDisconnect() {
		this.listboxWatch?.disconnect();
		this.listboxWatched = null;
	}
	onRendered() {
		this.watchListbox();
		if (this.queryFieldSynced !== true) {
			this.queryFieldSynced = true;
			this.syncQueryField();
		}
		this.syncInputAria();
		this.hookVirtualStamp();
		this.stampRowFlags();
		this.syncOpen(this.state.open);
	}
	/*
	 * The items the rows are drawn from: the commands. A palette built on this
	 * one answers with its own rows, and every read below goes through here.
	 */
	paletteItems() {
		const items = this.state.items;
		return isArray(items) ? items : [];
	}
	loadItems() {
		return this.itemsPage();
	}
	/**
	 * Every row the palette holds, as the one page a collection's loader answers.
	 * @returns {{items: object[], nextCursor: null, hasMore: boolean, totalCount: number}} The page.
	 */
	itemsPage() {
		const list = this.paletteItems();
		return {
			items: list,
			nextCursor: null,
			hasMore: false,
			totalCount: list.length,
		};
	}
	runFilter(item, query) {
		const custom = this.state.filterFn;
		if (isFunction(custom)) {
			return custom(item, query) === true;
		}
		return matchCommandItem(item, query);
	}
	refreshList() {
		this.emit(COLLECTION_EVENT.REFRESH);
	}
	enabledIndexes() {
		const items = this.paletteItems();
		const query = this.state.query;
		const indexes = [];
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			const item = items[index];
			if (item && !item.separator && !item.disabled && this.runFilter(item, query)) {
				indexes.push(index);
			}
		}
		return indexes;
	}
	/**
	 * Whether any row the query leaves on view carries a preview.
	 * @returns {boolean} True when one does.
	 */
	visibleRowHasPreview() {
		const items = this.paletteItems();
		const query = this.state.query;
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			const item = items[index];
			if (item && !item.separator && item.preview && this.runFilter(item, query)) {
				return true;
			}
		}
		return false;
	}
	/*
	 * The pane appears with the first preview an open session meets and stays,
	 * so moving between rows with and without one never makes it come and go.
	 * An open() starts the next session over.
	 */
	syncPreviewSeen() {
		if (this.state.previewSeen || this.state.showPreview !== true || !this.state.open) {
			return;
		}
		if (this.visibleRowHasPreview()) {
			this.state.previewSeen = true;
		}
	}
	previewShown() {
		return this.state.showPreview === true && this.state.previewSeen === true;
	}
	previewPlacementToken() {
		const placement = this.state.previewPlacement;
		if (placement === 'side' || placement === 'top') {
			return placement;
		}
		return 'auto';
	}
	// The host carries the pane's placement and whether it shows, so the sheet can lay the dialog out (and decide 'auto' by viewport).
	reflectHost() {
		this.dataset.previewPlacement = this.previewPlacementToken();
		this.toggleAttribute('data-preview', this.previewShown());
		this.toggleAttribute('data-expanded', this.isExpanded());
	}
	// Expanded lays the groups in columns. It needs expandable, so a palette that turns it off collapses.
	isExpanded() {
		return this.state.expandable === true && this.state.expanded === true;
	}
	/**
	 * The collection that shows the rows now: the column list while expanded, else the virtual one.
	 * Every read of the live list goes through here.
	 * @returns {HTMLElement|null} The ui-collection, or null before it is in the DOM.
	 */
	listElement() {
		if (this.isExpanded()) {
			return this.refs.columns ?? null;
		}
		return this.refs.list ?? null;
	}
	hasVisibleItems() {
		const items = this.paletteItems();
		const query = this.state.query;
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			const item = items[index];
			if (item && !item.separator && this.runFilter(item, query)) {
				return true;
			}
		}
		return false;
	}
	/**
	 * The active row's item: the row the keys and the pointer last moved to.
	 * @returns {object|null} The item, or null while no row is active.
	 */
	activeItem() {
		return this.paletteItems()[this.state.activeIndex] ?? null;
	}
	activeOptionId() {
		const item = this.activeItem();
		if (!item || item.separator) {
			return '';
		}
		return optionIdFor(item);
	}
	resetActive() {
		const indexes = this.enabledIndexes();
		if (indexes.indexOf(this.state.activeIndex) !== -1) {
			return;
		}
		this.activateFirst(indexes);
	}
	/**
	 * The first row that can run becomes the active row, or none when none can.
	 * @param {number[]} indexes - Enabled indexes, from enabledIndexes().
	 * @returns {void}
	 */
	activateFirst(indexes) {
		this.state.activeIndex = indexes.length ? indexes[0] : -1;
	}
	/*
	 * active / groupStart are ROW state, never written onto caller items.
	 * Nested item.N.active would notify the `items` bucket and re-enter
	 * handleItemsChange → collection reset (set-loop).
	 */
	stampRowFlags() {
		const list = this.listElement();
		if (!list) {
			return;
		}
		const rows = isFunction(list.findComponents) ? list.findComponents('ui-command-item') : [];
		const rowCount = rows.length;
		if (!rowCount) {
			return;
		}
		const byValue = new Map();
		for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
			const row = rows[rowIndex];
			if (!row.state.separator) {
				byValue.set(row.state.value, row);
			}
		}
		const items = this.paletteItems();
		const query = this.state.query;
		const activeIndex = this.state.activeIndex;
		const layout = this.columnLayout(items, query);
		let lastGroup = '';
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			const item = items[index];
			if (!item || item.separator || !this.runFilter(item, query)) {
				continue;
			}
			const group = item.group || '';
			const groupStart = group !== '' && group !== lastGroup;
			if (group) {
				lastGroup = group;
			}
			const row = byValue.get(item.value);
			if (!row) {
				continue;
			}
			const nextActive = index === activeIndex;
			const columnStart = layout.starts.has(index);
			if (row.state.active !== nextActive || row.state.groupStart !== groupStart || row.state.columnStart !== columnStart) {
				row.assignState({
					active: nextActive,
					groupStart,
					columnStart,
				});
			}
		}
		if (this.state.columnsUsed !== layout.used) {
			this.state.columnsUsed = layout.used;
		}
	}
	/**
	 * Where an expanded palette breaks its columns. Groups stay in list order, split by balancedColumns, and
	 * consecutive ungrouped rows count as one group with no header. Collapsed, nothing breaks.
	 * @param {object[]} items - The palette's items.
	 * @param {string} query - The applied query.
	 * @returns {{starts: Set<number>, used: number}} The item indexes that start columns 2 and up, and how many columns the rows fill.
	 */
	columnLayout(items, query) {
		const starts = new Set();
		if (!this.isExpanded()) {
			return {
				starts,
				used: 1,
			};
		}
		const groups = [];
		let lastKey = null;
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			const item = items[index];
			if (!item || item.separator || !this.runFilter(item, query)) {
				continue;
			}
			const key = item.group || '';
			if (key !== lastKey || groups.length === 0) {
				groups.push({
					key,
					first: index,
					rowCount: 0,
				});
				lastKey = key;
			}
			groups[groups.length - 1].rowCount += 1;
		}
		const weights = [];
		const groupCount = groups.length;
		for (let groupIndex = 0; groupIndex < groupCount; groupIndex += 1) {
			const group = groups[groupIndex];
			weights.push(group.rowCount + (group.key ? 1 : 0));
		}
		const placed = balancedColumns(weights, this.state.columnCount);
		for (let groupIndex = 1; groupIndex < groupCount; groupIndex += 1) {
			if (placed[groupIndex] !== placed[groupIndex - 1]) {
				starts.add(groups[groupIndex].first);
			}
		}
		return {
			starts,
			used: placed[groupCount - 1] ?? 1,
		};
	}
	/**
	 * How many groups the rows on view fall in, counted up to a limit.
	 * @param {number} limit - Stop counting here.
	 * @returns {number} Groups seen, at most limit.
	 */
	visibleGroupCount(limit) {
		const items = this.paletteItems();
		const query = this.state.query;
		const itemCount = items.length;
		let lastGroup = '';
		let groupCount = 0;
		for (let index = 0; index < itemCount && groupCount < limit; index += 1) {
			const item = items[index];
			if (!item || item.separator || !this.runFilter(item, query)) {
				continue;
			}
			const group = item.group || '';
			if (group && group !== lastGroup) {
				groupCount += 1;
			}
			if (group) {
				lastGroup = group;
			}
		}
		return groupCount;
	}
	hookVirtualStamp() {
		const list = this.listElement();
		if (!list || this.virtualStampHooked || this.isExpanded()) {
			return;
		}
		const spot = list.list('items')?.spot;
		if (!spot) {
			return;
		}
		this.virtualStampHooked = true;
		const prior = spot.onVirtualWindow;
		const command = this;
		spot.onVirtualWindow = function onCommandVirtualWindow(windowStart) {
			if (isFunction(prior)) {
				prior.call(list, windowStart);
			}
			command.stampRowFlags();
		};
	}
	scrollActiveIntoView() {
		const item = this.activeItem();
		const list = this.listElement();
		if (!item || !list) {
			return;
		}
		const row = list.findComponent('ui-command-item', this.matchActiveRow);
		if (row) {
			row.scrollIntoView({
				block: 'nearest',
			});
		}
	}
	handleItemsChange() {
		this.refreshList();
		if (this.state.open) {
			this.resetActive();
			this.syncPreviewSeen();
		}
	}
	/*
	 * A new query lights its best match. Its results start from the top, so a
	 * row it kept further down would stay lit out of view, and Enter would run
	 * a row the reader cannot see.
	 */
	handleQueryChange() {
		this.navigatedLast = false;
		const list = this.listElement();
		if (list) {
			this.applyQuery(list);
		}
		if (this.state.open) {
			this.activateFirst(this.enabledIndexes());
		}
		this.syncQueryField();
		this.stampRowFlags();
		this.syncInputAria();
		this.syncPreviewSeen();
	}
	/*
	 * A query narrows the loaded window. filterArg retouches that window
	 * and the keyed list keeps every row that stays. A reload would blank
	 * the window first and create the survivors again.
	 */
	applyQuery(list) {
		if (list.state.filterArg === this.state.query) {
			return;
		}
		this.showResultsFromTop(list);
		list.state.filterArg = this.state.query;
	}
	/*
	 * A new query's best match is its first row, and it becomes the active
	 * row. A list scrolled down would leave that row above the view, and a
	 * virtual window would not have it mounted at all, so the results start
	 * from the top. Set before the filter runs, the window is cut for the top.
	 */
	showResultsFromTop(list) {
		const scroller = list.state.tableMaxHeight ? list.scrollEl() : null;
		if (scroller && scroller.scrollTop > 0) {
			scroller.scrollTop = 0;
		}
	}
	handleActiveChange() {
		this.stampRowFlags();
		if (this.pointerActive) {
			this.pointerActive = false;
		} else {
			this.scrollActiveIntoView();
		}
		this.syncInputAria();
	}
	/*
	 * The pointer rests on a row (command-item:point): it becomes the active
	 * row, and the pill glides to it. A row the filter hides, a disabled row
	 * and the active row never ask.
	 */
	handleItemPoint(domEvent) {
		const index = this.indexOfValue(domEvent.detail?.data?.value);
		if (index < 0 || index === this.state.activeIndex) {
			return;
		}
		// Only a pointer that moves the active row counts as navigation, so a resting hand never opens Quick Look.
		this.navigatedLast = true;
		this.pointerActive = true;
		this.state.activeIndex = index;
	}
	handleListPainted() {
		this.stampRowFlags();
		this.syncPreviewSeen();
		/*
		 * The live list is only reliably resolvable once the collection has painted,
		 * so re-run the ARIA pass here — the open-time pass can run before the
		 * listbox is available and would leave the controls link unset.
		 */
		this.syncInputAria();
		// The column list shows what this one loaded (a search palette's answer lands here first), so it follows.
		if (this.isExpanded()) {
			this.refs.columns?.refresh();
		}
	}
	// The column list painted: its rows take their flags and column breaks, and the active row comes into view.
	handleColumnsPainted() {
		this.stampRowFlags();
		this.scrollActiveIntoView();
		this.syncInputAria();
	}
	/*
	 * The toggle keeps the query and the active row, and the field keeps focus.
	 * The rows' width changes with the palette's, so the columns follow handleColumnCountChange.
	 */
	async handleExpandToggle() {
		this.state.expanded = !this.state.expanded;
		await this.nextFrame();
		this.focusQuery();
	}
	handleExpandedChange() {
		this.syncInputAria();
		this.stampRowFlags();
		// The virtual list was hidden while expanded: it measures its window again.
		if (!this.isExpanded()) {
			this.refreshList();
		}
	}
	handleColumnCountChange() {
		if (this.isExpanded()) {
			this.stampRowFlags();
		}
	}
	// The rows' width sets the column count, so the widened palette and a narrow window both lay out right.
	watchListbox() {
		const listbox = this.refs.listbox;
		if (!listbox || this.listboxWatched === listbox) {
			return;
		}
		this.listboxWatched = listbox;
		this.listboxWatch ??= new ResizeWatch(this, 'onListboxResize');
		this.listboxWatch.observe(listbox);
	}
	onListboxResize(entries) {
		const width = entries[entries.length - 1]?.contentRect?.width ?? 0;
		const rootStyle = globalThis.getComputedStyle(globalThis.document.documentElement);
		const remPixels = Number.parseFloat(rootStyle.fontSize) || 16;
		const columnCount = columnCountFor(width, remPixels);
		if (columnCount !== this.state.columnCount) {
			this.state.columnCount = columnCount;
		}
	}
	async syncOpen(next) {
		const palette = this.refs.palette;
		if (next) {
			/*
			 * The inner dialog reports open through its leave. A dialog that is open and not leaving is
			 * this session already. One that is leaving takes the open: ui-dialog's open() lets the
			 * leave go, so no late modal:close ends the new session.
			 */
			if (palette?.state.open && palette.closing !== true) {
				return;
			}
			// A new open session starts without the pane, then finds it again on the rows it meets.
			this.state.previewSeen = false;
			this.navigatedLast = false;
			// A new session starts collapsed.
			this.state.expanded = false;
			this.sessionOpen = true;
			palette?.open();
			this.resetActive();
			this.syncPreviewSeen();
			this.stampRowFlags();
			this.emit(`${this.eventPrefix()}:open`);
			this.syncInputAria();
			// Two frames: dialog top-layer + slot projection must settle before focus.
			await this.nextFrame();
			await this.nextFrame();
			this.focusQuery();
			return;
		}
		if (palette?.state.open) {
			palette.close();
		}
	}
	/*
	 * The native field is the search input's validity anchor: its nested
	 * ui-input, then that input. Focus and the combobox ARIA share this read.
	 */
	queryInput() {
		return this.refs.query?.validityAnchor?.() ?? null;
	}
	focusQuery() {
		const field = this.refs.query;
		if (!field) {
			return;
		}
		if (typeof field.focus === 'function') {
			field.focus();
		}
		const nativeInput = this.queryInput();
		nativeInput?.focus();
	}
	/**
	 * Push the applied query into the field. Typing owns the field until
	 * search-input:search writes query, so a parent render does not bind
	 * over the in-progress text.
	 * @returns {void}
	 */
	syncQueryField() {
		const field = this.refs.query;
		if (!field) {
			return;
		}
		const next = this.state.query ?? '';
		if (field.state.value !== next) {
			field.state.value = next;
		}
	}
	/*
	 * ARIA IDREFs cannot cross a shadow boundary, and this palette spans THREE
	 * roots: the real <input> is inside ui-search-input's ui-input, `#command-list` is the
	 * ui-collection host in OUR root, and every ui-command-item is inside
	 * ui-collection's. So `aria-controls="command-list"` was set on an element that
	 * could not see its target. Measured, not assumed: from the input's own
	 * root, getElementById returned null for it.
	 *
	 * `ariaControlsElements` takes an element REFERENCE and IS valid here,
	 * because the collection host sits in a shadow-including ANCESTOR scope of
	 * the input. Verified in-browser: the property reads back as that host.
	 *
	 * `aria-activedescendant` cannot live on the input: the options sit in a
	 * sibling tree (ui-collection's shadow). Hosting a shadow is also not an
	 * ancestor scope, so putting it on the collection HOST is equally inert.
	 * The real relationship is inside the collection: `.collection-rows` (opt-in
	 * `listbox: true`) and the option CEs share that shadow.
	 */
	syncInputAria() {
		const nativeInput = this.queryInput();
		if (!nativeInput) {
			return;
		}
		nativeInput.setAttribute('role', 'combobox');
		nativeInput.setAttribute('aria-controls', 'command-list');
		nativeInput.setAttribute('aria-autocomplete', 'list');
		nativeInput.setAttribute('aria-expanded', this.state.open ? 'true' : 'false');
		nativeInput.removeAttribute('aria-activedescendant');
		const listbox = this.listElement();
		linkAriaElement(nativeInput, 'ariaControlsElements', listbox ? [listbox] : []);
		linkAriaElement(nativeInput, 'ariaActiveDescendantElement', null);
	}
	handleQuery(domEvent) {
		const next = domEvent.detail?.data?.value ?? '';
		if (next !== this.state.query) {
			this.state.query = next;
		}
	}
	/*
	 * search-input:submit. Enter dropped the field's pending debounce, and the
	 * same key reaches handleKeydown next. The state bus runs observers on a
	 * microtask, so the typed text is applied here, before that key picks. The
	 * query observer runs again after, and finds the query applied.
	 */
	handleQuerySubmit(domEvent) {
		const next = domEvent.detail?.data?.value ?? '';
		if (next === this.state.query) {
			return;
		}
		this.state.query = next;
		this.handleQueryChange();
	}
	handleHotkey() {
		this.toggle();
	}
	handleKeydown(domEvent) {
		if (!this.state.open) {
			return;
		}
		// While Quick Look is open the palette ignores every key: Space or Escape closes Quick Look alone.
		if (this.state.quickLook) {
			this.handleQuickLookKey(domEvent);
			return;
		}
		switch (domEvent.key) {
			/*
			 * Space opens Quick Look, the row's preview, only when the pane is off (showPreview false), the
			 * active row has a preview, and either the field is empty or the last thing done was moving
			 * between rows (arrows, Home, End, or the pointer resting on one). Typing, a paste or an edit
			 * ends that, so "pump station" keeps its space. With no Quick Look to open, Space types a space.
			 */
			case ' ': {
				if (this.canQuickLook(domEvent)) {
					domEvent.preventDefault();
					this.openQuickLook(this.activeItem());
				} else {
					this.navigatedLast = false;
				}
				break;
			}
			/*
			 * Up and Down walk the rows in their flat list order, whatever columns an expanded palette
			 * lays them in. Left and Right are not handled here on purpose: they stay with the field's
			 * caret, expanded or not, so a query can always be edited.
			 */
			case 'ArrowDown': {
				domEvent.preventDefault();
				this.move(1);
				break;
			}
			case 'ArrowUp': {
				domEvent.preventDefault();
				this.move(-1);
				break;
			}
			case 'Home': {
				domEvent.preventDefault();
				this.moveToEdge(0);
				break;
			}
			case 'End': {
				domEvent.preventDefault();
				this.moveToEdge(-1);
				break;
			}
			case 'Enter': {
				domEvent.preventDefault();
				this.pickActive();
				break;
			}
			// Escape closes from the field, a query in it included, or from anywhere else in the palette.
			case 'Escape': {
				domEvent.preventDefault();
				this.close();
				break;
			}
			default: {
				// A printable key (a paste's V included), Backspace and Delete edit the field.
				if (domEvent.key.length === 1 || domEvent.key === 'Backspace' || domEvent.key === 'Delete') {
					this.navigatedLast = false;
				}
				break;
			}
		}
	}
	move(delta) {
		this.navigatedLast = true;
		const next = nextStop(this.enabledIndexes(), this.state.activeIndex, delta, true);
		if (next !== -1) {
			this.state.activeIndex = next;
		}
	}
	moveToEdge(edge) {
		this.navigatedLast = true;
		const indexes = this.enabledIndexes();
		if (!indexes.length) {
			return;
		}
		this.state.activeIndex = edge < 0 ? indexes[indexes.length - 1] : indexes[0];
	}
	/**
	 * Whether this Space press has a Quick Look to open. Any modifier, or a key in an input method, never does.
	 * @param {KeyboardEvent} domEvent - The keydown.
	 * @returns {boolean} True when Quick Look opens.
	 */
	canQuickLook(domEvent) {
		if (this.state.showPreview === true || domEvent.isComposing || domEvent.ctrlKey || domEvent.metaKey || domEvent.altKey || domEvent.shiftKey) {
			return false;
		}
		if (!this.activeItem()?.preview) {
			return false;
		}
		return this.queryIsEmpty() || this.navigatedLast;
	}
	// The field's live text: a typed query is not in state while the debounce waits.
	queryIsEmpty() {
		const typed = this.queryInput()?.value ?? this.state.query;
		return String(typed ?? '') === '';
	}
	/**
	 * Opens Quick Look on a row's preview: a picture in the media lightbox, anything else as a sheet.
	 * Both are siblings of the palette's modal, so their close never reaches handleModalClose.
	 * @param {object} item - The row, with its preview.
	 * @returns {Promise<void>} Resolves once the overlay is shown.
	 */
	async openQuickLook(item) {
		const preview = item.preview;
		const kind = preview.image && previewKind(preview) === 'image' ? 'image' : 'text';
		const images = [];
		if (kind === 'image') {
			images.push({
				id: item.value,
				src: preview.image,
				alt: preview.alt || preview.title || item.label,
			});
		}
		this.state.quickLook = {
			kind,
			item,
			images,
		};
		// The overlay is built by the patch this write asks for: wait for it, then show it.
		await this.nextFrame();
		await this.awaitChildren('whenMounted');
		if (this.state.quickLook?.kind === 'image') {
			this.refs.lightbox?.show(0);
		} else if (this.state.quickLook) {
			this.refs.quicklook?.open();
		}
	}
	// Space and Escape close Quick Look alone. Every other key is left to the overlay.
	handleQuickLookKey(domEvent) {
		if (domEvent.key !== ' ' && domEvent.key !== 'Escape') {
			return;
		}
		domEvent.preventDefault();
		this.closeQuickLook();
	}
	// The overlay closes with its own leave, and its close event ends Quick Look.
	closeQuickLook() {
		const kind = this.state.quickLook?.kind;
		if (kind === 'image') {
			this.refs.lightbox?.hide();
		} else if (kind === 'text') {
			this.refs.quicklook?.close();
		}
	}
	// Quick Look is gone: the palette's field takes focus back.
	async handleQuickLookClose() {
		if (!this.state.quickLook) {
			return;
		}
		this.state.quickLook = null;
		await this.nextFrame();
		if (this.state.open) {
			this.focusQuery();
		}
	}
	quickLookImages() {
		return this.state.quickLook?.images ?? NO_IMAGES;
	}
	quickLookItem() {
		return this.state.quickLook?.item ?? null;
	}
	quickLookTitle() {
		const item = this.quickLookItem();
		return item?.preview?.title || item?.label || '';
	}
	// A picture's Quick Look. In the DOM only while it is open.
	lightboxPart() {
		if (this.state.quickLook?.kind !== 'image') {
			return '';
		}
		return this.htmlElement`<ui-media-lightbox #lightbox
			.state.items=${this.quickLookImages}
			@media-lightbox:close=${this.handleQuickLookClose}></ui-media-lightbox>`;
	}
	// A text preview's Quick Look: the sheet variant of the preview in a modal of its own.
	sheetPart() {
		if (this.state.quickLook?.kind !== 'text') {
			return '';
		}
		return this.htmlElement`<ui-modal #quicklook class="command-quicklook"
			.state.modal=${true}
			.state.placement=${'center'}
			.state.style=${'glass'}
			.state.heading=${this.quickLookTitle}
			.state.showClose=${true}
			@modal:close=${this.handleQuickLookClose}>
			<ui-command-preview .state.variant=${'sheet'} .state.showTitle=${false} .state.item=${this.quickLookItem}></ui-command-preview>
		</ui-modal>`;
	}
	// Enter runs the active row.
	pickActive() {
		this.selectIndex(this.state.activeIndex);
	}
	rowMatchesActive(candidate) {
		const item = this.activeItem();
		return Boolean(item) && candidate.state.value === item.value;
	}
	indexOfValue(value) {
		const items = this.paletteItems();
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			const candidate = items[index];
			if (candidate && !candidate.separator && candidate.value === value) {
				return index;
			}
		}
		return -1;
	}
	handleItemSelect(domEvent) {
		this.selectIndex(this.indexOfValue(domEvent.detail?.data?.value));
	}
	selectIndex(index) {
		const item = this.paletteItems()[index];
		if (!item || item.disabled || item.separator) {
			return;
		}
		const action = item.action;
		if (isFunction(action)) {
			action(item);
		}
		this.emit(`${this.eventPrefix()}:select`, {
			item,
		});
		this.close();
	}
	/*
	 * The first half of every event name. A palette built on this one names
	 * its own events (search-palette:select) and keeps the rest.
	 */
	eventPrefix() {
		return 'command-palette';
	}
	// The block under the field stays away while a row shows.
	emptyHidden() {
		return this.hasVisibleItems();
	}
	emptyHeading() {
		return this.state.emptyMessage;
	}
	// The line under the heading. A command palette has none.
	emptyHint() {
		return '';
	}
	handleModalClose() {
		if (!this.sessionOpen) {
			return;
		}
		this.sessionOpen = false;
		this.assignState({
			open: false,
			query: '',
			activeIndex: -1,
			quickLook: null,
		});
		this.emit(`${this.eventPrefix()}:close`);
	}
	open() {
		if (this.state.open) {
			return;
		}
		this.state.open = true;
	}
	close() {
		if (!this.state.open) {
			return;
		}
		this.refs.palette?.close();
		if (this.state.open) {
			this.handleModalClose();
		}
	}
	toggle() {
		if (this.state.open) {
			this.close();
			return;
		}
		this.open();
	}
	/**
	 * Whether the toggle shows: the palette can expand and two groups are on view. While expanded it stays,
	 * so a query that leaves one group cannot strand the palette wide.
	 * @returns {boolean} True when the toggle shows.
	 */
	expandShown() {
		if (this.state.expandable !== true) {
			return false;
		}
		return this.state.expanded === true || this.visibleGroupCount(2) >= 2;
	}
	expandIcon() {
		return this.state.expanded === true ? 'minimize-2' : 'maximize-2';
	}
	expandLabel() {
		return this.state.expanded === true ? 'Collapse' : 'Expand';
	}
	// The column count rides on the list as a custom property its row sheet reads.
	columnStyle() {
		return `--command-column-count: ${Math.min(this.state.columnCount, this.state.columnsUsed)}`;
	}
	// The expand toggle, in the field's trailing slot. In the DOM only while it shows.
	expandPart() {
		if (!this.expandShown()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button slot="trailing" class="command-expand"
			.state.icon=${this.expandIcon}
			.state.tooltip=${this.expandLabel}
			.state.size=${'xs'}
			.state.iconSize=${'sm'}
			.state.tone=${'muted'}
			.state.circle=${true}
			@icon-button:click=${this.handleExpandToggle}></ui-icon-button>`;
	}
	// The expanded list: not virtual, so its rows can lay out in columns. In the DOM only while expanded.
	columnsPart() {
		if (!this.isExpanded()) {
			return '';
		}
		return this.htmlElement`<ui-collection #columns
			class="command-columns"
			data-expanded
			style=${this.columnStyle}
			.state=${this.columnConfig}
			.state.filterArg=${this.state.query}
			.state.activeId=${this.activeOptionId}
			.state.emptyMessage=${this.state.emptyMessage}
			.importStyles=${this.state.rowStyles}
			@items:loaded=${this.handleColumnsPainted}
			@command-item:point=${this.handleItemPoint}
			@command-item:select=${this.handleItemSelect}></ui-collection>`;
	}
	// The pane is in the DOM only while it shows. It is a visual aid: the field keeps focus and the pane takes none.
	previewPart() {
		if (!this.previewShown()) {
			return '';
		}
		return this.htmlElement`<ui-command-preview
			class="command-pane"
			aria-hidden="true"
			inert
			.state.variant=${'pane'}
			.state.item=${this.activeItem}></ui-command-preview>`;
	}
	render() {
		this.html`
			<div class="command" data-placement=${this.state.placement}>
				<ui-modal #palette
					.state.modal=${true}
					.state.placement=${this.state.placement}
					.state.style=${'glass'}
					.state.backdrop=${this.state.backdrop}
					.state.closeOnBackdrop=${true}
					.state.autoFocus=${this.modalFocusTarget}
					@modal:close=${this.handleModalClose}>
					<div class="command-dialog" data-direction="column" role="dialog" aria-label=${this.state.label} aria-modal="true">
						<div class="command-layout" data-grid data-gap="md">
							<ui-search-input #query
								class="command-field"
								.state.placeholder=${this.state.placeholder}
								.state.debounce=${this.state.debounce}
								.state.loading=${this.state.loading}
								.state.escapeClears=${false}
								.state.size=${'md'}
								@search-input:search=${this.handleQuery}
								@search-input:submit=${this.handleQuerySubmit}>
								${this.expandPart}
							</ui-search-input>
							<div #listbox class="command-listbox" data-direction="column" ?data-pending=${this.state.loading}>
								<ui-collection #list
									id="command-list"
									?hidden=${this.isExpanded}
									.state=${this.listConfig}
									.state.filterArg=${this.state.query}
									.state.activeId=${this.activeOptionId}
									.state.emptyMessage=${this.state.emptyMessage}
									.importStyles=${this.state.rowStyles}
									@items:loaded=${this.handleListPainted}
									@command-item:point=${this.handleItemPoint}
									@command-item:select=${this.handleItemSelect}></ui-collection>
								${this.columnsPart}
								<ui-empty-state
									class="command-empty"
									?hidden=${this.emptyHidden}
									.state.heading=${this.emptyHeading}
									.state.hint=${this.emptyHint}></ui-empty-state>
							</div>
							${this.previewPart}
						</div>
					</div>
				</ui-modal>
				${this.lightboxPart}
				${this.sheetPart}
			</div>
		`;
	}
}
customElements.define('ui-command-palette', UICommandPalette);
