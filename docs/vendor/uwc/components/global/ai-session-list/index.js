/**
 * <i0-component name="ai-session-list" tag="ui-ai-session-list" version="1.1.1">
 *
 * NAME: ai-session-list
 * TAG: ui-ai-session-list
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Session list for a chat sidebar with date grouping, search, pin,
 * in-place edit, and remove. Each session is a ui-item row that leads
 * with the session's icon (message-square when it names none). A pinned
 * session marks its top inline-end corner with a small pin in every
 * state, and every row's actions stop short of that corner. The pin
 * action shows a pin on a pinned row and a crossed-out pin on any
 * other. Edit opens an editor in the row: an icon picker (ui-menu)
 * beside the name field (ui-inplace with Save and Cancel). Save, Enter,
 * or focus leaving the editor commits the name and the icon together as
 * ai-session-list:edit; Cancel or Escape drops both, and an empty name
 * keeps the old one. While editing, the row is not a button and its
 * actions hide. The host owns items: UIAiSessionList.nextItems(items,
 * event) returns the next array for a pin (toggle), edit, or remove
 * event, with a new row object so a .state.items binding repaints. Rows
 * pad by the spacing standard's row role; regions sit md apart, a date
 * heading xs above its rows, rows 2xs apart.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-session-list
 *   .state.items=${this.state.items}
 *   @ai-session-list:pin=${this.handlePin}
 *   @ai-session-list:edit=${this.handleEdit}
 *   @ai-session-list:remove=${this.handleRemove}></ui-ai-session-list>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-session-list:pin detail.data is id, item.
 * // ai-session-list:edit detail.data is id, label, icon, item.
 * // ai-session-list:remove detail.data is id, item.
 * // UIAiSessionList.nextItems is the list's own method. The app owns items.
 * static state = {
 *   items: [
 *     {
 *       id: 's1',
 *       label: 'Ship the row',
 *       updatedAt: '2026-10-13T12:00:00Z',
 *     },
 *   ],
 * };
 * handlePin(domEvent) {
 *   this.state.items = UIAiSessionList.nextItems(this.state.items, domEvent);
 * }
 * handleEdit(domEvent) {
 *   this.state.items = UIAiSessionList.nextItems(this.state.items, domEvent);
 * }
 * handleRemove(domEvent) {
 *   this.state.items = UIAiSessionList.nextItems(this.state.items, domEvent);
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-session-list:select { id:string, item:object }
 * ai-session-list:pin { id:string, item:object }
 * ai-session-list:edit { id:string, label:string, icon:string, item:object }
 * ai-session-list:remove { id:string, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/ai-search/index.js';
import 'uwc/divider/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/inplace/index.js';
import 'uwc/item/index.js';
import 'uwc/menu/index.js';
import 'uwc/text/index.js';
import { WebComponent } from 'uwc';
import { epochOf, startOfDay } from 'uwc/core/time/instant.js';
import { formatLocaleDay, formatLocaleTime } from 'uwc/core/time/locale.js';
import { isArray } from 'uwc/core/utilities.js';
const DAY_MS = 86400000;
function bucketOf(updatedAt, nowMs) {
	const stamp = epochOf(updatedAt);
	const todayStart = startOfDay(nowMs);
	if (stamp >= todayStart) {
		return 'today';
	}
	if (stamp >= todayStart - DAY_MS) {
		return 'yesterday';
	}
	if (stamp >= todayStart - (7 * DAY_MS)) {
		return 'week';
	}
	return 'older';
}
function itemPayload(item) {
	return {
		id: item?.id,
		label: item?.label,
		icon: item?.icon,
		updatedAt: item?.updatedAt,
		pinned: item?.pinned,
		unread: item?.unread,
	};
}
/*
 * The icons the row editor offers. The first is the icon of a session that
 * names none.
 */
