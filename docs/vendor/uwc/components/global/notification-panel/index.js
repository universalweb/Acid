/**
 * <i0-component name="notification-panel" tag="ui-notification-panel" version="2.2.2">
 *
 * NAME: notification-panel
 * TAG: ui-notification-panel
 * VERSION: 2.2.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-notification-panel — history pane for notifications. Composes
 * ui-drawer (dragToClose, floor variant). The sheet is the top layer.
 * This panel does not add a second popover. showFilter adds an All and
 * Unread choice, showKindFilter adds a multi-select kind filter at its
 * end (a search, A to Z), and the actions slot puts a host's own
 * controls in the sheet header.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <button type="button" @click=${this.handleOpen}>Open</button>
 * <ui-notification-panel
 *   .state.open=${this.state.open}
 *   .state.heading=${'Notifications'}
 *   .state.items=${this.state.items}
 *   @notification-panel:close=${this.handleClose}></ui-notification-panel>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // notification-panel:close detail.data is open.
 * static state = {
 *   open: false,
 *   items: [
 *     {
 *       id: 'note-1',
 *       itemId: 'note-1',
 *       heading: 'Quote',
 *       message: 'The yard is open.',
 *     },
 *   ],
 * };
 * handleOpen() {
 *   this.state.open = true;
 * }
 * handleClose() {
 *   this.state.open = false;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * notification-panel:open { open }
 * notification-panel:close { open }
 * notification-panel:clear
 * notification-panel:delete
 * notification-panel:filter { value:string }
 * notification-panel:kind-change { values:Array<string> }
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
import 'uwc/menu/index.js';
import 'uwc/scroll-area/index.js';
import 'uwc/search-input/index.js';
import 'uwc/toggle-group/index.js';
import 'uwc/drawer/index.js';
import { isArray, isString, WebComponent } from 'uwc';
import { mergeWords } from 'uwc/core/format/text.js';
import { NotificationCenterItem } from 'uwc/notification-center-item/index.js';
const FILTER_ALL = 'all';
const FILTER_UNSEEN = 'unseen';
const KIND_DEFAULT_TYPE = 'default';
const KIND_SEPARATOR = '\u0001';
/* The names the kind filter paints. A host's words replace them key by key. */
const PANEL_WORDS = Object.freeze({
	kindsLabel: 'Filter by kind',
	kindsPlaceholder: 'All kinds',
	kindsSearch: 'Search kinds',
	kindsSelected: '{0} kinds',
	kindsEmpty: 'No kinds yet',
});
/*
 * The kind a row filters under: its own kind, else its itemType. The plain
 * default type is no kind, so such a row shows only while no kind is picked.
 */
