/**
 * <i0-component name="task-column" tag="ui-task-column" version="2.7.1">
 *
 * NAME: task-column
 * TAG: ui-task-column
 * VERSION: 2.7.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A lane on a task board. The face paints, in order, a priority edge, a
 * tool strip (edit at the start, then the notes tool, then pin and
 * lock, and the collapse at the end), the title bar (the count badge on
 * its own line, then the title with the priority glyph as its first
 * character), the lane progress and the meta row (description, sources,
 * tags, people), a card toolbar (add, sort, filter, a lane search, and
 * the cards toggle), the cards, and a delete strip at the foot. Each
 * icon tool has a show flag, and a folded lane keeps only its collapse.
 * showTitle false leaves out the title bar. showFrame false sets
 * data-frameless and drops the border and fill, so the cards are the
 * only frame. cardQuery ANDs with the board's query. The lane asks, and
 * the board writes collapsed, pinned, locked and cardsHidden. A
 * swimlane cell has no delete strip. The archived tool is built only
 * while the board archives and the lane holds archived cards. The head
 * body under the title is built only while the lane is open and it has
 * progress, meta, or the app's content to show. The card window is
 * seeded from a typical card, 272 px, with half a seed of overscan, so
 * it reaches half a card past each edge.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-task-column
 *   .state.id=${'todo'}
 *   .state.label=${'To do'}
 *   .state.items=${this.state.cards}
 *   .state.collapsed=${this.state.collapsed}
 *   @task-column:collapse=${this.handleCollapse}></ui-task-column>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // task-column:collapse detail.data is id, swimlaneId, collapsed.
 * // The lane emits the next collapsed, pinned, and locked flags and does not write them.
 * // The board holds this lane.
 * static state = {
 *   collapsed: false,
 *   cards: [
 *     {
 *       id: 'c1',
 *       label: 'Quote the swap',
 *       lane: 'todo',
 *     },
 *   ],
 * };
 * handleCollapse(domEvent) {
 *   this.state.collapsed = domEvent.detail.data.collapsed;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * task-column:pin { id:string, swimlaneId:string, pinned }
 * task-column:lock { id:string, swimlaneId:string, locked }
 * task-column:remove { id:string, swimlaneId:string }
 * task-column:header-drag { id:string, swimlaneId:string, clientX:number, clientY:number, pointerId:number }
 * task-column:header-key { id:string, swimlaneId:string, key:string }
 * task-column:collapse { id:string, swimlaneId:string, collapsed }
 * task-column:cards-toggle { id:string, swimlaneId:string, cardsHidden }
 * task-column:add { id:string, swimlaneId:string, at:string }
 * task-column:sort { id:string, swimlaneId:string, cell, field:string, direction:string }
 * task-column:edit-request { id:string, swimlaneId:string }
 * task-column:edit { id:string, swimlaneId:string, field:string, value:string, prior:string }
 * task-column:source-open { id:string, swimlaneId:string, item:object, index:number }
 * task-card:select { id:string, additive, range }
 * task-card:activate { id:string }
 * task-card:key { id:string, key:string, alt, shift, additive, range }
 * task-column:change { items:array, from:number, to:number }
 * task-column:drag-move { id:string, clientX:number, clientY:number, index:number, extent:number, label:string, width:number, height:number, grabOffsetX:number, grabOffsetY:number, ended, cancelled }
 * task-column:drop { items:array, from:number, to:number, id:string, clientX:number, clientY:number }
 * task-column:action { id:string, swimlaneId:string, action:string }
 * task-column:search { id:string, swimlaneId:string, query:string }
 * task-column:notes { id:string, swimlaneId:string }
 * task-column:filter { id:string, swimlaneId:string, values:array }
 * task-column:drag-cancel { id:string, clientX:number, clientY:number, index:number }
 * task-column:context-menu { id:string, swimlaneId:string, clientX:number, clientY:number }
 * task-column:archive { id:string, swimlaneId:string }
 * task-column:restore { id:string, swimlaneId:string, value:string }
 * task-column:created-info { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-task-board
 * ui-task-card
 * ui-task-swimlane
 * ui-icon-menu
 * ui-source-list
 * ui-overlay-badge
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar-group/index.js';
import 'uwc/badge/index.js';
import 'uwc/button/index.js';
import 'uwc/chip/index.js';
import 'uwc/collection/index.js';
import 'uwc/empty-state/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/icon-menu/index.js';
import 'uwc/inplace/index.js';
import 'uwc/menu/index.js';
import 'uwc/overlay-badge/index.js';
import 'uwc/progress/index.js';
import 'uwc/search-input/index.js';
import 'uwc/surface-edge/index.js';
import 'uwc/toolbar/index.js';
import {
	componentHTML,
	DragReorder,
	indexFromSlotMids,
	isArray,
	isElement,
	isFunction,
	pointInBox,
	scrollBox,
	scrollRootOf,
	slotPastNeighbours,
	toContent,
	WebComponent,
} from 'uwc';
import { originIsInteractive } from 'uwc/core/behaviors/grabPan.js';
import {
	appActionItems,
	appActionOf,
	appContentRows,
	mountAppContent,
} from 'uwc/core/board/appExtensions.js';
import {
	cardShown,
	cardTagChoices,
	keptTagPicks,
	visibleCards,
} from 'uwc/core/board/cardFilters.js';
import { keepsNativeMenu } from 'uwc/core/board/contextMenu.js';
import { CREATED_WORDS, createdTime, createdTip } from 'uwc/core/board/created.js';
import { fieldDirection, stripDirection, wordsDirection } from 'uwc/core/board/direction.js';
import { itemKey as keyOf } from 'uwc/core/board/items.js';
import { lockToolItem } from 'uwc/core/board/lock.js';
import { noteBadge, noteCount, offersNotes } from 'uwc/core/board/notes.js';
import { DONE_STATUS } from 'uwc/core/board/progress.js';
import { relayBoardKey } from 'uwc/core/board/relayKey.js';
import { cardClickIntent, selectToolItem } from 'uwc/core/board/selection.js';
import {
	cardSortItems,
	SORT_WORDS,
	sortPickOf,
} from 'uwc/core/board/sort.js';
import { tagKey } from 'uwc/core/board/tags.js';
import { stableAria } from 'uwc/core/dom/aria.js';
import { FLIP_EASE, FLIP_MS } from 'uwc/core/dom/flip.js';
import { ResizeWatch } from 'uwc/core/dom/resizeWatch.js';
import { SpliceOrder } from 'uwc/core/dom/spliceOrder.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import { isPrinting } from 'uwc/core/environment/print.js';
import { stopEvent } from 'uwc/core/events/handlers.js';
import { blank, fillText, mergeWords } from 'uwc/core/format/text.js';
import { isCustomElementConstructor } from 'uwc/core/template/list.js';
import { isPlainObject } from 'uwc/core/utilities.js';
import { sourcesOf } from 'uwc/source-list/index.js';
import {
	assigneeItems,
	CARD_DRAG_THRESHOLD_PX,
	CARD_WORDS,
	priorityBadgeTone,
	priorityGlyph,
	priorityName,
	priorityPick,
	priorityPickerItems,
	priorityWord,
	settlePriorityMenu,
	UITaskCard,
} from 'uwc/task-card/index.js';
/*
 * Every word the column paints, by key. A host renames any of them through
 * the column's strings; a board hands its strings to every lane. {0} is the
 * column's name, or a count. The rank words are the card's, so one key
 * renames a rank on the lane and on its cards.
 */
export const COLUMN_WORDS = Object.freeze({
	columnFallback: 'column',
	laneFallback: 'Lane',
	reorderColumn: 'Reorder {0} column',
	expandColumn: 'Expand {0}',
	collapseColumn: 'Collapse {0}',
	columnTools: '{0} column tools',
	pinColumn: 'Pin {0}',
	lockColumn: 'Lock {0}',
	archiveColumn: 'Archive {0}',
	archivedCards: 'Archived cards · {0}',
	editColumn: 'Edit {0}',
	deleteColumn: 'Delete {0}',
	selectColumn: 'Select {0}',
	deselectColumn: 'Deselect {0}',
	// The hold-to-delete of a lane's selected cards. {0} is the count.
	holdDeleteCard: 'Hold to delete 1 card',
	holdDeleteCards: 'Hold to delete {0} cards',
	// {0} is the lane's name and {1} the count, for a host's own words.
	columnNotes: 'Notes',
	columnNotesCount: 'Notes · {1}',
	noMatchingTasks: 'No matching tasks',
	noTasks: 'No tasks',
	noCardsMatch: 'No cards match this filter.',
	dropCardHere: 'Drop a card here, or add one.',
	filterCards: 'Filter cards',
	selectAllTags: 'Select all',
	clearAllTags: 'Clear all',
	searchLane: 'Search {0}',
	cardBarTools: '{0} card tools',
	hideCards: 'Hide cards',
	showCards: 'Show cards',
	columnTitle: 'Column title',
	addTask: 'Add task',
	sortLane: 'Sort',
	...SORT_WORDS,
	shownOfTotal: '{0} of {1}',
	// The tooltip of the count badge on the lane's head.
	countTooltip: 'Cards',
	laneProgress: 'Lane progress',
	doneOfTotal: '{0} of {1} done',
	fieldSources: CARD_WORDS.fieldSources,
	sourceUnavailable: CARD_WORDS.sourceUnavailable,
	priorityMenu: CARD_WORDS.priorityMenu,
	priorityNone: CARD_WORDS.priorityNone,
	priorityLow: CARD_WORDS.priorityLow,
	priorityMedium: CARD_WORDS.priorityMedium,
	priorityHigh: CARD_WORDS.priorityHigh,
	priorityUrgent: CARD_WORDS.priorityUrgent,
	...CREATED_WORDS,
});
const CARD_NAV_KEYS = new Set([
	'ArrowUp',
	'ArrowDown',
	'ArrowLeft',
	'ArrowRight',
	'Home',
	'End',
	' ',
	'Enter',
	'Escape',
	'Delete',
	'Backspace',
	'ContextMenu',
	'F10',
]);
/**
 * Construct a row. An unregistered element throws TypeError from `new`;
 * the lane then paints ui-task-card instead of an empty slot.
 * @param {Function} Card - Custom element constructor.
 * @param {object} item - Row state, the item object.
 * @returns {HTMLElement} The row host.
 */
function mountCard(Card, item) {
	if (Card === UITaskCard) {
		return new UITaskCard(item);
	}
	try {
		return new Card(item);
	} catch (error) {
		if (error?.name === 'TypeError') {
			return new UITaskCard(item);
		}
		throw error;
	}
}
function pathHasMarker(domEvent, attrName) {
	const path = domEvent.composedPath();
	const count = path.length;
	const boundary = domEvent.currentTarget;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		if (node === boundary) {
			break;
		}
		if (isFunction(node?.hasAttribute) && node.hasAttribute(attrName) === true) {
			return true;
		}
	}
	return false;
}
function rowDragHandleOnly(row) {
	return isFunction(row?.hasAttribute) && row.hasAttribute('data-drag-handle-only') === true;
}
function pathHasClass(domEvent, className) {
	const host = domEvent.currentTarget;
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		if (node === host) {
			break;
		}
		if (node?.classList?.contains(className) === true) {
			return true;
		}
	}
	return false;
}
/**
 * Where the card with identity `id` sits in `list`.
 * @param {Array<object>|null|undefined} list - Cards.
 * @param {string} id - Card identity.
 * @returns {number} Its index, or -1.
 */
