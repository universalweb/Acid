/**
 * <i0-component name="task-edit" tag="ui-task-edit" version="1.8.10">
 *
 * NAME: task-edit
 * TAG: ui-task-edit
 * VERSION: 1.8.10
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * An edit form for a task column or a task card, in a wide dialog or a
 * sidebar sheet. The parent opens it with openDraft and reads the draft
 * back from task-edit:save, or calls save(). Wide, the task reads on
 * the main side (title, description, checklist, assignees, sources) and
 * its property rows on the aside. A card's form edits its lane, its
 * checklist and its sources, and a lane's form edits its title, its
 * sources and its rules. Each list row is a draft copy, so nothing
 * reaches the record before Save. Cmd+Enter on Apple, or Ctrl+Enter
 * elsewhere, saves from any field. An action tool emits
 * task-edit:action with the tool's id and leaves the form open. The add
 * buttons are ghost buttons with words, so Tab reaches them and Enter
 * or Space opens them; focus comes back to them after Save, Cancel,
 * Enter or Escape. Every close emits task-edit:close { saved } after
 * the shell has returned focus to its opener. An unsaved close emits
 * task-edit:cancel first.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-task-edit
 *   .state.heading=${'Edit the lane'}
 *   .state.fields=${this.state.fields}
 *   .state.description=${'Lane copy'}
 *   .state.priority=${'high'}
 *   .state.tags=${this.state.tags}
 *   .state.assignee=${this.state.people}></ui-task-edit>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // The parent opens this dialog with openDraft. The board holds it.
 * static state = {
 *   fields: [
 *     'description',
 *     'priority',
 *     'assignee',
 *     'tags',
 *   ],
 *   tags: ['hvac'],
 *   people: [
 *     {
 *       name: 'Ada',
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * task-edit:save { label:string, description:string, priority:string, tags:array, assignee:array, badge:string (when shown), start:string (when shown), dueDate:string (when shown), storyPoints:number|null (when shown), progress:number|null (when shown), checklist:array|null (when shown), sources:array|null (when shown), completed:boolean (when shown), status:string (when shown), statusType:string (when shown), wipLimit:number|null (when shown), addPlacement:string (when shown) }
 * task-edit:cancel
 * task-edit:close { saved }
 * task-edit:action { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-task-board
 * ui-task-card
 * ui-task-column
 * ui-source-list
 * ui-field
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar/index.js';
import 'uwc/button/index.js';
import 'uwc/chip/index.js';
import 'uwc/combobox/index.js';
import 'uwc/date-input/index.js';
import 'uwc/dialog-actions/index.js';
import 'uwc/field/index.js';
import 'uwc/inplace/index.js';
import 'uwc/input/index.js';
import 'uwc/keyboard/index.js';
import 'uwc/menu/index.js';
import 'uwc/modal/index.js';
import 'uwc/number-stepper/index.js';
import 'uwc/drawer/index.js';
import 'uwc/slider/index.js';
import 'uwc/switch/index.js';
import 'uwc/textarea/index.js';
import 'uwc/toggle-group/index.js';
import 'uwc/toolbar/index.js';
import {
	componentHTML,
	isArray,
	noValue,
	WebComponent,
} from 'uwc';
import {
	appendChecklistItem,
	checklistItemShare,
	checklistShares,
} from 'uwc/core/board/checklist.js';
import { createdIso, createdStamp } from 'uwc/core/board/created.js';
import { fieldDirection } from 'uwc/core/board/direction.js';
import { DONE_STATUS, progressPercent } from 'uwc/core/board/progress.js';
import {
	tagKey, tagsOf, withoutTag, withTag,
} from 'uwc/core/board/tags.js';
import { stableAria } from 'uwc/core/dom/aria.js';
import { FocusAfterRemove } from 'uwc/core/dom/focus.js';
import { isApple } from 'uwc/core/environment/device.js';
import { stopEvent } from 'uwc/core/events/handlers.js';
import { fillText, mergeWords } from 'uwc/core/format/text.js';
import { keepInlineTokenKey, openInlineToken } from 'uwc/core/partials/inlineToken.js';
import { isFunction } from 'uwc/core/utilities.js';
import { sourceDefaultLabel, sourceKind } from 'uwc/source-list/index.js';
import {
	assigneeItems,
	CARD_WORDS,
	priorityPickerItems,
} from 'uwc/task-card/index.js';
// A lane edits its title, its words, its group, its own rules for cards, and its marks.
export const COLUMN_EDIT_FIELDS = [
	'label',
	'description',
	'sources',
	'group',
	'statusType',
	'wipLimit',
	'addPlacement',
	'priority',
	'assignee',
	'tags',
];
// Every card edits its lane, its own percent and its checklist.
export const CARD_EDIT_FIELDS = [
	'label',
	'status',
	'badge',
	'description',
	'sources',
	'progress',
	'checklist',
	'priority',
	'assignee',
	'tags',
	'start',
	'dueDate',
	'storyPoints',
];
// A board that tracks progress also edits a card's done mark.
export const CARD_PROGRESS_EDIT_FIELDS = CARD_EDIT_FIELDS.concat(['completed']);
/*
 * The keys a save carries only when the form shows them, so a host that does
 * not edit one never has it written. ui-task-board copies the same keys from
 * the save onto the card.
 */
export const OPTIONAL_EDIT_FIELDS = [
	'badge',
	'start',
	'dueDate',
	'storyPoints',
	'progress',
	'checklist',
	'sources',
	'completed',
];
/*
 * Keys a save also carries only when the form shows them, which the host maps
 * rather than copies: status names the card's lane, and the rest are the
 * lane's own rules and its group. ui-task-board writes each to its place.
 */
export const MAPPED_EDIT_FIELDS = [
	'status',
	'group',
	'statusType',
	'wipLimit',
	'addPlacement',
];
const SHOWN_EDIT_FIELDS = OPTIONAL_EDIT_FIELDS.concat(MAPPED_EDIT_FIELDS);
// The save shortcut as the keyboard hint paints it: Cmd on Apple, Ctrl elsewhere.
const SAVE_KEYS = Object.freeze(isApple ? ['cmd', 'enter'] : ['ctrl', 'enter']);
/*
 * Every word the form paints, by key. A field that names what a card field
 * names reads the card's word, so one key has one default across the family.
 * The heading and the two action words are the heading, saveLabel and
 * cancelLabel keys.
 */
export const EDIT_WORDS = Object.freeze({
	fieldTitle: CARD_WORDS.fieldTitle,
	fieldDescription: CARD_WORDS.fieldDescription,
	fieldProgress: CARD_WORDS.fieldProgress,
	fieldChecklist: CARD_WORDS.fieldChecklist,
	checklistItem: CARD_WORDS.checklistItem,
	addChecklistItem: CARD_WORDS.addChecklistItem,
	// Its own key: the card's checklistShare is the share's format, {0}%, and one strings map reaches both.
	checklistShareField: 'Share of the checklist, in percent',
	removeChecklistItem: 'Remove item',
	fieldSources: CARD_WORDS.fieldSources,
	addSource: 'Add source',
	removeSource: 'Remove source',
	sourceKind: 'Source kind',
	sourceKindItem: 'Card',
	sourceKindFile: 'File',
	sourceKindLink: 'Link',
	sourceTarget: 'Source target',
	sourcePickCard: 'Pick a card',
	sourceCardHint: 'Card id',
	sourceFileHint: 'Path or URL',
	sourceLinkHint: 'Web address',
	sourceLabel: 'Source label',
	sourceLabelHint: 'Label',
	clearProgress: 'Clear progress',
	fieldTags: CARD_WORDS.fieldTags,
	fieldPriority: CARD_WORDS.fieldPriority,
	fieldAssignees: CARD_WORDS.fieldAssignees,
	fieldPoints: CARD_WORDS.fieldPoints,
	fieldBadge: CARD_WORDS.fieldBadge,
	fieldCreated: CARD_WORDS.fieldCreated,
	fieldStatus: 'Status',
	fieldGroup: 'Group',
	fieldDoneLane: 'Done lane',
	doneLaneSwitch: 'Cards here count as done',
	fieldWipLimit: 'WIP limit',
	wipNone: 'None',
	fieldNewCards: 'New cards',
	newCardsTop: 'Top',
	newCardsBottom: 'Bottom',
	saveShortcut: 'Saves from any field',
	createLabel: 'Create',
	priorityMenu: CARD_WORDS.priorityMenu,
	priorityNone: CARD_WORDS.priorityNone,
	priorityLow: CARD_WORDS.priorityLow,
	priorityMedium: CARD_WORDS.priorityMedium,
	priorityHigh: CARD_WORDS.priorityHigh,
	priorityUrgent: CARD_WORDS.priorityUrgent,
	addTag: CARD_WORDS.addTag,
	// The card's tag add is a plus icon, so the form's words are its own.
	addTagButton: 'Add tag',
	editStart: 'Start',
	editDue: 'Due',
	editCompleted: 'Completed',
	markComplete: 'Mark complete',
	// The Assignees search's placeholder, which also names it.
	addPerson: 'Add a person',
	removeAssignee: 'Remove {0}',
});
// A lookup waits for a pause in the typing, so a quick name is one query.
const PEOPLE_SEARCH_DELAY = 180;
/**
 * The shell a surface names. Anything but 'sidebar' is the modal.
 * @param {string} surface - The surface asked for.
 * @returns {string} 'modal' or 'sidebar'.
 */
