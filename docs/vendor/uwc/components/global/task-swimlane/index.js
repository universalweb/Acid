/**
 * <i0-component name="task-swimlane" tag="ui-task-swimlane" version="1.6.1">
 *
 * NAME: task-swimlane
 * TAG: ui-task-swimlane
 * VERSION: 1.6.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One row of a task board. The header is a disclosure arrow, the row
 * name from rowTitle() and the card count, with rowMeta() beside the
 * fold button, then the row's tools. The head wraps. The fold button
 * takes the spare width down to a 10rem floor, and past that the tools
 * take a line of their own. Each lane is a task column marked as a cell
 * of its column, and the row hands it rowQuery and rowTags through
 * rowState. A row that opens brings its lanes in on the collapse clock.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-task-swimlane
 *   .state.id=${'hull'}
 *   .state.label=${'Hull'}
 *   .state.count=${2}
 *   .state.lanes=${this.state.lanes}></ui-task-swimlane>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // The board holds this row and paints each lane as a task column.
 * static state = {
 *   lanes: [
 *     {
 *       id: 'todo',
 *       label: 'To do',
 *       items: [
 *         {
 *           id: 'c1',
 *           label: 'Quote the swap',
 *         },
 *       ],
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * task-swimlane:toggle { id:string }
 * task-swimlane:search { id:string, query:string }
 * task-swimlane:filter { id:string, values:array }
 * task-swimlane:add { id:string }
 * task-swimlane:sort { id:string, field:string, direction:string }
 * task-swimlane:edit-request { id:string }
 * task-swimlane:lock { id:string, locked }
 * task-swimlane:remove { id:string }
 * task-swimlane:action { id:string, action:string }
 * task-swimlane:notes { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-task-board
 * ui-task-column
 * ui-disclosure-arrow
 * ui-overlay-badge
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/disclosure-arrow/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/menu/index.js';
import 'uwc/overlay-badge/index.js';
import 'uwc/search-input/index.js';
import 'uwc/toolbar/index.js';
import { isArray, WebComponent } from 'uwc';
import {
	appActionItems,
	appActionOf,
	appContentRows,
	mountAppContent,
} from 'uwc/core/board/appExtensions.js';
import { cardTagChoices, keptTagPicks } from 'uwc/core/board/cardFilters.js';
import { stripDirection, wordsDirection } from 'uwc/core/board/direction.js';
import { lockToolItem } from 'uwc/core/board/lock.js';
import { noteBadge, noteCount, offersNotes } from 'uwc/core/board/notes.js';
import {
	cardSortItems,
	SORT_WORDS,
	sortPickOf,
} from 'uwc/core/board/sort.js';
import { stopEvent } from 'uwc/core/events/handlers.js';
import { fillText, mergeWords } from 'uwc/core/format/text.js';
import { UITaskColumn } from 'uwc/task-column/index.js';
/*
 * Every word the row paints, by key. A host renames any of them through the
 * row's strings; a board hands its strings to every row. {0} is the row's
 * name. The sort words, addTask and filterCards are the lane's keys too, so
 * one key renames a tool on the lanes and on the rows.
 */
export const SWIMLANE_WORDS = Object.freeze({
	...SORT_WORDS,
	rowFallback: 'row',
	rowTools: '{0} row tools',
	addTask: 'Add task',
	sortRow: 'Sort',
	filterCards: 'Filter cards',
	selectAllTags: 'Select all',
	clearAllTags: 'Clear all',
	searchRow: 'Search {0}',
	editRow: 'Edit {0}',
	lockRow: 'Lock {0}',
	deleteRow: 'Delete {0}',
	// {0} is the row's name and {1} the count, for a host's own words.
	notesRow: 'Notes',
	notesRowCount: 'Notes · {1}',
});
/**
 * List key for a lane inside one row. Lane ids are unique per row.
 * @param {object} lane - Lane descriptor.
 * @returns {string} Lane id.
 */
function laneListKey(lane) {
	return String(lane?.id ?? '');
}
/**
 * Every lane a row paints is a cell of its column, the unassigned row's
 * included, and keeps only the cards the row's search and tag picks keep.
 * The flags ride rowState, which runs as the row, so they never reach the
 * board's data.
 * @this {UITaskSwimlane}
 * @returns {{swimlaneCell: boolean, rowQuery: string, rowTags: Array<string>}} Flags merged into each lane.
 */
