/**
 * <i0-component name="task-board" tag="ui-task-board" version="2.16.2">
 *
 * NAME: task-board
 * TAG: ui-task-board
 * VERSION: 2.16.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A board of lanes and cards. The bar paints, in order, the title with
 * its line and icon, the people, and the lock. Under the bar, a toolbar
 * leads with the column tools toggle, then the archive, the progress
 * and the Fields menu, the toolbar slot, undo, redo, print and the
 * exports, the app's tools as an sm tool strip, then the notes badge
 * and, on a board with no bar, the full screen tool, as the last group.
 * A drawer under the toolbar holds Add column, the card search, fold
 * and unfold every lane, the column filter and clear filters. The
 * toggle carries the active-filter count while the drawer is shut. Then
 * the lanes or the swimlane rows. The parent supplies the columns and
 * the items. A landed move emits task-board:change, and a refused move
 * emits task-board:refused.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-task-board
 *   .state.lazy=${false}
 *   .state.columns=${this.state.columns}
 *   .state.items=${this.state.cards}
 *   @task-board:select=${this.handleSelect}></ui-task-board>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // task-board:select detail.data is id, item, lane, ids, items, additive, range.
 * static state = {
 *   picked: '',
 *   columns: [
 *     {
 *       id: 'todo',
 *       label: 'To do',
 *     },
 *     {
 *       id: 'doing',
 *       label: 'Doing',
 *     },
 *   ],
 *   cards: [
 *     {
 *       id: 'c1',
 *       label: 'Quote the swap',
 *       lane: 'todo',
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * task-board:move { id:string, item:object, from:string, to:string, kind:string, fromIndex:number, toIndex:number }
 * task-board:card-create { id:string, item:object, from:string, to:string, kind:string }
 * task-board:card-update { id:string, item:object, from:string, to:string, kind:string, patch:object }
 * task-board:card-delete { id:string, item:object, from:string, to:string, kind:string }
 * task-board:column-create { id:string, item:object, from:string, to:string, kind:string, fromIndex:number, toIndex:number }
 * task-board:column-update { id:string, item:object, from:string, to:string, kind:string, patch:object }
 * task-board:column-delete { id:string, item:object, from:string, to:string, kind:string, fromIndex:number, toIndex:number }
 * task-board:refused { id:string, item:object, from:string, to:string, kind:string, rule:string, reason:string, failedFields:array, ids:array, patch:object, fromIndex:number, toIndex:number }
 * task-board:column-reorder { columns:array, id:string, from:number, to:number, group:string, ids:array }
 * task-board:change { items:array, id:string, lane:string, kind:string, ids:array }
 * task-board:confirm { id:string, from:string, to:string, ids:array, rule:string, reason:string }
 * task-board:history { direction:string, label:string, canUndo, canRedo }
 * task-board:export { format:string, filename:string, mime:string, body:string }
 * task-board:copy { text:string }
 * task-board:select { id:string, item:object, lane:string, ids:array, items:array, additive, range }
 * task-board:selection-change { ids:array, items:array, added:array, removed:array, reason:string }
 * task-board:drag-start { id:string, label:string, from:string, clientX:number, clientY:number, index:number }
 * task-board:drag-move { id:string, label:string, from:string, to:string, clientX:number, clientY:number, index:number }
 * task-board:drag-end { id:string, label:string, from:string, to:string, clientX:number, clientY:number, index:number, cancelled }
 * task-board:drag-cancel { id:string, label:string, from:string, to:string, clientX:number, clientY:number, index:number, cancelled }
 * task-board:card-activate { id:string, item:object, lane:string }
 * task-board:card-context-menu { id:string, item:object, lane:string, clientX:number, clientY:number }
 * task-board:source-open { origin:object, item:object, index:number, revealed }
 * task-board:swimlane-collapse { id:string, collapsed }
 * task-board:column-collapse { id:string, collapsed, swimlaneId:string }
 * task-board:column-cards { id:string, cardsHidden }
 * task-board:complete { completed }
 * task-board:lane-complete { id:string, completed }
 * task-board:fields { fields:array }
 * task-board:lock { locked }
 * task-board:lane-sort { id:string, swimlane:string, field:string, direction:string }
 * task-board:group-collapse { id:string, collapsed }
 * task-board:column-group { id:string, group:string, from:string }
 * task-board:card-archive { id:string, item:object, archived }
 * task-board:column-archive { id:string, item:object, archived }
 * task-board:column-context-menu { id:string, column:object, swimlaneId:string|null, clientX:number, clientY:number }
 * task-board:toolbar-action { action:string }
 * task-board:column-action { action:string, id:string, swimlaneId:string, column:object }
 * task-board:card-action { action:string, id:string, item:object, lane:string }
 * task-board:editor-action { action:string, id:string, kind:string, draft:object }
 * task-board:editor-open { kind:string, id:string }
 * task-board:search { query:string }
 * task-board:column-search { query:string }
 * task-board:column-filter { values:array }
 * task-board:print
 * task-board:column-add
 * task-board:card-add { lane:string, swimlaneId:string, at:string }
 * task-board:row-action { action:string, id:string, row:object }
 * task-board:row-sort { id:string, field:string, direction:string }
 * task-board:swimlane-update { id:string, item:object, from:string, to:string, kind:string, patch:object }
 * task-board:swimlane-delete { id:string, item:object, from:string, to:string, kind:string, fromIndex:number, toIndex:number }
 * task-board:column-tools { expanded }
 * task-board:note-add { scope:string, id:string, note:object }
 * task-board:notes { scope:string, id:string, item:object|null, notes:array, label:string, readOnly, component:HTMLElement }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-task-column
 * ui-task-card
 * ui-task-edit
 * ui-task-swimlane
 * ui-source-list
 * ui-search-input
 * ui-task-notes
 * ui-overlay-badge
 * ui-drawer
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar-group/index.js';
import 'uwc/button/index.js';
import 'uwc/context-menu/index.js';
import 'uwc/maximize-button/index.js';
import 'uwc/menu/index.js';
import 'uwc/modal/index.js';
import 'uwc/overlay-badge/index.js';
import 'uwc/popover/index.js';
import 'uwc/input-addon/index.js';
import 'uwc/search-input/index.js';
import 'uwc/scroll-area/index.js';
import 'uwc/drawer/index.js';
import 'uwc/task-notes/index.js';
import 'uwc/toolbar/index.js';
import {
	armLazy,
	captureRects,
	claimPress,
	componentPartial,
	createPointerDrag,
	DragReorder,
	EdgeScroll,
	findScrollableAncestor,
	holdLanding,
	indexFromSlotMids,
	InsertMark,
	isArray,
	isFunction,
	onLazyVisible,
	playFlip,
	playLanding,
	pointInBox,
	scrollBox,
	scrollRootOf,
	syncLazy,
	toContent,
	WebComponent,
} from 'uwc';
import { originIsInteractive } from 'uwc/core/behaviors/grabPan.js';
import { appActionItems, appActionOf } from 'uwc/core/board/appExtensions.js';
import {
	CREATED_WORDS,
	createdDetails,
	createdTime,
	createdTip,
	stampCreated,
} from 'uwc/core/board/created.js';
import { stripDirection, wordsDirection } from 'uwc/core/board/direction.js';
import {
	auditRows,
	clearAuditEntries,
	exportCsv,
	exportDocument,
	plainData,
	restoreList,
	serializeBoard,
	stampAudit,
} from 'uwc/core/board/export.js';
import {
	columnGroupId,
	columnHoldsPlace,
	findColumnGroup,
	gatherGroupColumns,
	groupColumnBands,
	groupIntoGrid,
	groupLandingSlot,
	groupRunPlacements,
	groupsWithout,
	swimlaneIdOf,
} from 'uwc/core/board/grid.js';
import { freeSlotToward, nextFreeIndex, orderAroundHeld } from 'uwc/core/board/heldOrder.js';
import { BoardHistory } from 'uwc/core/board/history.js';
import {
	copyRawItems,
	findItem,
	groupIntoLanes,
	itemKey,
	laneIdOf,
	nextSerial,
	replaceItems,
	unwrapBoardItem,
} from 'uwc/core/board/items.js';
import { KeyboardGrab } from 'uwc/core/board/keyboardGrab.js';
import { lockGlyph } from 'uwc/core/board/lock.js';
import {
	columnVisible, evaluateBatch, evaluateMove, laneCount as laneItemCount, MOVE_WORDS, wipLimitFor, wipRefusal,
} from 'uwc/core/board/moves.js';
import {
	createNote, noteBadge, noteCount, noteDraftReady, noteList, offersNotes,
} from 'uwc/core/board/notes.js';
import {
	boardProgress,
	DONE_STATUS,
	laneProgress,
	progressPercent,
} from 'uwc/core/board/progress.js';
import {
	BoardSelection,
	visibleKeys,
} from 'uwc/core/board/selection.js';
import { sortLaneItems } from 'uwc/core/board/sort.js';
import { stableAria } from 'uwc/core/dom/aria.js';
import { inlineIsRtl } from 'uwc/core/dom/direction.js';
import { FLIP_ANIMATION_ID, FLIP_EASE, FLIP_MS } from 'uwc/core/dom/flip.js';
import {
	isFullscreen,
	listenFullscreen,
	releaseFullscreen,
	toggleFullscreen,
} from 'uwc/core/dom/fullscreen.js';
import { isSlotFilled } from 'uwc/core/dom/slots.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import { downloadText, jsonText } from 'uwc/core/files/download.js';
import { fillText, mergeWords } from 'uwc/core/format/text.js';
import { placeAt } from 'uwc/core/gestures/pointerTrack.js';
import { isCustomElementConstructor } from 'uwc/core/template/list.js';
import { hasValue, isPlainObject, isString } from 'uwc/core/utilities.js';
import { sourceKind, sourceTarget } from 'uwc/source-list/index.js';
import {
	assigneeItems,
	CARD_WORDS,
	fieldKindItems,
	laneOf,
	mapForKinds,
	mapKinds,
	UITaskCard,
} from 'uwc/task-card/index.js';
import { COLUMN_WORDS, UITaskColumn } from 'uwc/task-column/index.js';
import {
	CARD_EDIT_FIELDS,
	CARD_PROGRESS_EDIT_FIELDS,
	COLUMN_EDIT_FIELDS,
	OPTIONAL_EDIT_FIELDS,
} from 'uwc/task-edit/index.js';
import { UITaskSwimlane } from 'uwc/task-swimlane/index.js';
const TEXT_SELECT_CLASS = 'is-text-select';
/*
 * Every word the board paints or announces, by key: the move words both lane
 * boards share, the column's name for a column that has none, and the board's
 * own. A host's strings reach the board, every lane and card, and the editor,
 * and each reads the keys it knows. newTask names a card as it is added, so
 * renaming it never renames a card that exists.
 */
function compareIndexDescending(first, second) {
	return second.fromIndex - first.fromIndex;
}
export const BOARD_WORDS = Object.freeze({
	...MOVE_WORDS,
	columnFallback: COLUMN_WORDS.columnFallback,
	boardName: 'Task board',
	boardActions: 'More actions',
	boardProgress: 'Board progress',
	boardProgressText: '{0}% · {1} of {2} done',
	completedLabel: 'Completed',
	newTask: 'New task',
	editCardHeading: 'Edit card',
	editColumnHeading: 'Edit column',
	editRowHeading: 'Edit row',
	saveEdit: 'Save',
	createLabel: 'Create',
	cancelEdit: 'Cancel',
	lockBoard: 'Lock board',
	unlockBoard: 'Unlock board',
	boardLocked: 'Board locked',
	boardUnlocked: 'Board unlocked',
	fieldsMenu: 'Fields',
	fieldsCount: 'Fields · {0}',
	copied: 'Copied',
	cardFallback: 'Card',
	theBoard: 'the board',
	theColumn: 'the column',
	unassignedSwimlane: 'Unassigned',
	dragPreviewCount: '{0} · {1}',
	confirmEnter: 'Entering {0} needs confirmation.',
	refuseColumnLocked: 'This column is locked.',
	refuseColumnLockedMove: 'A locked column cannot be moved.',
	refuseColumnLockedRemove: 'A locked column cannot be removed.',
	refuseRowLocked: 'This row is locked.',
	refuseRowLockedRemove: 'A locked row cannot be removed.',
	columnUpdated: 'Updated {0} column.',
	columnAdded: 'Added {0} column.',
	columnRemoved: 'Removed {0} column.',
	rowUpdated: 'Updated {0}.',
	rowRemoved: 'Removed {0}.',
	columnMoved: 'Moved {0} column.',
	cardsMoved: 'Moved {0} cards to {1}.',
	cardUpdated: 'Updated {0}.',
	cardAdded: 'Added {0}.',
	cardRemoved: 'Removed {0}.',
	cardsRemoved: 'Removed {0} cards.',
	columnsRemoved: 'Removed {0} columns.',
	// The hold-to-delete tooltips. The cards' are the lane's words, so one key renames both.
	holdDeleteCard: COLUMN_WORDS.holdDeleteCard,
	holdDeleteCards: COLUMN_WORDS.holdDeleteCards,
	holdDeleteColumn: 'Hold to delete 1 column',
	holdDeleteColumns: 'Hold to delete {0} columns',
	cardMoved: 'Moved {0} to {1}.',
	moveUndone: 'Change undone.',
	moveRedone: 'Change redone.',
	boardComplete: 'Board complete.',
	boardIncomplete: 'Board no longer complete.',
	lockedName: 'Locked {0}.',
	unlockedName: 'Unlocked {0}.',
	pinnedName: 'Pinned {0}.',
	unpinnedName: 'Unpinned {0}.',
	completedName: 'Completed {0}.',
	reopenedName: 'Reopened {0}.',
	progressAt: '{0} at {1}%.',
	grabbedCard: 'Grabbed {0}. Arrow keys choose a slot, Space drops, Escape cancels.',
	grabbedColumn: 'Grabbed {0} column. Arrow keys choose a slot, Space drops, Escape cancels.',
	dropOn: 'Drop on {0}, position {1}.',
	dropColumnAt: 'Drop as {0} column, position {1}.',
	collapsedIn: 'Collapsed {0} in {1}.',
	expandedIn: 'Expanded {0} in {1}.',
	collapsedName: 'Collapsed {0}.',
	expandedName: 'Expanded {0}.',
	cardsHiddenName: 'Hid the cards in {0}.',
	cardsShownName: 'Showed the cards in {0}.',
	menuEdit: 'Edit',
	menuMove: 'Move to',
	menuDuplicate: 'Duplicate',
	menuLock: 'Lock',
	menuUnlock: 'Unlock',
	menuDelete: 'Delete',
	menuAddCard: 'Add card',
	menuMoveLeft: 'Move left',
	menuMoveRight: 'Move right',
	menuPin: 'Pin',
	menuUnpin: 'Unpin',
	menuFold: 'Fold',
	menuUnfold: 'Unfold',
	deleteCardHeading: 'Delete {0}?',
	deleteCardText: 'The card leaves the board. Undo brings it back.',
	deleteColumnHeading: 'Delete the {0} column?',
	deleteColumnEmpty: 'The column is empty. Undo brings it back.',
	deleteColumnOne: 'Its card goes with it. Undo brings both back.',
	deleteColumnMany: 'Its {0} cards go with it. Undo brings them all back.',
	deleteRowHeading: 'Delete {0}?',
	deleteRowEmpty: 'The row is empty. Undo brings it back.',
	deleteRowOne: 'Its card goes with it. Undo brings both back.',
	deleteRowMany: 'Its {0} cards go with it. Undo brings them all back.',
	deleteAction: 'Delete',
	deleteArchiveAction: 'Archive',
	deleteCancel: 'Cancel',
	deleteHoldHint: 'Press and hold to confirm',
	menuArchive: 'Archive',
	archivedColumns: 'Archived columns · {0}',
	archivedColumnsNone: 'No archived columns',
	archivedName: 'Archived {0}.',
	restoredName: 'Restored {0}.',
	addList: 'Add column',
	newList: 'New column',
	searchCards: 'Search cards',
	searchColumns: 'Search columns',
	searchAll: 'Search cards and columns',
	searchIn: 'Search in',
	scopeCards: 'Cards',
	scopeColumns: 'Columns',
	filterColumns: 'Filter columns',
	selectAllColumns: 'Select all',
	clearAllColumns: 'Clear all',
	boardTools: 'Board tools',
	undo: 'Undo',
	redo: 'Redo',
	foldLanes: 'Fold all lanes',
	unfoldLanes: 'Unfold all lanes',
	lanesFolded: 'Folded every lane.',
	lanesUnfolded: 'Unfolded every lane.',
	wipCount: '{0}/{1}',
	wipFull: 'Full',
	wipOver: 'Over',
	groupFold: 'Fold group',
	groupUnfold: 'Unfold group',
	groupFolded: 'Folded {0}.',
	groupUnfolded: 'Unfolded {0}.',
	noGroup: 'No group',
	columnGrouped: '{0} joined {1}.',
	columnUngrouped: '{0} left {1}.',
	groupMove: 'Move {0}',
	grabbedGroup: 'Grabbed {0}. Arrow keys choose a slot, Space drops, Escape cancels.',
	dropGroupAt: 'Drop {0} at position {1}.',
	groupMoved: 'Moved {0}.',
	leavesGroup: '{0} leaves',
	columnLeaving: '{0} leaves {1}.',
	columnStaying: '{0} stays in {1}.',
	printBoard: 'Print',
	exportJson: 'Export JSON',
	exportCsv: 'Export CSV',
	fullscreen: 'Fullscreen',
	exitFullscreen: 'Exit fullscreen',
	cardFiltered: '{0} is hidden by the search or a filter.',
	boardNotes: 'Notes',
	boardNotesCount: 'Notes · {0}',
	notesHeading: 'Notes · {0}',
	noteAdded: 'Added a note to {0}.',
	progressAdded: 'Posted progress on {0}.',
	columnDrawer: 'Column tools',
	columnDrawerActive: 'Column tools · {0} active',
	...CREATED_WORDS,
});
function fieldMenuRow(entry) {
	return {
		value: entry.kind,
		label: entry.label,
	};
}
// Frames a focus request, or the marks of a lane sync, wait for a card to paint before giving up.
const FOCUS_RETRY_FRAMES = 6;
// A column's show flags: its icon tools, its title bar and its frame. Each rides onto its lane, and only false leaves that part out.
export const LANE_SHOW_FLAGS = Object.freeze([
	'showCreated',
	'showNotes',
	'showAdd',
	'showSort',
	'showFilter',
	'showSearch',
	'showEdit',
	'showPin',
	'showLock',
	'showArchive',
	'showCollapse',
	'showCardsToggle',
	'showDelete',
	'showTitle',
	'showFrame',
]);
// A row's toolbar. The scheduler turns them on; a row's own boolean wins.
export const ROW_SHOW_FLAGS = Object.freeze([
	'showSearch',
	'showAdd',
	'showSort',
	'showFilter',
	'showNotes',
	'showEdit',
	'showLock',
	'showDelete',
]);
// A row form edits its name, its words, its priority and its people. The editor's field ids.
export const ROW_EDIT_FIELDS = Object.freeze([
	'label',
	'description',
	'priority',
	'assignee',
]);
// A derived row has no descriptor, so it cannot be edited, locked or deleted, or hold notes.
const ROW_DERIVED_OFF = new Set([
	'showNotes',
	'showEdit',
	'showLock',
	'showDelete',
]);
const EMPTY_ROW_TAGS = Object.freeze([]);
// A lane or a row that holds no notes. Frozen, so no board ever writes into the shared empty list.
const NO_NOTES = Object.freeze([]);
// A lane with no archived card. Frozen and shared, so a sync that changes nothing repaints no lane.
const NO_ARCHIVED_ROWS = Object.freeze([]);
/*
 * One lane in one row. A flat lane uses an empty row id. Archived cards and
 * the lane's own search and tag picks share the key, so a rebuilt lane finds
 * both under the same slot.
 */
function laneSlot(laneId, rowId) {
	return `${laneId}\u0000${rowId}`;
}
function flagIsBoolean(value) {
	return value === true || value === false;
}
// Whether a menu has a row that acts. A menu of disabled rows leaves the browser its own.
function menuActs(rows) {
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		if (rows[index].separator !== true && rows[index].disabled !== true) {
			return true;
		}
	}
	return false;
}
// A locked row accepts an unlock and nothing else in the same patch.
function patchOnlyUnlocks(patch) {
	const keys = Object.keys(patch);
	let sawLocked = false;
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		const field = keys[index];
		if (field === 'id') {
			continue;
		}
		if (field !== 'locked' || patch.locked !== false) {
			return false;
		}
		sawLocked = true;
	}
	return sawLocked;
}
// The card menu rows the edit form's action row also offers, by their icons.
const EDIT_TOOL_ICONS = new Map([
	['duplicate', 'copy'],
	['archive', 'archive'],
	['delete', 'trash-2'],
]);
function isNotWipField(field) {
	return field !== 'wipLimit';
}
// The column form on a board whose wipLimits is one number, which reads no lane's own cap.
const SHARED_CAP_COLUMN_FIELDS = Object.freeze(COLUMN_EDIT_FIELDS.filter(isNotWipField));
// A withheld board builds from the data it holds, so it can build on beforeprint and print whole.
const LAZY_PRINT = Object.freeze({
	print: true,
});
function copyTargetFromEvent(domEvent) {
	const path = domEvent.composedPath();
	const count = path.length;
	const host = domEvent.currentTarget;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		if (node === host) {
			break;
		}
		if (node?.classList?.contains('task-card-label') === true) {
			return node;
		}
		if (node?.classList?.contains('task-card-desc-label') === true) {
			return node;
		}
		if (node?.classList?.contains('task-column-label') === true) {
			return node;
		}
	}
	return null;
}
function copyTargetIsEmpty(target) {
	let node = target;
	while (node && node.nodeType === 1) {
		if (node.hasAttribute?.('data-empty') === true) {
			return true;
		}
		node = node.parentElement;
	}
	return false;
}
/**
 * How far each column travels when the row takes `order`, for the preview.
 * Free columns flow around the held ones, so one may jump several slots and
 * cross a wider lane: its offset is the size of everything before it in the
 * new order, less the size before it now, plus one gap per slot crossed. Only
 * sizes are read, never positions, so a pinned lane stuck to the scrollport
 * cannot skew the sum, and a lane the preview already moved measures the same.
 * @param {Array<object>} columns - Raw column descriptors, in order.
 * @param {Element[]} hosts - Those columns' hosts in one row, in order.
 * @param {Array<object>} order - The same descriptors, in the order the drop writes.
 * @param {'inline'|'block'} axis - Flow axis.
 * @param {number} gap - Gap between lanes on that axis, in px.
 * @param {Set<number>} carried - Host indexes the pointer carries: they follow
 * it, so they take no offset and are left out.
 * @returns {Array<number>|null} One offset per host not carried, or null when
 * the row does not match the descriptors.
 */
function columnFlowShifts(columns, hosts, order, axis, gap, carried) {
	const count = hosts.length;
	if (count !== columns.length || order.length !== count) {
		return null;
	}
	const sizes = [];
	const indexOf = new Map();
	for (let index = 0; index < count; index += 1) {
		const box = hosts[index].getBoundingClientRect();
		sizes.push(axis === 'block' ? box.height : box.width);
		indexOf.set(columns[index], index);
	}
	const landedAt = [];
	const sizeBefore = [];
	let orderSize = 0;
	for (let slot = 0; slot < count; slot += 1) {
		const index = indexOf.get(order[slot]);
		if (index === undefined) {
			return null;
		}
		landedAt[index] = slot;
		sizeBefore[slot] = orderSize;
		orderSize += sizes[index];
	}
	const shifts = [];
	let restSize = 0;
	for (let index = 0; index < count; index += 1) {
		if (carried.has(index) !== true) {
			const slot = landedAt[index];
			const offset = sizeBefore[slot] - restSize + ((slot - index) * gap);
			/*
			 * Lanes of one width differ in the last float bits. A hundredth of
			 * a pixel keeps a lane that holds still free of any transform.
			 */
			shifts.push(Math.round(offset * 100) / 100);
		}
		restSize += sizes[index];
	}
	return shifts;
}
/**
 * How far a group's band closes at each end while one of its lanes leaves, to
 * the lanes that stay where the preview draws them. Sizes and the preview's
 * offsets are summed along the row, as columnFlowShifts sums them, so a pinned
 * lane cannot skew the ends and the trims read the same in either direction.
 * @param {Element[]} hosts - Lane hosts in one row, in order.
 * @param {Array<number>} shifts - The preview's offset per host, the leaving lane left out.
 * @param {number} fromIndex - The leaving lane's index in the row.
 * @param {number} gap - Gap between lanes, in px.
 * @param {Set<string>} members - The band's lane ids.
 * @returns {{start: number, end: number}} The trim at the band's inline start and end, in px. None when no other lane stays.
 */
function leavingTrims(hosts, shifts, fromIndex, gap, members) {
	let offset = 0;
	let shiftIndex = 0;
	let runStart = -1;
	let runEnd = 0;
	let start = Infinity;
	let end = -Infinity;
	const count = hosts.length;
	for (let index = 0; index < count; index += 1) {
		const size = hosts[index].getBoundingClientRect().width;
		let shift = 0;
		if (index !== fromIndex) {
			shift = shifts[shiftIndex];
			shiftIndex += 1;
		}
		if (members.has(String(hosts[index].state?.id))) {
			if (runStart < 0) {
				runStart = offset;
			}
			runEnd = offset + size;
			if (index !== fromIndex) {
				start = Math.min(start, offset + shift);
				end = Math.max(end, offset + shift + size);
			}
		}
		offset += size + gap;
	}
	if (start >= end) {
		return {
			start: 0,
			end: 0,
		};
	}
	return {
		start: bandTrim(start - runStart),
		end: bandTrim(runEnd - end),
	};
}
// To a hundredth of a pixel, as columnFlowShifts rounds, and none under half a pixel.
function bandTrim(size) {
	const rounded = Math.round(size * 100) / 100;
	if (rounded < 0.5) {
		return 0;
	}
	return rounded;
}
/**
 * List key for a swimlane row. The unassigned row's id is empty.
 * @param {object} row - Swimlane row.
 * @returns {string} Stable key.
 */
/**
 * One group header. An empty label is the cell above a column in no group.
 * @param {object} band - From groupColumnBands.
 * @returns {HTMLElement} Header cell.
 */
/**
 * List key for a group header. Split groups share an id, so the key includes
 * the first column.
 * @param {object} band - Header band.
 * @returns {string} Stable key.
 */
function columnBandKey(band) {
	return band?.key || band?.id || 'band';
}
/*
 * The group a landing band shows. A band is keyed by its group and its run's
 * first lane (columnBandKey), so a run that loses its first lane paints its
 * band anew, and the new band lands from the box of the band it replaced. A
 * lane keeps its node and has no key here.
 */
function landingBandKey(node) {
	return node.classList?.contains('task-board-group') === true ? node.dataset.group : '';
}
/* A swimlane row, whatever its class: every row stamps data-swimlane on its host. */
function isSwimlaneRow(component) {
	return component?.hasAttribute('data-swimlane') === true;
}
function swimlaneListKey(row) {
	const id = row?.id;
	if (id == null || id === '') {
		return '__unassigned';
	}
	return String(id);
}
/**
 * Next unlocked lane index in `delta` direction, or `fromIndex` when none.
 * Locked columns are not drop targets for cards or for column reorder.
 * @param {Array<{locked?: boolean}>} lanes - Lane descriptors.
 * @param {number} fromIndex - Current index.
 * @param {number} delta - +1 or -1.
 * @returns {number} Unlocked index.
 */
function nextUnlockedIndex(lanes, fromIndex, delta) {
	if (!isArray(lanes) || delta === 0) {
		return fromIndex;
	}
	const count = lanes.length;
	let index = fromIndex + delta;
	while (index >= 0 && index < count) {
		if (lanes[index].locked !== true) {
			return index;
		}
		index += delta;
	}
	return fromIndex;
}
/**
 * Resolve a view-array entry to the master object in `members`.
 * Identity first; itemKey if the view holds a clone or a state proxy of the
 * same card. Never returns an object that is not already a master member.
 * @param {object} entry - View entry.
 * @param {Set<object>} members - Master items that live in this lane.
 * @param {string} dataKey - Identity field.
 * @returns {object|null} The master member, or null.
 */
function memberFromOrdered(entry, members, dataKey) {
	if (!entry) {
		return null;
	}
	if (members.has(entry)) {
		return entry;
	}
	const key = itemKey(entry, dataKey);
	if (!key) {
		return null;
	}
	for (const member of members) {
		if (itemKey(member, dataKey) === key) {
			return member;
		}
	}
	return null;
}
/**
 * Whether a lane shows no cards: collapsed, or its cards folded away. Such a
 * lane takes no drop, no keyboard move and no card focus. Reads a lane
 * descriptor or a column's state alike.
 * @param {object|null|undefined} lane - Lane descriptor or column state.
 * @returns {boolean} Whether its cards are out of reach.
 */
function laneFolded(lane) {
	return lane?.collapsed === true || lane?.cardsHidden === true;
}
/*
 * True when both maps hold the same ids and titles. Identity of the kept map
 * is what assignState uses to skip a lane repaint.
 */
function sameLabelMap(prior, next) {
	if (!isPlainObject(prior)) {
		return false;
	}
	const nextKeys = Object.keys(next);
	const priorKeys = Object.keys(prior);
	if (nextKeys.length !== priorKeys.length) {
		return false;
	}
	const keyCount = nextKeys.length;
	for (let index = 0; index < keyCount; index += 1) {
		const key = nextKeys[index];
		if (Object.hasOwn(prior, key) !== true || prior[key] !== next[key]) {
			return false;
		}
	}
	return true;
}
/*
 * Keys the dialog showed. Undefined means that field was not on the form.
 * Null clears a value the record holds: an emptied source list arrives as
 * null. Null over a field the record never set writes nothing, so a save
 * leaves the record as lean as it was; a new record has no current values.
 */
function copyOptionalEditFields(patch, payload, current = null) {
	const count = OPTIONAL_EDIT_FIELDS.length;
	for (let index = 0; index < count; index += 1) {
		const key = OPTIONAL_EDIT_FIELDS[index];
		const value = payload[key];
		if (value === undefined) {
			continue;
		}
		if (value === null && (current?.[key] ?? null) === null) {
			continue;
		}
		patch[key] = value;
	}
}
// A grid track per lane for a board with column groups. A folded lane takes a rail.
const LANE_TRACK = 'minmax(var(--task-column-min-inline-size, 0), 1fr)';
const RAIL_TRACK = 'var(--task-column-rail-size, 3rem)';
// A lane folds to a rail, or opens from one, on a slower clock than a reorder. A group drop lands on it.
const LANE_FOLD_MS = FLIP_MS * 1.5;
/**
 * The column tracks of a flat board, one per visible lane, in order. A lane
 * a lifted group carries takes a rail, as a folded one does.
 * @param {Array<object>} columns - Visible column descriptors.
 * @param {Set<string>} lifted - Lane ids a lifted group carries.
 * @returns {string} A grid-template-columns value.
 */
function laneTracks(columns, lifted) {
	const count = columns.length;
	if (count === 0) {
		return LANE_TRACK;
	}
	const tracks = new Array(count);
	for (let index = 0; index < count; index += 1) {
		const rail = columns[index]?.collapsed === true || lifted.has(laneIdOf(columns[index], index));
		tracks[index] = rail ? RAIL_TRACK : LANE_TRACK;
	}
	return tracks.join(' ');
}
/**
 * One row of lane hosts. Swimlanes repeat every column; the drag slot list
 * is the grabbed row, so the index stays a column-descriptor index. A group
 * header is not a column and is not a slot.
 * @param {Element|null|undefined} laneHost - Column that was grabbed.
 * @returns {Element[]} Sibling ui-task-column hosts.
 */
function columnRow(laneHost) {
	const laneParent = laneHost?.parentElement;
	if (!laneParent) {
		return [];
	}
	const row = [];
	const kids = laneParent.children;
	const count = kids.length;
	for (let index = 0; index < count; index += 1) {
		if (kids[index].localName === 'ui-task-column') {
			row.push(kids[index]);
		}
	}
	return row;
}
/**
 * Axis the column grid is flowing on. Equal inline starts mean the tracks
 * stacked into one column, so the slots run on the block axis.
 * @param {Element[]} columns - Column hosts in visual order.
 * @returns {'inline'|'block'} Flow axis for this snapshot.
 */
function columnFlowAxis(columns) {
	if (!columns || columns.length < 2) {
		return 'inline';
	}
	const first = columns[0].getBoundingClientRect();
	const second = columns[1].getBoundingClientRect();
	if (Math.abs(first.left - second.left) < 1) {
		return 'block';
	}
	return 'inline';
}
/**
 * Shift `scroller` on one axis until `element` lies inside its visible box.
 * @param {Element|null|undefined} scroller - Overflow element.
 * @param {Element|null|undefined} element - Column or card.
 * @param {'inline'|'block'} axis - Axis to correct.
 * @returns {boolean} Whether the scroll offset changed.
 */
function revealInScroller(scroller, element, axis) {
	if (!scroller || typeof scroller.getBoundingClientRect !== 'function') {
		return false;
	}
	if (!element || typeof element.getBoundingClientRect !== 'function') {
		return false;
	}
	const view = scroller.getBoundingClientRect();
	const box = element.getBoundingClientRect();
	if (axis === 'block') {
		if (box.top < view.top) {
			scroller.scrollTop -= view.top - box.top;
			return true;
		}
		if (box.bottom > view.bottom) {
			scroller.scrollTop += box.bottom - view.bottom;
			return true;
		}
		return false;
	}
	if (box.left < view.left) {
		scroller.scrollLeft -= view.left - box.left;
		return true;
	}
	if (box.right > view.right) {
		scroller.scrollLeft += box.right - view.right;
		return true;
	}
	return false;
}
function compareNumbers(left, right) {
	return left - right;
}
/**
 * A host's extent along the flow, in the scroller's content coordinates.
 * @param {Element} host - Lane host.
 * @param {object} space - scrollBox of the scroller.
 * @param {boolean} blockAxis - Whether the flow is the block axis.
 * @returns {{start: number, end: number}} The near and the far edge, least first.
 */
function flowSpan(host, space, blockAxis) {
	const box = host.getBoundingClientRect();
	const near = toContent(box.left, box.top, space);
	const far = toContent(box.right, box.bottom, space);
	const first = blockAxis ? near.y : near.x;
	const last = blockAxis ? far.y : far.x;
	return {
		start: Math.min(first, last),
		end: Math.max(first, last),
	};
}
/**
 * Where a run lands for an aim: the placement at `target`, else the nearest
 * one, further along the way the aim travels on a tie. Staying put counts as
 * a place, so an aim no placement is near keeps the run where it is.
 * @param {Array<{index: number}>} placements - From groupRunPlacements.
 * @param {number} target - Where the aim puts the run's first column.
 * @param {number} fromIndex - Where it is now.
 * @returns {number} Where it lands.
 */
function nearestRunPlacement(placements, target, fromIndex) {
	let best = fromIndex;
	let bestDistance = Math.abs(target - fromIndex);
	const count = placements.length;
	for (let index = 0; index < count; index += 1) {
		const candidate = placements[index].index;
		const distance = Math.abs(target - candidate);
		const further = target > fromIndex ? candidate > best : candidate < best;
		if (distance < bestDistance || (distance === bestDistance && further)) {
			best = candidate;
			bestDistance = distance;
		}
	}
	return best;
}
/*
 * The task-board:column-reorder payload, from a move or the record its
 * command keeps. A group's move names the group and every lane it carried.
 */
function columnReorderDetail(columns, record, undoing) {
	const detail = {
		columns,
		id: record.id,
		from: undoing ? record.toIndex : record.fromIndex,
		to: undoing ? record.fromIndex : record.toIndex,
	};
	if (record.group) {
		detail.group = record.group;
		detail.ids = record.ids;
	}
	return detail;
}
function flowGap(element, axis) {
	if (!element) {
		return 0;
	}
	const styles = getComputedStyle(element);
	const raw = axis === 'inline' ? styles.columnGap : styles.rowGap;
	const parsed = parseFloat(raw);
	if (Number.isFinite(parsed)) {
		return parsed;
	}
	const gap = parseFloat(styles.gap);
	if (Number.isFinite(gap)) {
		return gap;
	}
	return 0;
}
function rowsExcluding(column, skip) {
	const rows = column?.rowElements() || [];
	if (!skip) {
		return rows;
	}
	const next = [];
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		if (rows[index] !== skip) {
			next.push(rows[index]);
		}
	}
	return next;
}
/**
 * Destination order after a multi-card drop.
 *
 * `destIndex` counts slots in this lane with the dragged card already removed,
 * which is what both the pointer (`data.to`, `dropIndexInLane`) and `placeCard`
 * already mean. Other cards in the block do not occupy a slot. The block is
 * inserted at that slot as one run, in the order `block` was given (master
 * order). The dragged card keeps its place inside the run.
 * @param {Array<object>} members - Destination lane, master order, before the drop.
 * @param {Array<object>} block - Cards that move, master order.
 * @param {object} dragged - The card under the pointer.
 * @param {number} destIndex - Slot among members with `dragged` removed.
 * @returns {Array<object>} Next order of the destination lane.
 */
function laneOrderWithBlock(members, block, dragged, destIndex) {
	const moving = new Set(isArray(block) ? block : []);
	const rest = [];
	let walked = 0;
	let prefix = 0;
	const limit = Number.isFinite(destIndex) && destIndex > 0 ? destIndex : 0;
	const memberCount = isArray(members) ? members.length : 0;
	for (let index = 0; index < memberCount; index += 1) {
		const entry = members[index];
		if (entry === dragged) {
			continue;
		}
		if (walked < limit) {
			walked += 1;
			if (moving.has(entry) !== true) {
				prefix += 1;
			}
		}
		if (moving.has(entry) !== true) {
			rest.push(entry);
		}
	}
	const slot = prefix > rest.length ? rest.length : prefix;
	const next = [];
	for (let index = 0; index < slot; index += 1) {
		next.push(rest[index]);
	}
	const blockList = isArray(block) ? block : [];
	const blockCount = blockList.length;
	for (let index = 0; index < blockCount; index += 1) {
		next.push(blockList[index]);
	}
	const restCount = rest.length;
	for (let index = slot; index < restCount; index += 1) {
		next.push(rest[index]);
	}
	return next;
}
/**
 * A column's contribution to a board-level rule map. Undefined means the
 * column does not override the board map for this field.
 * @param {object} column - Column descriptor.
 * @param {string} field - Which rule is being merged.
 * @returns {*} Override value, or undefined.
 */
function columnRuleValue(column, field) {
	if (field === 'allowedFrom' && isArray(column?.allowedFrom)) {
		return column.allowedFrom;
	}
	if (field === 'requiredFields' && isArray(column?.requiredFields)) {
		return column.requiredFields;
	}
	if (field === 'confirmOnEnter' && column?.confirmOnEnter === true) {
		return true;
	}
	if (field !== 'columnAccess') {
		return undefined;
	}
	const entry = {};
	let present = false;
	if (column?.canMoveIn === false) {
		entry.canMoveIn = false;
		present = true;
	}
	if (column?.canMoveOut === false) {
		entry.canMoveOut = false;
		present = true;
	}
	if (column?.canView === false) {
		entry.canView = false;
		present = true;
	}
	if (present === true) {
		return entry;
	}
	return undefined;
}
function markCardGrabbed(card, on) {
	if (isFunction(card.setGrabbed)) {
		card.setGrabbed(on);
		return;
	}
	card.toggleAttribute('data-grabbed', on === true);
}
/**
 * Where a card sits in a list, by identity.
 * @param {Array<object>} list - Cards.
 * @param {object} card - The card to find.
 * @param {string} dataKey - Identity field.
 * @returns {number} Its index, or -1 when the list does not hold it.
 */
export function indexOfCard(list, card, dataKey) {
	const key = itemKey(card, dataKey);
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		if (itemKey(list[index], dataKey) === key) {
			return index;
		}
	}
	return -1;
}
/**
 * Where a drop among the painted cards lands in the full lane, once the
 * dragged card is out. A hidden card keeps its place.
 * @param {Array<object>} items - Every card in the lane.
 * @param {Array<object>} visible - Painted cards, same objects.
 * @param {number} slot - Index among the painted cards, or their length to append.
 * @param {string} dragKey - Identity of the card being dragged, or ''.
 * @param {string} dataKey - Identity field.
 * @returns {number} Index in the lane with the dragged card removed.
 */
export function storedDropIndex(items, visible, slot, dragKey, dataKey) {
	const rest = [];
	const itemCount = items.length;
	for (let index = 0; index < itemCount; index += 1) {
		if (dragKey !== '' && itemKey(items[index], dataKey) === dragKey) {
			continue;
		}
		rest.push(items[index]);
	}
	const shown = [];
	const visibleCount = isArray(visible) ? visible.length : 0;
	for (let index = 0; index < visibleCount; index += 1) {
		if (dragKey !== '' && itemKey(visible[index], dataKey) === dragKey) {
			continue;
		}
		if (indexOfCard(rest, visible[index], dataKey) >= 0) {
			shown.push(visible[index]);
		}
	}
	if (slot >= shown.length) {
		if (shown.length === 0) {
			return rest.length;
		}
		const lastAt = indexOfCard(rest, shown[shown.length - 1], dataKey);
		return lastAt < 0 ? rest.length : lastAt + 1;
	}
	const at = indexOfCard(rest, shown[slot], dataKey);
	return at < 0 ? slot : at;
}
function settledMotion() {
	return undefined;
}
export class UITaskBoard extends WebComponent {
	static printClasses = [
		UITaskColumn,
		UITaskCard,
		UITaskSwimlane,
	];
	/* The row a swimlane grid paints. A board that draws a richer row header names its subclass here. */
	static swimlaneRow = UITaskSwimlane;
	static url = import.meta.url;
	static styles = {
		cardTools: '../../core/board/card-tools.css',
		taskBoard: './index.css',
	};
	static state = {
		columns: [],
		items: [],
		/*
		 * Same withhold as ui-map. False builds on the connect render.
		 * A retained host keeps loaded, so a revisit does not hold again.
		 */
		lazy: true,
		loaded: false,
		/*
		 * The edit dialog is built on the first edit request. A board that is
		 * never edited never pays for a modal, its fields and editors.
		 */
		editorMounted: false,
		lanes: [],
		/*
		 * Which item field names its lane, and which holds its identity. Named
		 * rather than hard-coded so ONE job list can be grouped by status here and
		 * by technician on ui-schedule-board without the data changing shape.
		 */
		laneField: 'lane',
		/*
		 * Second grouping axis. Empty means the board is one row of lanes,
		 * exactly as before. A column descriptor does not override this —
		 * the field is the board's. `swimlanes` names the rows; omit it and
		 * the rows are the distinct values on the items.
		 */
		swimlaneField: '',
		swimlanes: null,
		/* Painted lanes. Empty while a grid is showing, so the flat list and
		   the rows are never both on screen. `lanes` stays the column buckets
		   the move gate counts. */
		boardLanes: [],
		grid: [],
		/*
		 * Visual headers over consecutive lanes.
		 * `{ id?, label, columns, color?, icon?, wipLimit?, collapsed? }`. icon is a ui-icon name before the label.
		 * A group's limit counts the open cards in its lanes. collapsed folds those lanes.
		 */
		columnGroups: null,
		columnBands: [],
		dataKey: 'id',
		/* Which item field holds the archive flag. Same naming as laneField and dataKey. */
		archivedField: 'archived',
		/*
		 * Move rules. All optional, all consulted by ONE gate before a move lands
		 * (core/board/moves.js) — a board that grew four separate checks would ask
		 * the same question in four places and eventually disagree with itself.
		 * wipLimits: `{ doing: 3 }` per lane, or a bare number capping every lane.
		 * transitions: `{ todo: ['doing'] }`. A lane with no entry is unrestricted;
		 * an empty array seals it. transitionsFrom is the reverse map, keyed by
		 * the lane being entered. requiredFields blocks entry until those fields
		 * are set. confirmOnEnter marks the entry allowed and provisional.
		 * access is the board capability flags. columnAccess is per lane.
		 */
		readOnly: false,
		wipLimits: null,
		/* A cap per swimlane row, or one number for every row. null sets no cap. */
		swimlaneWipLimits: null,
		transitions: null,
		transitionsFrom: null,
		requiredFields: null,
		confirmOnEnter: null,
		access: null,
		columnAccess: null,
		/* Commands kept for undo. Each pins the items it names, so this is the
		   knob that bounds what the stack holds onto. */
		historyLimit: 50,
		/*
		 * Whether undo and redo can step. The history stacks are not state, so
		 * syncHistoryFlags mirrors them here and the toolbar's undo and redo
		 * follow every commit, step, clear and limit. The board writes them.
		 */
		undoable: false,
		redoable: false,
		/*
		 * Click selection. 'multiple' is the dispatch default (shift-range and
		 * ctrl/cmd toggle). 'single' replaces. 'none' ignores clicks.
		 */
		selectionMode: 'multiple',
		/*
		 * What is selected, for the toolbar's hold-to-delete buttons: cards, the lanes they sit in, and
		 * selected lanes. The board writes them; a page does not.
		 */
		selectedCardCount: 0,
		selectedCardLanes: 0,
		selectedColumnCount: 0,
		/*
		 * Drag columns by the header and keyboard-reorder them. Off until a
		 * caller asks — existing boards must not grow a second drag surface.
		 */
		columnReorderable: false,
		/*
		 * Lane and card spacing. comfortable is today's rest (the I3
		 * defaults). compact remaps those same properties to tighter
		 * house tokens. Reflected as data-density on the host.
		 */
		density: 'comfortable',
		/*
		 * Direction. true writes dir="rtl" on the host: the words run right to
		 * left and the lanes run from the right edge, while every row of
		 * controls keeps its left-to-right order, so no icon moves
		 * (core/board/direction.js). false inherits the page's direction.
		 */
		rtl: false,
		// The words' direction the lanes, rows and cards read: 'rtl' while rtl is on, else ''. syncRtl writes it; a page does not.
		textDir: '',
		/*
		 * Double-click a title or description to copy. Off by default so a
		 * press-drag never paints a selection or hits the clipboard. Read
		 * live in the handler — not cached at connect.
		 */
		copyOnDblclick: false,
		/*
		 * The control bar above the lanes. heading is its title, description
		 * the line under it, icon a ui-icon name before it. variant 'enclosed'
		 * draws that bar as a floating surface. 'open' leaves the title on the
		 * page. The lanes sit under the bar and are not framed. With none of
		 * these, no people and no lock, the bar shows no title.
		 */
		heading: '',
		description: '',
		icon: '',
		variant: 'enclosed',
		/*
		 * lockable offers Lock board in the bar's ⋯ menu. locked makes the whole
		 * board read-only, as readOnly does, and the lock writes it. readOnly stays
		 * the page's permission: while it is set no lock is offered, so a viewer
		 * cannot unlock what the page withholds.
		 */
		lockable: false,
		locked: false,
		// The rows of the bar's ⋯ menu. syncBarActions writes them; a page does not.
		barActions: [],
		/*
		 * When the board was made, an ISO time, and who made it. Host data: the
		 * board stamps the lanes and cards it adds, never itself, and
		 * serializeState keeps both. While createdAt names a time the bar ends
		 * with a calendar tool whose popover shows them.
		 */
		createdAt: '',
		createdBy: '',
		// True from the first calendar press, so a board nobody asks mounts no popover.
		createdMounted: false,
		/*
		 * The calendar tool the popover opens beside, held by reference, so the
		 * popover is anchored from its first paint and never draws a trigger of
		 * its own. The board writes it; a page does not.
		 */
		createdAnchor: null,
		// What the created popover shows: { iso, stamp, by }. The board writes it as the popover opens; a page does not.
		createdShown: {
			iso: '',
			stamp: '',
			by: '',
		},
		// The people on the board, painted as the avatar group in the bar.
		assignee: [],
		/*
		 * People the edit dialog's Assignees search offers, `{ id?, name, src?,
		 * description? }`. With none and no peopleSearch, a typed name is added.
		 */
		assigneeOptions: [],
		/*
		 * The app's own people lookup for Assignees: a function (query, { signal })
		 * that returns, or resolves to, people shaped like assigneeOptions. Set, it
		 * is the search instead of assigneeOptions.
		 */
		peopleSearch: null,
		/*
		 * Where an edit opens: 'modal', a wide dialog over the board, or
		 * 'sidebar', a sheet from the inline end that leaves the board in view.
		 */
		editorSurface: 'modal',
		/*
		 * The card menu. A right-click on a card, the ContextMenu key or
		 * Shift+F10 opens Edit, Move to, Duplicate, Archive, Lock and Delete.
		 * task-board:card-context-menu fires first and is cancelable: a host
		 * that cancels it draws its own. Off, the event still fires and the
		 * board draws nothing, so a host draws its own from it.
		 */
		cardMenu: true,
		/*
		 * The lane menu, on the same terms: a right-click on a lane's head or its
		 * room, or the menu keys on its head, opens Edit, Add card, Move left and
		 * right, Pin, Lock, Fold and Delete. task-board:column-context-menu
		 * fires first and is cancelable.
		 */
		columnMenu: true,
		// The open menu's rows. The board writes them as the menu opens; a page does not.
		menuItems: [],
		// True from the first menu request, so a board nobody right-clicks mounts no menu.
		menuMounted: false,
		/*
		 * Archive. Off, a card is archived only from code. On, the card menu
		 * gains Archive, and the summary row lists the archived cards.
		 */
		archivable: false,
		/*
		 * A card's and a lane's delete button, and the card menu's Delete, ask
		 * first in a modal whose Delete fires on a held press. While archivable,
		 * the modal also offers Archive, which archives instead. False removes at
		 * once. A remove from code never asks; every delete is one undoable step.
		 */
		confirmDelete: true,
		/*
		 * The Delete and Backspace keys on a card ask the same question first.
		 * Off, the keys remove at once and undo brings the card back. A host whose
		 * deletes undo cannot reach (a store that deletes for good) turns it on.
		 */
		confirmKeyDelete: false,
		/*
		 * A control after the last column. Off, columns are added only from
		 * code. On, Add column opens the column editor, and Create adds it.
		 * createInEditor false adds the column at once and opens its title.
		 * Hidden while the board is read-only.
		 */
		columnAddable: false,
		/*
		 * Add column and a lane's plus open the editor on a draft. Create adds
		 * it; Cancel, Escape and close add nothing. False keeps the immediate add.
		 * addColumn and addCard from code stay immediate either way.
		 */
		createInEditor: true,
		/* True while the open editor is creating, so its primary button reads Create. */
		creating: false,
		/*
		 * The card search, a field in the column tools drawer that searches every
		 * lane. The query is handed to every column, and each column keeps a
		 * card only when the query, its own search and its tag filter all match.
		 * false leaves it out.
		 */
		searchable: true,
		query: '',
		/*
		 * What the toolbar search covers: cards, columns, or both. Empty, or
		 * both, is everything: cards are searched, and a lane whose name
		 * matches shows all its cards. columns searches lane names alone.
		 */
		searchScope: [],
		/*
		 * The toolbar under the title. columnQuery hides lanes whose label
		 * misses it. columnFilter is the lane ids to show; empty shows every
		 * lane the access rules keep. Neither removes a card.
		 */
		columnQuery: '',
		columnFilter: [],
		/*
		 * Each icon tool in the toolbar can be left out: the lane filter, undo,
		 * redo, fold and unfold every lane, print, the two exports, and clear
		 * filters. Add column is columnAddable's. A group left with no tool is
		 * not drawn, and neither is a toolbar left with nothing in it. A lane's
		 * own tools are its column's showAdd, showSort, showFilter, showSearch,
		 * showEdit, showPin, showLock, showCollapse, showCardsToggle and
		 * showDelete; showTitle and showFrame leave out its title bar and frame.
		 */
		showColumnFilter: true,
		showUndo: true,
		showRedo: true,
		showFoldLanes: true,
		showUnfoldLanes: true,
		showPrint: true,
		showExportJson: true,
		showExportCsv: true,
		/*
		 * The full screen tool, in the title bar before the board's actions, or
		 * at the toolbar's end on a board with no bar. A browser that cannot put
		 * the board on the whole screen (an iPhone, a frame that does not allow
		 * it) gets none.
		 */
		showFullscreen: true,
		/*
		 * True while the board is on the whole screen. The board writes it from
		 * fullscreenchange, so a request the browser refuses changes nothing. A
		 * page reads it and does not bind it.
		 */
		onScreen: false,
		/*
		 * The column tools: Add column, the search, fold and unfold every lane,
		 * the lane filter and clear filters, in a drawer under the toolbar. It
		 * starts open. The toggle that leads the toolbar folds it away and opens
		 * it again, the board writes it back, and a change emits
		 * task-board:column-tools { expanded }.
		 */
		columnToolsExpanded: true,
		/*
		 * A mouse drag scrolls the lanes sideways, with the left or the middle
		 * button. A press a lane, a card or a band arms its own drag on stays
		 * that drag's, and a press on a control stays the control's, so on a
		 * board that can change, the left button pans from the room around the
		 * lanes and the middle button from anywhere.
		 */
		grabPan: true,
		/*
		 * The lanes scroll while the pointer rests near their start or end edge,
		 * faster the nearer it is: true reads a band 40px deep, a number is the
		 * band in pixels. A drag never sets it off; a carried card pans the
		 * board on its own.
		 */
		edgePan: true,
		/*
		 * Notes and progress reports (core/board/notes.js). notes is the board's
		 * own; a column, a swimlane and a card keep theirs in their own entry.
		 * showNotes false leaves notes out of the whole board: the toolbar's
		 * notes tool and every lane's, row's and card's. A notes tool opens one
		 * sheet that reads and writes that scope's notes, and noteAuthor names
		 * who writes a new one.
		 */
		notes: [],
		showNotes: true,
		noteAuthor: '',
		/*
		 * Where the badges of lanes and cards sit: on their own line 'above' the
		 * title, or 'below' it. A column's own badgePlacement wins for its lane
		 * and the cards in it.
		 */
		badgePlacement: 'above',
		/*
		 * Where notes open: 'sidebar', a sheet from the inline end that leaves
		 * the board in view, 'modal', a dialog over the board, or 'event', the
		 * host's own: every notes tool emits task-board:notes and the board builds
		 * no notes shell at all. Read when the notes open, so a change shows on
		 * the next open.
		 */
		notesSurface: 'sidebar',
		/*
		 * The feed's headings and look, handed to ui-task-notes: groupBy day (the
		 * default: Today, Yesterday, then the date, each with its count) or none,
		 * and the ui-timeline looks (align, marker, line, timePosition, density).
		 */
		notesGroupBy: 'day',
		notesTimeline: {},
		/*
		 * WebComponent classes that draw every entry's title, text and writer in
		 * the feed, for content richer than text: ui-task-notes titleComponent,
		 * textComponent and authorComponent. An entry's own win.
		 */
		notesTitleComponent: null,
		notesTextComponent: null,
		notesAuthorComponent: null,
		/*
		 * The notes shells are built on the first notes request, as the editor is.
		 * A board whose notes are never opened never pays for them, the feed and
		 * the composer.
		 */
		notesMounted: false,
		// The shell that holds the feed now: sidebar or modal. openNotes moves it to notesSurface.
		notesShell: 'sidebar',
		// The scope the notes sheet shows: board, column, row or card, and its id. openNotes writes them.
		notesScope: '',
		notesId: '',
		// The sheet's feed, heading and composer gate, read from the scope's live data. The board writes them; a page does not.
		notesItems: [],
		notesHeading: '',
		notesReadOnly: false,
		/*
		 * WebComponent class painted instead of ui-task-card. A column's own
		 * cardComponent wins. Anything that is not an element constructor
		 * leaves the built-in card in place.
		 */
		cardComponent: null,
		/*
		 * The app's own icon tools, ui-toolbar items { id, icon, tooltip, tone?,
		 * hoverTone?, pressed?, disabled?, hidden? }. toolbarActions close the
		 * toolbar, after the board's own tools. columnActions sit in every lane's
		 * strip before pin and lock, and cardActions in every card's before edit
		 * and lock; a column's own toolActions and cardToolActions win. A viewer's
		 * board keeps them. A press emits task-board:toolbar-action { action },
		 * task-board:column-action { action, id, swimlaneId, column } or
		 * task-board:card-action { action, id, item, lane }, with the item's id
		 * as action.
		 */
		toolbarActions: [],
		columnActions: [],
		cardActions: [],
		/*
		 * The app's icon tools in the editor's action row, before the board's own:
		 * cardEditorActions on a card's form, columnEditorActions on a lane's, new
		 * or not. A press emits task-board:editor-action { action, id, kind, draft },
		 * draft being the form's unsaved values.
		 */
		cardEditorActions: [],
		columnEditorActions: [],
		/*
		 * The rows the card form and the lane form show, new or not, as
		 * ui-task-edit field names. Null or an empty list keeps the board's own
		 * rows, and a bare-number wipLimits still leaves the lane form's WIP row out.
		 */
		cardEditorFields: null,
		columnEditorFields: null,
		/*
		 * The app's own WebComponent class, mounted under every lane's title with
		 * { id, swimlaneId } as its state, and in every card under its progress
		 * with { id }. A column's own extraComponent and cardExtraComponent win.
		 */
		columnExtraComponent: null,
		cardExtraComponent: null,
		/*
		 * A row's toolbar. Off, a swimlane row paints no search, add, sort, tag
		 * filter, edit, lock or delete. On, every one of those is on for a row
		 * that does not set its own. A row descriptor's boolean wins. rowActions
		 * are the app's tools on every row, unless the row's own toolActions is
		 * an array. rowExtraComponent is the app's content under the row's head.
		 */
		rowTools: false,
		rowActions: [],
		rowExtraComponent: null,
		// Written by the board from toolbarActions. A page does not bind it.
		toolbarItems: [],
		// Written by the board while its toolbar slot holds content. A page does not bind it.
		toolbarFilled: false,
		/*
		 * Progress. Off leaves the board as it was. On, every card shows its
		 * progress row with a complete check, every column header its done/total,
		 * and the board its percent, all derived from the cards on every change
		 * (core/board/progress.js). A card in a lane whose statusType is done
		 * counts done.
		 */
		trackProgress: false,
		/*
		 * The board's field map, `{ kind, key?, label? }` like a card's. A card's
		 * own fields wins; null leaves every card its own face.
		 */
		fields: null,
		// A Fields menu above the lanes that edits the board's map.
		fieldsMenu: false,
		/*
		 * Written by the board while it tracks progress. A page does not bind
		 * them: progress is the board's percent, progressDone and progressTotal
		 * its card counts, completed whether every card is done.
		 */
		progress: 0,
		progressDone: 0,
		progressTotal: 0,
		completed: false,
		/*
		 * A host's words, one flat map by key: BOARD_WORDS for the board, and the
		 * COLUMN_WORDS, CARD_WORDS and EDIT_WORDS keys, which the board hands to
		 * every lane, card and the editor. A key it leaves out keeps its default.
		 */
		strings: {},
		/*
		 * The copy of strings the board hands its lanes and its editor. Each lane
		 * sync writes it; a page does not.
		 */
		childStrings: {},
		/*
		 * The words the board paints: BOARD_WORDS with the host's strings. Read
		 * only, and the defaults themselves while nothing overrides them.
		 */
		get words() {
			return mergeWords(BOARD_WORDS, this.state.strings);
		},
	};
	/* The progress bar's aria, kept while its label holds so the binding sees no new value. */
	progressAria = null;
	/* The Fields menu's rows and the card words they were named from. */
	fieldMenuRows = null;
	fieldMenuWords = null;
	onInit() {
		/*
		 * Cached forwarder, not a per-call arrow: the gate invokes this as a bare
		 * function, so a method reference would arrive without `this`. Same shape
		 * as ui-schedule-board's loadLanesForwarder.
		 */
		this.moveProbe = (move) => {
			return this.probeMove(move);
		};
		/*
		 * Default depth here, configured depth on connect: `onInit` runs inside the
		 * WebComponent constructor, where `this.state` does not exist yet. Reading
		 * state here throws on construction — which is why every other onInit body
		 * in this file only assigns forwarders and plain objects.
		 */
		this.history = new BoardHistory();
		this.selection = new BoardSelection();
		// Selected lanes by id, and the painted selected cards each lane holds.
		this.columnSelection = new Set();
		this.laneSelectedCounts = new Map();
		this.focusId = '';
		// The card a source reveals, waiting for the lanes it opened to sync.
		this.revealId = '';
		// 'column' reveals a new column. Empty reveals a card.
		this.revealKind = '';
		this.focusColumnId = '';
		this.cardGrab = new KeyboardGrab({
			owner: this,
			begin: 'beginCardGrab',
			paint: 'paintCardGrab',
			place: 'placeCardGrab',
			announce: 'announce',
			cancelText: 'moveCancelledText',
		});
		this.columnGrab = new KeyboardGrab({
			owner: this,
			begin: 'beginColumnGrab',
			paint: 'paintColumnGrab',
			place: 'placeColumnGrab',
			announce: 'announce',
			cancelText: 'moveCancelledText',
		});
		this.groupGrab = new KeyboardGrab({
			owner: this,
			begin: 'beginGroupGrab',
			paint: 'paintGroupGrab',
			place: 'placeGroupGrab',
			announce: 'announce',
			cancelText: 'moveCancelledText',
		});
		this.pendingBag = null;
		this.columnSlotEdges = null;
		this.columnDragAxis = null;
		this.decorateLane = (lane, column) => {
			this.stampLaneFlags(lane, column);
		};
		// groupIntoLanes calls accept as a bare function, so it cannot be a method.
		this.laneAccept = (entry) => {
			return this.cardArchived(entry) !== true;
		};
		this.cardSerial = 0;
		this.columnSerial = 0;
		this.editKind = '';
		this.editId = '';
		this.editLaneId = '';
		this.editSwimlaneId = '';
		this.editAt = '';
		/*
		 * What a Create added, `{ id, kind }`, revealed once the editor has closed:
		 * the dialog hands focus back to its opener as it closes, so a reveal any
		 * earlier would lose the focus to it.
		 */
		this.createdReveal = null;
		// The board lands every drop from the boxes it showed (settleLanding), so neither drag glides its row.
		this.columnDrag = new DragReorder({
			owner: this,
			host: this,
			resolveIndex: 'resolveColumnIndex',
			onMove: 'moveColumnLive',
			onFrame: 'handleColumnDragFrame',
			onEnd: 'handleColumnDragEnd',
			locked: 'columnDragIsLocked',
			edgeScroll: true,
			land: false,
		});
		// A group's band carries its lanes along as riders.
		this.groupDrag = new DragReorder({
			owner: this,
			host: this,
			resolveIndex: 'resolveGroupSlot',
			onMove: 'moveColumnLive',
			onFrame: 'handleGroupDragFrame',
			onEnd: 'handleGroupDragEnd',
			locked: 'columnDragIsLocked',
			edgeScroll: true,
			land: false,
		});
		/*
		 * A lifted group and the lanes it paints as rails. Board-local: the
		 * columns never hear of it, so a page that saves on a fold saves nothing.
		 */
		this.liftedGroup = '';
		this.liftedIds = new Set();
		// The boxes a keyboard group drop painted, held until its lanes open (settleGroupLift).
		this.groupDropBoxes = null;
		// A lane move waits for its landing to focus the lane's head (refocusColumn).
		this.landingFocus = false;
		// queueMicrotask has no context channel, so the drop's lift forwards to its method.
		this.groupLiftTick = () => {
			this.settleGroupLift();
		};
		// The gaps a carried group lands in, read once its lift has settled.
		this.groupSlots = null;
		this.groupSlotsReady = false;
		// The press a band row saw, and the one its grip saw, for the board's press gate.
		this.groupPress = null;
		this.gripPress = null;
		this.focusGroupId = '';
		// The group a dragged lane is leaving, its lane's label, and the span and gaps that decide it.
		this.leavingGroup = '';
		this.leavingLabel = '';
		this.columnRunSpan = null;
		this.columnLeaveGaps = null;
		this.insertMark = InsertMark.create();
		this.previewLane = null;
		this.previewIndex = -1;
		this.columnScroller = null;
		this.textSelectNode = null;
		this.boardPan = null;
		// The card list a card drag edge-scrolls, and its session (feedLaneScroll).
		this.laneScroll = null;
		this.laneScrollElement = null;
		this.onBoardPan = () => {
			this.reframeActiveDrag();
		};
		// requestAnimationFrame has no thisArg: one forwarder for the pass that follows a lane sync.
		this.paintFrame = 0;
		this.paintRetry = 0;
		this.paintTick = () => {
			this.paintFrame = 0;
			this.onLanesPainted();
		};
		// requestAnimationFrame has no thisArg: one forwarder for the focus retry.
		this.focusRetryTick = () => {
			this.onFocusPending();
		};
		this.focusRetry = 0;
		// And one for a grab's aim that a lane has not drawn yet.
		this.aimRetryTick = () => {
			this.previewCardAim();
		};
		this.aimRetry = 0;
		// The route that started this turn's selection change; its announce names it.
		this.selectionReason = '';
		// queueMicrotask has no context channel: one forwarder announces a turn's selection change.
		this.selectionTick = () => {
			this.announceSelectionChange();
		};
		/* Derived rows have no descriptor to store collapsed on. */
		this.closedSwimlanes = new Set();
		// The row's search and its tag picks, kept while a grid rebuilds its rows.
		this.rowQueries = new Map();
		this.rowTagPicks = new Map();
		// One lane's card search and its tag picks, keyed by laneSlot, across a rebuild.
		this.laneQueries = new Map();
		this.laneTagPicks = new Map();
		/*
		 * Per-cell collapse in a swimlane grid: `swimlane\u0000lane` to a
		 * boolean that overrides the column's own collapsed for that one cell,
		 * so a row's collapse button folds its own cell and no other row's.
		 */
		this.cellCollapse = new Map();
		// Swimlane of the column header that holds keyboard focus.
		this.focusColumnSwimlane = '';
		// The lane and the row the open lane menu acts on. requestColumnMenu writes them.
		this.columnMenuId = '';
		this.columnMenuRow = null;
		/* Card titles by id. Kept while every id and title holds. */
		this.itemLabelMap = null;
		/*
		 * Last completion seen, `{ completed, lanes: Map }`, so the complete
		 * events fire on a change only. Null until the first tracked sync, which
		 * fires nothing.
		 */
		this.progressMemo = null;
	}
	/*
	 * What undo has to put back. A column board moves work between lanes and
	 * reorders within one, so the lane field plus the array order is the whole
	 * story — ui-schedule-board tracks its clock fields on top of the same list.
	 */
	trackedFields() {
		const fields = [
			this.laneField(),
			'label',
			'description',
			'priority',
			'tags',
			'assignee',
			'badge',
			'progress',
			'completed',
			'fields',
			'checklist',
			'sources',
			'dueDate',
			'start',
			'storyPoints',
			'locked',
			'notes',
		];
		const archivedField = this.archivedField();
		if (fields.includes(archivedField) !== true) {
			fields.push(archivedField);
		}
		const swimlane = this.swimlaneField();
		if (swimlane !== '' && swimlane !== this.laneField()) {
			fields.push(swimlane);
		}
		return fields;
	}
	/*
	 * Column fields undo puts back. pinned is here because the head's pin
	 * toggle writes it; without it, a pin lands with nothing to undo.
	 */
	trackedColumnFields() {
		return [
			'label',
			'description',
			'priority',
			'tags',
			'assignee',
			'sources',
			'wipLimit',
			'statusType',
			'addPlacement',
			'collapsed',
			'locked',
			'pinned',
			'archived',
			'notes',
		];
	}
	// Swimlane fields undo puts back. The row form and the row lock write these.
	trackedSwimlaneFields() {
		return [
			'label',
			'description',
			'priority',
			'tags',
			'assignee',
			'locked',
			'collapsed',
			'notes',
		];
	}
	historyList(bag) {
		if (bag === 'columns') {
			return this.state.columns;
		}
		if (bag === 'swimlanes') {
			return this.state.swimlanes;
		}
		return this.state.items;
	}
	historyFields(bag) {
		if (bag === 'columns') {
			return this.trackedColumnFields();
		}
		if (bag === 'swimlanes') {
			return this.trackedSwimlaneFields();
		}
		return this.trackedFields();
	}
	/*
	 * The imperative half of the veto, as a CANCELABLE event — the house pattern
	 * for "a parent can hijack" (ui-tracker's tracker:select). It rides in as the
	 * gate's `canMove` predicate so there is still only one gate, and the
	 * component's public surface stays an event rather than a state callback.
	 */
	probeMove(move) {
		const kind = move?.kind;
		let eventName = 'task-board:move';
		if (kind === 'card-create') {
			eventName = 'task-board:card-create';
		} else if (kind === 'card-update') {
			eventName = 'task-board:card-update';
		} else if (kind === 'card-delete') {
			eventName = 'task-board:card-delete';
		} else if (kind === 'column-create') {
			eventName = 'task-board:column-create';
		} else if (kind === 'column-update') {
			eventName = 'task-board:column-update';
		} else if (kind === 'column-delete') {
			eventName = 'task-board:column-delete';
		} else if (kind === 'swimlane-update') {
			eventName = 'task-board:swimlane-update';
		} else if (kind === 'swimlane-delete') {
			eventName = 'task-board:swimlane-delete';
		}
		return this.emit(eventName, move, {
			cancelable: true,
		}) !== false;
	}
	moveRules() {
		const rules = this.declaredRules();
		rules.canMove = this.moveProbe;
		return rules;
	}
	/**
	 * Rule maps the gate reads. The preview uses this without `canMove`, so a
	 * pointer move does not fire a cancelable event on every frame.
	 * @returns {object} Rules.
	 */
	declaredRules() {
		return {
			readOnly: this.boardReadOnly(),
			wipLimits: this.mergedWipLimits(),
			transitions: this.state.transitions,
			transitionsFrom: this.mergeColumnRule(this.state.transitionsFrom, 'allowedFrom'),
			requiredFields: this.mergeColumnRule(this.state.requiredFields, 'requiredFields'),
			confirmOnEnter: this.mergeColumnRule(this.state.confirmOnEnter, 'confirmOnEnter'),
			access: this.state.access,
			columnAccess: this.mergeColumnRule(this.state.columnAccess, 'columnAccess'),
		};
	}
	/**
	 * Board map plus a per-column override. Column access flags merge into the
	 * lane's object; other fields replace the lane's entry.
	 * @param {object|null} declared - Board-level map.
	 * @param {string} field - Column field `columnRuleValue` understands.
	 * @returns {object} Merged map.
	 */
	mergeColumnRule(declared, field) {
		const merged = isPlainObject(declared) ? {
			...declared,
		} : {};
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			const value = columnRuleValue(column, field);
			if (value === undefined) {
				continue;
			}
			const id = laneIdOf(column, index);
			if (field === 'columnAccess') {
				const prior = isPlainObject(merged[id]) ? merged[id] : {};
				merged[id] = {
					...prior,
					...value,
				};
				continue;
			}
			merged[id] = value;
		}
		return merged;
	}
	mergedWipLimits() {
		const declared = this.state.wipLimits;
		if (typeof declared === 'number') {
			return declared;
		}
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const merged = declared && typeof declared === 'object' ? {
			...declared,
		} : {};
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			if (typeof column?.wipLimit === 'number') {
				merged[laneIdOf(column, index)] = column.wipLimit;
			}
		}
		return merged;
	}
	/**
	 * Ask the gate, and on a refusal snap the lanes back.
	 *
	 * The column has ALREADY moved the card in its own copy by the time the
	 * board hears about it, so a refusal that only returns leaves the screen
	 * showing a move that never happened. Rebuilding the lanes from the untouched
	 * master is what puts the card back where it belongs.
	 * @param {object} move - `{ id, item, from, to }`.
	 * @param {string} [bag] - Which array this command rewrites.
	 * @returns {boolean} Whether the move may proceed.
	 */
	allowMove(move, bag = 'items') {
		let verdict = evaluateMove(move, this.moveRules(), this.state.lanes);
		// A column reorder carries no card, so no group counts it.
		if (bag !== 'columns') {
			verdict = this.groupCapVerdict(verdict, move);
		}
		if (verdict.allowed) {
			/* Captured only on the ALLOWED path — a refusal mutates nothing, so
			   there would be nothing to diff it against. */
			const list = this.historyList(bag);
			const fields = this.historyFields(bag);
			this.pendingBag = bag;
			this.confirmArmed = verdict.confirm === true;
			this.history.begin(list, fields);
			return true;
		}
		this.confirmArmed = false;
		if (bag !== 'columns') {
			this.syncLanes();
		}
		const refusal = {
			...move,
			rule: verdict.rule,
			reason: this.refusalText(verdict),
		};
		if (isArray(verdict.failedFields)) {
			refusal.failedFields = verdict.failedFields;
		}
		this.emit('task-board:refused', refusal);
		this.announce(refusal.reason);
		return false;
	}
	/**
	 * The sentence a refusal is spoken in: its word filled in the board's words,
	 * or a caller's own reason when it names no word.
	 * @param {object} verdict - A gate verdict.
	 * @returns {string} The sentence.
	 */
	refusalText(verdict) {
		const template = this.state.words[verdict?.word];
		if (!isString(template)) {
			return verdict?.reason ?? '';
		}
		return fillText(template, ...(verdict.params ?? []));
	}
	/**
	 * What a keyboard grab says when it lets go without moving anything.
	 * @returns {string} The sentence.
	 */
	moveCancelledText() {
		return this.state.words.moveCancelled;
	}
	/**
	 * The cards a drag of `id` carries (`BoardSelection.carried`): a selected
	 * card carries every painted selected card, in master order. Hidden chosen
	 * ids stay where they are. A card that is not selected carries only itself,
	 * and the selection is left alone.
	 * @param {string} id - Card under the pointer.
	 * @returns {Array<object>} Master items, master order.
	 */
	dragBlock(id) {
		return this.selection.carried(this.findItem(id), this.state.items, this.dataKey(), this.paintedKeys());
	}
	/**
	 * One gate descriptor per card in a block. Same lane is a reorder; a
	 * different lane is a transfer. The gate still sees each card.
	 * @param {Array<object>} block - Cards that move.
	 * @param {string} destLaneId - Destination lane.
	 * @returns {Array<object>} Moves for `evaluateBatch`.
	 */
	blockMoves(block, destLaneId) {
		const moves = [];
		const list = isArray(block) ? block : [];
		const laneField = this.laneField();
		const key = this.dataKey();
		const to = String(destLaneId);
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			const entry = list[index];
			const from = String(entry?.[laneField] ?? '');
			moves.push({
				id: itemKey(entry, key),
				item: entry,
				from,
				to,
				kind: from === to ? 'reorder' : 'transfer',
			});
		}
		return moves;
	}
	/**
	 * Ask the gate for every card, then capture history once.
	 *
	 * N separate `allowMove` calls would each open a command, and a WIP miss
	 * on the second card would leave the first card already moved. One batch
	 * is all-or-nothing: the first refusal snaps the lanes back and records
	 * nothing.
	 * @param {Array<object>} moves - From `blockMoves`.
	 * @returns {boolean} Whether every card may move.
	 */
	allowBatch(moves) {
		const verdict = evaluateBatch(moves, this.moveRules(), this.state.lanes);
		if (verdict.allowed === true) {
			this.pendingBag = 'items';
			this.confirmArmed = verdict.confirm === true;
			this.history.begin(this.state.items, this.trackedFields());
			return true;
		}
		this.confirmArmed = false;
		this.syncLanes();
		const failed = isArray(moves) && verdict.index >= 0 ? moves[verdict.index] : null;
		const ids = [];
		const moveCount = isArray(moves) ? moves.length : 0;
		for (let index = 0; index < moveCount; index += 1) {
			ids.push(moves[index]?.id ?? '');
		}
		const refusal = {
			...(failed || {}),
			rule: verdict.rule,
			reason: this.refusalText(verdict),
			ids,
		};
		if (isArray(verdict.failedFields)) {
			refusal.failedFields = verdict.failedFields;
		}
		this.emit('task-board:refused', refusal);
		this.announce(refusal.reason);
		return false;
	}
	/**
	 * Close a move: record it, then announce it. Both mutation sites end here
	 * rather than each emitting its own change — they were already emitting the
	 * identical payload, and a recorded-but-unannounced move (or the reverse) is
	 * the drift that splitting them invites.
	 * @param {object} move - The same descriptor the gate saw.
	 * @param {string} [bag] - Which array this command rewrote.
	 * @returns {void}
	 */
	commitMove(move, bag) {
		const usedBag = bag || this.pendingBag || 'items';
		this.pendingBag = null;
		let command = null;
		if (usedBag === 'group') {
			command = this.history.commitGroup({
				items: this.state.items,
				columns: this.state.columns,
				groups: this.state.columnGroups,
				swimlanes: this.state.swimlanes,
			}, move.kind);
		} else {
			command = this.history.commit(this.historyList(usedBag), move.kind, usedBag);
		}
		// The history stack keeps the list diff. Undo needs the indexes the commit event sent.
		if (command && move.kind === 'column-reorder') {
			command.reorder = {
				id: move.id,
				fromIndex: move.fromIndex,
				toIndex: move.toIndex,
				group: move.group,
				ids: move.ids,
				leave: move.leave,
			};
		}
		// A lane that leaves its group where it stands changes no order.
		if ((usedBag === 'columns' || usedBag === 'group') && move.kind === 'column-reorder' && move.fromIndex !== move.toIndex) {
			this.emit('task-board:column-reorder', columnReorderDetail(this.state.columns, move, false));
		}
		// A column that leaves its group with its move carries no card. A lane delete is a change even when the lane was empty.
		if (move.kind === 'column-delete' || (usedBag !== 'columns' && move.kind !== 'column-reorder')) {
			const change = {
				items: this.state.items,
				id: move.id,
				lane: move.to,
				kind: move.kind,
			};
			if (isArray(move.ids)) {
				change.ids = move.ids;
			}
			this.emit('task-board:change', change);
		}
		/*
		 * A landed move changes what undo can reach, so the history event fires
		 * here too — not only after undo/redo. Without it a consumer wiring undo
		 * buttons has to reach into `board.history` to know when to enable them,
		 * which makes an internal the public API.
		 */
		if (command) {
			stampAudit(command, move);
			this.emitHistory('commit', command.label);
			this.noteConfirm(move);
		} else {
			this.confirmArmed = false;
		}
		const kind = move.kind || '';
		const words = this.state.words;
		if (kind === 'swimlane-update' || kind === 'swimlane-delete') {
			const rowLabel = move.item?.label || move.id || words.unassignedSwimlane;
			if (kind === 'swimlane-update') {
				this.announce(fillText(words.rowUpdated, rowLabel));
				return;
			}
			this.announce(fillText(words.rowRemoved, rowLabel));
			return;
		}
		if (usedBag === 'columns' || usedBag === 'group') {
			const columnLabel = move.item?.label || move.id || words.columnFallback;
			if (kind === 'column-update') {
				this.announce(fillText(words.columnUpdated, columnLabel));
				return;
			}
			if (kind === 'column-create') {
				this.announce(fillText(words.columnAdded, columnLabel));
				return;
			}
			if (kind === 'column-delete') {
				if (move.count > 1) {
					this.announce(fillText(words.columnsRemoved, move.count));
					return;
				}
				this.announce(fillText(words.columnRemoved, columnLabel));
				return;
			}
			if (move.group) {
				this.announce(fillText(words.groupMoved, move.groupLabel));
				return;
			}
			if (move.leave) {
				this.announce(fillText(words.columnUngrouped, columnLabel, move.groupLabel));
				return;
			}
			this.announce(fillText(words.columnMoved, columnLabel));
			return;
		}
		const entry = this.findItem(move.id);
		const label = entry?.label || move.item?.label || move.id || words.cardFallback;
		if (move.count > 1 && kind === 'card-delete') {
			this.announce(fillText(words.cardsRemoved, move.count));
			return;
		}
		if (move.count > 1) {
			this.announce(fillText(words.cardsMoved, move.count, move.to || words.theBoard));
			return;
		}
		if (kind === 'card-update') {
			this.announce(fillText(words.cardUpdated, label));
			return;
		}
		if (kind === 'card-create') {
			this.announce(fillText(words.cardAdded, label));
			return;
		}
		if (kind === 'card-delete') {
			this.announce(fillText(words.cardRemoved, label));
			return;
		}
		this.announce(fillText(words.cardMoved, label, move.to || words.theBoard));
	}
	/**
	 * A confirm-on-enter move has already landed. Remember it so cancel undoes
	 * this command, not a later one. A later commit accepts the provisional move.
	 * @param {object} move - The descriptor commitMove just recorded.
	 * @returns {void}
	 */
	noteConfirm(move) {
		if (this.confirmArmed === true) {
			this.confirmArmed = false;
			this.pendingConfirm = {
				id: move?.id || '',
				to: move?.to || '',
			};
			this.emit('task-board:confirm', {
				id: move?.id || '',
				from: move?.from || '',
				to: move?.to || '',
				ids: move?.ids,
				rule: 'confirmation-required',
				reason: fillText(this.state.words.confirmEnter, move?.to || this.state.words.theColumn),
			});
			return;
		}
		this.confirmArmed = false;
		this.pendingConfirm = null;
	}
	/**
	 * Keep the provisional move. History and the painted lanes already agree.
	 * @returns {boolean} Whether a provisional move was waiting.
	 */
	confirmPendingMove() {
		if (!this.pendingConfirm) {
			return false;
		}
		this.pendingConfirm = null;
		return true;
	}
	/**
	 * Reverse the provisional move through the same undo stack. One step puts
	 * the cards back and repaints the lanes.
	 * @returns {boolean} Whether a command was undone.
	 */
	cancelPendingMove() {
		if (!this.pendingConfirm) {
			return false;
		}
		this.pendingConfirm = null;
		return this.undo();
	}
	syncHistoryFlags() {
		this.assignState({
			undoable: this.history.canUndo === true,
			redoable: this.history.canRedo === true,
		});
	}
	emitHistory(direction, label) {
		this.syncHistoryFlags();
		this.emit('task-board:history', {
			direction,
			label,
			canUndo: this.history.canUndo,
			canRedo: this.history.canRedo,
		});
	}
	/**
	 * Step the history and republish. Read-only blocks BOTH directions: a board
	 * nobody may move is not a board whose past anyone may rewrite.
	 * @param {string} direction - 'undo' or 'redo'.
	 * @returns {boolean} Whether a command was applied.
	 */
	stepHistory(direction) {
		if (this.boardReadOnly()) {
			return false;
		}
		const peek = direction === 'redo' ? this.history.peekRedo() : this.history.peekUndo();
		if (!peek) {
			return false;
		}
		const grouped = peek.bag === 'group';
		let usedBag = 'items';
		if (peek.bag === 'columns') {
			usedBag = 'columns';
		} else if (peek.bag === 'swimlanes') {
			usedBag = 'swimlanes';
		}
		let target = this.state.items;
		if (grouped) {
			target = {
				items: this.state.items,
				columns: this.state.columns,
				groups: this.state.columnGroups,
				swimlanes: this.state.swimlanes,
			};
		} else if (peek.bag === 'columns') {
			target = this.state.columns;
		} else if (peek.bag === 'swimlanes') {
			target = this.state.swimlanes;
		}
		let command = null;
		if (direction === 'redo') {
			command = this.history.redo(target);
		} else {
			command = this.history.undo(target);
		}
		if (!command) {
			return false;
		}
		this.pendingConfirm = null;
		this.confirmArmed = false;
		if (grouped) {
			// History writes the raw lists, so every list a group command may hold is told.
			this.stateBus?.notify('items');
			this.stateBus?.notify('columns');
			this.stateBus?.notify('columnGroups');
			this.stateBus?.notify('swimlanes');
		} else {
			this.stateBus?.notify(usedBag);
		}
		this.noteSelectionChange(direction === 'redo' ? 'redo' : 'undo');
		this.syncLanes();
		this.retouchHistory(command);
		const reorder = command.reorder;
		if (command.label === 'column-reorder' && isPlainObject(reorder)) {
			const undoing = direction === 'undo';
			if (reorder.fromIndex !== reorder.toIndex) {
				this.emit('task-board:column-reorder', columnReorderDetail(this.state.columns, reorder, undoing));
			}
			// A lane that left its group: undo puts it back in, redo takes it out again.
			if (reorder.leave) {
				this.askColumnGroup(reorder.id, undoing ? reorder.leave : '', undoing ? '' : reorder.leave, true);
			}
		} else if (grouped || usedBag !== 'columns') {
			// kind stays empty. A host that acts on kind must not repeat the action. task-board:history carries direction.
			this.emit('task-board:change', {
				items: this.state.items,
				id: '',
				lane: '',
				kind: '',
			});
		}
		this.emitHistory(direction, command.label);
		this.announce(direction === 'undo' ? this.state.words.moveUndone : this.state.words.moveRedone);
		return true;
	}
	undo() {
		return this.stepHistory('undo');
	}
	redo() {
		return this.stepHistory('redo');
	}
	/**
	 * Whether `undo()` would apply a command. Same stack `mod+z` steps.
	 * @returns {boolean} True when the undo stack is not empty.
	 */
	canUndo() {
		return this.history.canUndo === true;
	}
	/**
	 * Whether `redo()` would apply a command. Same stack `mod+shift+z` steps.
	 * @returns {boolean} True when the redo stack is not empty.
	 */
	canRedo() {
		return this.history.canRedo === true;
	}
	/**
	 * Drop both stacks and any open capture. Does not revert the board.
	 * @returns {void}
	 */
	clearHistory() {
		this.history.clear();
		this.syncHistoryFlags();
	}
	/**
	 * Plain copy of the data this board owns: columns, cards, swimlanes,
	 * order, which rows are collapsed, the selection, focus, and when the
	 * board was made and by whom. A class such as cardComponent is not data
	 * and is not included.
	 * @returns {object} Document safe to store.
	 */
	serializeState() {
		const selected = this.selection.ids();
		return serializeBoard({
			createdAt: this.state.createdAt,
			createdBy: this.state.createdBy,
			columns: this.state.columns,
			items: this.state.items,
			swimlanes: this.state.swimlanes,
			columnGroups: this.state.columnGroups,
			swimlaneWipLimits: this.state.swimlaneWipLimits,
			notes: this.state.notes,
			laneField: this.laneField(),
			swimlaneField: this.swimlaneField(),
			dataKey: this.dataKey(),
			selectedCardIds: selected,
			focusedCardId: this.focusId || '',
			timestamp: new Date().toISOString(),
			collapsedCells: this.collapsedCellEntries(),
		});
	}
	/**
	 * Put a document back. Keys that are absent stay as they are, so a host
	 * can restore only the selection or only the collapsed rows. `tasks` is
	 * accepted as the export name for the card list.
	 * @param {object} data - From serializeState or exportToJSON.
	 * @returns {boolean} Whether the document was an object.
	 */
	restoreState(data) {
		if (!isPlainObject(data)) {
			return false;
		}
		if (typeof data.laneField === 'string' && data.laneField !== '') {
			this.state.laneField = data.laneField;
		}
		if (typeof data.swimlaneField === 'string') {
			this.state.swimlaneField = data.swimlaneField;
		}
		if (typeof data.dataKey === 'string' && data.dataKey !== '') {
			this.state.dataKey = data.dataKey;
		}
		if (isString(data.createdAt) || Number.isFinite(data.createdAt)) {
			this.state.createdAt = data.createdAt;
		}
		if (isString(data.createdBy)) {
			this.state.createdBy = data.createdBy;
		}
		if (isArray(data.columns)) {
			replaceItems(this.state.columns, this.uniqueColumnIds(restoreList(this.state.columns, data.columns)));
		}
		const tasks = isArray(data.items) ? data.items : data.tasks;
		if (isArray(tasks)) {
			replaceItems(this.state.items, this.uniqueCardIds(restoreList(this.state.items, tasks)));
		}
		if (data.swimlanes === null || isArray(data.swimlanes)) {
			this.state.swimlanes = data.swimlanes == null ? null : restoreList(this.state.swimlanes, data.swimlanes);
		}
		if (data.columnGroups === null || isArray(data.columnGroups)) {
			this.state.columnGroups = data.columnGroups == null ? null : plainData(data.columnGroups);
		}
		if (data.swimlaneWipLimits === null || typeof data.swimlaneWipLimits === 'number' || isPlainObject(data.swimlaneWipLimits)) {
			this.state.swimlaneWipLimits = data.swimlaneWipLimits == null ? null : plainData(data.swimlaneWipLimits);
		}
		if (isArray(data.notes)) {
			this.state.notes = plainData(data.notes);
		}
		if (isArray(data.collapsedColumnIds)) {
			this.applyCollapsedColumns(data.collapsedColumnIds);
		}
		if (isArray(data.collapsedSwimlaneIds)) {
			this.applyCollapsedSwimlanes(data.collapsedSwimlaneIds);
		}
		if (isArray(data.collapsedCells)) {
			this.applyCollapsedCells(data.collapsedCells);
		}
		this.stateBus?.notify('columns');
		this.stateBus?.notify('items');
		this.stateBus?.notify('swimlanes');
		/*
		 * The lane sync places the tab stop, from descriptors it writes on
		 * this turn. The painted hosts still show the previous fold until
		 * the next render, so the saved card is named before that sync.
		 */
		if (data.focusedCardId != null) {
			this.focusId = String(data.focusedCardId);
		}
		this.noteSelectionChange('restore');
		this.syncLanes();
		if (isArray(data.selectedCardIds)) {
			this.setSelected(data.selectedCardIds);
		}
		return true;
	}
	/**
	 * Collapse exactly the named columns. Other columns expand.
	 * @param {Array<string>} ids - Column ids.
	 * @returns {void}
	 */
	applyCollapsedColumns(ids) {
		const chosen = {};
		const idCount = ids.length;
		for (let index = 0; index < idCount; index += 1) {
			chosen[String(ids[index])] = true;
		}
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			if (!column) {
				continue;
			}
			column.collapsed = chosen[laneIdOf(column, index)] === true;
		}
		this.writeGroupFolds();
	}
	/**
	 * Collapse exactly the named swimlanes.
	 * @param {Array<string>} ids - Swimlane ids.
	 * @returns {void}
	 */
	applyCollapsedSwimlanes(ids) {
		const chosen = {};
		const idCount = ids.length;
		for (let index = 0; index < idCount; index += 1) {
			chosen[String(ids[index])] = true;
		}
		this.closedSwimlanes.clear();
		const list = this.state.swimlanes;
		if (isArray(list)) {
			const count = list.length;
			for (let index = 0; index < count; index += 1) {
				const entry = list[index];
				if (!entry) {
					continue;
				}
				entry.collapsed = chosen[swimlaneIdOf(entry, index)] === true;
			}
		}
		const keys = Object.keys(chosen);
		const keyCount = keys.length;
		for (let index = 0; index < keyCount; index += 1) {
			this.closedSwimlanes.add(keys[index]);
		}
	}
	cellKey(laneId, swimlaneId) {
		return `${String(swimlaneId ?? '')}\u0000${String(laneId)}`;
	}
	/**
	 * The per-cell collapse overrides, as plain entries for serializeState.
	 * @returns {Array<{laneId: string, swimlaneId: string, collapsed: boolean}>} Entries.
	 */
	collapsedCellEntries() {
		const entries = [];
		for (const [
			key,
			collapsed,
		] of this.cellCollapse) {
			const cut = key.indexOf('\u0000');
			entries.push({
				swimlaneId: key.slice(0, cut),
				laneId: key.slice(cut + 1),
				collapsed,
			});
		}
		return entries;
	}
	applyCollapsedCells(entries) {
		this.cellCollapse.clear();
		const count = entries.length;
		for (let index = 0; index < count; index += 1) {
			const entry = entries[index];
			if (!isPlainObject(entry) || entry.laneId == null) {
				continue;
			}
			this.cellCollapse.set(this.cellKey(entry.laneId, entry.swimlaneId), entry.collapsed === true);
		}
	}
	/**
	 * H1. Columns, master cards, swimlanes, column groups, and when the board
	 * was made and by whom. Not the filtered view.
	 * @returns {object} `{ columns, tasks, swimlanes, columnGroups, createdAt, createdBy, exportedAt }`.
	 */
	exportToJSON() {
		return exportDocument(
			this.state.columns,
			this.state.items,
			this.state.swimlanes,
			new Date().toISOString(),
			this.state.columnGroups,
			this.state
		);
	}
	/**
	 * H2. One row per master card. The archived column is included when archive
	 * is on, or when a card is archived.
	 * @param {object} [options] - fields, delimiter, includeHeader, arrayJoiner.
	 * @returns {string} CSV text.
	 */
	exportToCSV(options) {
		let archivedField = '';
		if (this.state.archivable === true || this.archivedCount() > 0) {
			archivedField = this.archivedField();
		}
		return exportCsv(this.state.items, options, this.laneField(), this.swimlaneField(), archivedField);
	}
	/**
	 * Emit the JSON export, then save it unless the listener cancelled.
	 * @returns {object} `{ format, filename, mime, body }`.
	 */
	downloadJSON() {
		return this.publishExport('json', 'taskboard-export.json', 'application/json', jsonText(this.exportToJSON()));
	}
	/**
	 * Emit the CSV export, then save it unless the listener cancelled.
	 * @param {object} [options] - Forwarded to exportToCSV.
	 * @returns {object} `{ format, filename, mime, body }`.
	 */
	downloadCSV(options) {
		return this.publishExport('csv', 'taskboard-export.csv', 'text/csv', this.exportToCSV(options));
	}
	/**
	 * Emit a cancelable task-board:export. The board saves the file when the
	 * listener does not call preventDefault, and returns the payload either way.
	 * @param {string} format - json or csv.
	 * @param {string} filename - Suggested file name.
	 * @param {string} mime - Media type.
	 * @param {string} body - File text.
	 * @returns {object} The payload also emitted as task-board:export.
	 */
	publishExport(format, filename, mime, body) {
		const payload = {
			format,
			filename,
			mime,
			body,
		};
		const delivered = this.emit('task-board:export', payload, {
			cancelable: true,
		});
		if (delivered === false) {
			return payload;
		}
		downloadText(body, filename, mime);
		return payload;
	}
	/**
	 * What the history stack recorded, oldest first. Undo does not remove a
	 * row; it marks the command undone. There is no actor — the board does
	 * not know one.
	 * @returns {Array<object>} Audit rows.
	 */
	getAuditLog() {
		return auditRows(this.history.done, this.history.undone);
	}
	/**
	 * Drop the audit text off every command. Undo and redo still reach them.
	 * @returns {void}
	 */
	clearAuditLog() {
		clearAuditEntries(this.history.done);
		clearAuditEntries(this.history.undone);
	}
	onConnect() {
		this.observe('lazy', this.onLazyFlag);
		armLazy(this, LAZY_PRINT);
		this.observe('loaded', this.syncHoldAttr, {
			immediate: true,
		});
		this.observe([
			'heading',
			'strings',
		], this.syncRegion, {
			immediate: true,
		});
		this.observe([
			'lockable',
			'locked',
			'readOnly',
			'strings',
		], this.syncBarActions, {
			immediate: true,
		});
		this.observe('toolbarActions', this.syncToolbarItems, {
			immediate: true,
		});
		/*
		 * Below-fold hosts stay at the placeholder. Lanes, hotkeys, and the
		 * document listener wait until the visibility observer sets loaded,
		 * or until lazy is cleared for a target the stage is about to scroll to.
		 */
		if (this.state.loaded !== true) {
			this.observe('loaded', this.onBoardLoaded);
			return;
		}
		this.bindBoard();
	}
	onVisible() {
		onLazyVisible(this);
	}
	onRendered() {
		this.syncToolbarSlot();
	}
	// The hold keeps a box the visibility observer can meet until the lanes are built.
	syncHoldAttr() {
		this.toggleAttribute('data-board-hold', this.state.loaded !== true);
	}
	/*
	 * A board with a heading is named by its panel, whose section is the region.
	 * Without one the host is the region, so the landmark is never doubled.
	 */
	syncRegion() {
		if (this.state.heading) {
			this.removeAttribute('role');
			this.removeAttribute('aria-label');
			return;
		}
		this.setAttribute('role', 'region');
		this.setAttribute('aria-label', this.state.words.boardName);
	}
	/**
	 * Whether the board takes no edit: the page set readOnly, or the lock is on.
	 * The gate, the lanes and the editor read this, never the two keys apart.
	 * @returns {boolean} True when nothing may change.
	 */
	boardReadOnly() {
		return this.state.readOnly === true || this.state.locked === true;
	}
	/*
	 * The lock is a row of the bar's ⋯ menu. Its glyph shows the state; its
	 * label says what a press does.
	 */
	syncBarActions() {
		if (this.state.lockable !== true || this.state.readOnly === true) {
			this.state.barActions = [];
			return;
		}
		const locked = this.state.locked === true;
		this.state.barActions = [
			{
				value: 'lock',
				label: locked ? this.state.words.unlockBoard : this.state.words.lockBoard,
				icon: lockGlyph(locked),
			},
		];
	}
	// The ⋯ menu's pick is the board's own, so its menu:select stops here.
	handleBarAction(domEvent) {
		domEvent.stopPropagation();
		if (domEvent.detail?.data?.value !== 'lock') {
			return;
		}
		this.setLocked(this.state.locked !== true);
	}
	/**
	 * Lock or unlock the whole board. task-board:lock is cancelable: a page that
	 * refuses it keeps the board as it was.
	 * @param {boolean} locked - The lock to set.
	 * @returns {boolean} Whether it changed.
	 */
	setLocked(locked) {
		const next = locked === true;
		if (next === (this.state.locked === true)) {
			return false;
		}
		const allowed = this.emit('task-board:lock', {
			locked: next,
		}, {
			cancelable: true,
		});
		if (!allowed) {
			return false;
		}
		this.state.locked = next;
		this.announce(next ? this.state.words.boardLocked : this.state.words.boardUnlocked);
		return true;
	}
	onLazyFlag() {
		syncLazy(this);
	}
	onBoardLoaded() {
		if (this.state.loaded !== true) {
			return;
		}
		this.bindBoard();
	}
	/**
	 * Bring the host into view. A withheld board is still the 12rem hold,
	 * so the scroll waits until the lanes exist.
	 * @param {ScrollIntoViewOptions} [options] - Native scroll options.
	 * @returns {Promise<void>|undefined} Resolves after the scroll when the lanes had to be built first.
	 */
	scrollIntoView(options) {
		if (this.state.loaded === true) {
			HTMLElement.prototype.scrollIntoView.call(this, options);
			return undefined;
		}
		this.state.lazy = false;
		/*
		 * The hold is 12rem, so the lanes have to exist before the native
		 * scroll measures the box. Loading them now swaps the panel body from
		 * the hold to the lanes on the next flush; the scroll waits a frame.
		 */
		syncLazy(this);
		this.bindBoard();
		return this.nextFrame().then(() => {
			HTMLElement.prototype.scrollIntoView.call(this, options);
		});
	}
	bindBoard() {
		if (this.boardBound === true) {
			return;
		}
		this.boardBound = true;
		// Before the lane sync below, so a group that starts folded paints folded.
		this.observe('columnGroups', this.applyGroupFolds, {
			immediate: true,
		});
		this.observe([
			'columns',
			'items',
			'laneField',
			'swimlaneField',
			'swimlanes',
			'columnGroups',
			'wipLimits',
			'swimlaneWipLimits',
			'dataKey',
			'columnReorderable',
			'readOnly',
			'locked',
			'trackProgress',
			'fields',
			'strings',
			'columnQuery',
			'columnFilter',
			'columnActions',
			'cardActions',
			'columnExtraComponent',
			'cardExtraComponent',
			'rowTools',
			'rowActions',
			'rowExtraComponent',
			'showNotes',
			'textDir',
			'badgePlacement',
		], this.syncLanes);
		// An open notes sheet reads its scope again whenever the data under it changes.
		this.observe([
			'columns',
			'items',
			'swimlanes',
			'notes',
			'readOnly',
			'locked',
			'strings',
			'heading',
		], this.syncNotesSheet);
		this.observe('historyLimit', this.syncHistoryLimit, {
			immediate: true,
		});
		this.observe('selectionMode', this.syncSelectionMode, {
			immediate: true,
		});
		this.observe('density', this.syncDensity, {
			immediate: true,
		});
		this.observe('rtl', this.syncRtl, {
			immediate: true,
		});
		this.syncLanes();
		/*
		 * preventDefault stays off so a focused inplace input keeps native
		 * text-undo. The handler preventDefaults only when it actually steps
		 * history. Scope is composedPath — every connected board hears the
		 * combo; only the board that owns the event acts.
		 */
		this.hotKey('mod+z', this.handleUndoHotkey, {
			preventDefault: false,
		});
		this.hotKey('mod+shift+z', this.handleRedoHotkey, {
			preventDefault: false,
		});
		this.hotKey('mod+a', this.handleSelectAllHotkey, {
			preventDefault: false,
		});
		this.dragGesture = '';
		this.dragGestureLabel = '';
		globalThis.document.addEventListener('pointerdown', this, true);
		this.on('dblclick', this.handleCopyDblclick, {
			capture: true,
		});
		this.on('pointerdown', this.handleCopyPointerDown, {
			capture: true,
		});
		listenFullscreen(this, this.syncScreen);
		// A press on a group's band, past the drag threshold, lifts the group. The group drag takes the pointer.
		this.bandGesture = createPointerDrag(this, {
			receiver: this,
			pointerCapture: false,
			enabled: this.acceptBandPress,
			onStart: this.liftGroupFromPress,
			onEnd: this.forgetBandPress,
		});
		(this.gestureUnsubs ??= new Set()).add(this.bandGesture);
	}
	onDisconnect() {
		// A board that leaves the page while it holds the page's own whole screen gives it back, and the page scrolls again.
		releaseFullscreen(this);
		this.cardGrab.clear();
		this.columnGrab.clear();
		this.groupGrab.clear();
		this.boardBound = false;
		globalThis.document.removeEventListener('pointerdown', this, true);
		this.dragGesture = '';
		this.dragGestureLabel = '';
		this.hideDragPreview();
		this.clearCopySelect();
		this.clearPreview();
		this.columnDrag?.end({
			cancelled: true,
		});
		this.groupDrag?.end({
			cancelled: true,
		});
		this.liftedGroup = '';
		this.liftedIds = new Set();
		// A keyboard group drop whose lanes had not opened yet lands nowhere.
		this.groupDropBoxes = null;
		this.landingFocus = false;
		this.toggleAttribute('data-landing', false);
		this.stopBoardPan();
	}
	clearCopySelect() {
		const node = this.textSelectNode;
		if (node) {
			node.classList.remove(TEXT_SELECT_CLASS);
		}
		this.textSelectNode = null;
		globalThis.getSelection()?.removeAllRanges();
	}
	selectCopyTarget(target) {
		this.clearCopySelect();
		target.classList.add(TEXT_SELECT_CLASS);
		this.textSelectNode = target;
		const selection = globalThis.getSelection();
		if (!selection) {
			return;
		}
		const range = globalThis.document.createRange();
		range.selectNodeContents(target);
		selection.removeAllRanges();
		selection.addRange(range);
	}
	// Clears only a selection the copy made, never an editor's caret or range.
	handleCopyPointerDown(domEvent) {
		if (domEvent.detail >= 2 || !this.textSelectNode) {
			return;
		}
		this.clearCopySelect();
	}
	/*
	 * Copy is opt-in. Off, a double-click on a title or description is left
	 * alone: no selection, no stop, so the card and column editors under it
	 * open. On, it copies instead of editing.
	 */
	async handleCopyDblclick(domEvent) {
		if (this.state.copyOnDblclick !== true) {
			return;
		}
		const target = copyTargetFromEvent(domEvent);
		if (!target || copyTargetIsEmpty(target) === true) {
			return;
		}
		domEvent.preventDefault();
		domEvent.stopPropagation();
		this.selectCopyTarget(target);
		const selected = globalThis.getSelection()?.toString() || target.textContent || '';
		const text = String(selected).trim();
		const accepted = await this.copyTextAndToast(text, {
			toast: true,
			message: this.state.words.copied,
		});
		if (accepted !== true) {
			return;
		}
		this.emit('task-board:copy', {
			text,
		});
	}
	syncHistoryLimit() {
		this.history.setLimit(this.state.historyLimit);
		this.syncHistoryFlags();
	}
	syncSelectionMode() {
		this.selection.setMode(this.state.selectionMode);
		this.stampSelection('mode');
		this.syncCardSelection();
	}
	syncDensity() {
		const density = this.state.density === 'compact' ? 'compact' : 'comfortable';
		this.setAttribute('data-density', density);
	}
	syncRtl() {
		this.state.textDir = this.state.rtl === true ? 'rtl' : '';
		if (this.state.rtl === true) {
			this.setAttribute('dir', 'rtl');
			return;
		}
		this.removeAttribute('dir');
	}
	// A row of controls keeps its left-to-right order under rtl.
	stripDir() {
		return stripDirection(this.state.textDir);
	}
	// A text inside such a row, and a menu or a field it opens, still runs right to left.
	wordsDir() {
		return wordsDirection(this.state.textDir);
	}
	/*
	 * A toolbar filter hides a lane from the row. The cards stay, and the
	 * progress rollup still counts them: laneStatus is written above this.
	 */
	laneShown(column, laneId) {
		if (this.columnQueryKeeps(column, laneId) !== true) {
			return false;
		}
		return this.columnPickKeeps(laneId);
	}
	columnQueryKeeps(column, laneId) {
		const query = String(this.state.columnQuery || '').trim().toLowerCase();
		if (query === '') {
			return true;
		}
		const label = String(column?.label || laneId).toLowerCase();
		const id = String(laneId).toLowerCase();
		return label.includes(query) || id.includes(query);
	}
	columnPickKeeps(laneId) {
		const picked = this.state.columnFilter;
		if (!isArray(picked) || picked.length === 0) {
			return true;
		}
		const id = String(laneId);
		const count = picked.length;
		for (let index = 0; index < count; index += 1) {
			if (String(picked[index]) === id) {
				return true;
			}
		}
		return false;
	}
	syncLanes() {
		this.clearPreview();
		this.gatherGroups();
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const access = this.mergeColumnRule(this.state.columnAccess, 'columnAccess');
		const visible = [];
		// Lane id to statusType, for the lanes on the board: what progress counts.
		const laneStatus = new Map();
		const columnCount = columns.length;
		for (let index = 0; index < columnCount; index += 1) {
			const column = columns[index];
			const laneId = laneIdOf(column, index);
			if (columnVisible(access, laneId) !== true || this.columnArchived(column)) {
				continue;
			}
			laneStatus.set(laneId, column?.statusType || '');
			if (this.laneShown(column, laneId) === true) {
				visible.push(column);
			}
		}
		/*
		 * One copy per sync, so a word changed inside strings still reaches every
		 * lane and the editor. An equal copy keeps the one they hold, so they
		 * hear nothing new.
		 */
		this.state.childStrings = {
			...this.state.strings,
		};
		this.refreshSourceLabels();
		this.archivedRows = this.archivedCardRowMap();
		this.state.lanes = groupIntoLanes(visible, this.state.items, {
			laneField: this.laneField(),
			decorate: this.decorateLane,
			accept: this.laneAccept,
		});
		if (this.swimlaneField() === '') {
			this.state.grid = [];
			this.state.boardLanes = this.state.lanes;
		} else {
			this.state.grid = this.withSwimlaneCollapse(groupIntoGrid(visible, this.state.items, {
				laneField: this.laneField(),
				swimlaneField: this.swimlaneField(),
				swimlanes: this.state.swimlanes,
				decorate: this.decorateLane,
				accept: this.laneAccept,
				unassignedLabel: this.state.words.unassignedSwimlane,
			}));
			this.state.boardLanes = [];
			this.stampGridSlots(this.state.grid);
			this.stampGridWipCounts();
			this.stampSwimlaneWip(this.state.grid);
		}
		const bands = groupColumnBands(visible, this.state.columnGroups);
		this.stampBandWip(bands);
		this.stampBandMove(bands);
		this.state.columnBands = bands;
		if (bands.length > 0) {
			const rows = isArray(this.state.grid) ? this.state.grid : [];
			const rowCount = rows.length;
			for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
				rows[rowIndex].tracks = visible.length;
			}
		}
		this.style.setProperty('--task-board-cols', String(Math.max(visible.length, 1)));
		this.style.setProperty('--task-board-tracks', laneTracks(visible, this.liftedIds));
		// Archived cards stay in the master. The selection keeps only cards still on the board.
		this.selection.prune(this.openItems(), this.dataKey());
		this.stampSelection('prune');
		this.paintLaneMarks();
		this.paintRetry = 0;
		this.scheduleLanePaint();
		this.syncProgress(laneStatus);
	}
	/**
	 * The board's rollup from its cards, written to the derived keys, and the
	 * complete events for each completion that changed since the last sync.
	 * @param {Map<string, string>} laneStatus - Lane id to statusType, for the lanes on the board.
	 * @returns {void}
	 */
	syncProgress(laneStatus) {
		if (this.state.trackProgress !== true) {
			this.progressMemo = null;
			this.toggleAttribute('data-completed', false);
			return;
		}
		const {
			board,
			lanes,
		} = boardProgress(this.openItems(), this.laneField(), laneStatus);
		this.assignState({
			progress: board.percent,
			progressDone: board.done,
			progressTotal: board.total,
			completed: board.completed,
		});
		this.toggleAttribute('data-completed', board.completed);
		this.emitProgressChanges(board, lanes);
	}
	emitProgressChanges(board, lanes) {
		const before = this.progressMemo;
		const laneMarks = new Map();
		for (const [
			laneId,
			rollup,
		] of lanes) {
			laneMarks.set(laneId, rollup.completed);
		}
		this.progressMemo = {
			completed: board.completed,
			lanes: laneMarks,
		};
		if (!before) {
			return;
		}
		for (const [
			laneId,
			completed,
		] of laneMarks) {
			const prior = before.lanes.get(laneId);
			if (prior !== undefined && prior !== completed) {
				this.emit('task-board:lane-complete', {
					id: laneId,
					completed,
				});
			}
		}
		if (before.completed !== board.completed) {
			this.emit('task-board:complete', {
				completed: board.completed,
			});
			this.announce(board.completed ? this.state.words.boardComplete : this.state.words.boardIncomplete);
		}
	}
	/*
	 * What the board writes onto painted hosts: the roving tab stops, the
	 * selection marks and the grab marks.
	 */
	paintLaneMarks() {
		this.syncCardTabStops();
		this.syncCardSelection();
		this.syncColumnTabStops();
		this.paintGrab();
	}
	scheduleLanePaint() {
		if (this.paintFrame) {
			return;
		}
		this.paintFrame = globalThis.requestAnimationFrame(this.paintTick);
	}
	/*
	 * A lane sync writes its marks before the lanes paint the cards it changed.
	 * On a first load there is no card yet, so no card became the tab stop and
	 * Tab passed the board by. This writes them again a frame later, on the
	 * painted cards. A swimlane grid paints its cards a level later, so it runs
	 * for a bounded number of further frames while the board holds cards and
	 * none of them carries the stop. It never moves focus.
	 */
	onLanesPainted() {
		if (!this.isConnected) {
			this.paintRetry = 0;
			return;
		}
		this.paintLaneMarks();
		this.syncSelectionTools();
		if (this.cardStopSettled() || this.paintRetry >= FOCUS_RETRY_FRAMES) {
			this.paintRetry = 0;
			return;
		}
		this.paintRetry += 1;
		this.scheduleLanePaint();
	}
	/* True once a painted card is the tab stop, or the board holds no card to give it to. */
	cardStopSettled() {
		if (!isArray(this.state.items) || this.state.items.length === 0) {
			return true;
		}
		const cards = this.cards();
		const count = cards.length;
		for (let index = 0; index < count; index += 1) {
			if (cards[index].tabIndex === 0) {
				return true;
			}
		}
		return false;
	}
	/*
	 * readOnly or the lock rides on every lane: the column drops its add, tools
	 * and title editor and passes the flag to its cards. The gate refuses the
	 * edits anyway; the lanes stop offering them. The lanes are the board's own
	 * state, so they hold the raw objects: a proxy of the board's state stored
	 * there is wrapped again on every read.
	 */
	stampLaneFlags(lane, columnEntry) {
		const column = unwrapBoardItem(columnEntry);
		// A lifted group's lanes paint as rails; their own fold is left as it is.
		if (this.liftedIds.has(lane.id)) {
			lane.collapsed = true;
		}
		const readOnly = this.boardReadOnly();
		lane.readOnly = readOnly;
		lane.reorderable = this.state.columnReorderable === true && !readOnly;
		lane.pinned = column?.pinned === true;
		lane.cardsHidden = column?.cardsHidden === true;
		lane.toolsStretch = column?.toolsStretch === true;
		lane.toolsAlign = column?.toolsAlign || 'end';
		lane.statusType = column?.statusType || '';
		lane.minInlineSize = column?.minInlineSize || '';
		lane.cardComponent = this.laneClass(column?.cardComponent, this.state.cardComponent);
		// The app's tools and content. A column's own win over the board's, as its cardComponent does.
		lane.toolActions = isArray(column?.toolActions) ? column.toolActions : unwrapBoardItem(this.state.columnActions);
		lane.cardToolActions = isArray(column?.cardToolActions) ? column.cardToolActions : unwrapBoardItem(this.state.cardActions);
		lane.extraComponent = this.laneClass(column?.extraComponent, this.state.columnExtraComponent);
		lane.cardExtraComponent = this.laneClass(column?.cardExtraComponent, this.state.cardExtraComponent);
		lane.description = column?.description || '';
		lane.priority = column?.priority || '';
		// The head's badge: the column's own words and tooltip, else the card count.
		lane.badge = column?.badge || '';
		lane.badgeTooltip = column?.badgeTooltip || '';
		lane.badgePlacement = column?.badgePlacement || this.state.badgePlacement;
		lane.createdAt = column?.createdAt ?? '';
		if (column?.addPlacement === 'end' || column?.addPlacement === 'start') {
			lane.addPlacement = column.addPlacement;
		}
		const flagCount = LANE_SHOW_FLAGS.length;
		for (let index = 0; index < flagCount; index += 1) {
			const flag = LANE_SHOW_FLAGS[index];
			lane[flag] = column?.[flag] !== false;
		}
		const inGrid = this.swimlaneField() !== '';
		// A grid cell is a slice of its lane, so it does not archive the whole lane.
		if (inGrid) {
			lane.showArchive = false;
		}
		lane.archivable = this.state.archivable === true;
		lane.selectable = this.lanesSelectable();
		lane.cardsSelectable = this.cardsSelectable();
		lane.selected = this.columnSelection.has(String(lane.id));
		lane.selectedCount = this.laneSelectedCounts.get(String(lane.id)) ?? 0;
		// A grid stamps each cell's row after this, so stampGridSlots fills a cell's list.
		lane.archivedItems = inGrid ? NO_ARCHIVED_ROWS : this.archivedRows?.get(laneSlot(String(lane.id), '')) || NO_ARCHIVED_ROWS;
		lane.tags = isArray(column?.tags) ? column.tags : [];
		lane.assignee = assigneeItems(column?.assignee);
		lane.notes = isArray(column?.notes) ? column.notes : NO_NOTES;
		lane.boardNotes = this.state.showNotes !== false;
		const tracking = this.state.trackProgress === true;
		lane.trackProgress = tracking;
		lane.boardFields = isArray(this.state.fields) ? unwrapBoardItem(this.state.fields) : null;
		lane.strings = unwrapBoardItem(this.state.childStrings);
		lane.textDir = this.state.textDir;
		lane.query = this.laneCardQuery(column?.label, lane.id);
		// A grid cell's row is stamped after this. stampGridSlots fills its search.
		if (inGrid !== true) {
			const slot = laneSlot(String(lane.id), '');
			lane.cardQuery = this.laneQueries.get(slot) || '';
			lane.filterValues = this.laneTagPicks.get(slot) || EMPTY_ROW_TAGS;
		}
		/*
		 * The column's own sources, or null. itemLabels is every card's title
		 * by id, painted or not. The same object while every id and title holds,
		 * so assignState repaints a lane's sources only when one changes.
		 */
		lane.sources = isArray(column?.sources) ? column.sources : null;
		lane.itemLabels = this.itemLabelMap;
		// A swimlane cell counts its own cards.
		lane.progress = tracking ? laneProgress(lane.items, lane.statusType === DONE_STATUS) : null;
		const limit = wipLimitFor(this.mergedWipLimits(), lane.id);
		if (limit >= 0) {
			lane.wipLimit = limit;
		}
	}
	/**
	 * The column's class, else the board's, else null: no card class leaves the
	 * lane its ui-task-card, and no content class leaves its zone empty.
	 * @param {*} own - The column's class.
	 * @param {*} fallback - The board's class.
	 * @returns {Function|null} Element constructor, or null.
	 */
	laneClass(own, fallback) {
		if (isCustomElementConstructor(own)) {
			return own;
		}
		if (isCustomElementConstructor(fallback)) {
			return fallback;
		}
		return null;
	}
	/**
	 * Painted card hosts, column order then list order. Not tag-specific:
	 * a host-supplied card is not ui-task-card.
	 * @returns {Array<Element>} Row hosts.
	 */
	cards() {
		const columns = this.columns();
		const rows = [];
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const laneRows = columns[index].cardRows();
			const rowCount = laneRows.length;
			for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
				rows.push(laneRows[rowIndex]);
			}
		}
		return rows;
	}
	hideAssignee() {
		return assigneeItems(this.state.assignee).length === 0;
	}
	currentAssignees() {
		return assigneeItems(this.state.assignee);
	}
	laneField() {
		return this.state.laneField || 'lane';
	}
	dataKey() {
		return this.state.dataKey || 'id';
	}
	archivedField() {
		return this.state.archivedField || 'archived';
	}
	/**
	 * Whether the card is archived. The flag stays on the master item.
	 * @param {object|null|undefined} entry - Master card.
	 * @returns {boolean} Whether it is archived.
	 */
	cardArchived(entry) {
		return entry?.[this.archivedField()] === true;
	}
	/**
	 * Whether a lane is archived: off the board with its cards, its slot kept
	 * so a restore puts it back where it stood.
	 * @param {object|null|undefined} column - Column descriptor.
	 * @returns {boolean} Whether it is archived.
	 */
	columnArchived(column) {
		return column?.archived === true;
	}
	// The ids of the archived lanes, for a pass over every card.
	archivedLaneIds() {
		const ids = new Set();
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			if (this.columnArchived(columns[index])) {
				ids.add(laneIdOf(columns[index], index));
			}
		}
		return ids;
	}
	laneArchived(laneId) {
		const index = this.columnIndexOf(laneId);
		return index >= 0 && this.columnArchived(this.state.columns[index]);
	}
	/**
	 * Master cards that are still on the board. Archived cards, and the cards
	 * of an archived lane, stay in `items` and are left out of the lanes, the
	 * counts, the selection and the progress.
	 * @returns {Array<object>} Cards on the board.
	 */
	openItems() {
		const items = isArray(this.state.items) ? this.state.items : [];
		const archivedLanes = this.archivedLaneIds();
		const field = this.laneField();
		const active = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const entry = items[index];
			if (this.cardArchived(entry) !== true && archivedLanes.has(String(entry?.[field] ?? '')) !== true) {
				active.push(entry);
			}
		}
		return active;
	}
	/*
	 * Each lane's archived cards as restore rows, keyed by lane and, in a
	 * swimlane grid, by row, so each lane lists the cards it took off. A card
	 * whose row the grid does not declare waits in the unassigned row, as its
	 * open cards do. A row the restore would refuse is disabled.
	 */
	archivedCardRowMap() {
		const rows = new Map();
		if (this.state.archivable !== true) {
			return rows;
		}
		const items = isArray(this.state.items) ? this.state.items : [];
		const laneField = this.laneField();
		const swimField = this.swimlaneField();
		const key = this.dataKey();
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const entry = items[index];
			if (this.cardArchived(entry) !== true) {
				continue;
			}
			let rowId = '';
			if (swimField !== '') {
				rowId = String(entry[swimField] ?? '');
				if (this.swimlaneIndexOf(rowId) < 0) {
					rowId = '';
				}
			}
			const slot = laneSlot(String(entry[laneField] ?? ''), rowId);
			if (!rows.has(slot)) {
				rows.set(slot, []);
			}
			const id = itemKey(entry, key);
			rows.get(slot).push({
				value: id,
				label: entry.label || id,
				disabled: this.archiveRefusal(entry) !== '',
			});
		}
		return rows;
	}
	/**
	 * How many master cards are archived.
	 * @returns {number} The count.
	 */
	archivedCount() {
		const items = isArray(this.state.items) ? this.state.items : [];
		let count = 0;
		const total = items.length;
		for (let index = 0; index < total; index += 1) {
			if (this.cardArchived(items[index]) === true) {
				count += 1;
			}
		}
		return count;
	}
	columnFromEvent(domEvent) {
		const source = domEvent.detail?.source;
		if (source?.localName === 'ui-task-column') {
			return source;
		}
		return null;
	}
	/*
	 * The lane under a dragged card. A folded lane shows no cards, so it takes
	 * no drop, as the keyboard path already skips it.
	 */
	columnAtPoint(clientX, clientY) {
		const columns = this.columns();
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			if (laneFolded(column.state)) {
				continue;
			}
			if (pointInBox(clientX, clientY, column.getBoundingClientRect())) {
				return column;
			}
		}
		return null;
	}
	/**
	 * Origin lane and the lane under the pointer. `to` is '' when the
	 * pointer is over no lane, the same pair a drop reports.
	 * @param {Event} domEvent - Column event. detail.source is the origin.
	 * @param {object} [data] - Payload with clientX and clientY.
	 * @returns {{ source: object|null, dest: object|null, from: string, to: string }} The two lanes.
	 */
	gestureLanes(domEvent, data) {
		const source = this.columnFromEvent(domEvent);
		const dest = this.columnAtPoint(data?.clientX, data?.clientY);
		return {
			source,
			dest,
			from: source ? String(source.state.id) : '',
			to: dest ? String(dest.state.id) : '',
		};
	}
	findItem(id) {
		return findItem(this.state.items, id, this.dataKey());
	}
	visibleKeys() {
		if (this.swimlaneField() !== '') {
			return visibleKeys(this.gridCells(), this.dataKey());
		}
		return visibleKeys(this.state.lanes, this.dataKey());
	}
	/**
	 * Item field that names the swimlane, or '' when the board is one row.
	 * The lane field cannot also be the swimlane field.
	 * @returns {string} Field name, or ''.
	 */
	/**
	 * Whether a group header row is painted. Empty when no group names a
	 * visible column.
	 * @returns {boolean} Whether headers show.
	 */
	showColumnGroups() {
		const bands = this.state.columnBands;
		if (isArray(bands) && bands.length > 0) {
			return true;
		}
		return false;
	}
	/**
	 * Hide the header row when no group names a visible column.
	 * @returns {boolean} Whether the header row is hidden.
	 */
	hideColumnGroups() {
		if (this.showColumnGroups()) {
			return false;
		}
		return true;
	}
	// The group header row, or null while no group names a visible column.
	groupsBox() {
		return this.hideColumnGroups() ? null : this.refs.groups ?? null;
	}
	swimlaneField() {
		const field = this.state.swimlaneField;
		if (!field || String(field) === this.laneField()) {
			return '';
		}
		return String(field);
	}
	/**
	 * Lane cells in row-major order. The selection range and the keyboard
	 * walk this list when a grid is showing.
	 * @returns {Array<object>} Cells.
	 */
	gridCells() {
		const grid = isArray(this.state.grid) ? this.state.grid : [];
		const cells = [];
		const rowTotal = grid.length;
		for (let rowIndex = 0; rowIndex < rowTotal; rowIndex += 1) {
			const lanes = grid[rowIndex]?.lanes;
			if (!isArray(lanes)) {
				continue;
			}
			const laneTotal = lanes.length;
			for (let laneIndex = 0; laneIndex < laneTotal; laneIndex += 1) {
				cells.push(lanes[laneIndex]);
			}
		}
		return cells;
	}
	/**
	 * Whether `entry` is in the lane, and in the swimlane when one is named.
	 * Omit `swimlaneId` to mean the whole lane — the ungrouped board.
	 * An archived card is not a slot: the grab, the focus neighbour and the
	 * drop index all read this. It still belongs to the lane, so laneCardCount
	 * counts it and a column delete takes it.
	 * @param {object} entry - Master item.
	 * @param {string} laneId - Lane id.
	 * @param {string} [swimlaneId] - Swimlane id. Undefined skips the axis.
	 * @returns {boolean} Whether the item sits in that cell.
	 */
	cellHolds(entry, laneId, swimlaneId) {
		if (!entry || this.cardArchived(entry) === true) {
			return false;
		}
		if (String(entry[this.laneField()] ?? '') !== String(laneId)) {
			return false;
		}
		if (this.swimlaneField() === '' || swimlaneId === undefined) {
			return true;
		}
		return String(entry[this.swimlaneField()] ?? '') === String(swimlaneId);
	}
	/**
	 * Identities the columns are actually painting. A tag filter removes rows
	 * from `visibleItems` without taking them out of the master, so a bulk
	 * action must read this list and not `visibleKeys()`.
	 * @returns {Array<string>} Painted card identities.
	 */
	paintedKeys() {
		const keys = [];
		const columns = this.columns();
		const count = columns.length;
		const dataKey = this.dataKey();
		for (let index = 0; index < count; index += 1) {
			const shown = columns[index]?.state?.visibleItems;
			if (!isArray(shown)) {
				continue;
			}
			const itemCount = shown.length;
			for (let itemIndex = 0; itemIndex < itemCount; itemIndex += 1) {
				const key = itemKey(shown[itemIndex], dataKey);
				if (key !== '') {
					keys.push(key);
				}
			}
		}
		return keys;
	}
	selectedItems() {
		return this.selection.items(this.state.items, this.dataKey(), this.paintedKeys());
	}
	/**
	 * How many painted selected cards each lane holds.
	 * @param {Array<object>} items - The painted selected cards.
	 * @returns {Map<string, number>} Lane id to selected cards.
	 */
	selectedLaneCounts(items) {
		const counts = new Map();
		const laneField = this.laneField();
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			const lane = String(items[index]?.[laneField] ?? '');
			counts.set(lane, (counts.get(lane) ?? 0) + 1);
		}
		return counts;
	}
	/**
	 * Mirror what is selected into the tools that act on it: the counts the board's toolbar reads, and each
	 * lane's own selected-card count and selected mark. Runs after every selection change and every paint.
	 * @returns {void}
	 */
	syncSelectionTools() {
		const items = this.selectedItems();
		const counts = this.selectedLaneCounts(items);
		this.laneSelectedCounts = counts;
		if (this.state.selectedCardCount !== items.length) {
			this.state.selectedCardCount = items.length;
		}
		if (this.state.selectedCardLanes !== counts.size) {
			this.state.selectedCardLanes = counts.size;
		}
		const picked = this.selectedColumnIds().length;
		if (this.state.selectedColumnCount !== picked) {
			this.state.selectedColumnCount = picked;
		}
		this.pushLaneSelection();
	}
	/*
	 * Each painted lane's selection, written in place: a selection or a mode
	 * change rebuilds no lane. The select tools follow the mode here too.
	 */
	pushLaneSelection() {
		const hosts = this.columns();
		const hostCount = hosts.length;
		const selectable = this.lanesSelectable();
		const cardsSelectable = this.cardsSelectable();
		for (let index = 0; index < hostCount; index += 1) {
			const host = hosts[index];
			const id = String(host.state?.id);
			const selectedCount = this.laneSelectedCounts.get(id) ?? 0;
			const selected = this.columnSelection.has(id);
			const lane = host.state;
			if (!lane) {
				continue;
			}
			const counted = lane.selectedCount === selectedCount && lane.selected === selected;
			if (!counted || lane.selectable !== selectable || lane.cardsSelectable !== cardsSelectable) {
				host.assignState({
					selectedCount,
					selected,
					selectable,
					cardsSelectable,
				});
			}
		}
	}
	// Whether lanes show their select tool: they select to delete together, so only in multiple mode and never for a viewer.
	lanesSelectable() {
		return this.state.selectionMode === 'multiple' && !this.boardReadOnly();
	}
	// Whether cards show their select toggle and take a Shift-click: in any mode but none. A viewer's cards keep no strips.
	cardsSelectable() {
		return this.state.selectionMode !== 'none' && !this.boardReadOnly();
	}
	// Selected lanes that are still on the board, in board order.
	selectedColumnIds() {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const ids = [];
		const columnCount = columns.length;
		for (let index = 0; index < columnCount; index += 1) {
			const id = laneIdOf(columns[index], index);
			if (this.columnSelection.has(id)) {
				ids.push(id);
			}
		}
		return ids;
	}
	/**
	 * Select or drop a lane. Selected lanes delete together (removeSelectedColumns), and any lane may be
	 * selected while cards select. Emits task-board:column-select { id, ids, selected }.
	 * @param {string} id - Column id.
	 * @param {boolean} selected - Whether it is selected.
	 * @returns {boolean} Whether the set changed.
	 */
	setColumnSelected(id, selected) {
		const key = String(id ?? '');
		if (this.columnIndexOf(key) < 0 || this.columnSelection.has(key) === (selected === true)) {
			return false;
		}
		if (selected === true) {
			this.columnSelection.add(key);
		} else {
			this.columnSelection.delete(key);
		}
		this.syncSelectionTools();
		this.emit('task-board:column-select', {
			id: key,
			ids: this.selectedColumnIds(),
			selected: selected === true,
		});
		return true;
	}
	dropColumnSelection(ids) {
		const idCount = ids.length;
		for (let index = 0; index < idCount; index += 1) {
			this.columnSelection.delete(String(ids[index]));
		}
		this.syncSelectionTools();
	}
	handleColumnSelect(domEvent) {
		const data = domEvent.detail?.data;
		if (data?.id) {
			this.setColumnSelected(data.id, data.selected === true);
		}
	}
	/**
	 * Delete the selected cards of one lane, or of every lane when none is named, as one undoable step.
	 * The hold on the button is the confirmation. Focus lands on the lane's head.
	 * @param {string} [laneId] - The lane whose selected cards go. Empty takes every lane's.
	 * @returns {boolean} Whether any card left.
	 */
	removeSelectedCards(laneId = '') {
		const items = this.selectedItems();
		const laneField = this.laneField();
		const key = this.dataKey();
		const ids = [];
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			if (laneId === '' || String(items[index]?.[laneField] ?? '') === String(laneId)) {
				ids.push(itemKey(items[index], key));
			}
		}
		if (ids.length === 0 || !this.removeCards(ids)) {
			return false;
		}
		this.focusLanding({
			cardId: '',
			columnId: String(laneId),
		});
		return true;
	}
	/**
	 * Delete every selected lane with its cards as one undoable step. The hold on the button is the confirmation.
	 * @returns {boolean} Whether any lane left.
	 */
	removeSelectedColumns() {
		const ids = this.selectedColumnIds();
		return ids.length > 0 && this.removeColumns(ids);
	}
	handleColumnRemoveSelected(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (id) {
			this.removeSelectedCards(String(id));
		}
	}
	handleDeleteSelectedCards() {
		this.removeSelectedCards('');
	}
	handleDeleteSelectedColumns() {
		this.removeSelectedColumns();
	}
	// The toolbar's delete of every selected card shows once the selection spans two lanes: one lane has its own.
	hideDeleteSelectedCards() {
		return this.boardReadOnly() || this.state.selectedCardLanes < 2;
	}
	hideDeleteSelectedColumns() {
		return this.boardReadOnly() || this.state.selectedColumnCount < 1;
	}
	deleteSelectedCardsTip() {
		const count = this.state.selectedCardCount;
		return count === 1 ? this.state.words.holdDeleteCard : fillText(this.state.words.holdDeleteCards, count);
	}
	deleteSelectedColumnsTip() {
		const count = this.state.selectedColumnCount;
		return count === 1 ? this.state.words.holdDeleteColumn : fillText(this.state.words.holdDeleteColumns, count);
	}
	// Each hold-to-delete is in the DOM only while it has something to delete.
	deleteSelectedCardsTool() {
		if (this.hideDeleteSelectedCards()) {
			return '';
		}
		return this.htmlElement`<ui-button class="task-board-delete-selected-cards"
			.state.leadicon=${'trash-2'}
			.state.size=${'sm'}
			.state.tone=${'danger'}
			.state.hold=${true}
			.state.tooltip=${this.deleteSelectedCardsTip}
			@button:click=${this.handleDeleteSelectedCards}></ui-button>`;
	}
	deleteSelectedColumnsTool() {
		if (this.hideDeleteSelectedColumns()) {
			return '';
		}
		return this.htmlElement`<ui-button class="task-board-delete-selected-columns"
			.state.leadicon=${'trash-2'}
			.state.size=${'sm'}
			.state.tone=${'danger'}
			.state.hold=${true}
			.state.tooltip=${this.deleteSelectedColumnsTip}
			@button:click=${this.handleDeleteSelectedColumns}></ui-button>`;
	}
	clearSelection() {
		this.selection.clear();
		this.stampSelection('clear');
		this.syncCardSelection();
	}
	selectAll() {
		this.selection.selectAll(this.paintedKeys());
		this.stampSelection('all');
		this.syncCardSelection();
	}
	/**
	 * Replace the selection with `ids`, then drop any archived or missing id.
	 * A filtered member may be named: it stays selected and stays off the
	 * action list until the filter shows it. The stamp still walks the master,
	 * so an archived card is marked unselected.
	 * @param {Array<string>} ids - Identities.
	 * @returns {void}
	 */
	setSelected(ids) {
		this.selection.replace(ids);
		this.selection.prune(this.openItems(), this.dataKey());
		this.stampSelection('set');
		this.syncCardSelection();
	}
	/**
	 * Write `selected` onto the raw master items, and note the route for this
	 * turn's announce. The flag is paint, not lane data: a write through the
	 * items proxy delivers `items`, and the lane observer then rebuilds every
	 * lane. The caller repaints the mounted cards, and a card that mounts
	 * later reads the flag from its item.
	 * @param {string} reason - The route that changed the set.
	 * @returns {void}
	 */
	stampSelection(reason) {
		this.selection.stamp(this.STATE.items, this.dataKey());
		this.noteSelectionChange(reason);
		this.syncSelectionTools();
	}
	/**
	 * Note that a selection route ran. The first route of a turn names the
	 * change, and the announce runs once the turn's changes have landed.
	 * @param {string} reason - click, toggle, range, reveal, all, clear, set, restore, mode, prune, undo or redo.
	 * @returns {void}
	 */
	noteSelectionChange(reason) {
		if (this.selectionReason !== '') {
			return;
		}
		this.selectionReason = reason;
		globalThis.queueMicrotask(this.selectionTick);
	}
	/**
	 * Emit task-board:selection-change with what the set gained and lost since
	 * the last announce. ids and items name the whole selection in board
	 * order, a card a filter hides included. A turn that left the set as it
	 * was emits nothing.
	 * @returns {void}
	 */
	announceSelectionChange() {
		const reason = this.selectionReason;
		this.selectionReason = '';
		const change = this.selection.takeChange();
		if (!change) {
			return;
		}
		const dataKey = this.dataKey();
		const items = this.selection.items(this.state.items, dataKey);
		const ids = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			ids.push(itemKey(items[index], dataKey));
		}
		this.emit('task-board:selection-change', {
			ids,
			items,
			added: change.added,
			removed: change.removed,
			reason,
		});
	}
	syncCardSelection() {
		const cards = this.cards();
		const count = cards.length;
		const key = this.dataKey();
		for (let index = 0; index < count; index += 1) {
			const card = cards[index];
			const selected = this.selection.has(itemKey(card.state, key));
			card.toggleAttribute('data-selected', selected);
			if (card.state && card.state.selected !== selected) {
				card.state.selected = selected;
			}
		}
	}
	publishSelection(id, modifiers, reason) {
		const entry = this.findItem(id);
		this.stampSelection(reason);
		this.syncCardSelection();
		const items = this.selectedItems();
		const ids = [];
		const itemCount = items.length;
		const dataKey = this.dataKey();
		for (let index = 0; index < itemCount; index += 1) {
			ids.push(itemKey(items[index], dataKey));
		}
		this.emit('task-board:select', {
			id,
			item: entry,
			lane: entry?.[this.laneField()] || '',
			ids,
			items,
			additive: modifiers?.additive === true,
			range: modifiers?.range === true,
		});
	}
	handleCardSelect(domEvent) {
		const data = domEvent.detail?.data;
		const id = data?.id;
		if (!id) {
			return;
		}
		/*
		 * Single mode holds one card, so a press there is plain: it selects the
		 * card, or clears it when it is the one, and the select toggle unpresses.
		 */
		const single = this.selection.mode === 'single';
		const modifiers = {
			additive: !single && data?.additive === true,
			range: !single && data?.range === true,
		};
		const kind = this.selection.apply(id, modifiers, this.paintedKeys()).kind;
		// A range and a toggle name themselves; any other press is a click, a modified one single mode turns into a replace included.
		this.publishSelection(id, modifiers, kind === 'range' || kind === 'toggle' ? kind : 'click');
	}
	/**
	 * The card took focus, from a press or from code. Tab returns here.
	 * @param {Event} domEvent - task-card:focus.
	 * @returns {void}
	 */
	handleCardFocus(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return;
		}
		this.focusId = String(id);
		this.syncCardTabStops();
	}
	writeMaster(next) {
		if (!replaceItems(this.state.items, next)) {
			return;
		}
		this.stateBus?.notify('items');
		this.syncLanes();
	}
	writeColumns(next) {
		if (!replaceItems(this.state.columns, next)) {
			return false;
		}
		this.stateBus?.notify('columns');
		this.syncLanes();
		return true;
	}
	writeSwimlanes(next) {
		if (!replaceItems(this.state.swimlanes, next)) {
			return false;
		}
		this.stateBus?.notify('swimlanes');
		this.syncLanes();
		return true;
	}
	columnIndexOf(id) {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const needle = String(id);
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			if (laneIdOf(columns[index], index) === needle) {
				return index;
			}
		}
		return -1;
	}
	/**
	 * Index of a swimlane descriptor, or -1 when the board has no such row.
	 * A derived row has no descriptor.
	 * @param {*} id - Swimlane id. '' is the unassigned row.
	 * @returns {number} Index in `state.swimlanes`.
	 */
	swimlaneIndexOf(id) {
		const list = this.state.swimlanes;
		if (isArray(list) !== true) {
			return -1;
		}
		const needle = String(id ?? '');
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			if (swimlaneIdOf(list[index], index) === needle) {
				return index;
			}
		}
		return -1;
	}
	/**
	 * The swimlane descriptor for `id`, or null when the row is derived or absent.
	 * @param {*} id - Swimlane id.
	 * @returns {object|null} Descriptor.
	 */
	swimlaneDescriptor(id) {
		const index = this.swimlaneIndexOf(id);
		if (index < 0) {
			return null;
		}
		return this.state.swimlanes[index];
	}
	/**
	 * Whether the swimlane descriptor is locked. A derived row is not.
	 * @param {*} rowId - Swimlane id.
	 * @returns {boolean} Whether the row is locked.
	 */
	rowIsLocked(rowId) {
		return this.swimlaneDescriptor(rowId)?.locked === true;
	}
	// Whether a block leaves a locked row or enters one. No swimlane field means no row to lock.
	blockTouchesLockedRow(block, toSwim) {
		const field = this.swimlaneField();
		if (field === '') {
			return false;
		}
		if (toSwim != null && this.rowIsLocked(String(toSwim)) === true) {
			return true;
		}
		const list = isArray(block) ? block : [];
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			if (this.rowIsLocked(String(list[index]?.[field] ?? '')) === true) {
				return true;
			}
		}
		return false;
	}
	columnById(id) {
		const needle = String(id);
		const columns = this.columns();
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			if (String(columns[index].state.id) === needle) {
				return columns[index];
			}
		}
		return null;
	}
	/**
	 * The painted column for one cell. Lane id alone is not unique once a
	 * grid repeats the columns in every row.
	 * @param {string} laneId - Lane id.
	 * @param {string} swimlaneId - Swimlane id.
	 * @returns {Element|null} The column, or null.
	 */
	columnFor(laneId, swimlaneId) {
		const columns = this.columns();
		const wantLane = String(laneId);
		const wantSwim = String(swimlaneId ?? '');
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			if (String(column.state?.id) !== wantLane) {
				continue;
			}
			if (String(column.state?.swimlaneId ?? '') !== wantSwim) {
				continue;
			}
			return column;
		}
		return null;
	}
	columnLockedAt(index) {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		return columns[index]?.locked === true;
	}
	laneIsLocked(laneId) {
		const lanes = isArray(this.state.lanes) ? this.state.lanes : [];
		const needle = String(laneId);
		const count = lanes.length;
		for (let index = 0; index < count; index += 1) {
			if (String(lanes[index].id) === needle) {
				return lanes[index].locked === true;
			}
		}
		return false;
	}
	laneIsCollapsed(laneId) {
		const lanes = isArray(this.state.lanes) ? this.state.lanes : [];
		const needle = String(laneId);
		const count = lanes.length;
		for (let index = 0; index < count; index += 1) {
			if (String(lanes[index].id) === needle) {
				return lanes[index].collapsed === true;
			}
		}
		return false;
	}
	/**
	 * Refuse a change to a locked column: repaint, tell the page and say why.
	 * @param {object} move - The refused move.
	 * @param {string} word - The BOARD_WORDS key of the sentence.
	 * @returns {void}
	 */
	refuseLocked(move, word) {
		const reason = this.state.words[word];
		this.syncLanes();
		this.emit('task-board:refused', {
			...move,
			rule: 'locked',
			reason,
		});
		this.announce(reason);
	}
	columnDragIsLocked() {
		return this.state.columnReorderable !== true || this.boardReadOnly();
	}
	/**
	 * Reorder columns in place through the same gate and history as a card
	 * move. The parent's columns array is rewritten, never reassigned. A lane
	 * in a group stays inside its group's run, unless `leave` takes it out:
	 * then the lane leaves its group where it lands, which may be where it
	 * stands, and one undo puts back both its place and its group.
	 * task-board:column-group is cancelable.
	 * @param {number} fromIndex - Source index.
	 * @param {number} toIndex - Destination index.
	 * @param {boolean} [leave] - Take the lane out of its group.
	 * @returns {boolean} Whether the reorder landed.
	 */
	placeColumn(fromIndex, toIndex, leave) {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const count = columns.length;
		if (fromIndex < 0 || toIndex < 0 || fromIndex >= count || toIndex >= count) {
			return false;
		}
		const leaving = leave === true && this.groupIdOf(laneIdOf(columns[fromIndex], fromIndex)) !== '';
		if (fromIndex === toIndex && leaving !== true) {
			return false;
		}
		const source = columns[fromIndex];
		if (columnHoldsPlace(source)) {
			if (source.locked === true) {
				this.refuseLocked({
					id: laneIdOf(source, fromIndex),
					from: laneIdOf(source, fromIndex),
					to: laneIdOf(columns[toIndex], toIndex),
					kind: 'column-reorder',
				}, 'refuseColumnLockedMove');
			}
			return false;
		}
		// The lock, pin and group checks run on the slot the reorder resolves to.
		const landing = this.landingColumnSlot(fromIndex, toIndex, toIndex > fromIndex ? 1 : -1, leaving);
		if (landing < 0 || (landing === fromIndex && leaving !== true)) {
			return false;
		}
		const placed = landing === fromIndex ? {
			order: copyRawItems(columns),
			target: fromIndex,
		} : orderAroundHeld(copyRawItems(columns), fromIndex, landing, columnHoldsPlace);
		if (!placed) {
			return false;
		}
		const id = laneIdOf(source, fromIndex);
		const dest = columns[placed.target];
		const move = {
			id,
			item: source,
			from: id,
			to: laneIdOf(dest, placed.target),
			kind: 'column-reorder',
			fromIndex,
			toIndex: placed.target,
		};
		if (!this.allowMove(move, 'columns')) {
			return false;
		}
		if (leaving !== true) {
			this.writeColumns(placed.order);
			this.commitMove(move, 'columns');
			this.focusColumnId = id;
			this.refocusColumn();
			return true;
		}
		const group = this.groupOwning(id);
		move.leave = this.groupIdOf(id);
		move.groupLabel = group?.label || move.leave;
		if (this.askColumnGroup(id, '', move.leave) !== true) {
			this.history.abandon();
			this.pendingBag = null;
			return false;
		}
		// The order and the membership land in one write, so one undo takes back both.
		this.history.beginGroup([
			{
				bag: 'columns',
				list: this.state.columns,
				fields: this.trackedColumnFields(),
			},
			{
				bag: 'groups',
				list: this.state.columnGroups,
				fields: ['columns'],
			},
		]);
		this.pendingBag = 'group';
		this.dropGroupMember(id);
		this.writeGroupFolds();
		if (this.writeColumns(placed.order) !== true) {
			// It left where it stands: only its group changed.
			this.syncLanes();
		}
		this.commitMove(move, 'group');
		this.focusColumnId = id;
		this.refocusColumn();
		return true;
	}
	/*
	 * Focus the moved lane's head. While a landing holds the drop, the landing
	 * focuses it in the frame it glides from, before it measures: during the
	 * glide the head's box is where the glide shows it, and a head the move
	 * took focus from would scroll the lanes to that box.
	 */
	refocusColumn() {
		if (this.hasAttribute('data-landing')) {
			this.landingFocus = true;
			return;
		}
		this.setTimeout(this.onFocusColumnPending, 0);
	}
	// @engram i0://engram/atom/mxxfeechcz7wsyw72q5ydglqrb — view array is not membership
	/**
	 * Reorder items master already agrees live in `laneId`. The view array is
	 * not a membership authority — a stale source list after a cross-lane drop
	 * still holds the moved card, and trusting it would stamp the card back and
	 * splice the same object in twice. Foreign entries are ignored; omitted
	 * members keep their master order at the end of the lane block.
	 * @param {string} laneId - Lane whose members are being reordered.
	 * @param {Array<object>} ordered - View order; membership is taken from master.
	 * @returns {void}
	 */
	applyLaneOrder(laneId, ordered, swimlaneId) {
		const items = isArray(this.state.items) ? this.state.items : [];
		const laneIdStr = String(laneId);
		const members = new Set();
		const kept = [];
		let insertAt = -1;
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const entry = items[index];
			if (this.cellHolds(entry, laneIdStr, swimlaneId)) {
				members.add(entry);
				if (insertAt < 0) {
					insertAt = kept.length;
				}
				continue;
			}
			kept.push(entry);
		}
		if (insertAt < 0) {
			insertAt = kept.length;
		}
		const placed = new Set();
		const laneOrder = [];
		const orderedList = isArray(ordered) ? ordered : [];
		const orderedCount = orderedList.length;
		const key = this.dataKey();
		for (let index = 0; index < orderedCount; index += 1) {
			const member = memberFromOrdered(orderedList[index], members, key);
			if (!member || placed.has(member)) {
				continue;
			}
			placed.add(member);
			laneOrder.push(member);
		}
		for (let index = 0; index < count; index += 1) {
			const entry = items[index];
			if (!members.has(entry) || placed.has(entry)) {
				continue;
			}
			placed.add(entry);
			laneOrder.push(entry);
		}
		const placedCount = laneOrder.length;
		for (let index = 0; index < placedCount; index += 1) {
			kept.splice(insertAt, 0, laneOrder[index]);
			insertAt += 1;
		}
		this.writeMaster(kept);
	}
	handleLaneChange(domEvent) {
		const column = this.columnFromEvent(domEvent);
		if (!column) {
			return;
		}
		/* from === to: a reorder moves no work between lanes, so the gate skips
		   WIP and transitions and only read-only / a caller veto can refuse it. */
		if (!this.allowMove({
			id: '',
			item: null,
			from: column.state.id,
			to: column.state.id,
			kind: 'reorder',
		})) {
			return;
		}
		const data = domEvent.detail?.data;
		const ordered = isArray(data?.items) ? data.items : (column.state.items || []);
		this.applyLaneOrder(column.state.id, ordered, column.state.swimlaneId);
		this.commitMove({
			id: '',
			to: column.state.id,
			kind: 'reorder',
		});
	}
	/**
	 * Slot index in `column` for a drop at `clientY`. Dest rows do not include
	 * the dragged card, so a sentinel at the list bottom lets indexFromSlotMids
	 * return destCount (append) when the pointer is past the last mid.
	 * @param {object} column - Destination ui-task-column.
	 * @param {number} clientY - Pointer Y.
	 * @returns {number} Insert index among current dest members.
	 */
	/**
	 * Cards the lane is painting. A search or a tag filter removes rows
	 * without taking them out of the lane, so focus walks this list.
	 * @param {object} lane - Lane descriptor.
	 * @param {string} [swimlaneId] - Swimlane id, when the board is a grid.
	 * @returns {Array<object>} Painted cards, or the lane's items before it paints.
	 */
	shownMembers(lane, swimlaneId) {
		const column = swimlaneId === undefined ? this.columnById(lane?.id) : this.columnFor(lane?.id, swimlaneId);
		const shown = column?.state?.visibleItems;
		if (isArray(shown)) {
			return shown;
		}
		return isArray(lane?.items) ? lane.items : [];
	}
	dropIndexInLane(column, clientY) {
		return this.laneDropSlot(column, clientY).index;
	}
	/**
	 * Where a card dropped at `clientY` enters `column`, among the cards the
	 * lane shows. The slots are the run of cards its collection has drawn
	 * (cardWindow), at the places they rest, never where a gliding card is
	 * painted, so a card the window has not drawn is never a slot. Past the
	 * run's last card, the card enters after it.
	 * @param {Element} column - The lane under the pointer.
	 * @param {number} clientY - Pointer Y.
	 * @returns {{index: number, drawn: number}} The place in the lane once the dragged card is out, and the place among the drawn rows the insert mark opens at.
	 */
	laneDropSlot(column, clientY) {
		const items = isArray(column?.state.items) ? column.state.items : [];
		if (items.length === 0) {
			return {
				index: 0,
				drawn: 0,
			};
		}
		const visible = isArray(column.state.visibleItems) ? column.state.visibleItems : items;
		const key = this.dataKey();
		const dragRow = column.drag?.dragRow;
		const dragKey = dragRow ? itemKey(dragRow.state, key) : '';
		const space = scrollBox(scrollRootOf(column));
		const run = column.cardWindow(space);
		const dragShown = dragKey === '' ? -1 : column.shownIndexOf(dragKey);
		// Places count the shown cards with the dragged one out, as storedDropIndex does.
		let place = dragShown >= 0 && dragShown < run.start ? run.start - 1 : run.start;
		const mids = [];
		const places = [];
		const runCount = run.mids.length;
		for (let index = 0; index < runCount; index += 1) {
			if (dragKey !== '' && itemKey(visible[run.start + index], key) === dragKey) {
				continue;
			}
			mids.push(run.mids[index]);
			places.push(place);
			place += 1;
		}
		const listHost = column.refs?.list;
		if (listHost) {
			mids.push(toContent(0, listHost.getBoundingClientRect().bottom, space).y);
		}
		const slot = indexFromSlotMids(mids, toContent(0, clientY, space).y, 0);
		const enter = slot < places.length ? places[slot] : place;
		const dropIndex = storedDropIndex(items, visible, enter, dragKey, key);
		return {
			index: dropIndex,
			drawn: column.drawnPosition(dropIndex, dragKey),
		};
	}
	clearPreview() {
		this.insertMark?.clear();
		this.previewLane = null;
		this.previewIndex = -1;
	}
	/**
	 * End a lane reorder preview where the drop lands, and once the order
	 * written in this turn is laid out, glide each lane and band from the box
	 * it showed: where the preview was right nothing moves, the carried lane
	 * glides into its slot, and a cancelled or refused move glides back.
	 * @returns {void}
	 */
	landPreview() {
		this.settleLanding(this.holdLanding());
	}
	/**
	 * Hold the boxes a reorder preview painted, and drop its moves with
	 * transitions off (data-landing). The preview has moved each lane and band
	 * to the box the drop gives it, on a transform transition. Cleared under
	 * that transition, the moves would replay on top of the new order and
	 * carry every lane a slot past its place.
	 * @returns {Map<Element, DOMRect>} The painted boxes, for settleLanding.
	 */
	holdLanding() {
		const first = holdLanding(this, this.landingNodes());
		this.clearPreview();
		return first;
	}
	// Every lane, in every row, and every band: a reorder moves the rows the preview did not.
	landingNodes() {
		const nodes = [...this.columns()];
		const bands = this.groupsBox()?.children || [];
		const bandCount = bands.length;
		for (let index = 0; index < bandCount; index += 1) {
			nodes.push(bands[index]);
		}
		return nodes;
	}
	/**
	 * Glide every lane and band from the box a drop held, in the frame after
	 * the drop, and end the hold. State flushes on a microtask, so that frame
	 * sees the new order laid out before it paints. The glide is a carried lane
	 * or group's only landing: its drag is built with land: false, since a FLIP
	 * DragReorder measured at the drop would start from the old layout. A moved
	 * lane's head is focused first, where it is laid out, so a focus that
	 * scrolls the lanes to it does so before the glide measures.
	 * @param {Map<Element, DOMRect>|null} first - The boxes holdLanding held.
	 * @param {number} [durationMs] - The glide's clock. A group drop lands on the fold's.
	 * @returns {Promise<void>} Settles once the glide has started.
	 */
	async settleLanding(first, durationMs) {
		await this.nextFrame();
		const refocus = this.landingFocus === true;
		this.landingFocus = false;
		// A board taken off the page has no boxes to glide to: playLanding only ends the hold.
		const placed = this.isDisconnected !== true;
		if (placed && refocus) {
			this.onFocusColumnPending();
		}
		playLanding(this, this.landingNodes(), first, {
			durationMs,
			keyOf: landingBandKey,
		});
		if (placed) {
			this.playBandReach(first, durationMs);
		}
	}
	/**
	 * A band that lands at another width grows or closes from the width it
	 * showed, on the landing's clock: a run that lost or kept a leaving lane,
	 * or a group that opens from its rails. playFlip has lined up its left edge,
	 * and a stretched band takes its width from its margins, so the right edge
	 * rides on margin-right in either direction. The next landing's playFlip
	 * cancels this motion with its own (FLIP_ANIMATION_ID).
	 * @param {Map<Element, DOMRect>|null} first - The boxes holdLanding held.
	 * @param {number} [durationMs] - The landing's clock.
	 * @returns {void}
	 */
	playBandReach(first, durationMs) {
		if (!first || prefersReducedMotion() === true) {
			return;
		}
		const bands = this.groupsBox()?.children || [];
		const count = bands.length;
		for (let index = 0; index < count; index += 1) {
			const band = bands[index];
			const from = first.get(band);
			if (!from) {
				continue;
			}
			const reach = from.width - band.getBoundingClientRect().width;
			if (Math.abs(reach) < 1) {
				continue;
			}
			band.animate([
				{
					marginRight: `${-reach}px`,
				},
				{
					marginRight: '0px',
				},
			], {
				duration: durationMs ?? FLIP_MS,
				easing: FLIP_EASE,
				id: FLIP_ANIMATION_ID,
			});
		}
	}
	/**
	 * First frame of a card drag. Cancelable: preventDefault aborts the gesture
	 * before the insert bar or the preview is painted.
	 * @param {object} data - task-column:drag-move payload.
	 * @param {object|null} source - Origin column.
	 * @returns {boolean} Whether the gesture may continue.
	 */
	beginDragGesture(data, source) {
		if (this.dragGesture) {
			return true;
		}
		this.releaseGroupGrab();
		const label = data.label || '';
		const allowed = this.emit('task-board:drag-start', {
			id: data.id,
			label,
			from: source ? String(source.state.id) : '',
			clientX: data.clientX,
			clientY: data.clientY,
			index: data.index,
		}, {
			cancelable: true,
		});
		if (allowed === true) {
			this.dragGesture = String(data.id || '*');
			this.dragGestureLabel = label;
			return true;
		}
		return false;
	}
	/**
	 * Close the gesture the host was told had started. Cancel and end are
	 * notifications; the move already finished. The label is the one stored
	 * when the gesture started: drop and drag-cancel carry none.
	 * @param {object} data - Drop or drag-cancel payload.
	 * @param {string} eventName - task-board:drag-end or task-board:drag-cancel.
	 * @returns {void}
	 */
	finishDragGesture(data, eventName) {
		this.stopBoardPan();
		this.stopLaneScroll();
		if (!this.dragGesture) {
			return;
		}
		const label = this.dragGestureLabel || '';
		this.emit(eventName, {
			id: data?.id || this.dragGesture,
			label,
			from: data?.from,
			to: data?.to,
			clientX: data?.clientX,
			clientY: data?.clientY,
			index: data?.index,
			cancelled: eventName === 'task-board:drag-cancel',
		});
		this.dragGesture = '';
		this.dragGestureLabel = '';
		this.hideDragPreview();
	}
	/**
	 * Move the drag preview to the pointer. The preview is a manual popover:
	 * the top layer places it against the viewport, past the host's
	 * container-type and any ancestor transform, so a move writes one
	 * translate and reads no layout. The gesture's first move writes the
	 * words and the size, then shows it.
	 * @param {object} data - task-column:drag-move payload.
	 * @returns {void}
	 */
	paintDragPreview(data) {
		const preview = this.refs.preview;
		// A drag-move listener can end the gesture before this paint. A preview shown then would stay open with no gesture.
		if (!preview || !this.dragGesture) {
			return;
		}
		placeAt(preview, Number(data.clientX) - (Number(data.grabOffsetX) || 0), Number(data.clientY) - (Number(data.grabOffsetY) || 0));
		if (preview.matches(':popover-open')) {
			return;
		}
		const blockCount = this.dragBlock(data.id).length;
		const label = data.label || data.id || '';
		preview.textContent = blockCount > 1 ? fillText(this.state.words.dragPreviewCount, label, blockCount) : label;
		if (Number(data.width) > 0) {
			preview.style.width = `${data.width}px`;
		}
		if (Number(data.height) > 0) {
			preview.style.height = `${data.height}px`;
		}
		this.showSurfacePopover(preview);
	}
	hideDragPreview() {
		const preview = this.refs.preview;
		if (!preview) {
			return;
		}
		this.hideSurfacePopover(preview);
		preview.textContent = '';
	}
	previewAllowed(fromId, toId, cardId) {
		if (fromId === toId) {
			return true;
		}
		if (this.boardReadOnly()) {
			return false;
		}
		if (this.laneIsLocked(toId)) {
			return false;
		}
		const entry = this.findItem(cardId);
		const swimField = this.swimlaneField();
		if (swimField !== '' && this.rowIsLocked(String(entry?.[swimField] ?? '')) === true) {
			return false;
		}
		const rules = this.declaredRules();
		const block = this.dragBlock(cardId);
		if (block.length > 1) {
			const batchVerdict = evaluateBatch(this.blockMoves(block, toId), rules, this.state.lanes);
			return batchVerdict.allowed === true;
		}
		const verdict = evaluateMove({
			id: cardId,
			item: this.findItem(cardId),
			from: fromId,
			to: toId,
			kind: 'transfer',
		}, rules, this.state.lanes);
		return verdict.allowed === true;
	}
	handleCardDragCancel(domEvent) {
		const data = domEvent.detail?.data || {};
		const lanes = this.gestureLanes(domEvent, data);
		this.finishDragGesture({
			id: data.id,
			from: lanes.from,
			to: lanes.to,
			clientX: data.clientX,
			clientY: data.clientY,
			index: data.index,
		}, 'task-board:drag-cancel');
		this.clearPreview();
	}
	handleCardDragMove(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		this.feedBoardPan(data.clientX, data.clientY);
		const source = this.columnFromEvent(domEvent);
		if (!source) {
			this.clearPreview();
			return;
		}
		if (this.beginDragGesture(data, source) !== true) {
			this.stopBoardPan();
			this.stopLaneScroll();
			source.drag?.cancel();
			return;
		}
		// The preview moves after the aim. The aim reads lane boxes and scroll, and a read after the preview's write would recalc style for it.
		this.aimCardDrag(data, source);
		this.paintDragPreview(data);
	}
	/**
	 * One move of a card drag: the lane under the pointer, the drop slot in
	 * it, task-board:drag-move, and the insert mark. Every way out leaves the
	 * preview to the caller.
	 * @param {object} data - task-column:drag-move payload.
	 * @param {object} source - Origin column.
	 * @returns {void}
	 */
	aimCardDrag(data, source) {
		const dest = this.columnAtPoint(data.clientX, data.clientY);
		this.feedLaneScroll(dest, data.clientX, data.clientY);
		if (!dest) {
			this.emit('task-board:drag-move', {
				id: data.id,
				label: data.label || '',
				from: String(source.state.id),
				to: '',
				clientX: data.clientX,
				clientY: data.clientY,
				index: data.index,
			});
			this.clearPreview();
			return;
		}
		const fromId = String(source.state.id);
		const toId = String(dest.state.id);
		if (dest !== source && this.previewAllowed(fromId, toId, data.id) !== true) {
			this.clearPreview();
			return;
		}
		if (dest !== source && this.rowIsLocked(String(dest.state?.swimlaneId ?? '')) === true) {
			this.clearPreview();
			return;
		}
		if (this.previewLane !== dest) {
			this.previewLane = dest;
		}
		const liveIndex = Number.isFinite(data.index) ? data.index : 0;
		let openAt = liveIndex;
		let markAt = liveIndex;
		if (dest !== source) {
			const slot = this.laneDropSlot(dest, data.clientY);
			openAt = slot.index;
			markAt = slot.drawn;
		}
		this.previewIndex = openAt;
		const extent = Number(data.extent) || 0;
		const payload = {
			host: dest,
			axis: 'block',
			extent,
			rows: dest.rowElements(),
			list: dest.refs?.list,
			grow: dest !== source,
			openAt: markAt,
		};
		const pointerY = Number(data.clientY);
		if (Number.isFinite(pointerY)) {
			const space = scrollBox(scrollRootOf(dest));
			payload.lineStart = toContent(0, pointerY, space).y;
		}
		const fromIndex = source.drag?.dragFrom;
		const originStarts = source.slotStarts;
		if (isArray(originStarts) && fromIndex >= 0 && fromIndex < originStarts.length) {
			payload.originStart = originStarts[fromIndex];
			payload.originExtent = extent;
		}
		if (dest === source) {
			payload.shift = false;
		} else {
			payload.source = {
				host: source,
				rows: source.rowElements(),
				closeAt: source.drag.dragIndex,
				list: source.refs?.list,
			};
		}
		this.emit('task-board:drag-move', {
			id: data.id,
			label: data.label || '',
			from: fromId,
			to: toId,
			clientX: data.clientX,
			clientY: data.clientY,
			index: openAt,
		});
		this.insertMark.show(payload);
	}
	/**
	 * Place `entry` at `destIndex` among items that already share its lane.
	 * Call after the lane field is written. Does not notify — writeMaster does.
	 * @param {object} entry - The moved item (already stamped to the dest lane).
	 * @param {number} destIndex - Index among dest-lane members.
	 * @returns {Array<object>} Next master contents.
	 */
	masterWithItemAtLaneIndex(entry, destIndex) {
		const items = isArray(this.state.items) ? this.state.items : [];
		const laneField = this.laneField();
		const laneId = String(entry[laneField] ?? '');
		const swimScope = this.swimlaneField() === '' ? undefined : String(entry[this.swimlaneField()] ?? '');
		const next = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (items[index] !== entry) {
				next.push(items[index]);
			}
		}
		const slot = Number.isFinite(destIndex) && destIndex > 0 ? destIndex : 0;
		let seen = 0;
		let insertAt = next.length;
		const nextCount = next.length;
		for (let index = 0; index < nextCount; index += 1) {
			if (this.cellHolds(next[index], laneId, swimScope) !== true) {
				continue;
			}
			if (seen === slot) {
				insertAt = index;
				break;
			}
			seen += 1;
		}
		next.splice(insertAt, 0, entry);
		return next;
	}
	handleLaneDrop(domEvent) {
		const data = domEvent.detail?.data;
		if (!data?.id) {
			this.finishDragGesture(data || {}, 'task-board:drag-end');
			return;
		}
		const lanes = this.gestureLanes(domEvent, data);
		const source = lanes.source;
		const dest = lanes.dest;
		this.finishDragGesture({
			id: data.id,
			from: lanes.from,
			to: lanes.to,
			clientX: data.clientX,
			clientY: data.clientY,
			index: data.to,
		}, 'task-board:drag-end');
		if (!source) {
			return;
		}
		if (!dest) {
			this.syncLanes();
			return;
		}
		const block = this.dragBlock(data.id);
		if (block.length > 1) {
			if (dest === source && Number(data.from) === Number(data.to)) {
				this.clearPreview();
				return;
			}
			let blockIndex = Number(data.to);
			if (dest !== source) {
				blockIndex = this.previewLane === dest && this.previewIndex >= 0 ? this.previewIndex : this.dropIndexInLane(dest, data.clientY);
			}
			this.placeBlock(block, data.id, dest.state.id, blockIndex, dest.state.swimlaneId);
			return;
		}
		if (dest.state.locked === true) {
			this.refuseLocked({
				id: data.id,
				item: this.findItem(data.id),
				from: String(source.state.id),
				to: String(dest.state.id),
				kind: dest === source ? 'reorder' : 'transfer',
			}, 'refuseColumnLocked');
			return;
		}
		if (dest === source) {
			if (Number(data.from) === Number(data.to)) {
				this.clearPreview();
				return;
			}
			if (!this.allowMove({
				id: data.id,
				item: this.findItem(data.id),
				from: String(source.state.id),
				to: String(source.state.id),
				kind: 'reorder',
			})) {
				return;
			}
			const ordered = isArray(data.items) ? data.items : (source.state.items || []);
			this.applyLaneOrder(source.state.id, ordered, source.state.swimlaneId);
			this.commitMove({
				id: data.id,
				to: source.state.id,
				kind: 'reorder',
			});
			return;
		}
		/*
		 * The painted previewIndex is the drop slot. Recomputing from
		 * pointerup Y (or a live measure after the snapshot) is how land
		 * diverges from the bar.
		 */
		const destIndex = this.previewLane === dest && this.previewIndex >= 0 ? this.previewIndex : this.dropIndexInLane(dest, data.clientY);
		this.placeCard(data.id, dest.state.id, destIndex, dest.state.swimlaneId);
	}
	/**
	 * One mutation for pointer transfer and keyboard drop. In-lane pointer
	 * reorder still goes through applyLaneOrder because the column has already
	 * spliced its view.
	 * @param {string} id - Card identity.
	 * @param {string} destLaneId - Destination lane.
	 * @param {number} destIndex - Index among dest-lane members.
	 * @param {string} [destSwimlaneId] - Destination swimlane. Omitted when the board has no swimlane field.
	 * @returns {boolean} Whether the move landed.
	 */
	placeCard(id, destLaneId, destIndex, destSwimlaneId) {
		const block = this.dragBlock(id);
		if (block.length > 1) {
			return this.placeBlock(block, id, destLaneId, destIndex, destSwimlaneId);
		}
		const entry = this.findItem(id);
		if (!entry) {
			return false;
		}
		const laneField = this.laneField();
		const swimField = this.swimlaneField();
		const from = String(entry[laneField] ?? '');
		const to = String(destLaneId);
		const fromSwim = swimField === '' ? '' : String(entry[swimField] ?? '');
		const toSwim = swimField === '' ? '' : String(destSwimlaneId ?? fromSwim);
		const sameCell = from === to && (swimField === '' || fromSwim === toSwim);
		const kind = sameCell ? 'reorder' : 'transfer';
		if (this.laneIsLocked(to)) {
			this.refuseLocked({
				id,
				item: entry,
				from,
				to,
				kind,
			}, 'refuseColumnLocked');
			return false;
		}
		if (swimField !== '' && (this.rowIsLocked(fromSwim) === true || this.rowIsLocked(toSwim) === true)) {
			this.refuseLocked({
				id,
				item: entry,
				from,
				to,
				kind,
			}, 'refuseRowLocked');
			return false;
		}
		const move = {
			id,
			item: entry,
			from,
			to,
			kind,
		};
		if (swimField !== '') {
			move.swimlaneFrom = fromSwim;
			move.swimlaneTo = toSwim;
		}
		if (!this.allowMove(move)) {
			return false;
		}
		if (sameCell) {
			const ordered = this.laneMembers(to, swimField === '' ? undefined : toSwim);
			const next = [];
			const count = ordered.length;
			for (let index = 0; index < count; index += 1) {
				if (ordered[index] !== entry) {
					next.push(ordered[index]);
				}
			}
			const slot = Number.isFinite(destIndex) && destIndex > 0 ? Math.min(destIndex, next.length) : 0;
			next.splice(slot, 0, entry);
			this.applyLaneOrder(to, next, swimField === '' ? undefined : toSwim);
		} else {
			entry[laneField] = to;
			if (swimField !== '') {
				entry[swimField] = toSwim;
			}
			this.writeMaster(this.masterWithItemAtLaneIndex(entry, destIndex));
		}
		const command = {
			id,
			from,
			to,
			kind,
		};
		if (swimField !== '') {
			command.swimlaneFrom = fromSwim;
			command.swimlaneTo = toSwim;
		}
		this.commitMove(command);
		this.focusId = id;
		this.setTimeout(this.onFocusPending, 0);
		return true;
	}
	/**
	 * Move a whole painted selection in one command.
	 *
	 * Order in the target is master order. The gate runs once per card against
	 * projected occupancy; any refusal moves nothing. History records the
	 * block as one step, so one undo puts every card back.
	 * @param {Array<object>} block - Cards that move, master order.
	 * @param {string} draggedId - Card under the pointer.
	 * @param {string} destLaneId - Destination lane.
	 * @param {number} destIndex - Slot with the dragged card already removed.
	 * @returns {boolean} Whether the block landed.
	 */
	placeBlock(block, draggedId, destLaneId, destIndex, destSwimlaneId) {
		const dragged = this.findItem(draggedId);
		if (!dragged || !isArray(block) || block.length === 0) {
			return false;
		}
		const laneField = this.laneField();
		const swimField = this.swimlaneField();
		const to = String(destLaneId);
		const from = String(dragged[laneField] ?? '');
		const toSwim = swimField === '' ? undefined : String(destSwimlaneId ?? dragged[swimField] ?? '');
		if (this.laneIsLocked(to)) {
			this.refuseLocked({
				id: draggedId,
				item: dragged,
				from,
				to,
				kind: from === to ? 'reorder' : 'transfer',
			}, 'refuseColumnLocked');
			return false;
		}
		if (this.blockTouchesLockedRow(block, toSwim) === true) {
			this.refuseLocked({
				id: draggedId,
				item: dragged,
				from,
				to,
				kind: from === to ? 'reorder' : 'transfer',
			}, 'refuseRowLocked');
			return false;
		}
		const moves = this.blockMoves(block, to);
		if (this.allowBatch(moves) !== true) {
			return false;
		}
		const order = laneOrderWithBlock(this.laneMembers(to, toSwim), block, dragged, destIndex);
		let crosses = false;
		const blockCount = block.length;
		for (let index = 0; index < blockCount; index += 1) {
			const entry = block[index];
			if (String(entry[laneField] ?? '') !== to) {
				crosses = true;
			}
			if (swimField !== '' && String(entry[swimField] ?? '') !== toSwim) {
				crosses = true;
			}
			entry[laneField] = to;
			if (swimField !== '') {
				entry[swimField] = toSwim;
			}
		}
		this.applyLaneOrder(to, order, toSwim);
		const ids = [];
		const key = this.dataKey();
		for (let index = 0; index < blockCount; index += 1) {
			ids.push(itemKey(block[index], key));
		}
		this.commitMove({
			id: draggedId,
			from,
			to,
			kind: crosses ? 'transfer' : 'reorder',
			count: blockCount,
			ids,
		});
		this.focusId = draggedId;
		this.setTimeout(this.onFocusPending, 0);
		return true;
	}
	/*
	 * A new id continues past the highest card-N or column-N in the list. A
	 * restored board already holds those ids; a counter that started at 0 gave
	 * the next new card the first card's id, and the board focused, selected,
	 * edited and deleted that card instead.
	 */
	nextCardId(items = this.state.items) {
		const key = this.dataKey();
		const serial = nextSerial('card', items, (item) => {
			return itemKey(item, key);
		}, this.cardSerial);
		this.cardSerial = serial;
		return `card-${serial}`;
	}
	nextColumnId(columns = this.state.columns) {
		const serial = nextSerial('column', columns, laneIdOf, this.columnSerial);
		this.columnSerial = serial;
		return `column-${serial}`;
	}
	/*
	 * A board saved before ids continued past the restored ones can hold two
	 * cards, or two columns, with one id. The later one gets a fresh id, so each
	 * selects, edits and deletes alone. A column's cards name it by id, so cards
	 * filed under a repeated column id stay with the first column.
	 */
	uniqueCardIds(items) {
		const key = this.dataKey();
		const seen = new Set();
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			if (!hasValue(item?.[key]) || item[key] === '') {
				continue;
			}
			if (seen.has(String(item[key]))) {
				item[key] = this.nextCardId(items);
			}
			seen.add(String(item[key]));
		}
		return items;
	}
	uniqueColumnIds(columns) {
		const seen = new Set();
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			if (column && seen.has(laneIdOf(column, index))) {
				column.id = this.nextColumnId(columns);
			}
			seen.add(laneIdOf(column, index));
		}
		return columns;
	}
	addCard(item, laneId, index) {
		const laneField = this.laneField();
		const key = this.dataKey();
		const raw = item && typeof item === 'object' ? {
			...item,
		} : {};
		if (!raw[key]) {
			raw[key] = this.nextCardId();
		}
		raw[laneField] = String(laneId);
		stampCreated(raw, Date.now());
		const id = itemKey(raw, key);
		const dest = String(laneId);
		if (this.laneIsLocked(dest)) {
			this.refuseLocked({
				id,
				item: raw,
				from: '',
				to: dest,
				kind: 'card-create',
			}, 'refuseColumnLocked');
			return null;
		}
		const rowField = this.swimlaneField();
		if (rowField !== '' && this.rowIsLocked(String(raw[rowField] ?? '')) === true) {
			this.refuseLocked({
				id,
				item: raw,
				from: '',
				to: dest,
				kind: 'card-create',
			}, 'refuseRowLocked');
			return null;
		}
		const move = {
			id,
			item: raw,
			from: '',
			to: dest,
			kind: 'card-create',
		};
		if (!this.allowMove(move)) {
			return null;
		}
		const next = copyRawItems(this.state.items);
		const swimArg = this.swimlaneField() === '' ? undefined : String(raw[this.swimlaneField()] ?? '');
		const members = this.laneMembers(dest, swimArg);
		const slot = Number.isFinite(index) ? Math.max(0, Math.min(index, members.length)) : members.length;
		const insertAt = this.masterIndexForLaneSlot(dest, slot, swimArg);
		next.splice(insertAt, 0, raw);
		this.writeMaster(next);
		this.commitMove(move);
		this.focusId = id;
		this.setTimeout(this.onFocusPending, 0);
		return raw;
	}
	/**
	 * A card record without its identity or its created time, so a copy
	 * receives a new id and is stamped as it is made. Arrays are copied; a
	 * later edit of the copy does not rewrite the source.
	 * @param {object} entry - The card to copy.
	 * @returns {object} The copy.
	 */
	cardCopy(entry) {
		const copy = {};
		const key = this.dataKey();
		const names = Object.keys(entry);
		const count = names.length;
		for (let index = 0; index < count; index += 1) {
			const field = names[index];
			if (field === key || field === 'createdAt') {
				continue;
			}
			const value = entry[field];
			copy[field] = isArray(value) ? value.slice() : value;
		}
		return copy;
	}
	/**
	 * Copy a card into the next slot of its own column. The copy takes a new
	 * id and goes through the same gate as adding a card, so one undo removes it.
	 * @param {string} id - The card to copy.
	 * @returns {object|null} The copy, or null when the gate refuses.
	 */
	duplicateCard(id) {
		const entry = this.findItem(id);
		if (!entry) {
			return null;
		}
		const laneId = String(entry[this.laneField()] ?? '');
		const swimField = this.swimlaneField();
		const swimlaneId = swimField === '' ? undefined : String(entry[swimField] ?? '');
		const members = this.laneMembers(laneId, swimlaneId);
		let slot = members.length;
		const count = members.length;
		for (let index = 0; index < count; index += 1) {
			if (members[index] === entry) {
				slot = index + 1;
				break;
			}
		}
		return this.addCard(this.cardCopy(entry), laneId, slot);
	}
	masterIndexForLaneSlot(laneId, slot, swimlaneId) {
		const items = isArray(this.state.items) ? this.state.items : [];
		const needle = String(laneId);
		let seen = 0;
		let lastLaneIndex = -1;
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const entry = items[index];
			if (this.cellHolds(entry, needle, swimlaneId) !== true) {
				continue;
			}
			if (seen === slot) {
				return index;
			}
			lastLaneIndex = index;
			seen += 1;
		}
		if (lastLaneIndex >= 0) {
			return lastLaneIndex + 1;
		}
		return count;
	}
	updateCard(id, patch) {
		const entry = this.findItem(id);
		if (!entry || !patch || typeof patch !== 'object') {
			return false;
		}
		const laneField = this.laneField();
		const from = String(entry[laneField] ?? '');
		const to = patch[laneField] === undefined ? from : String(patch[laneField]);
		if (this.laneIsLocked(from) || this.laneIsLocked(to)) {
			this.refuseLocked({
				id,
				item: entry,
				from,
				to,
				kind: 'card-update',
				patch,
			}, 'refuseColumnLocked');
			return false;
		}
		const swimField = this.swimlaneField();
		if (swimField !== '') {
			const fromSwim = String(entry[swimField] ?? '');
			const toSwim = patch[swimField] === undefined ? fromSwim : String(patch[swimField]);
			if (this.rowIsLocked(fromSwim) === true || this.rowIsLocked(toSwim) === true) {
				this.refuseLocked({
					id,
					item: entry,
					from,
					to,
					kind: 'card-update',
					patch,
				}, 'refuseRowLocked');
				return false;
			}
		}
		const move = {
			id,
			item: entry,
			from,
			to,
			kind: 'card-update',
			patch,
		};
		if (!this.allowMove(move)) {
			return false;
		}
		const keys = Object.keys(patch);
		const keyCount = keys.length;
		for (let index = 0; index < keyCount; index += 1) {
			const field = keys[index];
			if (field === 'id') {
				continue;
			}
			entry[field] = patch[field];
		}
		this.stateBus?.notify('items');
		this.syncLanes();
		this.retouchCard(id);
		this.commitMove(move);
		return true;
	}
	retouchCard(id) {
		const entry = this.findItem(id);
		const card = this.cardById(id);
		if (!card || !entry) {
			return;
		}
		card.assignState(entry);
	}
	/*
	 * Push a descriptor edit into every painted host of that column: a
	 * swimlane grid repeats the column in each row, and only the first row
	 * used to be retouched. Collapse stays per cell, so it is left to the
	 * lane rebuild.
	 */
	retouchColumn(id) {
		const index = this.columnIndexOf(id);
		if (index < 0) {
			return;
		}
		const descriptor = this.state.columns[index];
		const limit = wipLimitFor(this.mergedWipLimits(), id);
		const needle = String(id);
		const hosts = this.columns();
		const hostCount = hosts.length;
		for (let hostIndex = 0; hostIndex < hostCount; hostIndex += 1) {
			const host = hosts[hostIndex];
			if (String(host.state?.id) !== needle) {
				continue;
			}
			host.assignState({
				label: descriptor.label,
				description: descriptor.description || '',
				priority: descriptor.priority || '',
				tags: isArray(descriptor.tags) ? descriptor.tags : [],
				assignee: assigneeItems(descriptor.assignee),
				locked: descriptor.locked === true,
				wipLimit: limit >= 0 ? limit : null,
			});
		}
	}
	retouchHistory(command) {
		if (!command) {
			return;
		}
		if (command.bag === 'group') {
			const parts = isArray(command.parts) ? command.parts : [];
			const partCount = parts.length;
			for (let partIndex = 0; partIndex < partCount; partIndex += 1) {
				this.retouchHistory(parts[partIndex]);
			}
			return;
		}
		// A group's membership paints through the lane sync: there is no host to retouch.
		if (command.bag === 'groups') {
			return;
		}
		if (command.bag === 'swimlanes') {
			const swimChanges = isArray(command.changes) ? command.changes : [];
			const swimCount = swimChanges.length;
			for (let swimIndex = 0; swimIndex < swimCount; swimIndex += 1) {
				const row = swimChanges[swimIndex].item;
				if (row) {
					this.retouchSwimlane(swimlaneIdOf(row, swimIndex));
				}
			}
			return;
		}
		if (!isArray(command.changes)) {
			return;
		}
		const count = command.changes.length;
		const key = this.dataKey();
		const usedBag = command.bag === 'columns' ? 'columns' : 'items';
		for (let index = 0; index < count; index += 1) {
			const entry = command.changes[index].item;
			if (!entry) {
				continue;
			}
			if (usedBag === 'columns') {
				this.retouchColumn(String(entry.id || ''));
				continue;
			}
			this.retouchCard(itemKey(entry, key));
		}
	}
	/**
	 * Delete one card. One card and many take the one path: removeCards.
	 * @param {string} id - Card identity.
	 * @returns {boolean} Whether the card left.
	 */
	removeCard(id) {
		return this.removeCards([id]);
	}
	/**
	 * Delete cards as one gated, undoable step: one cancelable task-board:card-delete (it names every id once
	 * more than one goes), one history command, one change. A card in a locked lane or row stays and is
	 * reported; the rest go. Nothing goes while the gate refuses.
	 * @param {Array<string>} ids - Card identities.
	 * @returns {boolean} Whether any card left.
	 */
	removeCards(ids) {
		const laneField = this.laneField();
		const swimField = this.swimlaneField();
		const key = this.dataKey();
		const doomed = [];
		let refusal = null;
		const idCount = isArray(ids) ? ids.length : 0;
		for (let index = 0; index < idCount; index += 1) {
			const id = String(ids[index]);
			const entry = this.findItem(id);
			if (!entry) {
				continue;
			}
			const from = String(entry[laneField] ?? '');
			const locked = {
				id,
				item: entry,
				from,
				to: from,
				kind: 'card-delete',
			};
			if (this.laneIsLocked(from)) {
				refusal ??= [locked, 'refuseColumnLocked'];
			} else if (swimField !== '' && this.rowIsLocked(String(entry[swimField] ?? '')) === true) {
				refusal ??= [locked, 'refuseRowLocked'];
			} else {
				doomed.push(locked);
			}
		}
		if (doomed.length === 0) {
			if (refusal) {
				this.refuseLocked(refusal[0], refusal[1]);
			}
			return false;
		}
		const move = {
			...doomed[0],
		};
		const doomedIds = [];
		const doomedEntries = new Set();
		const doomedCount = doomed.length;
		for (let index = 0; index < doomedCount; index += 1) {
			doomedIds.push(doomed[index].id);
			doomedEntries.add(doomed[index].item);
		}
		if (doomedCount > 1) {
			move.ids = doomedIds;
			move.count = doomedCount;
		}
		if (!this.allowMove(move)) {
			return false;
		}
		const gone = new Set(doomedIds);
		const next = [];
		const items = copyRawItems(this.state.items);
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (!doomedEntries.has(items[index]) && !gone.has(itemKey(items[index], key))) {
				next.push(items[index]);
			}
		}
		for (let index = 0; index < doomedCount; index += 1) {
			if (this.cardGrab.holds(doomedIds[index])) {
				this.cardGrab.clear();
				this.clearPreview();
				break;
			}
		}
		this.writeMaster(next);
		this.commitMove(move);
		return true;
	}
	addColumn(column, index) {
		const raw = column && typeof column === 'object' ? {
			...column,
		} : {};
		if (!raw.id) {
			raw.id = this.nextColumnId();
		}
		stampCreated(raw, Date.now());
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const slot = Number.isFinite(index) ? Math.max(0, Math.min(index, columns.length)) : columns.length;
		const move = {
			id: String(raw.id),
			item: raw,
			from: '',
			to: String(raw.id),
			kind: 'column-create',
			fromIndex: slot,
			toIndex: slot,
		};
		if (!this.allowMove(move, 'columns')) {
			return null;
		}
		const next = copyRawItems(columns);
		next.splice(slot, 0, raw);
		this.writeColumns(next);
		this.commitMove(move, 'columns');
		return raw;
	}
	/**
	 * The toolbar's Add column. With createInEditor, the column editor opens
	 * on a draft and Create adds it. Otherwise the column is added at the end
	 * and its title opens. A board without columnAddable, or a read-only
	 * board, adds nothing. A cancelable task-board:column-add goes first, so an
	 * app that adds its own way prevents it and the board adds nothing.
	 * @returns {object|null} The new column, or null when the editor opened or the add was refused.
	 */
	addList() {
		if (this.state.columnAddable !== true || this.boardReadOnly()) {
			return null;
		}
		const adding = this.emit('task-board:column-add', {}, {
			cancelable: true,
		});
		if (adding === false) {
			return null;
		}
		if (this.state.createInEditor !== false) {
			this.openColumnCreate();
			return null;
		}
		const column = this.addColumn({
			label: this.state.words.newList,
		});
		if (!column) {
			return null;
		}
		this.keepColumnPicked(column.id);
		this.pendingColumnEdit = String(column.id);
		this.columnEditRetry = 0;
		this.setTimeout(this.openNewColumnTitle, 0);
		return column;
	}
	handleAddList() {
		this.addList();
	}
	/*
	 * A lane filter in force shows only the picked lanes, so a lane the user
	 * has just made joins the picks instead of vanishing as it lands. Select
	 * all picks every lane, which would otherwise hide each new one.
	 */
	keepColumnPicked(id) {
		if (this.columnPickKeeps(id) === true) {
			return;
		}
		this.setColumnFilter([
			...this.state.columnFilter,
			String(id),
		]);
	}
	/**
	 * Open the title of the column addList just created. The lane paints a
	 * frame after the add, so this waits, a bounded number of times.
	 * @param {object} [component] - The board, when a timer calls this.
	 * @returns {void}
	 */
	openNewColumnTitle(component) {
		const board = component || this;
		const id = board.pendingColumnEdit;
		if (!id) {
			return;
		}
		const column = board.columnById(id);
		if (column?.refs.inplace) {
			board.pendingColumnEdit = '';
			board.columnEditRetry = 0;
			column.beginEdit('label');
			return;
		}
		if (board.columnEditRetry < FOCUS_RETRY_FRAMES) {
			board.columnEditRetry += 1;
			board.setTimeout(board.openNewColumnTitle, 0);
			return;
		}
		board.pendingColumnEdit = '';
		board.columnEditRetry = 0;
	}
	// Add column leads the toolbar while column adding is on and the board can change.
	hideAddColumn() {
		return this.state.columnAddable !== true || this.boardReadOnly() === true;
	}
	updateColumn(id, patch) {
		const index = this.columnIndexOf(id);
		if (index < 0 || !patch || typeof patch !== 'object') {
			return false;
		}
		const columns = this.state.columns;
		const column = columns[index];
		if (column.locked === true && patch.locked !== false) {
			this.refuseLocked({
				id,
				item: column,
				from: String(id),
				to: String(id),
				kind: 'column-update',
				patch,
			}, 'refuseColumnLocked');
			return false;
		}
		const move = {
			id: String(id),
			item: column,
			from: String(id),
			to: String(id),
			kind: 'column-update',
			patch,
		};
		if (!this.allowMove(move, 'columns')) {
			return false;
		}
		const keys = Object.keys(patch);
		const keyCount = keys.length;
		for (let fieldIndex = 0; fieldIndex < keyCount; fieldIndex += 1) {
			const field = keys[fieldIndex];
			if (field === 'id') {
				continue;
			}
			column[field] = patch[field];
		}
		this.stateBus?.notify('columns');
		this.syncLanes();
		this.retouchColumn(id);
		this.commitMove(move, 'columns');
		return true;
	}
	/**
	 * Write fields on one swimlane descriptor. One undo step in the swimlanes
	 * bag. A read-only board refuses. A locked row refuses every patch except
	 * one that only sets locked to false. No descriptor returns false.
	 * task-board:swimlane-update can cancel it. A landed edit emits
	 * task-board:change with kind swimlane-update.
	 * @param {string} id - Swimlane id.
	 * @param {object} patch - Fields to write. id is left as it is.
	 * @returns {boolean} Whether the descriptor changed.
	 */
	updateSwimlane(id, patch) {
		const index = this.swimlaneIndexOf(id);
		if (index < 0 || !patch || typeof patch !== 'object') {
			return false;
		}
		const row = this.state.swimlanes[index];
		if (row.locked === true && patchOnlyUnlocks(patch) !== true) {
			this.refuseLocked({
				id: String(id),
				item: row,
				from: String(id),
				to: String(id),
				kind: 'swimlane-update',
				patch,
			}, 'refuseRowLocked');
			return false;
		}
		const move = {
			id: String(id),
			item: row,
			from: String(id),
			to: String(id),
			kind: 'swimlane-update',
			patch,
		};
		if (this.allowMove(move, 'swimlanes') !== true) {
			return false;
		}
		const keys = Object.keys(patch);
		const keyCount = keys.length;
		for (let fieldIndex = 0; fieldIndex < keyCount; fieldIndex += 1) {
			const field = keys[fieldIndex];
			if (field === 'id') {
				continue;
			}
			row[field] = patch[field];
		}
		this.stateBus?.notify('swimlanes');
		this.syncLanes();
		this.retouchSwimlane(id);
		this.commitMove(move, 'swimlanes');
		return true;
	}
	/**
	 * How many master cards sit in this lane, in every swimlane.
	 * @param {*} id - Lane id.
	 * @returns {number} Card count.
	 */
	laneCardCount(id) {
		const items = isArray(this.state.items) ? this.state.items : [];
		const laneField = this.laneField();
		const needle = String(id);
		let total = 0;
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (String(items[index]?.[laneField] ?? '') === needle) {
				total += 1;
			}
		}
		return total;
	}
	/**
	 * The cards of one removed row leave with that row. One group command
	 * restores the list and those cards. `listPart.bag` is `columns` or `swimlanes`.
	 * @param {object} move - The delete the gate already allowed.
	 * @param {{bag: string, list: Array, fields: Array<string>}} listPart - That list's bag, captured beside the cards.
	 * @param {Array} nextList - That list with the row already removed.
	 * @param {string} field - The card field that names the row.
	 * @param {string|Array<string>} needle - The row id, or ids, the cards must match.
	 * @returns {void}
	 */
	commitListedRemoval(move, listPart, nextList, field, needle) {
		const needles = isArray(needle) ? needle : [needle];
		this.history.beginGroup([
			listPart,
			{
				bag: 'items',
				list: this.state.items,
				fields: this.trackedFields(),
			},
		]);
		this.pendingBag = 'group';
		const items = copyRawItems(this.state.items);
		const kept = [];
		const removedIds = [];
		const itemCount = items.length;
		const key = this.dataKey();
		for (let itemIndex = 0; itemIndex < itemCount; itemIndex += 1) {
			const entry = items[itemIndex];
			if (needles.includes(String(entry?.[field] ?? ''))) {
				removedIds.push(itemKey(entry, key));
				continue;
			}
			kept.push(entry);
		}
		const removedCount = removedIds.length;
		for (let removedIndex = 0; removedIndex < removedCount; removedIndex += 1) {
			if (this.cardGrab.holds(removedIds[removedIndex]) === true) {
				this.cardGrab.clear();
				this.clearPreview();
				break;
			}
		}
		this.selection.prune(kept, key);
		if (listPart.bag === 'columns') {
			this.writeColumns(nextList);
		} else {
			this.writeSwimlanes(nextList);
		}
		this.writeMaster(kept);
		this.commitMove(move, 'group');
	}
	/**
	 * Delete one lane. One lane and many take the one path: removeColumns.
	 * @param {string} id - Column id.
	 * @returns {boolean} Whether the lane left.
	 */
	removeColumn(id) {
		return this.removeColumns([id]);
	}
	/**
	 * Delete lanes with their cards as one gated, undoable step: one cancelable task-board:column-delete (it
	 * names every id once more than one goes). A locked lane stays and is reported; the rest go.
	 * @param {Array<string>} ids - Column ids.
	 * @returns {boolean} Whether any lane left.
	 */
	removeColumns(ids) {
		const columns = this.state.columns;
		const doomed = [];
		let refusal = null;
		const idCount = isArray(ids) ? ids.length : 0;
		for (let position = 0; position < idCount; position += 1) {
			const id = String(ids[position]);
			const index = this.columnIndexOf(id);
			if (index < 0) {
				continue;
			}
			const column = columns[index];
			const entry = {
				id,
				item: column,
				from: id,
				to: id,
				kind: 'column-delete',
				fromIndex: index,
				toIndex: index,
			};
			if (column.locked === true) {
				refusal ??= entry;
			} else {
				doomed.push(entry);
			}
		}
		if (doomed.length === 0) {
			if (refusal) {
				this.refuseLocked({
					id: refusal.id,
					item: refusal.item,
					from: refusal.from,
					to: refusal.to,
					kind: refusal.kind,
				}, 'refuseColumnLockedRemove');
			}
			return false;
		}
		const move = {
			...doomed[0],
		};
		const needles = [];
		const doomedCount = doomed.length;
		for (let index = 0; index < doomedCount; index += 1) {
			needles.push(doomed[index].id);
		}
		if (doomedCount > 1) {
			move.ids = needles;
			move.count = doomedCount;
		}
		if (!this.allowMove(move, 'columns')) {
			return false;
		}
		const nextColumns = copyRawItems(columns);
		let cardTotal = 0;
		// Highest index first, so each splice leaves the rest where they were.
		const byIndexDescending = doomed.slice().sort(compareIndexDescending);
		for (let index = 0; index < doomedCount; index += 1) {
			const entry = byIndexDescending[index];
			this.forgetLaneSlots(entry.id, 'lane');
			cardTotal += this.laneCardCount(entry.id);
			nextColumns.splice(entry.fromIndex, 1);
		}
		this.dropColumnSelection(needles);
		if (cardTotal > 0) {
			this.commitListedRemoval(move, {
				bag: 'columns',
				list: this.state.columns,
				fields: this.trackedColumnFields(),
			}, nextColumns, this.laneField(), needles);
			return true;
		}
		this.writeColumns(nextColumns);
		this.commitMove(move, 'columns');
		return true;
	}
	/**
	 * How many master cards sit in this swimlane.
	 * @param {*} id - Swimlane id. '' counts the unassigned row.
	 * @returns {number} Card count.
	 */
	swimlaneCardCount(id) {
		const field = this.swimlaneField();
		if (field === '') {
			return 0;
		}
		const items = isArray(this.state.items) ? this.state.items : [];
		const needle = String(id ?? '');
		let total = 0;
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (String(items[index]?.[field] ?? '') === needle) {
				total += 1;
			}
		}
		return total;
	}
	/**
	 * Remove one swimlane descriptor and every card in that row. One undo step.
	 * A locked row refuses. No descriptor returns false. A landed delete emits
	 * task-board:change with kind swimlane-delete. task-board:swimlane-delete
	 * can cancel it.
	 * @param {string} id - Swimlane id.
	 * @returns {boolean} Whether the row was removed.
	 */
	removeSwimlane(id) {
		const index = this.swimlaneIndexOf(id);
		if (index < 0) {
			return false;
		}
		const list = this.state.swimlanes;
		const row = list[index];
		if (row.locked === true) {
			this.refuseLocked({
				id: String(id),
				item: row,
				from: String(id),
				to: String(id),
				kind: 'swimlane-delete',
			}, 'refuseRowLockedRemove');
			return false;
		}
		const move = {
			id: String(id),
			item: row,
			from: String(id),
			to: String(id),
			kind: 'swimlane-delete',
			fromIndex: index,
			toIndex: index,
		};
		if (this.allowMove(move, 'swimlanes') !== true) {
			return false;
		}
		const nextRows = copyRawItems(list);
		nextRows.splice(index, 1);
		this.rowQueries.delete(String(id ?? ''));
		this.rowTagPicks.delete(String(id ?? ''));
		this.forgetLaneSlots(String(id ?? ''), 'row');
		if (this.swimlaneCardCount(id) > 0) {
			this.commitListedRemoval(move, {
				bag: 'swimlanes',
				list: this.state.swimlanes,
				fields: this.trackedSwimlaneFields(),
			}, nextRows, this.swimlaneField(), String(id ?? ''));
			return true;
		}
		this.writeSwimlanes(nextRows);
		this.commitMove(move, 'swimlanes');
		return true;
	}
	/**
	 * Push a swimlane edit onto the painted row.
	 * @param {string} id - Swimlane id.
	 * @returns {void}
	 */
	retouchSwimlane(id) {
		const row = this.swimlaneDescriptor(id);
		const host = this.paintedSwimlane(id);
		if (!row || !host) {
			return;
		}
		host.assignState({
			label: row.label,
			description: row.description || '',
			priority: row.priority || '',
			locked: row.locked === true,
			assignee: assigneeItems(row.assignee),
		});
	}
	/*
	 * Open a card: the face's click or Enter. Opening leaves the selection and
	 * the editors alone: the select toggle and a Shift-click select, and F2 or
	 * a double-click on the card's words edits it.
	 */
	activateCard(id) {
		const entry = this.findItem(id);
		if (!entry) {
			return false;
		}
		this.emit('task-board:card-activate', {
			id,
			item: entry,
			lane: entry[this.laneField()] || '',
		});
		return true;
	}
	handleCardActivate(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return;
		}
		this.activateCard(id);
	}
	handleCardEdit(domEvent) {
		const data = domEvent.detail?.data;
		if (!data?.id || !data.field) {
			return;
		}
		if (data.field === 'completed') {
			this.setCardCompleted(data.id, data.value === true);
			return;
		}
		const landed = this.updateCard(data.id, {
			[data.field]: data.value,
		});
		if (!landed) {
			const card = this.cardById(data.id);
			if (isFunction(card?.cancelEdit)) {
				card.cancelEdit();
			}
		}
	}
	// The card's right-click. Taking it keeps the browser's menu shut.
	handleCardContextMenu(domEvent) {
		const data = domEvent.detail?.data;
		if (this.requestCardMenu(data?.id, Number(data?.clientX) || 0, Number(data?.clientY) || 0) === true) {
			domEvent.preventDefault();
		}
	}
	/**
	 * A right-click or a menu key on a card. task-board:card-context-menu goes
	 * first and is cancelable: a host that cancels it draws its own menu, and
	 * so does the host of a board whose card menu is off. With the menu on,
	 * the board opens it unless no row would act.
	 * @param {string} id - Card id.
	 * @param {number} clientX - Viewport x.
	 * @param {number} clientY - Viewport y.
	 * @returns {boolean} Whether the board or a host took the menu, so the browser's stays shut.
	 */
	requestCardMenu(id, clientX, clientY) {
		if (!id) {
			return false;
		}
		const entry = this.findItem(id);
		const kept = this.emit('task-board:card-context-menu', {
			id,
			item: entry,
			lane: entry ? String(entry[this.laneField()] ?? '') : '',
			clientX,
			clientY,
		}, {
			cancelable: true,
		});
		if (kept === false || this.state.cardMenu !== true) {
			return true;
		}
		if (!entry) {
			return false;
		}
		const rows = this.cardMenuRows(entry);
		if (menuActs(rows) !== true) {
			return false;
		}
		this.cardMenuId = String(id);
		this.openBoardMenu(rows, clientX, clientY);
		return true;
	}
	// The lane's right-click. Taking it keeps the browser's menu shut.
	handleColumnContextMenu(domEvent) {
		const data = domEvent.detail?.data;
		if (this.requestColumnMenu(data?.id, data?.swimlaneId, Number(data?.clientX) || 0, Number(data?.clientY) || 0) === true) {
			domEvent.preventDefault();
		}
	}
	/**
	 * A right-click or a menu key on a lane. task-board:column-context-menu
	 * goes first and is cancelable, as the card's is. With columnMenu on, the
	 * board opens the lane's rows unless none would act.
	 * @param {string} id - Column id.
	 * @param {string} [swimlaneId] - The row, for a cell of a swimlane grid.
	 * @param {number} clientX - Viewport x.
	 * @param {number} clientY - Viewport y.
	 * @returns {boolean} Whether the board or a host took the menu, so the browser's stays shut.
	 */
	requestColumnMenu(id, swimlaneId, clientX, clientY) {
		const index = this.columnIndexOf(id);
		if (index < 0) {
			return false;
		}
		const column = this.state.columns[index];
		const kept = this.emit('task-board:column-context-menu', {
			id: String(id),
			column,
			swimlaneId: swimlaneId ?? null,
			clientX,
			clientY,
		}, {
			cancelable: true,
		});
		if (kept === false || this.state.columnMenu !== true) {
			return true;
		}
		const rows = this.columnMenuRows(column, index, swimlaneId);
		if (menuActs(rows) !== true) {
			return false;
		}
		this.columnMenuId = laneIdOf(column, index);
		this.columnMenuRow = swimlaneId;
		this.openBoardMenu(rows, clientX, clientY);
		return true;
	}
	/*
	 * A card's or a lane's source. A file is the page's to open. An item is
	 * revealed here. The payload has no source key: detail.source stays the board.
	 * The child's own event bubbles on, like the board's other card events.
	 */
	handleCardSourceOpen(domEvent) {
		this.openSource(domEvent, 'card');
	}
	handleColumnSourceOpen(domEvent) {
		this.openSource(domEvent, 'column');
	}
	/*
	 * The app's tool on a lane or a card, with what the app needs to act on it.
	 * The child's own event bubbles on, like the board's other child events.
	 */
	handleColumnAction(domEvent) {
		const data = domEvent.detail?.data;
		const id = String(data?.id ?? '');
		if (id === '') {
			return;
		}
		this.emit('task-board:column-action', {
			action: data.action,
			id,
			swimlaneId: String(data.swimlaneId ?? ''),
			column: this.state.columns[this.columnIndexOf(id)] ?? null,
		});
	}
	handleCardAction(domEvent) {
		const data = domEvent.detail?.data;
		const entry = this.findItem(data?.id);
		if (!entry) {
			return;
		}
		this.emit('task-board:card-action', {
			action: data.action,
			id: data.id,
			item: entry,
			lane: String(entry[this.laneField()] ?? ''),
		});
	}
	openSource(domEvent, kind) {
		const data = domEvent.detail?.data;
		const sourceOrigin = {
			kind,
			id: data?.id ?? '',
		};
		if (kind === 'column') {
			sourceOrigin.swimlaneId = data?.swimlaneId ?? '';
		}
		const item = data?.item;
		let revealed = false;
		if (sourceKind(item) === 'item') {
			revealed = this.revealSourceItem(sourceTarget(item));
		}
		this.emit('task-board:source-open', {
			origin: sourceOrigin,
			item,
			index: data?.index,
			revealed,
		});
	}
	/**
	 * Select, focus and scroll the card an item source names.
	 * A missing card, and one the search or its lane's tag filter hides, stays
	 * put: the filter is left as it is. A read-only board still reveals.
	 * @param {string} id - Card id.
	 * @returns {boolean} Whether the card was revealed.
	 */
	revealSourceItem(id) {
		const entry = this.findItem(id);
		if (!entry) {
			return false;
		}
		const spot = this.sourceCardSpot(entry);
		// A flat board's columns carry an empty swimlane id, so one lookup serves both.
		const host = this.columnFor(spot.laneId, spot.swimlaneId);
		if (isFunction(host?.cardMatchesFilter) && host.cardMatchesFilter(entry) !== true) {
			this.announce(fillText(this.state.words.cardFiltered, entry.label || id));
			return false;
		}
		this.unfoldSourceCard(spot);
		this.selection.select(id);
		this.publishSelection(id, {}, 'reveal');
		/*
		 * An unfold's lane syncs run after this turn and judge focus on columns
		 * that have not opened yet, so they would drop the card as the tab stop.
		 * Focus and scroll wait for them.
		 */
		this.revealNew(id, 'card');
		return true;
	}
	/*
	 * Scroll a card or a column into the board's scroller and the page, then
	 * focus it. The paint can land a frame after the add, so this waits.
	 */
	revealNew(id, kind) {
		this.revealKind = kind === 'column' ? 'column' : '';
		this.revealId = String(id ?? '');
		this.focusRetry = 0;
		this.setTimeout(this.onRevealPending, 0);
	}
	onRevealPending(component) {
		const board = component || this;
		if (!board.revealId) {
			return;
		}
		const id = board.revealId;
		const columnReveal = board.revealKind === 'column';
		const painted = columnReveal ? board.columnById(id) : board.cardById(id);
		if (!painted && board.focusRetry < FOCUS_RETRY_FRAMES) {
			board.focusRetry += 1;
			board.setTimeout(board.onRevealPending, 0);
			return;
		}
		board.revealId = '';
		board.revealKind = '';
		board.focusRetry = 0;
		if (columnReveal) {
			board.focusColumnId = id;
			board.scrollToColumn(id);
			board.onFocusColumnPending();
			return;
		}
		board.focusId = id;
		board.scrollToCard(id);
		board.onFocusPending();
	}
	/**
	 * Where the card sits. A grid cell's row id wins over the raw field, so an
	 * undeclared swimlane value still names the unassigned row.
	 * @param {object} entry - Master card.
	 * @returns {{laneId: string, swimlaneId: string, grid: boolean}} Spot.
	 */
	sourceCardSpot(entry) {
		const laneId = String(entry[this.laneField()] ?? '');
		if (this.swimlaneField() === '') {
			return {
				laneId,
				swimlaneId: '',
				grid: false,
			};
		}
		const spot = this.locateInGrid(itemKey(entry, this.dataKey()));
		if (!spot) {
			return {
				laneId,
				swimlaneId: String(entry[this.swimlaneField()] ?? ''),
				grid: true,
			};
		}
		const row = this.state.grid[spot.rowIndex];
		return {
			laneId: String(row?.lanes?.[spot.laneIndex]?.id ?? laneId),
			swimlaneId: String(row?.id ?? ''),
			grid: true,
		};
	}
	/**
	 * Open a collapsed swimlane row, a folded lane and its folded cards, with
	 * the writes a reader's unfold uses. The lane setters change nothing, and
	 * announce nothing, when the lane is already open; a flat board ignores the
	 * row and opens the whole lane.
	 * @param {{laneId: string, swimlaneId: string, grid: boolean}} spot - From sourceCardSpot.
	 * @returns {void}
	 */
	unfoldSourceCard(spot) {
		if (spot.grid === true && this.swimlaneCollapsed(spot.swimlaneId)) {
			this.setSwimlaneCollapsed(spot.swimlaneId, false);
		}
		this.setColumnCollapsed(spot.laneId, false, spot.swimlaneId);
		this.setColumnCardsHidden(spot.laneId, false);
	}
	/*
	 * One plain map of every card's title, painted or not. A rename, add,
	 * delete, undo or redo rebuilds it only when an id or a title changed;
	 * syncLanes then stamps that object onto every lane, swimlane cells included.
	 */
	refreshSourceLabels() {
		const items = isArray(this.state.items) ? this.state.items : [];
		const keyName = this.dataKey();
		const itemCount = items.length;
		const next = {};
		for (let index = 0; index < itemCount; index += 1) {
			const entry = items[index];
			const id = itemKey(entry, keyName);
			if (id === '') {
				continue;
			}
			next[id] = String(entry?.label ?? '');
		}
		if (sameLabelMap(this.itemLabelMap, next)) {
			return;
		}
		this.itemLabelMap = next;
	}
	/**
	 * The gate's verdict on a move kind of this card: the rules, then a column
	 * group's cap. It does not emit, so building the menu does not ask the host
	 * once per column. A copy enters its lane as a new card, so the caps count it.
	 * @param {object} entry - The card.
	 * @param {string} kind - Move kind.
	 * @param {string} [toId] - Destination column. Defaults to the card's column.
	 * @param {object} [rules] - The rules to judge by. Defaults to the declared rules.
	 * @returns {object} The verdict.
	 */
	menuVerdict(entry, kind, toId, rules = this.declaredRules()) {
		const lane = String(entry[this.laneField()] ?? '');
		const move = {
			id: itemKey(entry, this.dataKey()),
			item: entry,
			from: kind === 'card-create' ? '' : lane,
			to: toId === undefined ? lane : String(toId),
			kind,
		};
		return this.groupCapVerdict(evaluateMove(move, rules, this.state.lanes), move);
	}
	menuKindAllowed(entry, kind, toId) {
		return this.menuVerdict(entry, kind, toId).allowed === true;
	}
	/**
	 * Why a card may not enter a lane: the lane or its row is locked, or the
	 * gate refuses. Move to, the edit form's Status row and Duplicate ask it,
	 * so a menu never offers a pick the board would refuse.
	 * @param {object} entry - The card, or the card a copy is made from.
	 * @param {string} laneId - The lane it would enter.
	 * @param {string} [kind] - 'transfer' for a move, 'card-create' for a copy.
	 * @returns {string|null} The refusal in the board's words, or null when it would land.
	 */
	laneRefusal(entry, laneId, kind = 'transfer') {
		if (this.laneIsLocked(laneId) === true) {
			return this.state.words.refuseColumnLocked;
		}
		const swimField = this.swimlaneField();
		if (swimField !== '' && this.rowIsLocked(String(entry?.[swimField] ?? '')) === true) {
			return this.state.words.refuseRowLocked;
		}
		const verdict = this.menuVerdict(entry, kind, laneId);
		return verdict.allowed === true ? null : this.refusalText(verdict);
	}
	laneRefuses(entry, laneId, kind = 'transfer') {
		return this.laneRefusal(entry, laneId, kind) !== null;
	}
	/**
	 * One column row for Move to. The card's own column is disabled, and so is
	 * any column it may not enter. The card keeps its swimlane.
	 * @param {object} entry - The card.
	 * @param {object} column - Column descriptor.
	 * @param {number} index - Column index, for a column with no id.
	 * @returns {object} A menu row.
	 */
	moveRow(entry, column, index) {
		const laneId = laneIdOf(column, index);
		const from = String(entry[this.laneField()] ?? '');
		return {
			value: `move:${laneId}`,
			label: column.label || laneId,
			disabled: laneId === from || this.laneRefuses(entry, laneId),
		};
	}
	/**
	 * The card menu's rows, in the board's words.
	 * @param {object} entry - The card the menu is for.
	 * @returns {object[]} Menu rows.
	 */
	cardMenuRows(entry) {
		const words = this.state.words;
		const locked = entry.locked === true;
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const moveRows = [];
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			if (this.columnArchived(columns[index]) !== true) {
				moveRows.push(this.moveRow(entry, columns[index], index));
			}
		}
		// A copy the board would refuse is offered disabled, with the reason under it.
		const copyRefusal = this.laneRefusal(entry, String(entry[this.laneField()] ?? ''), 'card-create');
		const rows = [
			{
				value: 'edit',
				label: words.menuEdit,
				disabled: this.menuKindAllowed(entry, 'card-update') !== true,
			},
			{
				value: 'move',
				label: words.menuMove,
				items: moveRows,
			},
			{
				value: 'duplicate',
				label: words.menuDuplicate,
				description: copyRefusal ?? '',
				disabled: copyRefusal !== null,
			},
		];
		if (this.state.archivable === true) {
			rows.push({
				value: 'archive',
				label: words.menuArchive,
				disabled: this.archiveRefusal(entry) !== '',
			});
		}
		rows.push({
			value: 'lock',
			label: locked ? words.menuUnlock : words.menuLock,
			disabled: this.menuKindAllowed(entry, 'card-update') !== true,
		});
		rows.push({
			separator: true,
		});
		rows.push({
			value: 'delete',
			label: words.menuDelete,
			disabled: this.menuKindAllowed(entry, 'card-delete') !== true,
		});
		return rows;
	}
	/**
	 * Open the board's one menu at a point, with a card's or a lane's rows.
	 * The rows are written on the menu itself, so a later board render does
	 * not rebuild them while it is open. The first request mounts the menu.
	 * @param {object[]} rows - Menu rows.
	 * @param {number} clientX - Viewport x.
	 * @param {number} clientY - Viewport y.
	 * @returns {Promise<boolean>} Whether the menu opened.
	 */
	async openBoardMenu(rows, clientX, clientY) {
		this.state.menuItems = rows;
		if (!this.refs.board_menu) {
			this.state.menuMounted = true;
			await this.nextFrame();
		}
		const menu = this.refs.board_menu;
		if (!menu) {
			return false;
		}
		await menu.lifecycle.whenMounted;
		menu.state.items = rows;
		menu.openAt(clientX, clientY);
		return true;
	}
	/**
	 * Open the card menu under the card, for the ContextMenu key and Shift+F10.
	 * @param {string} id - Card id.
	 * @returns {boolean} Whether the board or a host took the menu.
	 */
	openCardMenuOnCard(id) {
		const card = this.cardById(id);
		const box = isFunction(card?.getBoundingClientRect) ? card.getBoundingClientRect() : null;
		return this.requestCardMenu(id, box ? box.x : 0, box ? box.bottom : 0);
	}
	/**
	 * The lane menu's rows. A cell of a swimlane grid offers what acts on that
	 * cell: Edit, Add card, Lock and Fold. A lane in the row adds Move left and
	 * right while lanes reorder, Pin, and Delete. A tool the lane hides is not
	 * offered, and a row the board would refuse is disabled.
	 * @param {object} column - Column descriptor.
	 * @param {number} index - Its index.
	 * @param {string} [swimlaneId] - The row, for a cell.
	 * @returns {object[]} Menu rows.
	 */
	columnMenuRows(column, index, swimlaneId) {
		const words = this.state.words;
		const id = laneIdOf(column, index);
		const locked = column.locked === true;
		const inCell = this.swimlaneField() !== '' && swimlaneId != null;
		// Edit, Pin, Lock and Archive all write the lane, so one verdict serves them. A read-only board refuses it.
		const editable = this.columnKindAllowed(column, id, 'column-update');
		const rows = [];
		if (column.showEdit !== false) {
			rows.push({
				value: 'column:edit',
				label: words.menuEdit,
				disabled: locked || !editable,
			});
		}
		if (column.showAdd !== false) {
			rows.push({
				value: 'column:add',
				label: words.menuAddCard,
				disabled: locked || (inCell && this.rowIsLocked(String(swimlaneId))) || !this.columnTakesNewCard(id, inCell ? swimlaneId : undefined),
			});
		}
		if (inCell !== true && this.state.columnReorderable === true) {
			const rtl = this.state.textDir === 'rtl';
			rows.push({
				value: 'column:move-start',
				label: rtl ? words.menuMoveRight : words.menuMoveLeft,
				disabled: this.columnStepRefused(index, -1),
			}, {
				value: 'column:move-end',
				label: rtl ? words.menuMoveLeft : words.menuMoveRight,
				disabled: this.columnStepRefused(index, 1),
			});
		}
		if (inCell !== true && column.showPin !== false) {
			rows.push({
				value: 'column:pin',
				label: column.pinned === true ? words.menuUnpin : words.menuPin,
				disabled: locked || !editable,
			});
		}
		if (column.showLock !== false) {
			rows.push({
				value: 'column:lock',
				label: locked ? words.menuUnlock : words.menuLock,
				disabled: !editable,
			});
		}
		if (column.showCollapse !== false) {
			rows.push({
				value: 'column:fold',
				label: this.columnMenuFolded(column, id, swimlaneId) ? words.menuUnfold : words.menuFold,
			});
		}
		if (inCell !== true && this.state.archivable === true && column.showArchive !== false) {
			rows.push({
				value: 'column:archive',
				label: words.menuArchive,
				disabled: locked || !editable,
			});
		}
		if (inCell !== true && column.showDelete !== false) {
			rows.push({
				separator: true,
			}, {
				value: 'column:delete',
				label: words.menuDelete,
				disabled: locked || !this.columnKindAllowed(column, id, 'column-delete'),
			});
		}
		return rows;
	}
	/**
	 * The gate's verdict on a lane's own change, as the lane menu asks it: an
	 * update (edit, pin, lock, archive), a delete, or a reorder onto toId. It
	 * reads the declared rules and does not emit, so building the menu does not
	 * ask the host once per row.
	 * @param {object} column - Column descriptor.
	 * @param {string} id - Its id.
	 * @param {string} kind - 'column-update', 'column-delete' or 'column-reorder'.
	 * @param {string} [toId] - The lane a reorder lands on. Defaults to id.
	 * @returns {boolean} True when the gate lets it land.
	 */
	columnKindAllowed(column, id, kind, toId = id) {
		return evaluateMove({
			id,
			item: column,
			from: id,
			to: toId,
			kind,
		}, this.declaredRules(), this.state.lanes).allowed === true;
	}
	/**
	 * Whether a new card may enter a lane, or its cell in a row: the gate a
	 * card add meets, with the rules for entering the lane and its caps. While
	 * the card form is on, it collects the lane's required fields before the
	 * card lands, so they do not refuse the add here.
	 * @param {string} id - Lane id.
	 * @param {string} [swimlaneId] - The row, for a cell.
	 * @returns {boolean} True when an add would land.
	 */
	columnTakesNewCard(id, swimlaneId) {
		const entry = {
			[this.laneField()]: id,
		};
		const swimField = this.swimlaneField();
		if (swimField !== '' && swimlaneId != null) {
			entry[swimField] = String(swimlaneId);
		}
		const rules = this.declaredRules();
		if (this.state.createInEditor !== false) {
			rules.requiredFields = null;
		}
		return this.menuVerdict(entry, 'card-create', id, rules).allowed === true;
	}
	// Whether a lane, or its cell in a row, is folded now.
	columnMenuFolded(column, id, swimlaneId) {
		if (this.swimlaneField() !== '' && swimlaneId != null) {
			const key = this.cellKey(id, swimlaneId);
			return this.cellCollapse.has(key) ? this.cellCollapse.get(key) === true : column.collapsed === true;
		}
		return column.collapsed === true;
	}
	/**
	 * Whether a step of one place would be refused: lanes that do not reorder,
	 * the row's edge, a pinned or locked lane, a slot the group and lock rules
	 * would not let it take, or access that forbids reordering lanes.
	 * @param {number} index - The lane's index.
	 * @param {number} step - -1 toward the start, 1 toward the end.
	 * @returns {boolean} True when Move would do nothing.
	 */
	columnStepRefused(index, step) {
		const columns = this.state.columns;
		const target = index + step;
		if (this.columnDragIsLocked() || target < 0 || target >= columns.length || columnHoldsPlace(columns[index])) {
			return true;
		}
		const landing = this.landingColumnSlot(index, target, step, false);
		if (landing < 0 || landing === index) {
			return true;
		}
		return this.columnKindAllowed(columns[index], laneIdOf(columns[index], index), 'column-reorder', laneIdOf(columns[landing], landing)) !== true;
	}
	/**
	 * A lane menu pick, on the paths the lane's own tools take.
	 * @param {string} value - The row's value, column: and the action.
	 * @returns {Promise<void>}
	 */
	async runColumnMenu(value) {
		const id = this.columnMenuId;
		const swimlaneId = this.columnMenuRow;
		const index = this.columnIndexOf(id);
		if (index < 0) {
			return;
		}
		const column = this.state.columns[index];
		switch (value) {
			case 'column:edit': {
				this.editColumn(id);
				break;
			}
			case 'column:add': {
				this.requestCardAdd(id, swimlaneId);
				break;
			}
			case 'column:move-start': {
				this.placeColumn(index, index - 1);
				break;
			}
			case 'column:move-end': {
				this.placeColumn(index, index + 1);
				break;
			}
			case 'column:pin': {
				this.setColumnPinned(id, column.pinned !== true);
				break;
			}
			case 'column:lock': {
				this.setColumnLocked(id, column.locked !== true);
				break;
			}
			case 'column:fold': {
				this.setColumnCollapsed(id, this.columnMenuFolded(column, id, swimlaneId) !== true, swimlaneId);
				break;
			}
			case 'column:archive': {
				this.archiveColumnFrom(id);
				break;
			}
			case 'column:delete': {
				await this.confirmRemoveColumn(id);
				break;
			}
			default: {
				break;
			}
		}
	}
	// One menu for cards and lanes: a lane's rows carry the column: prefix.
	async handleBoardMenuSelect(domEvent) {
		const value = String(domEvent.detail?.data?.value ?? '');
		if (value.startsWith('column:')) {
			await this.runColumnMenu(value);
			return;
		}
		await this.handleCardMenuSelect(domEvent);
	}
	/**
	 * Move a card to the end of a column, keeping its swimlane.
	 * @param {string} id - Card id.
	 * @param {string} laneId - Destination column.
	 * @returns {boolean} Whether the move landed.
	 */
	moveCardToColumn(id, laneId) {
		const entry = this.findItem(id);
		if (!entry) {
			return false;
		}
		const swimField = this.swimlaneField();
		const swimlaneId = swimField === '' ? undefined : String(entry[swimField] ?? '');
		const members = this.laneMembers(String(laneId), swimlaneId);
		return this.placeCard(id, laneId, members.length, swimlaneId);
	}
	async handleCardMenuSelect(domEvent) {
		const value = domEvent.detail?.data?.value;
		const id = this.cardMenuId;
		if (!value || !id) {
			return;
		}
		// The menu's Edit is the card's pencil: the whole form, not the title in place.
		if (value === 'edit') {
			this.editCard(id);
			return;
		}
		if (value === 'duplicate') {
			this.duplicateCard(id);
			return;
		}
		if (value === 'archive') {
			this.archiveFocusedCard(id);
			return;
		}
		if (value === 'lock') {
			const entry = this.findItem(id);
			this.setCardLocked(id, entry?.locked !== true);
			return;
		}
		if (value === 'delete') {
			await this.confirmRemoveCard(id);
			return;
		}
		if (value.slice(0, 5) === 'move:') {
			this.moveCardToColumn(id, value.slice(5));
		}
	}
	/*
	 * Add lands in the cell that was pressed, or in the row's add lane. Both
	 * go through requestCardAdd, so the cancelable task-board:card-add and the
	 * editor come with either. The unassigned row writes no swimlane value.
	 */
	handleColumnAdd(domEvent) {
		const data = domEvent.detail?.data;
		const id = data?.id;
		if (!id) {
			return;
		}
		this.requestCardAdd(id, data.swimlaneId, data.at);
	}
	/**
	 * Add a card into a lane, the path a lane's plus and a row's plus share.
	 * A cancelable task-board:card-add goes first. A read-only board, a locked
	 * lane or a locked row adds nothing. With createInEditor the card form
	 * opens and this returns null.
	 * @param {string} laneId - Lane the card joins.
	 * @param {string} [swimlaneId] - Row it joins. '' writes no swimlane value.
	 * @param {string} [at] - 'start' inserts first. Anything else appends.
	 * @returns {object|null} The new card, or null when the editor opened or the add was refused.
	 */
	requestCardAdd(laneId, swimlaneId, at) {
		const lane = String(laneId ?? '');
		const rowId = String(swimlaneId ?? '');
		if (lane === '') {
			return null;
		}
		const placement = at === 'start' ? 'start' : 'end';
		// An archived lane is off the board, so a card added there would land out of sight.
		if (this.laneArchived(lane)) {
			return null;
		}
		if (this.boardReadOnly() === true) {
			this.emit('task-board:refused', {
				id: '',
				from: '',
				to: lane,
				kind: 'card-create',
				rule: 'read-only',
				reason: this.state.words.refuseReadOnly,
			});
			this.announce(this.state.words.refuseReadOnly);
			return null;
		}
		if (this.laneIsLocked(lane) === true) {
			this.refuseLocked({
				id: '',
				from: '',
				to: lane,
				kind: 'card-create',
			}, 'refuseColumnLocked');
			return null;
		}
		if (this.swimlaneField() !== '' && this.rowIsLocked(rowId) === true) {
			this.refuseLocked({
				id: rowId,
				from: rowId,
				to: rowId,
				kind: 'card-create',
			}, 'refuseRowLocked');
			return null;
		}
		const adding = this.emit('task-board:card-add', {
			lane,
			swimlaneId: rowId,
			at: placement,
		}, {
			cancelable: true,
		});
		if (adding === false) {
			return null;
		}
		const item = {
			label: this.state.words.newTask,
		};
		const swimlaneField = this.swimlaneField();
		if (swimlaneField !== '' && rowId !== '') {
			item[swimlaneField] = rowId;
		}
		if (this.state.createInEditor !== false) {
			this.openCardCreate(lane, rowId, placement);
			return null;
		}
		if (placement === 'start') {
			return this.addCard(item, lane, 0);
		}
		return this.addCard(item, lane);
	}
	/**
	 * Add a card into a row: the first column, in board order, that sets
	 * showAdd, or the first column when none does. The card lands at that
	 * column's addPlacement. Refused on a read-only board, a locked row or a
	 * locked lane, through requestCardAdd.
	 * @param {string} rowId - Swimlane id.
	 * @returns {object|null} The new card, or null when the editor opened or the add was refused.
	 */
	addToRow(rowId) {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		let chosen = null;
		let chosenIndex = -1;
		let fallbackIndex = -1;
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			if (fallbackIndex < 0) {
				fallbackIndex = index;
			}
			if (chosen === null && columns[index]?.showAdd === true) {
				chosen = columns[index];
				chosenIndex = index;
			}
		}
		const laneIndex = chosenIndex >= 0 ? chosenIndex : fallbackIndex;
		if (laneIndex < 0) {
			return null;
		}
		const lane = columns[laneIndex];
		const at = lane?.addPlacement === 'end' ? 'end' : 'start';
		return this.requestCardAdd(laneIdOf(lane, laneIndex), rowId, at);
	}
	/**
	 * Sort one lane, or one swimlane cell. One undo step. A locked lane or a
	 * read-only board refuses before the event. A canceled event writes nothing.
	 * @param {string} laneId - Lane to sort.
	 * @param {string} field - Card field.
	 * @param {string} [direction] - asc or desc.
	 * @param {string} [swimlaneId] - Set to sort that cell only.
	 * @returns {boolean} Whether the order changed.
	 */
	sortLane(laneId, field, direction = 'asc', swimlaneId) {
		const id = String(laneId ?? '');
		if (id === '' || this.boardReadOnly() === true || this.laneIsLocked(id) === true) {
			return false;
		}
		if (swimlaneId != null && this.rowIsLocked(String(swimlaneId)) === true) {
			return false;
		}
		const nextDirection = direction === 'desc' ? 'desc' : 'asc';
		const swimlane = swimlaneId == null ? '' : String(swimlaneId);
		const kept = this.emit('task-board:lane-sort', {
			id,
			swimlane,
			field: String(field),
			direction: nextDirection,
		}, {
			cancelable: true,
		});
		if (kept === false) {
			return false;
		}
		this.history.begin(this.state.items, this.trackedFields());
		const changed = sortLaneItems(this.state.items, {
			laneId: id,
			laneField: this.laneField(),
			swimlaneField: this.swimlaneField(),
			swimlaneId,
			field: String(field),
			direction: nextDirection,
			archivedField: this.archivedField(),
		});
		this.commitSort();
		if (changed === true) {
			this.stateBus?.notify('items');
			this.syncLanes();
		}
		return changed;
	}
	// A sort is one undo step, and it tells history listeners like any other commit.
	commitSort() {
		const command = this.history.commit(this.state.items, 'lane-sort', 'items');
		if (command) {
			this.emitHistory('commit', command.label);
		}
	}
	handleColumnSort(domEvent) {
		const data = domEvent.detail?.data;
		const id = data?.id;
		if (!id || !data?.field) {
			return;
		}
		const swimlaneId = data.cell === true ? String(data.swimlaneId ?? '') : undefined;
		this.sortLane(id, data.field, data.direction, swimlaneId);
	}
	/**
	 * Sort every cell of one row. One undo step. A locked lane's cell is left
	 * as it is. A read-only board or a locked row refuses before the event.
	 * A canceled task-board:row-sort writes nothing.
	 * @param {string} id - Swimlane id.
	 * @param {string} field - Card field.
	 * @param {string} [direction] - asc or desc.
	 * @returns {boolean} Whether any cell changed order.
	 */
	sortRow(id, field, direction = 'asc') {
		const rowId = String(id ?? '');
		if (this.swimlaneField() === '' || this.boardReadOnly() === true || this.rowIsLocked(rowId) === true) {
			return false;
		}
		const nextDirection = direction === 'desc' ? 'desc' : 'asc';
		const kept = this.emit('task-board:row-sort', {
			id: rowId,
			field: String(field ?? ''),
			direction: nextDirection,
		}, {
			cancelable: true,
		});
		if (kept === false) {
			return false;
		}
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		this.history.begin(this.state.items, this.trackedFields());
		let changed = false;
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			if (columns[index]?.locked === true) {
				continue;
			}
			const cellChanged = sortLaneItems(this.state.items, {
				laneId: laneIdOf(columns[index], index),
				laneField: this.laneField(),
				swimlaneField: this.swimlaneField(),
				swimlaneId: rowId,
				field: String(field ?? ''),
				direction: nextDirection,
				archivedField: this.archivedField(),
			});
			if (cellChanged === true) {
				changed = true;
			}
		}
		this.commitSort();
		if (changed === true) {
			this.stateBus?.notify('items');
			this.syncLanes();
		}
		return changed;
	}
	/**
	 * Write one flag on a column through updateColumn, so the gate and the
	 * history see it and one undo puts it back, then say what changed.
	 * @param {string} id - Column id.
	 * @param {string} field - Descriptor field to write.
	 * @param {boolean} value - The new state.
	 * @param {string} word - The BOARD_WORDS key of the announcement.
	 * @returns {boolean} Whether it landed.
	 */
	writeColumnFlag(id, field, value, word) {
		const landed = this.updateColumn(id, {
			[field]: value,
		});
		if (landed) {
			const label = this.state.columns[this.columnIndexOf(id)]?.label || id;
			this.announce(fillText(this.state.words[word], label));
		}
		return landed;
	}
	/**
	 * Lock or unlock a column. A locked column holds its place when others
	 * reorder and takes no card moves and no edits except unlocking.
	 * @param {string} id - Column id.
	 * @param {boolean} locked - The new state.
	 * @returns {boolean} Whether it landed.
	 */
	setColumnLocked(id, locked) {
		const next = locked === true;
		return this.writeColumnFlag(id, 'locked', next, next ? 'lockedName' : 'unlockedName');
	}
	handleColumnLock(domEvent) {
		const data = domEvent.detail?.data;
		if (!data?.id) {
			return;
		}
		this.setColumnLocked(data.id, data.locked === true);
	}
	/**
	 * Pin or unpin a column. A pinned column keeps its index, scrolls with
	 * the other lanes, and no reorder moves it. A locked column refuses the pin.
	 * @param {string} id - Column id.
	 * @param {boolean} pinned - The new state.
	 * @returns {boolean} Whether it landed.
	 */
	setColumnPinned(id, pinned) {
		const next = pinned === true;
		return this.writeColumnFlag(id, 'pinned', next, next ? 'pinnedName' : 'unpinnedName');
	}
	handleColumnPin(domEvent) {
		const data = domEvent.detail?.data;
		if (!data?.id) {
			return;
		}
		this.setColumnPinned(data.id, data.pinned === true);
	}
	/**
	 * Why archive or restore cannot land. '' means it can. The Archive row
	 * and setCardArchived both read this, so the menu cannot offer a command
	 * the write would refuse. A gate refusal is quiet. A lock is announced.
	 * @param {object} entry - The card.
	 * @returns {string} '' when allowed, otherwise 'gate', 'card' or 'lane'.
	 */
	archiveRefusal(entry) {
		if (this.menuKindAllowed(entry, 'card-update') !== true) {
			return 'gate';
		}
		if (entry?.locked === true) {
			return 'card';
		}
		if (this.laneIsLocked(String(entry?.[this.laneField()] ?? ''))) {
			return 'lane';
		}
		const swimField = this.swimlaneField();
		if (swimField !== '' && this.rowIsLocked(String(entry?.[swimField] ?? '')) === true) {
			return 'row';
		}
		return '';
	}
	/**
	 * Archive or restore one card. One card-update, so undo and redo put the
	 * flag back. A cancelled task-board:card-archive writes nothing. It does
	 * not call focusLanding. The tab stop leaves a card that was archived,
	 * because that card has no spot. A grab of this card lets go.
	 * @param {string} id - Card id.
	 * @param {boolean} archived - The next flag.
	 * @returns {boolean} Whether the flag changed.
	 */
	setCardArchived(id, archived) {
		const entry = this.findItem(id);
		if (!entry) {
			return false;
		}
		const next = archived === true;
		if (this.cardArchived(entry) === next) {
			return false;
		}
		const laneId = String(entry[this.laneField()] ?? '');
		const cardId = itemKey(entry, this.dataKey());
		const refusal = this.archiveRefusal(entry);
		if (refusal === 'card' || refusal === 'lane' || refusal === 'row') {
			let word = 'refuseColumnLocked';
			if (refusal === 'card') {
				word = 'refuseCardLocked';
			} else if (refusal === 'row') {
				word = 'refuseRowLocked';
			}
			this.refuseLocked({
				id: cardId,
				item: entry,
				from: laneId,
				to: laneId,
				kind: 'card-update',
			}, word);
			return false;
		}
		if (refusal !== '') {
			return false;
		}
		if (next !== true) {
			const blocked = this.restoreEntryRefusal(entry);
			if (blocked) {
				this.emit('task-board:refused', {
					id: cardId,
					item: entry,
					from: laneId,
					to: laneId,
					kind: 'card-update',
					rule: blocked.rule,
					reason: blocked.reason,
				});
				this.announce(blocked.reason);
				return false;
			}
		}
		const kept = this.emit('task-board:card-archive', {
			id: cardId,
			item: entry,
			archived: next,
		}, {
			cancelable: true,
		});
		if (kept === false) {
			return false;
		}
		if (this.cardGrab.holds(id) === true || this.cardGrab.holds(cardId) === true) {
			this.cardGrab.clear();
			this.clearPreview();
		}
		const patch = {};
		patch[this.archivedField()] = next;
		const landed = this.updateCard(cardId, patch);
		if (landed === true) {
			const label = entry.label || cardId;
			const word = next === true ? this.state.words.archivedName : this.state.words.restoredName;
			this.announce(fillText(word, label));
		}
		return landed;
	}
	/**
	 * Take a card off the board without removing it. The master list keeps it.
	 * The tab stop moves on when this card held it.
	 * @param {string} id - Card id.
	 * @returns {boolean} Whether it was archived.
	 */
	archiveCard(id) {
		return this.setCardArchived(id, true);
	}
	/**
	 * Put an archived card back on its lane, in the place it already holds.
	 * Focus stays where it is.
	 * @param {string} id - Card id.
	 * @returns {boolean} Whether it was restored.
	 */
	restoreCard(id) {
		return this.setCardArchived(id, false);
	}
	/**
	 * Archive or restore one lane. It leaves the board with its cards and
	 * keeps its slot, so a restore puts it back where it stood. One
	 * column-update, so undo and redo put the flag back. A cancelled
	 * task-board:column-archive writes nothing, and a locked lane refuses, as
	 * it refuses every edit but unlocking. A grab of the lane lets go.
	 * @param {string} id - Column id.
	 * @param {boolean} archived - The next flag.
	 * @returns {boolean} Whether the flag changed.
	 */
	setColumnArchived(id, archived) {
		const index = this.columnIndexOf(id);
		if (index < 0) {
			return false;
		}
		const column = this.state.columns[index];
		const next = archived === true;
		if (this.columnArchived(column) === next) {
			return false;
		}
		const laneId = laneIdOf(column, index);
		const kept = this.emit('task-board:column-archive', {
			id: laneId,
			item: column,
			archived: next,
		}, {
			cancelable: true,
		});
		if (kept === false) {
			return false;
		}
		if (next === true && this.columnGrab.holds(laneId) === true) {
			this.columnGrab.clear();
		}
		return this.writeColumnFlag(laneId, 'archived', next, next ? 'archivedName' : 'restoredName');
	}
	archiveColumn(id) {
		return this.setColumnArchived(id, true);
	}
	restoreColumn(id) {
		return this.setColumnArchived(id, false);
	}
	// A lane's Archive, from its tool or its menu: focus moves on to the next lane, or the board.
	archiveColumnFrom(id) {
		const next = this.laneAfterArchive(id);
		if (this.archiveColumn(id) !== true) {
			return false;
		}
		this.focusLanding({
			cardId: '',
			columnId: next,
		});
		return true;
	}
	// The painted lane after this one, else the one before it, else none.
	laneAfterArchive(id) {
		const lanes = isArray(this.state.lanes) ? this.state.lanes : [];
		const count = lanes.length;
		for (let index = 0; index < count; index += 1) {
			if (String(lanes[index].id) === String(id)) {
				const neighbour = lanes[index + 1] || lanes[index - 1];
				return neighbour ? String(neighbour.id) : '';
			}
		}
		return '';
	}
	handleColumnArchive(domEvent) {
		domEvent.stopPropagation();
		const id = domEvent.detail?.data?.id;
		if (id == null || id === '') {
			return;
		}
		this.archiveColumnFrom(String(id));
	}
	// A lane's archived-card pick puts that card back and lands focus on it.
	handleColumnRestore(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		const cardId = String(data?.value ?? '');
		if (cardId === '' || this.restoreCard(cardId) !== true) {
			return;
		}
		this.focusLanding({
			cardId,
			columnId: String(data?.id ?? ''),
		});
	}
	/**
	 * Lock or unlock a card, through updateCard. A locked card holds its place:
	 * the move gate refuses every drag, reorder and lane change of it, alone or
	 * in a block. It can still be edited, so it can be unlocked.
	 * @param {string} id - Card id.
	 * @param {boolean} locked - The new state.
	 * @returns {boolean} Whether it landed.
	 */
	setCardLocked(id, locked) {
		const next = locked === true;
		const landed = this.updateCard(id, {
			locked: next,
		});
		if (landed) {
			const label = this.findItem(id)?.label || id;
			this.announce(fillText(next ? this.state.words.lockedName : this.state.words.unlockedName, label));
		}
		return landed;
	}
	handleCardLock(domEvent) {
		const data = domEvent.detail?.data;
		if (!data?.id) {
			return;
		}
		this.setCardLocked(data.id, data.locked === true);
	}
	/**
	 * Mark a card done or not, through updateCard, so the gate and the history
	 * see it and one undo puts it back. Its progress is left as it is.
	 * @param {string} id - Card id.
	 * @param {boolean} completed - The new state.
	 * @returns {boolean} Whether it landed.
	 */
	setCardCompleted(id, completed) {
		const next = completed === true;
		const landed = this.updateCard(id, {
			completed: next,
		});
		if (landed) {
			const label = this.findItem(id)?.label || id;
			this.announce(fillText(next ? this.state.words.completedName : this.state.words.reopenedName, label));
		}
		return landed;
	}
	/**
	 * Set a card's progress, a whole percent held to 0–100, through
	 * updateCard. Its done mark is left as it is.
	 * @param {string} id - Card id.
	 * @param {number} percent - The new percent.
	 * @returns {boolean} Whether it landed.
	 */
	setCardProgress(id, percent) {
		const value = progressPercent(percent) ?? 0;
		const landed = this.updateCard(id, {
			progress: value,
		});
		if (landed) {
			const label = this.findItem(id)?.label || id;
			this.announce(fillText(this.state.words.progressAt, label, value));
		}
		return landed;
	}
	handleColumnEditRequest(domEvent) {
		return this.editColumn(domEvent.detail?.data?.id);
	}
	/**
	 * Open the lane editor on a column: its pencil and its menu's Edit.
	 * @param {string} id - Column id.
	 * @returns {*} The editor's open, or undefined when the board has no such column.
	 */
	editColumn(id) {
		if (!id) {
			return;
		}
		const index = this.columnIndexOf(id);
		if (index < 0) {
			return;
		}
		this.state.creating = false;
		this.editKind = 'column';
		this.editId = String(id);
		const column = this.state.columns[index];
		// The cap the lane lives under, its own or the board's.
		const limit = wipLimitFor(this.mergedWipLimits(), laneIdOf(column, index));
		return this.openEditor(this.state.words.editColumnHeading, this.columnEditFields(), {
			...column,
			wipLimit: limit >= 0 ? limit : null,
			group: this.groupIdOf(id),
		}, this.columnEditTools(column));
	}
	/*
	 * The lane form's rows: the app's columnEditorFields when it names any, else
	 * the board's own. A board whose wipLimits is one number caps every lane
	 * alike and reads no lane's own cap, so its form leaves the WIP row out.
	 */
	columnEditFields() {
		const own = this.state.columnEditorFields;
		const named = isArray(own) && own.length > 0;
		if (typeof this.state.wipLimits === 'number') {
			return named ? own.filter(isNotWipField) : SHARED_CAP_COLUMN_FIELDS;
		}
		return named ? own : COLUMN_EDIT_FIELDS;
	}
	/*
	 * The card form's rows: the app's cardEditorFields when it names any, else
	 * the board's own, with the done mark on a board that tracks progress.
	 */
	cardEditFields() {
		const own = this.state.cardEditorFields;
		if (isArray(own) && own.length > 0) {
			return own;
		}
		return this.state.trackProgress === true ? CARD_PROGRESS_EDIT_FIELDS : CARD_EDIT_FIELDS;
	}
	handleCardEditRequest(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return undefined;
		}
		return this.editCard(id);
	}
	/**
	 * Open the edit form on a card. The card's pencil and the card menu's Edit
	 * both come here.
	 * @param {string} id - Card id.
	 * @returns {Promise<void>|undefined} The form's open, or nothing for an unknown card.
	 */
	editCard(id) {
		const entry = this.findItem(id);
		if (!entry) {
			return undefined;
		}
		this.state.creating = false;
		this.editKind = 'card';
		this.editId = String(id);
		// The form's Status is the card's lane.
		return this.openEditor(this.state.words.editCardHeading, this.cardEditFields(), {
			...entry,
			status: String(entry[this.laneField()] ?? ''),
		}, this.cardEditTools(entry), this.statusOptions(entry));
	}
	/*
	 * The editor's tools for a card: the card menu's own Duplicate, Archive and
	 * Delete rows, with the same gates, as icons.
	 */
	cardEditTools(entry) {
		const rows = this.cardMenuRows(entry);
		const tools = [];
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			const row = rows[index];
			const icon = EDIT_TOOL_ICONS.get(row.value);
			if (!icon) {
				continue;
			}
			tools.push({
				id: row.value,
				icon,
				size: 'sm',
				tooltip: row.label,
				disabled: row.disabled === true,
				hoverTone: row.value === 'delete' ? 'danger' : '',
			});
		}
		return tools;
	}
	// The editor's tools for a lane: Delete, unless the lane leaves its delete tool out.
	columnEditTools(column) {
		if (column?.showDelete === false) {
			return [];
		}
		return [
			{
				id: 'delete',
				icon: EDIT_TOOL_ICONS.get('delete'),
				size: 'sm',
				tooltip: this.state.words.menuDelete,
				disabled: column?.locked === true,
				hoverTone: 'danger',
			},
		];
	}
	// Delete, unless the row leaves its delete tool out. Disabled while the row is locked.
	rowEditTools(row) {
		if (this.rowShowsDelete(row) !== true) {
			return [];
		}
		return [
			{
				id: 'delete',
				icon: EDIT_TOOL_ICONS.get('delete'),
				size: 'sm',
				tooltip: this.state.words.menuDelete,
				disabled: row?.locked === true,
				hoverTone: 'danger',
			},
		];
	}
	// The row's own showDelete wins. Otherwise the board's rowTools decides.
	rowShowsDelete(row) {
		if (row?.showDelete === true || row?.showDelete === false) {
			return row.showDelete === true;
		}
		return this.state.rowTools === true;
	}
	/*
	 * The lanes the card form's Status row offers, in board order. A lane the
	 * card may not enter is disabled, as in the card menu's Move to; the card's
	 * own lane stays open, since keeping it is no move.
	 */
	statusOptions(entry) {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const from = String(entry[this.laneField()] ?? '');
		const options = [];
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const laneId = laneIdOf(columns[index], index);
			if (laneId !== from && this.columnArchived(columns[index])) {
				continue;
			}
			options.push({
				value: laneId,
				label: columns[index]?.label || laneId,
				disabled: laneId !== from && this.laneRefuses(entry, laneId),
			});
		}
		return options;
	}
	/**
	 * Opens the edit dialog on a draft, building it on first use. The build
	 * lands in the state flush, so the first open waits one frame.
	 * @param {string} heading - Dialog heading.
	 * @param {Array} fields - Field rows the dialog paints.
	 * @param {object} draft - Row the dialog copies into its draft.
	 * @param {Array<object>} [tools] - The action row's tools.
	 * @param {Array<object>} [statusOptions] - The lanes a card's Status row offers.
	 * @returns {Promise<void>} Settles once the dialog is open.
	 */
	async openEditor(heading, fields, draft, tools, statusOptions) {
		// A read-only or locked board refuses every save, so it never offers the form.
		if (this.boardReadOnly()) {
			return;
		}
		/*
		 * The app learns which form opens and on what, so the content it puts in
		 * the editor slot can follow. An app that opens its own form prevents it.
		 */
		const opening = this.emit('task-board:editor-open', {
			kind: this.editKind,
			id: this.editId,
		}, {
			cancelable: true,
		});
		if (opening === false) {
			this.finishCreate();
			return;
		}
		if (!this.refs.edit) {
			this.state.editorMounted = true;
			await this.nextFrame();
		}
		const editor = this.refs.edit;
		if (!editor) {
			return;
		}
		/*
		 * The first request builds the dialog. One frame paints the board's half,
		 * not the editor's: its modal ref exists once the editor has mounted, and
		 * opening before that opened nothing.
		 */
		await editor.lifecycle.whenMounted;
		editor.state.heading = heading;
		editor.state.fields = fields;
		editor.state.assigneeOptions = assigneeItems(this.state.assigneeOptions);
		editor.state.peopleSearch = this.state.peopleSearch;
		editor.state.sourceItemOptions = this.sourceItemOptions();
		editor.state.actions = this.editorTools(tools);
		editor.state.statusOptions = isArray(statusOptions) ? statusOptions : [];
		// A card form names no group field, so only a lane form shows the row.
		editor.state.groupOptions = this.groupOptions();
		await editor.openDraft(draft);
	}
	/*
	 * The app's tools, then the form's own, so delete stays last as on a card's
	 * strip: cardEditorActions on a card's form, columnEditorActions on a
	 * lane's, new or not.
	 */
	editorTools(tools) {
		let app = null;
		if (this.editKind === 'card' || this.editKind === 'card-create') {
			app = this.state.cardEditorActions;
		} else if (this.editKind === 'column' || this.editKind === 'column-create') {
			app = this.state.columnEditorActions;
		}
		return appActionItems(app, 'sm').concat(isArray(tools) ? tools : []);
	}
	/*
	 * Cards an item source may name, in board order. The title is the map
	 * refreshSourceLabels already built. The card being edited is left out;
	 * a column edit offers every card.
	 */
	sourceItemOptions() {
		this.refreshSourceLabels();
		const items = isArray(this.state.items) ? this.state.items : [];
		const keyName = this.dataKey();
		const editingCard = this.editKind === 'card';
		const editingId = String(this.editId ?? '');
		const labels = this.itemLabelMap;
		const options = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const value = itemKey(items[index], keyName);
			if (value === '') {
				continue;
			}
			if (editingCard && value === editingId) {
				continue;
			}
			options.push({
				value,
				label: labels[value],
			});
		}
		return options;
	}
	/**
	 * The edit dialog once an edit has been requested, else nothing. The board's
	 * editor slot passes on into the form's extra slot.
	 * @returns {Element|string} ui-task-edit, or an empty string.
	 */
	editorElement() {
		if (this.state.editorMounted !== true) {
			return '';
		}
		return this.htmlElement`<ui-task-edit #edit
			.state.surface=${this.state.editorSurface}
			.state.textDir=${this.state.textDir}
			.state.strings=${this.state.childStrings}
			.state.saveLabel=${this.editSaveLabel}
			.state.cancelLabel=${this.state.words.cancelEdit}
			@task-edit:save=${this.handleTaskEditSave}
			@task-edit:cancel=${this.handleTaskEditCancel}
			@task-edit:close=${this.handleTaskEditClose}
			@task-edit:action=${this.handleTaskEditAction}><slot name="editor" slot="extra"></slot></ui-task-edit>`;
	}
	editSaveLabel() {
		if (this.state.creating === true) {
			return this.state.words.createLabel;
		}
		return this.state.words.saveEdit;
	}
	/*
	 * Add column opens here. Nothing is added until Create. Cancel, Escape
	 * and close leave the board as it was, and the form has no delete.
	 */
	openColumnCreate() {
		this.editKind = 'column-create';
		this.editId = '';
		this.state.creating = true;
		return this.openEditor(this.state.words.newList, this.columnEditFields(), {
			label: this.state.words.newList,
		}, []);
	}
	/*
	 * A lane's plus, and a swimlane or scheduler cell's plus, open here on a
	 * draft for that lane and row. Create adds it. The form has no delete,
	 * duplicate or archive.
	 */
	openCardCreate(laneId, swimlaneId, at) {
		const laneField = this.laneField();
		const draft = {
			label: this.state.words.newTask,
			status: String(laneId),
		};
		draft[laneField] = String(laneId);
		const swimField = this.swimlaneField();
		const rowId = String(swimlaneId ?? '');
		if (swimField !== '' && rowId !== '') {
			draft[swimField] = rowId;
		}
		this.editKind = 'card-create';
		this.editId = '';
		this.editLaneId = String(laneId);
		this.editSwimlaneId = rowId;
		this.editAt = at === 'start' ? 'start' : 'end';
		this.state.creating = true;
		return this.openEditor(this.state.words.newTask, this.cardEditFields(), draft, [], this.statusOptions(draft));
	}
	finishCreate() {
		this.editKind = '';
		this.editId = '';
		this.editLaneId = '';
		this.editSwimlaneId = '';
		this.editAt = '';
		this.state.creating = false;
	}
	createColumnFromEdit(payload) {
		const column = {
			label: String(payload.label ?? '').trim() || this.state.words.newList,
			description: payload.description ?? '',
			priority: payload.priority ?? '',
			tags: isArray(payload.tags) ? payload.tags : [],
			assignee: assigneeItems(payload.assignee),
		};
		copyOptionalEditFields(column, payload);
		if (payload.statusType !== undefined && payload.statusType !== '') {
			column.statusType = payload.statusType;
		}
		if (payload.addPlacement === 'start' || payload.addPlacement === 'end') {
			column.addPlacement = payload.addPlacement;
		}
		if (payload.wipLimit !== undefined) {
			column.wipLimit = payload.wipLimit;
		}
		const created = this.addColumn(column);
		this.finishCreate();
		if (!created) {
			return;
		}
		this.keepColumnPicked(created.id);
		if (payload.group) {
			this.setColumnGroup(created.id, payload.group);
		}
		this.createdReveal = {
			id: created.id,
			kind: 'column',
		};
	}
	createCardFromEdit(payload) {
		const clicked = this.editLaneId;
		const chosenLane = String(payload.status ?? '');
		const laneId = chosenLane === '' ? clicked : chosenLane;
		const item = {
			label: String(payload.label ?? '').trim() || this.state.words.newTask,
			description: payload.description ?? '',
			priority: payload.priority ?? '',
			tags: isArray(payload.tags) ? payload.tags : [],
			assignee: assigneeItems(payload.assignee),
		};
		copyOptionalEditFields(item, payload);
		const swimField = this.swimlaneField();
		if (swimField !== '' && this.editSwimlaneId !== '') {
			item[swimField] = this.editSwimlaneId;
		}
		let atStart = this.editAt === 'start';
		if (laneId !== clicked) {
			const index = this.columnIndexOf(laneId);
			const column = index < 0 ? null : this.state.columns[index];
			atStart = column?.addPlacement !== 'end';
		}
		const created = atStart ? this.addCard(item, laneId, 0) : this.addCard(item, laneId);
		this.finishCreate();
		if (!created) {
			return;
		}
		this.createdReveal = {
			id: itemKey(created, this.dataKey()),
			kind: 'card',
		};
	}
	// The editor has closed and handed focus back, so a column or card it created can take the focus now.
	handleTaskEditClose() {
		const created = this.createdReveal;
		this.createdReveal = null;
		if (created) {
			this.revealNew(created.id, created.kind);
		}
	}
	handleTaskEditCancel() {
		if (this.editKind !== 'column-create' && this.editKind !== 'card-create') {
			return;
		}
		this.finishCreate();
	}
	handleTaskEditSave(domEvent) {
		const payload = domEvent.detail?.data;
		if (!payload) {
			return;
		}
		if (this.editKind === 'column-create') {
			this.createColumnFromEdit(payload);
			return;
		}
		if (this.editKind === 'card-create') {
			this.createCardFromEdit(payload);
			return;
		}
		if (this.editKind !== 'row' && !this.editId) {
			return;
		}
		if (this.editKind === 'row') {
			const rowPatch = {
				description: payload.description ?? '',
				priority: payload.priority ?? '',
				assignee: assigneeItems(payload.assignee),
			};
			const rowLabel = String(payload.label ?? '').trim();
			if (rowLabel !== '') {
				rowPatch.label = rowLabel;
			}
			this.updateSwimlane(this.editId, rowPatch);
			return;
		}
		if (this.editKind === 'card') {
			const cardPatch = {
				label: payload.label,
				description: payload.description,
				priority: payload.priority,
				tags: isArray(payload.tags) ? payload.tags : [],
				assignee: assigneeItems(payload.assignee),
			};
			copyOptionalEditFields(cardPatch, payload, this.findItem(this.editId));
			this.saveCardEdit(this.editId, cardPatch, String(payload.status ?? ''));
			return;
		}
		const columnPatch = {
			description: payload.description ?? '',
			priority: payload.priority ?? '',
			tags: isArray(payload.tags) ? payload.tags : [],
			assignee: assigneeItems(payload.assignee),
		};
		// A title that trims to nothing keeps the lane's own.
		const label = String(payload.label ?? '').trim();
		if (label !== '') {
			columnPatch.label = label;
		}
		copyOptionalEditFields(columnPatch, payload, this.state.columns[this.columnIndexOf(this.editId)]);
		this.copyLaneRules(columnPatch, payload, this.editId);
		this.updateColumn(this.editId, columnPatch);
		if (payload.group !== undefined) {
			this.setColumnGroup(this.editId, payload.group);
		}
	}
	/*
	 * The fields land first, so a refused move costs only the move. A new
	 * status then moves the card to the end of that lane, as the card menu's
	 * Move to does; the lane it is in already is no move.
	 */
	saveCardEdit(id, patch, status) {
		if (!this.updateCard(id, patch)) {
			return;
		}
		const entry = this.findItem(id);
		if (status !== '' && entry && status !== String(entry[this.laneField()] ?? '')) {
			this.moveCardToColumn(id, status);
		}
	}
	/*
	 * A lane form's own rules, each written only when it changed, so a save
	 * leaves the descriptor as lean as it was. None lifts the lane's own cap,
	 * and a cap the board declares for the lane takes -1 to lift.
	 */
	copyLaneRules(patch, payload, id) {
		const index = this.columnIndexOf(id);
		const column = this.state.columns[index];
		if (!column) {
			return;
		}
		if (payload.statusType !== undefined && payload.statusType !== String(column.statusType || '')) {
			patch.statusType = payload.statusType;
		}
		const placement = column.addPlacement === 'end' ? 'end' : 'start';
		if (payload.addPlacement !== undefined && payload.addPlacement !== placement) {
			patch.addPlacement = payload.addPlacement;
		}
		if (payload.wipLimit === undefined) {
			return;
		}
		const laneId = laneIdOf(column, index);
		if ((payload.wipLimit ?? -1) === wipLimitFor(this.mergedWipLimits(), laneId)) {
			return;
		}
		patch.wipLimit = payload.wipLimit ?? (wipLimitFor(this.state.wipLimits, laneId) >= 0 ? -1 : null);
	}
	/*
	 * A tool in the editor's action row runs the board's own path. Delete asks
	 * over the open form and closes it only on a yes, so a no keeps the draft.
	 * Duplicate and Archive save the draft first, so the copy, or the card put
	 * away, is the card as the form showed it.
	 */
	async handleTaskEditAction(domEvent) {
		const value = domEvent.detail?.data?.value;
		const id = this.editId;
		const editor = this.refs.edit;
		const action = appActionOf(value);
		// The app's tool, on a new task's form too. draft is what the form shows; nothing is saved.
		if (action !== '') {
			this.emit('task-board:editor-action', {
				action,
				id,
				kind: this.editKind,
				draft: editor ? editor.savePayload() : null,
			});
			return;
		}
		if (this.state.creating === true) {
			return;
		}
		if (!value || !editor || (this.editKind !== 'row' && !id)) {
			return;
		}
		if (value === 'delete') {
			if (this.editKind === 'column') {
				await this.confirmRemoveColumn(id, true);
				return;
			}
			if (this.editKind === 'row') {
				await this.confirmRemoveSwimlane(id, true);
				return;
			}
			await this.confirmRemoveCard(id, true);
			return;
		}
		await editor.save();
		if (value === 'duplicate') {
			this.duplicateCard(id);
			return;
		}
		if (value === 'archive') {
			this.archiveFocusedCard(id);
		}
	}
	handleColumnEdit(domEvent) {
		const data = domEvent.detail?.data;
		if (!data?.id || !data.field) {
			return;
		}
		const patch = {
			[data.field]: data.value,
		};
		const landed = this.updateColumn(data.id, patch);
		if (!landed) {
			// Cancel on the host that was edited, not the first row's.
			const column = this.columnFor(data.id, data.swimlaneId) || this.columnById(data.id);
			column?.cancelEdit();
		}
	}
	laneMembers(laneId, swimlaneId) {
		const items = isArray(this.state.items) ? this.state.items : [];
		const members = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const entry = items[index];
			if (this.cellHolds(entry, laneId, swimlaneId)) {
				members.push(entry);
			}
		}
		return members;
	}
	announce(text) {
		const live = this.refs.live;
		if (!live) {
			return;
		}
		live.textContent = '';
		live.textContent = text || '';
	}
	/**
	 * The painted lanes, in painted order: the flat lane list, then each
	 * swimlane row's lanes in row order. It reads the lists' drawn rows, so it
	 * never walks the cards under the lanes.
	 * @returns {Array<Element>} ui-task-column hosts.
	 */
	columns() {
		const columns = this.list('boardLanes')?.rows() || [];
		const rows = this.list('grid')?.rows() || [];
		const rowCount = rows.length;
		for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
			const lanes = rows[rowIndex].columns();
			const laneCount = lanes.length;
			for (let laneIndex = 0; laneIndex < laneCount; laneIndex += 1) {
				columns.push(lanes[laneIndex]);
			}
		}
		return columns;
	}
	/**
	 * The board's horizontal scrollport. It is the viewport inside
	 * ui-scroll-area, not an ancestor a walk from a lane can see, so pan,
	 * reveal and column drag take it from here.
	 * @returns {Element|null} The scroll-area viewport, once mounted.
	 */
	boardScrollElement() {
		return this.refs?.scroller?.scrollingElement?.() ?? null;
	}
	/**
	 * The items the scroll area's arrows step by: every painted lane. A row's
	 * cells sit in the row's own shadow root, out of reach of a selector, so
	 * the area runs columns as the board. Rows share their tracks, so the
	 * cells of one column start together and are one stop.
	 * @returns {Function} The board's columns method, for the area's itemSource.
	 */
	scrollItemSource() {
		return this.columns;
	}
	ensureBoardPan() {
		const scroller = this.boardScrollElement();
		if (!scroller) {
			return null;
		}
		if (this.boardPan) {
			return this.boardPan;
		}
		this.boardPan = EdgeScroll.create(scroller, {
			scroller,
			axes: 'x',
			onScroll: this.onBoardPan,
		});
		return this.boardPan;
	}
	/**
	 * Pan the board when the pointer sits in the scrollport's inline edge.
	 * The column's own edge scroll still owns the ancestor's block axis.
	 * @param {number} clientX - Pointer X.
	 * @param {number} clientY - Pointer Y.
	 * @returns {void}
	 */
	feedBoardPan(clientX, clientY) {
		const x = Number(clientX);
		const y = Number(clientY);
		if (Number.isFinite(x) && Number.isFinite(y)) {
			const pan = this.ensureBoardPan();
			if (pan) {
				pan.update(x, y);
			}
		}
	}
	stopBoardPan() {
		if (!this.boardPan) {
			return;
		}
		this.boardPan.stop();
	}
	/**
	 * Scroll the card list under a dragged card while the pointer sits in that
	 * list's block edge, whichever lane it is: the source or another. One
	 * session, moved to the next lane's list as the pointer crosses lanes, and
	 * stopped off every lane. Each scroll re-aims the drag (onBoardPan).
	 * @param {Element|null} column - The lane under the pointer.
	 * @param {number} clientX - Pointer X.
	 * @param {number} clientY - Pointer Y.
	 * @returns {void}
	 */
	feedLaneScroll(column, clientX, clientY) {
		const scroller = column?.cardScroller() ?? null;
		if (scroller !== this.laneScrollElement) {
			this.stopLaneScroll();
			if (!scroller) {
				return;
			}
			this.laneScrollElement = scroller;
			this.laneScroll = EdgeScroll.create(scroller, {
				scroller,
				axes: 'y',
				onScroll: this.onBoardPan,
			});
		}
		const x = Number(clientX);
		const y = Number(clientY);
		if (this.laneScroll && Number.isFinite(x) && Number.isFinite(y)) {
			this.laneScroll.update(x, y);
		}
	}
	stopLaneScroll() {
		this.laneScroll?.stop();
		this.laneScroll = null;
		this.laneScrollElement = null;
	}
	/**
	 * The board scrolled under a held pointer. Re-resolve the active drag
	 * the same way DragReorder does after its own edge-scroll tick.
	 * @returns {void}
	 */
	reframeActiveDrag() {
		if (this.columnDrag?.active === true) {
			this.columnDrag.onEdgeScroll();
			return;
		}
		if (this.groupDrag?.active === true) {
			this.groupDrag.onEdgeScroll();
			return;
		}
		const columns = this.columns();
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const drag = columns[index].drag;
			if (drag?.active === true) {
				drag.onEdgeScroll();
				return;
			}
		}
	}
	/**
	 * Inline axis on the board scrollport, block axis on the nearest
	 * overflowing ancestor. ui-scroll-to only sends a container to an edge.
	 * @param {Element} element - Painted column or card.
	 * @returns {void}
	 */
	revealTarget(element) {
		const scroller = this.boardScrollElement();
		revealInScroller(scroller, element, 'inline');
		const vertical = findScrollableAncestor(element);
		if (vertical && vertical !== scroller) {
			revealInScroller(vertical, element, 'block');
		}
	}
	/**
	 * Bring a painted column into view.
	 * @param {string} id - Column id.
	 * @returns {boolean} Whether that column is painted.
	 */
	scrollToColumn(id) {
		const column = this.columnById(id);
		if (!column) {
			return false;
		}
		this.revealTarget(column);
		return true;
	}
	/**
	 * Bring a card into view. A card past its lane's window is drawn on the
	 * way: the lane comes into view and its card list scrolls to the card.
	 * @param {string} id - Card id.
	 * @returns {boolean} Whether a lane shows that card.
	 */
	scrollToCard(id) {
		const card = this.cardById(id);
		if (card) {
			this.revealTarget(card);
			return true;
		}
		const column = this.columnShowing(id);
		if (!column) {
			return false;
		}
		this.revealTarget(column);
		column.revealCard(id);
		return true;
	}
	/**
	 * The lane that shows card `id`, drawn or not: a long lane draws only the
	 * cards its window reaches.
	 * @param {string} id - Card id.
	 * @returns {Element|null} The lane, or null when none shows it.
	 */
	columnShowing(id) {
		const columns = this.columns();
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			if (columns[index].shownIndexOf(id) >= 0) {
				return columns[index];
			}
		}
		return null;
	}
	cardById(id) {
		const needle = String(id);
		const key = this.dataKey();
		const cards = this.cards();
		const count = cards.length;
		for (let index = 0; index < count; index += 1) {
			if (itemKey(cards[index].state, key) === needle) {
				return cards[index];
			}
		}
		return null;
	}
	/*
	 * Spots whose cards are out of reach, one entry per sync. Keyed by
	 * swimlane id and lane id; a flat board uses an empty swimlane id. A
	 * grid lane is folded when its row is collapsed or the lane itself is.
	 * Hosts take that fold a render later, so the tab stop reads this set.
	 */
	foldedCardSpots() {
		const folded = new Set();
		if (this.swimlaneField() === '') {
			const lanes = isArray(this.state.lanes) ? this.state.lanes : [];
			const count = lanes.length;
			for (let index = 0; index < count; index += 1) {
				const lane = lanes[index];
				if (laneFolded(lane)) {
					folded.add(this.cellKey(lane?.id, ''));
				}
			}
			return folded;
		}
		const rows = isArray(this.state.grid) ? this.state.grid : [];
		const rowCount = rows.length;
		for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
			const row = rows[rowIndex];
			const lanes = isArray(row?.lanes) ? row.lanes : [];
			const rowClosed = row?.collapsed === true;
			const laneCount = lanes.length;
			for (let laneIndex = 0; laneIndex < laneCount; laneIndex += 1) {
				const lane = lanes[laneIndex];
				if (rowClosed || laneFolded(lane)) {
					folded.add(this.cellKey(lane?.id, row?.id));
				}
			}
		}
		return folded;
	}
	/*
	 * Whether the card's lane is open in the descriptors. A card that has
	 * not painted yet keeps the tab stop only while its spot is open.
	 * An archived card has no spot, so it must not hold the stop while the
	 * pass waits for a paint that will not come.
	 */
	cardSpotOpen(entry, folded) {
		if (!entry || this.cardArchived(entry) === true) {
			return false;
		}
		const spot = this.sourceCardSpot(entry);
		return folded.has(this.cellKey(spot.laneId, spot.swimlaneId)) !== true;
	}
	/*
	 * Whether a painted card can take focus: not disabled, and not inside a
	 * folded column, cell or swimlane row. `folded` is this pass's descriptor
	 * set. The host still shows the previous fold, so only its ids are read:
	 * the column id, and the swimlane id from the column or the row host.
	 */
	cardFocusable(card, folded) {
		if (card.state.disabled === true) {
			return false;
		}
		const column = laneOf(card);
		const row = column?.getRootNode()?.host;
		const columnSwimlane = column?.state?.swimlaneId;
		let swimlaneId = '';
		if (isString(columnSwimlane) && columnSwimlane !== '') {
			swimlaneId = columnSwimlane;
		} else if (isSwimlaneRow(row)) {
			swimlaneId = String(row.state?.id ?? '');
		}
		return folded.has(this.cellKey(column?.state?.id, swimlaneId)) !== true;
	}
	syncCardTabStops() {
		const cards = this.cards();
		const count = cards.length;
		if (count === 0) {
			return;
		}
		const key = this.dataKey();
		const folded = this.foldedCardSpots();
		let focusId = this.focusId;
		let focusOk = false;
		let painted = false;
		if (focusId) {
			for (let index = 0; index < count; index += 1) {
				if (itemKey(cards[index].state, key) === focusId) {
					painted = true;
					focusOk = this.cardFocusable(cards[index], folded);
					break;
				}
			}
		}
		/*
		 * A card just added or moved paints in a later render (a level later in
		 * a swimlane grid). Keep its focus while it is still in the master list
		 * and its spot is open, rather than handing focus to the first card,
		 * which is how an Add in one row used to focus a card in another.
		 */
		const pending = focusId && painted !== true ? this.findItem(focusId) : null;
		const awaitingPaint = Boolean(pending) && this.cardSpotOpen(pending, folded);
		if (focusOk !== true && awaitingPaint !== true) {
			focusId = '';
			for (let index = 0; index < count; index += 1) {
				if (this.cardFocusable(cards[index], folded)) {
					focusId = itemKey(cards[index].state, key);
					break;
				}
			}
			this.focusId = focusId;
		}
		for (let index = 0; index < count; index += 1) {
			const card = cards[index];
			const focused = this.cardFocusable(card, folded) && itemKey(card.state, key) === focusId;
			card.setAttribute('data-task-id', itemKey(card.state, key));
			card.setAttribute('role', 'listitem');
			card.tabIndex = focused ? 0 : -1;
			card.toggleAttribute('data-focused', focused);
		}
	}
	syncColumnTabStops(component) {
		const board = component || this;
		const columns = board.columns();
		const count = columns.length;
		if (count === 0) {
			return;
		}
		const enabled = board.state.columnReorderable === true && !board.boardReadOnly();
		if (enabled !== true) {
			for (let index = 0; index < count; index += 1) {
				columns[index].setHeaderTabStop(false);
			}
			return;
		}
		let focusId = board.focusColumnId;
		const descriptors = isArray(board.state.columns) ? board.state.columns : [];
		const focusIndex = board.columnIndexOf(focusId);
		if (focusIndex < 0 || columnHoldsPlace(descriptors[focusIndex])) {
			focusId = '';
			const descCount = descriptors.length;
			for (let index = 0; index < descCount; index += 1) {
				if (!columnHoldsPlace(descriptors[index])) {
					focusId = laneIdOf(descriptors[index], index);
					break;
				}
			}
			board.focusColumnId = focusId;
		}
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			const id = String(column.state.id);
			column.setHeaderTabStop(enabled && !columnHoldsPlace(column.state) && id === focusId);
		}
	}
	onFocusPending(component) {
		const board = component || this;
		board.syncCardTabStops();
		board.paintGrab();
		const card = board.cardById(board.focusId);
		if (card) {
			board.focusRetry = 0;
			card.focus();
			return;
		}
		/*
		 * Not painted yet: try again next frame, a bounded number of times.
		 * An archived card never paints, so another frame would wait on it. A
		 * card past its lane's window is drawn once that lane scrolls to it. The
		 * scroll is aimed again each frame: a long jump reads row heights the
		 * window has not measured, and each frame measures the rows it lands on.
		 */
		const pendingFocus = board.focusId ? board.findItem(board.focusId) : null;
		if (pendingFocus && board.cardArchived(pendingFocus) !== true && board.focusRetry < FOCUS_RETRY_FRAMES) {
			board.columnShowing(board.focusId)?.revealCard(board.focusId);
			board.focusRetry += 1;
			globalThis.requestAnimationFrame(board.focusRetryTick);
			return;
		}
		board.focusRetry = 0;
	}
	onFocusColumnPending(component) {
		const board = component || this;
		board.syncColumnTabStops();
		board.paintGrab();
		// Stay in the swimlane row the keyboard is working in.
		const column = board.columnFor(board.focusColumnId, board.focusColumnSwimlane) || board.columnById(board.focusColumnId);
		const head = column?.refs.head;
		if (head) {
			head.focus();
		}
	}
	paintGrab() {
		const cardGrab = this.cardGrab.session;
		const columnGrab = this.columnGrab.session;
		const grabbedId = cardGrab ? cardGrab.id : '';
		const cards = this.cards();
		const cardCount = cards.length;
		const key = this.dataKey();
		for (let index = 0; index < cardCount; index += 1) {
			const card = cards[index];
			markCardGrabbed(card, itemKey(card.state, key) === grabbedId);
		}
		const columns = this.columns();
		const columnCount = columns.length;
		let grabbedColumnId = '';
		if (columnGrab) {
			grabbedColumnId = String(columnGrab.id);
		}
		for (let index = 0; index < columnCount; index += 1) {
			const column = columns[index];
			const columnId = String(column.state.id);
			column.setHeaderGrabbed(columnId === grabbedColumnId);
		}
	}
	handleCardKey(domEvent) {
		const data = domEvent.detail?.data;
		const id = data?.id;
		const key = data?.key;
		if (!id || !key) {
			return;
		}
		if (this.cardKeyActs(id, key, data) === true) {
			domEvent.preventDefault();
		}
	}
	/**
	 * Act on a card key. Escape during a grab is left for the layer stack.
	 * @param {*} id - Card id.
	 * @param {string} key - Key name.
	 * @param {object} data - Relay payload.
	 * @returns {boolean} Whether the board claimed the key.
	 */
	cardKeyActs(id, key, data) {
		if (data.alt === true && data.shift === true && (key === 'ArrowUp' || key === 'ArrowDown')) {
			if (this.swimlaneField() !== '') {
				this.moveAcrossSwimlane(id, key === 'ArrowUp' ? -1 : 1);
				return true;
			}
		}
		if (this.state.cardMenu === true && (key === 'ContextMenu' || (key === 'F10' && data.shift === true))) {
			return this.openCardMenuOnCard(id);
		}
		switch (key) {
			case 'ArrowUp': {
				this.stepFocusOrGrab(id, 0, -1);
				return true;
			}
			case 'ArrowDown': {
				this.stepFocusOrGrab(id, 0, 1);
				return true;
			}
			case 'ArrowLeft': {
				this.stepFocusOrGrab(id, -1, 0);
				return true;
			}
			case 'ArrowRight': {
				this.stepFocusOrGrab(id, 1, 0);
				return true;
			}
			case 'Home': {
				this.moveFocus(id, 0, 0, 'start');
				return true;
			}
			case 'End': {
				this.moveFocus(id, 0, 0, 'end');
				return true;
			}
			case ' ': {
				this.cardGrab.toggle(id);
				return true;
			}
			case 'Enter': {
				if (this.cardGrab.active() === true) {
					this.cardGrab.drop();
					return true;
				}
				this.activateCard(id);
				return true;
			}
			case 'Escape': {
				return this.releaseEscape();
			}
			case 'Delete':
			case 'Backspace': {
				if (this.state.confirmKeyDelete === true) {
					this.confirmRemoveCard(id);
					return true;
				}
				this.removeFocusedCard(id);
				return true;
			}
			default: {
				return false;
			}
		}
	}
	hotkeyIsForThis(keyEvent) {
		const path = keyEvent.composedPath();
		const count = path.length;
		for (let index = 0; index < count; index += 1) {
			if (path[index] === this) {
				return true;
			}
		}
		return false;
	}
	hotkeyBlockedByEdit(keyEvent) {
		const path = keyEvent.composedPath();
		const count = path.length;
		for (let index = 0; index < count; index += 1) {
			const node = path[index];
			if (isFunction(node?.isEditing) && node.isEditing()) {
				return true;
			}
		}
		return false;
	}
	handleUndoHotkey(keyEvent) {
		if (!this.hotkeyIsForThis(keyEvent)) {
			return;
		}
		if (this.hotkeyBlockedByEdit(keyEvent)) {
			return;
		}
		keyEvent.preventDefault();
		this.undo();
	}
	handleRedoHotkey(keyEvent) {
		if (!this.hotkeyIsForThis(keyEvent)) {
			return;
		}
		if (this.hotkeyBlockedByEdit(keyEvent)) {
			return;
		}
		keyEvent.preventDefault();
		this.redo();
	}
	/**
	 * `mod+a` selects every painted card. The ledger's scope decision is the
	 * whole board, not the focused column. An open editor keeps the chord.
	 * @param {KeyboardEvent} keyEvent - The hotkey event.
	 * @returns {void}
	 */
	handleSelectAllHotkey(keyEvent) {
		if (!this.hotkeyIsForThis(keyEvent)) {
			return;
		}
		if (this.hotkeyBlockedByEdit(keyEvent)) {
			return;
		}
		if (this.state.selectionMode !== 'multiple') {
			return;
		}
		keyEvent.preventDefault();
		this.selectAll();
	}
	/**
	 * Document listener. A press whose path does not include this board
	 * clears the selection. Presses inside the board do not.
	 * @param {Event} domEvent - pointerdown.
	 * @returns {void}
	 */
	handleEvent(domEvent) {
		if (domEvent.type !== 'pointerdown') {
			return;
		}
		if (this.selection.size === 0) {
			return;
		}
		const path = domEvent.composedPath();
		const count = path.length;
		for (let index = 0; index < count; index += 1) {
			if (path[index] === this) {
				return;
			}
		}
		this.clearSelection();
	}
	/**
	 * Escape with nothing grabbed. A grab is a layer, so the stack cancels
	 * it. A selection is cleared here. With neither, the key is left for
	 * the surface around the board.
	 * @returns {boolean} Whether the selection was cleared.
	 */
	releaseEscape() {
		if (this.cardGrab.active() === true || this.columnGrab.active() === true) {
			return false;
		}
		if (this.selection.size === 0) {
			return false;
		}
		this.clearSelection();
		return true;
	}
	neighborAfterRemove(id) {
		const entry = this.findItem(id);
		if (!entry) {
			return {
				cardId: '',
				columnId: '',
			};
		}
		const laneId = String(entry[this.laneField()] ?? '');
		const swimField = this.swimlaneField();
		const swimlane = swimField === '' ? undefined : String(entry[swimField] ?? '');
		const members = this.laneMembers(laneId, swimlane);
		const needle = String(id);
		const key = this.dataKey();
		let slot = -1;
		const count = members.length;
		for (let index = 0; index < count; index += 1) {
			if (itemKey(members[index], key) === needle) {
				slot = index;
				break;
			}
		}
		let cardId = '';
		if (slot >= 0) {
			const next = members[slot + 1];
			const prev = members[slot - 1];
			if (next) {
				cardId = itemKey(next, key);
			} else if (prev) {
				cardId = itemKey(prev, key);
			}
		}
		return {
			cardId,
			columnId: laneId,
		};
	}
	/**
	 * Land focus on a card, else that lane's head, else the board. Delete,
	 * archive and restore share this. archiveCard and restoreCard do not
	 * call it, so a code call does not pick a landing of its own.
	 * @param {{cardId: string, columnId: string}} next - Where to land.
	 * @returns {void}
	 */
	focusLanding(next) {
		if (next.cardId) {
			this.focusId = next.cardId;
			this.onFocusPending();
			return;
		}
		if (next.columnId) {
			this.focusColumnId = next.columnId;
			this.onFocusColumnPending();
			if (this.columnById(next.columnId)?.refs.head) {
				return;
			}
		}
		this.focus();
	}
	/**
	 * Focus the board itself: the frame inside it. The host carries no tabindex,
	 * because a shadow host with one of its own is left out of the Tab order
	 * together with everything inside it, the cards included. Focus lands here
	 * when a delete leaves no card and no column head to focus, so the board's
	 * hotkeys still reach it.
	 * @param {FocusOptions} [options] - Native focus options.
	 * @returns {void}
	 */
	focus(options) {
		this.refs.frame?.focus(options);
	}
	/**
	 * Ask before a delete: the modal confirm, whose Delete answers on a held
	 * press. With confirmDelete false every delete answers yes.
	 * @param {string} heading - The question.
	 * @param {string} description - What goes, and how it comes back.
	 * @returns {Promise<boolean>} Whether to delete.
	 */
	async confirmDeletion(heading, description) {
		return await this.askDeletion(heading, description, false) === 'action';
	}
	/**
	 * The delete question with its answer: 'action' deletes, 'alternate'
	 * archives instead, 'cancel' keeps it. Archive is offered only when the
	 * caller says the target can be archived; it answers on a plain press.
	 * @param {string} heading - The question.
	 * @param {string} description - What goes, and how it comes back.
	 * @param {boolean} offerArchive - Whether Archive is a way out.
	 * @returns {Promise<'action'|'alternate'|'cancel'>} The answer.
	 */
	async askDeletion(heading, description, offerArchive) {
		if (this.state.confirmDelete === false) {
			return 'action';
		}
		const words = this.state.words;
		return this.choose(heading, {
			description,
			actionLabel: words.deleteAction,
			cancelLabel: words.deleteCancel,
			holdHint: words.deleteHoldHint,
			actionIcon: 'trash-2',
			hold: true,
			alternateLabel: offerArchive === true ? words.deleteArchiveAction : '',
			alternateIcon: 'archive',
		});
	}
	// Whether a delete question about this card offers Archive: the board archives, and the card could be archived now.
	cardOffersArchive(entry) {
		return this.state.archivable === true && this.cardArchived(entry) !== true && this.archiveRefusal(entry) === '';
	}
	// Whether a delete question about this lane offers Archive: the board archives, the lane shows Archive, and it is not archived or locked.
	columnOffersArchive(column) {
		return this.state.archivable === true && column?.showArchive !== false && column?.locked !== true && this.columnArchived(column) !== true;
	}
	/**
	 * Delete a card the way its delete button does: ask, then take the Delete
	 * key's path, gated, undoable, with focus moving on. While archivable the
	 * question also offers Archive, which archives the card the way its menu
	 * does. A card that left while the question was open is left alone.
	 * @param {string} id - Card identity.
	 * @param {boolean} [fromEditor] - The edit form asked: it closes on a yes, before the card leaves.
	 * @returns {Promise<boolean>} Whether the card was removed or archived.
	 */
	async confirmRemoveCard(id, fromEditor) {
		const entry = this.findItem(id);
		if (!entry) {
			return false;
		}
		const words = this.state.words;
		const heading = fillText(words.deleteCardHeading, entry.label || words.cardFallback);
		const answer = await this.askDeletion(heading, words.deleteCardText, this.cardOffersArchive(entry));
		if (answer === 'cancel' || !this.findItem(id)) {
			return false;
		}
		// Focus can only move on to the neighbour once the form is gone.
		if (fromEditor === true) {
			await this.refs.edit?.closeEditor();
		}
		if (answer === 'alternate') {
			return this.archiveFocusedCard(id);
		}
		return this.removeFocusedCard(id);
	}
	async handleCardRemove(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return;
		}
		await this.confirmRemoveCard(id);
	}
	/**
	 * Delete a lane the way its delete button does: ask, naming how many cards
	 * go with it, then remove the lane and its cards as one undoable step and
	 * focus the next lane's head. While archivable the question also offers
	 * Archive, which archives the lane the way its strip does. A lane that left
	 * meanwhile is left alone.
	 * @param {string} id - Column id.
	 * @param {boolean} [fromEditor] - The edit form asked: it closes on a yes, before the lane leaves.
	 * @returns {Promise<boolean>} Whether the lane was removed or archived.
	 */
	async confirmRemoveColumn(id, fromEditor) {
		const index = this.columnIndexOf(id);
		if (index < 0) {
			return false;
		}
		const words = this.state.words;
		const column = this.state.columns[index];
		const heading = fillText(words.deleteColumnHeading, column.label || id || words.columnFallback);
		const answer = await this.askDeletion(heading, this.columnDeletionText(id), this.columnOffersArchive(column));
		if (answer === 'cancel' || this.columnIndexOf(id) < 0) {
			return false;
		}
		if (fromEditor === true) {
			await this.refs.edit?.closeEditor();
		}
		if (answer === 'alternate') {
			return this.archiveColumnFrom(id);
		}
		return this.removeFocusedColumn(id);
	}
	/**
	 * Delete a row the way its delete button does: ask, naming how many cards
	 * go with it, then remove the row and its cards as one undoable step. A
	 * row that left meanwhile is left alone.
	 * @param {string} id - Swimlane id.
	 * @param {boolean} [fromEditor] - The edit form asked: it closes on a yes, before the row leaves.
	 * @returns {Promise<boolean>} Whether the row was removed.
	 */
	async confirmRemoveSwimlane(id, fromEditor) {
		const index = this.swimlaneIndexOf(id);
		if (index < 0) {
			return false;
		}
		const words = this.state.words;
		const row = this.state.swimlanes[index];
		const heading = fillText(words.deleteRowHeading, row.label || id || words.unassignedSwimlane);
		const accepted = await this.confirmDeletion(heading, this.rowDeletionText(id));
		if (accepted !== true || this.swimlaneIndexOf(id) < 0) {
			return false;
		}
		if (fromEditor === true) {
			await this.refs.edit?.closeEditor();
		}
		return this.removeSwimlane(id);
	}
	rowDeletionText(id) {
		const words = this.state.words;
		const count = this.swimlaneCardCount(id);
		if (count === 0) {
			return words.deleteRowEmpty;
		}
		if (count === 1) {
			return words.deleteRowOne;
		}
		return fillText(words.deleteRowMany, count);
	}
	// What a lane delete takes with it, in words.
	columnDeletionText(id) {
		const words = this.state.words;
		const count = this.laneCardCount(id);
		if (count === 0) {
			return words.deleteColumnEmpty;
		}
		if (count === 1) {
			return words.deleteColumnOne;
		}
		return fillText(words.deleteColumnMany, count);
	}
	/**
	 * Remove a lane and focus the head of the lane after it, else the one
	 * before, else the board.
	 * @param {string} id - Column id.
	 * @returns {boolean} Whether the lane was removed.
	 */
	removeFocusedColumn(id) {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const index = this.columnIndexOf(id);
		let neighbor = '';
		if (columns[index + 1]) {
			neighbor = laneIdOf(columns[index + 1], index + 1);
		} else if (index > 0 && columns[index - 1]) {
			neighbor = laneIdOf(columns[index - 1], index - 1);
		}
		if (!this.removeColumn(id)) {
			return false;
		}
		this.focusLanding({
			cardId: '',
			columnId: neighbor,
		});
		return true;
	}
	async handleColumnRemove(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return;
		}
		await this.confirmRemoveColumn(id);
	}
	/**
	 * Take a card off the lane and move focus to its neighbour. An open title
	 * editor leaves the card. `action` chooses the leave. archiveCard and
	 * removeCard do not choose the landing; this does, afterwards.
	 * @param {string} id - Card id.
	 * @param {string} action - 'remove' or 'archive'.
	 * @returns {boolean} Whether the card left.
	 */
	leaveFocusedCard(id, action) {
		const card = this.cardById(id);
		if (isFunction(card?.isEditing) && card.isEditing() === true) {
			return false;
		}
		const next = this.neighborAfterRemove(id);
		const landed = action === 'archive' ? this.archiveCard(id) : this.removeCard(id);
		if (landed !== true) {
			return false;
		}
		this.focusLanding(next);
		return true;
	}
	removeFocusedCard(id) {
		return this.leaveFocusedCard(id, 'remove');
	}
	/**
	 * Archive the card the menu named and move focus to its neighbour.
	 * @param {string} id - Card id.
	 * @returns {boolean} Whether it was archived.
	 */
	archiveFocusedCard(id) {
		return this.leaveFocusedCard(id, 'archive');
	}
	/**
	 * The keyboard grab of card `id` (cardGrab's begin). A column grab lets go
	 * quietly; the grab's paint repaints both.
	 * @param {string} id - Card identity.
	 * @returns {object|null} The session, or null when the card is not on the board.
	 */
	beginCardGrab(id) {
		const entry = this.findItem(id);
		if (!entry) {
			return null;
		}
		this.releaseGroupGrab();
		this.columnGrab.clear();
		const laneId = String(entry[this.laneField()] ?? '');
		const swimField = this.swimlaneField();
		const swimlane = swimField === '' ? '' : String(entry[swimField] ?? '');
		const members = this.laneMembers(laneId, swimField === '' ? undefined : swimlane);
		let fromIndex = 0;
		const count = members.length;
		for (let index = 0; index < count; index += 1) {
			if (members[index] === entry) {
				fromIndex = index;
				break;
			}
		}
		this.focusId = id;
		this.announce(fillText(this.state.words.grabbedCard, entry.label || id));
		return {
			id,
			fromLane: laneId,
			fromIndex,
			destLane: laneId,
			destIndex: fromIndex,
			fromSwimlane: swimlane,
			destSwimlane: swimlane,
		};
	}
	/**
	 * Paint a card grab and the slot it is aimed at; null clears both.
	 * @param {object|null} grab - cardGrab's session.
	 * @returns {void}
	 */
	paintCardGrab(grab) {
		this.paintGrab();
		if (grab) {
			this.previewCardAim();
			return;
		}
		this.clearPreview();
	}
	placeCardGrab(grab) {
		return this.placeCard(grab.id, grab.destLane, grab.destIndex, grab.destSwimlane);
	}
	stepFocusOrGrab(id, laneDelta, itemDelta) {
		if (this.cardGrab.active()) {
			this.aimGrab(laneDelta, itemDelta);
			return;
		}
		this.moveFocus(id, laneDelta, itemDelta);
	}
	aimGrab(laneDelta, itemDelta) {
		const grab = this.cardGrab.session;
		if (!grab) {
			return;
		}
		if (this.swimlaneField() !== '') {
			this.aimGrabInGrid(laneDelta, itemDelta);
			return;
		}
		const columns = isArray(this.state.lanes) ? this.state.lanes : [];
		const columnCount = columns.length;
		let laneIndex = 0;
		for (let index = 0; index < columnCount; index += 1) {
			if (String(columns[index].id) === String(grab.destLane)) {
				laneIndex = index;
				break;
			}
		}
		const nextLane = nextUnlockedIndex(columns, laneIndex, laneDelta);
		const destLane = String(columns[nextLane].id);
		const destCount = this.laneMembers(destLane).length;
		const maxIndex = destLane === grab.fromLane ? Math.max(0, destCount - 1) : destCount;
		let destIndex = grab.destIndex;
		if (laneDelta !== 0) {
			destIndex = Math.min(grab.destIndex, maxIndex);
		}
		destIndex = Math.max(0, Math.min(maxIndex, destIndex + itemDelta));
		grab.destLane = destLane;
		grab.destIndex = destIndex;
		this.paintCardGrab(grab);
		const laneLabel = columns[nextLane].label || destLane;
		this.announce(fillText(this.state.words.dropOn, laneLabel, destIndex + 1));
	}
	previewCardAim() {
		const grab = this.cardGrab.session;
		if (!grab) {
			this.aimRetry = 0;
			return;
		}
		let dest = this.columnById(grab.destLane);
		let source = this.columnById(grab.fromLane);
		if (this.swimlaneField()) {
			dest = this.columnFor(grab.destLane, grab.destSwimlane);
			source = this.columnFor(grab.fromLane, grab.fromSwimlane);
		}
		if (!dest || !source) {
			this.clearPreview();
			return;
		}
		if (dest !== source && this.previewAllowed(grab.fromLane, grab.destLane, grab.id) !== true) {
			this.clearPreview();
			return;
		}
		// The grab counts places among the lane's cards; the mark counts the rows a long lane has drawn.
		const grabKey = String(grab.id);
		const aimDrawn = this.revealAim(dest, grab.destIndex, grabKey);
		const grabbed = this.cardById(grab.id);
		const destRows = rowsExcluding(dest, grabbed);
		const list = dest.refs?.list;
		const box = grabbed?.getBoundingClientRect();
		const extent = box ? box.height + flowGap(list, 'block') : 0;
		const payload = {
			host: dest,
			axis: 'block',
			extent,
			rows: destRows,
			list,
			grow: dest !== source,
			openAt: dest.drawnPosition(grab.destIndex, grabKey),
		};
		if (dest === source) {
			payload.closeAt = source.drawnPosition(grab.fromIndex, grabKey);
		} else {
			payload.source = {
				host: source,
				rows: rowsExcluding(source, grabbed),
				closeAt: source.drawnPosition(grab.fromIndex, grabKey),
			};
		}
		this.insertMark.show(payload);
		// A lane draws a far aim a frame after its scroll: open the mark again on the rows it draws.
		if (aimDrawn || this.aimRetry >= FOCUS_RETRY_FRAMES) {
			this.aimRetry = 0;
			return;
		}
		this.aimRetry += 1;
		globalThis.requestAnimationFrame(this.aimRetryTick);
	}
	/**
	 * Bring a card grab's aim into view before the mark opens there, while the
	 * rows rest where the last mark left them: the card the mark opens above,
	 * which the mark moves down out of the gap it leaves in view, or the lane's
	 * last card for the place past its end. A card the lane's window has not
	 * drawn is scrolled to first.
	 * @param {Element} dest - The lane the grab aims at.
	 * @param {number} place - The aim, a place among the lane's cards.
	 * @param {string} grabKey - The grabbed card, which is not a place.
	 * @returns {boolean} Whether the aim's card is drawn, or the lane has no card to aim at.
	 */
	revealAim(dest, place, grabKey) {
		const aimKey = dest.keyAtPlace(place, grabKey);
		if (aimKey === '') {
			return true;
		}
		let row = dest.rowById().get(aimKey);
		if (!row) {
			this.revealTarget(dest);
			dest.revealCard(aimKey);
			row = dest.rowById().get(aimKey);
		}
		if (!row) {
			return false;
		}
		this.revealTarget(row);
		return true;
	}
	/*
	 * A swimlane cell holds one row's cards and the column's cap. The count
	 * the cell paints is the column total, which is what the move gate uses.
	 */
	/*
	 * Each grid cell, once its row id is known: the archived cards of its
	 * lane in that row, and the cell's own search and tag picks. An empty
	 * archive still walks the cells, so the filters land when nothing is archived.
	 */
	stampGridSlots(rows) {
		if (!isArray(rows)) {
			return;
		}
		const archived = this.archivedRows;
		const rowTotal = rows.length;
		for (let rowIndex = 0; rowIndex < rowTotal; rowIndex += 1) {
			const cells = rows[rowIndex]?.lanes;
			const cellTotal = isArray(cells) ? cells.length : 0;
			for (let cellIndex = 0; cellIndex < cellTotal; cellIndex += 1) {
				const cell = cells[cellIndex];
				const slot = laneSlot(String(cell.id), String(cell.swimlaneId ?? ''));
				cell.archivedItems = archived?.get(slot) || NO_ARCHIVED_ROWS;
				cell.cardQuery = this.laneQueries.get(slot) || '';
				cell.filterValues = this.laneTagPicks.get(slot) || EMPTY_ROW_TAGS;
			}
		}
	}
	stampGridWipCounts() {
		const rows = this.state.grid;
		if (!isArray(rows)) {
			return;
		}
		const totals = new Map();
		const lanes = isArray(this.state.lanes) ? this.state.lanes : [];
		const laneTotal = lanes.length;
		for (let index = 0; index < laneTotal; index += 1) {
			const lane = lanes[index];
			const items = lane?.items;
			totals.set(String(lane?.id), isArray(items) ? items.length : 0);
		}
		const rowTotal = rows.length;
		for (let rowIndex = 0; rowIndex < rowTotal; rowIndex += 1) {
			const cells = rows[rowIndex]?.lanes;
			if (!isArray(cells)) {
				continue;
			}
			const cellTotal = cells.length;
			for (let cellIndex = 0; cellIndex < cellTotal; cellIndex += 1) {
				const cell = cells[cellIndex];
				const total = totals.get(String(cell?.id));
				if (typeof total === 'number') {
					cell.wipCount = total;
				}
			}
		}
	}
	/**
	 * Apply derived-row collapse. Declared rows already carry `collapsed`.
	 * @param {Array<object>} grid - Rows from `groupIntoGrid`.
	 * @returns {Array<object>} The same rows.
	 */
	withSwimlaneCollapse(grid) {
		const rows = isArray(grid) ? grid : [];
		const rowTotal = rows.length;
		for (let index = 0; index < rowTotal; index += 1) {
			const row = rows[index];
			if (this.closedSwimlanes?.has(String(row.id))) {
				row.collapsed = true;
			}
			this.applyCellCollapse(row);
		}
		return rows;
	}
	// A cell override wins over its column's collapsed, for that row only.
	applyCellCollapse(row) {
		if (this.cellCollapse.size === 0 || !isArray(row?.lanes)) {
			return;
		}
		const laneTotal = row.lanes.length;
		for (let laneIndex = 0; laneIndex < laneTotal; laneIndex += 1) {
			const lane = row.lanes[laneIndex];
			const key = this.cellKey(lane.id, row.id);
			if (this.cellCollapse.has(key)) {
				lane.collapsed = this.cellCollapse.get(key);
			}
		}
	}
	/**
	 * The painted row for `id`, or null.
	 * @param {string} id - Swimlane id.
	 * @returns {object|null} Row.
	 */
	swimlaneById(id) {
		const grid = isArray(this.state.grid) ? this.state.grid : [];
		const needle = String(id);
		const rowTotal = grid.length;
		for (let index = 0; index < rowTotal; index += 1) {
			if (String(grid[index].id) === needle) {
				return grid[index];
			}
		}
		return null;
	}
	/**
	 * Where a card sits in the grid.
	 * @param {string} id - Card identity.
	 * @returns {{rowIndex: number, laneIndex: number, itemIndex: number}|null} Spot.
	 */
	locateInGrid(id) {
		const grid = isArray(this.state.grid) ? this.state.grid : [];
		const needle = String(id);
		const key = this.dataKey();
		const rowTotal = grid.length;
		for (let rowIndex = 0; rowIndex < rowTotal; rowIndex += 1) {
			const lanes = grid[rowIndex]?.lanes;
			if (!isArray(lanes)) {
				continue;
			}
			const laneTotal = lanes.length;
			for (let laneIndex = 0; laneIndex < laneTotal; laneIndex += 1) {
				const members = lanes[laneIndex].items;
				if (!isArray(members)) {
					continue;
				}
				const memberTotal = members.length;
				for (let itemIndex = 0; itemIndex < memberTotal; itemIndex += 1) {
					if (itemKey(members[itemIndex], key) === needle) {
						return {
							rowIndex,
							laneIndex,
							itemIndex,
						};
					}
				}
			}
		}
		return null;
	}
	/**
	 * The cell in `rowIndex` whose lane id is `laneId`.
	 * @param {number} rowIndex - Swimlane index.
	 * @param {string} laneId - Lane id.
	 * @returns {{rowIndex: number, laneIndex: number}|null} Cell.
	 */
	cellAt(rowIndex, laneId) {
		const grid = isArray(this.state.grid) ? this.state.grid : [];
		const lanes = grid[rowIndex]?.lanes;
		if (!isArray(lanes)) {
			return null;
		}
		const needle = String(laneId);
		const laneTotal = lanes.length;
		for (let laneIndex = 0; laneIndex < laneTotal; laneIndex += 1) {
			if (String(lanes[laneIndex].id) === needle) {
				return {
					rowIndex,
					laneIndex,
				};
			}
		}
		return null;
	}
	/**
	 * Collapse or expand one swimlane row and repaint.
	 * @param {string} id - Swimlane id.
	 * @param {boolean} collapsed - Next state.
	 * @returns {boolean} Whether the request was applied.
	 */
	/*
	 * A group's lanes sit side by side, as tabs do: a member that sits apart
	 * moves up beside the group's first member. Arranging the groups is not a
	 * move, so it takes no history.
	 */
	gatherGroups() {
		const gathered = gatherGroupColumns(copyRawItems(this.state.columns), this.state.columnGroups);
		if (gathered && replaceItems(this.state.columns, gathered)) {
			this.stateBus?.notify('columns');
		}
	}
	/*
	 * A group set with collapsed folds its lanes, quietly, as the state it
	 * starts in. From then on the lanes are the truth: writeGroupFolds writes
	 * the flag back as they fold and open, so a group never folds again a lane
	 * the reader opened.
	 */
	applyGroupFolds() {
		const groups = isArray(this.state.columnGroups) ? this.state.columnGroups : [];
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const groupCount = groups.length;
		for (let index = 0; index < groupCount; index += 1) {
			const group = groups[index];
			const members = isArray(group?.columns) ? group.columns : [];
			if (group?.collapsed !== true) {
				continue;
			}
			const memberCount = members.length;
			for (let memberIndex = 0; memberIndex < memberCount; memberIndex += 1) {
				const column = columns[this.columnIndexOf(members[memberIndex])];
				if (column && column.collapsed !== true) {
					column.collapsed = true;
				}
			}
		}
	}
	/*
	 * A group reads folded while every lane it names is folded. The flag is
	 * written back whenever lanes fold or open, so a saved document and a page
	 * that reads its groups agree with the lanes.
	 */
	writeGroupFolds() {
		const groups = isArray(this.state.columnGroups) ? this.state.columnGroups : [];
		const groupCount = groups.length;
		for (let index = 0; index < groupCount; index += 1) {
			const group = groups[index];
			const folded = this.groupLanesFolded(group);
			if (group && (group.collapsed === true) !== folded) {
				group.collapsed = folded;
			}
		}
	}
	/**
	 * Whether every lane a group names is folded. A group with no lane on the
	 * board is open.
	 * @param {object|null} group - Group descriptor.
	 * @returns {boolean} True when its lanes are all folded.
	 */
	groupLanesFolded(group) {
		const members = isArray(group?.columns) ? group.columns : [];
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		let folded = false;
		const memberCount = members.length;
		for (let index = 0; index < memberCount; index += 1) {
			const column = columns[this.columnIndexOf(members[index])];
			if (!column) {
				continue;
			}
			if (column.collapsed !== true) {
				return false;
			}
			folded = true;
		}
		return folded;
	}
	groupOpenCount(group) {
		const members = isArray(group?.columns) ? group.columns : [];
		const lanes = this.state.lanes;
		let total = 0;
		const memberCount = members.length;
		for (let index = 0; index < memberCount; index += 1) {
			total += laneItemCount(lanes, String(members[index]));
		}
		return total;
	}
	/**
	 * Where the group that names a lane sits in columnGroups. The first group
	 * to name it wins, as for the headers.
	 * @param {string} laneId - Lane id.
	 * @returns {number} The group's index, or -1 for a lane in none.
	 */
	groupIndexOf(laneId) {
		const groups = this.state.columnGroups;
		if (isArray(groups) !== true) {
			return -1;
		}
		const needle = String(laneId);
		const groupCount = groups.length;
		for (let index = 0; index < groupCount; index += 1) {
			const members = groups[index]?.columns;
			if (isArray(members) !== true) {
				continue;
			}
			const memberCount = members.length;
			for (let memberIndex = 0; memberIndex < memberCount; memberIndex += 1) {
				if (String(members[memberIndex]) === needle) {
					return index;
				}
			}
		}
		return -1;
	}
	groupOwning(laneId) {
		const index = this.groupIndexOf(laneId);
		return index < 0 ? null : this.state.columnGroups[index];
	}
	// The id of the group that names a lane, or '' for a lane in none.
	groupIdOf(laneId) {
		const index = this.groupIndexOf(laneId);
		return index < 0 ? '' : columnGroupId(this.state.columnGroups[index], index);
	}
	/*
	 * The groups a lane form's Group row offers, after a row for none. A board
	 * with no groups offers nothing, so the row stays hidden.
	 */
	groupOptions() {
		const groups = isArray(this.state.columnGroups) ? this.state.columnGroups : [];
		if (groups.length === 0) {
			return [];
		}
		const options = [
			{
				value: '',
				label: this.state.words.noGroup,
			},
		];
		const groupCount = groups.length;
		for (let index = 0; index < groupCount; index += 1) {
			const id = columnGroupId(groups[index], index);
			options.push({
				value: id,
				label: groups[index]?.label || id,
				icon: groups[index]?.icon || '',
			});
		}
		return options;
	}
	/**
	 * Put a lane in a column group, or take it out of its group with ''. A lane
	 * that joins moves to the end of the group's run, beside its members; one
	 * that leaves steps out past the run. task-board:column-group is cancelable.
	 * @param {string} laneId - Lane id.
	 * @param {string} groupId - Group id, or '' for none.
	 * @returns {boolean} Whether the lane changed group.
	 */
	setColumnGroup(laneId, groupId) {
		const id = String(laneId);
		const wanted = String(groupId ?? '');
		const columnIndex = this.columnIndexOf(id);
		const target = wanted === '' ? null : findColumnGroup(this.state.columnGroups, wanted);
		const from = this.groupIdOf(id);
		if (columnIndex < 0 || (wanted !== '' && !target) || from === wanted) {
			return false;
		}
		if (this.askColumnGroup(id, wanted, from) !== true) {
			return false;
		}
		const leaving = this.dropGroupMember(id);
		if (target) {
			if (isArray(target.columns) !== true) {
				target.columns = [];
			}
			// The lane moves behind the group's last member, so gathering moves the lane, never the group.
			const order = copyRawItems(this.state.columns);
			const [moved] = order.splice(columnIndex, 1);
			const memberIds = new Set();
			const memberCount = target.columns.length;
			for (let index = 0; index < memberCount; index += 1) {
				memberIds.add(String(target.columns[index]));
			}
			let after = -1;
			const orderCount = order.length;
			for (let index = 0; index < orderCount; index += 1) {
				if (memberIds.has(laneIdOf(order[index], index))) {
					after = index;
				}
			}
			// A group with no lane on the board yet takes the lane where it stands.
			order.splice(after < 0 ? columnIndex : after + 1, 0, moved);
			replaceItems(this.state.columns, order);
			target.columns.push(id);
		}
		this.writeGroupFolds();
		this.stateBus?.notify('columns');
		this.syncLanes();
		const label = this.state.columns[this.columnIndexOf(id)]?.label || id;
		const named = target || leaving;
		const groupLabel = named?.label || wanted || from;
		this.announce(fillText(target ? this.state.words.columnGrouped : this.state.words.columnUngrouped, label, groupLabel));
		return true;
	}
	/**
	 * Ask the page whether a lane may change group: task-board:column-group is
	 * cancelable. Every change of group asks here first. An undo or a redo
	 * has already landed when it puts a lane back in its group or takes it
	 * out again, so `settled` sends the same event as a notice nothing may
	 * refuse.
	 * @param {string} laneId - Lane id.
	 * @param {string} groupId - The group it joins, or '' for none.
	 * @param {string} from - The group it is in, or ''.
	 * @param {boolean} [settled] - The change has already landed.
	 * @returns {boolean} Whether the change may land.
	 */
	askColumnGroup(laneId, groupId, from, settled) {
		return this.emit('task-board:column-group', {
			id: String(laneId),
			group: String(groupId),
			from: String(from),
		}, {
			cancelable: settled !== true,
		}) !== false;
	}
	/**
	 * Take a lane out of the group that names it. Where the lane stands is the
	 * caller's to write.
	 * @param {string} laneId - Lane id.
	 * @returns {object|null} The group it left, or null for a lane in none.
	 */
	dropGroupMember(laneId) {
		const id = String(laneId);
		const group = this.groupOwning(id);
		if (!group) {
			return null;
		}
		const members = group.columns;
		for (let index = members.length - 1; index >= 0; index -= 1) {
			if (String(members[index]) === id) {
				members.splice(index, 1);
			}
		}
		return group;
	}
	/*
	 * A column group's cap on a card entering one of its lanes, once the lane
	 * rules have let it through. A card moving inside its own lane adds nothing.
	 */
	groupCapVerdict(verdict, move) {
		if (verdict.allowed !== true || move?.from === move?.to) {
			return verdict;
		}
		return this.groupEntryRefusal(move.to, move.from) ?? verdict;
	}
	groupEntryRefusal(laneId, fromLaneId) {
		const dest = this.groupOwning(laneId);
		if (!dest) {
			return null;
		}
		const sourceGroup = fromLaneId == null ? null : this.groupOwning(fromLaneId);
		if (sourceGroup === dest) {
			return null;
		}
		const limit = dest.wipLimit;
		if (typeof limit !== 'number' || limit < 0 || this.groupOpenCount(dest) < limit) {
			return null;
		}
		return {
			allowed: false,
			rule: 'wip',
			reason: fillText(this.state.words.refuseWip, dest.label || String(laneId), limit),
		};
	}
	swimlaneOpenCount(swimlaneId) {
		const grid = this.state.grid;
		if (isArray(grid) !== true) {
			return 0;
		}
		const needle = String(swimlaneId);
		const rowCount = grid.length;
		for (let index = 0; index < rowCount; index += 1) {
			if (String(grid[index]?.id ?? '') === needle) {
				return Number(grid[index].count) || 0;
			}
		}
		return 0;
	}
	restoreEntryRefusal(entry) {
		const laneId = String(entry[this.laneField()] ?? '');
		const laneRefusal = wipRefusal(this.mergedWipLimits(), this.state.lanes, laneId);
		if (laneRefusal) {
			return {
				rule: 'wip',
				reason: this.refusalText(laneRefusal),
			};
		}
		const groupRefusal = this.groupEntryRefusal(laneId, null);
		if (groupRefusal) {
			return groupRefusal;
		}
		const field = this.swimlaneField();
		if (field === '') {
			return null;
		}
		const swimlaneId = String(entry[field] ?? '');
		const limit = wipLimitFor(this.state.swimlaneWipLimits, swimlaneId);
		if (limit < 0 || this.swimlaneOpenCount(swimlaneId) < limit) {
			return null;
		}
		return {
			rule: 'wip',
			reason: fillText(this.state.words.refuseWip, swimlaneId || this.state.words.unassignedSwimlane, limit),
		};
	}
	stampBandWip(bands) {
		if (isArray(bands) !== true) {
			return;
		}
		const lanes = this.state.lanes;
		const words = this.state.words;
		const bandCount = bands.length;
		for (let index = 0; index < bandCount; index += 1) {
			const band = bands[index];
			const ids = isArray(band.columnIds) ? band.columnIds : [];
			let total = 0;
			const idCount = ids.length;
			for (let idIndex = 0; idIndex < idCount; idIndex += 1) {
				total += laneItemCount(lanes, ids[idIndex]);
			}
			const limit = typeof band.wipLimit === 'number' ? band.wipLimit : -1;
			band.count = total;
			band.limit = limit;
			if (limit >= 0 && total > limit) {
				band.wipState = 'over';
			} else if (limit >= 0 && total === limit) {
				band.wipState = 'full';
			} else {
				band.wipState = '';
			}
			band.wipLabel = limit >= 0 ? fillText(words.wipCount, total, limit) : '';
			band.wipWord = band.wipState === 'over' ? words.wipOver : words.wipFull;
			band.wipTone = band.wipState === 'over' ? 'danger' : 'warning';
			band.foldTip = band.collapsed === true ? words.groupUnfold : words.groupFold;
			band.labelTip = band.collapsed === true ? band.label : '';
			// A flat row folds its lanes to rails, across; a swimlane grid folds them in height.
			if (this.swimlaneField() === '') {
				band.foldIcon = band.collapsed === true ? 'unfold-horizontal' : 'fold-horizontal';
			} else {
				band.foldIcon = band.collapsed === true ? 'chevrons-down' : 'chevrons-up';
			}
		}
	}
	/**
	 * The painted swimlane row for `id`, or null.
	 * @param {*} id - Swimlane id.
	 * @returns {Element|null} The row.
	 */
	paintedSwimlane(id) {
		const needle = String(id ?? '');
		const hosts = this.findChildren(isSwimlaneRow);
		const list = isArray(hosts) ? hosts : [];
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			if (String(list[index].state?.id ?? '') === needle) {
				return list[index];
			}
		}
		return null;
	}
	// The grid row and the painted row, so a rebuild and the live row agree.
	writeRowView(id, field, value) {
		const gridRow = this.swimlaneById(id);
		if (gridRow) {
			gridRow[field] = value;
		}
		const host = this.paintedSwimlane(id);
		if (host && host.state[field] !== value) {
			host.state[field] = value;
		}
	}
	/**
	 * Keep one row's search across a grid rebuild, and write it on the painted
	 * row. The row hands it to its cells. '' forgets the row.
	 * @param {string} id - Swimlane id.
	 * @param {string} query - The search.
	 * @returns {void}
	 */
	setRowQuery(id, query) {
		const key = String(id ?? '');
		const text = String(query ?? '');
		if (text === '') {
			this.rowQueries.delete(key);
		} else {
			this.rowQueries.set(key, text);
		}
		this.writeRowView(key, 'rowQuery', text);
	}
	/**
	 * Keep one row's tag picks across a grid rebuild, and write them on the
	 * painted row. The row hands them to its cells. An empty pick forgets the row.
	 * @param {string} id - Swimlane id.
	 * @param {Array<string>} values - Picked tags.
	 * @returns {void}
	 */
	setRowTags(id, values) {
		const key = String(id ?? '');
		const next = isArray(values) ? values : [];
		if (next.length === 0) {
			this.rowTagPicks.delete(key);
			this.writeRowView(key, 'rowTags', EMPTY_ROW_TAGS);
			return;
		}
		this.rowTagPicks.set(key, next);
		this.writeRowView(key, 'rowTags', next);
	}
	/*
	 * The lane descriptor a rebuild reads, not the painted column. The column
	 * already holds the value, and writing it again would paint the lane twice.
	 * A flat lane lives in lanes. A grid cell lives in its row.
	 */
	writeLaneView(laneId, rowId, field, value) {
		const laneKey = String(laneId ?? '');
		const rowKey = String(rowId ?? '');
		if (this.swimlaneField() === '') {
			const lanes = isArray(this.state.lanes) ? this.state.lanes : [];
			const count = lanes.length;
			for (let index = 0; index < count; index += 1) {
				if (String(lanes[index]?.id ?? '') === laneKey) {
					lanes[index][field] = value;
					return;
				}
			}
			return;
		}
		const grid = isArray(this.state.grid) ? this.state.grid : [];
		const rowCount = grid.length;
		for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
			const row = grid[rowIndex];
			if (String(row?.id ?? '') !== rowKey) {
				continue;
			}
			const cells = row.lanes;
			const cellCount = isArray(cells) ? cells.length : 0;
			for (let cellIndex = 0; cellIndex < cellCount; cellIndex += 1) {
				if (String(cells[cellIndex]?.id ?? '') === laneKey) {
					cells[cellIndex][field] = value;
					return;
				}
			}
		}
	}
	/**
	 * Keep one lane's card search across a rebuild, and write it on the raw
	 * lane. '' forgets the slot. The painted column already holds the text.
	 * @param {string} laneId - Lane id.
	 * @param {string} rowId - Swimlane id. Empty on a flat board.
	 * @param {string} query - The search.
	 * @returns {void}
	 */
	setLaneQuery(laneId, rowId, query) {
		const slot = laneSlot(String(laneId ?? ''), String(rowId ?? ''));
		const text = String(query ?? '');
		if (text === '') {
			this.laneQueries.delete(slot);
		} else {
			this.laneQueries.set(slot, text);
		}
		this.writeLaneView(laneId, rowId, 'cardQuery', text);
	}
	/**
	 * Keep one lane's tag picks across a rebuild, and write them on the raw
	 * lane. An empty pick forgets the slot. The painted column already holds them.
	 * @param {string} laneId - Lane id.
	 * @param {string} rowId - Swimlane id. Empty on a flat board.
	 * @param {Array<string>} values - Picked tags.
	 * @returns {void}
	 */
	setLaneTags(laneId, rowId, values) {
		const slot = laneSlot(String(laneId ?? ''), String(rowId ?? ''));
		const next = isArray(values) ? values : [];
		if (next.length === 0) {
			this.laneTagPicks.delete(slot);
			this.writeLaneView(laneId, rowId, 'filterValues', EMPTY_ROW_TAGS);
			return;
		}
		this.laneTagPicks.set(slot, next);
		this.writeLaneView(laneId, rowId, 'filterValues', next);
	}
	/*
	 * Drop the slots of one lane, or of one row. A removed column takes every
	 * row of that lane. A removed row takes every lane of that row.
	 */
	forgetLaneSlots(part, side) {
		const needle = String(part ?? '');
		this.forgetSlotMap(this.laneQueries, needle, side);
		this.forgetSlotMap(this.laneTagPicks, needle, side);
	}
	forgetSlotMap(slots, needle, side) {
		const keys = [...slots.keys()];
		const count = keys.length;
		for (let index = 0; index < count; index += 1) {
			const key = keys[index];
			const cut = key.indexOf('\u0000');
			const lanePart = cut < 0 ? key : key.slice(0, cut);
			const rowPart = cut < 0 ? '' : key.slice(cut + 1);
			if (side === 'lane' && lanePart === needle) {
				slots.delete(key);
			}
			if (side === 'row' && rowPart === needle) {
				slots.delete(key);
			}
		}
	}
	clearRowViews() {
		this.rowQueries.clear();
		this.rowTagPicks.clear();
		const grid = isArray(this.state.grid) ? this.state.grid : [];
		const rowCount = grid.length;
		for (let index = 0; index < rowCount; index += 1) {
			grid[index].rowQuery = '';
			grid[index].rowTags = EMPTY_ROW_TAGS;
		}
		const hosts = this.findChildren(isSwimlaneRow);
		const list = isArray(hosts) ? hosts : [];
		const hostCount = list.length;
		for (let index = 0; index < hostCount; index += 1) {
			const host = list[index];
			if (host.state.rowQuery !== '') {
				host.state.rowQuery = '';
			}
			if (isArray(host.state.rowTags) !== true || host.state.rowTags.length > 0) {
				host.state.rowTags = EMPTY_ROW_TAGS;
			}
		}
	}
	/*
	 * A row's toolbar and the app's tools, from the descriptor when it names
	 * them and from the board otherwise. A derived row cannot be edited,
	 * locked or deleted. A locked row locks its cells, so they offer what a
	 * locked lane offers. The row's search and tag picks are the board's maps.
	 */
	stampSwimlaneFlags(row) {
		if (!row) {
			return;
		}
		const descriptor = this.swimlaneDescriptor(row.id);
		const derived = descriptor == null;
		const flagCount = ROW_SHOW_FLAGS.length;
		for (let index = 0; index < flagCount; index += 1) {
			const flag = ROW_SHOW_FLAGS[index];
			if (flagIsBoolean(row[flag]) === true) {
				continue;
			}
			if (derived === true && ROW_DERIVED_OFF.has(flag) === true) {
				row[flag] = false;
				continue;
			}
			row[flag] = this.state.rowTools === true;
		}
		// The board's notes switch outranks a row's own flag.
		if (this.state.showNotes === false) {
			row.showNotes = false;
		}
		row.notes = isArray(descriptor?.notes) ? descriptor.notes : NO_NOTES;
		row.readOnly = this.boardReadOnly();
		row.textDir = this.state.textDir;
		row.locked = descriptor?.locked === true;
		row.toolActions = isArray(descriptor?.toolActions) ? descriptor.toolActions : this.state.rowActions;
		row.extraComponent = this.laneClass(descriptor?.extraComponent, this.state.rowExtraComponent);
		const key = String(row.id ?? '');
		row.rowQuery = this.rowQueries.get(key) || '';
		row.rowTags = this.rowTagPicks.get(key) || EMPTY_ROW_TAGS;
		if (row.locked !== true || isArray(row.lanes) !== true) {
			return;
		}
		const cells = row.lanes;
		const cellCount = cells.length;
		for (let cellIndex = 0; cellIndex < cellCount; cellIndex += 1) {
			cells[cellIndex].locked = true;
		}
	}
	stampSwimlaneWip(grid) {
		if (isArray(grid) !== true) {
			return;
		}
		const words = this.state.words;
		const rowCount = grid.length;
		for (let index = 0; index < rowCount; index += 1) {
			const row = grid[index];
			this.stampSwimlaneFlags(row);
			const limit = wipLimitFor(this.state.swimlaneWipLimits, String(row?.id ?? ''));
			const total = Number(row?.count) || 0;
			// The host's words reach a row as they reach its lanes, for a row that paints words of its own.
			row.strings = this.state.childStrings;
			row.wipLimit = limit;
			if (limit >= 0 && total > limit) {
				row.wipState = 'over';
			} else if (limit >= 0 && total === limit) {
				row.wipState = 'full';
			} else {
				row.wipState = '';
			}
			row.wipWord = row.wipState === 'over' ? words.wipOver : words.wipFull;
		}
	}
	/*
	 * One group header, on its own grid lines over its own lanes. The count,
	 * the limit and the fold share its row. Folded, it is a tab over the rails:
	 * the count steps aside, and the label, cut off to the width, shows whole
	 * in its tooltip. The band carries its group: a press on it past the drag
	 * threshold lifts the group, and the grip grabs it for the arrow keys.
	 * Lifted, it is a tab over its rails. A lane dragged past its edge is
	 * named on it as leaving. A band is a partial row built once from its view,
	 * so its grip, icon, leaving mark, limit badge and wip mark keep ?hidden
	 * (keep:light).
	 */
	renderColumnBand(band) {
		const color = band.color && String(band.color).includes(';') !== true ? `; --task-board-group-color: ${band.color}` : '';
		// A band one of its lanes is leaving closes to the lanes that stay (trimLeavingBand).
		const trim = band.trimStart > 0 || band.trimEnd > 0 ? `; margin-inline: ${band.trimStart || 0}px ${band.trimEnd || 0}px` : '';
		const place = `grid-column: ${band.start} / span ${band.span}${color}${trim}`;
		const folded = band.collapsed === true;
		const marked = folded !== true && (band.wipState === 'full' || band.wipState === 'over');
		return componentPartial`<div class="task-board-group" dir=${band.stripDir} data-interactive data-direction="row" data-align="center" data-gap="xs" data-group=${band.id} data-wip=${marked ? band.wipState : null} data-collapsed=${folded ? 'true' : null} data-movable=${band.movable === true ? 'true' : null} data-lifted=${band.lifted === true ? 'true' : null} data-leaving=${band.leaving === true ? 'true' : null} style="${place}" @pointerdown=${this.handleBandPress}>
			<ui-icon-button class="task-board-group-grip" data-grip ?hidden=${band.movable !== true} .state.id=${band.id} .state.icon=${'grip-vertical'} .state.size=${'sm'} .state.tooltip=${band.gripTip} @pointerdown=${this.handleGripPress} @keydown=${this.handleGroupGripKey} @icon-button:click=${this.handleGroupGrip}></ui-icon-button>
			<ui-icon class="task-board-group-icon" aria-hidden="true" ?hidden=${band.icon === ''} .state.name=${band.icon} .state.size=${'sm'}></ui-icon>
			<span class="task-board-group-label truncate" dir=${band.wordsDir} tooltip=${band.labelTip} tooltipVerbatim>${band.label}</span>
			<span class="task-board-group-leave" data-direction="row" data-align="center" data-gap="2xs" ?hidden=${band.leaving !== true}><ui-icon aria-hidden="true" .state.name=${'log-out'} .state.size=${'sm'}></ui-icon><span dir=${band.wordsDir}>${band.leaveText}</span></span>
			<ui-badge ?hidden=${band.limit < 0 || folded} .state.label=${band.wipLabel} .state.size=${'sm'} .state.tone=${band.wipTone}></ui-badge>
			<span class="task-board-group-wip" ?hidden=${marked !== true}><span class="task-board-group-mark"></span><span dir=${band.wordsDir}>${band.wipWord}</span></span>
			<ui-icon-button class="task-board-group-fold" .state.id=${band.id} .state.icon=${band.foldIcon} .state.size=${'sm'} .state.tooltip=${band.foldTip} @icon-button:click=${this.handleGroupFold}></ui-icon-button>
		</div>`;
	}
	handleGroupFold(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (id == null || id === '') {
			return;
		}
		const group = findColumnGroup(this.state.columnGroups, id);
		this.setGroupCollapsed(id, this.groupLanesFolded(group) !== true);
	}
	/*
	 * What a band shows for a move: the grip while its group has somewhere to
	 * go, the tab while it is lifted, and the lane that is leaving it.
	 */
	stampBandMove(bands) {
		const words = this.state.words;
		const locked = this.columnDragIsLocked();
		const columns = copyRawItems(this.state.columns);
		const bandCount = bands.length;
		for (let index = 0; index < bandCount; index += 1) {
			const band = bands[index];
			band.movable = locked !== true && groupRunPlacements(columns, this.state.columnGroups, band.id).length > 0;
			band.gripTip = fillText(words.groupMove, band.label);
			// The band is a row of controls: its order holds under rtl, and its words turn.
			band.stripDir = this.stripDir();
			band.wordsDir = this.wordsDir();
			band.lifted = band.id === this.liftedGroup;
			band.leaving = band.id === this.leavingGroup;
			band.leaveText = band.leaving ? fillText(words.leavesGroup, this.leavingLabel) : '';
		}
	}
	/**
	 * Mark the band a dragged lane is leaving, on that band's row alone, so
	 * the header repaints without a lane sync. '' clears the mark.
	 * @param {string} groupId - The group the lane leaves, or ''.
	 * @param {string} laneLabel - The leaving lane's label.
	 * @returns {void}
	 */
	markLeaving(groupId, laneLabel) {
		const next = String(groupId ?? '');
		if (next === this.leavingGroup) {
			return;
		}
		this.leavingGroup = next;
		this.leavingLabel = laneLabel || '';
		const text = fillText(this.state.words.leavesGroup, this.leavingLabel);
		const bands = isArray(this.state.columnBands) ? this.state.columnBands : [];
		const bandCount = bands.length;
		for (let index = 0; index < bandCount; index += 1) {
			const band = bands[index];
			const leaving = band.id === next;
			if (band.leaving !== leaving) {
				band.leaving = leaving;
				band.leaveText = leaving ? text : '';
			}
			// A band its lane comes back to, or lands out of, spans its run again.
			if (leaving !== true && (band.trimStart > 0 || band.trimEnd > 0)) {
				band.trimStart = 0;
				band.trimEnd = 0;
			}
		}
	}
	/**
	 * Close the band of the group a dragged lane is leaving to the lanes that
	 * stay. They close up as it leaves and lanes from outside move into its
	 * tracks, so a band held on its run's tracks would span lanes outside its
	 * group. Its sizes are read before the preview moves the lanes, so the band
	 * closes on their clock. A stacked board has no band to close, and a group
	 * with no other lane keeps its band whole while it names the lane.
	 * @param {Element[]} hosts - The row's lane hosts, in order.
	 * @param {Array<number>|null} shifts - The preview's offsets (columnFlowShifts), the dragged lane left out.
	 * @param {number} fromIndex - The dragged lane's index in the row.
	 * @param {string} axis - Flow axis.
	 * @param {number} gap - Gap between lanes, in px.
	 * @returns {void}
	 */
	trimLeavingBand(hosts, shifts, fromIndex, axis, gap) {
		const groupId = this.leavingGroup;
		if (groupId === '') {
			return;
		}
		const bands = isArray(this.state.columnBands) ? this.state.columnBands : [];
		const bandCount = bands.length;
		for (let index = 0; index < bandCount; index += 1) {
			const band = bands[index];
			if (band.id !== groupId) {
				continue;
			}
			let trims = {
				start: 0,
				end: 0,
			};
			if (axis === 'inline' && shifts && isArray(band.columnIds)) {
				trims = leavingTrims(hosts, shifts, fromIndex, gap, new Set(band.columnIds.map(String)));
			}
			if ((band.trimStart || 0) !== trims.start) {
				band.trimStart = trims.start;
			}
			if ((band.trimEnd || 0) !== trims.end) {
				band.trimEnd = trims.end;
			}
		}
	}
	// Whether the pointer carries a column, a group or a card.
	carrying() {
		return this.columnDrag.active === true || this.groupDrag.active === true || Boolean(this.dragGesture);
	}
	// Whether a group may move: the board takes column moves and the group has somewhere to go.
	groupMovable(groupId) {
		if (this.columnDragIsLocked()) {
			return false;
		}
		return groupRunPlacements(copyRawItems(this.state.columns), this.state.columnGroups, groupId).length > 0;
	}
	// Where a group's run starts among the columns, or -1 when it has no column on the board.
	groupRunIndex(groupId) {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const key = String(groupId);
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			if (this.groupIdOf(laneIdOf(columns[index], index)) === key) {
				return index;
			}
		}
		return -1;
	}
	// The order a group's run takes with its first column at toIndex, or null when it may not land there.
	runPlacementAt(groupId, toIndex) {
		const placements = groupRunPlacements(copyRawItems(this.state.columns), this.state.columnGroups, groupId);
		const count = placements.length;
		for (let index = 0; index < count; index += 1) {
			if (placements[index].index === toIndex) {
				return placements[index];
			}
		}
		return null;
	}
	/**
	 * Lift a column group for a move, or set the lifted one down with ''.
	 * Lifted, its lanes paint as rails so the group is small enough to carry.
	 * Nothing is written to the columns: each lane keeps its own fold, no fold
	 * event fires, and the band keeps its fold control. A swimlane grid folds a
	 * lane in height, so there a group lifts without folding.
	 * @param {string} groupId - Group id, or '' to set it down.
	 * @param {Map<Element, DOMRect>} [held] - The boxes a drop painted (holdLanding). The lanes open from there.
	 * @returns {Promise<void>} The fold motion. Settled at once when no lane moved.
	 */
	liftGroup(groupId, held) {
		const next = String(groupId ?? '');
		if (next === this.liftedGroup) {
			return Promise.resolve();
		}
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const lifted = new Set();
		const count = columns.length;
		if (next !== '' && this.swimlaneField() === '') {
			for (let index = 0; index < count; index += 1) {
				const id = laneIdOf(columns[index], index);
				if (this.groupIdOf(id) === next) {
					lifted.add(id);
				}
			}
		}
		// Only an open lane moves as it lifts or lands: a folded one is a rail either way.
		const changing = [];
		for (let index = 0; index < count; index += 1) {
			const id = laneIdOf(columns[index], index);
			if (columns[index]?.collapsed !== true && lifted.has(id) !== this.liftedIds.has(id)) {
				changing.push(id);
			}
		}
		const fold = this.captureLaneFold(changing, held);
		this.liftedIds = lifted;
		this.liftedGroup = next;
		this.syncLanes();
		return this.playLaneFold(fold);
	}
	/**
	 * The press a band row saw, held with its event so the board's press gate
	 * knows it is this press, which band it is, and whether it began on the
	 * grip, whose press would otherwise read as a control's.
	 * @param {PointerEvent} domEvent - The pointerdown on the band.
	 * @param {object} band - The band's row item.
	 * @returns {void}
	 */
	handleBandPress(domEvent, band) {
		/*
		 * A band that can move holds its press for the band drag further out, so
		 * the lanes' pan between them lets it pass. A band that cannot (a locked
		 * or read-only board) leaves the press to the pan.
		 */
		if (domEvent.button === 0 && this.groupMovable(String(band?.id ?? '')) === true) {
			claimPress(domEvent, this.bandGesture);
		}
		this.groupPress = {
			event: domEvent,
			id: String(band?.id ?? ''),
			band: domEvent.currentTarget,
			grip: this.gripPress === domEvent,
		};
		this.gripPress = null;
	}
	handleGripPress(domEvent) {
		this.gripPress = domEvent;
	}
	/**
	 * Whether a press on the board lifts a group: it began on a band, off the
	 * band's other controls (the grip is the one that lifts), while nothing
	 * else is carried and the group has somewhere to go.
	 * @param {PointerEvent} domEvent - The pointerdown on the host.
	 * @returns {boolean} Whether the press is the band's.
	 */
	acceptBandPress(domEvent) {
		const press = this.groupPress;
		const accepted = Boolean(press) && press.event === domEvent && press.id !== '' &&
			(press.grip === true || originIsInteractive(domEvent) !== true) &&
			this.carrying() !== true && this.groupMovable(press.id) === true;
		if (accepted !== true) {
			this.groupPress = null;
		}
		return accepted;
	}
	// A press let go before it was a drag lifts nothing.
	forgetBandPress() {
		this.groupPress = null;
	}
	// The press crossed the drag threshold: lift the group and carry it from where the press began.
	liftGroupFromPress(session) {
		const press = this.groupPress;
		this.groupPress = null;
		if (!press || press.band?.isConnected !== true || this.carrying()) {
			return;
		}
		this.startGroupDrag(press.id, press.band, {
			clientX: session.originX,
			clientY: session.originY,
			pointerId: session.pointerId,
			id: press.id,
		});
	}
	/**
	 * Carry a group under the pointer: the band follows it and the group's
	 * lanes ride along. Every keyboard grab lets go first.
	 * @param {string} groupId - Group id.
	 * @param {Element} band - The band's element.
	 * @param {{clientX: number, clientY: number, pointerId: number, id: string}} pointer - Where the press began.
	 * @returns {void}
	 */
	startGroupDrag(groupId, band, pointer) {
		const fromIndex = this.groupRunIndex(groupId);
		if (fromIndex < 0) {
			return;
		}
		this.columnGrab.clear();
		this.groupGrab.clear();
		if (this.cardGrab.clear()) {
			this.paintGrab();
		}
		this.clearPreview();
		this.groupSlots = null;
		this.groupSlotsReady = false;
		// The grab point is read on the open band, so the tab can close round it.
		this.groupDrag.start({
			detail: {
				data: pointer,
				source: band,
			},
		}, fromIndex, band, this.groupRiders(groupId));
		if (this.groupDrag.active !== true) {
			return;
		}
		const motion = this.liftGroup(groupId);
		/*
		 * The lanes take their rails at once, so the tab is fitted under the
		 * pointer before the frame paints, wherever on the band the press began.
		 * The fold then plays each lane from where it stood to where it rides.
		 */
		this.groupDrag.refitGrab();
		this.settleGroupDrag(motion);
	}
	/*
	 * Once the tab paints its lifted look, it is fitted under the pointer
	 * again. Once the fold motion rests, the row is read for its gaps and the
	 * drag resolves again.
	 */
	async settleGroupDrag(motion) {
		await this.nextFrame();
		if (this.groupDrag.active !== true) {
			return;
		}
		this.groupDrag.refitGrab();
		await motion;
		if (this.groupDrag.active !== true) {
			return;
		}
		this.groupSlots = null;
		this.groupSlotsReady = true;
		this.groupDrag.onEdgeScroll();
	}
	// A lane's cells in the other rows of a swimlane grid, which a carried lane takes along. A flat row has none.
	laneCells(column) {
		const cells = [];
		const hosts = this.columns();
		const laneId = String(column.state?.id);
		const count = hosts.length;
		for (let index = 0; index < count; index += 1) {
			if (hosts[index] !== column && String(hosts[index].state?.id) === laneId) {
				cells.push(hosts[index]);
			}
		}
		return cells;
	}
	// The lane hosts a carried group takes along: its rails in a flat row, its cell in every row of a swimlane grid.
	groupRiders(groupId) {
		const riders = [];
		const hosts = this.columns();
		const count = hosts.length;
		for (let index = 0; index < count; index += 1) {
			if (this.groupIdOf(hosts[index].state?.id) === groupId) {
				riders.push(hosts[index]);
			}
		}
		return riders;
	}
	/**
	 * The gaps a carried lane or group can land in along a row, read at rest.
	 * The row's other lanes form units, one per lane in no group and one per
	 * group's run, and each unit's middle splits two gaps. A gap's target is
	 * where the carried block's first column lands there: its index once the
	 * block is out of the order. The last gap is past the last unit.
	 * @param {Element[]} hosts - Lane hosts in one row, in order.
	 * @param {string} laneId - The carried lane, or ''.
	 * @param {string} groupId - The carried group, or ''.
	 * @returns {{axis: string, scroller: Element|string, mids: Array<number>, targets: Array<number>}|null} The gaps, or null when nothing carried is on the board.
	 */
	carryGaps(hosts, laneId, groupId) {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const count = columns.length;
		let fromIndex = -1;
		let carriedCount = 0;
		for (let index = 0; index < count; index += 1) {
			const id = laneIdOf(columns[index], index);
			if (id === laneId || (groupId !== '' && this.groupIdOf(id) === groupId)) {
				fromIndex = fromIndex < 0 ? index : fromIndex;
				carriedCount += 1;
			}
		}
		if (fromIndex < 0 || hosts.length === 0) {
			return null;
		}
		const axis = columnFlowAxis(hosts);
		const blockAxis = axis === 'block';
		const scroller = this.boardScrollElement() || scrollRootOf(this);
		const space = scrollBox(scroller);
		const units = [];
		const hostCount = hosts.length;
		for (let index = 0; index < hostCount; index += 1) {
			const id = String(hosts[index].state?.id ?? '');
			const owner = this.groupIdOf(id);
			if (id === laneId || (groupId !== '' && owner === groupId)) {
				continue;
			}
			const span = flowSpan(hosts[index], space, blockAxis);
			const last = units[units.length - 1];
			if (last && owner !== '' && owner === last.owner) {
				last.start = Math.min(last.start, span.start);
				last.end = Math.max(last.end, span.end);
				continue;
			}
			units.push({
				owner,
				start: span.start,
				end: span.end,
				first: this.columnIndexOf(id),
			});
		}
		const mids = [];
		const targets = [];
		const unitCount = units.length;
		for (let index = 0; index < unitCount; index += 1) {
			const unit = units[index];
			mids.push((unit.start + unit.end) / 2);
			targets.push(unit.first > fromIndex ? unit.first - carriedCount : unit.first);
		}
		// A gap past every unit: the mids run the way the row reads.
		mids.push(blockAxis !== true && inlineIsRtl(hosts[0]) ? -Infinity : Infinity);
		targets.push(count - carriedCount);
		return {
			axis,
			scroller,
			mids,
			targets,
		};
	}
	/**
	 * Where a carried group lands: the gap under the pointer, held to the
	 * nearest place its run may take. Until its lift has settled, the group
	 * stays where it is.
	 * @param {{clientX: number, clientY: number}} pointerEvent - Pointer position.
	 * @returns {number} Where the run's first column lands.
	 */
	resolveGroupSlot(pointerEvent) {
		const fromIndex = this.groupDrag.dragFrom;
		if (this.groupSlotsReady !== true) {
			return fromIndex;
		}
		if (!this.groupSlots) {
			const painted = this.columns();
			this.groupSlots = painted.length > 0 ? this.carryGaps(columnRow(painted[0]), '', this.liftedGroup) : null;
		}
		const slots = this.groupSlots;
		if (!slots) {
			return fromIndex;
		}
		const point = toContent(pointerEvent.clientX, pointerEvent.clientY, scrollBox(slots.scroller));
		const gap = indexFromSlotMids(slots.mids, slots.axis === 'block' ? point.y : point.x, 0);
		const placements = groupRunPlacements(copyRawItems(this.state.columns), this.state.columnGroups, this.liftedGroup);
		return nearestRunPlacement(placements, slots.targets[gap], fromIndex);
	}
	handleGroupDragFrame(info) {
		if (info) {
			this.feedBoardPan(info.clientX, info.clientY);
		}
		if (!info || this.groupDrag.active !== true) {
			return;
		}
		this.showGroupPreview(info.index);
	}
	/**
	 * Paint where a group lands: every other lane, and every other band,
	 * makes room for its run. Carried, the group follows the pointer; grabbed
	 * with the keys, it moves into the room.
	 * @param {number} toIndex - Where the run's first column lands.
	 * @returns {void}
	 */
	showGroupPreview(toIndex) {
		const groupId = this.liftedGroup;
		const fromIndex = this.groupRunIndex(groupId);
		const placement = toIndex === fromIndex ? null : this.runPlacementAt(groupId, toIndex);
		const grid = this.refs.board;
		if (!placement || !grid) {
			this.clearPreview();
			return;
		}
		const carried = this.groupDrag.active === true;
		const columns = copyRawItems(this.state.columns);
		const rows = [];
		const shifts = [];
		let axis = 'inline';
		const painted = this.columns();
		const seen = new Set();
		const paintedCount = painted.length;
		for (let paintedIndex = 0; paintedIndex < paintedCount; paintedIndex += 1) {
			const row = columnRow(painted[paintedIndex]);
			if (row.length === 0 || seen.has(row[0])) {
				continue;
			}
			seen.add(row[0]);
			axis = columnFlowAxis(row);
			const current = [];
			const inRow = new Set();
			const skip = new Set();
			const rowCount = row.length;
			for (let index = 0; index < rowCount; index += 1) {
				const id = row[index].state?.id;
				const column = columns[this.columnIndexOf(id)];
				current.push(column);
				inRow.add(column);
				if (carried && this.groupIdOf(id) === groupId) {
					skip.add(index);
				}
			}
			const next = [];
			const orderCount = placement.order.length;
			for (let index = 0; index < orderCount; index += 1) {
				if (inRow.has(placement.order[index])) {
					next.push(placement.order[index]);
				}
			}
			const offsets = columnFlowShifts(current, row, next, axis, flowGap(row[0].parentElement, axis), skip);
			if (!offsets) {
				continue;
			}
			let offsetIndex = 0;
			for (let index = 0; index < rowCount; index += 1) {
				if (skip.has(index)) {
					continue;
				}
				rows.push(row[index]);
				shifts.push(offsets[offsetIndex]);
				offsetIndex += 1;
			}
		}
		this.insertMark.show({
			host: grid,
			axis,
			openAt: toIndex,
			closeAt: fromIndex,
			extent: 0,
			rows,
			// Carried, the group's own band follows the pointer with its lanes.
			riders: this.previewRiders(rows, carried ? groupId : ''),
			list: grid,
			grow: false,
			shifts,
			bar: false,
		});
	}
	/**
	 * What a preview carries along with its lanes without making a slot of it,
	 * so the insert bar still lands between lanes. A group band moves as its
	 * run's first lane moves, since the header shares the lane tracks. With
	 * cells, the swimlane rows the preview does not shift move too: each cell
	 * rides the cell of its lane in the row that does, so every row makes room
	 * as one.
	 * @param {Element[]} rows - The lanes the preview moves, in its row order.
	 * @param {string} heldGroupId - The group whose band holds still, or ''.
	 * @param {boolean} [cells] - Carry the other rows' cells as well.
	 * @returns {Array<{node: Element, row: number}>} InsertMark riders.
	 */
	previewRiders(rows, heldGroupId, cells) {
		// A swimlane board paints every lane once per row; the first row leads.
		const leadRows = new Map();
		const rowCount = rows.length;
		for (let index = 0; index < rowCount; index += 1) {
			const laneId = String(rows[index].state?.id);
			if (!leadRows.has(laneId)) {
				leadRows.set(laneId, index);
			}
		}
		const bandRows = this.groupsBox()?.children || [];
		const bands = isArray(this.state.columnBands) ? this.state.columnBands : [];
		const riders = [];
		const bandCount = Math.min(bandRows.length, bands.length);
		for (let index = 0; index < bandCount; index += 1) {
			const row = leadRows.get(String(bands[index].columnIds?.[0]));
			if (row !== undefined && bands[index].id !== heldGroupId) {
				riders.push({
					node: bandRows[index],
					row,
				});
			}
		}
		if (cells !== true) {
			return riders;
		}
		// The carried lane's own cells are not in rows: they follow the pointer with it.
		const moved = new Set(rows);
		const lanes = this.columns();
		const laneCount = lanes.length;
		for (let index = 0; index < laneCount; index += 1) {
			const row = leadRows.get(String(lanes[index].state?.id));
			if (row !== undefined && !moved.has(lanes[index])) {
				riders.push({
					node: lanes[index],
					row,
				});
			}
		}
		return riders;
	}
	/*
	 * The carried group is let go. It lands where it was aimed, in one step
	 * that undo takes back, and its lanes open as they were while it lands.
	 * Escape or a cancelled pointer lands nothing, and the group glides back.
	 */
	handleGroupDragEnd(info) {
		this.stopBoardPan();
		const held = this.holdLanding();
		this.groupSlots = null;
		this.groupSlotsReady = false;
		const groupId = this.liftedGroup;
		if (info && info.cancelled !== true && info.to !== info.from) {
			this.placeGroup(groupId, info.to);
		} else if (info?.cancelled === true) {
			this.announce(this.moveCancelledText());
		}
		this.landGroup(held);
	}
	/**
	 * Move a column group's lanes as one block, through the gate and the
	 * history a column reorder takes, so one undo puts the run back. Held
	 * columns keep their place and no group is split (groupRunPlacements).
	 * task-board:column-reorder names the group and the lanes it carried.
	 * @param {string} groupId - Group id.
	 * @param {number} toIndex - Where the run's first column lands.
	 * @returns {boolean} Whether the group moved.
	 */
	placeGroup(groupId, toIndex) {
		const key = String(groupId);
		const placement = this.runPlacementAt(key, toIndex);
		const fromIndex = this.groupRunIndex(key);
		if (!placement || fromIndex < 0) {
			return false;
		}
		const columns = this.state.columns;
		const ids = [];
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const id = laneIdOf(columns[index], index);
			if (this.groupIdOf(id) === key) {
				ids.push(id);
			}
		}
		const lead = columns[fromIndex];
		const move = {
			id: laneIdOf(lead, fromIndex),
			item: lead,
			from: laneIdOf(lead, fromIndex),
			to: laneIdOf(columns[toIndex], toIndex),
			kind: 'column-reorder',
			fromIndex,
			toIndex,
			group: key,
			groupLabel: findColumnGroup(this.state.columnGroups, key)?.label || key,
			ids,
		};
		if (!this.allowMove(move, 'columns')) {
			return false;
		}
		this.writeColumns(placement.order);
		this.commitMove(move, 'columns');
		return true;
	}
	// Space or Enter on a band's grip grabs its group for the arrow keys, and again drops it.
	handleGroupGrip(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (id == null || id === '') {
			return;
		}
		this.groupGrab.toggle(String(id));
	}
	// The arrow keys aim a grabbed group from its grip; Home and End take it to either end.
	handleGroupGripKey(domEvent) {
		if (this.groupGrab.active() !== true) {
			return;
		}
		switch (domEvent.key) {
			case 'ArrowLeft':
			case 'ArrowUp': {
				this.aimGroup(-1);
				break;
			}
			case 'ArrowRight':
			case 'ArrowDown': {
				this.aimGroup(1);
				break;
			}
			case 'Home': {
				this.aimGroup(-Infinity);
				break;
			}
			case 'End': {
				this.aimGroup(Infinity);
				break;
			}
			default: {
				return;
			}
		}
		domEvent.preventDefault();
	}
	/**
	 * The keyboard grab of a group (groupGrab's begin): every other grab lets
	 * go and the group lifts.
	 * @param {string} groupId - Group id.
	 * @returns {object|null} The session, or null when the group may not move.
	 */
	beginGroupGrab(groupId) {
		const fromIndex = this.groupRunIndex(groupId);
		if (fromIndex < 0 || this.carrying() || this.groupMovable(groupId) !== true) {
			return null;
		}
		this.columnGrab.clear();
		if (this.cardGrab.clear()) {
			this.paintGrab();
		}
		this.liftGroup(groupId);
		const label = findColumnGroup(this.state.columnGroups, groupId)?.label || groupId;
		this.announce(fillText(this.state.words.grabbedGroup, label));
		return {
			id: String(groupId),
			label,
			fromIndex,
			destIndex: fromIndex,
		};
	}
	/*
	 * Paint a group grab where it is aimed; null clears it. A drop holds the
	 * boxes its preview drew. The keys clear the grab before they place the
	 * run, so the lanes open once this turn's code is done, before a frame
	 * paints: the run is placed by then, or a refused grab painted again.
	 */
	paintGroupGrab(grab) {
		if (grab) {
			this.showGroupPreview(grab.destIndex);
			return;
		}
		this.groupDropBoxes = this.holdLanding();
		queueMicrotask(this.groupLiftTick);
	}
	/*
	 * A group no grab and no drag holds is set down where its drop landed it.
	 * A refused drop has painted its grab again, so only the hold ends.
	 */
	settleGroupLift() {
		const held = this.groupDropBoxes;
		this.groupDropBoxes = null;
		if (this.groupGrab.active() || this.groupDrag.active === true) {
			this.settleLanding(held);
			return;
		}
		this.landGroup(held);
	}
	/*
	 * Set the lifted group down from the boxes its drop painted. Its lanes
	 * open from there, and every lane and band glides on the fold's clock, so
	 * the bands keep pace with the lanes that open under them.
	 */
	landGroup(held) {
		this.liftGroup('', held);
		this.settleLanding(held, LANE_FOLD_MS);
	}
	// Another grab or drag takes over: a grabbed group lets go where it is.
	releaseGroupGrab() {
		if (this.groupGrab.clear()) {
			this.clearPreview();
			this.liftGroup('');
		}
	}
	aimGroup(delta) {
		const grab = this.groupGrab.session;
		if (!grab) {
			return;
		}
		// The stops: where the run came from, and every place it may take, in order.
		const placements = groupRunPlacements(copyRawItems(this.state.columns), this.state.columnGroups, grab.id);
		const stops = [grab.fromIndex];
		const placementCount = placements.length;
		for (let index = 0; index < placementCount; index += 1) {
			stops.push(placements[index].index);
		}
		stops.sort(compareNumbers);
		const at = stops.indexOf(grab.destIndex);
		let next = stops[Math.min(Math.max(at + delta, 0), stops.length - 1)];
		if (delta === -Infinity) {
			next = stops[0];
		} else if (delta === Infinity) {
			next = stops[stops.length - 1];
		}
		if (next === undefined || next === grab.destIndex) {
			return;
		}
		grab.destIndex = next;
		this.paintGroupGrab(grab);
		this.announce(fillText(this.state.words.dropGroupAt, grab.label, next + 1));
	}
	// A drop on the place the group came from moves nothing and ends the grab.
	placeGroupGrab(grab) {
		if (grab.destIndex === grab.fromIndex) {
			this.announce(this.moveCancelledText());
		} else if (this.placeGroup(grab.id, grab.destIndex) !== true) {
			return false;
		}
		this.focusGroupId = grab.id;
		this.setTimeout(this.onFocusGroupPending, 0);
		return true;
	}
	// Focus comes back to the grip of the group the keys moved, once its band has painted.
	onFocusGroupPending(component) {
		const board = component || this;
		const id = board.focusGroupId;
		board.focusGroupId = '';
		if (id === '') {
			return;
		}
		board.findComponent('ui-icon-button', (button) => {
			return button.hasAttribute('data-grip') && String(button.state?.id) === id;
		})?.focus();
	}
	/**
	 * Fold or open a column group: each lane in it folds or opens as its own
	 * fold button does it, so the group reads folded while every lane is.
	 * task-board:group-collapse is cancelable, and each lane that changes
	 * emits task-board:column-collapse.
	 * @param {string} groupId - Group id.
	 * @param {boolean} collapsed - Next state.
	 * @returns {boolean} Whether a lane changed.
	 */
	setGroupCollapsed(groupId, collapsed) {
		const group = findColumnGroup(this.state.columnGroups, groupId);
		if (!group) {
			return false;
		}
		const next = collapsed === true;
		const members = isArray(group.columns) ? group.columns : [];
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		let changes = false;
		const memberCount = members.length;
		for (let index = 0; index < memberCount; index += 1) {
			const column = columns[this.columnIndexOf(members[index])];
			if (column && (column.collapsed === true) !== next) {
				changes = true;
			}
		}
		if (changes !== true) {
			return false;
		}
		const kept = this.emit('task-board:group-collapse', {
			id: String(groupId),
			collapsed: next,
		}, {
			cancelable: true,
		});
		if (kept === false || this.foldColumns(members, next) !== true) {
			return false;
		}
		const label = group.label || String(groupId);
		this.announce(fillText(next ? this.state.words.groupFolded : this.state.words.groupUnfolded, label));
		return true;
	}
	setSwimlaneCollapsed(id, collapsed) {
		const key = String(id);
		const next = collapsed === true;
		const list = this.state.swimlanes;
		let wrote = false;
		if (isArray(list)) {
			const listCount = list.length;
			for (let index = 0; index < listCount; index += 1) {
				if (swimlaneIdOf(list[index], index) !== key) {
					continue;
				}
				list[index].collapsed = next;
				wrote = true;
			}
		}
		if (wrote !== true) {
			if (next) {
				this.closedSwimlanes.add(key);
			} else {
				this.closedSwimlanes.delete(key);
			}
		}
		const fold = this.captureSwimlaneFold();
		this.syncLanes();
		this.playLaneFold(fold);
		this.emit('task-board:swimlane-collapse', {
			id: key,
			collapsed: next,
		});
		return true;
	}
	/**
	 * Collapse one swimlane row.
	 * @param {string} id - Swimlane id.
	 * @returns {boolean} Whether the row collapsed.
	 */
	collapseSwimlane(id) {
		return this.setSwimlaneCollapsed(id, true);
	}
	/**
	 * Expand one swimlane row.
	 * @param {string} id - Swimlane id.
	 * @returns {boolean} Whether the row expanded.
	 */
	expandSwimlane(id) {
		return this.setSwimlaneCollapsed(id, false);
	}
	/**
	 * Whether one swimlane row is collapsed. A derived row has no descriptor,
	 * so its flag lives in closedSwimlanes.
	 * @param {string} id - Swimlane id.
	 * @returns {boolean} Whether the row is collapsed.
	 */
	swimlaneCollapsed(id) {
		const row = this.swimlaneById(id);
		return row ? row.collapsed === true : this.closedSwimlanes.has(String(id));
	}
	/**
	 * Flip one swimlane row.
	 * @param {string} id - Swimlane id.
	 * @returns {boolean} Whether the row toggled.
	 */
	toggleSwimlane(id) {
		return this.setSwimlaneCollapsed(id, this.swimlaneCollapsed(id) !== true);
	}
	handleSwimlaneToggle(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (id == null) {
			return;
		}
		this.toggleSwimlane(id);
	}
	handleSwimlaneSearch(domEvent) {
		const data = domEvent.detail?.data;
		if (!data || data.id == null) {
			return;
		}
		this.setRowQuery(data.id, data.query);
	}
	handleSwimlaneFilter(domEvent) {
		const data = domEvent.detail?.data;
		if (!data || data.id == null) {
			return;
		}
		this.setRowTags(data.id, data.values);
	}
	handleLaneSearch(domEvent) {
		const data = domEvent.detail?.data;
		if (!data || data.id == null) {
			return;
		}
		this.setLaneQuery(data.id, data.swimlaneId ?? '', data.query);
	}
	handleLaneFilter(domEvent) {
		const data = domEvent.detail?.data;
		if (!data || data.id == null) {
			return;
		}
		this.setLaneTags(data.id, data.swimlaneId ?? '', data.values);
	}
	handleSwimlaneAdd(domEvent) {
		const data = domEvent.detail?.data;
		if (!data || data.id == null) {
			return;
		}
		this.addToRow(data.id);
	}
	handleSwimlaneSort(domEvent) {
		const data = domEvent.detail?.data;
		if (!data || data.id == null || !data.field) {
			return;
		}
		this.sortRow(data.id, data.field, data.direction);
	}
	/**
	 * Open the row form on the descriptor: title, description, priority and
	 * people. Delete is the only tool, unless the row's showDelete is false,
	 * and it is disabled while the row is locked. A locked row does not open.
	 * No descriptor opens nothing.
	 * @param {string} id - Swimlane id.
	 * @returns {Promise<void>|undefined} Settles once the dialog is open.
	 */
	openRowEditor(id) {
		const index = this.swimlaneIndexOf(id);
		if (index < 0) {
			return;
		}
		const row = this.state.swimlanes[index];
		if (row.locked === true) {
			return;
		}
		this.state.creating = false;
		this.editKind = 'row';
		this.editId = String(id ?? '');
		return this.openEditor(this.state.words.editRowHeading, ROW_EDIT_FIELDS, {
			...row,
		}, this.rowEditTools(row));
	}
	handleSwimlaneEditRequest(domEvent) {
		const data = domEvent.detail?.data;
		if (!data || data.id == null) {
			return;
		}
		this.openRowEditor(data.id);
	}
	handleSwimlaneLock(domEvent) {
		const data = domEvent.detail?.data;
		if (!data || data.id == null) {
			return;
		}
		this.updateSwimlane(data.id, {
			locked: data.locked === true,
		});
	}
	async handleSwimlaneRemove(domEvent) {
		const data = domEvent.detail?.data;
		if (!data || data.id == null) {
			return;
		}
		await this.confirmRemoveSwimlane(data.id);
	}
	handleSwimlaneEdit(domEvent) {
		const data = domEvent.detail?.data;
		if (!data || data.id == null || !data.field) {
			return;
		}
		this.updateSwimlane(data.id, {
			[data.field]: data.value,
		});
	}
	handleSwimlaneAction(domEvent) {
		const data = domEvent.detail?.data;
		if (!data || data.id == null) {
			return;
		}
		this.emit('task-board:row-action', {
			action: data.action,
			id: String(data.id),
			row: this.swimlaneDescriptor(data.id),
		});
	}
	/**
	 * Move a card into the same lane of an adjacent swimlane. The gate is
	 * `placeCard`: a lane change is refused by the same rules as any transfer.
	 * @param {string} id - Card identity.
	 * @param {number} delta - +1 or -1.
	 * @returns {boolean} Whether the card moved.
	 */
	moveAcrossSwimlane(id, delta) {
		if (this.swimlaneField() === '') {
			return false;
		}
		const spot = this.locateInGrid(id);
		const grid = isArray(this.state.grid) ? this.state.grid : [];
		if (!spot) {
			return false;
		}
		const nextRow = spot.rowIndex + delta;
		if (nextRow < 0 || nextRow >= grid.length) {
			return false;
		}
		const lane = grid[spot.rowIndex]?.lanes?.[spot.laneIndex];
		const laneId = String(lane?.id ?? '');
		const dest = this.cellAt(nextRow, laneId);
		if (!dest) {
			return false;
		}
		return this.placeCard(id, laneId, spot.itemIndex, grid[nextRow].id);
	}
	/**
	 * Arrow keys on a grid. Left and right stay in the row. Up and down stay
	 * in the cell, then step to the same lane in the next row.
	 * @param {string} id - Card that has focus.
	 * @param {number} laneDelta - Column step.
	 * @param {number} itemDelta - Card step.
	 * @param {string} [edge] - 'start' or 'end'.
	 * @returns {void}
	 */
	moveFocusInGrid(id, laneDelta, itemDelta, edge) {
		const grid = isArray(this.state.grid) ? this.state.grid : [];
		const spot = this.locateInGrid(id);
		if (!spot) {
			return;
		}
		const lanes = isArray(grid[spot.rowIndex]?.lanes) ? grid[spot.rowIndex].lanes : [];
		let rowIndex = spot.rowIndex;
		let laneIndex = spot.laneIndex;
		const swimlaneId = String(grid[rowIndex]?.id ?? '');
		const sourceShown = this.shownMembers(lanes[laneIndex], swimlaneId);
		let itemIndex = 0;
		const sourceCount = sourceShown.length;
		for (let index = 0; index < sourceCount; index += 1) {
			if (itemKey(sourceShown[index], this.dataKey()) === String(id)) {
				itemIndex = index;
				break;
			}
		}
		if (laneDelta !== 0) {
			laneIndex = nextUnlockedIndex(lanes, laneIndex, laneDelta);
		}
		if (laneFolded(lanes[laneIndex])) {
			return;
		}
		let destMembers = this.shownMembers(lanes[laneIndex], swimlaneId);
		if (edge === 'start') {
			itemIndex = 0;
		} else if (edge === 'end') {
			itemIndex = destMembers.length > 0 ? destMembers.length - 1 : 0;
		} else if (laneDelta === 0) {
			const nextItem = itemIndex + itemDelta;
			if (nextItem < 0 || nextItem >= destMembers.length) {
				const step = itemDelta < 0 ? -1 : 1;
				const nextRow = rowIndex + step;
				if (nextRow < 0 || nextRow >= grid.length) {
					return;
				}
				const laneId = String(lanes[laneIndex]?.id ?? '');
				const moved = this.cellAt(nextRow, laneId);
				if (!moved) {
					return;
				}
				const movedLane = grid[moved.rowIndex].lanes[moved.laneIndex];
				const movedItems = this.shownMembers(movedLane, String(grid[moved.rowIndex]?.id ?? ''));
				if (!isArray(movedItems) || movedItems.length === 0) {
					return;
				}
				rowIndex = moved.rowIndex;
				laneIndex = moved.laneIndex;
				destMembers = movedItems;
				itemIndex = step < 0 ? movedItems.length - 1 : 0;
			} else {
				itemIndex = nextItem;
			}
		} else {
			itemIndex = Math.min(itemIndex, Math.max(0, destMembers.length - 1));
		}
		if (destMembers.length === 0) {
			return;
		}
		const nextId = itemKey(destMembers[itemIndex], this.dataKey());
		if (!nextId) {
			return;
		}
		this.focusId = nextId;
		this.onFocusPending();
	}
	/**
	 * Keyboard grab across the grid. The drop still goes through `placeCard`.
	 * @param {number} laneDelta - Column step.
	 * @param {number} itemDelta - Card step.
	 * @returns {void}
	 */
	aimGrabInGrid(laneDelta, itemDelta) {
		const grab = this.cardGrab.session;
		if (!grab) {
			return;
		}
		const grid = isArray(this.state.grid) ? this.state.grid : [];
		const spot = this.cellAt(
			this.rowIndexOf(grab.destSwimlane),
			grab.destLane
		);
		if (!spot) {
			return;
		}
		let rowIndex = spot.rowIndex;
		let laneIndex = spot.laneIndex;
		const lanes = grid[rowIndex].lanes;
		if (laneDelta !== 0) {
			laneIndex = nextUnlockedIndex(lanes, laneIndex, laneDelta);
		}
		let destIndex = grab.destIndex;
		if (itemDelta !== 0) {
			const members = isArray(lanes[laneIndex]?.items) ? lanes[laneIndex].items : [];
			const sameCell = String(lanes[laneIndex]?.id) === String(grab.fromLane) &&
				String(grid[rowIndex].id) === String(grab.fromSwimlane);
			const maxIndex = sameCell ? Math.max(0, members.length - 1) : members.length;
			const next = destIndex + itemDelta;
			if (next < 0 || next > maxIndex) {
				const step = itemDelta < 0 ? -1 : 1;
				const nextRow = rowIndex + step;
				if (nextRow < 0 || nextRow >= grid.length) {
					return;
				}
				const laneId = String(lanes[laneIndex]?.id ?? '');
				const moved = this.cellAt(nextRow, laneId);
				if (!moved) {
					return;
				}
				rowIndex = moved.rowIndex;
				laneIndex = moved.laneIndex;
				const movedItems = grid[rowIndex].lanes[laneIndex].items;
				destIndex = 0;
				if (step < 0 && isArray(movedItems)) {
					destIndex = movedItems.length;
				}
			} else {
				destIndex = next;
			}
		}
		const destLane = grid[rowIndex].lanes[laneIndex];
		grab.destLane = String(destLane.id);
		grab.destSwimlane = String(grid[rowIndex].id);
		grab.destIndex = destIndex;
		this.paintCardGrab(grab);
		const label = destLane.label || grab.destLane;
		this.announce(fillText(this.state.words.dropOn, label, destIndex + 1));
	}
	/**
	 * Index of a swimlane row, or -1.
	 * @param {string} id - Swimlane id.
	 * @returns {number} Row index.
	 */
	rowIndexOf(id) {
		const grid = isArray(this.state.grid) ? this.state.grid : [];
		const needle = String(id ?? '');
		const rowTotal = grid.length;
		for (let index = 0; index < rowTotal; index += 1) {
			if (String(grid[index].id) === needle) {
				return index;
			}
		}
		return -1;
	}
	/**
	 * Arrow keys step. Home and End pass `edge` so the same lane walk jumps
	 * to the first or last card in that column instead of one slot.
	 * @param {string} id - Card that has focus.
	 * @param {number} laneDelta - Column step. 0 stays in the column.
	 * @param {number} itemDelta - Card step inside the column.
	 * @param {string} [edge] - 'start' or 'end' for Home and End.
	 * @returns {void}
	 */
	moveFocus(id, laneDelta, itemDelta, edge) {
		if (this.swimlaneField() !== '') {
			this.moveFocusInGrid(id, laneDelta, itemDelta, edge);
			return;
		}
		const lanes = isArray(this.state.lanes) ? this.state.lanes : [];
		const key = this.dataKey();
		let laneIndex = 0;
		let itemIndex = 0;
		const laneCount = lanes.length;
		for (let lanePos = 0; lanePos < laneCount; lanePos += 1) {
			const members = this.shownMembers(lanes[lanePos]);
			const memberCount = members.length;
			for (let memberPos = 0; memberPos < memberCount; memberPos += 1) {
				if (itemKey(members[memberPos], key) === String(id)) {
					laneIndex = lanePos;
					itemIndex = memberPos;
				}
			}
		}
		const nextLane = nextUnlockedIndex(lanes, laneIndex, laneDelta);
		if (laneFolded(lanes[nextLane])) {
			return;
		}
		const destMembers = this.shownMembers(lanes[nextLane]);
		const destCount = destMembers.length;
		if (destCount === 0) {
			return;
		}
		let nextItem = Math.min(itemIndex, destCount - 1);
		if (edge === 'start') {
			nextItem = 0;
		} else if (edge === 'end') {
			nextItem = destCount - 1;
		} else if (laneDelta === 0) {
			nextItem = itemIndex + itemDelta;
		}
		if (nextItem < 0 || nextItem >= destCount) {
			return;
		}
		const nextId = itemKey(destMembers[nextItem], key);
		if (!nextId) {
			return;
		}
		this.focusId = nextId;
		this.onFocusPending();
	}
	/**
	 * Where a pointer drag drops the column: the slot under the pointer,
	 * resolved to its landing slot. The board never splices mid-drag, so the
	 * column that moves is always dragFrom. DragReorder's dragIndex is only the
	 * previous aim; resolving from it parked the aim on a pinned or locked
	 * column, and every later frame was refused.
	 * @param {{clientX: number, clientY: number}} pointerEvent - Pointer position.
	 * @returns {number} Descriptor index of the landing slot.
	 */
	resolveColumnIndex(pointerEvent) {
		if (!this.columnSlotEdges) {
			this.snapshotColumnSlots(this.columnDrag.dragRow);
		}
		const space = scrollBox(this.columnScroller || scrollRootOf(this));
		const point = toContent(pointerEvent.clientX, pointerEvent.clientY, space);
		const along = this.columnDragAxis === 'block' ? point.y : point.x;
		const fromIndex = this.columnDrag.dragFrom;
		// Past the edge of its group's run, a lane leaves the group and lands in the gap under the pointer.
		const span = this.columnRunSpan;
		const gaps = this.columnLeaveGaps;
		if (fromIndex >= 0 && span && gaps && (along < span.start || along > span.end)) {
			const column = this.state.columns[fromIndex];
			this.markLeaving(span.groupId, column?.label || laneIdOf(column, fromIndex));
			const target = gaps.targets[indexFromSlotMids(gaps.mids, along, 0)];
			return this.landingColumnSlot(fromIndex, target, target > fromIndex ? 1 : -1, true);
		}
		this.markLeaving('', '');
		const slot = indexFromSlotMids(this.columnSlotEdges, along, this.columnDrag.dragIndex);
		const aimed = this.slotColumnIndex(slot);
		if (fromIndex < 0) {
			return aimed;
		}
		return this.landingColumnSlot(fromIndex, aimed, aimed > fromIndex ? 1 : -1);
	}
	/**
	 * The slot a column reorder lands in, for the pointer aim, the keyboard aim
	 * and the drop alike. A group's lane stays inside its group's run, a lane in
	 * no group passes a run whole, and a held lane is stepped past
	 * (freeSlotToward). A landing that would still split a group, past a held
	 * member, is no move. A lane that is leaving its group lands as a lane in
	 * none, against the groups without it, and may stay where it is.
	 * @param {number} fromIndex - The column that moves.
	 * @param {number} toIndex - The slot aimed at.
	 * @param {number} step - 1 or -1: the way the aim travels.
	 * @param {boolean} [leaving] - Whether the lane leaves its group.
	 * @returns {number} The slot, fromIndex for no move, or -1 when the column holds its place or may not leave there.
	 */
	landingColumnSlot(fromIndex, toIndex, step, leaving) {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const groups = leaving === true ? groupsWithout(this.state.columnGroups, laneIdOf(columns[fromIndex], fromIndex)) : this.state.columnGroups;
		const target = freeSlotToward(columns, fromIndex, groupLandingSlot(columns, groups, fromIndex, toIndex, step), columnHoldsPlace);
		if (target < 0 || (target === fromIndex && leaving !== true)) {
			return target;
		}
		const order = target === fromIndex ? copyRawItems(columns) : orderAroundHeld(copyRawItems(columns), fromIndex, target, columnHoldsPlace)?.order;
		if (order && gatherGroupColumns(order, groups) !== null) {
			return leaving === true ? -1 : fromIndex;
		}
		return target;
	}
	/**
	 * Descriptor index of a painted drag slot. A swimlane row repeats every
	 * column, so the slot's host names the column, not its position.
	 * @param {number} slot - Index into columnDragSlots.
	 * @returns {number} Descriptor index, or the slot when it names none.
	 */
	slotColumnIndex(slot) {
		const target = this.columnDragSlots?.[slot];
		if (!target) {
			return slot;
		}
		const descriptorIndex = this.columnIndexOf(target.state?.id);
		if (descriptorIndex < 0) {
			return slot;
		}
		return descriptorIndex;
	}
	/**
	 * Measure the row a column drag aims along, at rest: its axis and
	 * scroller, the edges between its slots, and the run and gaps of a lane
	 * that may leave its group.
	 * @param {Element} [laneHost] - The dragged lane.
	 * @returns {void}
	 */
	snapshotColumnSlots(laneHost) {
		const dragged = laneHost || this.columnDrag.dragRow;
		let columns = columnRow(dragged);
		if (columns.length === 0) {
			const painted = this.columns();
			columns = columnRow(painted[0]);
			if (columns.length === 0) {
				columns = painted;
			}
		}
		this.columnDragSlots = columns;
		const row = this.columnDrag.dragRow;
		const previous = row ? row.style.transform : '';
		if (row) {
			row.style.transform = '';
		}
		/*
		 * Axis is taken from the same rects as the slots. A stacked 1fr grid
		 * shares one inline start, so slots read on X collapse to a single one.
		 */
		this.columnDragAxis = columnFlowAxis(columns);
		this.columnScroller = this.boardScrollElement() || scrollRootOf(this);
		const space = scrollBox(this.columnScroller);
		const blockAxis = this.columnDragAxis === 'block';
		const count = columns.length;
		const spans = [];
		// A lane in a group leaves it once the pointer passes the edge of its run.
		const groupId = this.groupIdOf(dragged?.state?.id);
		let span = null;
		for (let index = 0; index < count; index += 1) {
			const extent = flowSpan(columns[index], space, blockAxis);
			spans.push(extent);
			if (groupId !== '' && this.groupIdOf(columns[index].state?.id) === groupId) {
				span = {
					groupId,
					start: Math.min(span ? span.start : extent.start, extent.start),
					end: Math.max(span ? span.end : extent.end, extent.end),
				};
			}
		}
		if (row) {
			row.style.transform = previous;
		}
		/*
		 * The slot under the pointer is the lane box it is over. Two slots meet
		 * halfway across the gap between their boxes, and the last slot runs on
		 * past the row, the way the row reads. The row holds the dragged lane,
		 * so slot middles are no edges: read as edges, a pointer just past the
		 * dragged lane's own middle would aim the next slot.
		 */
		const edges = [];
		for (let index = 1; index < count; index += 1) {
			const before = spans[index - 1];
			const after = spans[index];
			edges.push((Math.max(before.start, after.start) + Math.min(before.end, after.end)) / 2);
		}
		edges.push(count > 1 && spans[0].start > spans[count - 1].start ? -Infinity : Infinity);
		this.columnSlotEdges = edges;
		this.columnRunSpan = span;
		this.columnLeaveGaps = span ? this.carryGaps(columns, String(dragged.state.id), '') : null;
	}
	/**
	 * Pointer-follow only. Splicing here would mutate before history.begin,
	 * so the drop commits through placeColumn. resolveColumnIndex already
	 * returned a landing slot, so this only reports that the aim moved.
	 * @param {number} fromIndex - DragReorder's previous aim, not the column
	 * that moves.
	 * @param {number} toIndex - Landing slot under the pointer.
	 * @returns {boolean} Whether the aim moved to another slot.
	 */
	moveColumnLive(fromIndex, toIndex) {
		return toIndex >= 0 && toIndex !== fromIndex;
	}
	handleColumnDragFrame(info) {
		if (info) {
			this.feedBoardPan(info.clientX, info.clientY);
		}
		if (!info || this.columnDrag.active !== true) {
			return;
		}
		// The aim is already the landing slot (resolveColumnIndex).
		const toIndex = info.index;
		if (!Number.isFinite(toIndex) || toIndex < 0) {
			this.clearPreview();
			return;
		}
		this.showColumnPreview(info.from, toIndex);
	}
	showColumnPreview(fromIndex, toIndex) {
		let columns = this.columnDragSlots;
		if (!columns?.length) {
			const painted = this.columns();
			const laneHost = this.columnDrag.dragRow || painted[fromIndex];
			columns = columnRow(laneHost);
			if (columns.length === 0) {
				columns = painted;
			}
		}
		const grid = this.refs.board;
		const dragRow = this.columnDrag.dragRow || columns[fromIndex];
		if (!grid || !dragRow) {
			this.clearPreview();
			return;
		}
		const axis = this.columnDragAxis || columnFlowAxis(columns);
		const rows = [];
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			if (columns[index] !== dragRow) {
				rows.push(columns[index]);
			}
		}
		const box = dragRow.getBoundingClientRect();
		const gap = flowGap(grid, axis);
		const extent = (axis === 'block' ? box.height : box.width) + gap;
		const current = copyRawItems(this.state.columns);
		const placed = orderAroundHeld(current, fromIndex, toIndex, columnHoldsPlace);
		const shifts = columnFlowShifts(current, columns, placed ? placed.order : current, axis, gap, new Set([fromIndex]));
		this.trimLeavingBand(columns, shifts, fromIndex, axis, gap);
		this.insertMark.show({
			host: grid,
			axis,
			openAt: toIndex,
			closeAt: fromIndex,
			extent,
			rows,
			/*
			 * Every other band rides with its lanes. The dragged lane's own band
			 * keeps its run's tracks while the lane moves inside the run, and as
			 * the lane leaves it names the lane and closes to the lanes that stay.
			 */
			riders: this.previewRiders(rows, this.groupIdOf(dragRow.state?.id), true),
			list: grid,
			grow: false,
			shifts,
		});
	}
	handleColumnDragEnd(info) {
		this.stopBoardPan();
		const leaving = this.leavingGroup !== '';
		this.markLeaving('', '');
		this.columnSlotEdges = null;
		this.columnDragSlots = null;
		this.columnDragAxis = null;
		this.columnScroller = null;
		this.columnRunSpan = null;
		this.columnLeaveGaps = null;
		this.landPreview();
		if (!info || info.cancelled === true || (info.from === info.to && leaving !== true)) {
			return;
		}
		this.placeColumn(info.from, info.to, leaving);
	}
	handleColumnHeaderDrag(domEvent) {
		if (this.columnDragIsLocked()) {
			return;
		}
		if (this.columnDrag.active) {
			return;
		}
		const data = domEvent.detail?.data;
		const id = data?.id;
		if (!id) {
			return;
		}
		const source = domEvent.detail?.source;
		let column = this.columnById(id);
		if (source?.localName === 'ui-task-column' && String(source.state?.id) === String(id)) {
			column = source;
		}
		if (!column || columnHoldsPlace(column.state)) {
			return;
		}
		// Focus returns to this row's header after the drop.
		this.focusColumnSwimlane = String(column.state?.swimlaneId ?? '');
		this.releaseGroupGrab();
		this.columnGrab.clear();
		if (this.cardGrab.clear()) {
			this.paintGrab();
		}
		this.clearPreview();
		const fromIndex = this.columnIndexOf(id);
		if (fromIndex < 0 || this.columnLockedAt(fromIndex)) {
			return;
		}
		this.snapshotColumnSlots(column);
		this.columnDrag.start(domEvent, fromIndex, column, this.laneCells(column));
	}
	handleColumnHeaderKey(domEvent) {
		const data = domEvent.detail?.data;
		const id = data?.id;
		const key = data?.key;
		if (!id || !key) {
			return;
		}
		this.focusColumnSwimlane = String(data.swimlaneId ?? '');
		if (this.columnKeyActs(id, key) === true) {
			domEvent.preventDefault();
		}
	}
	/**
	 * Act on a column-header key. Escape during a grab is left for the layer stack.
	 * @param {*} id - Column id.
	 * @param {string} key - Key name.
	 * @returns {boolean} Whether the board claimed the key.
	 */
	columnKeyActs(id, key) {
		switch (key) {
			case 'ArrowLeft':
			case 'ArrowUp': {
				this.stepColumnFocusOrGrab(id, -1);
				return true;
			}
			case 'ArrowRight':
			case 'ArrowDown': {
				this.stepColumnFocusOrGrab(id, 1);
				return true;
			}
			case ' ': {
				this.columnGrab.toggle(id);
				return true;
			}
			case 'Enter': {
				if (this.columnGrab.active() === true) {
					this.columnGrab.drop();
					return true;
				}
				const host = this.columnFor(id, this.focusColumnSwimlane) || this.columnById(id);
				this.setColumnCollapsed(id, host?.state?.collapsed !== true, this.focusColumnSwimlane);
				return true;
			}
			case 'Escape': {
				return this.releaseEscape();
			}
			default: {
				return false;
			}
		}
	}
	handleColumnCollapse(domEvent) {
		const data = domEvent.detail?.data;
		const id = data?.id;
		if (!id) {
			return;
		}
		this.setColumnCollapsed(id, data.collapsed === true, data.swimlaneId);
	}
	/**
	 * Fold or open a column. Given a swimlane in a swimlane grid, only that
	 * row's cell folds: the button in one row used to fold the column in
	 * every row. With no swimlane (or no grid) the whole column folds.
	 * @param {string} id - Column id.
	 * @param {boolean} collapsed - The new state.
	 * @param {string} [swimlaneId] - The row, in a swimlane grid.
	 * @returns {boolean} Whether anything changed.
	 */
	setColumnCollapsed(id, collapsed, swimlaneId) {
		const index = this.columnIndexOf(id);
		if (index < 0) {
			return false;
		}
		const column = this.state.columns[index];
		const next = collapsed === true;
		const label = column.label || id;
		if (this.swimlaneField() !== '' && swimlaneId != null) {
			const key = this.cellKey(id, swimlaneId);
			const current = this.cellCollapse.has(key) ? this.cellCollapse.get(key) : column.collapsed === true;
			if (current === next) {
				return false;
			}
			this.cellCollapse.set(key, next);
			this.syncLanes();
			this.emit('task-board:column-collapse', {
				id: String(id),
				collapsed: next,
				swimlaneId: String(swimlaneId),
			});
			const row = this.swimlaneById(swimlaneId)?.label || swimlaneId;
			this.announce(fillText(next ? this.state.words.collapsedIn : this.state.words.expandedIn, label, row));
			return true;
		}
		// Column-wide means every row: drop this column's per-cell overrides.
		const cleared = this.clearCellCollapse(id);
		// A descriptor without the key is open.
		if ((column.collapsed === true) === next && !cleared) {
			return false;
		}
		const fold = this.captureLaneFold([String(id)]);
		column.collapsed = next;
		this.writeGroupFolds();
		this.stateBus?.notify('columns');
		this.syncLanes();
		this.playLaneFold(fold);
		this.emit('task-board:column-collapse', {
			id: String(id),
			collapsed: next,
		});
		this.announce(fillText(next ? this.state.words.collapsedName : this.state.words.expandedName, label));
		return true;
	}
	/**
	 * Fold or open every lane. One announce, and each lane still emits
	 * task-board:column-collapse. A lane already in that state is left.
	 * @param {boolean} collapsed - True folds, false opens.
	 * @returns {boolean} Whether a lane changed.
	 */
	foldLanes(collapsed) {
		const next = collapsed === true;
		if (this.foldColumns(null, next) !== true) {
			return false;
		}
		this.announce(next === true ? this.state.words.lanesFolded : this.state.words.lanesUnfolded);
		return true;
	}
	/**
	 * Fold or open several lanes at once, each the way its own fold button
	 * does it: every row, an emitted task-board:column-collapse per lane that
	 * changes, and one motion. The caller says what it did.
	 * @param {Array<string>|null} ids - Lane ids, or null for every lane.
	 * @param {boolean} collapsed - True folds, false opens.
	 * @returns {boolean} Whether a lane changed.
	 */
	foldColumns(ids, collapsed) {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const chosen = new Set();
		const idCount = isArray(ids) ? ids.length : 0;
		for (let index = 0; index < idCount; index += 1) {
			chosen.add(String(ids[index]));
		}
		const next = collapsed === true;
		const count = columns.length;
		const changing = [];
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			if (!column) {
				continue;
			}
			const id = laneIdOf(column, index);
			if (isArray(ids) && !chosen.has(id)) {
				continue;
			}
			const cleared = this.clearCellCollapse(id);
			if ((column.collapsed === true) !== next || cleared === true) {
				changing.push(id);
			}
		}
		if (changing.length === 0) {
			return false;
		}
		const fold = this.captureLaneFold(changing);
		const changeCount = changing.length;
		for (let index = 0; index < changeCount; index += 1) {
			this.state.columns[this.columnIndexOf(changing[index])].collapsed = next;
		}
		this.writeGroupFolds();
		this.stateBus?.notify('columns');
		this.syncLanes();
		this.playLaneFold(fold);
		for (let index = 0; index < changeCount; index += 1) {
			this.emit('task-board:column-collapse', {
				id: changing[index],
				collapsed: next,
			});
		}
		return true;
	}
	openLaneCount() {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		let openCount = 0;
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			if (columns[index]?.collapsed !== true) {
				openCount += 1;
			}
		}
		return openCount;
	}
	foldedLaneCount() {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		let folded = 0;
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			if (columns[index]?.collapsed === true) {
				folded += 1;
			}
		}
		return folded;
	}
	/**
	 * The boxes a lane fold moves, read before the fold: every lane of the
	 * row. Only a flat row that runs inline folds a
	 * lane to a rail; a stacked board and a swimlane cell fold in height,
	 * which the collapse grid already moves.
	 * @param {Array<string>} ids - The columns that fold or open.
	 * @param {Map<Element, DOMRect>} [held] - The boxes a drop painted, read in place of the boxes now.
	 * @returns {{lanes: Element[], targets: Element[], first: Map<Element, DOMRect>}|null} The fold, or null.
	 */
	captureLaneFold(ids, held) {
		if (this.swimlaneField() !== '') {
			return null;
		}
		const lanes = [];
		const idCount = ids.length;
		for (let index = 0; index < idCount; index += 1) {
			const lane = this.columnById(ids[index]);
			if (lane) {
				lanes.push(lane);
			}
		}
		if (lanes.length === 0) {
			return null;
		}
		const targets = columnRow(lanes[0]);
		if (columnFlowAxis(targets) !== 'inline') {
			return null;
		}
		return {
			lanes,
			targets,
			first: held || captureRects(targets),
		};
	}
	/**
	 * The boxes a swimlane fold moves, read before the fold: every row of the
	 * grid. No lane folds, so the rows under the folding one slide to their
	 * new places, and its own lanes ease in on their own.
	 * @returns {{lanes: Element[], targets: Element[], first: Map<Element, DOMRect>}|null} The fold, or null.
	 */
	captureSwimlaneFold() {
		const rows = this.findChildren(isSwimlaneRow);
		if (rows.length === 0) {
			return null;
		}
		return {
			lanes: [],
			targets: rows,
			first: captureRects(rows),
		};
	}
	/**
	 * Play a lane fold once the lanes have taken it, before that frame paints:
	 * the lanes around the folding ones slide from where they were, and each
	 * folding lane moves its own frame edge on the same clock. A swimlane fold
	 * names no lane, so every row it read slides.
	 * @param {object|null} fold - From captureLaneFold or captureSwimlaneFold.
	 * @returns {Promise<void>} Settles once the motion has started.
	 */
	async playLaneFold(fold) {
		if (!fold) {
			return;
		}
		await this.nextFrame();
		const lanes = fold.lanes;
		const laneCount = lanes.length;
		for (let index = 0; index < laneCount; index += 1) {
			if (lanes[index].isConnected !== true) {
				return;
			}
		}
		const others = [];
		const count = fold.targets.length;
		for (let index = 0; index < count; index += 1) {
			if (!lanes.includes(fold.targets[index])) {
				others.push(fold.targets[index]);
			}
		}
		let pending = playFlip(others, fold.first, {
			composite: true,
			durationMs: LANE_FOLD_MS,
			easing: FLIP_EASE,
		});
		for (let index = 0; index < laneCount; index += 1) {
			const lane = lanes[index];
			pending = pending.concat(lane.playFold?.(fold.first.get(lane), LANE_FOLD_MS) || []);
		}
		this.refs.scroller?.noteMotion(pending);
		await this.settleScroller(pending);
	}
	/*
	 * The fold's frame sticks past the lane until the motion ends, and that
	 * overflow lights the forward arrow. Read the edges again once it is gone.
	 */
	async settleScroller(animations) {
		const waits = [];
		const count = animations.length;
		for (let index = 0; index < count; index += 1) {
			const motion = animations[index];
			if (motion?.finished) {
				waits.push(motion.finished.then(settledMotion, settledMotion));
			}
		}
		if (waits.length > 0) {
			await Promise.all(waits);
		}
		await this.nextFrame();
		if (this.isDisconnected === true) {
			return;
		}
		this.refs.scroller?.settleAfterMotion();
	}
	handleColumnCardsToggle(domEvent) {
		const data = domEvent.detail?.data;
		if (!data?.id) {
			return;
		}
		this.setColumnCardsHidden(data.id, data.cardsHidden === true);
	}
	/**
	 * Fold a column's cards away, or show them. The lane keeps its title bar,
	 * its tools and its fold, and its frame closes to them. A view flag like
	 * collapsed: it is not an edit, so a locked or read-only board still
	 * folds, and it takes no undo. It rides on the column descriptor, so
	 * serializeState keeps it.
	 * @param {string} id - Column id.
	 * @param {boolean} hidden - Whether the cards fold away.
	 * @returns {boolean} Whether anything changed.
	 */
	setColumnCardsHidden(id, hidden) {
		const index = this.columnIndexOf(id);
		if (index < 0) {
			return false;
		}
		const column = this.state.columns[index];
		const next = hidden === true;
		if ((column.cardsHidden === true) === next) {
			return false;
		}
		column.cardsHidden = next;
		this.stateBus?.notify('columns');
		this.syncLanes();
		this.emit('task-board:column-cards', {
			id: String(id),
			cardsHidden: next,
		});
		this.announce(fillText(next ? this.state.words.cardsHiddenName : this.state.words.cardsShownName, column.label || id));
		return true;
	}
	clearCellCollapse(id) {
		const suffix = `\u0000${String(id)}`;
		let cleared = false;
		for (const key of [...this.cellCollapse.keys()]) {
			if (key.endsWith(suffix)) {
				this.cellCollapse.delete(key);
				cleared = true;
			}
		}
		return cleared;
	}
	/**
	 * The keyboard grab of column `id` (columnGrab's begin). A card grab lets go
	 * quietly; the grab's paint repaints both.
	 * @param {string} id - Column identity.
	 * @returns {object|null} The session, or null when the column may not move.
	 */
	beginColumnGrab(id) {
		if (this.columnDragIsLocked()) {
			return null;
		}
		const fromIndex = this.columnIndexOf(id);
		if (fromIndex < 0 || columnHoldsPlace(this.state.columns[fromIndex])) {
			return null;
		}
		this.releaseGroupGrab();
		this.cardGrab.clear();
		this.focusColumnId = String(id);
		const column = this.state.columns[fromIndex];
		this.announce(fillText(this.state.words.grabbedColumn, column?.label || id));
		return {
			id: String(id),
			label: column?.label || String(id),
			fromIndex,
			destIndex: fromIndex,
			leaving: false,
		};
	}
	/**
	 * Paint a column grab, the slot it is aimed at and the group it is
	 * leaving; null clears them.
	 * @param {object|null} grab - columnGrab's session.
	 * @returns {void}
	 */
	paintColumnGrab(grab) {
		this.paintGrab();
		this.markLeaving(grab?.leaving === true ? this.groupIdOf(grab.id) : '', grab?.label);
		if (grab) {
			this.showColumnPreview(grab.fromIndex, grab.destIndex);
			return;
		}
		this.landPreview();
	}
	/* A drop on the slot the column came from moves nothing and ends the grab, unless it leaves its group there. */
	placeColumnGrab(grab) {
		if (grab.fromIndex === grab.destIndex && grab.leaving !== true) {
			this.announce(this.moveCancelledText());
			return true;
		}
		return this.placeColumn(grab.fromIndex, grab.destIndex, grab.leaving === true);
	}
	/**
	 * Which side of its group's other lanes a lane lands on at `target`.
	 * @param {number} fromIndex - The lane.
	 * @param {number} target - Where it lands.
	 * @returns {number} -1 before them, 1 after them.
	 */
	memberSide(fromIndex, target) {
		const columns = copyRawItems(this.state.columns);
		const lane = columns[fromIndex];
		const groupId = this.groupIdOf(laneIdOf(lane, fromIndex));
		const order = target === fromIndex ? columns : orderAroundHeld(columns, fromIndex, target, columnHoldsPlace)?.order || columns;
		const count = order.length;
		for (let index = 0; index < count; index += 1) {
			if (order[index] === lane) {
				return -1;
			}
			if (this.groupIdOf(laneIdOf(order[index], index)) === groupId) {
				return 1;
			}
		}
		return -1;
	}
	stepColumnFocusOrGrab(id, delta) {
		if (this.columnGrab.active()) {
			this.aimColumn(delta);
			return;
		}
		this.moveColumnFocus(id, delta);
	}
	/*
	 * Aim a grabbed column. A lane in a group moves inside its group's run.
	 * One more step past the run's edge takes it out, and it then moves as a
	 * lane in no group; a step back across the run puts it back in.
	 */
	aimColumn(delta) {
		const grab = this.columnGrab.session;
		if (!grab) {
			return;
		}
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const words = this.state.words;
		const groupId = this.groupIdOf(grab.id);
		const groupLabel = this.groupOwning(grab.id)?.label || groupId;
		const aimed = nextFreeIndex(columns, grab.destIndex, delta, columnHoldsPlace);
		let next = this.landingColumnSlot(grab.fromIndex, aimed, delta, grab.leaving === true);
		if (grab.leaving === true && next >= 0 && this.memberSide(grab.fromIndex, next) !== this.memberSide(grab.fromIndex, grab.destIndex)) {
			grab.leaving = false;
			this.paintColumnGrab(grab);
			this.announce(fillText(words.columnStaying, grab.label, groupLabel));
			return;
		}
		if (grab.leaving !== true && next === grab.destIndex && groupId !== '') {
			next = this.landingColumnSlot(grab.fromIndex, grab.destIndex, delta, true);
			if (next < 0) {
				return;
			}
			grab.leaving = true;
			grab.destIndex = next;
			this.paintColumnGrab(grab);
			this.announce(fillText(words.columnLeaving, grab.label, groupLabel));
			return;
		}
		if (next < 0) {
			return;
		}
		grab.destIndex = next;
		this.paintColumnGrab(grab);
		const dest = columns[next];
		const label = dest?.label || laneIdOf(dest, next);
		this.announce(fillText(this.state.words.dropColumnAt, label, next + 1));
	}
	moveColumnFocus(id, delta) {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const fromIndex = this.columnIndexOf(id);
		if (fromIndex < 0) {
			return;
		}
		const next = nextFreeIndex(columns, fromIndex, delta, columnHoldsPlace);
		if (next === fromIndex) {
			return;
		}
		this.focusColumnId = laneIdOf(columns[next], next);
		this.onFocusColumnPending();
	}
	laneKey(item) {
		return item.id;
	}
	boardTone() {
		return this.state.completed === true ? 'success' : 'accent';
	}
	boardProgressText() {
		return fillText(this.state.words.boardProgressText, this.state.progress, this.state.progressDone, this.state.progressTotal);
	}
	/**
	 * The progress bar's aria. The same object while its label holds, so the
	 * binding sees no new value on every pass.
	 * @returns {{label: string}} The bar's aria.
	 */
	boardProgressAria() {
		this.progressAria = stableAria(this.progressAria, this.state.words.boardProgress);
		return this.progressAria;
	}
	/**
	 * The Fields menu's rows: every kind a card map can name, in the card's
	 * words. Built again only when those words change.
	 * @returns {Array<{value: string, label: string}>} Menu rows.
	 */
	fieldMenuItems() {
		const words = mergeWords(CARD_WORDS, this.state.strings);
		if (this.fieldMenuRows !== null && this.fieldMenuWords === words) {
			return this.fieldMenuRows;
		}
		this.fieldMenuWords = words;
		this.fieldMenuRows = fieldKindItems(words).map(fieldMenuRow);
		return this.fieldMenuRows;
	}
	completedPart() {
		if (!this.state.completed) {
			return '';
		}
		return this.htmlElement`<ui-badge class="task-board-completed"
			.state.label=${this.state.words.completedLabel}
			.state.tone=${'success'}
			.state.size=${'sm'}></ui-badge>`;
	}
	/**
	 * The board's percent, its counts and a Completed badge. Built only while
	 * the board tracks progress.
	 * @returns {Element|string} The meter, or an empty string.
	 */
	boardMeter() {
		if (this.state.trackProgress !== true) {
			return '';
		}
		return this.htmlElement`<div class="task-board-progress" dir=${this.wordsDir} data-direction="row" data-align="center" data-gap="sm" data-grow>
			<ui-progress-bar
				.state.value=${this.state.progress}
				.state.tone=${this.boardTone}
				.state.size=${'sm'}
				.state.trackFit=${'fill'}
				.state.showValue=${false}
				.state.aria=${this.boardProgressAria}></ui-progress-bar>
			<span class="task-board-progress-text">${this.boardProgressText}</span>
			${this.completedPart}
		</div>`;
	}
	fieldMenuValues() {
		return mapKinds(this.state.fields);
	}
	/**
	 * The Fields menu: the kinds every card shows, as one multiple pick.
	 * Built only while fieldsMenu is on.
	 * @returns {Element|string} The menu, or an empty string.
	 */
	fieldsMenuControl() {
		if (this.state.fieldsMenu !== true || this.boardReadOnly()) {
			return '';
		}
		return this.htmlElement`<ui-menu class="task-board-fields" #fields dir=${this.wordsDir}
			.state.selection=${'multiple'}
			.state.feature=${'task-board-fields'}
			.state.text=${this.state.words.fieldsMenu}
			.state.items=${this.fieldMenuItems}
			.state.values=${this.fieldMenuValues}
			.state.maxSelectedLabels=${0}
			.state.selectedItemsText=${this.state.words.fieldsCount}
			.state.showToggleAll=${false}
			.state.size=${'sm'}
			@task-board-fields:change=${this.handleFieldsChange}></ui-menu>`;
	}
	/*
	 * A pick asks first: task-board:fields is cancelable, like the board's
	 * other changes. A refused pick puts the menu back on the board's map.
	 */
	handleFieldsChange(domEvent) {
		domEvent.stopPropagation();
		const values = domEvent.detail?.data?.values;
		const next = mapForKinds(isArray(values) ? values : [], this.state.fields);
		const allowed = this.emit('task-board:fields', {
			fields: next,
		}, {
			cancelable: true,
		});
		if (!allowed) {
			const menu = this.refs.fields;
			if (menu) {
				menu.state.values = mapKinds(this.state.fields);
			}
			return;
		}
		this.state.fields = next;
	}
	/**
	 * Whether the toolbar shows the archive. It stays while archive is on, so
	 * the first archive does not push a control in.
	 * @returns {boolean} True when archive is on.
	 */
	archiveMenuShown() {
		return this.state.archivable === true;
	}
	/**
	 * One row per archived lane, in board order. A pick puts it back where it
	 * stood. A viewer's board offers each one disabled.
	 * @returns {Array<{value: string, label: string, disabled: boolean}>} Menu rows.
	 */
	archiveMenuItems() {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const readOnly = this.boardReadOnly();
		const rows = [];
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			if (this.columnArchived(column) !== true) {
				continue;
			}
			const id = laneIdOf(column, index);
			rows.push({
				value: id,
				label: column?.label || id,
				disabled: readOnly,
			});
		}
		return rows;
	}
	archivedColumnCount() {
		return this.archivedLaneIds().size;
	}
	// Nothing to restore: the icon keeps its place and does not open.
	archiveMenuEmpty() {
		return this.archivedColumnCount() === 0;
	}
	archiveBadge() {
		const count = this.archivedColumnCount();
		return count > 0 ? String(count) : '';
	}
	// The badge is decorative, so the name says the count.
	archiveTip() {
		const count = this.archivedColumnCount();
		return count > 0 ? fillText(this.state.words.archivedColumns, count) : this.state.words.archivedColumnsNone;
	}
	/**
	 * The archived lanes: an archive icon with their count on its corner,
	 * whose menu puts one back. Absent until archive is on, then disabled
	 * while no lane is archived. An archived card waits in its own lane.
	 * @returns {Element|string} The menu, or an empty string.
	 */
	archiveMenuControl() {
		if (this.archiveMenuShown() !== true) {
			return '';
		}
		return this.htmlElement`<ui-overlay-badge class="task-board-archive count-tool"
			.state.label=${this.archiveBadge}
			.state.size=${'sm'}
			.state.pulseOnChange=${true}
			.state.decorative=${true}>
			<ui-menu class="task-board-archive-menu" dir=${this.wordsDir}
				.state.icon=${'archive'}
				.state.text=${this.archiveTip}
				.state.tooltip=${this.archiveTip}
				.state.size=${'xs'}
				.state.items=${this.archiveMenuItems}
				.state.disabled=${this.archiveMenuEmpty}
				@menu:select=${this.handleArchiveMenuSelect}></ui-menu>
		</ui-overlay-badge>`;
	}
	handleArchiveMenuSelect(domEvent) {
		domEvent.stopPropagation();
		const id = String(domEvent.detail?.data?.value ?? '');
		if (id === '' || this.restoreColumn(id) !== true) {
			return;
		}
		this.focusLanding({
			cardId: '',
			columnId: id,
		});
	}
	/**
	 * The search over every lane, at the start of the column tools' drawer: a
	 * field whose trailing addon narrows it to cards, columns or both. It
	 * shares the drawer's line with the tools and takes its own once the
	 * drawer is too narrow for both. Absent when searchable is off.
	 * @returns {Element|string} The search, or an empty string.
	 */
	searchControl() {
		if (this.state.searchable !== true) {
			return '';
		}
		return this.htmlElement`<ui-search-input class="task-board-search" dir=${this.wordsDir}
			.state.size=${'sm'}
			.state.value=${this.searchFieldValue}
			.state.placeholder=${this.searchPlaceholder}
			.state.debounce=${0}
			@search-input:input=${this.handleSearch}>
			<ui-input-addon slot="trailing" class="task-board-search-scope"
				.state.selection=${'multiple'}
				.state.iconFace=${true}
				.state.icon=${'list-filter'}
				.state.items=${this.searchScopeItems}
				.state.values=${this.state.searchScope}
				.state.aria.label=${this.state.words.searchIn}
				@input-addon:change=${this.handleSearchScope}></ui-input-addon>
		</ui-search-input>`;
	}
	// The scope the search runs in: all, cards or columns. None picked, or both, is all.
	searchScopeValue() {
		const picked = this.state.searchScope;
		if (!isArray(picked) || picked.length !== 1) {
			return 'all';
		}
		return picked[0] === 'columns' ? 'columns' : 'cards';
	}
	searchScopeItems() {
		return [
			{
				value: 'cards',
				label: this.state.words.scopeCards,
				icon: 'square-kanban',
			},
			{
				value: 'columns',
				label: this.state.words.scopeColumns,
				icon: 'columns-3',
			},
		];
	}
	// The field shows the search in force: the lane-name search while only columns are searched.
	searchFieldValue() {
		return this.searchScopeValue() === 'columns' ? this.state.columnQuery : this.state.query;
	}
	searchPlaceholder() {
		const scope = this.searchScopeValue();
		if (scope === 'columns') {
			return this.state.words.searchColumns;
		}
		return scope === 'cards' ? this.state.words.searchCards : this.state.words.searchAll;
	}
	/**
	 * Route the toolbar search's text by its scope: the card search, the
	 * lane-name search, or both, where a lane whose name matches shows all
	 * its cards.
	 * @param {string} text - The typed search.
	 * @returns {void}
	 */
	applySearch(text) {
		const query = String(text ?? '');
		const columnsOnly = this.searchScopeValue() === 'columns';
		this.setColumnQuery(columnsOnly ? query : '');
		this.setQuery(columnsOnly ? '' : query);
		this.pushLaneQueries();
	}
	// A new scope searches the text in force again under it.
	handleSearchScope(domEvent) {
		domEvent.stopPropagation();
		const text = this.searchFieldValue();
		const values = domEvent.detail?.data?.values;
		this.state.searchScope = isArray(values) ? values.slice() : [];
		this.applySearch(text);
	}
	/**
	 * The card search one lane takes. Searching everything, a lane whose name
	 * matches shows all its cards; any other lane, or any other scope, takes
	 * the board's query.
	 * @param {string} label - The lane's name.
	 * @param {string} laneId - The lane's id, the name when it has none.
	 * @returns {string} The lane's card query.
	 */
	laneCardQuery(label, laneId) {
		const query = this.state.query || '';
		if (query === '' || this.searchScopeValue() !== 'all') {
			return query;
		}
		const needle = query.trim().toLowerCase();
		const laneName = String(label || laneId).toLowerCase();
		return laneName.includes(needle) ? '' : query;
	}
	// Every painted column takes its own card query.
	pushLaneQueries() {
		const columns = this.columns();
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			const laneQuery = this.laneCardQuery(column.state.label, column.state.id);
			if (column.state.query !== laneQuery) {
				column.state.query = laneQuery;
			}
		}
	}
	/**
	 * Search the board: write the query onto the board, its search field and
	 * every painted column. The column hides the cards the query misses; the
	 * tag filter still applies. A page routes a hashtag here. A change emits
	 * task-board:search { query }.
	 * @param {string} value - The query; '' shows every card.
	 * @returns {void}
	 */
	setQuery(value) {
		const query = String(value ?? '');
		if (query === this.state.query) {
			return;
		}
		this.state.query = query;
		this.pushLaneQueries();
		this.emit('task-board:search', {
			query,
		});
	}
	handleSearch(domEvent) {
		this.applySearch(domEvent.detail?.data?.value);
	}
	/**
	 * Hide lanes whose label misses the column search. Empty shows every lane.
	 * A change emits task-board:column-search { query }.
	 * @param {string} value - The query.
	 * @returns {void}
	 */
	setColumnQuery(value) {
		const query = String(value ?? '');
		if (query === this.state.columnQuery) {
			return;
		}
		this.state.columnQuery = query;
		this.emit('task-board:column-search', {
			query,
		});
	}
	handleColumnFilter(domEvent) {
		domEvent.stopPropagation();
		this.setColumnFilter(domEvent.detail?.data?.values);
	}
	/**
	 * Show only these lanes. Empty shows every lane the access rules keep. A
	 * change emits task-board:column-filter { values }.
	 * @param {Array<string>} values - Lane ids.
	 * @returns {void}
	 */
	setColumnFilter(values) {
		const next = [];
		if (isArray(values)) {
			const count = values.length;
			for (let index = 0; index < count; index += 1) {
				next.push(String(values[index]));
			}
		}
		const current = isArray(this.state.columnFilter) ? this.state.columnFilter : [];
		const nextCount = next.length;
		if (current.length === nextCount) {
			let same = true;
			for (let index = 0; index < nextCount; index += 1) {
				if (String(current[index]) !== next[index]) {
					same = false;
					break;
				}
			}
			if (same === true) {
				return;
			}
		}
		this.state.columnFilter = next;
		this.emit('task-board:column-filter', {
			values: next.slice(),
		});
	}
	columnFilterChoices() {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const items = [];
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			if (this.columnArchived(column)) {
				continue;
			}
			const id = laneIdOf(column, index);
			items.push({
				value: id,
				label: column?.label || id,
			});
		}
		return items;
	}
	// The lane filter is a view, so a viewer's board keeps it. A board with no lanes has nothing to pick.
	hideColumnFilter() {
		if (this.state.showColumnFilter === false) {
			return true;
		}
		const columns = this.state.columns;
		return !isArray(columns) || columns.length === 0;
	}
	// Undo and redo are edits, so a viewer's board has neither.
	hideHistoryTools() {
		if (this.boardReadOnly() === true) {
			return true;
		}
		return this.state.showUndo === false && this.state.showRedo === false;
	}
	hideFoldTools() {
		return this.state.showFoldLanes === false && this.state.showUnfoldLanes === false;
	}
	hideOutputTools() {
		return this.state.showPrint === false && this.state.showExportJson === false && this.state.showExportCsv === false;
	}
	hideFilterTools() {
		return this.hideColumnFilter();
	}
	hideAppTools() {
		return this.state.toolbarItems.length === 0;
	}
	// The icon groups that stay on the toolbar: undo and redo, print and the exports, the app's tools, and the board's notes and full screen.
	hideToolGroups() {
		return this.hideHistoryTools() && this.hideOutputTools() && this.hideAppTools() && this.hideBoardEndTools();
	}
	/*
	 * The column tools' drawer holds the search, fold and unfold every lane,
	 * the lane filter with its clear, and Add column. Its toggle shows while
	 * any of them does.
	 */
	hideColumnTools() {
		return this.hideAddColumn() && this.state.searchable !== true && this.hideFoldTools() && this.hideFilterTools();
	}
	columnToolsOpen() {
		return this.state.columnToolsExpanded === true && this.hideColumnTools() !== true;
	}
	// A shut drawer takes no keys and no presses.
	columnToolsShut() {
		return !this.columnToolsOpen();
	}
	// A string, so a shut drawer still says aria-expanded="false".
	columnToolsExpandedFlag() {
		return this.columnToolsOpen() ? 'true' : 'false';
	}
	// The search, the lane search and the lane filter in force. Each is one count on the toggle.
	activeFilterCount() {
		let count = 0;
		if (String(this.state.query || '') !== '') {
			count += 1;
		}
		if (String(this.state.columnQuery || '') !== '') {
			count += 1;
		}
		if (isArray(this.state.columnFilter) && this.state.columnFilter.length > 0) {
			count += 1;
		}
		return count;
	}
	// The count rides the toggle's corner while the drawer is shut, so a hidden filter still shows.
	columnToolsBadge() {
		const count = this.activeFilterCount();
		if (count === 0 || this.columnToolsOpen()) {
			return '';
		}
		return String(count);
	}
	columnToolsTip() {
		const count = this.activeFilterCount();
		if (count > 0) {
			return fillText(this.state.words.columnDrawerActive, count);
		}
		return this.state.words.columnDrawer;
	}
	/**
	 * Open or shut the column tools' drawer. A change emits
	 * task-board:column-tools { expanded }.
	 * @param {boolean} expanded - True opens it.
	 * @returns {void}
	 */
	setColumnToolsExpanded(expanded) {
		const next = expanded === true;
		if (next === (this.state.columnToolsExpanded === true)) {
			return;
		}
		this.state.columnToolsExpanded = next;
		this.emit('task-board:column-tools', {
			expanded: next,
		});
	}
	handleColumnToolsToggle() {
		this.setColumnToolsExpanded(this.state.columnToolsExpanded !== true);
	}
	// A page with no Fullscreen API (an iPhone, a frame that does not allow it) still has the tool: it takes the page's own screen (core/dom/fullscreen.js).
	hideFullscreen() {
		return this.state.showFullscreen === false;
	}
	/*
	 * The full screen tool takes the whole board, its bar included, so it sits
	 * in the bar before the board's actions. A board with no bar keeps it at
	 * the toolbar's end instead of opening a bar for one tool.
	 */
	hideBarFullscreen() {
		return this.hideFullscreen() || this.barEmpty();
	}
	hideToolbarFullscreen() {
		return this.hideFullscreen() || !this.barEmpty();
	}
	// The title bar's full screen, at the end of the bar.
	barFullscreenTool() {
		if (this.hideBarFullscreen()) {
			return '';
		}
		return this.htmlElement`<ui-maximize-button class="task-board-bar-fullscreen"
			.state.kind=${'fullscreen'}
			.state.size=${'sm'}
			.state.growTooltip=${this.state.words.fullscreen}
			.state.shrinkTooltip=${this.state.words.exitFullscreen}
			.state.maximized=${this.state.onScreen}
			@maximize-button:toggle=${this.handleFullscreenToggle}></ui-maximize-button>`;
	}
	// The button only asks; the change it hears writes onScreen back, so a refused request leaves the glyph as it was.
	handleFullscreenToggle(domEvent) {
		domEvent.stopPropagation();
		toggleFullscreen(this);
	}
	syncScreen() {
		this.state.onScreen = isFullscreen(this);
	}
	/*
	 * A board with no columns keeps the toolbar while it can add one, and
	 * while the app has a tool or content in it. The drawer's toggle, the
	 * board's notes and the full screen tool keep it too.
	 */
	toolbarHidden() {
		if (this.state.trackProgress === true || this.state.fieldsMenu === true || this.archiveMenuShown() === true) {
			return false;
		}
		if (this.hideColumnTools() !== true || this.hideBoardNotes() !== true || this.hideToolbarFullscreen() !== true ||
			this.hideAppTools() !== true || this.state.toolbarFilled === true) {
			return false;
		}
		const columns = this.state.columns;
		if (!isArray(columns) || columns.length === 0) {
			return true;
		}
		return this.hideToolGroups();
	}
	undoDisabled() {
		return this.state.undoable !== true;
	}
	redoDisabled() {
		return this.state.redoable !== true;
	}
	foldAllDisabled() {
		return this.openLaneCount() === 0;
	}
	unfoldAllDisabled() {
		return this.foldedLaneCount() === 0;
	}
	handleUndoClick() {
		if (this.canUndo() !== true || this.boardReadOnly() === true) {
			return;
		}
		this.undo();
	}
	handleRedoClick() {
		if (this.canRedo() !== true || this.boardReadOnly() === true) {
			return;
		}
		this.redo();
	}
	handleFoldLanes() {
		if (this.openLaneCount() === 0) {
			return;
		}
		this.foldLanes(true);
	}
	handleUnfoldLanes() {
		if (this.foldedLaneCount() === 0) {
			return;
		}
		this.foldLanes(false);
	}
	// A cancelable task-board:print goes first, so an app that prints its own way prevents the page's print.
	printBoard() {
		const printing = this.emit('task-board:print', {}, {
			cancelable: true,
		});
		if (printing === false || isFunction(globalThis.print) !== true) {
			return false;
		}
		globalThis.print();
		return true;
	}
	handlePrintBoard() {
		this.printBoard();
	}
	handleExportJson() {
		this.downloadJSON();
	}
	handleExportCsv() {
		this.downloadCSV();
	}
	clearBoardFilters() {
		this.clearRowViews();
		this.setQuery('');
		this.setColumnQuery('');
		this.setColumnFilter([]);
	}
	/*
	 * Icon tools at the end of the toolbar, in groups split by a hairline:
	 * undo and redo, print and the exports, the app's tools, then the board's
	 * notes and full screen. Each tooltip is the button's name. A tool that is
	 * off is not in the DOM, and neither is a group with no tool on.
	 */
	boardToolGroups() {
		if (this.hideToolGroups()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-tool-groups" data-direction="row" data-wrap data-align="center" data-justify="end">
			${this.historyToolGroup}
			${this.outputToolGroup}
			${this.appToolGroup}
			${this.boardEndGroup}
		</div>`;
	}
	historyToolGroup() {
		if (this.hideHistoryTools()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-tool-group" data-direction="row" data-align="center">
			${this.undoTool}
			${this.redoTool}
		</div>`;
	}
	undoTool() {
		if (this.state.showUndo === false) {
			return '';
		}
		return this.htmlElement`<ui-icon-button .state.icon=${'undo-2'} .state.size=${'sm'} .state.tooltip=${this.state.words.undo}
			.state.disabled=${this.undoDisabled} @click=${this.handleUndoClick}></ui-icon-button>`;
	}
	redoTool() {
		if (this.state.showRedo === false) {
			return '';
		}
		return this.htmlElement`<ui-icon-button .state.icon=${'redo-2'} .state.size=${'sm'} .state.tooltip=${this.state.words.redo}
			.state.disabled=${this.redoDisabled} @click=${this.handleRedoClick}></ui-icon-button>`;
	}
	outputToolGroup() {
		if (this.hideOutputTools()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-tool-group" data-direction="row" data-align="center">
			${this.printTool}
			${this.exportJsonTool}
			${this.exportCsvTool}
		</div>`;
	}
	printTool() {
		if (this.state.showPrint === false) {
			return '';
		}
		return this.htmlElement`<ui-icon-button .state.icon=${'printer'} .state.size=${'sm'} .state.tooltip=${this.state.words.printBoard}
			@click=${this.handlePrintBoard}></ui-icon-button>`;
	}
	exportJsonTool() {
		if (this.state.showExportJson === false) {
			return '';
		}
		return this.htmlElement`<ui-icon-button .state.icon=${'braces'} .state.size=${'sm'} .state.tooltip=${this.state.words.exportJson}
			@click=${this.handleExportJson}></ui-icon-button>`;
	}
	exportCsvTool() {
		if (this.state.showExportCsv === false) {
			return '';
		}
		return this.htmlElement`<ui-icon-button .state.icon=${'table'} .state.size=${'sm'} .state.tooltip=${this.state.words.exportCsv}
			@click=${this.handleExportCsv}></ui-icon-button>`;
	}
	appToolGroup() {
		if (this.hideAppTools()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-tool-group" data-direction="row" data-align="center">
			<ui-toolbar class="task-board-app-tools tool-strip"
				.state.size=${'sm'}
				.state.items=${this.state.toolbarItems}
				@icon-button:click=${this.handleToolbarAction}></ui-toolbar>
		</div>`;
	}
	// The board's notes and its full screen close the toolbar, a hairline after the tools before them.
	boardEndGroup() {
		if (this.hideBoardEndTools()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-tool-group" data-direction="row" data-align="center">
			${this.boardNotesTool}
			${this.toolbarFullscreenTool}
		</div>`;
	}
	hideBoardEndTools() {
		return this.hideBoardNotes() && this.hideToolbarFullscreen();
	}
	boardNotesTool() {
		if (this.hideBoardNotes()) {
			return '';
		}
		return this.htmlElement`<ui-overlay-badge class="task-board-notes-tool count-tool"
			.state.label=${this.boardNotesBadge}
			.state.size=${'sm'}
			.state.pulseOnChange=${true}
			.state.decorative=${true}>
			<ui-icon-button
				.state.icon=${'message-square-text'}
				.state.size=${'sm'}
				.state.tooltip=${this.boardNotesTip}
				@icon-button:click=${this.handleBoardNotesClick}></ui-icon-button>
		</ui-overlay-badge>`;
	}
	// The toolbar's full screen: only while the board has no title bar to hold it.
	toolbarFullscreenTool() {
		if (this.hideToolbarFullscreen()) {
			return '';
		}
		return this.htmlElement`<ui-maximize-button class="task-board-toolbar-fullscreen"
			.state.kind=${'fullscreen'}
			.state.size=${'sm'}
			.state.growTooltip=${this.state.words.fullscreen}
			.state.shrinkTooltip=${this.state.words.exitFullscreen}
			.state.maximized=${this.state.onScreen}
			@maximize-button:toggle=${this.handleFullscreenToggle}></ui-maximize-button>`;
	}
	/*
	 * The drawer's icon groups at its end, split by a hairline: fold and
	 * unfold every lane; the lane filter, an icon whose menu picks the lanes
	 * under Select all (Clear all once every lane is picked), beside the clear
	 * of the search and every filter; then Add column, last in its own group.
	 * A tool that is off is not in the DOM, and neither is a group with no
	 * tool on.
	 */
	columnToolGroups() {
		if (this.hideColumnToolGroups()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-tool-groups" data-direction="row" data-wrap data-align="center" data-justify="end">
			${this.foldToolGroup}
			${this.deleteSelectedToolGroup}
			${this.filterToolGroup}
			${this.addColumnToolGroup}
		</div>`;
	}
	/*
	 * The board-level hold-to-delete buttons sit in the search band's tools, ahead of the filter: one for
	 * the selected cards across lanes, one for the selected columns. The band is the column tools' drawer,
	 * so they hide with it while it is shut (columnToolsShut), and a board whose drawer holds no tool has
	 * no home for them. A lane's own selected cards delete from its card toolbar.
	 */
	deleteSelectedToolGroup() {
		if (this.hideDeleteSelectedCards() && this.hideDeleteSelectedColumns()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-tool-group" data-direction="row" data-align="center">
			${this.deleteSelectedCardsTool}
			${this.deleteSelectedColumnsTool}
		</div>`;
	}
	foldToolGroup() {
		if (this.hideFoldTools()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-tool-group" data-direction="row" data-align="center">
			${this.foldLanesTool}
			${this.unfoldLanesTool}
		</div>`;
	}
	foldLanesTool() {
		if (this.state.showFoldLanes === false) {
			return '';
		}
		return this.htmlElement`<ui-icon-button .state.icon=${'chevrons-down'} .state.size=${'sm'} .state.tooltip=${this.state.words.foldLanes}
			.state.disabled=${this.foldAllDisabled} @click=${this.handleFoldLanes}></ui-icon-button>`;
	}
	unfoldLanesTool() {
		if (this.state.showUnfoldLanes === false) {
			return '';
		}
		return this.htmlElement`<ui-icon-button .state.icon=${'chevrons-up'} .state.size=${'sm'} .state.tooltip=${this.state.words.unfoldLanes}
			.state.disabled=${this.unfoldAllDisabled} @click=${this.handleUnfoldLanes}></ui-icon-button>`;
	}
	filterToolGroup() {
		if (this.hideFilterTools()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-tool-group" data-direction="row" data-align="center">
			${this.columnFilterTool}
		</div>`;
	}
	columnFilterTool() {
		if (this.hideColumnFilter()) {
			return '';
		}
		return this.htmlElement`<ui-menu class="task-board-column-filter"
			.state.selection=${'multiple'}
			.state.iconFace=${true}
			.state.icon=${'filter'}
			.state.size=${'sm'}
			.state.feature=${'task-board-column-filter'}
			.state.filter=${true}
			.state.showToggleAll=${true}
			.state.selectAllText=${this.state.words.selectAllColumns}
			.state.clearAllText=${this.state.words.clearAllColumns}
			.state.placeholder=${this.state.words.filterColumns}
			.state.aria.label=${this.state.words.filterColumns}
			.state.items=${this.columnFilterChoices}
			.state.values=${this.state.columnFilter}
			@task-board-column-filter:change=${this.handleColumnFilter}></ui-menu>`;
	}
	addColumnToolGroup() {
		if (this.hideAddColumn()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-tool-group" data-direction="row" data-align="center">
			<ui-icon-button class="task-board-add-column"
				.state.icon=${'plus'} .state.size=${'sm'} .state.tooltip=${this.state.words.addList}
				@click=${this.handleAddList}></ui-icon-button>
		</div>`;
	}
	hideColumnToolGroups() {
		return this.hideFoldTools() && this.hideFilterTools() && this.hideAddColumn() &&
			this.hideDeleteSelectedCards() && this.hideDeleteSelectedColumns();
	}
	/*
	 * Notes. A notes tool opens one sheet on a scope: the board, a column, a
	 * row or a card. The sheet reads that scope's notes from the live data on
	 * every change, so a host that writes notes in place, or answers
	 * task-board:note-add with its own write, sees the feed follow.
	 */
	hideBoardNotes() {
		return !offersNotes(this.state.showNotes, this.state.notes, this.boardReadOnly());
	}
	boardNotesBadge() {
		return noteBadge(this.state.notes);
	}
	// The badge is decorative, so the tooltip names the count.
	boardNotesTip() {
		const count = noteCount(this.state.notes);
		if (count > 0) {
			return fillText(this.state.words.boardNotesCount, count);
		}
		return this.state.words.boardNotes;
	}
	handleBoardNotesClick() {
		this.openNotes('board', '', this);
	}
	// A lane's, a row's and a card's request carries the element that asked, for task-board:notes.
	handleCardNotes(domEvent) {
		domEvent.stopPropagation();
		this.openNotes('card', domEvent.detail?.data?.id, domEvent.detail?.source);
	}
	handleColumnNotes(domEvent) {
		domEvent.stopPropagation();
		this.openNotes('column', domEvent.detail?.data?.id, domEvent.detail?.source);
	}
	handleSwimlaneNotes(domEvent) {
		domEvent.stopPropagation();
		this.openNotes('row', domEvent.detail?.data?.id, domEvent.detail?.source);
	}
	/**
	 * Where a scope keeps its notes: the record that holds them, the notes, its
	 * name for the sheet's heading, and whether a lock refuses a new one. A card
	 * takes its lane's and its row's lock, as its other edits do.
	 * @param {string} scope - board, column, row or card.
	 * @param {*} id - The column, swimlane or card id; none for the board.
	 * @returns {{item: object|null, notes: *, label: string, locked: boolean}|null} The scope, or null when the board has none.
	 */
	notesTarget(scope, id) {
		const words = this.state.words;
		switch (scope) {
			case 'board': {
				return {
					item: null,
					notes: this.state.notes,
					label: this.state.heading || words.boardName,
					locked: false,
				};
			}
			case 'column': {
				const index = this.columnIndexOf(id);
				if (index < 0) {
					return null;
				}
				const column = this.state.columns[index];
				return {
					item: column,
					notes: column?.notes,
					label: column?.label || words.columnFallback,
					locked: column?.locked === true,
				};
			}
			case 'row': {
				const row = this.swimlaneDescriptor(id);
				if (row === null) {
					return null;
				}
				return {
					item: row,
					notes: row.notes,
					label: row.label || String(id ?? ''),
					locked: row.locked === true,
				};
			}
			case 'card': {
				const entry = this.findItem(id);
				if (!entry) {
					return null;
				}
				const swimField = this.swimlaneField();
				return {
					item: entry,
					notes: entry.notes,
					label: entry.label || words.cardFallback,
					locked: this.laneIsLocked(entry[this.laneField()]) || (swimField !== '' && this.rowIsLocked(String(entry[swimField] ?? ''))),
				};
			}
			default: {
				return null;
			}
		}
	}
	/**
	 * Open the notes sheet on one scope. With notesSurface 'event' the host
	 * shows notes its own way: the board emits task-board:notes and opens
	 * nothing.
	 * @param {string} scope - board, column, row or card.
	 * @param {*} [id] - The column, swimlane or card id; none for the board.
	 * @param {HTMLElement} [component] - The element that asked: the card, the lane or the row, else the board.
	 * @returns {Promise<boolean>} Whether the board has that scope and the sheet opened, or the event went out.
	 */
	async openNotes(scope, id = '', component = this) {
		const target = this.state.showNotes === false ? null : this.notesTarget(scope, id);
		if (target === null) {
			return false;
		}
		if (this.state.notesSurface === 'event') {
			this.emitNotesRequest(scope, id, target, component);
			return true;
		}
		const shell = this.state.notesSurface === 'modal' ? 'modal' : 'sidebar';
		const moved = shell !== this.state.notesShell;
		// The other shell closes before the feed leaves it, so its close clears only the old scope.
		if (moved) {
			this.closeNotes();
		}
		this.assignState({
			notesScope: scope,
			notesId: String(id ?? ''),
			notesShell: shell,
		});
		this.syncNotesSheet();
		// The first request builds the shells, and a move hands the feed over; both land in the state flush, so they wait one frame.
		if (moved || !this.notesSurfaceElement()) {
			this.state.notesMounted = true;
			await this.nextFrame();
		}
		const surface = this.notesSurfaceElement();
		if (!surface) {
			return false;
		}
		await surface.lifecycle.whenMounted;
		surface.open();
		return true;
	}
	/**
	 * Emit task-board:notes for a host that shows notes itself. It carries the
	 * scope and its id, the raw record that holds the notes (the column, the
	 * swimlane or the card entry; null for the board), the notes, the scope's
	 * name, whether the scope takes new notes, and the element that asked. A
	 * note the host writes through addNote lands as a built-in one does.
	 * @param {string} scope - board, column, row or card.
	 * @param {*} id - The column, swimlane or card id; '' for the board.
	 * @param {{item: object|null, notes: *, label: string, locked: boolean}} target - What notesTarget found.
	 * @param {HTMLElement} [component] - The element that asked; the board when none is named.
	 * @returns {void}
	 */
	emitNotesRequest(scope, id, target, component) {
		this.emit('task-board:notes', {
			scope,
			id: String(id ?? ''),
			item: target.item === null ? null : unwrapBoardItem(target.item),
			notes: noteList(unwrapBoardItem(target.notes)),
			label: target.label,
			readOnly: this.boardReadOnly() || target.locked === true,
			component: component ?? this,
		});
	}
	// The shell that holds the feed: the modal, or the sheet from the inline end.
	notesSurfaceElement() {
		return this.state.notesShell === 'modal' ? this.refs.notes_modal : this.refs.notes_sheet;
	}
	closeNotes() {
		this.notesSurfaceElement()?.close();
	}
	/*
	 * The open shell closed itself (Escape, the scrim, its close), so it shows
	 * no scope. A modal reports its close after its leave, so a shell the feed
	 * has already left closes without touching the scope now open.
	 */
	handleNotesSheetClose(domEvent) {
		if (domEvent?.detail?.source !== this.notesSurfaceElement()) {
			return;
		}
		this.assignState({
			notesScope: '',
			notesId: '',
		});
	}
	/*
	 * The sheet's feed, heading and composer gate, from the scope's live data.
	 * A scope that has left the board, such as a deleted card, closes it.
	 */
	syncNotesSheet() {
		const scope = this.state.notesScope;
		if (scope === '') {
			return;
		}
		const target = this.notesTarget(scope, this.state.notesId);
		if (target === null) {
			this.closeNotes();
			return;
		}
		this.assignState({
			notesItems: noteList(target.notes),
			notesHeading: fillText(this.state.words.notesHeading, target.label),
			notesReadOnly: this.boardReadOnly() || target.locked === true,
		});
	}
	handleNotesSubmit(domEvent) {
		domEvent.stopPropagation();
		this.addNote(this.state.notesScope, this.state.notesId, domEvent.detail?.data);
	}
	/**
	 * Add a note or a progress report to one scope. task-board:note-add
	 * { scope, id, note } goes first and is cancelable: a host that keeps
	 * notes itself (an engram board) prevents it, writes the note its own way
	 * and hands the notes back. Otherwise a lane's, a row's and a card's note
	 * lands through their update, one undoable step with its update event,
	 * and the board's own lands in notes. A read-only board, a locked scope
	 * and an unfinished draft add nothing.
	 * @param {string} scope - board, column, row or card.
	 * @param {*} id - The column, swimlane or card id; '' for the board.
	 * @param {{kind?: string, title?: string, text?: string}} draft - What was written.
	 * @returns {object|null} The entry, or null when nothing was added.
	 */
	addNote(scope, id, draft) {
		const target = this.notesTarget(scope, id);
		if (target === null || this.boardReadOnly() === true || target.locked === true || noteDraftReady(draft) !== true) {
			return null;
		}
		const current = isArray(target.notes) ? target.notes : [];
		const note = createNote(draft, this.state.noteAuthor, Date.now(), current.length + 1);
		const allowed = this.emit('task-board:note-add', {
			scope,
			id: String(id ?? ''),
			note,
		}, {
			cancelable: true,
		});
		if (allowed === false || this.writeNotes(scope, id, [...current, note]) !== true) {
			return null;
		}
		const words = this.state.words;
		this.announce(fillText(note.kind === 'progress' ? words.progressAdded : words.noteAdded, target.label));
		return note;
	}
	writeNotes(scope, id, notes) {
		switch (scope) {
			case 'board': {
				this.state.notes = notes;
				return true;
			}
			case 'column': {
				return this.updateColumn(id, {
					notes,
				});
			}
			case 'row': {
				return this.updateSwimlane(id, {
					notes,
				});
			}
			default: {
				return this.updateCard(id, {
					notes,
				});
			}
		}
	}
	// A host that shows notes itself (notesSurface 'event') gets no shell in the DOM.
	notesBuilt() {
		return this.state.showNotes !== false && this.state.notesSurface !== 'event' && this.state.notesMounted === true;
	}
	/**
	 * The notes sheet: one ui-drawer from the inline end for every scope.
	 * Absent until the first notes request, and while the board keeps no notes.
	 * @returns {Element|string} The sheet, or an empty string.
	 */
	notesSheet() {
		if (!this.notesBuilt()) {
			return '';
		}
		return this.htmlElement`<ui-drawer class="task-board-notes-sheet" #notes_sheet
			.state.side=${'end'}
			.state.heading=${this.state.notesHeading}
			.state.blockScroll=${true}
			@drawer:close=${this.handleNotesSheetClose}>${this.sheetNotes}</ui-drawer>`;
	}
	/**
	 * The notes modal, for notesSurface modal: a dialog over the board.
	 * Built with the sheet, so a surface change only moves the feed.
	 * @returns {Element|string} The modal, or an empty string.
	 */
	notesModal() {
		if (!this.notesBuilt()) {
			return '';
		}
		return this.htmlElement`<ui-modal class="task-board-notes-modal" #notes_modal
			.state.heading=${this.state.notesHeading}
			.state.showClose=${true}
			@modal:close=${this.handleNotesSheetClose}>${this.modalNotes}</ui-modal>`;
	}
	// Both shells stay built; only the one notesShell names holds the feed, so a draft moves with it.
	sheetNotes() {
		return this.state.notesShell === 'modal' ? '' : this.notesFeed();
	}
	modalNotes() {
		return this.state.notesShell === 'modal' ? this.notesFeed() : '';
	}
	notesFeed() {
		return this.htmlElement`<ui-task-notes class="task-board-notes"
			.state.items=${this.state.notesItems}
			.state.readOnly=${this.state.notesReadOnly}
			.state.strings=${this.state.strings}
			.state.groupBy=${this.state.notesGroupBy}
			.state.timeline=${this.state.notesTimeline}
			.state.titleComponent=${this.state.notesTitleComponent}
			.state.textComponent=${this.state.notesTextComponent}
			.state.authorComponent=${this.state.notesAuthorComponent}
			@task-notes:submit=${this.handleNotesSubmit}></ui-task-notes>`;
	}
	syncToolbarItems() {
		this.state.toolbarItems = appActionItems(this.state.toolbarActions, 'sm');
	}
	handleToolbarAction(domEvent) {
		const action = appActionOf(domEvent.detail?.data?.id);
		if (action === '') {
			return;
		}
		domEvent.stopPropagation();
		this.emit('task-board:toolbar-action', {
			action,
		});
	}
	/* Slot assignment is not reactive state, so slotchange copies it into toolbarFilled. */
	syncToolbarSlot() {
		const filled = isSlotFilled(this.refs.toolbar_slot);
		if (this.state.toolbarFilled !== filled) {
			this.state.toolbarFilled = filled;
		}
	}
	/*
	 * The column tools' toggle leads the toolbar; the menus, the progress and
	 * the app's toolbar slot follow it, then the icon groups and the board's
	 * notes close it at the end. The drawer under the toolbar holds the search,
	 * fold and unfold every lane, the lane filter, and Add column. It folds open
	 * on the collapse grid and slides out from under the toolbar, then widens
	 * to its full size; its gap above rides inside the fold, so a shut drawer
	 * leaves no room. A lane's own plus adds a task. The toolbar keeps ?hidden
	 * (keep:slot): its toolbar slot's slotchange writes toolbarFilled, which
	 * toolbarHidden reads, so the slot has to stay in the tree.
	 */
	boardToolbar() {
		return this.htmlElement`<div class="task-board-toolbars" data-direction="column" ?hidden=${this.toolbarHidden}>
			<div class="task-board-toolbar" role="toolbar" aria-label=${this.state.words.boardTools} dir=${this.stripDir}
				data-direction="row" data-wrap data-align="center" data-gap="sm">
				${this.columnToolsToggle}
				${this.archiveMenuControl}
				${this.boardMeter}
				${this.fieldsMenuControl}
				<slot name="toolbar" #toolbar_slot dir=${this.wordsDir} @slotchange=${this.syncToolbarSlot}></slot>
				${this.boardToolGroups}
			</div>
			${this.columnDrawer}
		</div>`;
	}
	// The toggle of the column tools' drawer, only while the drawer holds a tool.
	columnToolsToggle() {
		if (this.hideColumnTools()) {
			return '';
		}
		return this.htmlElement`<ui-overlay-badge class="task-board-column-tools-toggle count-tool"
			.state.label=${this.columnToolsBadge}
			.state.size=${'sm'}
			.state.pulseOnChange=${true}
			.state.decorative=${true}>
			<ui-icon-button
				.state.icon=${'columns-3'}
				.state.size=${'sm'}
				.state.active=${this.columnToolsOpen}
				.state.expanded=${this.columnToolsExpandedFlag}
				.state.tooltip=${this.columnToolsTip}
				@icon-button:click=${this.handleColumnToolsToggle}></ui-icon-button>
		</ui-overlay-badge>`;
	}
	// The drawer under the toolbar, only while it holds a tool.
	columnDrawer() {
		if (this.hideColumnTools()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-drawer-fold" data-collapse ?data-open=${this.columnToolsOpen} ?inert=${this.columnToolsShut}>
			<div class="task-board-drawer-inner" data-collapse-inner>
				<div class="task-board-drawer-room">
					<div class="task-board-drawer" role="toolbar" aria-label=${this.state.words.columnDrawer} dir=${this.stripDir}
						data-direction="row" data-wrap data-align="center" data-gap="sm">
						${this.searchControl}
						${this.columnToolGroups}
					</div>
				</div>
			</div>
		</div>`;
	}
	/**
	 * The board's one menu, for a card's rows and a lane's. Absent until the
	 * first request, and while both menus are off, so a board nobody
	 * right-clicks mounts none.
	 * @returns {Element|string} The menu, or an empty string.
	 */
	boardMenuElement() {
		if (this.state.menuMounted !== true || (this.state.cardMenu !== true && this.state.columnMenu !== true)) {
			return '';
		}
		return this.htmlElement`<ui-context-menu #board_menu class="task-board-menu" dir=${this.wordsDir}
			.state.items=${this.state.menuItems}
			@menu:select=${this.handleBoardMenuSelect}></ui-context-menu>`;
	}
	// No title, line, icon, people, lock or created date.
	isHeadless() {
		return !this.state.heading && !this.state.description && !this.state.icon &&
			this.hideAssignee() && this.state.barActions.length === 0 && this.hideBarCreated();
	}
	// The title bar is absent when it would hold nothing. Tools sit under it.
	barEmpty() {
		return this.isHeadless();
	}
	// An end with no tool leaves no gap in the bar.
	hideBarEnd() {
		return this.state.barActions.length === 0 && this.hideBarFullscreen() && this.hideBarCreated();
	}
	// The bar's calendar leads its end while the board names when it was made.
	hideBarCreated() {
		return createdTime(this.state) === 0;
	}
	barCreatedName() {
		return createdTip(this.state, this.state.words);
	}
	/**
	 * The bar's calendar, before the ⋯ menu. Absent while the board names no
	 * time, so a board without a date paints the bar it always had.
	 * @returns {Element|string} The tool, or an empty string.
	 */
	barCreated() {
		if (this.hideBarCreated()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button class="task-board-bar-created" #created_tool
			.state.icon=${'calendar'}
			.state.size=${'sm'}
			.state.tooltip=${this.barCreatedName}
			@icon-button:click=${this.handleBarCreatedClick}></ui-icon-button>`;
	}
	handleBarCreatedClick() {
		this.openCreated(this.state, this.refs.created_tool, 'end');
	}
	// A card's calendar tool: the card hands over the tool it drew, and the popover opens beside it.
	handleCardCreatedInfo(domEvent) {
		const entry = this.findItem(domEvent.detail?.data?.id);
		const anchor = domEvent.detail?.source?.createdAnchor?.();
		if (!entry || !anchor) {
			return;
		}
		this.openCreated(entry, anchor, 'start');
	}
	handleColumnCreatedInfo(domEvent) {
		const index = this.columnIndexOf(domEvent.detail?.data?.id);
		const anchor = domEvent.detail?.source?.createdAnchor?.();
		if (index < 0 || !anchor) {
			return;
		}
		this.openCreated(this.state.columns[index], anchor, 'start');
	}
	/**
	 * Open the created popover beside a calendar tool: when the board, a lane
	 * or a card was made, in full, and who made it. One popover serves every
	 * tool, built on the first press; a press on another tool moves it there.
	 * @param {object} record - The board's state, a column or a card.
	 * @param {Element} anchor - The tool pressed.
	 * @param {string} align - The edge it lines up with: 'start' under a strip's tool, 'end' under the bar's.
	 * @returns {Promise<void>} Settles once the popover is open.
	 */
	async openCreated(record, anchor, align) {
		if (!anchor || createdTime(record) === 0) {
			return;
		}
		this.state.createdShown = createdDetails(record, this.state.words);
		this.state.createdAnchor = anchor;
		if (!this.refs.created_popover) {
			this.state.createdMounted = true;
			await this.nextFrame();
		}
		const popover = this.refs.created_popover;
		if (!popover) {
			return;
		}
		await popover.lifecycle.whenMounted;
		popover.state.align = align;
		popover.openFrom(anchor);
	}
	createdByPart() {
		if (!this.state.createdShown.by) {
			return '';
		}
		return this.htmlElement`<span class="task-board-created-by">${this.state.createdShown.by}</span>`;
	}
	/**
	 * The created popover. Absent until a calendar tool is first pressed.
	 * @returns {Element|string} The popover, or an empty string.
	 */
	createdPopover() {
		if (this.state.createdMounted !== true) {
			return '';
		}
		return this.htmlElement`<ui-popover #created_popover class="task-board-created-popover" dir=${this.wordsDir}
			.state.anchor=${this.state.createdAnchor}
			.state.icon=${'calendar'}
			.state.heading=${this.state.words.fieldCreated}
			.state.side=${'bottom'}>
			<div class="task-board-created" data-direction="column" data-gap="2xs">
				<time class="task-board-created-stamp" datetime=${this.state.createdShown.iso}>${this.state.createdShown.stamp}</time>
				${this.createdByPart}
			</div>
		</ui-popover>`;
	}
	/**
	 * The bar's ⋯ menu: the board's own actions, the lock while it is offered.
	 * Absent while the board has none.
	 * @returns {Element|string} The menu, or an empty string.
	 */
	barMenu() {
		if (this.state.barActions.length === 0) {
			return '';
		}
		return this.htmlElement`<ui-menu class="task-board-bar-menu" dir=${this.wordsDir}
			.state.icon=${'ellipsis'}
			.state.text=${this.state.words.boardActions}
			.state.tooltip=${this.state.words.boardActions}
			.state.size=${'xs'}
			.state.align=${'end'}
			.state.items=${this.state.barActions}
			@menu:select=${this.handleBarAction}></ui-menu>`;
	}
	boardBarVariant() {
		return this.state.variant === 'open' ? 'open' : 'enclosed';
	}
	boardMark() {
		if (!this.state.icon) {
			return '';
		}
		return this.htmlElement`<ui-icon class="task-board-mark" data-shrink="0" .state.name=${this.state.icon} .state.size=${'md'}></ui-icon>`;
	}
	boardTitle() {
		if (!this.state.heading) {
			return '';
		}
		return this.htmlElement`<span class="task-board-title truncate" id="task-board-title" role="heading" aria-level="2" tooltip=${this.state.heading}>${this.state.heading}</span>`;
	}
	boardLine() {
		if (!this.state.description) {
			return '';
		}
		return this.htmlElement`<span class="task-board-line truncate" id="task-board-line" tooltip=${this.state.description}>${this.state.description}</span>`;
	}
	// The shell's aria-labelledby: the title's id while the title is in the tree.
	titleId() {
		return this.state.heading ? 'task-board-title' : null;
	}
	// The shell's aria-describedby: the line's id while the line is in the tree.
	lineId() {
		return this.state.description ? 'task-board-line' : null;
	}
	/*
	 * Title and description in the bar, each one line, cut off, with the
	 * whole string as its tooltip. Under rtl the words turn and the row keeps
	 * its order.
	 */
	boardIdentity() {
		if (!this.state.heading && !this.state.description && !this.state.icon) {
			return '';
		}
		return this.htmlElement`
			<div class="task-board-identity" data-direction="row" data-align="center" data-gap="sm" data-flex="1">
				${this.boardMark}
				<div class="task-board-titles" dir=${this.wordsDir} data-direction="column" data-gap="2xs">
					${this.boardTitle}
					${this.boardLine}
				</div>
			</div>`;
	}
	/**
	 * The board's people, in the bar beside the title. The panel host does
	 * not grow around a slotted group, so the faces would clip to nothing.
	 * @returns {Element|string} The avatar group, or nothing when the board has none.
	 */
	boardPeople() {
		if (this.hideAssignee()) {
			return '';
		}
		return this.htmlElement`<ui-avatar-group class="task-board-assignee"
			.state.items=${this.currentAssignees}
			.state.size=${'sm'}
			.state.max=${4}></ui-avatar-group>`;
	}
	// The group header row: out while no group names a visible column.
	groupsPart() {
		if (this.hideColumnGroups()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-groups" #groups>
			${this.list('columnBands', this.renderColumnBand, columnBandKey)}
		</div>`;
	}
	/**
	 * The hold until the board loads, then the lanes in a horizontal
	 * scroll-area. The bar stays outside this, so a heading shows at once.
	 * @returns {Element} The hold or the scroller.
	 */
	boardBody() {
		if (this.state.loaded !== true) {
			return this.htmlElement`<div class="task-board-hold" aria-hidden="true"></div>`;
		}
		return this.htmlElement`
			<ui-scroll-area class="task-board-scroll" #scroller
				.state.orientation=${'horizontal'}
				.state.maxHeight=${''}
				.state.arrows=${'auto'}
				.state.arrowPlacement=${'overlay'}
				.state.arrowAlign=${'start'}
				.state.adaptiveFade=${true}
				.state.scrollbar=${'thin'}
				.state.itemSource=${this.scrollItemSource}
				.state.grabPan=${this.state.grabPan}
				.state.edgePan=${this.state.edgePan}>
			<div class="task-board" #board
				data-groups=${this.showColumnGroups() ? 'true' : null}
				@task-column:change=${this.handleLaneChange}
				@task-column:drop=${this.handleLaneDrop}
				@task-column:drag-cancel=${this.handleCardDragCancel}
				@task-column:drag-move=${this.handleCardDragMove}
				@task-column:header-drag=${this.handleColumnHeaderDrag}
				@task-column:header-key=${this.handleColumnHeaderKey}
				@task-column:collapse=${this.handleColumnCollapse}
				@task-column:cards-toggle=${this.handleColumnCardsToggle}
				@task-column:add=${this.handleColumnAdd}
				@task-column:sort=${this.handleColumnSort}
				@task-column:edit-request=${this.handleColumnEditRequest}
				@task-column:lock=${this.handleColumnLock}
				@task-column:archive=${this.handleColumnArchive}
				@task-column:restore=${this.handleColumnRestore}
				@task-column:pin=${this.handleColumnPin}
				@task-column:remove=${this.handleColumnRemove}
				@task-column:select=${this.handleColumnSelect}
				@task-column:remove-selected=${this.handleColumnRemoveSelected}
				@task-column:notes=${this.handleColumnNotes}
				@task-column:created-info=${this.handleColumnCreatedInfo}
				@task-card:notes=${this.handleCardNotes}
				@task-card:created-info=${this.handleCardCreatedInfo}
				@task-swimlane:notes=${this.handleSwimlaneNotes}
				@task-card:lock=${this.handleCardLock}
				@task-card:remove=${this.handleCardRemove}
				@task-card:select=${this.handleCardSelect}
				@task-card:focus=${this.handleCardFocus}
				@task-card:key=${this.handleCardKey}
				@task-card:activate=${this.handleCardActivate}
				@task-card:edit=${this.handleCardEdit}
				@task-card:edit-request=${this.handleCardEditRequest}
				@task-card:context-menu=${this.handleCardContextMenu}
				@task-column:context-menu=${this.handleColumnContextMenu}
				@task-card:source-open=${this.handleCardSourceOpen}
				@task-column:source-open=${this.handleColumnSourceOpen}
				@task-column:action=${this.handleColumnAction}
				@task-card:action=${this.handleCardAction}
				@task-column:edit=${this.handleColumnEdit}
				@task-column:search=${this.handleLaneSearch}
				@task-column:filter=${this.handleLaneFilter}
				@task-swimlane:toggle=${this.handleSwimlaneToggle}
				@task-swimlane:search=${this.handleSwimlaneSearch}
				@task-swimlane:filter=${this.handleSwimlaneFilter}
				@task-swimlane:add=${this.handleSwimlaneAdd}
				@task-swimlane:sort=${this.handleSwimlaneSort}
				@task-swimlane:edit-request=${this.handleSwimlaneEditRequest}
				@task-swimlane:lock=${this.handleSwimlaneLock}
				@task-swimlane:remove=${this.handleSwimlaneRemove}
				@task-swimlane:edit=${this.handleSwimlaneEdit}
				@task-swimlane:action=${this.handleSwimlaneAction}>
				${this.groupsPart}
				${this.list('boardLanes', UITaskColumn, this.laneKey)}
				${this.list('grid', this.constructor.swimlaneRow, swimlaneListKey)}
				<div class="task-board-preview truncate" #preview popover="manual" aria-hidden="true"></div>
				${this.editorElement}
				<div class="task-board-live visually-hidden" #live aria-live="polite" aria-atomic="true"></div>
			</div>
			</ui-scroll-area>`;
	}
	barEnd() {
		if (this.hideBarEnd()) {
			return '';
		}
		return this.htmlElement`<div class="task-board-bar-end" data-direction="row" data-align="center" data-gap="xs">
			${this.barCreated}
			${this.barMenu}
			${this.barFullscreenTool}
		</div>`;
	}
	boardBar() {
		if (this.barEmpty()) {
			return '';
		}
		return this.htmlElement`
			<div class="task-board-bar" data-board-bar=${this.boardBarVariant} dir=${this.stripDir}
				data-direction="row" data-align="center" data-gap="md">
				${this.boardIdentity}
				${this.boardPeople}
				${this.barEnd}
			</div>`;
	}
	render() {
		this.html`
			<section class="task-board-shell" #frame tabindex="-1" data-direction="column" data-gap="lg"
				aria-labelledby=${this.titleId}
				aria-describedby=${this.lineId}>
				${this.boardBar}
				${this.boardToolbar}
				${this.boardBody}
			</section>
			${this.boardMenuElement}
			${this.createdPopover}
			${this.notesSheet}
			${this.notesModal}
		`;
	}
}
customElements.define('ui-task-board', UITaskBoard);