function rowKind(item) {
	const kind = String(item?.kind ?? '').trim();
	if (kind !== '') {
		return kind;
	}
	const itemType = String(item?.itemType ?? '').trim();
	if (itemType === KIND_DEFAULT_TYPE) {
		return '';
	}
	return itemType;
}
/* A kind with no label of its own reads its value as words: new-quote is New quote. */
function kindLabel(value) {
	const words = value.replace(/[-_]+/g, ' ').trim();
	return words.charAt(0).toUpperCase() + words.slice(1);
}
/* One string for a list of kind rows, so an unchanged list writes nothing. */
function kindRowsKey(kinds) {
	const kindCount = kinds.length;
	const parts = [];
	for (let index = 0; index < kindCount; index += 1) {
		const kind = kinds[index];
		parts.push(`${kind.value}${KIND_SEPARATOR}${kind.label}${KIND_SEPARATOR}${kind.icon ?? ''}`);
	}
	return parts.join(KIND_SEPARATOR.repeat(2));
}
export class UINotificationPanel extends WebComponent {
	static url = import.meta.url;
	static styles = {
		notificationPanel: './index.css',
	};
	static defaultWords = PANEL_WORDS;
	/* The kind rows last written to kindItems. */
	kindSignature = '';
	static state = {
		items: [],
		open: false,
		heading: 'Notifications',
		query: '',
		// all keeps every row; unseen keeps the rows whose seen is not true.
		filter: FILTER_ALL,
		dragToClose: true,
		variant: 'floor',
		showSearch: true,
		showFilter: false,
		// Opt-in. A multi-select kind filter sits at the end of the read filter's line.
		showKindFilter: false,
		// Optional. Kind rows a page names: [{ value, label?, icon? }]. A kind a row carries and this leaves out joins it.
		kinds: [],
		// The kinds picked. Empty keeps every kind. A page may write it.
		kindValues: [],
		// The menu's rows. The panel writes them from kinds and the rows.
		kindItems: [],
		kindMenu: {
			selection: 'multiple',
			filter: true,
			sort: 'label',
			showToggleAll: true,
			showClearAll: true,
			maxSelectedLabels: 1,
			size: 'sm',
		},
		words: {},
		showClear: false,
		showDelete: true,
		searchState: {
			value: '',
			placeholder: 'Search notifications',
			size: 'sm',
		},
		filterGroup: {
			items: [
				{
					value: FILTER_ALL,
					label: 'All',
				},
				{
					value: FILTER_UNSEEN,
					label: 'Unread',
				},
			],
			value: FILTER_ALL,
			size: 'sm',
			aria: {
				label: 'Show notifications',
			},
		},
		clearButton: {
			icon: 'check-check',
			tooltip: 'Mark all as read',
			variant: 'ghost',
			size: 'sm',
			tone: 'neutral',
			circle: true,
		},
		deleteButton: {
			icon: 'list-x',
			tooltip: 'Clear all',
			variant: 'ghost',
			size: 'sm',
			tone: 'neutral',
			circle: true,
		},
		closeButton: {
			label: 'Close notifications',
			size: 'sm',
		},
		emptyInbox: {
			heading: 'No notifications',
			hint: 'New activity will land here.',
		},
		emptyFilter: {
			heading: 'No matches',
			hint: 'Try a different search.',
		},
		emptyUnseen: {
			heading: 'All caught up',
			hint: 'No unread notifications.',
		},
		scrollArea: {
			maxHeight: 'calc(100dvh - 10rem)',
			orientation: 'vertical',
		},
	};
	onConnect() {
		this.observe('open', this.syncOpen);
		this.observe('query', this.refilterList);
		this.observe('kindValues', this.refilterList);
		this.observe([
			'items',
			'kinds',
		], this.syncKinds, {
			immediate: true,
		});
		this.observe('filter', this.syncFilter);
		this.applyOpenChrome(this.state.open);
	}
	/*
	 * The sheet is a ui-drawer, and that owner is the layer. This panel
	 * does not register a second Escape and does not wrap a second popover.
	 */
	applyOpenChrome(isOpen) {
		this.toggleAttribute('data-open', Boolean(isOpen));
	}
	syncOpen(isOpen) {
		this.applyOpenChrome(isOpen);
		if (isOpen) {
			this.emit('notification-panel:open', {
				open: true,
			});
			return;
		}
		this.emit('notification-panel:close', {
			open: false,
		});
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
		this.state.open = false;
	}
	toggle() {
		if (this.state.open) {
			this.close();
			return;
		}
		this.open();
	}
	/* A row passes while no kind is picked, or its kind is one of the picks. */
	keepKind(item) {
		const picked = this.state.kindValues;
		if (!isArray(picked) || picked.length === 0) {
			return true;
		}
		return picked.includes(rowKind(item));
	}
	keepItem(item) {
		if (this.state.filter === FILTER_UNSEEN && item?.seen === true) {
			return false;
		}
		if (!this.keepKind(item)) {
			return false;
		}
		const query = String(this.state.query || '').trim().toLowerCase();
		if (!query) {
			return true;
		}
		const heading = String(item?.heading ?? '').toLowerCase();
		const message = String(item?.message ?? '').toLowerCase();
		return heading.includes(query) || message.includes(query);
	}
	hasKeptItem() {
		const items = this.state.items;
		if (!isArray(items)) {
			return false;
		}
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			if (this.keepItem(items[index])) {
				return true;
			}
		}
		return false;
	}
	hideInboxEmpty() {
		return isArray(this.state.items) && this.state.items.length > 0;
	}
	hasKindFilter() {
		return isArray(this.state.kindValues) && this.state.kindValues.length > 0;
	}
	/* The unread filter with no search and no kind picked finds nothing: every row is read. */
	isCaughtUp() {
		return this.state.filter === FILTER_UNSEEN && String(this.state.query || '').trim() === '' && !this.hasKindFilter();
	}
	hideFilterEmpty() {
		if (!isArray(this.state.items) || this.state.items.length === 0) {
			return true;
		}
		return this.isCaughtUp() || this.hasKeptItem();
	}
	hideUnseenEmpty() {
		if (!isArray(this.state.items) || this.state.items.length === 0) {
			return true;
		}
		return !this.isCaughtUp() || this.hasKeptItem();
	}
	hideSearch() {
		return this.state.showSearch !== true;
	}
	hideFilter() {
		return this.state.showFilter !== true;
	}
	hideClear() {
		return this.state.showClear !== true;
	}
	hideDelete() {
		return this.state.showDelete !== true;
	}
	hideKind() {
		return this.state.showKindFilter !== true;
	}
	words() {
		return mergeWords(this.constructor.defaultWords, this.state.words);
	}
	kindLabelWords() {
		return this.words().kindsLabel;
	}
	kindPlaceholderWords() {
		return this.words().kindsPlaceholder;
	}
	kindSearchWords() {
		return this.words().kindsSearch;
	}
	kindSelectedWords() {
		return this.words().kindsSelected;
	}
	kindEmptyWords() {
		return this.words().kindsEmpty;
	}
	/*
	 * The kinds the menu offers: the page's own rows first, then each kind a
	 * row carries that they leave out. The menu orders them A to Z.
	 */
	collectKinds() {
		const kinds = new Map();
		const given = this.state.kinds;
		const givenCount = isArray(given) ? given.length : 0;
		for (let index = 0; index < givenCount; index += 1) {
			const entry = given[index];
			const value = String((isString(entry) ? entry : entry?.value) ?? '').trim();
			if (value === '' || kinds.has(value)) {
				continue;
			}
			const label = String(entry?.label ?? '').trim();
			const kind = {
				value,
				label: label || kindLabel(value),
			};
			if (entry?.icon) {
				kind.icon = entry.icon;
			}
			kinds.set(value, kind);
		}
		const items = this.state.items;
		const itemCount = isArray(items) ? items.length : 0;
		for (let index = 0; index < itemCount; index += 1) {
			const value = rowKind(items[index]);
			if (value !== '' && !kinds.has(value)) {
				kinds.set(value, {
					value,
					label: kindLabel(value),
				});
			}
		}
		return [...kinds.values()];
	}
	/*
	 * A pick whose kind no row or page names any more can no longer be undone
	 * from the menu, so it leaves the picks. No kinds at all leaves them be:
	 * the rows may not have arrived yet.
	 */
	pruneKindValues(kinds) {
		const picked = this.state.kindValues;
		const kindCount = kinds.length;
		if (!isArray(picked) || picked.length === 0 || kindCount === 0) {
			return;
		}
		const known = new Set();
		for (let index = 0; index < kindCount; index += 1) {
			known.add(kinds[index].value);
		}
		const kept = [];
		const pickedCount = picked.length;
		for (let index = 0; index < pickedCount; index += 1) {
			if (known.has(picked[index])) {
				kept.push(picked[index]);
			}
		}
		if (kept.length !== pickedCount) {
			this.state.kindValues = kept;
		}
	}
	syncKinds() {
		const kinds = this.collectKinds();
		const signature = kindRowsKey(kinds);
		if (signature !== this.kindSignature) {
			this.kindSignature = signature;
			this.state.kindItems = kinds;
		}
		this.pruneKindValues(kinds);
	}
	/*
	 * Each control and each empty copy is in the DOM only while it applies. A
	 * press on one writes its own state (query, filter), never the flag that
	 * shows it. The empty copies read the items through the state proxy, as the
	 * hidden bindings did, so a bare spot follows the same reads.
	 */
	clearPart() {
		if (this.hideClear()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button .state=${this.state.clearButton} @icon-button:click=${this.handleClear}></ui-icon-button>`;
	}
	deletePart() {
		if (this.hideDelete()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button .state=${this.state.deleteButton} @icon-button:click=${this.handleDelete}></ui-icon-button>`;
	}
	searchPart() {
		if (this.hideSearch()) {
			return '';
		}
		return this.htmlElement`<ui-search-input
			class="notification-panel-search glass"
			.state=${this.state.searchState}
			@search-input:input=${this.handleSearch}></ui-search-input>`;
	}
	filterPart() {
		if (this.hideFilter()) {
			return '';
		}
		return this.htmlElement`<ui-toggle-group
			class="notification-panel-filter"
			.state=${this.state.filterGroup}
			@toggle-group:change=${this.handleFilter}></ui-toggle-group>`;
	}
	kindPart() {
		if (this.hideKind()) {
			return '';
		}
		return this.htmlElement`<ui-menu
			class="notification-panel-kind"
			.state=${this.state.kindMenu}
			.state.items=${this.state.kindItems}
			.state.values=${this.state.kindValues}
			.state.placeholder=${this.kindPlaceholderWords}
			.state.filterPlaceholder=${this.kindSearchWords}
			.state.selectedItemsText=${this.kindSelectedWords}
			.state.emptyMessage=${this.kindEmptyWords}
			.state.aria.label=${this.kindLabelWords}
			@menu:change=${this.handleKind}></ui-menu>`;
	}
	/* The read filter and the kind filter share one line, so the line is in the DOM only while one shows. */
	filterRowPart() {
		if (this.hideFilter() && this.hideKind()) {
			return '';
		}
		return this.htmlElement`<div class="notification-panel-filter-row" data-direction="row" data-align="center" data-justify="between" data-gap="sm">
			${this.filterPart}
			${this.kindPart}
		</div>`;
	}
	inboxEmptyPart() {
		if (this.hideInboxEmpty()) {
			return '';
		}
		return this.htmlElement`<ui-empty-state class="notification-panel-empty glass" .state=${this.state.emptyInbox}></ui-empty-state>`;
	}
	filterEmptyPart() {
		if (this.hideFilterEmpty()) {
			return '';
		}
		return this.htmlElement`<ui-empty-state class="notification-panel-empty glass" .state=${this.state.emptyFilter}></ui-empty-state>`;
	}
	unseenEmptyPart() {
		if (this.hideUnseenEmpty()) {
			return '';
		}
		return this.htmlElement`<ui-empty-state class="notification-panel-empty glass" .state=${this.state.emptyUnseen}></ui-empty-state>`;
	}
	refilterList() {
		this.list('items')?.spot?.refresh?.(null);
	}
	/* A filter a page writes moves the control too. */
	syncFilter(filter) {
		this.state.filterGroup.value = filter;
		this.refilterList();
	}
	handleFilter(domEvent) {
		const value = domEvent.detail?.data?.value;
		if ((value !== FILTER_ALL && value !== FILTER_UNSEEN) || value === this.state.filter) {
			return;
		}
		this.state.filter = value;
		this.emit('notification-panel:filter', {
			value,
		});
	}
	handleKind(domEvent) {
		const values = domEvent.detail?.data?.values;
		if (!isArray(values)) {
			return;
		}
		this.state.kindValues = [...values];
		this.emit('notification-panel:kind-change', {
			values: [...values],
		});
	}
	handleSearch(domEvent) {
		const value = domEvent.detail?.data?.value ?? '';
		this.state.query = value;
		this.state.searchState.value = value;
	}
	handleClear() {
		this.emit('notification-panel:clear', {});
	}
	handleDelete() {
		this.emit('notification-panel:delete', {});
	}
	handleDrawerClose() {
		this.close();
	}
	handleDrawerOpen() {
		this.open();
	}
	render() {
		this.html`
			<ui-drawer
				.state.open=${this.state.open}
				.state.side=${'end'}
				.state.heading=${this.state.heading}
				.state.showClose=${true}
				.state.closeLabel=${this.state.closeButton.label}
				.state.dragToClose=${this.state.dragToClose}
				.state.modal=${true}
				.state.variant=${this.state.variant}
				@drawer:close=${this.handleDrawerClose}
				@drawer:open=${this.handleDrawerOpen}>
				<div class="notification-panel-head-actions" data-direction="row" data-inline data-align="center" data-gap="xs" slot="header-end">
					<slot name="actions"></slot>
					${this.clearPart}
					${this.deletePart}
				</div>
				${this.searchPart}
				${this.filterRowPart}
				<ui-scroll-area class="notification-panel-scroll" .state=${this.state.scrollArea}>
					<div class="notification-panel-list" data-direction="column" data-gap="md">
						${this.filter('items', NotificationCenterItem, this.keepItem)}
					</div>
					${this.inboxEmptyPart}
					${this.filterEmptyPart}
					${this.unseenEmptyPart}
				</ui-scroll-area>
			</ui-drawer>
		`;
	}
}
customElements.define('ui-notification-panel', UINotificationPanel);