function cellFlags() {
	return {
		swimlaneCell: true,
		rowQuery: this.state.rowQuery,
		rowTags: this.state.rowTags,
	};
}
// The lanes list options. A literal in the template is a new object every render.
const LANE_LIST = Object.freeze({
	keyFn: laneListKey,
	rowState: cellFlags,
});
/**
 * A lane's cards, for a flat list of every card in a row.
 * @param {object} lane - Lane row.
 * @returns {Array<object>} Its cards.
 */
function laneItems(lane) {
	return isArray(lane?.items) ? lane.items : [];
}
export class UITaskSwimlane extends WebComponent {
	static url = import.meta.url;
	static styles = {
		cardTools: '../../core/board/card-tools.css',
		taskSwimlane: './index.css',
	};
	static state = {
		id: '',
		label: '',
		count: 0,
		collapsed: false,
		wipLimit: -1,
		wipState: '',
		wipWord: '',
		lanes: [],
		/* Set when the board is painting column-group headers, so this row's
		   lanes use the same tracks as that header. */
		tracks: 0,
		/*
		 * The row's tools, at the end of its head. Each is off unless the board
		 * turns it on: ui-task-scheduler turns them all on, and a swimlane's own
		 * flag wins over the board's.
		 */
		showAdd: false,
		showSort: false,
		showFilter: false,
		showSearch: false,
		showNotes: false,
		showEdit: false,
		showLock: false,
		showDelete: false,
		/*
		 * The row's notes and progress reports (core/board/notes.js). With
		 * showNotes on, the notes tool sits before edit with their count on its
		 * corner; a press emits task-swimlane:notes and the board opens them.
		 */
		notes: [],
		/* A viewer's row keeps its search, its tag filter and the app's tools. */
		readOnly: false,
		// The board's text direction, 'rtl' or '': the head's controls keep their order and the words turn (core/board/direction.js).
		textDir: '',
		/* A locked row takes no card in or out and no edit but unlocking. The board writes it. */
		locked: false,
		/* The app's own tools, between edit and lock. A press sends task-swimlane:action. */
		toolActions: [],
		/* The app's own element class, mounted under the head with { id }. */
		extraComponent: null,
		/*
		 * The row's search and its tag picks. The row hands both to its cells,
		 * and the board keeps them for the row while it rebuilds its rows.
		 */
		rowQuery: '',
		rowTags: [],
		/* The tags the row's cards carry, the tag filter's rows. The row derives them. */
		filterItems: [],
		/* Edit, the app's tools, lock and delete. syncToolItems writes them. */
		toolItems: [],
		/* The app's content as one row. syncExtraRows writes it. */
		extraRows: [],
		/* A host's words by key, over SWIMLANE_WORDS. The board hands its rows the same copy as its lanes. */
		strings: {},
		get words() {
			return mergeWords(SWIMLANE_WORDS, this.state.strings);
		},
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'id',
			'collapsed',
		], this.syncSwimlaneAttrs, {
			immediate: true,
		});
		this.observe([
			'locked',
			'readOnly',
			'label',
			'id',
			'strings',
			'showEdit',
			'showLock',
			'showDelete',
			'toolActions',
		], this.syncToolItems, {
			immediate: true,
		});
		this.observe([
			'lanes',
			'showFilter',
		], this.syncFilterItems, {
			immediate: true,
		});
		this.observe([
			'rowQuery',
			'rowTags',
		], this.reapplyCellFlags);
		this.observe([
			'extraComponent',
			'id',
		], this.syncExtraRows, {
			immediate: true,
		});
	}
	syncSwimlaneAttrs() {
		this.setAttribute('data-swimlane', this.rowId());
		this.toggleAttribute('data-collapsed', this.state.collapsed === true);
	}
	rowId() {
		return String(this.state.id ?? '');
	}
	rowName() {
		return this.state.label || this.rowId() || this.state.words.rowFallback;
	}
	// The cells take the row's search and tag picks through rowState, so a change re-merges it.
	reapplyCellFlags() {
		this.list('lanes')?.reapplyRowState();
	}
	/**
	 * The lanes this row draws, in painted order. A board reads them here, so
	 * it never walks the cards under the row.
	 * @returns {Array<Element>} ui-task-column hosts.
	 */
	columns() {
		return this.list('lanes')?.rows() || [];
	}
	countLabel() {
		const count = this.state.count ?? 0;
		const limit = this.state.wipLimit;
		if (typeof limit === 'number' && limit >= 0) {
			return `${count}/${limit}`;
		}
		return String(count);
	}
	hideWipWord() {
		return this.state.wipState !== 'full' && this.state.wipState !== 'over';
	}
	wipTone() {
		if (this.state.wipState === 'over') {
			return 'danger';
		}
		if (this.state.wipState === 'full') {
			return 'warning';
		}
		return 'neutral';
	}
	// A string, so a folded row still says aria-expanded="false": an attribute spot drops a false value.
	expandedFlag() {
		return this.state.collapsed === true ? 'false' : 'true';
	}
	handleToggle() {
		this.emit('task-swimlane:toggle', {
			id: this.rowId(),
		});
	}
	toolsLabel() {
		return fillText(this.state.words.rowTools, this.rowName());
	}
	searchLabel() {
		return fillText(this.state.words.searchRow, this.rowName());
	}
	/*
	 * The row's tools, as a lane's strips hold them: edit, then the app's tools,
	 * then lock and delete. Lock is a pressed toggle with a constant name. A
	 * locked row takes no edit but unlocking, so edit and delete stay, disabled.
	 * A viewer's row keeps only the app's tools.
	 */
	syncToolItems() {
		const words = this.state.words;
		const rowLabel = this.rowName();
		const locked = this.state.locked === true;
		const editable = this.state.readOnly !== true;
		const toolItems = [];
		if (editable && this.state.showEdit === true) {
			toolItems.push({
				id: 'edit',
				icon: 'pencil',
				size: 'sm',
				tooltip: fillText(words.editRow, rowLabel),
				disabled: locked,
			});
		}
		toolItems.push(...appActionItems(this.state.toolActions, 'sm'));
		if (editable && this.state.showLock === true) {
			toolItems.push(lockToolItem(locked, fillText(words.lockRow, rowLabel)));
		}
		if (editable && this.state.showDelete === true) {
			toolItems.push({
				id: 'delete',
				icon: 'trash-2',
				size: 'sm',
				tooltip: fillText(words.deleteRow, rowLabel),
				hoverTone: 'danger',
				disabled: locked,
			});
		}
		this.state.toolItems = toolItems;
	}
	/*
	 * The tag filter's rows are the tags of every card in the row. A pick whose
	 * tag no card carries any more leaves, and the board hears of it, so the
	 * picks it keeps for the row follow.
	 */
	syncFilterItems() {
		if (this.state.showFilter !== true) {
			if (this.state.filterItems.length > 0) {
				this.state.filterItems = [];
			}
			return;
		}
		const lanes = this.state.lanes;
		const choices = cardTagChoices(isArray(lanes) ? lanes.flatMap(laneItems) : []);
		this.state.filterItems = choices;
		const picked = this.state.rowTags;
		const kept = keptTagPicks(picked, choices);
		if (kept !== picked) {
			this.setRowTags(kept);
		}
	}
	setRowTags(values) {
		this.state.rowTags = values;
		this.emit('task-swimlane:filter', {
			id: this.rowId(),
			values,
		});
	}
	// The card tools work on the cards in sight, so a folded row has none.
	hideCardTools() {
		return this.state.collapsed === true;
	}
	// Adding and sorting write the row, so they leave with the edits.
	rowEditsRefused() {
		return this.state.locked === true || this.state.readOnly === true;
	}
	hideAdd() {
		return this.state.showAdd !== true || this.hideCardTools() || this.rowEditsRefused();
	}
	hideSort() {
		return this.state.showSort !== true || this.hideCardTools() || this.rowEditsRefused();
	}
	// A view, not an edit, so a viewer's row and a locked row keep it. A row with no tags has nothing to pick.
	hideFilter() {
		return this.state.showFilter !== true || this.hideCardTools() || this.state.filterItems.length === 0;
	}
	hideSearch() {
		return this.state.showSearch !== true || this.hideCardTools();
	}
	/*
	 * The notes tool. A row offers it only when the board turns it on. A
	 * viewer's row and a locked row take no notes, so they offer it only while
	 * the row holds notes to read.
	 */
	hideNotesTool() {
		if (this.state.showNotes !== true) {
			return true;
		}
		return !offersNotes(true, this.state.notes, this.rowEditsRefused());
	}
	notesBadge() {
		return noteBadge(this.state.notes);
	}
	// The badge is decorative, so the tooltip names the count.
	notesTip() {
		const count = noteCount(this.state.notes);
		if (count > 0) {
			return fillText(this.state.words.notesRowCount, this.rowName(), count);
		}
		return fillText(this.state.words.notesRow, this.rowName());
	}
	// The board opens the row's notes; the row only asks.
	handleNotesClick(domEvent) {
		domEvent.stopPropagation();
		this.emit('task-swimlane:notes', {
			id: this.rowId(),
		});
	}
	hideToolItems() {
		return this.state.toolItems.length === 0;
	}
	hideTools() {
		return this.hideAdd() && this.hideSort() && this.hideFilter() && this.hideSearch() && this.hideNotesTool() && this.hideToolItems();
	}
	// The head keeps its left-to-right order under the board's rtl.
	stripDir() {
		return stripDirection(this.state.textDir);
	}
	// A text inside the head, and a menu or a field it opens, still runs right to left.
	wordsDir() {
		return wordsDirection(this.state.textDir);
	}
	sortMenuItems() {
		return cardSortItems(this.state.words);
	}
	// The board adds the card in the row's add lane, the same way a lane's plus does.
	handleAddClick() {
		if (this.hideAdd()) {
			return;
		}
		this.emit('task-swimlane:add', {
			id: this.rowId(),
		});
	}
	handleSortSelect(domEvent) {
		domEvent.stopPropagation();
		const sort = sortPickOf(domEvent.detail?.data?.value);
		if (!sort) {
			return;
		}
		this.emit('task-swimlane:sort', {
			id: this.rowId(),
			field: sort.field,
			direction: sort.direction,
		});
	}
	handleFilterChange(domEvent) {
		domEvent.stopPropagation();
		const values = domEvent.detail?.data?.values;
		this.setRowTags(isArray(values) ? values : []);
	}
	handleSearch(domEvent) {
		domEvent.stopPropagation();
		const query = String(domEvent.detail?.data?.value ?? '');
		if (query === this.state.rowQuery) {
			return;
		}
		this.state.rowQuery = query;
		this.emit('task-swimlane:search', {
			id: this.rowId(),
			query,
		});
	}
	/*
	 * The row asks and the board acts: it opens the row's form, writes the
	 * lock, or asks before it deletes the row and its cards. A refused lock
	 * never shows the wrong state, since the board writes the flag.
	 */
	handleToolClick(domEvent) {
		domEvent.stopPropagation();
		switch (domEvent.detail?.data?.id) {
			case 'edit': {
				this.handleEditClick();
				break;
			}
			case 'lock': {
				this.handleLockClick();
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
	handleEditClick() {
		if (this.state.locked === true) {
			return;
		}
		this.emit('task-swimlane:edit-request', {
			id: this.rowId(),
		});
	}
	handleLockClick() {
		this.emit('task-swimlane:lock', {
			id: this.rowId(),
			locked: this.state.locked !== true,
		});
	}
	handleDeleteClick() {
		if (this.state.locked === true) {
			return;
		}
		this.emit('task-swimlane:remove', {
			id: this.rowId(),
		});
	}
	// One of the app's own tools: the row names it, and the app acts.
	handleAppAction(domEvent) {
		const action = appActionOf(domEvent.detail?.data?.id);
		if (action === '') {
			return;
		}
		this.emit('task-swimlane:action', {
			id: this.rowId(),
			action,
		});
	}
	// The content zone lists one row while extraComponent names a registered element class.
	syncExtraRows() {
		this.state.extraRows = appContentRows(this.state.extraComponent, {
			id: this.rowId(),
		});
	}
	extraRow(row) {
		return mountAppContent(this.state.extraComponent, row);
	}
	// The app's content folds away with the row's cells.
	hideExtra() {
		return this.state.collapsed === true || this.state.extraRows.length === 0;
	}
	/*
	 * The header's parts a row subclass can change. The title is the row's
	 * name inside the fold button, the meta sits beside that button, and the
	 * count badge always shows on a plain row.
	 */
	rowTitle() {
		return this.htmlElement`<span class="task-swimlane-label" dir=${this.wordsDir}>${this.state.label}</span>`;
	}
	rowMeta() {
		return '';
	}
	hideCount() {
		return false;
	}
	countPart() {
		if (this.hideCount()) {
			return '';
		}
		return this.htmlElement`
			<ui-badge class="task-swimlane-count"
				.state.label=${this.countLabel}
				.state.size=${'sm'}
				.state.tone=${this.wipTone}></ui-badge>
		`;
	}
	wipPart() {
		if (this.hideWipWord()) {
			return '';
		}
		return this.htmlElement`
			<span class="task-swimlane-wip" data-wip=${this.state.wipState}>
				<span class="task-swimlane-wip-mark"></span>
				<span dir=${this.wordsDir}>${this.state.wipWord}</span>
			</span>
		`;
	}
	addPart() {
		if (this.hideAdd()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button class="task-swimlane-add card-tool"
				.state.icon=${'plus'}
				.state.size=${'sm'}
				.state.tooltip=${this.state.words.addTask}
				@click=${this.handleAddClick}></ui-icon-button>
		`;
	}
	sortPart() {
		if (this.hideSort()) {
			return '';
		}
		return this.htmlElement`
			<ui-menu class="task-swimlane-sort card-tool card-tool-sort" dir=${this.wordsDir}
				.state.icon=${'arrow-up-down'}
				.state.size=${'sm'}
				.state.tooltip=${this.state.words.sortRow}
				.state.items=${this.sortMenuItems}
				@menu:select=${this.handleSortSelect}></ui-menu>
		`;
	}
	filterPart() {
		if (this.hideFilter()) {
			return '';
		}
		return this.htmlElement`
			<ui-menu class="task-swimlane-filter card-tool" dir=${this.wordsDir}
				.state.selection=${'multiple'}
				.state.iconFace=${true}
				.state.icon=${'list-filter'}
				.state.size=${'sm'}
				.state.feature=${'task-swimlane-filter'}
				.state.filter=${true}
				.state.sort=${'label'}
				.state.selectAllText=${this.state.words.selectAllTags}
				.state.clearAllText=${this.state.words.clearAllTags}
				.state.placeholder=${this.state.words.filterCards}
				.state.aria.label=${this.state.words.filterCards}
				.state.items=${this.state.filterItems}
				.state.values=${this.state.rowTags}
				@task-swimlane-filter:change=${this.handleFilterChange}></ui-menu>
		`;
	}
	searchPart() {
		if (this.hideSearch()) {
			return '';
		}
		return this.htmlElement`
			<ui-search-input class="task-swimlane-search card-tool" dir=${this.wordsDir}
				.state.iconFace=${true}
				.state.size=${'sm'}
				.state.value=${this.state.rowQuery}
				.state.placeholder=${this.searchLabel}
				.state.debounce=${0}
				@search-input:input=${this.handleSearch}></ui-search-input>
		`;
	}
	notesPart() {
		if (this.hideNotesTool()) {
			return '';
		}
		return this.htmlElement`
			<ui-overlay-badge class="task-swimlane-notes count-tool"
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
		`;
	}
	toolItemsPart() {
		if (this.hideToolItems()) {
			return '';
		}
		return this.htmlElement`
			<ui-toolbar class="task-swimlane-tool-items tool-strip"
				.state.items=${this.state.toolItems}
				@icon-button:click=${this.handleToolClick}></ui-toolbar>
		`;
	}
	toolsPart() {
		if (this.hideTools()) {
			return '';
		}
		return this.htmlElement`
			<div class="task-swimlane-tools" role="toolbar" aria-label=${this.toolsLabel}
				data-direction="row" data-align="center" data-gap="2xs" data-flex="none">
				${this.addPart}
				${this.sortPart}
				${this.filterPart}
				${this.searchPart}
				${this.notesPart}
				${this.toolItemsPart}
			</div>
		`;
	}
	extraPart() {
		if (this.hideExtra()) {
			return '';
		}
		return this.htmlElement`
			<div class="task-swimlane-extra"
				@pointerdown=${stopEvent}
				@dblclick=${stopEvent}>${this.list('extraRows', this.extraRow)}</div>
		`;
	}
	/*
	 * Every ?hidden left in render stays (ref): the lanes wrapper holds the
	 * 'lanes' list, which the board reads through columns() and reapplyCellFlags()
	 * for every row, a folded one included. A folded row's lanes are in the
	 * painted order the board counts by.
	 */
	render() {
		this.html`
			<section class="task-swimlane" data-direction="column" data-gap="sm">
				<div class="task-swimlane-head" dir=${this.stripDir} data-direction="row" data-align="center" data-gap="sm" data-wrap>
					<button type="button" class="task-swimlane-toggle"
						data-direction="row"
						data-gap="xs"
						data-align="center"
						aria-expanded=${this.expandedFlag}
						@click=${this.handleToggle}>
						<ui-disclosure-arrow class="task-swimlane-arrow" .state.expanded=${this.state.collapsed !== true} .state.size=${'xs'}></ui-disclosure-arrow>
						${this.rowTitle}
						${this.countPart}
						${this.wipPart}
					</button>
					${this.rowMeta}
					${this.toolsPart}
				</div>
				${this.extraPart}
				<div class="task-swimlane-lanes" data-align="stretch"
					data-direction=${this.state.tracks > 0 ? null : 'row'}
					data-tracks=${this.state.tracks > 0 ? 'grid' : null}
					?hidden=${this.state.collapsed === true}>
					${this.list('lanes', UITaskColumn, LANE_LIST)}
				</div>
			</section>
		`;
	}
}
customElements.define('ui-task-swimlane', UITaskSwimlane);
