/**
 * <i0-component name="task-card" tag="ui-task-card" version="2.8.2">
 *
 * NAME: task-card
 * TAG: ui-task-card
 * VERSION: 2.8.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A card on a task board. The face paints, in order, a priority edge,
 * the notes tool, then select, edit and lock, the badge on its own
 * line, then the title row (the priority glyph is the title's first
 * character, and a long title wraps under it), the description, the
 * sources, the meta row, the checklist, the progress row, the tags and
 * people, and the delete strip at the foot. A fields map chooses which
 * kinds show. With no map of its own the card uses the board map, and
 * with neither it keeps the built-in face. A click on the face opens
 * the card, a double-click or F2 on the words of its title or
 * description edits them in place, and the strip's select toggle or a
 * Shift-click selects it while selectable is on. A press on its title
 * row arms a drag, and a move past 6px emits that drag. Inside a column
 * the lane reads the clicks, the keys and that drag. The badge is built
 * only while the card shows one. The people are built only while the
 * card has any to show. The app's content zone is built only while it
 * has a row. A part that is off is not built: the priority edge, the
 * top strip, the notes tool, a strip's toolbar with no tools, the foot,
 * the tags, the tag add and the bottom bar. A part that goes off keeps
 * its root out of the tree.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-task-card
 *   .state.id=${this.state.id}
 *   .state.label=${this.state.label}
 *   .state.description=${this.state.description}
 *   .state.priority=${this.state.priority}
 *   .state.tags=${this.state.tags}
 *   .state.assignee=${this.state.assignee}
 *   @task-card:edit=${this.handleCardEdit}
 *   @task-card:select=${this.handleCardSelect}></ui-task-card>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // task-card:edit detail.data is id, field, value, prior.
 * // task-card:select detail.data is id, additive, range.
 * static state = {
 *   id: 'pump',
 *   label: 'Wire the pump',
 *   description: 'Swap the cartridge and bleed the loop.',
 *   priority: 'high',
 *   tags: ['hvac'],
 *   assignee: [{ name: 'Ada' }],
 *   lastEdit: null,
 *   lastSelect: null,
 * };
 * handleCardEdit(domEvent) {
 *   this.state.lastEdit = domEvent.detail.data;
 * }
 * handleCardSelect(domEvent) {
 *   this.state.lastSelect = domEvent.detail.data;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * task-card:edit-request { id:string }
 * task-card:edit { id:string, field:string, value:string|array|boolean, prior:string|array|boolean }
 * task-card:select { id:string, additive, range }
 * task-card:activate { id:string }
 * task-card:lock { id:string, locked }
 * task-card:remove { id:string }
 * task-card:key { id:string, key:string, additive, range }
 * task-card:drag { id:string, clientX:number, clientY:number, pointerId:number }
 * task-card:context-menu { id:string, clientX:number, clientY:number }
 * task-card:focus { id:string }
 * task-card:source-open { id:string, item:object, index:number }
 * hashtag:open { value:string }
 * mention:open { value:string }
 * task-card:action { id:string, action:string }
 * task-card:checklist-toggle { id:string, open }
 * task-card:notes { id:string }
 * task-card:tag-add-open { id:string }
 * task-card:created-info { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-task-board
 * ui-task-column
 * ui-task-edit
 * ui-icon-menu
 * ui-source-list
 * ui-overlay-badge
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar-group/index.js';
import 'uwc/badge/index.js';
import 'uwc/button/index.js';
import 'uwc/check-button/index.js';
import 'uwc/chip/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/icon-menu/index.js';
import 'uwc/inplace/index.js';
import 'uwc/menu/index.js';
import 'uwc/overlay-badge/index.js';
import 'uwc/progress/index.js';
import 'uwc/surface-edge/index.js';
import 'uwc/toolbar/index.js';
import {
	componentHTML,
	isArray,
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
	appendChecklistItem,
	checklistCounts,
	checklistPercent,
	checklistShares,
	checklistWeighted,
	setChecklistDone,
} from 'uwc/core/board/checklist.js';
import { keepsNativeMenu } from 'uwc/core/board/contextMenu.js';
import { CREATED_WORDS, createdTime, createdTip } from 'uwc/core/board/created.js';
import { fieldDirection, stripDirection, wordsDirection } from 'uwc/core/board/direction.js';
import { copyRawItems, itemKey } from 'uwc/core/board/items.js';
import { lockToolItem } from 'uwc/core/board/lock.js';
import { noteBadge, noteCount, offersNotes } from 'uwc/core/board/notes.js';
import { cardIsDone, cardProgress, progressPercent } from 'uwc/core/board/progress.js';
import { relayBoardKey } from 'uwc/core/board/relayKey.js';
import { cardClickIntent, selectToolItem } from 'uwc/core/board/selection.js';
import {
	tagKey, tagsOf, withoutTag, withTag,
} from 'uwc/core/board/tags.js';
import { stableAria } from 'uwc/core/dom/aria.js';
import { FocusAfterRemove } from 'uwc/core/dom/focus.js';
import { stopEvent } from 'uwc/core/events/handlers.js';
import { inlineTokens } from 'uwc/core/format/inlineTokens.js';
import { fillText, mergeWords } from 'uwc/core/format/text.js';
import { inlineTokenRow } from 'uwc/core/partials/inlineToken.js';
import { parseIsoDate, todayIso } from 'uwc/core/time/format.js';
import { formatLocaleDay } from 'uwc/core/time/locale.js';
import { isString } from 'uwc/core/utilities.js';
import { sourcesOf } from 'uwc/source-list/index.js';
/*
 * Same gate as PointerDrag and DragSnap (core/gestures). A shorter move is a
 * click. DragReorder itself stays immediate for every other caller.
 */
export const CARD_DRAG_THRESHOLD_PX = 6;
/*
 * Every word the card paints, by key. A host renames any of them through the
 * card's strings, and a column hands its board's strings to every card. Due
 * and Start are bare words: the card puts the space after them. The field
 * words also name the kinds in the board's Fields menu and the editor's
 * fields.
 */
export const CARD_WORDS = Object.freeze({
	editCard: 'Edit card',
	deleteCard: 'Delete card',
	lockCard: 'Lock card',
	// The select toggle's name. {0} is the card's title.
	selectCard: 'Select {0}',
	cardNotes: 'Notes',
	cardNotesCount: 'Notes · {0}',
	completeCard: 'Complete',
	cardTools: 'Card tools',
	cardTitle: 'Card title',
	cardDescription: 'Card description',
	addDescription: 'add description',
	addTag: 'Add tag',
	priorityMenu: 'Priority',
	priorityNone: 'None',
	priorityLow: 'Low',
	priorityMedium: 'Medium',
	priorityHigh: 'High',
	priorityUrgent: 'Urgent',
	dateDue: 'Due',
	dateStart: 'Start',
	pointsShort: '{0} pts',
	pointsSpoken: '{0} points',
	checklistSpoken: 'Checklist, {0} of {1} done',
	checklistItems: 'Checklist items',
	checklistItem: 'Checklist item',
	checklistShare: '{0}%',
	addChecklistItem: 'Add item',
	attachmentsSpoken: '{0} attachments',
	commentsSpoken: '{0} comments',
	sourceUnavailable: 'Unavailable',
	fieldTitle: 'Title',
	fieldBadge: 'Badge',
	fieldPriority: 'Priority',
	fieldDescription: 'Description',
	fieldSources: 'Sources',
	fieldDate: 'Due date',
	fieldChecklist: 'Checklist',
	fieldPoints: 'Points',
	fieldAttachments: 'Attachments',
	fieldComments: 'Comments',
	fieldProgress: 'Progress',
	fieldTags: 'Tags',
	fieldAssignees: 'Assignees',
	...CREATED_WORDS,
});
/* Rank strings map onto ui-badge tones; any other string stays neutral. */
const PRIORITY_TONES = new Map([
	['low', 'neutral'],
	['medium', 'info'],
	['high', 'warning'],
	['urgent', 'danger'],
]);
// A command menu's no-priority row. An empty string is a poor row value there.
export const PRIORITY_NONE = 'none';
/* Each rank, in menu order, with the CARD_WORDS key that names it. */
const PRIORITY_WORDS = new Map([
	['low', 'priorityLow'],
	['medium', 'priorityMedium'],
	['high', 'priorityHigh'],
	['urgent', 'priorityUrgent'],
]);
/*
 * Each rank's glyph and the ui-icon tone it is drawn in. Every glyph is its
 * own shape on its own centre, so a rank never rests on its colour alone,
 * and none is a chevron, which the board's fold and collapse tools use.
 */
const PRIORITY_GLYPHS = new Map([
	[
		'low',
		Object.freeze({
			icon: 'arrow-down',
			tone: 'muted',
		}),
	],
	[
		'medium',
		Object.freeze({
			icon: 'equal',
			tone: 'info',
		}),
	],
	[
		'high',
		Object.freeze({
			icon: 'arrow-up',
			tone: 'warning',
		}),
	],
	[
		'urgent',
		Object.freeze({
			icon: 'octagon-alert',
			tone: 'danger',
		}),
	],
]);
// No priority: the empty dashed ring.
const NO_PRIORITY_GLYPH = Object.freeze({
	icon: 'circle-dashed',
	tone: 'muted',
});
// A priority that is not a rank is painted as written, on a plain mark.
const OTHER_PRIORITY_GLYPH = Object.freeze({
	icon: 'circle-dot',
	tone: 'muted',
});
/**
 * The glyph a priority is drawn with, and its tone.
 * @param {string} priority - A rank, '' or 'none' for no priority, or any other value.
 * @returns {{icon: string, tone: string}} A ui-icon name and a ui-icon tone.
 */
export function priorityGlyph(priority) {
	if (!priority || priority === PRIORITY_NONE) {
		return NO_PRIORITY_GLYPH;
	}
	return PRIORITY_GLYPHS.get(priority) ?? OTHER_PRIORITY_GLYPH;
}
/**
 * The ranks a priority picker offers, named in `words`, each with its glyph.
 * @param {object} words - Card words (CARD_WORDS, or the card's merged words).
 * @returns {Array<{value: string, label: string, icon: string, iconTone: string}>} Ranks in menu order.
 */
export function priorityChoices(words) {
	const choices = [];
	for (const [
		value,
		word,
	] of PRIORITY_WORDS) {
		const glyph = PRIORITY_GLYPHS.get(value);
		choices.push({
			value,
			label: words[word],
			icon: glyph.icon,
			iconTone: glyph.tone,
		});
	}
	return choices;
}
/**
 * The no-priority row a picker offers, with the empty ring.
 * @param {object} words - Card words.
 * @param {string} value - The row's value: PRIORITY_NONE in a command menu, '' in a selection.
 * @returns {{value: string, label: string, icon: string, iconTone: string}} The row.
 */
export function priorityNoneChoice(words, value) {
	return {
		value,
		label: words.priorityNone,
		icon: NO_PRIORITY_GLYPH.icon,
		iconTone: NO_PRIORITY_GLYPH.tone,
	};
}
/* The ranks in the default words. */
export const PRIORITY_CHOICES = priorityChoices(CARD_WORDS);
/**
 * The word a priority badge paints: a rank's word in `words`, or a priority
 * that is not a rank as written.
 * @param {string} priority - The priority value.
 * @param {object} words - Card words (CARD_WORDS, or a merged copy).
 * @returns {string} Badge text.
 */