function surfaceName(surface) {
	return surface === 'sidebar' ? 'sidebar' : 'modal';
}
/**
 * A points estimate, or null for none.
 * @param {*} value - A stored or stepped estimate.
 * @returns {number|null} A finite number at or above 0, else null.
 */
function storyPointsValue(value) {
	if (noValue(value) || value === '') {
		return null;
	}
	const points = Number(value);
	return Number.isFinite(points) && points >= 0 ? points : null;
}
/**
 * A lane's WIP cap, or null for none. 0 is a cap: the lane takes no card.
 * @param {*} value - A stored or typed cap.
 * @returns {number|null} A whole number at or above 0, else null.
 */
function wipLimitValue(value) {
	if (noValue(value) || String(value).trim() === '') {
		return null;
	}
	const limit = Number(value);
	return Number.isInteger(limit) && limit >= 0 ? limit : null;
}
// The New cards rows, one array per words object.
const PLACEMENT_ROWS = new WeakMap();
/**
 * Where a lane adds a new card: its top or its bottom.
 * @param {object} words - Form words.
 * @returns {Array<object>} Toggle group rows.
 */
function placementRows(words) {
	let rows = PLACEMENT_ROWS.get(words);
	if (!rows) {
		rows = [
			{
				value: 'start',
				label: words.newCardsTop,
				icon: 'arrow-up-to-line',
			},
			{
				value: 'end',
				label: words.newCardsBottom,
				icon: 'arrow-down-to-line',
			},
		];
		PLACEMENT_ROWS.set(words, rows);
	}
	return rows;
}
/* The words a source's target field shows, by kind, when it is empty. */
const TARGET_HINTS = Object.freeze({
	item: 'sourceCardHint',
	file: 'sourceFileHint',
	link: 'sourceLinkHint',
});
/**
 * A draft list: a copy of every entry, so the form never writes the card's
 * own before Save. A value that is not a list has none.
 * @param {*} value - A card's checklist or sources.
 * @returns {Array<object>} Entry copies.
 */
function draftCopies(value) {
	if (!isArray(value)) {
		return [];
	}
	const items = [];
	const count = value.length;
	for (let index = 0; index < count; index += 1) {
		items.push({
			...value[index],
		});
	}
	return items;
}
/**
 * The checklist a save writes. An item with no words is dropped, a share
 * that is not set is cleared, and an empty list is no checklist.
 * @param {Array<object>} items - Draft items.
 * @returns {Array<object>|null} Items, or null.
 */
function checklistSaved(items) {
	const saved = [];
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		const label = String(item?.label ?? '').trim();
		if (label === '') {
			continue;
		}
		saved.push({
			...item,
			label,
			done: item.done === true,
			share: checklistItemShare(item) ?? undefined,
		});
	}
	return saved.length > 0 ? saved : null;
}
/**
 * A draft row's list key: its entry's id, else its place.
 * @param {object} entry - A draft entry.
 * @param {number} index - Its place in the draft.
 * @returns {string} The key.
 */
function draftRowKey(entry, index) {
	const id = entry?.id;
	return id === undefined || id === null || id === '' ? `index:${index}` : String(id);
}
/**
 * The form's checklist rows: each item's words, its done mark, the share it
 * names, and the split it gets now, which the share field shows as its
 * placeholder.
 * @param {Array<object>} items - Draft items.
 * @param {object} words - Form words.
 * @param {object} shared - The aria objects every row shares.
 * @returns {Array<object>} Rows.
 */
function checklistEditRows(items, words, shared) {
	const shares = checklistShares(items);
	const rows = [];
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		const label = String(item?.label ?? '');
		const share = checklistItemShare(item);
		rows.push({
			key: draftRowKey(item, index),
			index,
			label,
			name: label || words.checklistItem,
			done: item?.done === true,
			share: share === null ? '' : String(share),
			split: String(Math.round(shares[index] ?? 0)),
			labelAria: shared.labelAria,
			shareAria: shared.shareAria,
		});
	}
	return rows;
}
/**
 * The sources a save writes. A source with no target is dropped, a label of
 * only spaces is no label, and an empty list is no sources.
 * @param {Array<object>} entries - Draft sources.
 * @returns {Array<object>|null} Sources, or null.
 */
function sourcesSaved(entries) {
	const saved = [];
	const count = entries.length;
	for (let index = 0; index < count; index += 1) {
		const entry = entries[index];
		const target = String(entry?.target ?? '').trim();
		if (target === '') {
			continue;
		}
		const label = String(entry?.label ?? '').trim();
		saved.push({
			...entry,
			kind: sourceKind(entry),
			target,
			label: label === '' ? undefined : label,
		});
	}
	return saved.length > 0 ? saved : null;
}
/**
 * The cards an item source's picker offers: every card, and the one it names
 * when the board no longer has it, so a save never drops a target it did not
 * show.
 * @param {object} cards - The board's cards, { items, labels }.
 * @param {string} target - The source's target.
 * @returns {Array<{value: string, label: string}>} Picker rows.
 */
function cardPickerItems(cards, target) {
	if (target === '' || Object.hasOwn(cards.labels, target)) {
		return cards.items;
	}
	return cards.items.concat([
		{
			value: target,
			label: target,
		},
	]);
}
/**
 * The form's source rows: each draft source's kind, target and label, the
 * label it shows while it has none of its own, and what its target field
 * offers. An item source picks from the board's cards; without them, and for
 * a file or a link, the target is typed.
 * @param {Array<object>} entries - Draft sources.
 * @param {object} words - Form words.
 * @param {object} cards - The board's cards, { items, labels }.
 * @param {object} shared - The kind rows and aria objects every row shares.
 * @returns {Array<object>} Rows.
 */
function sourceEditRows(entries, words, cards, shared) {
	const rows = [];
	const count = entries.length;
	for (let index = 0; index < count; index += 1) {
		const entry = entries[index];
		const kind = sourceKind(entry);
		const target = String(entry?.target ?? '');
		rows.push({
			key: draftRowKey(entry, index),
			index,
			kind,
			target,
			label: String(entry?.label ?? ''),
			derived: sourceDefaultLabel(entry, cards.labels) || words.sourceLabelHint,
			picksCard: kind === 'item' && cards.items.length > 0,
			cardItems: cardPickerItems(cards, target),
			hint: words[TARGET_HINTS[kind]],
			kinds: shared.kinds,
			kindAria: shared.kindAria,
			targetAria: shared.targetAria,
			labelAria: shared.labelAria,
		});
	}
	return rows;
}
/*
 * A field a draft row focuses carries its row's key, so the search after an
 * add or a remove finds it.
 */
function hasDraftRow(component) {
	return component.dataset?.row !== undefined;
}
/**
 * The key a person goes by: the app's id when it gave one, else the name.
 * @param {{id?: string|number, name: string}} person - An assignee entry.
 * @returns {string} The key.
 */
function personKey(person) {
	return person.id === undefined ? `name:${person.name}` : `id:${String(person.id)}`;
}
/**
 * The people whose name or second line holds the query.
 * @param {Array<{name: string, description?: string}>} people - Assignee entries.
 * @param {string} query - The lower-cased query. Empty keeps everyone.
 * @returns {Array<object>} The matches, in the given order.
 */