function indexOfKey(list, id) {
	if (!isArray(list)) {
		return -1;
	}
	const needle = String(id);
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		if (keyOf(list[index]) === needle) {
			return index;
		}
	}
	return -1;
}
export class UITaskColumn extends WebComponent {
	static url = import.meta.url;
	static styles = {
		cardTools: '../../core/board/card-tools.css',
		taskColumn: './index.css',
	};
	static state = {
		id: '',
		label: '',
		description: '',
		/*
		 * Sources { id?, kind, target, label?, icon? } under the description,
		 * shown by ui-source-list. An item source's target is a card's id.
		 */
		sources: null,
		/*
		 * The lane's notes and progress reports (core/board/notes.js). The notes
		 * tool sits after edit with their count on its corner; a press emits
		 * task-column:notes and the board opens them.
		 */
		notes: [],
		/*
		 * Whether the board keeps notes at all. The board writes it; false
		 * leaves out the lane's notes tool and every card's, whatever their own
		 * showNotes says.
		 */
		boardNotes: true,
		priority: '',
		/*
		 * The badge on the lane's head. Empty shows the card count, which a
		 * filter turns into shown of total and a WIP limit into count/limit.
		 */
		badge: '',
		// The badge's tooltip. Empty names the count (words.countTooltip), or shows custom words only while they are cut.
		badgeTooltip: '',
		// Where the badge sits in the title bar: on its own line 'above' the title, or 'below' it.
		badgePlacement: 'above',
		tags: [],
		assignee: [],
		items: [],
		filterItems: [],
		filterValues: [],
		/* The board's search. Empty shows every card the tag filter keeps. */
		query: '',
		/*
		 * The lane's own search, from the search icon in its card toolbar. A card
		 * shows when it matches this and the board's search. The board keeps it
		 * by lane slot and stamps it when the lane is built.
		 */
		cardQuery: '',
		/*
		 * The row's search and its tag picks, handed down by the swimlane that
		 * paints this lane. A card shows when it matches the board's search, the
		 * row's and this lane's, and carries a tag from each pick that has one.
		 * The board never writes them on a lane.
		 */
		rowQuery: '',
		rowTags: [],
		visibleItems: [],
		collapsed: false,
		/*
		 * The cards fold away under the card toolbar and the lane closes to its
		 * title bar and tools. The board writes it from task-column:cards-toggle.
		 */
		cardsHidden: false,
		/*
		 * The app's own icon actions, in the strip above the title bar before
		 * pin and lock: { id, icon, tooltip, tone, hoverTone, pressed,
		 * disabled, hidden }. A press emits task-column:action. A board hands
		 * every lane its columnActions here.
		 */
		toolActions: [],
		// The app's actions for every card in this lane, handed to each card as its toolActions.
		cardToolActions: [],
		/*
		 * The app's own element class for content in the head, under the
		 * description, tags and people. The lane mounts one with { id,
		 * swimlaneId } as its state. A board hands every lane its
		 * columnExtraComponent here.
		 */
		extraComponent: null,
		// The one row the head's content zone lists. syncExtraRows writes it; a page does not.
		extraRows: [],
		// The app's element class for every card in this lane, handed to each card as its extraComponent.
		cardExtraComponent: null,
		// Edit, at the start of the strip above the title bar. syncToolItems writes it; a page does not.
		/*
		 * Selecting lanes to delete them together. The board turns selectable on while its cards select
		 * (selectionMode multiple), writes selected, and writes selectedCount: the lane's selected cards,
		 * which show a hold-to-delete in the card toolbar. A page does not write them.
		 */
		selectable: false,
		selected: false,
		selectedCount: 0,
		/*
		 * Whether the board's cards may be selected. Each card shows its select
		 * toggle, and a Shift-click on a card selects. The board turns it on in
		 * either selectionMode but none, unless it is read-only; a page does not
		 * write it.
		 */
		cardsSelectable: false,
		leadToolItems: [],
		// The app's actions, then pin and lock, at the strip's end. syncToolItems writes them too.
		toolItems: [],
		// Delete, alone in the strip that closes the lane. syncToolItems writes it too.
		bottomToolItems: [],
		locked: false,
		/*
		 * The board is read-only: no add, no tools row, no title editor, no
		 * reorder, and every card in the lane is read-only. Collapse still works;
		 * it is a view, not an edit.
		 */
		readOnly: false,
		// The board's text direction, 'rtl' or '': the rows of controls keep their order and the words turn (core/board/direction.js).
		textDir: '',
		pinned: false,
		toolsStretch: false,
		toolsAlign: 'end',
		/*
		 * When the lane was made: an ISO time a board stamps as it adds the lane,
		 * or the host's own. Empty names no time, and the lane shows none.
		 */
		createdAt: '',
		/*
		 * Each icon tool can be left out: the strip's edit, notes, pin, lock
		 * and collapse, the card toolbar's plus, sort, filter, search and cards
		 * toggle, and the created date and delete at the foot. A folded lane
		 * keeps its collapse and folded cards keep their toggle, so neither is
		 * stranded. A strip left with no tool is not drawn.
		 */
		showCreated: true,
		showNotes: true,
		showAdd: true,
		showSort: true,
		showFilter: true,
		showSearch: true,
		showEdit: true,
		showPin: true,
		showLock: true,
		showArchive: true,
		showCollapse: true,
		showCardsToggle: true,
		showDelete: true,
		/*
		 * The board archives: the strip offers Archive while showArchive leaves
		 * it in, and the card bar lists archivedItems, the lane's archived cards
		 * as { value, label, disabled } rows, to put back. The board writes both.
		 */
		archivable: false,
		archivedItems: [],
		/*
		 * A bare cell, for a grid that names its columns once above the rows.
		 * showTitle false leaves out the title bar, and showFrame false drops
		 * the lane's border and fill, so the cards are the only frame. A head
		 * with nothing left in it is not drawn.
		 */
		showTitle: true,
		showFrame: true,
		// Where the card toolbar's plus puts a new card: start inserts it first, end appends it.
		addPlacement: 'start',
		statusType: '',
		minInlineSize: '',
		reorderable: false,
		wipLimit: null,
		/* Column-wide count for a swimlane cell. Null counts this lane's cards. */
		wipCount: null,
		cardComponent: null,
		swimlaneId: '',
		/*
		 * Set by the ui-task-swimlane row that paints this lane: the lane is one
		 * row's cell of its column. A named row's id already says so, but the
		 * unassigned row's id is '', the same as a lane outside any row.
		 */
		swimlaneCell: false,
		/*
		 * Set by a board that tracks progress. The header shows the lane's
		 * done/total and a slim bar, and every card gets the complete check.
		 * progress is the lane's rollup { percent, done, total, completed }
		 * (core/board/progress.js), derived by the board. boardFields is the
		 * board's field map, painted by a card that has none of its own.
		 * itemLabels is the board's card labels by id: the lane's item sources
		 * read it, and it reaches every card.
		 */
		trackProgress: false,
		progress: null,
		boardFields: null,
		itemLabels: null,
		/*
		 * A host's words by key: COLUMN_WORDS for the column, and CARD_WORDS,
		 * which the column hands to every card. A key it leaves out keeps its
		 * default.
		 */
		strings: {},
		/*
		 * The words the column paints: COLUMN_WORDS with the host's strings.
		 * Read only, and the defaults themselves while nothing overrides them.
		 */
		get words() {
			return mergeWords(COLUMN_WORDS, this.state.strings);
		},
	};
	editPrior = '';
	/* The progress bar's aria, kept while its label holds so the binding sees no new value. */
	progressAria = null;
	/*
	 * The card list's height, in px. 0 until it is measured. The scroller's
	 * cap is this height, so it fills the list. A viewport cap leaves a gap
	 * under the scroller when the lane is taller than that cap.
	 */
	wellHeight = 0;
	cardWellWatch = null;
	sourcesAriaCache = null;
	slotStarts = null;
	headerIsTabStop = false;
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
			onEnd: 'handleDragEnd',
			onFrame: 'handleDragFrame',
			edgeScroll: true,
			translate: false,
		});
		this.order = new SpliceOrder(this, 'rowElements');
		this.dragExtent = 0;
		this.rowKey = (item, index) => {
			return this.rowIdentity(item, index);
		};
		/*
		 * The press the gate holds until it crosses the card gate: the card row
		 * it would lift (null for the lane itself), that card's id, and whether
		 * it landed on the row's grip. One press at a time.
		 */
		this.pressArm = null;
	}
	onDisconnect() {
		this.cardWellWatch?.disconnect();
		this.pressArm = null;
		this.cancelEdit();
		this.drag?.end({
			cancelled: true,
		});
	}
	// The head's badge: the host's own words, else the card count.
	badgeLabel() {
		if (blank(this.state.badge)) {
			return this.countLabel();
		}
		return this.state.badge;
	}
	badgeTip() {
		if (blank(this.state.badgeTooltip) === false) {
			return this.state.badgeTooltip;
		}
		if (blank(this.state.badge)) {
			return this.state.words.countTooltip;
		}
		return '';
	}
	countLabel() {
		const items = this.state.items;
		const total = isArray(items) ? items.length : 0;
		if (this.isFiltering()) {
			const shown = this.state.visibleItems?.length || 0;
			return fillText(this.state.words.shownOfTotal, shown, total);
		}
		const limit = this.wipLimitValue();
		if (limit !== null) {
			return `${this.wipShownCount()}/${limit}`;
		}
		return String(total);
	}
	/*
	 * The cap is column-wide. A swimlane cell keeps only its own cards in
	 * items, and wipCount is the column total the move gate uses.
	 */
	wipShownCount() {
		const count = this.state.wipCount;
		if (typeof count === 'number' && Number.isFinite(count) && count >= 0) {
			return count;
		}
		const items = this.state.items;
		if (isArray(items)) {
			return items.length;
		}
		return 0;
	}
	/**
	 * Whether the lane is hiding cards. The count then reads n of m.
	 * The limit still counts every card.
	 * @returns {boolean} True when a search or a tag filter is set.
	 */
	isFiltering() {
		if (String(this.state.query || '').trim() !== '') {
			return true;
		}
		const selected = this.state.filterValues;
		return isArray(selected) && selected.length > 0;
	}
	onConnect() {
		this.setAttribute('role', 'list');
		this.observe([
			'label',
			'id',
			'strings',
		], this.syncListLabel, {
			immediate: true,
		});
		this.observe('id', this.syncLaneAttr, {
			immediate: true,
		});
		this.observe([
			'swimlaneId',
			'swimlaneCell',
		], this.syncSwimlaneAttr, {
			immediate: true,
		});
		this.observe([
			'locked',
			'pinned',
			'readOnly',
			'label',
			'id',
			'strings',
			'showEdit',
			'showPin',
			'showLock',
			'showArchive',
			'archivable',
			'showDelete',
			'selectable',
			'selected',
			'toolActions',
		], this.syncToolItems, {
			immediate: true,
		});
		this.observe([
			'locked',
			'readOnly',
			'collapsed',
			'cardsHidden',
			'reorderable',
			'pinned',
			'statusType',
			'minInlineSize',
			'showFrame',
			'label',
			'id',
			'strings',
		], this.syncColumnFlags, {
			immediate: true,
		});
		this.observe([
			'readOnly',
			'trackProgress',
			'statusType',
			'boardFields',
			'itemLabels',
			'strings',
			'cardToolActions',
			'cardExtraComponent',
			'boardNotes',
			'textDir',
			'badgePlacement',
			'cardsSelectable',
		], this.reapplyCardFlags);
		this.observe([
			'extraComponent',
			'id',
			'swimlaneId',
		], this.syncExtraRows, {
			immediate: true,
		});
		this.observe([
			'trackProgress',
			'progress',
		], this.syncProgressAttr, {
			immediate: true,
		});
		this.observe([
			'wipLimit',
			'wipCount',
			'items',
		], this.syncWipAttrs, {
			immediate: true,
		});
		this.observe('items', this.syncFilterItems, {
			immediate: true,
		});
		this.observe([
			'items',
			'filterValues',
			'query',
			'cardQuery',
			'rowQuery',
			'rowTags',
		], this.syncVisibleItems, {
			immediate: true,
		});
		this.on('inplace:open', this.syncEditingAttr);
		this.on('inplace:close', this.syncEditingAttr);
		this.on('contextmenu', this.handleContextMenu);
	}
	onMount() {
		this.syncColumnFlags();
		/*
		 * One press at a time, on a card row or on the lane itself. The press
		 * only arms, so a click stays a click and a double click still edits.
		 * The document follows it in its capture phase, and it is the lane's,
		 * so a pan around the board lets it pass.
		 */
		this.pointerDrag(this, {
			threshold: CARD_DRAG_THRESHOLD_PX,
			pointerCapture: false,
			capturePhase: true,
			enabled: this.acceptsPress,
			onPress: this.handlePressArm,
			onStart: this.handlePressGate,
			onEnd: this.handlePressRelease,
		});
	}
	onRendered() {
		this.armCardWell();
	}
	syncListLabel() {
		this.setAttribute('aria-label', this.state.label || this.state.id || this.state.words.laneFallback);
	}
	syncLaneAttr() {
		const id = this.state.id;
		if (id) {
			this.setAttribute('data-lane', String(id));
			return;
		}
		this.removeAttribute('data-lane');
	}
	syncSwimlaneAttr() {
		if (this.isSwimlaneCell()) {
			this.setAttribute('data-swimlane', String(this.state.swimlaneId ?? ''));
			return;
		}
		this.removeAttribute('data-swimlane');
	}
	/*
	 * Whether this column keeps its place when others reorder: pinned or
	 * locked. Either one removes the reorder affordances. A pinned column used
	 * to keep its grip, which the board then silently refused.
	 */
	holdsPlace() {
		return this.state.locked === true || this.state.pinned === true;
	}
	canReorder() {
		return this.state.reorderable === true && this.state.readOnly !== true && !this.holdsPlace();
	}
	syncColumnFlags() {
		this.toggleAttribute('data-locked', this.state.locked === true);
		this.toggleAttribute('data-read-only', this.state.readOnly === true);
		this.toggleAttribute('data-collapsed', this.state.collapsed === true);
		this.toggleAttribute('data-cards-hidden', this.state.cardsHidden === true);
		this.toggleAttribute('data-reorderable', this.canReorder());
		this.toggleAttribute('data-pinned', this.state.pinned === true);
		this.toggleAttribute('data-frameless', this.state.showFrame === false);
		const status = String(this.state.statusType || '');
		if (status === '') {
			this.removeAttribute('data-status');
			this.style.removeProperty('--task-column-status');
		} else {
			this.setAttribute('data-status', status);
			this.style.setProperty('--task-column-status', `var(--task-column-status-${status}, transparent)`);
		}
		/*
		 * An inline min wins over the board token on this host. Columns
		 * that leave minInlineSize empty keep the inherited token. A folded
		 * lane in a board row narrows to its rail, so it writes none; a
		 * swimlane cell keeps its column's width while folded.
		 */
		const ownMin = String(this.state.minInlineSize || '');
		if (ownMin === '' || this.foldsToRail()) {
			this.style.removeProperty('min-inline-size');
		} else {
			this.style.minInlineSize = ownMin;
		}
		this.syncHeadAttrs();
		this.applyHeaderTabStop();
	}
	wipLimitValue() {
		const limit = this.state.wipLimit;
		if (typeof limit === 'number' && Number.isFinite(limit) && limit >= 0) {
			return limit;
		}
		return null;
	}
	syncWipAttrs() {
		const limit = this.wipLimitValue();
		const count = this.wipShownCount();
		this.toggleAttribute('data-wip-warning', limit !== null && count === limit);
		this.toggleAttribute('data-wip-exceeded', limit !== null && count > limit);
	}
	syncEditingAttr() {
		this.toggleAttribute('data-editing', this.isEditing() === true);
	}
	syncHeadAttrs() {
		const head = this.refs.head;
		if (!head) {
			return;
		}
		if (this.canReorder()) {
			head.setAttribute('role', 'button');
			head.setAttribute('aria-label', this.headLabel());
			if (!head.hasAttribute('aria-grabbed')) {
				head.setAttribute('aria-grabbed', 'false');
			}
		} else {
			head.removeAttribute('role');
			head.removeAttribute('aria-label');
			head.removeAttribute('aria-grabbed');
		}
	}
	/**
	 * The name every head label uses.
	 * @returns {string} The label, else the id, else the columnFallback word.
	 */
	columnName() {
		return this.state.label || this.state.id || this.state.words.columnFallback;
	}
	headLabel() {
		return fillText(this.state.words.reorderColumn, this.columnName());
	}
	collapseLabel() {
		if (this.state.collapsed === true) {
			return fillText(this.state.words.expandColumn, this.columnName());
		}
		return fillText(this.state.words.collapseColumn, this.columnName());
	}
	/*
	 * A folded lane in a board row narrows to a rail. A swimlane cell shares
	 * its column's track with every other row, so it folds in height instead.
	 */
	foldsToRail() {
		return this.state.collapsed === true && !this.isSwimlaneCell();
	}
	// Whether this lane is one row's cell in a swimlane grid, the unassigned row's included.
	isSwimlaneCell() {
		return this.state.swimlaneCell === true || String(this.state.swimlaneId ?? '') !== '';
	}
	expandedFlag() {
		return this.state.collapsed === true ? 'false' : 'true';
	}
	collapseTabIndex() {
		if (this.canReorder()) {
			return -1;
		}
		return 0;
	}
	/*
	 * Tools row. Pin and lock are toggle buttons: aria-pressed carries the
	 * state, so their labels stay the same when it flips. The column only asks
	 * (task-column:pin, task-column:lock); the board writes the flag, so a
	 * refused toggle never shows the wrong state.
	 */
	toolsLabel() {
		return fillText(this.state.words.columnTools, this.columnName());
	}
	/*
	 * A collapsed lane shows no tools. A viewer's lane keeps only the app's
	 * actions: syncToolItems leaves out edit, pin, lock and delete. The top
	 * strip stays for the collapse, which every lane keeps; the delete strip
	 * goes. Each strip carries the layout vocabulary, whose display outranks a
	 * component rule, so hidden is what removes it.
	 */
	hideToolsRow() {
		return this.state.collapsed === true;
	}
	// Edit, at the strip's start, when the host keeps it.
	hideLeadTools() {
		return this.hideToolsRow() || this.state.leadToolItems.length === 0;
	}
	/*
	 * The notes tool, after edit, with the lane's count on its corner. A
	 * viewer's lane and a locked lane take no notes, so they offer it only
	 * while the lane holds notes to read.
	 */
	hideNotesTool() {
		if (this.hideToolsRow() || this.state.boardNotes === false) {
			return true;
		}
		return !offersNotes(this.state.showNotes, this.state.notes, this.state.locked === true || this.state.readOnly === true);
	}
	notesBadge() {
		return noteBadge(this.state.notes);
	}
	// The badge is decorative, so the tooltip names the count.
	notesTip() {
		const count = noteCount(this.state.notes);
		if (count > 0) {
			return fillText(this.state.words.columnNotesCount, this.columnName(), count);
		}
		return fillText(this.state.words.columnNotes, this.columnName());
	}
	// The board opens the lane's notes; the lane only asks.
	handleNotesClick(domEvent) {
		domEvent.stopPropagation();
		this.emit('task-column:notes', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
		});
	}
	// Pin and lock, or as many of them as the host keeps.
	hideTools() {
		return this.hideToolsRow() || this.state.toolItems.length === 0;
	}
	/*
	 * The foot strip: the created date and delete, folded with the tools. A
	 * swimlane cell is one row of a lane, and a delete there would take the
	 * lane out of every row, so a cell has none.
	 */
	hideBottomBar() {
		return this.hideToolsRow() || this.isSwimlaneCell() || (this.state.bottomToolItems.length === 0 && this.hideCreated());
	}
	/*
	 * The calendar tool opens the foot strip while the lane names when it was
	 * made. It reads and writes nothing, so a viewer's lane and a locked one
	 * show it too.
	 */
	hideCreated() {
		return this.state.showCreated === false || createdTime(this.state) === 0;
	}
	// The full date names the tool, so a pointer and a reader have it before any press.
	createdName() {
		return createdTip(this.state, this.state.words);
	}
	/**
	 * The calendar tool, built only while the lane shows its date, so a lane
	 * that names no time keeps no hidden tool.
	 * @returns {Element|string} The tool, or an empty string.
	 */
	createdTool() {
		if (this.hideCreated()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button class="task-column-created" #created_tool
			.state.icon=${'calendar'}
			.state.size=${'sm'}
			.state.tooltip=${this.createdName}
			@icon-button:click=${this.handleCreatedClick}></ui-icon-button>`;
	}
	// A board opens the details beside the tool; the lane only asks.
	handleCreatedClick(domEvent) {
		domEvent.stopPropagation();
		this.emit('task-column:created-info', {
			id: this.state.id,
		});
	}
	/**
	 * The calendar tool, for a board that opens the date beside it.
	 * @returns {Element|null} The tool, or null while it is not drawn.
	 */
	createdAnchor() {
		return this.refs.created_tool ?? null;
	}
	// A folded lane keeps its collapse, or it could not open again.
	hideCollapse() {
		return this.state.showCollapse === false && this.state.collapsed !== true;
	}
	/*
	 * The strip holds the lane's own tools: edit at its start, then pin, lock
	 * and the collapse at its end. It goes when every one is out, and the
	 * title bar then takes the frame's top corners.
	 */
	hideStrip() {
		return this.hideLeadTools() && this.hideNotesTool() && this.hideTools() && this.hideCollapse();
	}
	/*
	 * Trailing cluster. Taking the rest of the row is the opt-in; end keeps
	 * the icons on that same edge when the toolbar is stretched.
	 */
	toolsJustify() {
		const align = this.state.toolsAlign;
		if (align === 'start' || align === 'center' || align === 'end') {
			return align;
		}
		return 'end';
	}
	pinLabel() {
		return fillText(this.state.words.pinColumn, this.columnName());
	}
	// The glyph shows the state, as the lock's does: a pin, or a crossed-out pin.
	pinIcon() {
		return this.state.pinned === true ? 'pin' : 'pin-off';
	}
	lockLabel() {
		return fillText(this.state.words.lockColumn, this.columnName());
	}
	archiveLabel() {
		return fillText(this.state.words.archiveColumn, this.columnName());
	}
	selectLabel() {
		const word = this.state.selected === true ? this.state.words.deselectColumn : this.state.words.selectColumn;
		return fillText(word, this.columnName());
	}
	editLabel() {
		return fillText(this.state.words.editColumn, this.columnName());
	}
	deleteLabel() {
		return fillText(this.state.words.deleteColumn, this.columnName());
	}
	/*
	 * The strip above the title bar: edit at its start, then the app's
	 * actions, pin, lock and archive at its end. Pin and lock are pressed
	 * toggles with constant names. Delete has the strip that closes the lane to
	 * itself. A locked column takes no edit but unlocking, so edit, pin,
	 * archive and delete stay in their strips, disabled. A viewer's lane keeps
	 * only the app's actions.
	 */
	syncToolItems() {
		const locked = this.state.locked === true;
		const viewer = this.state.readOnly === true;
		const leadToolItems = [];
		const toolItems = appActionItems(this.state.toolActions, 'sm');
		if (viewer) {
			this.assignState({
				leadToolItems,
				toolItems,
				bottomToolItems: [],
			});
			return;
		}
		if (this.state.showEdit !== false) {
			leadToolItems.push({
				id: 'edit',
				icon: 'pencil',
				size: 'sm',
				tooltip: this.editLabel(),
				disabled: locked,
			});
		}
		if (this.state.selectable === true) {
			toolItems.push(selectToolItem(this.state.selected, this.selectLabel()));
		}
		if (this.state.showPin !== false) {
			toolItems.push({
				id: 'pin',
				icon: this.pinIcon(),
				size: 'sm',
				tooltip: this.pinLabel(),
				pressed: this.state.pinned === true,
				disabled: locked,
			});
		}
		if (this.state.showLock !== false) {
			toolItems.push(lockToolItem(locked, this.lockLabel()));
		}
		if (this.state.archivable === true && this.state.showArchive !== false) {
			toolItems.push({
				id: 'archive',
				icon: 'archive',
				size: 'sm',
				tooltip: this.archiveLabel(),
				disabled: locked,
			});
		}
		const bottomToolItems = [];
		if (this.state.showDelete !== false) {
			bottomToolItems.push({
				id: 'delete',
				icon: 'trash-2',
				size: 'sm',
				tooltip: this.deleteLabel(),
				hoverTone: 'danger',
				disabled: locked,
			});
		}
		this.assignState({
			leadToolItems,
			toolItems,
			bottomToolItems,
		});
	}
	handleToolClick(domEvent) {
		domEvent.stopPropagation();
		switch (domEvent.detail?.data?.id) {
			case 'edit': {
				this.handleEditClick();
				break;
			}
			case 'select': {
				this.handleSelectClick();
				break;
			}
			case 'pin': {
				this.handlePinClick();
				break;
			}
			case 'lock': {
				this.handleLockClick();
				break;
			}
			case 'archive': {
				this.handleArchiveClick();
				break;
			}
			case 'delete': {
				this.handleDeleteClick();
				break;
			}
			default: {
				this.handleAppAction(domEvent);
				break;
			}
		}
	}
	// One of the app's own actions: the lane names it, and the app acts.
	handleAppAction(domEvent) {
		const action = appActionOf(domEvent.detail?.data?.id);
		if (action === '') {
			return;
		}
		this.emit('task-column:action', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			action,
		});
	}
	/*
	 * The fold bar shows or hides the cards. The column asks; the board writes
	 * cardsHidden, so a lane in a saved layout opens as it was left.
	 */
	handleCardsToggle() {
		this.emit('task-column:cards-toggle', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			cardsHidden: this.state.cardsHidden !== true,
		});
	}
	cardsToggleLabel() {
		return this.state.cardsHidden === true ? this.state.words.showCards : this.state.words.hideCards;
	}
	cardsExpandedFlag() {
		return this.state.cardsHidden === true ? 'false' : 'true';
	}
	// Folded cards keep the toggle, or they could not come back.
	hideCardsToggle() {
		return this.state.showCardsToggle === false && this.state.cardsHidden !== true;
	}
	/*
	 * The card toolbar sits on the line between what the lane is and its
	 * cards. A collapsed lane has no cards to work on, so it has none, and it
	 * goes when every tool in it is out.
	 */
	hideCardBar() {
		if (this.state.collapsed === true) {
			return true;
		}
		return this.hideStripAdd() && this.hideSort() && this.hideFilter() && this.hideSearch() &&
			this.hideArchivedMenu() && this.hideCardsToggle() && this.hideDeleteSelected();
	}
	// The hold-to-delete shows only while the lane has selected cards it may delete.
	hideDeleteSelected() {
		return !(this.state.selectedCount > 0) || this.state.readOnly === true || this.state.locked === true;
	}
	deleteSelectedTip() {
		const count = this.state.selectedCount;
		if (count === 1) {
			return this.state.words.holdDeleteCard;
		}
		return fillText(this.state.words.holdDeleteCards, count);
	}
	// The board deletes the lane's selected cards as one undoable step. The hold is the confirmation.
	handleDeleteSelectedClick() {
		this.emit('task-column:remove-selected', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			count: this.state.selectedCount,
		});
	}
	// The lane's own hold-to-delete, in the card toolbar beside sort and filter. In the DOM only while it shows.
	deleteSelectedPart() {
		if (this.hideDeleteSelected()) {
			return '';
		}
		return this.htmlElement`<ui-button class="task-column-delete-selected card-tool"
			.state.leadicon=${'trash-2'}
			.state.size=${'sm'}
			.state.tone=${'danger'}
			.state.hold=${true}
			.state.tooltip=${this.deleteSelectedTip}
			@button:click=${this.handleDeleteSelectedClick}></ui-button>`;
	}
	cardToolsLabel() {
		return fillText(this.state.words.cardBarTools, this.columnName());
	}
	// The archived cards wait in the card bar while the board archives and the lane has any.
	hideArchivedMenu() {
		return this.state.archivable !== true || this.state.archivedItems.length === 0;
	}
	archivedBadge() {
		return String(this.state.archivedItems.length);
	}
	archivedTip() {
		return fillText(this.state.words.archivedCards, this.state.archivedItems.length);
	}
	/*
	 * The archived tool, built while the lane holds archived cards. A badge
	 * pulses on a later count, so the first archived card shows it at rest.
	 */
	archivedTool() {
		if (this.hideArchivedMenu()) {
			return '';
		}
		return this.htmlElement`<ui-overlay-badge class="task-column-archived card-tool count-tool"
			.state.label=${this.archivedBadge}
			.state.size=${'sm'}
			.state.pulseOnChange=${true}
			.state.decorative=${true}>
			<ui-menu class="task-column-archived-menu" dir=${this.wordsDir}
				.state.icon=${'archive-restore'}
				.state.text=${this.archivedTip}
				.state.tooltip=${this.archivedTip}
				.state.size=${'xs'}
				.state.items=${this.state.archivedItems}
				@menu:select=${this.handleArchivedSelect}></ui-menu>
		</ui-overlay-badge>`;
	}
	// A pick puts that card back; the board restores it and lands focus on it.
	handleArchivedSelect(domEvent) {
		domEvent.stopPropagation();
		const value = domEvent.detail?.data?.value;
		if (value == null || value === '') {
			return;
		}
		this.emit('task-column:restore', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			value: String(value),
		});
	}
	searchLabel() {
		return fillText(this.state.words.searchLane, this.columnName());
	}
	// A search is a view, so a viewer's lane keeps it. Folded cards have nothing to find.
	hideSearch() {
		return this.state.showSearch === false || this.state.collapsed === true || this.state.cardsHidden === true;
	}
	handleCardSearch(domEvent) {
		domEvent.stopPropagation();
		const query = String(domEvent.detail?.data?.value ?? '');
		if (query === this.state.cardQuery) {
			return;
		}
		this.state.cardQuery = query;
		this.emit('task-column:search', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			query,
		});
	}
	// The cards show only while the lane is open and its cards are not folded.
	cardsOpen() {
		return this.state.collapsed !== true && this.state.cardsHidden !== true;
	}
	// Folded cards are inert: no tab stop and no press lands on a card out of sight.
	cardsClosed() {
		return !this.cardsOpen();
	}
	// The board keeps the set of selected lanes; the tool asks it to add or drop this one.
	handleSelectClick() {
		this.emit('task-column:select', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			selected: this.state.selected !== true,
		});
	}
	handlePinClick() {
		if (this.state.locked === true) {
			return;
		}
		this.emit('task-column:pin', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			pinned: this.state.pinned !== true,
		});
	}
	handleLockClick() {
		this.emit('task-column:lock', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			locked: this.state.locked !== true,
		});
	}
	// The board archives the lane: it leaves the board with its cards, and the board's archive puts it back.
	handleArchiveClick() {
		if (this.state.locked === true || this.state.readOnly === true) {
			return;
		}
		this.emit('task-column:archive', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
		});
	}
	// The board confirms the delete and removes the lane with its cards, as one undoable step.
	handleDeleteClick() {
		if (this.state.locked === true || this.state.readOnly === true) {
			return;
		}
		this.emit('task-column:remove', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
		});
	}
	setHeaderGrabbed(on) {
		const head = this.refs.head;
		if (!head) {
			return;
		}
		head.toggleAttribute('data-grabbed', on === true);
		head.setAttribute('aria-grabbed', on === true ? 'true' : 'false');
	}
	setHeaderTabStop(on) {
		this.headerIsTabStop = on === true;
		this.applyHeaderTabStop();
	}
	applyHeaderTabStop() {
		const head = this.refs.head;
		if (!head) {
			return;
		}
		head.tabIndex = this.headerIsTabStop === true && this.canReorder() ? 0 : -1;
	}
	/**
	 * A column drag starts anywhere on the lane that is not something else:
	 * the title bar, the tool strip above it (not its buttons), and every
	 * empty part of the lane, the gaps between cards, the padding and the
	 * foot among them. A card, a control, the delete strip, the filter row,
	 * the sources and an open editor keep their press. The count badge is
	 * part of the title bar.
	 * @param {Event} domEvent - Pointerdown on the column host.
	 * @returns {boolean} Whether this press is a column-grab origin.
	 */
	isColumnGrabOrigin(domEvent) {
		if (!this.canReorder() || this.isEditing()) {
			return false;
		}
		if (domEvent.button != null && domEvent.button !== 0) {
			return false;
		}
		// The second press of a double click edits the title.
		if (domEvent.detail >= 2) {
			return false;
		}
		if (pathHasClass(domEvent, 'task-column-title-bar')) {
			return true;
		}
		// The delete strip and the sources keep their press, padding included.
		if (pathHasClass(domEvent, 'task-column-bottom-bar') || pathHasClass(domEvent, 'task-column-sources')) {
			return false;
		}
		if (originIsInteractive(domEvent)) {
			return false;
		}
		// The tool strip is a grab handle. Its buttons already returned above.
		if (pathHasClass(domEvent, 'task-column-toolbar')) {
			return true;
		}
		return !this.rowFromEvent(domEvent);
	}
	/*
	 * A right-click on the lane's head or its room asks the board for the lane
	 * menu. A card answers its own, a field and selected text keep the
	 * browser's, and so do the sources.
	 */
	handleContextMenu(domEvent) {
		if (domEvent.defaultPrevented === true || this.rowFromEvent(domEvent) || pathHasClass(domEvent, 'task-column-sources') || keepsNativeMenu(domEvent)) {
			return;
		}
		if (this.requestContextMenu(domEvent.clientX, domEvent.clientY) === true) {
			domEvent.preventDefault();
		}
	}
	/**
	 * Ask for the lane menu at a point. task-column:context-menu is
	 * cancelable; the board cancels it when it draws a menu or a host does.
	 * @param {number} clientX - Viewport x.
	 * @param {number} clientY - Viewport y.
	 * @returns {boolean} Whether the menu was taken, so the browser's stays shut.
	 */
	requestContextMenu(clientX, clientY) {
		return this.emit('task-column:context-menu', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			clientX,
			clientY,
		}, {
			cancelable: true,
		}) === false;
	}
	/*
	 * The ContextMenu key and Shift+F10 open the lane menu under the head,
	 * from anywhere in it but a field, ahead of the reorder gate: a pinned or
	 * locked lane still offers its menu.
	 */
	opensMenuKey(domEvent) {
		if (domEvent.key !== 'ContextMenu' && (domEvent.key !== 'F10' || domEvent.shiftKey !== true)) {
			return false;
		}
		if (this.isEditing() || keepsNativeMenu(domEvent)) {
			return false;
		}
		const box = this.refs.head?.getBoundingClientRect();
		if (this.requestContextMenu(box ? box.x : 0, box ? box.bottom : 0) !== true) {
			return false;
		}
		domEvent.preventDefault();
		return true;
	}
	handleHeaderKey(domEvent) {
		if (this.opensMenuKey(domEvent)) {
			return;
		}
		if (this.holdsPlace()) {
			return;
		}
		if (this.isEditing()) {
			return;
		}
		if (originIsInteractive(domEvent) === true) {
			return;
		}
		if (this.state.reorderable !== true) {
			return;
		}
		const key = domEvent.key;
		if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown' && key !== ' ' && key !== 'Enter' && key !== 'Escape') {
			return;
		}
		relayBoardKey(this, domEvent, 'task-column:header-key', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			key,
		});
	}
	/*
	 * Every header event names this cell's swimlane as well as its lane: a
	 * swimlane grid repeats the lane id in every row, and an event carrying
	 * only the id acted on another row's column.
	 */
	handleCollapseClick() {
		this.emit('task-column:collapse', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			collapsed: this.state.collapsed !== true,
		});
	}
	/**
	 * This lane's half of a fold the board measured, once the lane already has
	 * its new width. Folding to a rail, the frame's end edge travels in from
	 * the old width, a stretch edge on an absolute layer, and the rail fades
	 * in. Opening, the lane wipes out from the rail to its full width. The
	 * board slides the other lanes on the same clock.
	 * @param {DOMRect|undefined} firstRect - The lane's box before the fold.
	 * @param {number} [durationMs] - The clock the board slides the row on.
	 * @returns {Array<Animation>} The motions, so the board can reread scroll edges when they finish.
	 */
	playFold(firstRect, durationMs = FLIP_MS) {
		const frame = this.refs.frame;
		if (!frame || !firstRect || prefersReducedMotion() === true) {
			return [];
		}
		const reach = firstRect.width - this.getBoundingClientRect().width;
		if (Math.abs(reach) < 1) {
			return [];
		}
		const timing = {
			duration: durationMs,
			easing: FLIP_EASE,
		};
		const motions = [];
		if (reach > 0) {
			motions.push(frame.animate([
				{
					insetInlineEnd: `${-reach}px`,
				},
				{
					insetInlineEnd: '0px',
				},
			], {
				...timing,
				pseudoElement: '::before',
			}));
			const fade = [
				{
					opacity: 0,
				},
				{
					opacity: 1,
				},
			];
			if (this.refs.head) {
				motions.push(this.refs.head.animate(fade, timing));
			}
			if (this.refs.fold) {
				motions.push(this.refs.fold.animate(fade, timing));
			}
			return motions;
		}
		const cut = `${-reach}px`;
		const from = globalThis.getComputedStyle(this).direction === 'rtl' ? `inset(0 0 0 ${cut})` : `inset(0 ${cut} 0 0)`;
		motions.push(frame.animate([
			{
				clipPath: from,
			},
			{
				clipPath: 'inset(0 0 0 0)',
			},
		], timing));
		return motions;
	}
	hideAdd() {
		return this.state.locked === true || this.state.readOnly === true;
	}
	/*
	 * The plus leaves with the tools (a viewer's lane, a folded lane), with a
	 * locked lane, when the host leaves it out, and while the cards are folded,
	 * so a new card never lands out of sight.
	 */
	hideStripAdd() {
		return this.state.showAdd === false || this.hideToolsRow() || this.hideAdd() || this.state.cardsHidden === true;
	}
	addPlacement() {
		if (this.state.addPlacement === 'end') {
			return 'end';
		}
		return 'start';
	}
	/*
	 * Sorting writes the lane, so it leaves with the edits. A folded lane's
	 * rail has room for its collapse only, and folded cards show no order.
	 */
	hideSort() {
		if (this.state.showSort === false || this.state.collapsed === true || this.state.cardsHidden === true) {
			return true;
		}
		return this.state.locked === true || this.state.readOnly === true;
	}
	sortMenuItems() {
		return cardSortItems(this.state.words);
	}
	handleSortSelect(domEvent) {
		domEvent.stopPropagation();
		const sort = sortPickOf(domEvent.detail?.data?.value);
		if (!sort) {
			return;
		}
		this.emit('task-column:sort', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			cell: this.state.swimlaneCell === true,
			field: sort.field,
			direction: sort.direction,
		});
	}
	/**
	 * A lane with no painted cards shows the empty region. A filter that
	 * hides every card counts. A folded lane keeps it, so the fold has its
	 * height to close.
	 * @returns {boolean} Whether the lane leaves ui-empty-state out.
	 */
	hideEmpty() {
		const visible = this.state.visibleItems;
		if (isArray(visible) && visible.length > 0) {
			return true;
		}
		return false;
	}
	emptyHeading() {
		const items = this.state.items;
		if (isArray(items) && items.length > 0) {
			return this.state.words.noMatchingTasks;
		}
		return this.state.words.noTasks;
	}
	emptyHint() {
		const items = this.state.items;
		if (isArray(items) && items.length > 0) {
			return this.state.words.noCardsMatch;
		}
		// A viewer can do neither.
		if (this.state.readOnly === true) {
			return '';
		}
		return this.state.words.dropCardHere;
	}
	/*
	 * The empty state, the filter and the reveal button are built only while
	 * shown. A board page has dozens of lanes; building each of these hidden
	 * cost a component tree per lane that most lanes never show.
	 */
	emptyState() {
		if (this.hideEmpty()) {
			return '';
		}
		// A bare cell keeps a quiet slot instead, so a grid of empty cells stays calm and each still takes a drop.
		if (this.state.showFrame === false) {
			return this.htmlElement`<div class="task-column-empty task-column-slot">
				<span class="visually-hidden">${this.emptyHeading()}</span>
			</div>`;
		}
		return this.htmlElement`<ui-empty-state class="task-column-empty"
			.state.heading=${this.emptyHeading()}
			.state.hint=${this.emptyHint()}></ui-empty-state>`;
	}
	emitAdd(at) {
		if (this.hideAdd()) {
			return;
		}
		const payload = {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
		};
		if (at === 'start' || at === 'end') {
			payload.at = at;
		}
		this.emit('task-column:add', payload);
	}
	handleAddClick() {
		this.emitAdd(this.addPlacement());
	}
	handleEditClick() {
		if (this.state.locked === true) {
			return;
		}
		this.emit('task-column:edit-request', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
		});
	}
	syncFilterItems() {
		const options = cardTagChoices(this.state.items);
		this.state.filterItems = options;
		const picked = this.state.filterValues;
		const kept = keptTagPicks(picked, options);
		if (kept !== picked) {
			this.state.filterValues = kept;
			this.emit('task-column:filter', {
				id: this.state.id,
				swimlaneId: this.state.swimlaneId,
				values: kept,
			});
		}
	}
	/**
	 * The filter is a tool in the strip: a pick of the lane's tags. It is a
	 * view, not an edit, so a viewer's lane and a locked lane keep it. A lane
	 * with no tags has nothing to pick, and a folded lane has no room.
	 * @returns {boolean} Whether the lane leaves the filter out.
	 */
	hideFilter() {
		if (this.state.showFilter === false || this.state.collapsed === true || this.state.cardsHidden === true) {
			return true;
		}
		const options = this.state.filterItems;
		return !(isArray(options) && options.length > 0);
	}
	/**
	 * Whether the searches and both tag picks keep the card. A pick with no
	 * tag keeps every card the searches kept.
	 * @param {object} item - Card.
	 * @returns {boolean} Whether the lane shows it.
	 */
	cardMatchesFilter(item) {
		return cardShown(item, this.state);
	}
	syncVisibleItems() {
		this.state.visibleItems = visibleCards(this.state.items, this.state);
	}
	handleFilterChange(domEvent) {
		domEvent.stopPropagation();
		const values = domEvent.detail?.data?.values;
		const next = isArray(values) ? values : [];
		this.state.filterValues = next;
		this.emit('task-column:filter', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			values: next,
		});
	}
	hideDescription() {
		return !this.state.description;
	}
	hidePriority() {
		return !this.state.priority;
	}
	hideTags() {
		const tags = this.state.tags;
		return !(isArray(tags) && tags.length > 0);
	}
	hideAssignee() {
		return assigneeItems(this.state.assignee).length === 0;
	}
	currentAssignees() {
		return assigneeItems(this.state.assignee);
	}
	// The state's own array, so a patch pass hands the list the same one.
	sourceItems() {
		return sourcesOf(this.state.sources);
	}
	hideSources() {
		return this.sourceItems().length === 0;
	}
	sourcesAria() {
		this.sourcesAriaCache = stableAria(this.sourcesAriaCache, this.state.words.fieldSources);
		return this.sourcesAriaCache;
	}
	/*
	 * An item or a file under the title, which the board reveals or the page
	 * opens. The list's own event stops here, so a listener hears the lane's,
	 * which names the lane.
	 */
	handleSourceOpen(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		this.emit('task-column:source-open', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			item: data?.item,
			index: data?.index,
		});
	}
	/**
	 * The lane's sources under its description, built only while it has one. A
	 * press on the list keeps its place: isColumnGrabOrigin leaves it alone.
	 * @returns {Element|string} The list, or an empty string.
	 */
	sourcesList() {
		if (this.hideSources()) {
			return '';
		}
		return this.htmlElement`<ui-source-list class="task-column-sources"
			.state.items=${this.sourceItems}
			.state.itemLabels=${this.state.itemLabels}
			.state.unavailableText=${this.state.words.sourceUnavailable}
			.state.tone=${'muted'}
			.state.aria=${this.sourcesAria}
			@source-list:open=${this.handleSourceOpen}></ui-source-list>`;
	}
	hideMeta() {
		if (this.state.description) {
			return false;
		}
		if (!this.hideSources()) {
			return false;
		}
		if (!this.hideAssignee()) {
			return false;
		}
		return this.hideTags();
	}
	priorityTone() {
		return priorityBadgeTone(this.state.priority);
	}
	priorityText() {
		return priorityWord(this.state.priority, this.state.words);
	}
	priorityName() {
		return priorityName(this.state.priority, this.state.words);
	}
	priorityIcon() {
		return priorityGlyph(this.state.priority).icon;
	}
	priorityIconTone() {
		return priorityGlyph(this.state.priority).tone;
	}
	priorityPickerRows() {
		return priorityPickerItems(this.state.words);
	}
	// A locked or read-only lane shows its priority and changes nothing.
	priorityRefused() {
		return this.state.locked === true || this.state.readOnly === true;
	}
	/**
	 * The priority glyph after the title, built only while the lane has a
	 * priority. With edits it is an icon menu that asks the board for the
	 * change, as the title does; a locked or read-only lane paints the bare
	 * glyph. Either way the rank's word is the tooltip.
	 * @returns {Element|string} The menu, the bare glyph, or an empty string.
	 */
	priorityControl() {
		if (this.hidePriority()) {
			return '';
		}
		if (this.priorityRefused()) {
			return this.htmlElement`<ui-icon class="task-column-priority" role="img"
				aria-label=${this.priorityName}
				tooltip=${this.priorityText}
				.state.name=${this.priorityIcon}
				.state.tone=${this.priorityIconTone}
				.state.size=${'sm'}
				@dblclick=${stopEvent}></ui-icon>`;
		}
		return this.htmlElement`<ui-icon-menu class="task-column-priority-menu" dir=${this.wordsDir}
			.state.text=${this.state.words.priorityMenu}
			.state.icon=${this.priorityIcon}
			.state.placeholder=${this.priorityText}
			.state.value=${this.state.priority}
			.state.items=${this.priorityPickerRows}
			.state.size=${'xs'}
			.state.align=${'end'}
			.state.checkPosition=${'end'}
			@icon-menu:change=${this.handlePriorityChange}
			@dblclick=${stopEvent}></ui-icon-menu>`;
	}
	/*
	 * A pick asks the board for the edit. The menu has already shown the pick,
	 * so a refused edit puts the menu back on the lane's own priority.
	 */
	handlePriorityChange(domEvent) {
		domEvent.stopPropagation();
		const value = priorityPick(domEvent, this.state.priority);
		if (value !== null && this.priorityRefused() !== true && this.isEditing() !== true) {
			this.emit('task-column:edit', {
				id: this.state.id,
				swimlaneId: this.state.swimlaneId,
				field: 'priority',
				value,
				prior: this.state.priority,
			});
		}
		settlePriorityMenu(domEvent, this.state.priority);
	}
	tagRow(tag) {
		return componentHTML`<ui-chip class="task-column-tag" .state.text=${tag} .state.value=${tag} .state.size=${'sm'}></ui-chip>`;
	}
	handleLabelDblclick(domEvent) {
		domEvent.stopPropagation();
		domEvent.preventDefault();
		// A folded lane shows its title on its side; it opens before it edits.
		if (this.state.collapsed === true) {
			return;
		}
		this.beginEdit('label');
	}
	isEditing() {
		return this.refs.inplace?.state?.active === true;
	}
	titleInput() {
		return this.refs.inplace?.querySelector('input') ?? null;
	}
	beginEdit(field) {
		if (this.state.locked === true || this.state.readOnly === true) {
			return false;
		}
		if (field && field !== 'label') {
			return false;
		}
		this.editPrior = this.state.label ?? '';
		const editor = this.refs.inplace;
		if (editor) {
			/*
			 * The column names the value; ui-inplace writes it into the input.
			 * Its own copy keeps a save the board refused.
			 */
			editor.state.value = this.editPrior;
			editor.open();
		}
		this.setTimeout(this.selectTitleInput, 0);
		return true;
	}
	selectTitleInput(component) {
		const column = component || this;
		column.titleInput()?.select?.();
	}
	cancelEdit() {
		this.refs.inplace?.close(false);
	}
	handleTitleSave(domEvent) {
		this.emit('task-column:edit', {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
			field: 'label',
			value: domEvent.detail?.data?.value ?? '',
			prior: this.editPrior,
		});
	}
	/**
	 * The element whose children are this lane's card rows. A connected
	 * collection paints them in .collection-rows. A collection that has left
	 * the document still sits in the htmlElement cache, and its rows are not
	 * this lane's.
	 * @returns {Element|null} The rows container, the list, or null.
	 */
	cardListElement() {
		const cards = this.refs.cards;
		if (cards?.isConnected === true) {
			const rows = cards.shadowRoot?.querySelector('.collection-rows');
			if (rows) {
				return rows;
			}
		}
		return this.refs.list || null;
	}
	/**
	 * Painted rows. The empty-state node stays in the list and is not a row.
	 * @returns {Array<Element>} Direct row hosts, in list order.
	 */
	cardRows() {
		const list = this.cardListElement();
		const rows = [];
		if (!list) {
			return rows;
		}
		const nodes = list.children;
		const count = nodes.length;
		for (let index = 0; index < count; index += 1) {
			const node = nodes[index];
			if (node.classList?.contains('task-column-empty') === true) {
				continue;
			}
			if (node.localName === 'ui-collection') {
				continue;
			}
			rows.push(node);
		}
		return rows;
	}
	/**
	 * Row host on a composed path, the list's direct child.
	 * @param {Event} domEvent - Pointer or key event.
	 * @returns {Element|null} The row, or null when the press missed every row.
	 */
	rowFromEvent(domEvent) {
		const list = this.refs.list;
		const rows = this.cardListElement();
		if (!list && !rows) {
			return null;
		}
		const path = domEvent.composedPath();
		const count = path.length;
		for (let index = 0; index < count; index += 1) {
			const node = path[index];
			if (node?.parentElement !== list && node?.parentElement !== rows) {
				continue;
			}
			if (node.classList?.contains('task-column-empty') === true) {
				continue;
			}
			if (node.localName === 'ui-collection') {
				continue;
			}
			return node;
		}
		return null;
	}
	/**
	 * Host class for this lane. An invalid cardComponent is ui-task-card.
	 * @returns {Function} Custom element constructor.
	 */
	cardClass() {
		if (isCustomElementConstructor(this.state.cardComponent)) {
			return this.state.cardComponent;
		}
		return UITaskCard;
	}
	cardToken() {
		const token = this.cardClass().name;
		if (token) {
			return token;
		}
		return 'card';
	}
	cardRow(item) {
		return mountCard(this.cardClass(), item);
	}
	/*
	 * Lane flags laid over every card's own fields. The list merges them into
	 * the row's state and never writes them onto the item, so a flag cannot
	 * reach the board's data or its export.
	 */
	cardFlags() {
		return {
			readOnly: this.state.readOnly === true,
			textDir: this.state.textDir,
			trackProgress: this.state.trackProgress === true,
			laneDone: this.state.statusType === DONE_STATUS,
			boardFields: isArray(this.state.boardFields) ? this.state.boardFields : null,
			itemLabels: isPlainObject(this.state.itemLabels) ? this.state.itemLabels : null,
			/*
			 * A copy, so a word changed inside the column's own strings still
			 * reaches the cards; the card keeps its strings when the copy is equal.
			 */
			strings: {
				...this.state.strings,
			},
			toolActions: isArray(this.state.cardToolActions) ? this.state.cardToolActions : [],
			extraComponent: this.state.cardExtraComponent ?? null,
			boardNotes: this.state.boardNotes !== false,
			// A card's badge sits where its lane's does.
			badgePlacement: this.state.badgePlacement,
			selectable: this.state.cardsSelectable === true,
		};
	}
	/**
	 * The lane's rollup while the board tracks progress, else null.
	 * @returns {{percent: number, done: number, total: number, completed: boolean}|null} Rollup.
	 */
	laneRollup() {
		if (this.state.trackProgress !== true) {
			return null;
		}
		return this.state.progress ?? null;
	}
	syncProgressAttr() {
		this.toggleAttribute('data-completed', this.laneRollup()?.completed === true);
	}
	lanePercent() {
		return this.laneRollup()?.percent ?? 0;
	}
	laneTone() {
		return this.laneRollup()?.completed === true ? 'success' : 'accent';
	}
	hideDoneMark() {
		return this.laneRollup()?.completed !== true;
	}
	doneCountText() {
		const rollup = this.laneRollup();
		return `${rollup?.done ?? 0}/${rollup?.total ?? 0}`;
	}
	doneSpoken() {
		const rollup = this.laneRollup();
		return fillText(this.state.words.doneOfTotal, rollup?.done ?? 0, rollup?.total ?? 0);
	}
	/**
	 * The progress bar's aria. The same object while its label holds, so the
	 * binding sees no new value on every pass.
	 * @returns {{label: string}} The bar's aria.
	 */
	laneProgressAria() {
		this.progressAria = stableAria(this.progressAria, this.state.words.laneProgress);
		return this.progressAria;
	}
	/**
	 * The lane's progress under the title bar: a check once every card is
	 * done, a slim bar, and done/total. Built only while the board tracks
	 * progress. The count keeps out of the count badge, which already reads
	 * count/limit under a WIP limit.
	 * @returns {Element|string} The row, or an empty string.
	 */
	progressRow() {
		if (this.state.trackProgress !== true) {
			return '';
		}
		return this.htmlElement`<div class="task-column-progress" data-direction="row" data-align="center" data-gap="sm">
			<ui-icon class="task-column-done" ?hidden=${this.hideDoneMark}
				.state.name=${'circle-check'}
				.state.size=${'sm'}></ui-icon>
			<ui-progress-bar
				.state.value=${this.lanePercent}
				.state.tone=${this.laneTone}
				.state.size=${'sm'}
				.state.trackFit=${'fill'}
				.state.showValue=${false}
				.state.aria=${this.laneProgressAria}></ui-progress-bar>
			<span class="task-column-progress-count" aria-hidden="true">${this.doneCountText}</span>
			<span class="visually-hidden">${this.doneSpoken}</span>
		</div>`;
	}
	reapplyCardFlags() {
		const cards = this.refs.cards;
		if (cards) {
			cards.reapplyRows();
			return;
		}
		this.list('visibleItems')?.reapplyRowState();
	}
	/*
	 * The cards are a collection so a long lane virtualizes and scrolls.
	 * An empty lane keeps the empty state instead, which is not a row.
	 */
	/**
	 * Cap for the card scroller: --task-column-cards-max, or the list's
	 * height when a stretched lane gives the cards more room than that. A lane
	 * that sizes to its cards measures the capped scroller itself, so the cap
	 * never goes under --task-column-cards-max, or such a lane could not grow.
	 * @returns {string} A CSS block size.
	 */
	cardWellHeight() {
		const floor = 'var(--task-column-cards-max, 70dvh)';
		if (this.wellHeight > 0) {
			return `max(${floor}, ${this.wellHeight}px)`;
		}
		return floor;
	}
	/**
	 * Watch the card list. A lane re-render can replace the node. The first
	 * delivery sets the cap, after layout and before paint.
	 * @returns {void}
	 */
	armCardWell() {
		const list = this.refs.list;
		if (!list) {
			return;
		}
		this.cardWellWatch ??= new ResizeWatch(this, 'onCardWellResize');
		this.cardWellWatch.observe(list);
	}
	/**
	 * The resize watch's entry point. The entry for the current list is its
	 * content box. With the cards in, that box is the list's padding box, so
	 * the cap is that height. A list node this lane already replaced can
	 * still deliver, and that entry is not the list on screen.
	 * @param {ResizeObserverEntry[]} entries - The watch's records.
	 * @returns {void}
	 */
	onCardWellResize(entries) {
		const list = this.refs.list;
		if (!list || !entries) {
			return;
		}
		const count = entries.length;
		let matched = null;
		for (let index = 0; index < count; index += 1) {
			const entry = entries[index];
			if (entry?.target === list) {
				matched = entry;
				break;
			}
		}
		if (!matched) {
			return;
		}
		this.syncCardWell(Math.round(matched.contentBoxSize[0].blockSize));
	}
	/**
	 * Point the card scroller at the list's height. Folded cards keep the last
	 * cap: the fold's frames are not the room the cards get. A zero list is a
	 * lane not laid out yet, and the last cap stays. One pixel is ignored so
	 * the scroller's own bar cannot chase the list. A print measurement is the
	 * unrolled lane, so it is ignored and the screen cap stays.
	 * @param {number} height - The list's content-box block size, in pixels.
	 * @returns {void}
	 */
	syncCardWell(height) {
		if (isPrinting() === true || this.cardsOpen() !== true) {
			return;
		}
		/*
		 * The collection root stays cached after the lane puts it away, so
		 * the ref can still answer. It is not the cards on screen.
		 */
		if (this.hideEmpty() !== true) {
			return;
		}
		const list = this.refs.list;
		const cards = this.refs.cards;
		if (!list || !cards) {
			return;
		}
		if (height <= 0 || Math.abs(height - this.wellHeight) <= 1) {
			return;
		}
		this.wellHeight = height;
		cards.state.tableMaxHeight = this.cardWellHeight();
	}
	cardsCollection() {
		if (this.hideEmpty() !== true) {
			return '';
		}
		/*
		 * The seed is a typical card's height. Every lane cuts its first window
		 * in one pass, before any card has measured, so a short seed mounts
		 * cards the lane drops once they measure. The window reaches half a
		 * card past each edge of the view. Every card it mounts pays a full
		 * card mount, and a fling that outruns the window shows the lane until
		 * the next scroll frame.
		 */
		return this.htmlElement`<ui-collection class="task-column-collection" #cards
			.state.items=${this.state.visibleItems}
			.state.renderRow=${'cardRow'}
			.state.rowFlags=${'cardFlags'}
			.state.virtual=${true}
			.state.estimatedHeight=${272}
			.state.overscan=${0.5}
			.state.scrollFade=${true}
			.state.scrollChain=${true}
			.state.tableMaxHeight=${this.cardWellHeight}
			.state.showBar=${false}
			.state.selectable=${false}
			.state.reorder=${false}
			.state.motion=${false}></ui-collection>`;
	}
	rowIdentity(item, index) {
		const id = keyOf(item) || index;
		return `${id}:${this.cardToken()}`;
	}
	/**
	 * Whether the gate arms a press: one on a card row the lane may lift, or
	 * one on the lane itself, where a column drag starts.
	 * @param {PointerEvent} domEvent - The pointerdown.
	 * @returns {boolean} Whether the gate takes the press.
	 */
	acceptsPress(domEvent) {
		return this.rowToLift(domEvent) !== null || this.isColumnGrabOrigin(domEvent) === true;
	}
	/**
	 * The card row a press would lift, or null. A read-only lane lifts
	 * nothing, a locked or editing card holds its place, a grip-only card
	 * lifts only from its grip, and a control inside a card keeps its press.
	 * Clicks still reach the card.
	 * @param {PointerEvent} domEvent - The pointerdown.
	 * @returns {Element|null} The row, or null.
	 */
	rowToLift(domEvent) {
		if (this.state.readOnly === true) {
			return null;
		}
		const row = this.rowFromEvent(domEvent);
		if (!row) {
			return null;
		}
		if (row.state?.disabled === true || row.state?.locked === true) {
			return null;
		}
		if (isFunction(row.isEditing) && row.isEditing() === true) {
			return null;
		}
		const onHandle = pathHasMarker(domEvent, 'data-drag-handle');
		if (rowDragHandleOnly(row) === true && onHandle !== true) {
			return null;
		}
		if (onHandle !== true && originIsInteractive(domEvent) === true) {
			return null;
		}
		return row;
	}
	/*
	 * Hold the press until it crosses the card gate: the card row pressed
	 * (null for the lane itself), its id, and whether it landed on the row's
	 * grip.
	 */
	handlePressArm(session, domEvent) {
		const row = this.rowToLift(domEvent);
		const onHandle = row !== null && pathHasMarker(domEvent, 'data-drag-handle');
		if (onHandle) {
			domEvent.preventDefault();
		}
		this.pressArm = {
			row,
			id: row ? keyOf(row.state) : '',
			onHandle,
		};
	}
	/*
	 * Past the gate the press goes to the drag it starts: a card press drags
	 * the card, and a lane press asks the board to drag the column.
	 */
	handlePressGate(session, domEvent) {
		const arm = this.pressArm;
		this.pressArm = null;
		session.handOff();
		if (!arm.row) {
			this.emit('task-column:header-drag', {
				id: this.state.id,
				swimlaneId: this.state.swimlaneId,
				clientX: domEvent.clientX,
				clientY: domEvent.clientY,
				pointerId: domEvent.pointerId,
			});
			return;
		}
		this.handleCardDrag({
			detail: {
				data: {
					id: arm.id,
					clientX: domEvent.clientX,
					clientY: domEvent.clientY,
					pointerId: domEvent.pointerId,
				},
				source: arm.row,
			},
		});
	}
	/*
	 * A press that never crossed the gate. A Shift-release on a card's grip
	 * selects that card, as a Shift-click on its face does. A plain one does
	 * nothing: a grip moves the card and never opens it. A cancel or a blur
	 * selects nothing.
	 */
	handlePressRelease(session, domEvent) {
		const arm = this.pressArm;
		this.pressArm = null;
		if (arm.onHandle !== true || domEvent?.type !== 'pointerup') {
			return;
		}
		if (domEvent.shiftKey !== true || this.state.cardsSelectable !== true) {
			return;
		}
		this.emit('task-card:select', {
			id: arm.id,
			additive: true,
			range: true,
		});
	}
	handleRowClick(domEvent) {
		const row = this.rowFromEvent(domEvent);
		if (!row) {
			return;
		}
		if (row.state?.disabled === true) {
			return;
		}
		if (isFunction(row.isEditing) && row.isEditing() === true) {
			return;
		}
		if (pathHasMarker(domEvent, 'data-drag-handle') === true) {
			return;
		}
		if (originIsInteractive(domEvent) === true) {
			return;
		}
		/*
		 * The face opens the card and a Shift-click selects it; a click on the
		 * words a card edits in place is theirs. The lane reads every row's
		 * click, so a host's own card class gets the same parts.
		 */
		const id = keyOf(row.state);
		switch (cardClickIntent(domEvent, row, this.state.cardsSelectable === true)) {
			case 'select': {
				// A range joins the set, as a checklist's does, so the toggles' picks stay.
				this.emit('task-card:select', {
					id,
					additive: true,
					range: true,
				});
				break;
			}
			case 'activate': {
				this.emit('task-card:activate', {
					id,
				});
				break;
			}
			default: {
				break;
			}
		}
	}
	handleRowKey(domEvent) {
		const row = this.rowFromEvent(domEvent);
		if (!row) {
			return;
		}
		if (row.state?.disabled === true) {
			return;
		}
		if (isFunction(row.isEditing) && row.isEditing() === true) {
			return;
		}
		if (originIsInteractive(domEvent) === true) {
			return;
		}
		const key = domEvent.key;
		if (CARD_NAV_KEYS.has(key) !== true) {
			return;
		}
		relayBoardKey(this, domEvent, 'task-card:key', {
			id: keyOf(row.state),
			key,
			alt: domEvent.altKey === true,
			shift: domEvent.shiftKey === true,
			additive: domEvent.metaKey === true || domEvent.ctrlKey === true,
			range: domEvent.shiftKey === true,
		});
	}
	itemKey(item, index) {
		return keyOf(item) || index;
	}
	indexOfId(id) {
		return indexOfKey(this.state.items, id);
	}
	// Where card `id` sits among the cards the lane shows, or -1.
	shownIndexOf(id) {
		return indexOfKey(this.state.visibleItems, id);
	}
	/**
	 * Reorder this lane's items in place. Live pointer drags pass live=true
	 * and emit nothing — the board hears about the gesture via drop. A
	 * non-live call emits task-column:change so programmatic reorder still
	 * reaches the board without a pointer.
	 * @param {number} fromIndex - Source index.
	 * @param {number} toIndex - Destination index.
	 * @param {boolean} [live] - True during pointer drag.
	 * @returns {boolean} True when the list mutated.
	 */
	moveItem(fromIndex, toIndex, live) {
		if (this.order.splice(fromIndex, toIndex) !== true) {
			return false;
		}
		if (live !== true) {
			this.emit('task-column:change', {
				items: this.state.items,
				from: fromIndex,
				to: toIndex,
			});
		}
		return true;
	}
	handleDragEnd(info) {
		this.slotStarts = null;
		const cancelled = info?.cancelled === true;
		if (cancelled === true) {
			this.emit('task-column:drag-cancel', {
				id: info.id,
				clientX: info.clientX,
				clientY: info.clientY,
				index: info.to,
			});
		}
		this.dragExtent = 0;
		this.order.settle(cancelled);
		if (cancelled === true) {
			return;
		}
		this.emit('task-column:drop', {
			items: this.state.items,
			from: info.from,
			to: info.to,
			id: info.id,
			clientX: info.clientX,
			clientY: info.clientY,
		});
	}
	handleDragFrame(info) {
		const row = info.row;
		/*
		 * The size is the one the drag measured when it took the card, and its
		 * refit keeps it current, so a frame reads no layout for it.
		 */
		this.emit('task-column:drag-move', {
			id: info.id,
			clientX: info.clientX,
			clientY: info.clientY,
			index: info.index,
			extent: this.dragExtent,
			label: row?.state?.label || info.id,
			width: this.drag?.grabWidth || 0,
			height: this.drag?.grabHeight || 0,
			grabOffsetX: this.drag?.grabOffsetX || 0,
			grabOffsetY: this.drag?.grabOffsetY || 0,
		});
	}
	measureDragExtent(row) {
		if (!row || typeof row.getBoundingClientRect !== 'function') {
			return 0;
		}
		const box = row.getBoundingClientRect();
		const list = this.cardListElement();
		let gap = 0;
		if (list) {
			const styles = globalThis.getComputedStyle(list);
			const parsed = Number.parseFloat(styles.rowGap || styles.gap || '0');
			if (Number.isFinite(parsed)) {
				gap = parsed;
			}
		}
		return box.height + gap;
	}
	handleCardDrag(domEvent) {
		if (this.state.locked === true || this.state.readOnly === true) {
			return;
		}
		if (this.drag.active) {
			return;
		}
		const id = domEvent.detail?.data?.id;
		const fromIndex = this.indexOfId(id);
		if (fromIndex < 0) {
			return;
		}
		const row = this.rowById().get(String(id));
		if (!row || row.state?.locked === true) {
			return;
		}
		if (isFunction(row.isEditing) && row.isEditing() === true) {
			return;
		}
		this.order.capture();
		this.snapshotSlotStarts();
		this.dragExtent = this.measureDragExtent(row);
		this.drag.start(domEvent, fromIndex, row);
		if (this.drag.active === true) {
			const data = domEvent.detail?.data;
			this.handleDragFrame({
				clientX: data?.clientX,
				clientY: data?.clientY,
				from: fromIndex,
				index: this.drag.dragIndex,
				id: this.drag.dragId,
				row,
			});
		}
	}
	rowById() {
		const map = new Map();
		const rows = this.cardRows();
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			map.set(keyOf(rows[index].state), rows[index]);
		}
		return map;
	}
	rowElements() {
		const items = this.state.items;
		const rows = this.rowById();
		const elements = [];
		if (!isArray(items)) {
			return elements;
		}
		const count = items.length;
		const dragRow = this.drag?.dragRow;
		for (let index = 0; index < count; index += 1) {
			const row = rows.get(keyOf(items[index]));
			if (!row || row === dragRow) {
				continue;
			}
			elements.push(row);
		}
		return elements;
	}
	/**
	 * The lane index the dragged card moves to. Cards pass each other by their
	 * centres, as ui-collection's rows do (slotPastNeighbours), over the run of
	 * cards the collection has drawn (cardWindow), so a card the window has not
	 * drawn is never a slot. A dragged card the run has left takes the place
	 * under the pointer.
	 * @param {{clientX: number, clientY: number}} pointerEvent - Pointer position.
	 * @returns {number} Index in the lane's items.
	 */
	resolveDragIndex(pointerEvent) {
		const drag = this.drag;
		if (!pointInBox(pointerEvent.clientX, pointerEvent.clientY, this.getBoundingClientRect())) {
			return drag.dragIndex;
		}
		const space = scrollBox(scrollRootOf(this));
		const run = this.cardWindow(space);
		const shown = this.state.visibleItems;
		if (run.mids.length === 0 || !isArray(shown)) {
			return drag.dragIndex;
		}
		const pointY = toContent(pointerEvent.clientX, pointerEvent.clientY, space).y;
		const slot = this.shownIndexOf(drag.dragId) - run.start;
		let target = run.start + indexFromSlotMids(run.mids, pointY, 0);
		if (slot >= 0 && slot < run.mids.length) {
			target = run.start + slotPastNeighbours(run.mids, pointY - drag.grabOffsetY + (drag.grabHeight / 2), slot);
		}
		const index = this.indexOfId(keyOf(shown[target]));
		return index >= 0 ? index : drag.dragIndex;
	}
	/**
	 * The run of cards the collection has drawn: where it starts and ends among
	 * the shown cards, and where each card's centre rests in `space`, in the
	 * current order (UICollection.restSlotMids). A gliding card's box gives its
	 * size, never its place. A lane with no card list has an empty run.
	 * @param {object} space - scrollBox of the scroller the caller measures in.
	 * @returns {{start: number, end: number, mids: Array<number>}} The run.
	 */
	cardWindow(space) {
		const cards = this.refs.cards;
		if (cards?.isConnected !== true) {
			return {
				start: 0,
				end: 0,
				mids: [],
			};
		}
		const {
			windowStart, windowEnd,
		} = cards.virtualWindow();
		return {
			start: windowStart,
			end: windowEnd,
			mids: cards.restSlotMids(windowStart, windowEnd, space),
		};
	}
	/**
	 * How many drawn card rows come before a place in the lane: where that
	 * place falls among the rows the insert mark moves. A card the window has
	 * not drawn, or a filter hides, has no row. `skipKey`'s card is neither a
	 * place nor a row.
	 * @param {number} index - A place among the lane's cards, `skipKey`'s left out.
	 * @param {string} skipKey - The card being moved, or ''.
	 * @returns {number} Index into the drawn rows.
	 */
	drawnPosition(index, skipKey) {
		const items = isArray(this.state.items) ? this.state.items : [];
		const rows = this.rowById();
		const count = items.length;
		let place = 0;
		let drawn = 0;
		for (let itemIndex = 0; itemIndex < count && place < index; itemIndex += 1) {
			const key = keyOf(items[itemIndex]);
			if (key === skipKey) {
				continue;
			}
			if (rows.has(key)) {
				drawn += 1;
			}
			place += 1;
		}
		return drawn;
	}
	/**
	 * The card at a place among the lane's cards, `skipKey`'s left out: the
	 * first shown card at or past the place, which a mark there opens above, or
	 * the last shown card for a place past them all.
	 * @param {number} index - A place among the lane's cards, `skipKey`'s left out.
	 * @param {string} skipKey - The card being moved, or ''.
	 * @returns {string} The card's key, or '' when the lane shows no other card.
	 */
	keyAtPlace(index, skipKey) {
		const items = isArray(this.state.items) ? this.state.items : [];
		const shownItems = isArray(this.state.visibleItems) ? this.state.visibleItems : items;
		const shown = new Set();
		const shownCount = shownItems.length;
		for (let shownIndex = 0; shownIndex < shownCount; shownIndex += 1) {
			shown.add(keyOf(shownItems[shownIndex]));
		}
		const count = items.length;
		let place = 0;
		let last = '';
		for (let itemIndex = 0; itemIndex < count; itemIndex += 1) {
			const key = keyOf(items[itemIndex]);
			if (key === skipKey) {
				continue;
			}
			if (shown.has(key)) {
				if (place >= index) {
					return key;
				}
				last = key;
			}
			place += 1;
		}
		return last;
	}
	/**
	 * Draw a card the window has not reached: scroll the card list to it. A
	 * drawn card needs nothing here; focus and reveal scroll it into view.
	 * @param {string} id - Card id.
	 * @returns {boolean} Whether this lane shows the card.
	 */
	revealCard(id) {
		const index = this.shownIndexOf(id);
		if (index < 0) {
			return false;
		}
		if (this.rowById().has(String(id)) !== true) {
			this.refs.cards?.scrollToIndex(index);
		}
		return true;
	}
	/**
	 * The card list's own scroller, for the edge scroll of a card drag. null
	 * while the list has no bounded scroller.
	 * @returns {Element|null} The scroller.
	 */
	cardScroller() {
		const scroller = this.refs.cards?.tableScroller();
		return isElement(scroller) ? scroller : null;
	}
	/*
	 * Press-time tops for the origin ghost only. A card the window has not
	 * drawn has none.
	 */
	snapshotSlotStarts() {
		const items = this.state.items;
		if (!isArray(items)) {
			this.slotStarts = null;
			return;
		}
		const space = scrollBox(scrollRootOf(this));
		const rows = this.rowById();
		const starts = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const row = rows.get(keyOf(items[index]));
			starts.push(row ? toContent(0, row.getBoundingClientRect().top, space).y : 0);
		}
		this.slotStarts = starts;
	}
	/*
	 * Progress and the lane's description, tags and people, under the title
	 * bar. A collapsed lane keeps only its title bar, and a lane with nothing
	 * to say has none of them either.
	 */
	hideHeadBody() {
		if (this.state.collapsed === true) {
			return true;
		}
		return this.state.trackProgress !== true && this.hideMeta() && this.hideExtra();
	}
	// The progress, the meta and the app's content under the title, built while any of them shows.
	headBody() {
		if (this.hideHeadBody()) {
			return '';
		}
		return this.htmlElement`<div class="task-column-head-body" data-direction="column" data-gap="md">
			${this.progressRow}
			<div class="task-column-meta" data-direction="row" data-wrap data-align="center" data-gap="sm" ?hidden=${this.hideMeta}>
				<p class="task-column-desc" data-basis="full" ?hidden=${this.hideDescription}>${this.state.description}</p>
				${this.sourcesList}
				<div class="task-column-tags" data-direction="row" data-wrap data-gap="xs" ?hidden=${this.hideTags}>
					${this.list('tags', this.tagRow, tagKey)}
				</div>
				<ui-avatar-group class="task-column-assignee" data-basis="full" ?hidden=${this.hideAssignee}
					.state.items=${this.currentAssignees}
					.state.size=${'xs'}
					.state.max=${4}></ui-avatar-group>
			</div>
			<div class="task-column-extra" ?hidden=${this.hideExtra}
				@pointerdown=${stopEvent}
				@dblclick=${stopEvent}>${this.list('extraRows', this.extraRow)}</div>
		</div>`;
	}
	// The head's content zone lists one row while extraComponent names a registered element class.
	syncExtraRows() {
		this.state.extraRows = appContentRows(this.state.extraComponent, {
			id: this.state.id,
			swimlaneId: this.state.swimlaneId,
		});
	}
	extraRow(row) {
		return mountAppContent(this.state.extraComponent, row);
	}
	hideExtra() {
		return this.state.extraRows.length === 0;
	}
	hideTitleBar() {
		return this.state.showTitle === false;
	}
	// A head with no strip, no title bar and no body is not drawn, so a bare cell starts at its cards.
	hideHead() {
		return this.hideStrip() && this.hideTitleBar() && this.hideHeadBody();
	}
	// A row of controls keeps its left-to-right order under the board's rtl.
	stripDir() {
		return stripDirection(this.state.textDir);
	}
	// A text inside such a row, and a menu or a field it opens, still runs right to left.
	wordsDir() {
		return wordsDirection(this.state.textDir);
	}
	// A native field names its own direction: rtl with the board's words, else auto.
	fieldDir() {
		return fieldDirection(this.state.textDir);
	}
	render() {
		this.html`
			<div class="task-column-shell">
			<section class="task-column" data-direction="column" #frame>
				<ui-surface-edge class="task-column-edge" ?hidden=${this.hidePriority}
					.state.tone=${this.priorityTone}
					.state.side=${'top'}></ui-surface-edge>
				<header class="task-column-head" data-direction="column" #head ?hidden=${this.hideHead}
					@keydown=${this.handleHeaderKey}>
					<div class="task-column-toolbar" role="group" aria-label=${this.toolsLabel} dir=${this.stripDir}
						data-direction="row" data-align="center" data-gap="2xs" ?hidden=${this.hideStrip}>
						<ui-toolbar class="task-column-lead-tools tool-strip"
							?hidden=${this.hideLeadTools}
							.state.items=${this.state.leadToolItems}
							@icon-button:click=${this.handleToolClick}></ui-toolbar>
						<ui-overlay-badge class="task-column-notes count-tool" ?hidden=${this.hideNotesTool}
							.state.label=${this.notesBadge}
							.state.size=${'sm'}
							.state.pulseOnChange=${true}
							.state.decorative=${true}>
							<ui-icon-button
								.state.icon=${'message-square-text'}
								.state.size=${'sm'}
								.state.tooltip=${this.notesTip}
								@icon-button:click=${this.handleNotesClick}></ui-icon-button>
						</ui-overlay-badge>
						<ui-toolbar class="task-column-tools tool-strip" data-tools-align=${this.toolsJustify}
							?data-tools-stretch=${this.state.toolsStretch === true}
							?hidden=${this.hideTools}
							.state.items=${this.state.toolItems}
							@icon-button:click=${this.handleToolClick}></ui-toolbar>
						<ui-icon-button class="task-column-collapse" #collapse
							?hidden=${this.hideCollapse}
							.state.icon=${'chevron-up'}
							.state.size=${'sm'}
							.state.tabIndex=${this.collapseTabIndex}
							.state.expanded=${this.expandedFlag}
							.state.tooltip=${this.collapseLabel}
							@click=${this.handleCollapseClick}></ui-icon-button>
					</div>
					<div class="task-column-title-bar" dir=${this.stripDir} data-direction="row" data-wrap data-align="center" data-gap="sm" data-badge-placement=${this.state.badgePlacement} ?hidden=${this.hideTitleBar}>
						<ui-badge class="task-column-count"
							.state.label=${this.badgeLabel}
							.state.tooltip=${this.badgeTip}
							.state.size=${'sm'}
							.state.tone=${'neutral'}></ui-badge>
						<ui-inplace class="task-column-title" #inplace
							.state.value=${this.state.label}
							.state.display=${'plain'}
							.state.actions=${true}
							.state.saveOnBlur=${true}
							@dblclick=${this.handleLabelDblclick}
							@inplace:save=${this.handleTitleSave}>
							<span class="task-column-label" slot="display" dir=${this.wordsDir}>${this.priorityControl}${this.state.label}</span>
							<input aria-label=${this.state.words.columnTitle} dir=${this.fieldDir}>
						</ui-inplace>
					</div>
					${this.headBody}
				</header>
				<div class="task-column-card-bar" role="toolbar" aria-label=${this.cardToolsLabel} dir=${this.stripDir}
					data-direction="row" data-align="center" data-gap="2xs" #fold ?hidden=${this.hideCardBar}>
					<ui-icon-button class="task-column-add card-tool"
						?hidden=${this.hideStripAdd}
						.state.icon=${'plus'}
						.state.size=${'sm'}
						.state.tabIndex=${0}
						.state.tooltip=${this.state.words.addTask}
						@click=${this.handleAddClick}></ui-icon-button>
					<ui-menu class="task-column-sort card-tool card-tool-sort" ?hidden=${this.hideSort} dir=${this.wordsDir}
						.state.icon=${'arrow-up-down'}
						.state.size=${'sm'}
						.state.tooltip=${this.state.words.sortLane}
						.state.items=${this.sortMenuItems}
						@menu:select=${this.handleSortSelect}></ui-menu>
					<ui-menu class="task-column-filter card-tool" ?hidden=${this.hideFilter} dir=${this.wordsDir}
						.state.selection=${'multiple'}
						.state.iconFace=${true}
						.state.icon=${'list-filter'}
						.state.size=${'sm'}
						.state.feature=${'task-column-filter'}
						.state.filter=${true}
						.state.sort=${'label'}
						.state.selectAllText=${this.state.words.selectAllTags}
						.state.clearAllText=${this.state.words.clearAllTags}
						.state.placeholder=${this.state.words.filterCards}
						.state.aria.label=${this.state.words.filterCards}
						.state.items=${this.state.filterItems}
						.state.values=${this.state.filterValues}
						@task-column-filter:change=${this.handleFilterChange}></ui-menu>
					${this.deleteSelectedPart}
					<ui-search-input class="task-column-search card-tool" ?hidden=${this.hideSearch} dir=${this.wordsDir}
						.state.iconFace=${true}
						.state.size=${'sm'}
						.state.value=${this.state.cardQuery}
						.state.placeholder=${this.searchLabel}
						.state.debounce=${0}
						@search-input:input=${this.handleCardSearch}></ui-search-input>
					${this.archivedTool}
					<ui-icon-button class="task-column-cards-toggle" ?hidden=${this.hideCardsToggle}
						.state.icon=${'chevron-up'}
						.state.size=${'sm'}
						.state.tabIndex=${0}
						.state.expanded=${this.cardsExpandedFlag}
						.state.tooltip=${this.cardsToggleLabel}
						@click=${this.handleCardsToggle}></ui-icon-button>
				</div>
				<div class="task-column-cards" data-collapse data-collapse-fade
					?data-open=${this.cardsOpen}
					?inert=${this.cardsClosed}>
					<div class="task-column-cards-inner" data-collapse-inner>
						<div class="task-column-body" data-direction="column">
							<div class="task-column-list" data-direction="column" #list ?data-cards=${this.hideEmpty}
								@click=${this.handleRowClick}
								@keydown=${this.handleRowKey}
								@task-card:drag=${this.handleCardDrag}>
								${this.cardsCollection}
								${this.emptyState}
							</div>
						</div>
					</div>
				</div>
				<div class="task-column-bottom-bar" dir=${this.stripDir} data-direction="row" data-align="center" ?hidden=${this.hideBottomBar}>
					${this.createdTool}
					<ui-toolbar class="task-column-bottom-tools tool-strip"
						.state.items=${this.state.bottomToolItems}
						@icon-button:click=${this.handleToolClick}></ui-toolbar>
				</div>
			</section>
			</div>
		`;
	}
}
customElements.define('ui-task-column', UITaskColumn);