export function priorityWord(priority, words) {
	const word = PRIORITY_WORDS.get(priority);
	if (word === undefined) {
		return priority ?? '';
	}
	return words[word];
}
/**
 * A priority glyph's name for a reader: Priority: High.
 * @param {string} priority - The priority value.
 * @param {object} words - Card or lane words; priorityMenu names the field.
 * @returns {string} The name.
 */
export function priorityName(priority, words) {
	return `${words.priorityMenu}: ${priorityWord(priority, words)}`;
}
/*
 * The rows a priority picker offers: no priority, then each rank, each with
 * its glyph. A selection's no-priority row is ''. One list per words object,
 * so every picker that shares the words shares the rows.
 */
const PICKER_ROWS = new WeakMap();
export function priorityPickerItems(words = CARD_WORDS) {
	const known = PICKER_ROWS.get(words);
	if (known) {
		return known;
	}
	const rows = [priorityNoneChoice(words, '')].concat(priorityChoices(words));
	PICKER_ROWS.set(words, rows);
	return rows;
}
export function priorityBadgeTone(priority) {
	return PRIORITY_TONES.get(priority) || 'neutral';
}
/*
 * One definition for the badge picker and the host context menu.
 * checkable + checked is the house selected-row idiom; ui-menu's lead
 * policy gives checkbox rows an idle circle and the current rank a check.
 */
export function priorityMenuItems(currentPriority, words = CARD_WORDS) {
	const current = currentPriority || '';
	const choices = priorityChoices(words);
	const items = [];
	const count = choices.length;
	for (let index = 0; index < count; index += 1) {
		const choice = choices[index];
		items.push({
			...choice,
			checkable: true,
			checked: current === choice.value,
		});
	}
	items.push({
		separator: true,
	});
	items.push({
		...priorityNoneChoice(words, PRIORITY_NONE),
		checkable: true,
		checked: current === '',
	});
	return items;
}
export function isPriorityMenuValue(value) {
	return value === PRIORITY_NONE || PRIORITY_TONES.has(value);
}
/**
 * The priority a picker's change asks for: a rank, or '' for none. A pick of
 * the host's own priority, or of a value no picker row holds, asks for nothing.
 * @param {Event} domEvent - The icon-menu:change event of a priorityPickerItems menu.
 * @param {string} current - The host's priority.
 * @returns {string|null} The priority to ask for, or null.
 */
export function priorityPick(domEvent, current) {
	const value = String(domEvent.detail?.data?.value ?? '');
	if (value === current || !(value === '' || PRIORITY_TONES.has(value))) {
		return null;
	}
	return value;
}
/**
 * After a host has asked for a pick: the menu already shows it, so it goes
 * back on the host's own priority, and an edit that lands writes the new one
 * through the menu's binding. A refused edit leaves the menu where it was.
 * @param {Event} domEvent - The icon-menu:change event.
 * @param {string} current - The host's priority now.
 * @returns {void}
 */
export function settlePriorityMenu(domEvent, current) {
	const menu = domEvent.detail?.source;
	if (menu && current !== String(domEvent.detail?.data?.value ?? '')) {
		menu.state.value = current;
	}
}
/**
 * One assignee shape for board, column, and card: avatar-group items.
 * A leftover string (or string list) becomes `{ name }`. An app's own id
 * stays, so two people who share a name stay two, and so does a second
 * line that tells them apart (a role, a team, an address). src is the
 * person's picture. An href makes the face a link to that person's page,
 * which target opens elsewhere (_blank, a new tab). Without one,
 * interactive gives the face a press of its own. Either way a press emits
 * avatar:click. A tooltip is its hover words in place of the name.
 * @param {*} value - String, string[], or `{ id?, name, src?, description?, href?, target?, interactive?, tooltip? }[]`.
 * @returns {Array<{name: string, id?: string|number, src?: string, description?: string, href?: string, target?: string, interactive?: boolean, tooltip?: string}>} Faces to paint.
 */
export function assigneeItems(value) {
	if (isArray(value)) {
		const items = [];
		const count = value.length;
		for (let index = 0; index < count; index += 1) {
			const entry = assigneeEntry(value[index]);
			if (entry) {
				items.push(entry);
			}
		}
		return items;
	}
	const single = assigneeEntry(value);
	if (single) {
		return [single];
	}
	return [];
}
function assigneeEntry(value) {
	if (isString(value)) {
		const displayName = value.trim();
		if (!displayName) {
			return null;
		}
		return {
			name: displayName,
		};
	}
	const rawName = value?.name;
	if (!isString(rawName)) {
		return null;
	}
	const trimmed = rawName.trim();
	if (!trimmed) {
		return null;
	}
	const entry = {
		name: trimmed,
	};
	const personId = value.id;
	if ((isString(personId) && personId !== '') || Number.isFinite(personId)) {
		entry.id = personId;
	}
	const src = value.src;
	if (isString(src) && src) {
		entry.src = src;
	}
	const description = value.description;
	if (isString(description) && description) {
		entry.description = description;
	}
	const href = value.href;
	if (isString(href) && href) {
		entry.href = href;
		const target = value.target;
		if (isString(target) && target) {
			entry.target = target;
		}
	} else if (value.interactive === true) {
		entry.interactive = true;
	}
	const tooltip = value.tooltip;
	if (isString(tooltip) && tooltip) {
		entry.tooltip = tooltip;
	}
	return entry;
}
/*
 * No fields array: the face the card has always painted. The sources and the
 * checklist are on it while the card has them, so the Fields menu ticks them
 * and a pick keeps them.
 */
const BUILT_IN_KINDS = new Set([
	'title',
	'badge',
	'priority',
	'description',
	'sources',
	'checklist',
	'tags',
	'assignee',
]);
// The checklist is not here: it has a zone of its own, with its own bar.
const META_KINDS = new Set([
	'date',
	'points',
	'attachments',
	'comments',
]);
/*
 * hash is the points mark. The sprite has calendar, and no separate points
 * glyph.
 */
const META_ICONS = {
	date: 'calendar',
	points: 'hash',
	attachments: 'paperclip',
	comments: 'message-square',
};
const FIELD_KEYS = {
	title: 'label',
	description: 'description',
	sources: 'sources',
	badge: 'badge',
	priority: 'priority',
	tags: 'tags',
	assignee: 'assignee',
	date: 'dueDate',
	checklist: 'checklist',
	points: 'storyPoints',
	attachments: 'attachments',
	comments: 'comments',
	progress: 'progress',
};
/* Every kind a field map can name, in the order of the zones, with the CARD_WORDS key that names it. */
const FIELD_WORDS = new Map([
	['title', 'fieldTitle'],
	['badge', 'fieldBadge'],
	['priority', 'fieldPriority'],
	['description', 'fieldDescription'],
	['sources', 'fieldSources'],
	['date', 'fieldDate'],
	['checklist', 'fieldChecklist'],
	['points', 'fieldPoints'],
	['attachments', 'fieldAttachments'],
	['comments', 'fieldComments'],
	['progress', 'fieldProgress'],
	['tags', 'fieldTags'],
	['assignee', 'fieldAssignees'],
]);
/**
 * Every kind a field map can name, in the order of the zones, with the word a
 * picker shows. ui-task-board's Fields menu lists these.
 * @param {object} words - Card words (CARD_WORDS, or a merged copy).
 * @returns {Array<{kind: string, label: string}>} Kinds in zone order.
 */
export function fieldKindItems(words) {
	const items = [];
	for (const [
		kind,
		word,
	] of FIELD_WORDS) {
		items.push({
			kind,
			label: words[word],
		});
	}
	return items;
}
/* The kinds in the default words. */
export const FIELD_KINDS = fieldKindItems(CARD_WORDS);
/**
 * The entry a map holds for a kind.
 * @param {Array<object>|null} fields - A field map.
 * @param {string} kind - Field kind.
 * @returns {object|null} The first entry of that kind, or null.
 */
function mapEntry(fields, kind) {
	if (!isArray(fields)) {
		return null;
	}
	const count = fields.length;
	for (let index = 0; index < count; index += 1) {
		if (fields[index]?.kind === kind) {
			return fields[index];
		}
	}
	return null;
}
/**
 * The kinds a map shows. No map is the built-in face.
 * @param {Array<object>|null} fields - A field map, or null.
 * @returns {Array<string>} Kinds, in FIELD_KINDS order.
 */
export function mapKinds(fields) {
	const kinds = [];
	const count = FIELD_KINDS.length;
	for (let index = 0; index < count; index += 1) {
		const kind = FIELD_KINDS[index].kind;
		const shown = isArray(fields) ? mapEntry(fields, kind) !== null : BUILT_IN_KINDS.has(kind);
		if (shown) {
			kinds.push(kind);
		}
	}
	return kinds;
}
/**
 * A map that shows exactly these kinds. The entries the current map keeps
 * stay in its order with their key and label, so a host's meta order
 * survives; a kind it did not hold is added in FIELD_KINDS order.
 * @param {Array<string>} kinds - Kinds to show.
 * @param {Array<object>|null} current - The map being replaced, or null.
 * @returns {Array<object>} The new map.
 */
export function mapForKinds(kinds, current) {
	const wanted = new Set(isArray(kinds) ? kinds : []);
	const next = [];
	const kept = new Set();
	const held = isArray(current) ? current : [];
	const heldCount = held.length;
	for (let index = 0; index < heldCount; index += 1) {
		const entry = held[index];
		if (wanted.has(entry?.kind) && !kept.has(entry.kind)) {
			kept.add(entry.kind);
			next.push(entry);
		}
	}
	const count = FIELD_KINDS.length;
	for (let index = 0; index < count; index += 1) {
		const kind = FIELD_KINDS[index].kind;
		if (wanted.has(kind) && !kept.has(kind)) {
			next.push({
				kind,
			});
		}
	}
	return next;
}
/**
 * The map a card paints: its own fields, else the board's map, else null for
 * the built-in face.
 * @param {object} state - Card state.
 * @returns {Array<object>|null} Field map.
 */
function fieldMapOf(state) {
	if (isArray(state?.fields)) {
		return state.fields;
	}
	if (isArray(state?.boardFields)) {
		return state.boardFields;
	}
	return null;
}
/**
 * Property a field reads. An explicit `key` wins; otherwise the kind's default.
 * @param {object} field - One map entry.
 * @returns {string} State property name.
 */
function fieldKeyOf(field) {
	if (isString(field?.key) && field.key !== '') {
		return field.key;
	}
	return FIELD_KEYS[field?.kind] || '';
}
/**
 * Property a kind reads on a card: its map entry's key, else the kind's default.
 * @param {object} state - Card state.
 * @param {string} kind - Field kind.
 * @returns {string} State property name.
 */
function kindKeyOf(state, kind) {
	const field = mapEntry(fieldMapOf(state), kind);
	return field ? fieldKeyOf(field) : FIELD_KEYS[kind];
}
/**
 * Due dates use the keys `due` and `dueDate`.
 * @param {string} key - Date property name.
 * @returns {boolean} Whether this date is the due date.
 */