function peopleMatching(people, query) {
	if (query === '') {
		return people;
	}
	const matches = [];
	const count = people.length;
	for (let index = 0; index < count; index += 1) {
		const person = people[index];
		if (person.name.toLowerCase().includes(query) || (person.description || '').toLowerCase().includes(query)) {
			matches.push(person);
		}
	}
	return matches;
}
/**
 * One painted row per assignee: the face, the mention and the remove's name.
 * kind and value are the inline token's, so the mention opens as every
 * other @mention does. added marks a person this edit brought in.
 * @param {Array<object>} people - The draft's assignees.
 * @param {object} words - The form's words.
 * @param {Set<string>} addedKeys - Keys of the people added since the draft opened.
 * @returns {Array<object>} Rows keyed by person.
 */
function assigneeEditRows(people, words, addedKeys) {
	const rows = [];
	const count = people.length;
	for (let index = 0; index < count; index += 1) {
		const person = people[index];
		const key = personKey(person);
		rows.push({
			key,
			kind: 'mention',
			value: person.name,
			text: `@${person.name}`,
			name: person.name,
			src: person.src || '',
			removeText: fillText(words.removeAssignee, person.name),
			added: addedKeys.has(key),
		});
	}
	return rows;
}
export class UITaskEdit extends WebComponent {
	static url = import.meta.url;
	static styles = {
		inlineToken: '../../core/partials/inline-token.css',
		taskEdit: './index.css',
	};
	static state = {
		heading: 'Edit',
		/*
		 * Where the form opens: 'modal', a wide dialog over the page, or
		 * 'sidebar', a sheet from the inline end. A change applies at the next
		 * openDraft.
		 */
		surface: 'modal',
		// The shell that holds the form now. openDraft moves it to surface.
		formSurface: 'modal',
		// The board's text direction: 'rtl', or '' so a field follows its own letters.
		textDir: '',
		fields: COLUMN_EDIT_FIELDS,
		label: '',
		description: '',
		priority: '',
		tags: [],
		assignee: [],
		// The short mark on the card face.
		badge: '',
		// ISO days, yyyy-mm-dd. Empty is no date.
		start: '',
		dueDate: '',
		// The estimate. null until it is set, so an untouched form saves none.
		storyPoints: null,
		// A whole percent, 0 to 100, or null until it is set. Shown and saved only when fields names it.
		progress: null,
		// The draft's checklist items, copies of the card's. Shown and saved only when fields names it.
		checklist: [],
		// One painted row per draft item. syncChecklistRows writes them; a page does not.
		checklistRows: [],
		// The draft's sources, copies of the card's or the lane's. Shown and saved only when fields names it.
		sources: [],
		// One painted row per draft source. syncSourceRows writes them; a page does not.
		sourceRows: [],
		/*
		 * Cards an item source can name, { value, label }, the value a card's id.
		 * Empty, an item source's target is a typed id.
		 */
		sourceItemOptions: [],
		// The card's done mark. Shown and saved only when fields names it.
		completed: false,
		// The card's lane id. Shown and saved, as status, only when fields names it.
		status: '',
		// The lanes the Status row offers, { value, label, disabled? }. Empty hides the row.
		statusOptions: [],
		// The lane's column group id. '' is none. Shown and saved only when fields names it.
		group: '',
		// The groups the Group row offers, { value, label }, a row for none among them. Empty hides the row.
		groupOptions: [],
		// The lane's stage. 'done' counts its cards done. Shown and saved only when fields names it.
		statusType: '',
		// The lane's own WIP cap: a whole number, or null for none. Shown and saved only when fields names it.
		wipLimit: null,
		// Where the lane adds a new card: 'start' or 'end'. Shown and saved only when fields names it.
		addPlacement: 'start',
		/*
		 * When the card, the lane or the row was made, from the draft. The last
		 * property row shows it as text while it names a time; it is never saved.
		 */
		createdAt: '',
		/*
		 * Tools at the start of the action row, ui-toolbar items { id, icon,
		 * tooltip, hoverTone?, disabled? }. A press emits task-edit:action with
		 * the tool's id. The form stays open, and the host closes it.
		 */
		actions: [],
		/*
		 * People the Assignees search offers, `{ id?, name, src?, description? }`
		 * like assignee. A query matches a name or a description. With no
		 * people and no peopleSearch, the typed name is the person.
		 */
		assigneeOptions: [],
		/*
		 * The app's own people lookup: a function (query, { signal }) that returns,
		 * or resolves to, people shaped like assignee. The search calls it once the
		 * typing pauses, and a newer query aborts the older one. Set, it is the
		 * search instead of assigneeOptions.
		 */
		peopleSearch: null,
		// One painted row per assignee. syncAssigneeRows writes them; a page does not.
		assigneeRows: [],
		// The rows the search shows. The search writes them; a page does not.
		peopleRows: [],
		// peopleSearch has not answered the latest query yet.
		peopleLoading: false,
		saveLabel: 'Save',
		cancelLabel: 'Cancel',
		/* A host's words by EDIT_WORDS key. A key it leaves out keeps its default. */
		strings: {},
		/*
		 * The words the form paints: EDIT_WORDS with the host's strings. Read
		 * only, and the defaults themselves while nothing overrides them.
		 */
		get words() {
			return mergeWords(EDIT_WORDS, this.state.strings);
		},
	};
	// The draft's checklist is a done/total count: it has no items, so the form leaves it alone.
	checklistCounted = false;
	// The lane's stage before it was done, which the Done lane switch gives back when turned off.
	stageBefore = '';
	// The checklist row whose words take focus next: -1 is the last row.
	checklistFocusIndex = -1;
	// The source row whose target takes focus next: -1 is the last row.
	sourceFocusIndex = -1;
	// The aria objects every checklist row shares, the same objects while the words hold.
	checklistShared = {
		labelAria: null,
		shareAria: null,
	};
	// The kind rows and aria objects every source row shares.
	sourceShared = {
		kinds: null,
		kindWords: null,
		kindAria: null,
		targetAria: null,
		labelAria: null,
	};
	// The board's cards for item sources, built again when the options change.
	sourceCards = null;
	sourceCardsOptions = null;
	// The query in the people search, trimmed.
	peopleQuery = '';
	// The people the search's rows stand for, by key, so a pick keeps its id and face.
	peopleFound = new Map();
	// The pause before a lookup runs, and the lookup still in flight.
	peopleTimer = null;
	peopleAbort = null;
	peopleAria = null;
	// The people this edit added. Only they grow in; the draft's own are already there.
	addedKeys = new Set();
	// A tag remove that holds focus hands it to the next remove, else the add.
	focusAfterRemove = new FocusAfterRemove(this);
	// The first render builds the form in the shell surface names.
	onConnect() {
		super.onConnect();
		this.state.formSurface = surfaceName(this.state.surface);
		this.observe('sourceItemOptions', this.syncSourceRows);
		this.observe('assignee', this.handleAssigneesChange);
		this.observe('assigneeOptions', this.syncPeopleRows);
		this.observe('peopleSearch', this.syncPeopleRows);
		this.handleAssigneesChange();
	}
	hasField(fieldName) {
		const fields = this.state.fields;
		if (!isArray(fields) || fields.length === 0) {
			return true;
		}
		const count = fields.length;
		for (let index = 0; index < count; index += 1) {
			if (fields[index] === fieldName) {
				return true;
			}
		}
		return false;
	}
	hideLabel() {
		return !this.hasField('label');
	}
	hideDescription() {
		return !this.hasField('description');
	}
	hidePriority() {
		return !this.hasField('priority');
	}
	hideAssignee() {
		return !this.hasField('assignee');
	}
	hideTags() {
		return !this.hasField('tags');
	}
	hideProgress() {
		return !this.hasField('progress');
	}
	hideChecklist() {
		return !this.hasField('checklist') || this.checklistCounted === true;
	}
	hideSources() {
		return !this.hasField('sources');
	}
	hideCompleted() {
		return !this.hasField('completed');
	}
	hideBadge() {
		return !this.hasField('badge');
	}
	hideStart() {
		return !this.hasField('start');
	}
	hideDueDate() {
		return !this.hasField('dueDate');
	}
	hideStoryPoints() {
		return !this.hasField('storyPoints');
	}
	// A card's lane needs lanes to offer.
	hideStatus() {
		const options = this.state.statusOptions;
		return !this.hasField('status') || !isArray(options) || options.length === 0;
	}
	// A lane's group needs groups to offer.
	hideGroup() {
		const options = this.state.groupOptions;
		return !this.hasField('group') || !isArray(options) || options.length === 0;
	}
	hideStage() {
		return !this.hasField('statusType');
	}
	hideWipLimit() {
		return !this.hasField('wipLimit');
	}
	hidePlacement() {
		return !this.hasField('addPlacement');
	}
	hideActions() {
		const actions = this.state.actions;
		return !isArray(actions) || actions.length === 0;
	}
	/*
	 * The main side holds the task's words and its lists, the aside its property
	 * rows. A side with no field to show steps aside, so the other takes the row.
	 */
	hideMain() {
		return this.hideLabel() && this.hideDescription() && this.hideChecklist() && this.hideAssignee() && this.hideSources();
	}
	hideAside() {
		return this.hideStatus() && this.hideGroup() && this.hideStage() && this.hideWipLimit() && this.hidePlacement() &&
			this.hidePriority() && this.hideTags() && this.hideStart() &&
			this.hideDueDate() && this.hideStoryPoints() && this.hideBadge() && this.hideProgress() &&
			this.hideCompleted() && this.hideCreated();
	}
	// A new draft names no time, so a create form has no Created row.
	hideCreated() {
		return this.createdText() === '';
	}
	createdText() {
		return createdStamp(this.state);
	}
	createdDatetime() {
		return createdIso(this.state);
	}
	/*
	 * None, an ordinary blank item, then each rank, each with its glyph: the
	 * rows the card and the lane pick from too, one array while the words hold.
	 */
	priorityItems() {
		return priorityPickerItems(this.state.words);
	}
	/**
	 * Open the form on a draft. A surface change since the last open moves the
	 * form to the other shell first.
	 * @param {object} [draft] - The row the form copies.
	 * @returns {Promise<void>} Settles once the shell is open.
	 */
	async openDraft(draft) {
		this.seedDraft(draft);
		if (this.state.formSurface !== surfaceName(this.state.surface)) {
			await this.moveForm();
		}
		this.openShell();
	}
	// Every field resets, so a key the draft lacks opens empty.
	seedDraft(draft) {
		const next = draft || {};
		this.saved = false;
		this.state.label = next.label || '';
		this.state.description = next.description || '';
		this.state.priority = next.priority || '';
		this.state.tags = isArray(next.tags) ? next.tags.slice() : [];
		this.addedKeys = new Set();
		this.state.assignee = assigneeItems(next.assignee);
		this.clearPeopleSearch();
		this.state.badge = next.badge || '';
		this.state.start = next.start || '';
		this.state.dueDate = next.dueDate || '';
		this.state.storyPoints = storyPointsValue(next.storyPoints);
		this.state.progress = progressPercent(next.progress);
		this.state.completed = next.completed === true;
		this.state.status = String(next.status ?? '');
		this.state.group = String(next.group ?? '');
		this.state.statusType = String(next.statusType || '');
		this.stageBefore = this.state.statusType === DONE_STATUS ? '' : this.state.statusType;
		this.state.wipLimit = wipLimitValue(next.wipLimit);
		this.state.addPlacement = next.addPlacement === 'end' ? 'end' : 'start';
		this.state.createdAt = next.createdAt ?? '';
		this.checklistCounted = !isArray(next.checklist) && !noValue(next.checklist);
		this.state.checklist = draftCopies(next.checklist);
		this.syncChecklistRows();
		this.state.sources = draftCopies(next.sources);
		this.syncSourceRows();
	}
	/*
	 * The form lives in one shell at a time. Its root is given up before the
	 * switch, so the new shell's spot builds its own instead of taking the
	 * node the old shell's spot is about to clear. The shell opens once the
	 * new form has mounted.
	 */
	async moveForm() {
		await this.closeShell();
		this.releaseHtmlElement(this.refs.form);
		this.state.formSurface = surfaceName(this.state.surface);
		await this.nextFrame();
		await this.awaitChildren('whenMounted');
	}
	openShell() {
		if (this.state.formSurface === 'sidebar') {
			this.refs.sheet?.open();
			return;
		}
		this.refs.modal?.open();
	}
	// A modal close settles once its leave has run.
	closeShell() {
		if (this.state.formSurface === 'sidebar') {
			this.refs.sheet?.close();
			return undefined;
		}
		return this.refs.modal?.close();
	}
	closeEditor() {
		return this.closeShell();
	}
	savePayload() {
		const payload = {
			label: this.state.label,
			description: this.state.description,
			priority: this.state.priority,
			tags: isArray(this.state.tags) ? this.state.tags.slice() : [],
			assignee: assigneeItems(this.state.assignee),
		};
		const count = SHOWN_EDIT_FIELDS.length;
		for (let index = 0; index < count; index += 1) {
			const fieldName = SHOWN_EDIT_FIELDS[index];
			if (this.hasField(fieldName)) {
				payload[fieldName] = this.savedValue(fieldName);
			}
		}
		// A counted checklist was never shown, so the save leaves it as it was.
		if (this.checklistCounted === true) {
			payload.checklist = undefined;
		}
		return payload;
	}
	savedValue(fieldName) {
		switch (fieldName) {
			case 'storyPoints': {
				return storyPointsValue(this.state.storyPoints);
			}
			case 'progress': {
				return progressPercent(this.state.progress);
			}
			case 'checklist': {
				return checklistSaved(this.state.checklist);
			}
			case 'sources': {
				return sourcesSaved(this.state.sources);
			}
			case 'completed': {
				return this.state.completed === true;
			}
			case 'wipLimit': {
				return wipLimitValue(this.state.wipLimit);
			}
			case 'addPlacement': {
				return this.state.addPlacement === 'end' ? 'end' : 'start';
			}
			default: {
				return this.state[fieldName];
			}
		}
	}
	handleBadgeInput(domEvent) {
		this.state.badge = domEvent.detail?.data?.value ?? '';
	}
	handleStartChange(domEvent) {
		this.state.start = domEvent.detail?.data?.value ?? '';
	}
	handleDueDateChange(domEvent) {
		this.state.dueDate = domEvent.detail?.data?.value ?? '';
	}
	handleStoryPointsChange(domEvent) {
		this.state.storyPoints = storyPointsValue(domEvent.detail?.data?.value);
	}
	// The stepper shows none as 0.
	storyPointsShown() {
		return this.state.storyPoints ?? 0;
	}
	handleProgressInput(domEvent) {
		this.state.progress = progressPercent(domEvent.detail?.data?.value) ?? 0;
	}
	// The slider shows none as 0; the percent stays unset until it moves.
	progressShown() {
		return this.state.progress ?? 0;
	}
	progressUnset() {
		return this.state.progress === null;
	}
	// The clear leaves with the percent, so focus goes to the slider.
	handleProgressClear() {
		this.state.progress = null;
		this.refs.progress?.focus?.();
	}
	syncChecklistRows() {
		const words = this.state.words;
		const shared = this.checklistShared;
		shared.labelAria = stableAria(shared.labelAria, words.checklistItem);
		shared.shareAria = stableAria(shared.shareAria, words.checklistShareField);
		this.state.checklistRows = checklistEditRows(this.state.checklist, words, shared);
	}
	syncSourceRows() {
		const words = this.state.words;
		const shared = this.sourceShared;
		if (shared.kindWords !== words) {
			shared.kindWords = words;
			shared.kinds = [
				{
					label: words.sourceKindItem,
					value: 'item',
					icon: 'square-kanban',
				},
				{
					label: words.sourceKindFile,
					value: 'file',
					icon: 'file',
				},
				{
					label: words.sourceKindLink,
					value: 'link',
					icon: 'link',
				},
			];
		}
		shared.kindAria = stableAria(shared.kindAria, words.sourceKind);
		shared.targetAria = stableAria(shared.targetAria, words.sourceTarget);
		shared.labelAria = stableAria(shared.labelAria, words.sourceLabel);
		this.state.sourceRows = sourceEditRows(this.state.sources, words, this.boardCards(), shared);
	}
	/**
	 * The board's cards as picker rows and as labels by id, built again only
	 * when the options change.
	 * @returns {{items: Array<{value: string, label: string}>, labels: object}} The cards.
	 */
	boardCards() {
		const options = this.state.sourceItemOptions;
		if (this.sourceCards !== null && this.sourceCardsOptions === options) {
			return this.sourceCards;
		}
		const items = [];
		const labels = {};
		const list = isArray(options) ? options : [];
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			const value = String(list[index]?.value ?? '');
			if (value === '' || Object.hasOwn(labels, value)) {
				continue;
			}
			const label = String(list[index]?.label ?? '') || value;
			items.push({
				value,
				label,
			});
			labels[value] = label;
		}
		this.sourceCardsOptions = options;
		this.sourceCards = {
			items,
			labels,
		};
		return this.sourceCards;
	}
	// One draft list takes a new array, and its painted rows follow.
	setDraftList(key, next) {
		this.state[key] = next;
		if (key === 'sources') {
			this.syncSourceRows();
			return;
		}
		this.syncChecklistRows();
	}
	// One draft entry takes a patch.
	writeDraftEntry(key, index, patch) {
		const current = this.state[key];
		if (!isArray(current) || !current[index]) {
			return;
		}
		const next = current.slice();
		next[index] = {
			...current[index],
			...patch,
		};
		this.setDraftList(key, next);
	}
	// One draft entry leaves. False when the index is not an entry.
	removeDraftEntry(key, index) {
		const current = this.state[key];
		if (!isArray(current) || !current[index]) {
			return false;
		}
		const next = current.slice();
		next.splice(index, 1);
		this.setDraftList(key, next);
		return true;
	}
	handleChecklistDone(domEvent, row) {
		domEvent.stopPropagation();
		this.writeDraftEntry('checklist', row?.index, {
			done: domEvent.detail?.data?.pressed === true,
		});
	}
	handleChecklistLabel(domEvent, row) {
		this.writeDraftEntry('checklist', row?.index, {
			label: String(domEvent.detail?.data?.value ?? ''),
		});
	}
	// An empty field clears the share, so the item takes its part of the split.
	handleChecklistShare(domEvent, row) {
		const share = checklistItemShare({
			share: Number(domEvent.detail?.data?.value),
		});
		this.writeDraftEntry('checklist', row?.index, {
			share: share === null ? undefined : Math.min(share, 100),
		});
	}
	handleChecklistRemove(domEvent, row) {
		if (this.removeDraftEntry('checklist', row?.index) !== true) {
			return;
		}
		this.checklistFocusIndex = Math.min(row.index, this.state.checklist.length - 1);
		this.setTimeout(this.focusChecklistItem, 0);
	}
	handleChecklistAdd() {
		this.setDraftList('checklist', appendChecklistItem(this.state.checklist, ''));
		this.checklistFocusIndex = -1;
		this.setTimeout(this.focusChecklistItem, 0);
	}
	/*
	 * After an add, the new row's first field takes focus, so the entry can be
	 * filled at once. After a remove, the row that took its place does, or the
	 * one before it, or the add when no row is left. The field is found by its
	 * row's key and its class, and a hidden one is passed over: the search
	 * returns fields in the order they were created, and a row a new draft keeps
	 * was created before the rows that draft adds.
	 */
	focusDraftField(rows, focusIndex, className, fallback) {
		const row = focusIndex < 0 ? rows.at(-1) : rows[focusIndex];
		const fields = row ? this.findComponents(hasDraftRow) : [];
		const count = fields.length;
		for (let index = 0; index < count; index += 1) {
			const field = fields[index];
			if (field.dataset.row === row.key && field.classList.contains(className) && field.hidden !== true) {
				field.focus?.();
				return;
			}
		}
		fallback?.focus?.();
	}
	focusChecklistItem(component) {
		const form = component || this;
		form.focusDraftField(form.state.checklistRows, form.checklistFocusIndex, 'task-edit-check-label', form.refs.checkadd);
	}
	focusSourceRow(component) {
		const form = component || this;
		form.focusDraftField(form.state.sourceRows, form.sourceFocusIndex, 'task-edit-source-target', form.refs.sourceadd);
	}
	/*
	 * A new kind keeps the target between a file and a link, which may both be
	 * URLs. A card id is not a path, so a change to or from a card clears it.
	 */
	handleSourceKind(domEvent, row) {
		domEvent.stopPropagation();
		const kind = String(domEvent.detail?.data?.value ?? '');
		if (kind === '' || kind === row?.kind) {
			return;
		}
		const keepsTarget = kind !== 'item' && row.kind !== 'item';
		this.writeDraftEntry('sources', row.index, keepsTarget ? {
			kind,
		} : {
			kind,
			target: '',
		});
	}
	// The card picker's change and the typed target's input alike.
	handleSourceTarget(domEvent, row) {
		domEvent.stopPropagation();
		this.writeDraftEntry('sources', row?.index, {
			target: String(domEvent.detail?.data?.value ?? ''),
		});
	}
	handleSourceLabel(domEvent, row) {
		this.writeDraftEntry('sources', row?.index, {
			label: String(domEvent.detail?.data?.value ?? ''),
		});
	}
	handleSourceRemove(domEvent, row) {
		if (this.removeDraftEntry('sources', row?.index) !== true) {
			return;
		}
		this.sourceFocusIndex = Math.min(row.index, this.state.sources.length - 1);
		this.setTimeout(this.focusSourceRow, 0);
	}
	// A new source names a card while the board offers its cards, else a link.
	handleSourceAdd() {
		const current = this.state.sources;
		const next = isArray(current) ? current.slice() : [];
		next.push({
			kind: this.boardCards().items.length > 0 ? 'item' : 'link',
			target: '',
		});
		this.setDraftList('sources', next);
		this.sourceFocusIndex = -1;
		this.setTimeout(this.focusSourceRow, 0);
	}
	/*
	 * One draft item: its done mark, its words, its share and its remove. The
	 * share field's placeholder is the split the item gets now.
	 */
	checklistRow(row) {
		const words = this.state.words;
		return this.partial`<li class="task-edit-check-row" data-direction="row" data-align="center" data-gap="xs">
			<ui-check-button
				.state.pressed=${row.done}
				.state.variant=${'box'}
				.state.size=${'sm'}
				.state.tooltip=${row.name}
				@check-button:toggle=${this.handleChecklistDone}></ui-check-button>
			<ui-input class="task-edit-check-label" data-row=${row.key}
				.state.value=${row.label}
				.state.size=${'sm'}
				.state.placeholder=${words.checklistItem}
				.state.aria=${row.labelAria}
				@input:input=${this.handleChecklistLabel}></ui-input>
			<ui-input class="task-edit-check-share"
				.state.type=${'number'}
				.state.min=${'0'}
				.state.max=${'100'}
				.state.step=${'1'}
				.state.value=${row.share}
				.state.placeholder=${row.split}
				.state.size=${'sm'}
				.state.aria=${row.shareAria}
				@input:input=${this.handleChecklistShare}>
				<span class="task-edit-check-unit" slot="trailing" aria-hidden="true">%</span>
			</ui-input>
			<ui-icon-button
				.state.icon=${'x'}
				.state.size=${'xs'}
				.state.hoverTone=${'danger'}
				.state.tooltip=${words.removeChecklistItem}
				@icon-button:click=${this.handleChecklistRemove}></ui-icon-button>
		</li>`;
	}
	/*
	 * One draft source: its kind, its target (the card picker while the board
	 * offers cards and the source names one, else a typed path, address or id),
	 * its label, whose placeholder is the label it shows without one, and its
	 * remove. Both target fields stay built, so a kind change keeps focus on the
	 * kind menu.
	 */
	sourceRow(row) {
		const words = this.state.words;
		return this.partial`<li class="task-edit-source-row" data-direction="row" data-wrap data-align="center" data-gap="xs">
			<ui-menu class="task-edit-source-kind"
				.state.selection=${'single'}
				.state.feature=${'task-edit-source-kind'}
				.state.value=${row.kind}
				.state.items=${row.kinds}
				.state.size=${'sm'}
				.state.aria=${row.kindAria}
				@task-edit-source-kind:change=${this.handleSourceKind}></ui-menu>
			<ui-menu class="task-edit-source-target" data-row=${row.key} ?hidden=${!row.picksCard}
				.state.selection=${'single'}
				.state.feature=${'task-edit-source-card'}
				.state.filter=${true}
				.state.text=${words.sourcePickCard}
				.state.value=${row.target}
				.state.items=${row.cardItems}
				.state.size=${'sm'}
				.state.aria=${row.targetAria}
				@task-edit-source-card:change=${this.handleSourceTarget}></ui-menu>
			<ui-input class="task-edit-source-target" data-row=${row.key} ?hidden=${row.picksCard}
				.state.value=${row.target}
				.state.size=${'sm'}
				.state.placeholder=${row.hint}
				.state.aria=${row.targetAria}
				@input:input=${this.handleSourceTarget}></ui-input>
			<ui-input class="task-edit-source-label"
				.state.value=${row.label}
				.state.size=${'sm'}
				.state.placeholder=${row.derived}
				.state.placeholderCase=${'none'}
				.state.aria=${row.labelAria}
				@input:input=${this.handleSourceLabel}></ui-input>
			<ui-icon-button
				.state.icon=${'x'}
				.state.size=${'xs'}
				.state.hoverTone=${'danger'}
				.state.tooltip=${words.removeSource}
				@icon-button:click=${this.handleSourceRemove}></ui-icon-button>
		</li>`;
	}
	handleCompletedChange(domEvent) {
		domEvent.stopPropagation();
		this.state.completed = domEvent.detail?.data?.checked === true;
	}
	handleStatusChange(domEvent) {
		domEvent.stopPropagation();
		this.state.status = String(domEvent.detail?.data?.value ?? '');
	}
	handleGroupChange(domEvent) {
		domEvent.stopPropagation();
		this.state.group = String(domEvent.detail?.data?.value ?? '');
	}
	isDoneLane() {
		return this.state.statusType === DONE_STATUS;
	}
	// On, the lane counts its cards done. Off gives back the stage it had before.
	handleDoneLaneChange(domEvent) {
		domEvent.stopPropagation();
		this.state.statusType = domEvent.detail?.data?.checked === true ? DONE_STATUS : this.stageBefore;
	}
	// The field shows none as empty, under its None placeholder.
	wipLimitShown() {
		return this.state.wipLimit === null ? '' : String(this.state.wipLimit);
	}
	handleWipLimitInput(domEvent) {
		this.state.wipLimit = wipLimitValue(domEvent.detail?.data?.value);
	}
	placementItems() {
		return placementRows(this.state.words);
	}
	handlePlacementChange(domEvent) {
		domEvent.stopPropagation();
		this.state.addPlacement = domEvent.detail?.data?.value === 'end' ? 'end' : 'start';
	}
	saveKeys() {
		return SAVE_KEYS;
	}
	// A tool's press goes to the host, which runs it and closes the form when it must.
	handleActionClick(domEvent) {
		domEvent.stopPropagation();
		const value = domEvent.detail?.data?.id;
		if (value) {
			this.emit('task-edit:action', {
				value,
			});
		}
	}
	/*
	 * Cmd+Enter on Apple, Ctrl+Enter elsewhere, saves from any field. A key that
	 * is composing text is left to the field.
	 */
	handleFormKeydown(domEvent) {
		if (domEvent.key !== 'Enter' || domEvent.isComposing === true) {
			return;
		}
		if ((isApple ? domEvent.metaKey : domEvent.ctrlKey) !== true) {
			return;
		}
		domEvent.preventDefault();
		this.save();
	}
	/*
	 * A tag still being typed lands before the save reads the draft, and so does
	 * a typed name while the typed name is the person.
	 */
	commitOpenAdds() {
		this.refs.tagadd?.close(true);
		const typed = String(this.refs.people?.state.entry ?? '').trim();
		if (typed !== '' && !this.hasPeopleSource()) {
			this.addAssignee({
				name: typed,
			});
			this.clearPeopleSearch();
		}
	}
	handleLabelInput(domEvent) {
		this.state.label = domEvent.detail?.data?.value ?? '';
	}
	handleDescriptionInput(domEvent) {
		this.state.description = domEvent.detail?.data?.value ?? '';
	}
	handlePriorityChange(domEvent) {
		this.state.priority = domEvent.detail?.data?.value ?? '';
	}
	currentAssignees() {
		return assigneeItems(this.state.assignee);
	}
	// The people the search reads while no lookup is set.
	directoryPeople() {
		return assigneeItems(this.state.assigneeOptions);
	}
	/*
	 * A directory or a lookup means a pick names a known person. With neither,
	 * the typed name is the person.
	 */
	hasPeopleSource() {
		return isFunction(this.state.peopleSearch) || this.directoryPeople().length > 0;
	}
	handleAssigneesChange() {
		this.syncAssigneeRows();
		this.syncPeopleRows();
	}
	syncAssigneeRows() {
		this.state.assigneeRows = assigneeEditRows(this.currentAssignees(), this.state.words, this.addedKeys);
	}
	/**
	 * The search's rows: each person found once, and no one the draft already
	 * holds. A row's value is the person's key, and a pick reads the person back
	 * by it, so the id, the face and the second line come along.
	 * @param {Array<object>} people - Assignee entries, in the order found.
	 * @returns {Array<{value: string, label: string, description: string, avatar: string|boolean}>} Combobox rows.
	 */
	pickRowsFor(people) {
		const taken = new Set();
		const current = this.currentAssignees();
		const takenCount = current.length;
		for (let index = 0; index < takenCount; index += 1) {
			taken.add(personKey(current[index]));
		}
		const found = new Map();
		const rows = [];
		const count = people.length;
		for (let index = 0; index < count; index += 1) {
			const person = people[index];
			const key = personKey(person);
			if (taken.has(key) || found.has(key)) {
				continue;
			}
			found.set(key, person);
			rows.push({
				value: key,
				label: person.name,
				description: person.description || '',
				avatar: person.src || true,
			});
		}
		this.peopleFound = found;
		return rows;
	}
	/*
	 * The directory answers the query at once. A lookup's rows stay until it
	 * answers again, less anyone the draft now holds.
	 */
	syncPeopleRows() {
		if (isFunction(this.state.peopleSearch)) {
			this.state.peopleRows = this.pickRowsFor(Array.from(this.peopleFound.values()));
			return;
		}
		this.state.peopleRows = this.pickRowsFor(peopleMatching(this.directoryPeople(), this.peopleQuery.toLowerCase()));
	}
	handlePeopleInput(domEvent) {
		domEvent.stopPropagation();
		this.peopleQuery = String(domEvent.detail?.data?.value ?? '').trim();
		if (!isFunction(this.state.peopleSearch)) {
			this.syncPeopleRows();
			return;
		}
		(this.peopleTimer ??= this.createTimeout(this.lookUpPeople, PEOPLE_SEARCH_DELAY)).run();
	}
	/*
	 * Ask the app about the query in the field. A newer query aborts this one,
	 * and an answer that arrives after it is dropped.
	 */
	async lookUpPeople(component) {
		const form = component || this;
		form.peopleAbort?.abort();
		if (form.peopleQuery === '') {
			form.peopleAbort = null;
			form.peopleFound = new Map();
			form.state.peopleLoading = false;
			form.state.peopleRows = [];
			return;
		}
		const abort = new AbortController();
		form.peopleAbort = abort;
		form.state.peopleLoading = true;
		const found = await form.askPeopleSearch(form.peopleQuery, abort.signal);
		if (form.peopleAbort !== abort) {
			return;
		}
		form.peopleAbort = null;
		form.state.peopleLoading = false;
		form.state.peopleRows = form.pickRowsFor(assigneeItems(found));
	}
	/**
	 * The app's answer to one query. A throw or a rejection is the app's own
	 * failure: it is logged and finds no one, and the form keeps working.
	 * @param {string} query - The trimmed query.
	 * @param {AbortSignal} signal - Aborted when a newer query starts.
	 * @returns {Promise<Array>} The people found, or an empty list.
	 */
	async askPeopleSearch(query, signal) {
		const search = this.state.peopleSearch;
		try {
			const found = await search(query, {
				signal,
			});
			return isArray(found) ? found : [];
		} catch (error) {
			if (!signal.aborted) {
				this.warnInfo('peopleSearch failed', query, error);
			}
			return [];
		}
	}
	/*
	 * A row names a person the search found. With no directory and no lookup,
	 * the typed words are the name. The field empties for the next person.
	 */
	handlePeoplePick(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		if (data?.item) {
			const person = this.peopleFound.get(String(data.item.value));
			if (person) {
				this.addAssignee(person);
			}
		} else if (!this.hasPeopleSource()) {
			const typed = String(data?.value ?? '').trim();
			if (typed !== '') {
				this.addAssignee({
					name: typed,
				});
			}
		}
		this.clearPeopleSearch();
	}
	addAssignee(person) {
		const current = this.currentAssignees();
		const key = personKey(person);
		const count = current.length;
		for (let index = 0; index < count; index += 1) {
			if (personKey(current[index]) === key) {
				return;
			}
		}
		this.addedKeys.add(key);
		this.state.assignee = current.concat(assigneeItems([person]));
	}
	// An empty field, no lookup in flight, and the directory's rows ready for the next person.
	clearPeopleSearch() {
		this.peopleTimer?.clear();
		this.peopleAbort?.abort();
		this.peopleAbort = null;
		this.peopleQuery = '';
		this.peopleFound = new Map();
		this.state.peopleLoading = false;
		const search = this.refs.people;
		if (search) {
			search.state.value = '';
			search.state.entry = '';
		}
		this.syncPeopleRows();
	}
	/*
	 * One assignee: the face, the name as an @mention, and its remove. The
	 * mention is the inline token's button and opens as every mention does.
	 */
	assigneeRow(row) {
		return this.partial`<span class="task-edit-person" data-direction="row" data-align="center" data-gap="xs" ?data-added=${row.added}>
			<ui-avatar .state.name=${row.name} .state.src=${row.src} .state.size=${'xs'}></ui-avatar>
			<button class="inline-token task-edit-person-name truncate" type="button" data-kind=${row.kind}
				@click=${openInlineToken}
				@pointerdown=${stopEvent}
				@dblclick=${stopEvent}
				@keydown=${keepInlineTokenKey}>${row.text}</button>
			<ui-icon-button
				.state.icon=${'x'}
				.state.size=${'xs'}
				.state.hoverTone=${'danger'}
				.state.tooltip=${row.removeText}
				@icon-button:click=${this.handleAssigneeRemove}></ui-icon-button>
		</span>`;
	}
	// Focus goes to the search, so the next person is a keystroke away.
	handleAssigneeRemove(domEvent, row) {
		const current = this.currentAssignees();
		const next = [];
		const count = current.length;
		for (let index = 0; index < count; index += 1) {
			if (personKey(current[index]) !== row?.key) {
				next.push(current[index]);
			}
		}
		if (next.length === current.length) {
			return;
		}
		this.state.assignee = next;
		this.setTimeout(this.focusPeopleSearch, 0);
	}
	focusPeopleSearch(component) {
		const form = component || this;
		form.refs.people?.focus();
	}
	// The search is named by its field's words, the same object while they hold.
	peopleSearchAria() {
		this.peopleAria = stableAria(this.peopleAria, this.state.words.fieldAssignees);
		return this.peopleAria;
	}
	tagRow(tag) {
		return componentHTML`<ui-chip class="task-edit-tag" .state.text=${tag} .state.value=${tag} .state.size=${'sm'} .state.removable=${true}></ui-chip>`;
	}
	resetTagAdd() {
		const add = this.refs.tagadd;
		if (add) {
			add.state.value = '';
		}
	}
	handleTagRemove(domEvent) {
		const removed = domEvent.detail?.data?.value;
		const next = withoutTag(tagsOf(this.state.tags), removed);
		if (!next) {
			return;
		}
		this.focusAfterRemove.arm(domEvent.target, removed);
		this.state.tags = next;
		this.focusAfterRemove.decide(false);
	}
	// The tag chips in the order they show, for the remove follow.
	focusHeirs() {
		return this.list('tags')?.rows() ?? [];
	}
	// With no tag left, the add takes focus.
	focusFallbacks() {
		return [this.refs.tagadd_button];
	}
	handleTagAddClick() {
		this.resetTagAdd();
		this.refs.tagadd?.open();
	}
	handleTagAddSave(domEvent) {
		const raw = String(domEvent.detail?.data?.value ?? '').trim();
		this.resetTagAdd();
		const next = withTag(tagsOf(this.state.tags), raw);
		if (!next) {
			return;
		}
		this.state.tags = next;
	}
	/**
	 * Save the draft as the Save button does: task-edit:save carries it, and the
	 * form closes.
	 * @returns {Promise<void>|undefined} Settles once the shell has closed.
	 */
	save() {
		this.commitOpenAdds();
		this.saved = true;
		this.emit('task-edit:save', this.savePayload());
		return this.closeEditor();
	}
	handleSave() {
		this.save();
	}
	handleCancel() {
		this.closeEditor();
	}
	/*
	 * Every close path of either shell lands here, after the shell has given
	 * focus back to whatever opened it. task-edit:close follows every close,
	 * saved or not, so a host can move focus on from there.
	 */
	handleSurfaceClose() {
		const saved = this.saved === true;
		this.saved = false;
		if (saved !== true) {
			this.emit('task-edit:cancel', {});
		}
		this.emit('task-edit:close', {
			saved,
		});
	}
	modalForm() {
		return this.state.formSurface === 'sidebar' ? '' : this.formElement();
	}
	sheetForm() {
		return this.state.formSurface === 'sidebar' ? this.formElement() : '';
	}
	/*
	 * One call site, so one cached root. moveForm gives it up, and the other
	 * shell's spot builds the next one here. Wide, the task's words and lists
	 * read on the main side and its property rows on the aside, with a hairline
	 * between; narrow, the two stack. The extra slot ends the main side with the
	 * host's own content. The action row holds the host's tools at its start
	 * and the save at its end.
	 */
	formElement() {
		return this.htmlElement`
			<div class="task-edit" #form data-direction="column" data-surface=${this.state.formSurface}
				@keydown=${this.handleFormKeydown}>
				<div class="task-edit-fields" data-grid data-row-gap="base" data-column-gap="xl" data-align-content="start">
					<div class="task-edit-main" data-direction="column" data-gap="base" ?hidden=${this.hideMain}>
						<ui-field .state.label=${this.state.words.fieldTitle} ?hidden=${this.hideLabel}>
							<ui-input class="task-edit-title"
								.state.value=${this.state.label}
								.state.size=${'md'}
								@input:input=${this.handleLabelInput}></ui-input>
						</ui-field>
						<ui-field .state.label=${this.state.words.fieldDescription} ?hidden=${this.hideDescription}>
							<ui-textarea
								.state.value=${this.state.description}
								.state.size=${'sm'}
								.state.rows=${6}
								.state.autoResize=${true}
								@textarea:input=${this.handleDescriptionInput}></ui-textarea>
						</ui-field>
						<ui-field .state.label=${this.state.words.fieldChecklist} ?hidden=${this.hideChecklist}>
							<div class="task-edit-checklist" data-direction="column" data-gap="xs">
								<ul class="task-edit-checklist-items" data-direction="column" data-gap="xs">
									${this.list('checklistRows', this.checklistRow)}
								</ul>
								<ui-button class="task-edit-add" #checkadd
									.state.text=${this.state.words.addChecklistItem}
									.state.leadicon=${'plus'}
									.state.variant=${'ghost'}
									.state.tone=${'muted'}
									.state.size=${'xs'}
									@button:click=${this.handleChecklistAdd}></ui-button>
							</div>
						</ui-field>
						<ui-field .state.label=${this.state.words.fieldAssignees} ?hidden=${this.hideAssignee}>
							<div class="task-edit-people" data-direction="row" data-wrap data-align="center" data-gap="sm">
								${this.list('assigneeRows', this.assigneeRow)}
								<ui-combobox class="task-edit-people-search" #people
									.state.items=${this.state.peopleRows}
									.state.placeholder=${this.state.words.addPerson}
									.state.aria=${this.peopleSearchAria}
									.state.filterMatchMode=${'none'}
									.state.checkMode=${'none'}
									.state.forceSelection=${this.hasPeopleSource}
									.state.showClear=${false}
									.state.loading=${this.state.peopleLoading}
									.state.size=${'sm'}
									@combobox:input=${this.handlePeopleInput}
									@combobox:change=${this.handlePeoplePick}></ui-combobox>
							</div>
						</ui-field>
						<ui-field .state.label=${this.state.words.fieldSources} ?hidden=${this.hideSources}>
							<div class="task-edit-sources" data-direction="column" data-gap="xs">
								<ul class="task-edit-source-items" data-direction="column" data-gap="sm">
									${this.list('sourceRows', this.sourceRow)}
								</ul>
								<ui-button class="task-edit-add" #sourceadd
									.state.text=${this.state.words.addSource}
									.state.leadicon=${'plus'}
									.state.variant=${'ghost'}
									.state.tone=${'muted'}
									.state.size=${'xs'}
									@button:click=${this.handleSourceAdd}></ui-button>
							</div>
						</ui-field>
						<slot name="extra"></slot>
					</div>
					<div class="task-edit-aside" data-direction="column" data-gap="sm" ?hidden=${this.hideAside}>
						<ui-field .state.inline=${true} .state.label=${this.state.words.fieldStatus} ?hidden=${this.hideStatus}>
							<ui-menu class="task-edit-status"
								.state.selection=${'single'}
								.state.feature=${'task-status'}
								.state.text=${this.state.words.fieldStatus}
								.state.value=${this.state.status}
								.state.items=${this.state.statusOptions}
								.state.size=${'sm'}
								@task-status:change=${this.handleStatusChange}></ui-menu>
						</ui-field>
						<ui-field .state.inline=${true} .state.label=${this.state.words.fieldGroup} ?hidden=${this.hideGroup}>
							<ui-menu class="task-edit-group"
								.state.selection=${'single'}
								.state.feature=${'task-group'}
								.state.text=${this.state.words.fieldGroup}
								.state.value=${this.state.group}
								.state.items=${this.state.groupOptions}
								.state.size=${'sm'}
								@task-group:change=${this.handleGroupChange}></ui-menu>
						</ui-field>
						<ui-field .state.inline=${true} .state.label=${this.state.words.fieldDoneLane} ?hidden=${this.hideStage}>
							<ui-switch
								.state.checked=${this.isDoneLane}
								.state.label=${this.state.words.doneLaneSwitch}
								@switch:change=${this.handleDoneLaneChange}></ui-switch>
						</ui-field>
						<ui-field .state.inline=${true} .state.label=${this.state.words.fieldWipLimit} ?hidden=${this.hideWipLimit}>
							<ui-input class="task-edit-wip"
								.state.type=${'number'}
								.state.min=${'0'}
								.state.step=${'1'}
								.state.value=${this.wipLimitShown}
								.state.placeholder=${this.state.words.wipNone}
								.state.placeholderCase=${'none'}
								.state.size=${'sm'}
								@input:input=${this.handleWipLimitInput}></ui-input>
						</ui-field>
						<ui-field .state.inline=${true} .state.label=${this.state.words.fieldNewCards} ?hidden=${this.hidePlacement}>
							<ui-toggle-group class="task-edit-placement"
								.state.items=${this.placementItems}
								.state.value=${this.state.addPlacement}
								.state.size=${'sm'}
								@toggle-group:change=${this.handlePlacementChange}></ui-toggle-group>
						</ui-field>
						<ui-field .state.inline=${true} .state.label=${this.state.words.fieldPriority} ?hidden=${this.hidePriority}>
							<ui-menu
								.state.selection=${'single'}
								.state.feature=${'task-priority'}
								.state.text=${this.state.words.priorityMenu}
								.state.value=${this.state.priority}
								.state.items=${this.priorityItems}
								.state.size=${'sm'}
								@task-priority:change=${this.handlePriorityChange}></ui-menu>
						</ui-field>
						<ui-field class="task-edit-chip-row" .state.inline=${true} .state.label=${this.state.words.fieldTags} ?hidden=${this.hideTags}>
							<div class="task-edit-tags" data-direction="row" data-wrap data-align="center" data-gap="xs"
								@chip:remove=${this.handleTagRemove}>
								${this.list('tags', this.tagRow, tagKey)}
								<ui-inplace class="task-edit-tag-add" #tagadd
									.state.display=${'plain'}
									.state.actions=${true}
									.state.saveOnBlur=${true}
									@inplace:save=${this.handleTagAddSave}
									@click=${this.handleTagAddClick}>
									<ui-button slot="display" #tagadd_button
										.state.leadicon=${'plus'}
										.state.variant=${'ghost'}
										.state.tone=${'muted'}
										.state.size=${'xs'}
										.state.text=${this.state.words.addTagButton}></ui-button>
									<input
										dir=${this.fieldDir}
										aria-label=${this.state.words.addTag}
										placeholder=${this.state.words.addTag}>
								</ui-inplace>
							</div>
						</ui-field>
						<ui-field .state.inline=${true} .state.label=${this.state.words.editStart} ?hidden=${this.hideStart}>
							<ui-date-input
								.state.value=${this.state.start}
								.state.size=${'sm'}
								@date-input:change=${this.handleStartChange}></ui-date-input>
						</ui-field>
						<ui-field .state.inline=${true} .state.label=${this.state.words.editDue} ?hidden=${this.hideDueDate}>
							<ui-date-input
								.state.value=${this.state.dueDate}
								.state.size=${'sm'}
								@date-input:change=${this.handleDueDateChange}></ui-date-input>
						</ui-field>
						<ui-field .state.inline=${true} .state.label=${this.state.words.fieldPoints} ?hidden=${this.hideStoryPoints}>
							<ui-number-stepper
								.state.value=${this.storyPointsShown}
								.state.min=${0}
								.state.size=${'sm'}
								@number-stepper:change=${this.handleStoryPointsChange}></ui-number-stepper>
						</ui-field>
						<ui-field .state.inline=${true} .state.label=${this.state.words.fieldBadge} ?hidden=${this.hideBadge}>
							<ui-input class="task-edit-badge"
								.state.value=${this.state.badge}
								.state.size=${'sm'}
								@input:input=${this.handleBadgeInput}></ui-input>
						</ui-field>
						<ui-field .state.inline=${true} .state.label=${this.state.words.fieldProgress} ?hidden=${this.hideProgress}>
							<div class="task-edit-progress" data-direction="row" data-align="center" data-gap="sm">
								<ui-slider #progress
									.state.value=${this.progressShown}
									.state.min=${0}
									.state.max=${100}
									.state.step=${1}
									.state.valueSuffix=${'%'}
									.state.label=${this.state.words.fieldProgress}
									@slider:input=${this.handleProgressInput}></ui-slider>
								<ui-icon-button class="task-edit-progress-clear"
									?hidden=${this.progressUnset}
									.state.icon=${'x'}
									.state.size=${'xs'}
									.state.tooltip=${this.state.words.clearProgress}
									@icon-button:click=${this.handleProgressClear}></ui-icon-button>
							</div>
						</ui-field>
						<ui-field .state.inline=${true} .state.label=${this.state.words.editCompleted} ?hidden=${this.hideCompleted}>
							<ui-switch
								.state.checked=${this.state.completed}
								.state.label=${this.state.words.markComplete}
								@switch:change=${this.handleCompletedChange}></ui-switch>
						</ui-field>
						<ui-field .state.inline=${true} .state.label=${this.state.words.fieldCreated} ?hidden=${this.hideCreated}>
							<time class="task-edit-created" datetime=${this.createdDatetime}>${this.createdText}</time>
						</ui-field>
					</div>
				</div>
				<div class="task-edit-foot" data-direction="row" data-wrap data-align="center" data-gap="base">
					<ui-toolbar class="task-edit-tools"
						?hidden=${this.hideActions}
						.state.items=${this.state.actions}
						@icon-button:click=${this.handleActionClick}></ui-toolbar>
					<div class="task-edit-commit" data-direction="row" data-align="center" data-gap="base">
						<ui-keyboard class="task-edit-shortcut"
							.state.values=${this.saveKeys}
							.state.size=${'sm'}
							.state.tooltip=${this.state.words.saveShortcut}></ui-keyboard>
						<ui-dialog-actions
							class="task-edit-actions"
							.state.actionLabel=${this.state.saveLabel}
							.state.cancelLabel=${this.state.cancelLabel}
							@dialog-actions:cancel=${this.handleCancel}
							@dialog-actions:action=${this.handleSave}></ui-dialog-actions>
					</div>
				</div>
			</div>`;
	}
	// A native field names its own direction: rtl with the board's words, else auto.
	fieldDir() {
		return fieldDirection(this.state.textDir);
	}
	/*
	 * Both shells stay rendered; only the one formSurface names holds the form.
	 * The sheet locks the page scroll as the modal does.
	 */
	render() {
		this.html`
			<ui-modal #modal
				.state.heading=${this.state.heading}
				.state.showClose=${true}
				@modal:close=${this.handleSurfaceClose}>${this.modalForm}</ui-modal>
			<ui-drawer #sheet
				.state.side=${'end'}
				.state.heading=${this.state.heading}
				.state.blockScroll=${true}
				@drawer:close=${this.handleSurfaceClose}>${this.sheetForm}</ui-drawer>
		`;
	}
}
customElements.define('ui-task-edit', UITaskEdit);