export const SESSION_ICONS = [
	{
		value: 'message-square',
		label: 'Chat',
	},
	{
		value: 'sparkles',
		label: 'Ideas',
	},
	{
		value: 'code',
		label: 'Code',
	},
	{
		value: 'terminal',
		label: 'Terminal',
	},
	{
		value: 'bug',
		label: 'Debug',
	},
	{
		value: 'book-open',
		label: 'Research',
	},
	{
		value: 'lightbulb',
		label: 'Notes',
	},
	{
		value: 'chart-line',
		label: 'Analysis',
	},
	{
		value: 'wallet',
		label: 'Wallet',
	},
	{
		value: 'coins',
		label: 'Trading',
	},
	{
		value: 'rocket',
		label: 'Launch',
	},
	{
		value: 'star',
		label: 'Favorite',
	},
];
const DEFAULT_SESSION_ICON = SESSION_ICONS[0].value;
/**
 * Index of the session with this id, or -1.
 * @param {Array<object>} items - Sessions.
 * @param {string} id - Session id.
 * @returns {number} Position in items.
 */
function sessionIndex(items, id) {
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		if (items[index]?.id === id) {
			return index;
		}
	}
	return -1;
}
export class UIAiSessionItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		aiSessionList: './index.css',
	};
	static state = {
		id: '',
		label: '',
		// Lead icon name. Empty shows the first of SESSION_ICONS.
		icon: '',
		updatedAt: '',
		pinned: false,
		unread: false,
		active: false,
		bucket: '',
		// The list's clock in ms, so the day label's year agrees with the bucket. 0 reads Date.now().
		now: 0,
		muted: false,
		// The name and icon editor is open in the row.
		editing: false,
		// The icon picked in the open editor. Save commits it, Cancel drops it.
		draftIcon: '',
	};
	/**
	 * The row press belongs to ui-item. Re-emit the list event and let
	 * item:select continue, the same way ui-collection re-emits item:change.
	 * @returns {void}
	 */
	handleSelect() {
		this.emit('ai-session-item:select', {
			id: this.state.id,
		});
	}
	/**
	 * Pin this session.
	 * @returns {void}
	 */
	handlePin() {
		this.emit('ai-session-item:pin', {
			id: this.state.id,
		});
	}
	/**
	 * Open the name and icon editor in this row.
	 * @returns {void}
	 */
	handleEdit() {
		this.openEditor();
	}
	/**
	 * The editor mounts only while editing: any press inside ui-inplace is
	 * the editor's, so a mounted one would stop a click on the name from
	 * selecting the session. open() waits for the new editor to mount: its
	 * active observer seeds the field and focuses it, and opening sooner
	 * would skip both.
	 * @returns {Promise<void>}
	 */
	async openEditor() {
		if (this.state.editing === true) {
			return;
		}
		this.state.draftIcon = this.sessionIcon();
		this.state.editing = true;
		await this.nextFrame();
		const editor = this.refs.name_editor;
		if (!editor) {
			return;
		}
		await editor.lifecycle.whenMounted;
		if (this.state.editing !== true || this.refs.name_editor !== editor) {
			return;
		}
		editor.state.value = this.state.label;
		editor.open();
	}
	/**
	 * A picked icon waits for Save. Focus goes back to the name, so the
	 * closing menu does not take it outside the editor and save early.
	 * @param {CustomEvent} domEvent - menu:select.
	 * @returns {void}
	 */
	handleIconSelect(domEvent) {
		domEvent.stopPropagation();
		const picked = String(domEvent.detail?.data?.value ?? '');
		if (picked === '') {
			return;
		}
		this.state.draftIcon = picked;
		this.refs.name_editor?.focusEditor();
	}
	/**
	 * Save, Enter, or focus leaving the editor commits the name and the icon
	 * together. Cancel or Escape drops both. An empty name keeps the old one.
	 * @param {CustomEvent} domEvent - inplace:close { value, saved }.
	 * @returns {void}
	 */
	handleEditorClose(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		const label = String(data?.value ?? '').trim() || this.state.label;
		const icon = this.state.draftIcon || this.sessionIcon();
		this.state.editing = false;
		this.state.draftIcon = '';
		if (data?.saved !== true) {
			return;
		}
		if (label === this.state.label && icon === this.sessionIcon()) {
			return;
		}
		this.state.label = label;
		this.state.icon = icon;
		this.emit('ai-session-item:edit', {
			id: this.state.id,
			label,
			icon,
		});
	}
	/**
	 * Remove this session.
	 * @returns {void}
	 */
	handleRemove() {
		this.emit('ai-session-item:remove', {
			id: this.state.id,
		});
	}
	/**
	 * @returns {string} The session's icon, or the default one.
	 */
	sessionIcon() {
		return this.state.icon || DEFAULT_SESSION_ICON;
	}
	/**
	 * The row leads with the session's icon. While editing, the icon button
	 * in the editor stands in for it.
	 * @returns {string} Lead icon name, or '' to hide the media box.
	 */
	leadIcon() {
		if (this.state.editing === true) {
			return '';
		}
		return this.sessionIcon();
	}
	/**
	 * An editing row is not a button: the icon picker in it would be a
	 * control nested inside another.
	 * @returns {boolean} Whether a press selects the session.
	 */
	rowInteractive() {
		return this.state.editing !== true;
	}
	/**
	 * @returns {string} The icon shown on the editor's picker.
	 */
	draftIconName() {
		return this.state.draftIcon || this.sessionIcon();
	}
	/**
	 * Every row names its active flag, true or false: menu rows are keyed by
	 * index and merge, so an omitted flag would keep an old pick lit.
	 * @returns {Array<object>} ui-menu rows for SESSION_ICONS.
	 */
	iconMenuItems() {
		const current = this.draftIconName();
		const items = [];
		const count = SESSION_ICONS.length;
		for (let index = 0; index < count; index += 1) {
			const choice = SESSION_ICONS[index];
			items.push({
				value: choice.value,
				label: choice.label,
				icon: choice.value,
				active: choice.value === current,
			});
		}
		return items;
	}
	/**
	 * @returns {'Pin'|'Unpin'} The pin toggle's name for its next press.
	 */
	pinLabel() {
		if (this.state.pinned === true) {
			return 'Unpin';
		}
		return 'Pin';
	}
	/**
	 * The toggle's glyph shows the state.
	 * @returns {'pin'|'pin-off'} A pin when pinned, else a crossed-out pin.
	 */
	pinIcon() {
		return this.state.pinned === true ? 'pin' : 'pin-off';
	}
	/**
	 * Second line. Today and yesterday are a clock. The week is a weekday.
	 * Older is a short month and day, with the year once it is not the list's
	 * year. A missing stamp is empty.
	 * @returns {string} Meta label.
	 */
	metaLabel() {
		const stamp = epochOf(this.state.updatedAt);
		if (!stamp) {
			return '';
		}
		const bucket = this.state.bucket;
		if (bucket === 'today' || bucket === 'yesterday') {
			return formatLocaleTime(stamp);
		}
		if (bucket === 'week') {
			return new Date(stamp).toLocaleDateString([], {
				weekday: 'short',
			});
		}
		return formatLocaleDay(stamp, this.state.now || Date.now());
	}
	onConnect() {
		this.observe([
			'active',
			'pinned',
		], this.syncFlags);
		this.syncFlags();
	}
	syncFlags() {
		this.toggleAttribute('data-active', Boolean(this.state.active));
		this.toggleAttribute('data-pinned', Boolean(this.state.pinned));
	}
	/**
	 * The name, the unread dot, and "Pinned" for assistive tech: the corner
	 * pin is drawn outside the row's button, so it carries no name.
	 * @returns {Element|string} Title slot content, or '' while editing.
	 */
	titleView() {
		if (this.state.editing === true) {
			return '';
		}
		return this.htmlElement`
			<span slot="title" class="ai-session-item-title" data-direction="row" data-align="center" data-gap="xs">
				<span class="ai-session-item-label truncate">${this.state.label}</span>
				${this.unreadPart}
				${this.pinnedTextPart}
			</span>
		`;
	}
	/**
	 * The icon picker sits inside ui-inplace, so moving focus to it keeps
	 * the edit open under saveOnBlur.
	 * @returns {Element|string} The editor, or '' when not editing.
	 */
	editorView() {
		if (this.state.editing !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-inplace
				slot="title"
				class="ai-session-item-editor"
				#name_editor
				.state.display=${'plain'}
				.state.actions=${true}
				.state.saveOnBlur=${true}
				@inplace:close=${this.handleEditorClose}>
				<span slot="display">${this.state.label}</span>
				<div class="ai-session-item-fields" data-direction="row" data-align="center" data-gap="xs">
					<ui-menu
						class="ai-session-item-icon-menu"
						.state.text=${'Session icon'}
						.state.icon=${this.draftIconName}
						.state.items=${this.iconMenuItems}
						.state.side=${'bottom'}
						.state.align=${'start'}
						@menu:select=${this.handleIconSelect}></ui-menu>
					<input class="ai-session-item-name" aria-label="Session name" dir="auto">
				</div>
			</ui-inplace>
		`;
	}
	// Each optional part is in the DOM only while it shows.
	unreadPart() {
		if (!this.state.unread) {
			return '';
		}
		return this.htmlElement`<span class="ai-session-item-unread"></span>`;
	}
	pinnedTextPart() {
		if (!this.state.pinned) {
			return '';
		}
		return this.htmlElement`<span class="ai-session-item-pinned-text visually-hidden">Pinned</span>`;
	}
	// The pin, edit and remove buttons give way to the editor while a row is edited.
	actionsPart() {
		if (this.state.editing) {
			return '';
		}
		return this.htmlElement`
			<div
				slot="actions"
				class="ai-session-item-actions"
				data-direction="row"
				data-align="center"
				data-gap="xs">
				<ui-icon-button
					.state.icon=${this.pinIcon}
					.state.size=${'sm'}
					.state.aria.label=${this.pinLabel}
					.state.tooltip=${this.pinLabel}
					.state.active=${this.state.pinned}
					@icon-button:click=${this.handlePin}></ui-icon-button>
				<ui-icon-button
					.state.icon=${'pencil'}
					.state.size=${'sm'}
					.state.aria.label=${'Edit'}
					.state.tooltip=${'Edit name and icon'}
					@icon-button:click=${this.handleEdit}></ui-icon-button>
				<ui-icon-button
					.state.icon=${'trash'}
					.state.size=${'sm'}
					.state.aria.label=${'Remove'}
					.state.tooltip=${'Remove'}
					@icon-button:click=${this.handleRemove}></ui-icon-button>
			</div>
		`;
	}
	pinPart() {
		if (!this.state.pinned) {
			return '';
		}
		return this.htmlElement`<ui-icon class="ai-session-item-pin" aria-hidden="true" .state.name=${'pin'} .state.size=${'xs'}></ui-icon>`;
	}
	render() {
		this.html`
			<ui-item
				class="ai-session-item"
				.state.interactive=${this.rowInteractive}
				.state.size=${'sm'}
				.state.value=${this.state.id}
				.state.current=${this.state.active}
				.state.icon=${this.leadIcon}
				.state.mediaVariant=${'icon'}
				.state.heading=${this.state.label}
				@item:select=${this.handleSelect}>
				${this.titleView}
				${this.editorView}
				<span slot="description" class="ai-session-item-meta">${this.metaLabel()}</span>
				${this.actionsPart}
			</ui-item>
			${this.pinPart}
		`;
	}
}
customElements.define('ui-ai-session-item', UIAiSessionItem);
export class UIAiSessionList extends WebComponent {
	static url = import.meta.url;
	static styles = {
		aiSessionList: './index.css',
	};
	static state = {
		items: [],
		query: '',
		// false leaves the search field out: a host that searches elsewhere drives query itself.
		search: true,
		activeIndex: '',
		now: 0,
	};
	onConnect() {
		this.observe('query', this.refilterRows);
		this.observe('now', this.refreshClock);
		this.observe('activeIndex', this.reapplyRows);
	}
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	refilterRows() {
		this.list('items')?.refreshView();
	}
	/**
	 * A new clock can move rows between day sections and changes every row's
	 * year check, so the rows refilter and then repaint.
	 * @returns {void}
	 */
	refreshClock() {
		this.refilterRows();
		this.reapplyRows();
	}
	viewQuery() {
		return String(this.state.query || '').trim().toLowerCase();
	}
	viewNow() {
		return this.state.now || Date.now();
	}
	isMuted(item) {
		const query = this.viewQuery();
		if (query === '') {
			return false;
		}
		return !String(item?.label || '').toLowerCase().includes(query);
	}
	bucketFor(item) {
		return bucketOf(item?.updatedAt, this.viewNow());
	}
	isActiveItem(item) {
		return item?.id === String(this.state.activeIndex || '');
	}
	/*
	 * Section placement reads the source item. bucket, muted, and active
	 * are row paint, so the keep-test derives them instead of reading a stamp.
	 */
	rowState(item) {
		return {
			bucket: this.bucketFor(item),
			now: this.state.now,
			muted: this.isMuted(item),
			active: this.isActiveItem(item),
		};
	}
	/**
	 * Keep a source row in one day bucket when it also matches the search.
	 * @param {object} item - Source session.
	 * @param {string} bucket - today, yesterday, week, or older.
	 * @returns {boolean} True when the row stays in that section.
	 */
	keepBucket(item, bucket) {
		if (!item || this.isMuted(item)) {
			return false;
		}
		return this.bucketFor(item) === bucket;
	}
	/**
	 * Keep a row in the Today section.
	 * @param {object} item - Source session.
	 * @returns {boolean} True when the row belongs in Today.
	 */
	keepToday(item) {
		return this.keepBucket(item, 'today');
	}
	/**
	 * Keep a row in the Yesterday section.
	 * @param {object} item - Source session.
	 * @returns {boolean} True when the row belongs in Yesterday.
	 */
	keepYesterday(item) {
		return this.keepBucket(item, 'yesterday');
	}
	/**
	 * Keep a row in the previous-seven-days section.
	 * @param {object} item - Source session.
	 * @returns {boolean} True when the row belongs in that section.
	 */
	keepWeek(item) {
		return this.keepBucket(item, 'week');
	}
	/**
	 * Keep a row in the Older section.
	 * @param {object} item - Source session.
	 * @returns {boolean} True when the row belongs in Older.
	 */
	keepOlder(item) {
		return this.keepBucket(item, 'older');
	}
	hasBucket(bucket) {
		const items = this.state.items;
		if (!isArray(items)) {
			return false;
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (this.keepBucket(items[index], bucket)) {
				return true;
			}
		}
		return false;
	}
	get todayHidden() {
		return !this.hasBucket('today');
	}
	get yesterdayHidden() {
		return !this.hasBucket('yesterday');
	}
	get weekHidden() {
		return !this.hasBucket('week');
	}
	get olderHidden() {
		return !this.hasBucket('older');
	}
	handleQueryInput(domEvent) {
		this.state.query = String(domEvent.detail?.data?.query ?? '');
	}
	findItem(id) {
		const items = this.state.items;
		if (!isArray(items)) {
			return null;
		}
		const index = sessionIndex(items, id);
		if (index === -1) {
			return null;
		}
		return items[index];
	}
	/**
	 * @param {string} action - select, pin, edit, or remove.
	 * @param {string} id - Session id.
	 * @param {object} [change] - Fields the action changed (edit: label, icon).
	 * @returns {void}
	 */
	emitList(action, id, change) {
		const item = this.findItem(id);
		if (!item) {
			return;
		}
		this.emit(`ai-session-list:${action}`, {
			id,
			...change,
			item: itemPayload(item),
		});
	}
	/**
	 * The host owns the sessions. This is its next array after a pin, edit,
	 * or remove event from the list: a new array with a new row, because a
	 * .state.items binding does not see a row changed in place. Pin toggles.
	 * Any other event, or an unknown id, returns items unchanged.
	 * @param {Array<object>} items - The host's sessions.
	 * @param {CustomEvent} domEvent - An ai-session-list event.
	 * @returns {Array<object>} The sessions to bind next.
	 */
	static nextItems(items, domEvent) {
		if (!isArray(items)) {
			return [];
		}
		const data = domEvent?.detail?.data;
		const index = sessionIndex(items, data?.id);
		if (index === -1) {
			return items;
		}
		const next = [...items];
		switch (domEvent.type) {
			case 'ai-session-list:pin': {
				next[index] = {
					...items[index],
					pinned: items[index].pinned !== true,
				};
				return next;
			}
			case 'ai-session-list:edit': {
				next[index] = {
					...items[index],
					label: data.label,
					icon: data.icon,
				};
				return next;
			}
			case 'ai-session-list:remove': {
				next.splice(index, 1);
				return next;
			}
			default: {
				return items;
			}
		}
	}
	handleItemSelect(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return;
		}
		this.state.activeIndex = id;
		this.emitList('select', id);
	}
	handleItemPin(domEvent) {
		this.emitList('pin', domEvent.detail?.data?.id);
	}
	handleItemEdit(domEvent) {
		const data = domEvent.detail?.data;
		this.emitList('edit', data?.id, {
			label: data?.label,
			icon: data?.icon,
		});
	}
	handleItemRemove(domEvent) {
		this.emitList('remove', domEvent.detail?.data?.id);
	}
	// The field is in the DOM only while the list owns its search.
	searchPart() {
		if (this.state.search === false) {
			return '';
		}
		return this.htmlElement`<ui-ai-search
			.state.query=${this.state.query}
			.state.placeholder=${'Search'}
			@ai-search:input=${this.handleQueryInput}></ui-ai-search>`;
	}
	/* The date groups stay hidden attributes (keep:rate): each empties and refills with every keystroke of the search, so a part would be built and dropped per key. */
	render() {
		this.html`
			<div
				class="ai-session-list"
				data-direction="column"
				data-gap="md"
				@ai-session-item:select=${this.handleItemSelect}
				@ai-session-item:pin=${this.handleItemPin}
				@ai-session-item:edit=${this.handleItemEdit}
				@ai-session-item:remove=${this.handleItemRemove}>
				${this.searchPart}
				<div class="ai-session-groups" data-direction="column" data-gap="md">
					<section class="ai-session-group" data-direction="column" data-gap="xs" ?hidden=${this.todayHidden}>
						<h3 class="ai-session-group-label" data-direction="row" data-align="center" data-gap="sm"><ui-text .state.variant=${'overline'} .state.tone=${'default'}>Today</ui-text><ui-divider class="ai-session-group-rule" .state.decorative=${true}></ui-divider></h3>
						<div class="ai-session-rows" data-direction="column" data-gap="2xs">
							${this.filter('items', UIAiSessionItem, this.keepToday, {
								rowState: this.rowState,
							})}
						</div>
					</section>
					<section class="ai-session-group" data-direction="column" data-gap="xs" ?hidden=${this.yesterdayHidden}>
						<h3 class="ai-session-group-label" data-direction="row" data-align="center" data-gap="sm"><ui-text .state.variant=${'overline'} .state.tone=${'default'}>Yesterday</ui-text><ui-divider class="ai-session-group-rule" .state.decorative=${true}></ui-divider></h3>
						<div class="ai-session-rows" data-direction="column" data-gap="2xs">
							${this.filter('items', UIAiSessionItem, this.keepYesterday, {
								rowState: this.rowState,
							})}
						</div>
					</section>
					<section class="ai-session-group" data-direction="column" data-gap="xs" ?hidden=${this.weekHidden}>
						<h3 class="ai-session-group-label" data-direction="row" data-align="center" data-gap="sm"><ui-text .state.variant=${'overline'} .state.tone=${'default'}>Previous 7 days</ui-text><ui-divider class="ai-session-group-rule" .state.decorative=${true}></ui-divider></h3>
						<div class="ai-session-rows" data-direction="column" data-gap="2xs">
							${this.filter('items', UIAiSessionItem, this.keepWeek, {
								rowState: this.rowState,
							})}
						</div>
					</section>
					<section class="ai-session-group" data-direction="column" data-gap="xs" ?hidden=${this.olderHidden}>
						<h3 class="ai-session-group-label" data-direction="row" data-align="center" data-gap="sm"><ui-text .state.variant=${'overline'} .state.tone=${'default'}>Older</ui-text><ui-divider class="ai-session-group-rule" .state.decorative=${true}></ui-divider></h3>
						<div class="ai-session-rows" data-direction="column" data-gap="2xs">
							${this.filter('items', UIAiSessionItem, this.keepOlder, {
								rowState: this.rowState,
							})}
						</div>
					</section>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-ai-session-list', UIAiSessionList);