function dueKey(key) {
	return key === 'due' || key === 'dueDate';
}
/**
 * A due date before today is overdue. Start dates are not.
 * @param {string} key - Date property name.
 * @param {*} value - Stored date.
 * @returns {boolean} Whether the date is overdue.
 */
function dateIsOverdue(key, value) {
	if (dueKey(key) !== true) {
		return false;
	}
	if (!isString(value) || value.length < 10) {
		return false;
	}
	const parsed = parseIsoDate(value);
	if (Number.isNaN(parsed.getTime())) {
		return false;
	}
	return parsed.getTime() < parseIsoDate(todayIso()).getTime();
}
/**
 * A word followed by the space that parts it from the date. No word is ''.
 * @param {string} word - The word.
 * @returns {string} Word and space, or ''.
 */
function spacedWord(word) {
	return word ? `${word} ` : '';
}
/**
 * The word in front of a date, with its trailing space. A host label wins.
 * @param {string} key - Date property.
 * @param {string} label - Host label, or ''.
 * @param {object} words - Card words.
 * @returns {string} Word, or ''.
 */
function dateWord(key, label, words) {
	if (label) {
		return spacedWord(label);
	}
	if (dueKey(key)) {
		return spacedWord(words.dateDue);
	}
	if (key === 'start') {
		return spacedWord(words.dateStart);
	}
	return '';
}
/**
 * A short day when the value is an ISO date, otherwise the value as written.
 * @param {object} state - Card state.
 * @param {string} key - Date property.
 * @param {string} label - Host label, or ''.
 * @param {object} words - Card words.
 * @returns {{word: string, day: string, iso: string, raw: string}} Parts.
 */
function dateParts(state, key, label, words) {
	const value = state[key];
	const word = dateWord(key, label, words);
	const text = isString(value) ? value : '';
	const parsed = parseIsoDate(text);
	if (Number.isNaN(parsed.getTime())) {
		return {
			word,
			day: '',
			iso: '',
			raw: text,
		};
	}
	return {
		word,
		day: formatLocaleDay(parsed.getTime()),
		iso: text.slice(0, 10),
		raw: '',
	};
}
/**
 * Checklist line.
 * @param {object} state - Card state.
 * @param {string} key - Checklist property.
 * @returns {string} `done/total`, or '' when absent.
 */
function checklistText(state, key) {
	const counts = checklistCounts(state[key]);
	if (!counts) {
		return '';
	}
	return `${counts.done}/${counts.total}`;
}
/**
 * Story-point line.
 * @param {object} state - Card state.
 * @param {string} key - Points property.
 * @param {object} words - Card words.
 * @returns {string} `N pts`.
 */
function pointsText(state, key, words) {
	return fillText(words.pointsShort, Number(state[key]));
}
/**
 * A count a face can show. An array is its length. Anything that is not a
 * positive finite number is nothing.
 * @param {*} value - A number or a list.
 * @returns {number} The count, or 0.
 */
function countOf(value) {
	if (isArray(value)) {
		return value.length;
	}
	const number = Number(value);
	if (!Number.isFinite(number) || number <= 0) {
		return 0;
	}
	return Math.floor(number);
}
/**
 * Spoken checklist line. The visible text is the bare count.
 * @param {object} state - Card state.
 * @param {string} key - Checklist property.
 * @param {object} words - Card words.
 * @returns {string} Name, or ''.
 */
function checklistSpoken(state, key, words) {
	const counts = checklistCounts(state[key]);
	if (!counts) {
		return '';
	}
	return fillText(words.checklistSpoken, counts.done, counts.total);
}
/**
 * Spoken points line. The visible text abbreviates the unit.
 * @param {object} state - Card state.
 * @param {string} key - Points property.
 * @param {object} words - Card words.
 * @returns {string} Name.
 */
function pointsSpoken(state, key, words) {
	return fillText(words.pointsSpoken, Number(state[key]));
}
/**
 * Visible count. A date is painted from its own parts.
 * @param {object} state - Card state.
 * @param {string} kind - Points, attachments or comments.
 * @param {string} key - State property.
 * @param {object} words - Card words.
 * @returns {string} Visible text, or ''.
 */
function metaText(state, kind, key, words) {
	if (kind === 'points') {
		return pointsText(state, key, words);
	}
	if (kind === 'attachments' || kind === 'comments') {
		return String(countOf(state[key]));
	}
	return '';
}
/**
 * Spoken name for a count. A date is a time element and needs none.
 * @param {object} state - Card state.
 * @param {string} kind - Points, attachments or comments.
 * @param {string} key - State property.
 * @param {object} words - Card words.
 * @returns {string} Name, or ''.
 */
function metaSpoken(state, kind, key, words) {
	if (kind === 'points') {
		return pointsSpoken(state, key, words);
	}
	if (kind === 'attachments') {
		return fillText(words.attachmentsSpoken, countOf(state[key]));
	}
	if (kind === 'comments') {
		return fillText(words.commentsSpoken, countOf(state[key]));
	}
	return '';
}
/**
 * One painted row per checklist item: its place in the list, its words and
 * its share. Shares show only while some item names its own; an even split
 * says nothing a reader needs. The row key is the item's id, else its place.
 * @param {Array<object>} items - Checklist items.
 * @param {object} words - Card words.
 * @param {boolean} refused - Whether the card refuses edits.
 * @returns {Array<object>} Rows.
 */
function checklistRowsOf(items, words, refused) {
	const shares = checklistShares(items);
	const weighted = checklistWeighted(items);
	const rows = [];
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		const label = isString(item?.label) ? item.label : '';
		const id = item?.id;
		rows.push({
			key: id === undefined || id === null || id === '' ? `index:${index}` : String(id),
			index,
			label,
			name: label || words.checklistItem,
			done: item?.done === true,
			shareText: weighted ? fillText(words.checklistShare, Math.round(shares[index] ?? 0)) : '',
			refused,
		});
	}
	return rows;
}
/**
 * Dates, points and counts the meta row can paint, in the host's order.
 * @param {object} state - Card state.
 * @param {object} words - Card words.
 * @returns {Array<object>} Meta rows.
 */
function metaRows(state, words) {
	const fields = fieldMapOf(state);
	const rows = [];
	if (!isArray(fields)) {
		return rows;
	}
	const count = fields.length;
	for (let index = 0; index < count; index += 1) {
		const field = fields[index];
		if (!field || META_KINDS.has(field.kind) !== true) {
			continue;
		}
		const key = fieldKeyOf(field);
		if (fieldVisible(state, field.kind, key) !== true) {
			continue;
		}
		const label = isString(field.label) ? field.label : '';
		const parts = field.kind === 'date' ? dateParts(state, key, label, words) : null;
		rows.push({
			kind: field.kind,
			key,
			label,
			icon: META_ICONS[field.kind],
			text: parts ? '' : metaText(state, field.kind, key, words),
			word: parts ? parts.word : '',
			day: parts ? parts.day : '',
			iso: parts ? parts.iso : '',
			raw: parts ? parts.raw : '',
			spoken: metaSpoken(state, field.kind, key, words),
			overdue: field.kind === 'date' && dateIsOverdue(key, state[key]),
		});
	}
	return rows;
}
/**
 * Skip a mapped row that has nothing to paint.
 * @param {object} state - Card state.
 * @param {string} kind - Field kind.
 * @param {string} key - State property.
 * @returns {boolean} Whether the row has something to show.
 */
function fieldVisible(state, kind, key) {
	const value = state[key];
	if (kind === 'title' || kind === 'description') {
		return true;
	}
	if (kind === 'checklist') {
		return checklistCounts(value) !== null;
	}
	if (kind === 'progress') {
		return progressPercent(value) !== null;
	}
	if (kind === 'points') {
		return Number.isFinite(Number(value));
	}
	if (kind === 'attachments' || kind === 'comments') {
		return countOf(value) > 0;
	}
	if (kind === 'date') {
		return isString(value) && value !== '';
	}
	if (kind === 'tags') {
		return isArray(state.tags) && state.tags.length > 0;
	}
	if (kind === 'assignee') {
		return assigneeItems(state.assignee).length > 0;
	}
	if (kind === 'badge' || kind === 'priority') {
		return Boolean(value);
	}
	return false;
}
const FOCUS_KEEPING = new Set([
	'button',
	'input',
	'textarea',
	'select',
	'a',
	'ui-icon-button',
	'ui-button',
	'ui-inplace',
	'ui-check-button',
]);
function pressKeepsFocus(domEvent) {
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		if (node === domEvent.currentTarget) {
			break;
		}
		if (FOCUS_KEEPING.has(node?.localName) === true) {
			return true;
		}
	}
	return false;
}
/**
 * The ui-task-column that holds an element. A lane paints its cards inside
 * a ui-collection, so the shadow host is that collection and the column is
 * the next host. A host that is already the column is that column. Any
 * other host stands alone.
 * @param {Element} element - A card, or another node painted in a column.
 * @returns {Element|null} The column, or null when none holds the element.
 */
export function laneOf(element) {
	const host = element?.getRootNode()?.host;
	const column = host?.localName === 'ui-collection' ? host.getRootNode()?.host : host;
	if (column?.localName === 'ui-task-column') {
		return column;
	}
	return null;
}
export class UITaskCard extends WebComponent {
	static url = import.meta.url;
	static styles = {
		inlineToken: '../../core/partials/inline-token.css',
		cardTools: '../../core/board/card-tools.css',
		taskCard: './index.css',
	};
	static state = {
		id: '',
		label: '',
		description: '',
		priority: '',
		tags: [],
		assignee: [],
		badge: '',
		// The badge's tooltip. Empty shows the badge's own words, and only while they are cut.
		badgeTooltip: '',
		// Where the badge sits: on its own line 'above' the title, or 'below' it.
		badgePlacement: 'above',
		selected: false,
		/*
		 * Whether the card may be selected: the strip shows the select toggle,
		 * and a Shift-click selects. A ui-task-column hands every card its
		 * board's choice; a standalone card leaves selection to its host.
		 */
		selectable: false,
		disabled: false,
		/*
		 * Holds its place: the board's move gate refuses every drag, reorder and
		 * lane change of it. It can still be edited, and unlocked from its toggle.
		 */
		locked: false,
		/*
		 * A viewer's card: no editors, tools, drag, tag add or priority
		 * menu. Unlike disabled it paints at full strength and still selects
		 * and opens. A read-only ui-task-column sets it on every card.
		 */
		readOnly: false,
		// The board's text direction, 'rtl' or '': the rows of controls keep their order and the words turn (core/board/direction.js).
		textDir: '',
		/*
		 * Optional map of kinds to show. Absent → the built-in face.
		 * `{ kind, key?, label? }`. Zones stay fixed. Order applies
		 * inside the meta row only.
		 */
		fields: null,
		dueDate: '',
		start: '',
		/*
		 * When the card was made: an ISO time a board stamps as it adds the card,
		 * or the host's own. Empty names no time, and the card shows none.
		 */
		createdAt: '',
		checklist: null,
		/*
		 * Sources { id?, kind, target, label?, icon? }, shown by ui-source-list.
		 * An item source's target is another card's id.
		 */
		sources: null,
		storyPoints: null,
		attachments: null,
		comments: null,
		/*
		 * Notes and progress reports (core/board/notes.js). The notes tool leads
		 * the strip above the title with their count on its corner; a press
		 * emits task-card:notes and a board opens them.
		 */
		notes: [],
		/*
		 * Lane flag: whether the board keeps notes at all. False leaves out the
		 * notes tool whatever the card's own showNotes says.
		 */
		boardNotes: true,
		// A whole percent, 0 to 100 (core/board/progress.js).
		progress: null,
		// The card's own done mark. It never writes progress.
		completed: false,
		/*
		 * Lane flags. The column lays them over the card and never writes them
		 * onto the item. trackProgress shows the progress row with the complete
		 * check; laneDone is a lane whose statusType is done, where every card
		 * counts done; boardFields is the board's map, used when fields is unset;
		 * itemLabels is the board's card labels by id, which item sources read.
		 */
		trackProgress: false,
		laneDone: false,
		boardFields: null,
		itemLabels: null,
		/* Dates, points, attachments and comments, keyed kind:key. */
		metaFields: [],
		/*
		 * The title and the description the face shows, as runs of text,
		 * #hashtags and @mentions. syncInlineTokens writes them; a page does not.
		 */
		labelTokens: [],
		descriptionTokens: [],
		// The checklist zone's rows, one per item. syncChecklistRows writes them; a page does not.
		checklistRows: [],
		// Whether the checklist zone shows its items. The card's own; never on the item.
		checklistOpen: false,
		// Whether the description's editor is open. The card's own; never on the item.
		descEditing: false,
		/*
		 * The app's own icon actions, in the strip above the title before edit
		 * and lock: { id, icon, tooltip, tone, hoverTone, pressed, disabled,
		 * hidden }. A press emits task-card:action. A board hands every card
		 * its cardActions here.
		 */
		toolActions: [],
		/*
		 * The app's own element class for content under the progress row. The
		 * card mounts one with { id } as its state. A board hands every card
		 * its cardExtraComponent here.
		 */
		extraComponent: null,
		// The one row the content zone lists. syncExtraRows writes it; a page does not.
		extraRows: [],
		// The app's actions, then edit and lock, for the strip above the title. syncToolItems writes them; a page does not.
		toolItems: [],
		// Delete, alone in the strip at the card's foot. syncToolItems writes it too.
		bottomToolItems: [],
		/*
		 * Each icon tool can be left out: notes, edit and lock above the title,
		 * the tag add, and the created date and delete at the foot. An item
		 * carries them like any other field. A strip left with no tool is not drawn.
		 */
		showCreated: true,
		showNotes: true,
		showEdit: true,
		showLock: true,
		showTagAdd: true,
		showDelete: true,
		/*
		 * A host's words by CARD_WORDS key. A key it leaves out keeps its
		 * default; a column hands its board's strings to every card.
		 */
		strings: {},
		/*
		 * The words the card paints: CARD_WORDS with the host's strings. Read
		 * only, rebuilt on each read, and the defaults themselves while nothing
		 * overrides them.
		 */
		get words() {
			return mergeWords(CARD_WORDS, this.state.strings);
		},
	};
	editPrior = '';
	fieldSignatureCache = '';
	checklistSignatureCache = '';
	checklistAriaCache = null;
	sourcesAriaCache = null;
	editDescPrior = '';
	/*
	 * A tag remove that holds focus arms it with the tag. The board writes
	 * the tags back, and the first tags change after it decides.
	 */
	focusAfterRemove = new FocusAfterRemove(this);
	/**
	 * Inside a lane the column owns the 6px gate. Standalone cards keep it.
	 * @returns {boolean} Whether a ui-task-column holds this card.
	 */
	columnManaged() {
		return laneOf(this) !== null;
	}
	/*
	 * A standalone card arms from its title area. The press is not captured,
	 * so a click and a double click keep their own targets and the title
	 * still opens its editor; the document follows the move. Past the gate the
	 * card emits task-card:drag and gives the press to the drag that starts. A
	 * press that never crossed it is a click, which opens the card, or with
	 * Shift selects it. The gate sits on the whole card and takes only a press
	 * on the title area, so the click a drag ends with is swallowed wherever
	 * the pointer comes up, and a drag never opens the card.
	 */
	onMount() {
		this.pointerDrag(this, {
			threshold: CARD_DRAG_THRESHOLD_PX,
			pointerCapture: false,
			capturePhase: true,
			enabled: this.acceptsDragPress,
			onStart: this.handleDragGate,
		});
	}
	/**
	 * Whether the standalone gate arms a press: one on the title area. Inside
	 * a lane the column owns the gate, so the press passes on to it unclaimed.
	 * @param {PointerEvent} domEvent - The pointerdown on the card.
	 * @returns {boolean} Whether the gate takes the press.
	 */
	acceptsDragPress(domEvent) {
		if (this.columnManaged() || this.dragDisabled() || this.isEditing()) {
			return false;
		}
		// The second press of a double click edits the title.
		if (domEvent.detail >= 2) {
			return false;
		}
		const head = this.refs.head;
		return Boolean(head) && domEvent.composedPath().includes(head);
	}
	handleDragGate(session, domEvent) {
		session.handOff();
		this.emit('task-card:drag', {
			id: itemKey(this.state),
			clientX: domEvent.clientX,
			clientY: domEvent.clientY,
			pointerId: domEvent.pointerId,
		});
	}
	onConnect() {
		super.onConnect();
		this.setAttribute('role', 'listitem');
		this.on('focusin', this.handleFocusIn);
		this.observe(['id', 'label'], this.syncTaskIdAttr, {
			immediate: true,
		});
		this.observe('selected', this.syncSelectedAttr, {
			immediate: true,
		});
		this.observe('priority', this.syncPriorityAttr, {
			immediate: true,
		});
		this.observe([
			'id',
			'label',
			'description',
			'strings',
		], this.syncInlineTokens, {
			immediate: true,
		});
		this.observe([
			'disabled',
			'readOnly',
		], this.syncTagRemovable);
		this.observe('tags', this.decideTagFocus);
		this.observe([
			'locked',
			'disabled',
			'readOnly',
			'strings',
			'showEdit',
			'showLock',
			'showDelete',
			'toolActions',
			'selectable',
			'selected',
			'label',
			'id',
		], this.syncToolItems, {
			immediate: true,
		});
		this.observe([
			'extraComponent',
			'id',
			'key',
		], this.syncExtraRows, {
			immediate: true,
		});
		this.on('inplace:open', this.syncEditingAttr);
		this.on('inplace:close', this.syncEditingAttr);
		this.on('keydown', this.handleKeydown);
		this.on('dblclick', this.handleEditDblclick);
		this.on('contextmenu', this.handleContextMenu);
	}
	onDisconnect() {
		this.cancelEdit();
	}
	syncTaskIdAttr() {
		const id = itemKey(this.state);
		if (id) {
			this.setAttribute('data-task-id', id);
			return;
		}
		this.removeAttribute('data-task-id');
	}
	syncSelectedAttr() {
		const selected = this.state.selected === true;
		this.toggleAttribute('data-selected', selected);
		this.setAttribute('aria-selected', selected ? 'true' : 'false');
	}
	syncPriorityAttr() {
		const priority = this.state.priority;
		if (priority) {
			this.setAttribute('data-priority', String(priority));
			return;
		}
		this.removeAttribute('data-priority');
	}
	syncEditingAttr() {
		this.toggleAttribute('data-editing', this.isEditing() === true);
	}
	handleKeydown(domEvent) {
		if (this.state.disabled === true) {
			return;
		}
		if (this.isEditing()) {
			return;
		}
		/*
		 * A control inside the card owns the key. Claiming it here would
		 * hide Escape from the layer under a standalone card.
		 */
		if (originIsInteractive(domEvent) === true) {
			return;
		}
		// F2 edits the title in place, in a lane or alone, as a double-click on its words does.
		if (domEvent.key === 'F2') {
			if (this.beginEdit('label') === true) {
				domEvent.preventDefault();
			}
			return;
		}
		if (this.columnManaged()) {
			return;
		}
		const key = domEvent.key;
		if (key !== 'ArrowUp' && key !== 'ArrowDown' && key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'Home' && key !== 'End' && key !== ' ' && key !== 'Enter' && key !== 'Escape' && key !== 'Delete' && key !== 'Backspace') {
			return;
		}
		relayBoardKey(this, domEvent, 'task-card:key', {
			id: itemKey(this.state),
			key,
			additive: domEvent.metaKey === true || domEvent.ctrlKey === true,
			range: domEvent.shiftKey === true,
		});
	}
	/*
	 * A double-click on the words of the title or the description edits them
	 * in place. The card owns it, so it works outside a board too, and
	 * preventDefault keeps the browser from selecting a word under the
	 * editor. It opens nothing: a click on the words is theirs, and a
	 * double-click beside them is the face's click, which already opened.
	 */
	handleEditDblclick(domEvent) {
		if (this.state.disabled === true || this.isEditing()) {
			return;
		}
		const field = this.editsFrom(domEvent);
		if (field !== '' && this.beginEdit(field) === true) {
			domEvent.preventDefault();
		}
	}
	/**
	 * The field a press edits in place: the title or the description, and
	 * only from their words, so a press beside a short title reaches the face.
	 * A card that takes no edits edits nothing, so its words open it, and a
	 * control among the words (a #tag, an @name) keeps its own press.
	 * @param {Event} domEvent - The press.
	 * @returns {''|'label'|'description'} Field name, or '' for the face.
	 */
	editsFrom(domEvent) {
		if (this.editsRefused() || originIsInteractive(domEvent) === true || !this.eventOnWords(domEvent)) {
			return '';
		}
		if (this.eventFromClass(domEvent, 'task-card-title')) {
			return 'label';
		}
		if (this.eventFromBody(domEvent)) {
			return 'description';
		}
		return '';
	}
	// A run of words or of words before a token: the space beside them is the face's.
	eventOnWords(domEvent) {
		return this.eventFromClass(domEvent, 'inline-text') || this.eventFromClass(domEvent, 'inline-token-run');
	}
	eventFromClass(domEvent, className) {
		const path = domEvent.composedPath();
		const count = path.length;
		for (let index = 0; index < count; index += 1) {
			if (path[index]?.classList?.contains(className)) {
				return true;
			}
		}
		return false;
	}
	eventFromBody(domEvent) {
		return this.eventFromClass(domEvent, 'task-card-body');
	}
	/*
	 * A right-click asks for a menu: task-card:context-menu is cancelable, and
	 * the board cancels it when it draws one, or when a host does. Only then
	 * does the browser's menu stay shut. The sources keep the browser's menu,
	 * which opens a link elsewhere or copies its address, and so do a field
	 * and selected text.
	 */
	handleContextMenu(domEvent) {
		if (this.state.disabled === true) {
			return;
		}
		if (this.eventFromClass(domEvent, 'task-card-sources') || keepsNativeMenu(domEvent)) {
			return;
		}
		const taken = this.emit('task-card:context-menu', {
			id: itemKey(this.state),
			clientX: domEvent.clientX,
			clientY: domEvent.clientY,
		}, {
			cancelable: true,
		}) === false;
		if (taken) {
			domEvent.preventDefault();
		}
	}
	/*
	 * The title and description editors. A face that leaves the field out
	 * detaches the editor, so beginEdit refuses it.
	 */
	titleEditor() {
		const editor = this.refs.title ?? null;
		if (!editor || editor.isConnected !== true) {
			return null;
		}
		return editor;
	}
	descEditor() {
		const editor = this.refs.desc ?? null;
		if (!editor || editor.isConnected !== true) {
			return null;
		}
		return editor;
	}
	isEditing() {
		return this.titleEditor()?.state?.active === true || this.addEditorOpen() || this.descEditor()?.state?.active === true;
	}
	/**
	 * A ref while the part that holds it is painted. A part that is off keeps
	 * its root out of the tree, ref and all, until it shows again.
	 * @param {string} refName - The ref's name.
	 * @returns {Element|null} The node, or null while its part is off.
	 */
	paintedRef(refName) {
		const node = this.refs[refName] ?? null;
		if (!node || node.isConnected !== true) {
			return null;
		}
		return node;
	}
	// The checklist's Add item editor, while the zone that holds it is painted.
	checklistAddEditor() {
		return this.paintedRef('checkadd');
	}
	// The tag add, while the foot that holds it is painted.
	tagAddEditor() {
		return this.paintedRef('tagadd');
	}
	// The tag add or the checklist's Add item is open.
	addEditorOpen() {
		return this.tagAddEditor()?.state?.active === true || this.checklistAddEditor()?.state?.active === true;
	}
	titleInput() {
		return this.refs.title_input ?? null;
	}
	descInput() {
		return this.refs.desc_input ?? null;
	}
	/**
	 * Open one text editor. Refused while another is open, while edits are
	 * refused, and when this face paints no editor for the field.
	 * @param {'label'|'description'} [field] - Field to edit; label by default.
	 * @returns {boolean} Whether an editor opened.
	 */
	beginEdit(field) {
		if (this.editsRefused()) {
			return false;
		}
		const title = this.titleEditor();
		const desc = this.descEditor();
		const addOpen = this.addEditorOpen();
		if (field === 'description') {
			if (!desc || addOpen || title?.state?.active === true) {
				return false;
			}
			this.editDescPrior = this.state.description ?? '';
			/*
			 * The card names the value; ui-inplace writes it into the editor. Its
			 * own copy keeps a save the board refused.
			 */
			desc.state.value = this.editDescPrior;
			desc.open();
			this.setTimeout(this.focusDescInput, 0);
			return true;
		}
		if (field && field !== 'label') {
			return false;
		}
		if (!title || addOpen || desc?.state?.active === true) {
			return false;
		}
		this.editPrior = this.state.label ?? '';
		title.state.value = this.editPrior;
		title.open();
		this.setTimeout(this.selectTitleInput, 0);
		return true;
	}
	selectTitleInput(component) {
		const card = component || this;
		card.titleInput()?.select?.();
	}
	focusDescInput(component) {
		const card = component || this;
		const area = card.descInput();
		area?.focus?.();
		area?.select?.();
	}
	cancelEdit() {
		this.focusAfterRemove.disarm();
		this.titleEditor()?.close(false);
		this.refs.tagadd?.close(false);
		this.checklistAddEditor()?.close(false);
		this.descEditor()?.close(false);
	}
	handleTitleSave(domEvent) {
		this.emit('task-card:edit', {
			id: itemKey(this.state),
			field: 'label',
			value: domEvent.detail?.data?.value ?? '',
			prior: this.editPrior,
		});
	}
	displayDescription() {
		return this.state.description || this.state.words.addDescription;
	}
	/*
	 * The face's title and description as token runs. An empty description
	 * shows its add words, parsed the same way.
	 */
	syncInlineTokens() {
		this.state.labelTokens = inlineTokens(this.displayLabel());
		this.state.descriptionTokens = inlineTokens(this.displayDescription());
	}
	cleanedDescription(raw) {
		const text = String(raw ?? '');
		if (text.trim() === '') {
			return '';
		}
		return text;
	}
	handleDescClick(domEvent) {
		if (this.state.description) {
			return;
		}
		stopEvent(domEvent);
		if (this.editsRefused() || this.isEditing()) {
			return;
		}
		this.beginEdit('description');
	}
	/*
	 * A left press on words the card edits in place (the description, the
	 * tags) stays with their editor, so it never lifts the card. A card that
	 * refuses edits only shows them, and a middle press is never an edit, so
	 * either goes on to the board, which pans from it.
	 */
	keepEditPress(domEvent) {
		if ((domEvent.button ?? 0) !== 0 || this.editsRefused() === true) {
			return;
		}
		stopEvent(domEvent);
	}
	handleDescSave(domEvent) {
		this.emit('task-card:edit', {
			id: itemKey(this.state),
			field: 'description',
			value: this.cleanedDescription(domEvent.detail?.data?.value),
			prior: this.editDescPrior,
		});
	}
	/*
	 * A press on the card face focuses the card. A control inside it keeps
	 * the press, and focusin reports the card either way.
	 */
	handleFacePointerDown(domEvent) {
		if (this.state.disabled === true || pressKeepsFocus(domEvent) === true) {
			return;
		}
		this.focus();
	}
	handleFocusIn() {
		if (this.state.disabled === true) {
			return;
		}
		const id = itemKey(this.state);
		if (!id) {
			return;
		}
		this.emit('task-card:focus', {
			id,
		});
	}
	/*
	 * A click on the card's face opens it, a Shift-click selects it, and a
	 * click on the words it edits in place is theirs (cardClickIntent). Inside
	 * a lane the column reads the click, so a host's own card class gets the
	 * same parts. A press on a control inside the card (a face that links to
	 * its person, a tag, a menu) is that control's.
	 */
	handleFaceClick(domEvent) {
		if (this.columnManaged()) {
			return;
		}
		if (this.state.disabled === true || originIsInteractive(domEvent) === true) {
			return;
		}
		const id = itemKey(this.state);
		switch (cardClickIntent(domEvent, this, this.state.selectable === true)) {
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
	setGrabbed(on) {
		this.toggleAttribute('data-grabbed', on === true);
		this.setAttribute('aria-grabbed', on === true ? 'true' : 'false');
	}
	displayLabel() {
		return this.state.label || this.state.id;
	}
	hideContent() {
		return !this.state.description;
	}
	/**
	 * Whether this face shows a kind. No map is the built-in set.
	 * @param {string} kind - Field kind.
	 * @returns {boolean} Whether the kind is on this face.
	 */
	showsKind(kind) {
		const fields = fieldMapOf(this.state);
		if (!isArray(fields)) {
			return BUILT_IN_KINDS.has(kind);
		}
		const count = fields.length;
		for (let index = 0; index < count; index += 1) {
			if (fields[index]?.kind === kind) {
				return true;
			}
		}
		return false;
	}
	/**
	 * The footer holds the tags, the tag add and the people, and shows when
	 * the card has a tag or a person. Priority has its own row under the
	 * title and does not open the footer.
	 * @returns {boolean} Whether the footer is off.
	 */
	hideFooter() {
		if (!this.hideAssignee()) {
			return false;
		}
		if (this.showsKind('tags') !== true) {
			return true;
		}
		const tags = this.state.tags;
		return !(isArray(tags) && tags.length > 0);
	}
	hideTags() {
		return this.showsKind('tags') !== true;
	}
	// The foot, built while it has a tag or a person to show.
	footFace() {
		if (this.hideFooter()) {
			return '';
		}
		return this.htmlElement`<footer class="task-card-foot" data-direction="column" data-gap="sm">
			${this.tagsFace}
			${this.assigneeFace}
		</footer>`;
	}
	// The tags and their add, built while the board shows tags.
	tagsFace() {
		if (this.hideTags()) {
			return '';
		}
		return this.htmlElement`<div class="task-card-tags" data-direction="row" data-wrap data-align="center" data-gap="xs"
			@chip:remove=${this.handleTagRemove}
			@pointerdown=${this.keepEditPress}
			@dblclick=${stopEvent}>
			${this.list('tags', this.tagRow, tagKey)}
			${this.tagAddFace}
		</div>`;
	}
	// The tag add, built while the card takes edits and offers it.
	tagAddFace() {
		if (this.hideTagAdd()) {
			return '';
		}
		return this.htmlElement`<ui-inplace class="task-card-tag-add" #tagadd
			.state.display=${'plain'}
			.state.actions=${true}
			.state.saveOnBlur=${true}
			@inplace:save=${this.handleTagAddSave}
			@click=${this.handleTagAddClick}>
			<ui-icon-button slot="display" #tagadd_button
				.state.icon=${'plus'}
				.state.size=${'xs'}
				.state.tooltip=${this.state.words.addTag}></ui-icon-button>
			<input
				dir=${this.fieldDir}
				aria-label=${this.state.words.addTag}
				placeholder=${this.state.words.addTag}>
		</ui-inplace>`;
	}
	hideBadge() {
		if (this.showsKind('badge') !== true) {
			return true;
		}
		return !this.state.badge;
	}
	// The badge on its own line above the title (or below it), built while the card shows one. A long one is cut at the card's width.
	badgeFace() {
		if (this.hideBadge()) {
			return '';
		}
		return this.htmlElement`<ui-badge class="task-card-badge" dir=${this.wordsDir}
			.state.label=${this.state.badge}
			.state.tooltip=${this.state.badgeTooltip}
			.state.size=${'sm'}
			.state.tone=${'neutral'}></ui-badge>`;
	}
	hidePriority() {
		if (this.showsKind('priority') !== true) {
			return true;
		}
		return !this.state.priority;
	}
	// The priority edge, built while the card shows a priority.
	edgeFace() {
		if (this.hidePriority()) {
			return '';
		}
		return this.htmlElement`<ui-surface-edge class="task-card-edge"
			.state.tone=${this.priorityTone}
			.state.side=${'top'}></ui-surface-edge>`;
	}
	hideAssignee() {
		if (this.showsKind('assignee') !== true) {
			return true;
		}
		return assigneeItems(this.state.assignee).length === 0;
	}
	currentAssignees() {
		return assigneeItems(this.state.assignee);
	}
	// The people on the card, built while it has any to show.
	assigneeFace() {
		if (this.hideAssignee()) {
			return '';
		}
		return this.htmlElement`<ui-avatar-group class="task-card-assignee"
			.state.items=${this.currentAssignees}
			.state.size=${'xs'}
			.state.max=${3}></ui-avatar-group>`;
	}
	/**
	 * Whether the card withholds its edits: the editors, pencil, lock, tag add
	 * and priority menu. Disabled withholds everything; read-only still
	 * selects and activates, it only changes nothing.
	 * @returns {boolean} Whether edits are refused.
	 */
	editsRefused() {
		return this.state.disabled === true || this.state.readOnly === true;
	}
	// A disabled, locked or read-only card never lifts. It still selects.
	dragDisabled() {
		return this.state.disabled === true || this.state.locked === true || this.state.readOnly === true;
	}
	/*
	 * The two tool strips: the app's actions, edit and lock above the title,
	 * delete at the card's foot. syncToolItems leaves out what a card may not
	 * show. A board holds dozens of cards, so a strip with nothing in it is
	 * not built, and neither is a part of a strip that is off.
	 */
	hideTopTools() {
		return this.state.toolItems.length === 0 && this.hideNotesTool();
	}
	topStrip() {
		if (this.hideTopTools()) {
			return '';
		}
		return this.htmlElement`<div class="task-card-toolbar" role="group" aria-label=${this.state.words.cardTools} dir=${this.stripDir}
			data-direction="row" data-align="center"
			@click=${stopEvent}
			@dblclick=${stopEvent}>
			${this.notesTool}
			${this.topTools}
		</div>`;
	}
	/*
	 * Each strip's ui-toolbar, built while the strip holds a tool. Each has its
	 * own literal: htmlElement keeps one root per call site, so a shared one
	 * would move the top strip's toolbar into the foot. The strip keeps its
	 * presses from the card.
	 */
	topTools() {
		if (this.state.toolItems.length === 0) {
			return '';
		}
		return this.htmlElement`<ui-toolbar class="task-card-tools"
			.state.items=${this.state.toolItems}
			@icon-button:click=${this.handleToolClick}></ui-toolbar>`;
	}
	bottomTools() {
		if (this.state.bottomToolItems.length === 0) {
			return '';
		}
		return this.htmlElement`<ui-toolbar class="task-card-tools"
			.state.items=${this.state.bottomToolItems}
			@icon-button:click=${this.handleToolClick}></ui-toolbar>`;
	}
	// A row of controls keeps its left-to-right order under the board's rtl.
	stripDir() {
		return stripDirection(this.state.textDir);
	}
	// A text inside such a row, and a menu it opens, still runs right to left.
	wordsDir() {
		return wordsDirection(this.state.textDir);
	}
	// A native field names its own direction: rtl with the board's words, else auto.
	fieldDir() {
		return fieldDirection(this.state.textDir);
	}
	/*
	 * The notes tool leads the strip above the title. A viewer reads notes and
	 * writes none, so a viewer's card offers it only while it holds some; a
	 * disabled card offers none.
	 */
	hideNotesTool() {
		if (this.state.disabled === true || this.state.boardNotes === false) {
			return true;
		}
		return !offersNotes(this.state.showNotes, this.state.notes, this.editsRefused());
	}
	// The count rides the tool's corner; the badge is decorative, so the tooltip names the count too.
	notesBadge() {
		return noteBadge(this.state.notes);
	}
	notesTip() {
		const count = noteCount(this.state.notes);
		if (count > 0) {
			return fillText(this.state.words.cardNotesCount, count);
		}
		return this.state.words.cardNotes;
	}
	// The notes tool, built while the card offers notes.
	notesTool() {
		if (this.hideNotesTool()) {
			return '';
		}
		return this.htmlElement`<ui-overlay-badge class="task-card-notes count-tool"
			.state.label=${this.notesBadge}
			.state.size=${'sm'}
			.state.pulseOnChange=${true}
			.state.decorative=${true}>
			<ui-icon-button
				.state.icon=${'message-square-text'}
				.state.size=${'sm'}
				.state.tooltip=${this.notesTip}
				@icon-button:click=${this.handleNotesClick}></ui-icon-button>
		</ui-overlay-badge>`;
	}
	// A board opens the card's notes; the card only asks.
	handleNotesClick(domEvent) {
		domEvent.stopPropagation();
		this.emit('task-card:notes', {
			id: itemKey(this.state),
		});
	}
	hideBottomBar() {
		return this.state.bottomToolItems.length === 0 && this.hideCreated();
	}
	bottomStrip() {
		if (this.hideBottomBar()) {
			return '';
		}
		return this.htmlElement`<div class="task-card-bottom-bar" dir=${this.stripDir} data-direction="row" data-align="center"
			@click=${stopEvent}
			@dblclick=${stopEvent}>
			${this.createdTool}
			${this.bottomTools}
		</div>`;
	}
	/*
	 * The calendar tool opens the foot strip while the card names when it was
	 * made. It reads and writes nothing, so a viewer's card shows it too; a
	 * disabled card has no tools at all.
	 */
	hideCreated() {
		return this.state.showCreated === false || this.state.disabled === true || createdTime(this.state) === 0;
	}
	// The full date names the tool, so a pointer and a reader have it before any press.
	createdName() {
		return createdTip(this.state, this.state.words);
	}
	/**
	 * The calendar tool, built only while the card shows its date: a board
	 * holds dozens of cards, and one that names no time keeps no hidden tool.
	 * @returns {Element|string} The tool, or an empty string.
	 */
	createdTool() {
		if (this.hideCreated()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button class="task-card-created" #created_tool
			.state.icon=${'calendar'}
			.state.size=${'sm'}
			.state.tooltip=${this.createdName}
			@icon-button:click=${this.handleCreatedClick}></ui-icon-button>`;
	}
	// A board opens the details beside the tool; the card only asks.
	handleCreatedClick(domEvent) {
		domEvent.stopPropagation();
		this.emit('task-card:created-info', {
			id: itemKey(this.state),
		});
	}
	/**
	 * The calendar tool, for a board that opens the date beside it.
	 * @returns {Element|null} The tool, or null while it is not drawn.
	 */
	createdAnchor() {
		return this.paintedRef('created_tool');
	}
	hideTagAdd() {
		return this.editsRefused() || this.state.showTagAdd === false;
	}
	/*
	 * The app's actions, then select, edit and lock, lead the card; select and
	 * lock are pressed toggles with constant names. Select shows while the card
	 * may be selected, a locked card included: selecting changes nothing in
	 * it. Delete sits apart at the foot, so a press meant for the tools never
	 * lands on it. A viewer's card keeps the app's actions, and select when its
	 * host lets it select, and has no edit, lock or delete; a disabled card has
	 * none.
	 */
	syncToolItems() {
		const words = this.state.words;
		const refused = this.editsRefused();
		const disabled = this.state.disabled === true;
		const toolItems = disabled ? [] : appActionItems(this.state.toolActions, 'sm');
		if (!disabled && this.state.selectable === true) {
			toolItems.push(selectToolItem(this.state.selected, fillText(words.selectCard, this.displayLabel())));
		}
		if (!refused && this.state.showEdit !== false) {
			toolItems.push({
				id: 'edit',
				icon: 'pencil',
				size: 'sm',
				tooltip: words.editCard,
			});
		}
		if (!refused && this.state.showLock !== false) {
			toolItems.push(lockToolItem(this.state.locked, words.lockCard));
		}
		const bottomToolItems = [];
		if (!refused && this.state.showDelete !== false) {
			bottomToolItems.push({
				id: 'delete',
				icon: 'trash-2',
				size: 'sm',
				tooltip: words.deleteCard,
				hoverTone: 'danger',
			});
		}
		this.assignState({
			toolItems,
			bottomToolItems,
		});
	}
	handleToolClick(domEvent) {
		switch (domEvent.detail?.data?.id) {
			case 'select': {
				this.handleSelectClick(domEvent);
				break;
			}
			case 'edit': {
				this.handleEditClick(domEvent);
				break;
			}
			case 'lock': {
				this.handleLockClick(domEvent);
				break;
			}
			case 'delete': {
				this.handleDeleteClick(domEvent);
				break;
			}
			default: {
				this.handleAppAction(domEvent);
				break;
			}
		}
	}
	// One of the app's own actions: the card names it, and the app acts.
	handleAppAction(domEvent) {
		const action = appActionOf(domEvent.detail?.data?.id);
		if (action === '') {
			return;
		}
		domEvent.stopPropagation();
		this.emit('task-card:action', {
			id: itemKey(this.state),
			action,
		});
	}
	// The board keeps the selection; the toggle asks it to add or drop this card.
	handleSelectClick(domEvent) {
		domEvent.stopPropagation();
		if (this.state.selectable !== true) {
			return;
		}
		this.emit('task-card:select', {
			id: itemKey(this.state),
			additive: true,
			range: false,
		});
	}
	handleLockClick(domEvent) {
		domEvent.stopPropagation();
		if (this.editsRefused()) {
			return;
		}
		this.emit('task-card:lock', {
			id: itemKey(this.state),
			locked: this.state.locked !== true,
		});
	}
	handleEditClick(domEvent) {
		domEvent.stopPropagation();
		if (this.editsRefused()) {
			return;
		}
		this.emit('task-card:edit-request', {
			id: itemKey(this.state),
		});
	}
	// The board removes the card: the delete is gated and undoable there.
	handleDeleteClick(domEvent) {
		domEvent.stopPropagation();
		if (this.editsRefused()) {
			return;
		}
		this.emit('task-card:remove', {
			id: itemKey(this.state),
		});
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
	/**
	 * The priority glyph, the first character of the title's first line (the
	 * title wraps under it), built only while the card has a priority: a board page holds dozens of cards, and a hidden menu per
	 * card was the largest share of its elements. With edits it is an icon
	 * menu whose tooltip is the rank's word; a card that refuses edits paints
	 * the bare glyph with the same tooltip, because there is nothing to pick.
	 * A priority that is no rank keeps its own glyph and its own word.
	 * @returns {Element|string} The menu, the bare glyph, or an empty string.
	 */
	priorityControl() {
		if (this.hidePriority()) {
			return '';
		}
		if (this.editsRefused()) {
			return this.htmlElement`<ui-icon class="task-card-priority" role="img"
				aria-label=${this.priorityName}
				tooltip=${this.priorityText}
				.state.name=${this.priorityIcon}
				.state.tone=${this.priorityIconTone}
				.state.size=${'sm'}></ui-icon>`;
		}
		return this.htmlElement`<ui-icon-menu class="task-card-priority-menu" dir=${this.wordsDir}
			.state.text=${this.state.words.priorityMenu}
			.state.icon=${this.priorityIcon}
			.state.placeholder=${this.priorityText}
			.state.value=${this.state.priority}
			.state.items=${this.priorityPickerRows}
			.state.size=${'xs'}
			.state.side=${'bottom'}
			.state.align=${'end'}
			.state.checkPosition=${'end'}
			@icon-menu:change=${this.handlePriorityChange}
			@click=${this.stopPriorityEvent}
			@pointerdown=${this.stopPriorityEvent}></ui-icon-menu>`;
	}
	stopPriorityEvent(domEvent) {
		if (this.isEditing()) {
			domEvent.preventDefault();
		}
		domEvent.stopPropagation();
	}
	/*
	 * A pick asks the board for the edit. The menu has already shown the pick,
	 * so a refused edit puts the menu back on the card's own priority.
	 */
	handlePriorityChange(domEvent) {
		domEvent.stopPropagation();
		const value = priorityPick(domEvent, this.state.priority);
		if (value !== null && !this.editsRefused() && !this.isEditing()) {
			this.emit('task-card:edit', {
				id: itemKey(this.state),
				field: 'priority',
				value,
				prior: this.state.priority,
			});
		}
		settlePriorityMenu(domEvent, this.state.priority);
	}
	tagRow(tag) {
		return componentHTML`<ui-chip class="task-card-tag" .state.text=${tag} .state.value=${tag} .state.size=${'sm'} .state.removable=${!this.editsRefused()}></ui-chip>`;
	}
	/*
	 * A chip reads removable when its row renders. A light row takes plain
	 * values only, and a flag flip leaves the tags array alone, so the drawn
	 * chips are told here.
	 */
	syncTagRemovable() {
		const removable = !this.editsRefused();
		const chips = this.list('tags')?.rows() ?? [];
		const count = chips.length;
		for (let index = 0; index < count; index += 1) {
			chips[index].state.removable = removable;
		}
	}
	// The add opens empty: ui-inplace writes this value into its input on open.
	resetTagAdd() {
		const add = this.refs.tagadd;
		if (add) {
			add.state.value = '';
		}
	}
	handleTagRemove(domEvent) {
		stopEvent(domEvent);
		if (this.editsRefused() || this.isEditing()) {
			return;
		}
		const removed = domEvent.detail?.data?.value;
		const current = tagsOf(this.state.tags);
		const next = withoutTag(current, removed);
		if (!next) {
			return;
		}
		this.focusAfterRemove.arm(domEvent.target, removed);
		this.emit('task-card:edit', {
			id: itemKey(this.state),
			field: 'tags',
			value: next,
			prior: current.slice(),
		});
	}
	/*
	 * The tag gone means the board took the remove. A board that refused it
	 * has already disarmed through cancelEdit.
	 */
	decideTagFocus() {
		const armed = this.focusAfterRemove.armed;
		if (armed === null) {
			return;
		}
		this.focusAfterRemove.decide(tagsOf(this.state.tags).includes(armed.key));
	}
	// The tag chips in the order they show, for the remove follow.
	focusHeirs() {
		return this.list('tags')?.rows() ?? [];
	}
	/*
	 * With no tag left, the add takes focus, else the card. The last tag can
	 * take the footer, and the add with it, off the card.
	 */
	focusFallbacks() {
		return [
			this.refs.tagadd_button,
			this,
		];
	}
	handleTagAddClick(domEvent) {
		stopEvent(domEvent);
		if (this.editsRefused() || this.isEditing()) {
			return;
		}
		this.resetTagAdd();
		this.refs.tagadd?.open();
		this.emit('task-card:tag-add-open', {
			id: itemKey(this.state),
		});
	}
	handleTagAddSave(domEvent) {
		const raw = String(domEvent.detail?.data?.value ?? '').trim();
		this.resetTagAdd();
		if (this.editsRefused()) {
			return;
		}
		const current = tagsOf(this.state.tags);
		const next = withTag(current, raw);
		if (!next) {
			return;
		}
		this.emit('task-card:edit', {
			id: itemKey(this.state),
			field: 'tags',
			value: next,
			prior: current.slice(),
		});
	}
	/**
	 * Replace the meta rows when the map, a displayed value or a word changed.
	 * New row objects keep the same keys, so the list patches the item.
	 * @returns {void}
	 */
	syncMetaFields() {
		const next = metaRows(this.state, this.state.words);
		const signature = JSON.stringify(next);
		if (signature === this.fieldSignatureCache) {
			return;
		}
		this.fieldSignatureCache = signature;
		this.state.metaFields = next;
	}
	/**
	 * List key for one meta item.
	 * @param {object} field - Meta row.
	 * @returns {string} Stable row key.
	 */
	fieldKey(field) {
		return `${field.kind}:${field.key}`;
	}
	/*
	 * Light row. One htmlElement call site would hand every item the same
	 * element, and a new row object of the same key is what patches this one.
	 */
	metaItem(field) {
		const overdue = field.overdue === true;
		if (field.kind === 'date') {
			const plain = field.iso === '';
			return componentHTML`<span class="task-card-meta-item" data-kind="date" ?data-overdue=${overdue} data-direction="row" data-inline data-align="center" data-gap="xs">
				<ui-icon .state.name=${field.icon} .state.size=${'xs'}></ui-icon>
				<span class="task-card-meta-text">${field.word}<time datetime=${field.iso} ?hidden=${plain}>${field.day}</time><span ?hidden=${plain !== true}>${field.raw}</span></span>
			</span>`;
		}
		return componentHTML`<span class="task-card-meta-item" data-kind=${field.kind} data-direction="row" data-inline data-align="center" data-gap="xs">
			<ui-icon .state.name=${field.icon} .state.size=${'xs'}></ui-icon>
			<span class="task-card-meta-text" aria-hidden="true">${field.text}</span>
			<span class="visually-hidden">${field.spoken}</span>
		</span>`;
	}
	/**
	 * The title editor, or nothing when this face leaves title out.
	 * @returns {Element|string} The editor.
	 */
	titleFace() {
		if (this.showsKind('title') !== true) {
			return '';
		}
		return this.htmlElement`<ui-inplace class="task-card-title" #title
			.state.value=${this.state.label}
			.state.display=${'plain'}
			.state.actions=${true}
			.state.saveOnBlur=${true}
			.state.disabled=${this.editsRefused}
			@inplace:save=${this.handleTitleSave}>
			<span class="task-card-label" slot="display" dir=${this.wordsDir}>${this.priorityControl}${this.list('labelTokens', inlineTokenRow)}</span>
			<input #title_input aria-label=${this.state.words.cardTitle} dir=${this.fieldDir}>
		</ui-inplace>`;
	}
	/**
	 * The description editor, or nothing when this face leaves it out.
	 * @returns {Element|string} The editor.
	 */
	descriptionFace() {
		if (this.showsKind('description') !== true) {
			return '';
		}
		return this.htmlElement`<div class="task-card-body-fold" data-collapse data-collapse-fade ?data-open=${this.bodyOpen} ?inert=${this.bodyFolded}>
			<div data-collapse-inner>
				<ui-inplace class="task-card-body" #desc
					?data-empty=${this.hideContent}
					.state.value=${this.state.description}
					.state.display=${'plain'}
					.state.actions=${true}
					.state.saveOnBlur=${true}
					.state.disabled=${this.editsRefused}
					@inplace:open=${this.handleDescOpen}
					@inplace:close=${this.handleDescClose}
					@inplace:save=${this.handleDescSave}
					@click=${this.handleDescClick}
					@pointerdown=${this.keepEditPress}>
					<span class="task-card-desc-label" slot="display">${this.list('descriptionTokens', inlineTokenRow)}</span>
					<textarea #desc_input aria-label=${this.state.words.cardDescription} dir=${this.fieldDir}></textarea>
				</ui-inplace>
			</div>
		</div>`;
	}
	/*
	 * The description shows while it has words and while its editor is open. An
	 * empty one opens as a well only on a selected card that takes edits: hover
	 * and focus never open it, so a lane preview never grows a card.
	 */
	bodyOpen() {
		if (!this.hideContent() || this.state.descEditing === true) {
			return true;
		}
		return this.state.selected === true && this.state.readOnly !== true;
	}
	// A folded body takes no focus and no pointer.
	bodyFolded() {
		return !this.bodyOpen();
	}
	handleDescOpen() {
		this.state.descEditing = true;
	}
	handleDescClose() {
		this.state.descEditing = false;
	}
	/**
	 * The meta row, built only while it has an item.
	 * @returns {Element|string} The row, or an empty string.
	 */
	metaRow() {
		const fields = fieldMapOf(this.state);
		const rows = this.state.metaFields;
		if (!isArray(fields) || rows.length === 0) {
			return '';
		}
		return this.htmlElement`<div class="task-card-meta" data-direction="row" data-wrap data-align="center" data-column-gap="md" data-row-gap="2xs">
			${this.list('metaFields', this.metaItem, this.fieldKey)}
		</div>`;
	}
	/**
	 * The first progress entry on the map.
	 * @returns {object|null} The map entry, or null.
	 */
	progressEntry() {
		const fields = fieldMapOf(this.state);
		if (!isArray(fields)) {
			return null;
		}
		const count = fields.length;
		for (let index = 0; index < count; index += 1) {
			const field = fields[index];
			if (field?.kind === 'progress') {
				return field;
			}
		}
		return null;
	}
	/**
	 * The property the progress row reads: the map's progress entry, else
	 * progress.
	 * @returns {string} State property name.
	 */
	progressKey() {
		const field = this.progressEntry();
		return field ? fieldKeyOf(field) : FIELD_KEYS.progress;
	}
	/**
	 * Done: marked completed, or in a lane whose statusType is done.
	 * @returns {boolean} Whether the card counts done.
	 */
	isDone() {
		return cardIsDone(this.state, this.state.laneDone === true);
	}
	// The done look (a struck title) belongs to a board that tracks progress.
	doneMark() {
		return this.state.trackProgress === true && this.isDone();
	}
	/**
	 * The percent the bar shows. A board that tracks progress counts a done
	 * card as 100 and a card with none as 0; otherwise the stored value.
	 * @returns {number|null} 0–100, or null when there is nothing to paint.
	 */
	shownPercent() {
		const stored = this.state[this.progressKey()];
		if (this.state.trackProgress === true) {
			return cardProgress({
				progress: stored,
				completed: this.state.completed,
			}, this.state.laneDone === true);
		}
		return progressPercent(stored);
	}
	progressTone() {
		return this.state.trackProgress === true && this.isDone() ? 'success' : 'accent';
	}
	// A done lane makes the card done, so its check cannot take the mark off.
	completeLocked() {
		return this.editsRefused() || this.state.laneDone === true;
	}
	/**
	 * The complete check that leads the progress row. Built only while the
	 * board tracks progress.
	 * @returns {Element|string} The check, or an empty string.
	 */
	completeCheck() {
		if (this.state.trackProgress !== true) {
			return '';
		}
		return this.htmlElement`<span class="task-card-complete" data-direction="row" data-justify="center" data-align="center">
			<ui-check-button
				.state.pressed=${this.isDone}
				.state.disabled=${this.completeLocked}
				.state.size=${'xs'}
				.state.tooltip=${this.state.words.completeCard}
				@check-button:toggle=${this.handleCompleteToggle}
				@click=${stopEvent}
				@pointerdown=${stopEvent}></ui-check-button>
		</span>`;
	}
	handleCompleteToggle(domEvent) {
		domEvent.stopPropagation();
		if (this.completeLocked()) {
			return;
		}
		this.emit('task-card:edit', {
			id: itemKey(this.state),
			field: 'completed',
			value: domEvent.detail?.data?.pressed === true,
			prior: this.state.completed === true,
		});
	}
	/**
	 * The progress row: always while the board tracks progress, else only
	 * while the map has a value that paints. The percent sits beside the bar,
	 * so the bar stays one line tall. The span is hidden from assistive tech:
	 * the bar already exposes the value.
	 * @returns {Element|string} The row, or an empty string.
	 */
	progressZone() {
		const tracking = this.state.trackProgress === true;
		if (!tracking) {
			const field = this.progressEntry();
			if (!field || fieldVisible(this.state, 'progress', fieldKeyOf(field)) !== true) {
				return '';
			}
		}
		const percent = this.shownPercent();
		return this.htmlElement`<div class="task-card-progress" data-direction="row" data-align="center" data-gap="sm" ?data-tracking=${tracking}>
			${this.completeCheck}
			<ui-progress-bar
				.state.value=${percent}
				.state.tone=${this.progressTone}
				.state.size=${'sm'}
				.state.trackFit=${'fill'}
				.state.showValue=${false}
				.state.label=${''}></ui-progress-bar>
			<span class="task-card-progress-value" aria-hidden="true">${percent}%</span>
		</div>`;
	}
	// The property the sources read: the map's sources entry, else sources.
	sourcesKey() {
		return kindKeyOf(this.state, 'sources');
	}
	// The state's own array, so a patch pass hands the list the same one.
	sourceItems() {
		return sourcesOf(this.state[this.sourcesKey()]);
	}
	// The zone shows while the face shows the kind and the card has a source.
	sourcesShown() {
		return this.showsKind('sources') && this.sourceItems().length > 0;
	}
	sourcesAria() {
		this.sourcesAriaCache = stableAria(this.sourcesAriaCache, this.state.words.fieldSources);
		return this.sourcesAriaCache;
	}
	/*
	 * An item or a file, which the card cannot open itself: the board reveals
	 * an item, and the page opens a file. The list's own event stops here, so a
	 * listener hears the card's, which names the card.
	 */
	handleSourceOpen(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		this.emit('task-card:source-open', {
			id: itemKey(this.state),
			item: data?.item,
			index: data?.index,
		});
	}
	/**
	 * The sources: a compact list under the description. A press, a click or a
	 * double click on it stays in the list, so the card does not select, drag
	 * or edit.
	 * @returns {Element|string} The list, or an empty string.
	 */
	sourcesZone() {
		if (this.sourcesShown() !== true) {
			return '';
		}
		return this.htmlElement`<ui-source-list class="task-card-sources"
			.state.items=${this.sourceItems}
			.state.itemLabels=${this.state.itemLabels}
			.state.unavailableText=${this.state.words.sourceUnavailable}
			.state.tone=${'muted'}
			.state.aria=${this.sourcesAria}
			@source-list:open=${this.handleSourceOpen}
			@click=${stopEvent}
			@pointerdown=${stopEvent}
			@dblclick=${stopEvent}></ui-source-list>`;
	}
	// The app's content zone lists one row while extraComponent names a registered element class.
	syncExtraRows() {
		this.state.extraRows = appContentRows(this.state.extraComponent, {
			id: itemKey(this.state),
		});
	}
	extraRow(row) {
		return mountAppContent(this.state.extraComponent, row);
	}
	hideExtra() {
		return this.state.extraRows.length === 0;
	}
	// The app's content zone, built while it has a row.
	extraZone() {
		if (this.hideExtra()) {
			return '';
		}
		return this.htmlElement`<div class="task-card-extra"
			@click=${stopEvent}
			@pointerdown=${stopEvent}
			@dblclick=${stopEvent}>${this.list('extraRows', this.extraRow)}</div>`;
	}
	// The property the checklist reads: the map's checklist entry, else checklist.
	checklistKey() {
		return kindKeyOf(this.state, 'checklist');
	}
	checklistValue() {
		return this.state[this.checklistKey()];
	}
	checklistItems() {
		const value = this.checklistValue();
		return isArray(value) ? value : [];
	}
	// The items as raw objects. The board stores the lists an edit hands it, so they never hold this card's state proxies.
	rawChecklistItems() {
		return copyRawItems(this.checklistItems());
	}
	// The zone shows while the face shows the kind and the card has a checklist.
	checklistShown() {
		return this.showsKind('checklist') && checklistCounts(this.checklistValue()) !== null;
	}
	/*
	 * Nothing to open: a done/total count has no items, and an empty list on
	 * a card that refuses edits has no Add item either.
	 */
	checklistFixed() {
		const value = this.checklistValue();
		if (!isArray(value)) {
			return true;
		}
		return value.length === 0 && this.editsRefused();
	}
	checklistOpenNow() {
		return this.state.checklistOpen === true && this.checklistFixed() !== true;
	}
	checklistClosed() {
		return this.checklistOpenNow() !== true;
	}
	checklistExpandedText() {
		return this.checklistOpenNow() ? 'true' : 'false';
	}
	checklistPercentValue() {
		return checklistPercent(this.checklistValue()) ?? 0;
	}
	checklistTone() {
		return this.checklistPercentValue() === 100 ? 'success' : 'accent';
	}
	// The bar's name, not a painted caption.
	checklistAria() {
		this.checklistAriaCache = stableAria(this.checklistAriaCache, this.state.words.fieldChecklist);
		return this.checklistAriaCache;
	}
	checklistCountText() {
		return checklistText(this.state, this.checklistKey());
	}
	checklistSpokenText() {
		return checklistSpoken(this.state, this.checklistKey(), this.state.words);
	}
	/**
	 * Replace the checklist rows when an item, a share, a word or the edit
	 * gate changed. New row objects keep their keys, so the list patches them.
	 * @returns {void}
	 */
	syncChecklistRows() {
		const next = checklistRowsOf(this.checklistItems(), this.state.words, this.editsRefused());
		const signature = JSON.stringify(next);
		if (signature === this.checklistSignatureCache) {
			return;
		}
		this.checklistSignatureCache = signature;
		this.state.checklistRows = next;
	}
	/*
	 * One item: its check, its words and, while shares are set, its share.
	 * The check asks for the other state; the board writes it back.
	 */
	checklistRow(row) {
		return this.partial`<li class="task-card-check-item" data-direction="row" data-align="center" data-gap="xs" ?data-done=${row.done}>
			<ui-check-button
				.state.pressed=${row.done}
				.state.disabled=${row.refused}
				.state.variant=${'box'}
				.state.size=${'xs'}
				.state.tooltip=${row.name}
				@check-button:toggle=${this.handleChecklistCheck}
				@click=${stopEvent}
				@pointerdown=${stopEvent}></ui-check-button>
			<span class="task-card-check-label">${row.label}</span>
			<span class="task-card-check-share" ?hidden=${row.shareText === ''}>${row.shareText}</span>
		</li>`;
	}
	handleChecklistOpen(domEvent) {
		domEvent.stopPropagation();
		this.state.checklistOpen = this.state.checklistOpen !== true;
		this.emit('task-card:checklist-toggle', {
			id: itemKey(this.state),
			open: this.state.checklistOpen,
		});
	}
	handleChecklistCheck(domEvent, row) {
		domEvent.stopPropagation();
		if (this.editsRefused() || this.isEditing()) {
			return;
		}
		const current = this.rawChecklistItems();
		const next = setChecklistDone(current, row?.index, domEvent.detail?.data?.pressed === true);
		if (next === current) {
			return;
		}
		this.emitChecklist(next, current);
	}
	// The board writes the list and keeps the step for undo. current is already a copy of its own.
	emitChecklist(next, current) {
		this.emit('task-card:edit', {
			id: itemKey(this.state),
			field: this.checklistKey(),
			value: next,
			prior: current,
		});
	}
	// The add opens empty: ui-inplace writes this value into its input on open.
	handleChecklistAddClick(domEvent) {
		domEvent.stopPropagation();
		if (this.editsRefused() || this.isEditing()) {
			return;
		}
		const add = this.checklistAddEditor();
		if (!add) {
			return;
		}
		add.state.value = '';
		add.open();
	}
	handleChecklistAddSave(domEvent) {
		const raw = String(domEvent.detail?.data?.value ?? '').trim();
		const add = this.checklistAddEditor();
		if (add) {
			add.state.value = '';
		}
		if (this.editsRefused() || !raw) {
			return;
		}
		const current = this.rawChecklistItems();
		this.emitChecklist(appendChecklistItem(current, raw), current);
	}
	/**
	 * The checklist zone: its own bar filled by the checked shares, the
	 * done/total count, and a toggle that opens the items under it. The manual
	 * progress row stays its own zone below.
	 * @returns {Element|string} The zone, or an empty string.
	 */
	checklistZone() {
		if (this.checklistShown() !== true) {
			return '';
		}
		return this.htmlElement`<div class="task-card-checklist" data-direction="column" ?data-open=${this.checklistOpenNow}
			@dblclick=${stopEvent}>
			<div class="task-card-checklist-head" data-direction="row" data-align="center" data-gap="sm">
				<ui-icon class="task-card-checklist-icon" .state.name=${'list-checks'} .state.size=${'xs'}></ui-icon>
				<ui-progress-bar
					.state.value=${this.checklistPercentValue}
					.state.tone=${this.checklistTone}
					.state.size=${'sm'}
					.state.trackFit=${'fill'}
					.state.showValue=${false}
					.state.label=${''}
					.state.aria=${this.checklistAria}></ui-progress-bar>
				<span class="task-card-checklist-count" aria-hidden="true">${this.checklistCountText}</span>
				<span class="visually-hidden">${this.checklistSpokenText}</span>
				<ui-icon-button class="task-card-checklist-toggle"
					?hidden=${this.checklistFixed}
					.state.icon=${'chevron-down'}
					.state.size=${'xs'}
					.state.tooltip=${this.state.words.checklistItems}
					.state.expanded=${this.checklistExpandedText}
					@icon-button:click=${this.handleChecklistOpen}
					@click=${stopEvent}
					@pointerdown=${stopEvent}></ui-icon-button>
			</div>
			<div class="task-card-checklist-body" data-collapse data-collapse-fade ?data-open=${this.checklistOpenNow} ?inert=${this.checklistClosed}>
				<div data-collapse-inner>
					<div class="task-card-checklist-panel" data-direction="column" data-gap="xs">
						<ul class="task-card-checklist-items" data-direction="column" data-gap="xs">
							${this.list('checklistRows', this.checklistRow)}
						</ul>
						<ui-inplace class="task-card-checklist-add" #checkadd
							?hidden=${this.editsRefused}
							.state.display=${'plain'}
							.state.actions=${true}
							.state.saveOnBlur=${true}
							.state.disabled=${this.editsRefused}
							@inplace:save=${this.handleChecklistAddSave}
							@click=${this.handleChecklistAddClick}
							@pointerdown=${stopEvent}>
							<ui-button slot="display"
								.state.text=${this.state.words.addChecklistItem}
								.state.leadicon=${'plus'}
								.state.variant=${'ghost'}
								.state.tone=${'muted'}
								.state.size=${'xs'}></ui-button>
							<input
								dir=${this.fieldDir}
								aria-label=${this.state.words.addChecklistItem}
								placeholder=${this.state.words.addChecklistItem}>
						</ui-inplace>
					</div>
				</div>
			</div>
		</div>`;
	}
	render() {
		this.syncMetaFields();
		this.syncChecklistRows();
		this.html`
			<article class="task-card"
				data-direction="column"
				?data-disabled=${this.state.disabled}
				?data-done=${this.doneMark}
				?data-locked=${this.state.locked}
				?data-read-only=${this.state.readOnly}
				aria-selected=${this.state.selected === true ? 'true' : 'false'}
				@pointerdown=${this.handleFacePointerDown}
				@click=${this.handleFaceClick}>
				${this.edgeFace}
				${this.topStrip}
				<header #head class="task-card-head" dir=${this.stripDir} data-direction="row" data-wrap data-align="baseline" data-column-gap="sm" data-badge-placement=${this.state.badgePlacement}>
					${this.badgeFace}
					${this.titleFace}
				</header>
				${this.descriptionFace}
				${this.sourcesZone}
				${this.metaRow}
				${this.checklistZone}
				${this.progressZone}
				${this.extraZone}
				${this.footFace}
				${this.bottomStrip}
			</article>
		`;
	}
}
customElements.define('ui-task-card', UITaskCard);
