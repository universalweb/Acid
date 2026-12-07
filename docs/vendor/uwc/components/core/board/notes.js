/*
 * Notes and progress reports on a lane board. The board, each lane, each row
 * and each card keep their own `notes` array. A note is text. A progress
 * report adds a title and may name the commits it covers. An entry is
 * { id, kind, author, time, text, title?, commits? }, and engram's own field
 * names read the same way (note or body for the text, createdAt or at for the
 * time, by for the author, ev 'progress' for the kind), so an engram feed needs
 * no adapter.
 * Every strip asks offersNotes whether to draw its notes tool and noteCount
 * for the count on its corner, and ui-task-notes paints its feed from
 * noteFeedItems: each day under a heading (Today, Yesterday, then the date)
 * with its count, and each entry with the full date it was written and a
 * badge, its own or its kind. An entry may carry badge and tone of its own.
 * For content richer than text, an entry's titleComponent and textComponent
 * are WebComponent classes that draw its title and its text in the feed, and
 * its authorComponent, or the feed's, draws its writer: a note's title, and
 * the writer in a progress report's line through the feed's byline class.
 *
 * Name: board/notes
 * Author: Thomas Marchi
 * Date: 2026-11-04
 */
import { blank, fillText, textOf } from '../format/text.js';
import { epochOf, startOfDay } from '../time/instant.js';
import { formatLocaleDay, formatLocaleStamp } from '../time/locale.js';
import {
	isArray, isPlainObject, isString, isWebComponentClass,
} from '../utilities.js';
import { unwrapBoardItem } from './items.js';
const EMPTY_NOTES = Object.freeze([]);
const NO_PARTS = Object.freeze({});
// What sits between the parts of a progress report's line: its date, its writer and its commits.
export const BYLINE_SEPARATOR = ' · ';
// The words a feed reads when the host passes none.
export const NOTE_WORDS = Object.freeze({
	noteLabel: 'Note',
	progressLabel: 'Progress',
	commitsCount: '{0} commits',
	commitCount: '1 commit',
	todayGroup: 'Today',
	yesterdayGroup: 'Yesterday',
	undatedGroup: 'No date',
});
/**
 * Whether an entry is a progress report rather than a note.
 * @param {object} entry - One entry of a notes array.
 * @returns {boolean} True for a progress report.
 */
export function isProgressNote(entry) {
	return entry?.kind === 'progress' || entry?.ev === 'progress';
}
/**
 * The entries a scope holds: the plain objects of its notes array.
 * @param {*} value - A scope's notes.
 * @returns {Array<object>} The entries, or an empty array.
 */
export function noteList(value) {
	if (!isArray(value) || value.length === 0) {
		return EMPTY_NOTES;
	}
	return value.filter(isPlainObject);
}
/**
 * How many entries a scope holds.
 * @param {*} value - A scope's notes.
 * @returns {number} The count.
 */
export function noteCount(value) {
	return noteList(value).length;
}
/**
 * A notes badge's words: the count, or '' while a scope has none.
 * @param {*} value - A scope's notes.
 * @returns {string} The count as text, or ''.
 */
export function noteBadge(value) {
	const count = noteCount(value);
	return count > 0 ? String(count) : '';
}
/**
 * An entry's text: text, else engram's note, else its body.
 * @param {object} entry - One entry.
 * @returns {string} The text, or ''.
 */
export function noteText(entry) {
	return textOf(entry?.text) || textOf(entry?.note) || textOf(entry?.body);
}
/**
 * Who wrote an entry: author, else engram's by.
 * @param {object} entry - One entry.
 * @returns {string} The name, or ''.
 */
export function noteAuthor(entry) {
	return textOf(entry?.author) || textOf(entry?.by);
}
/**
 * When an entry was written: time, else engram's createdAt, else its at.
 * @param {object} entry - One entry.
 * @returns {number} Epoch ms, or 0 when it names no time.
 */
export function noteTime(entry) {
	return epochOf(entry?.time) || epochOf(entry?.createdAt) || epochOf(entry?.at);
}
function commitName(commit) {
	if (isString(commit)) {
		return commit;
	}
	return textOf(commit?.id) || textOf(commit?.hash) || textOf(commit?.sha);
}
/**
 * The commits a progress report covers, as their ids. A commit is a string,
 * or an object with an id, a hash or a sha.
 * @param {object} entry - One entry.
 * @returns {Array<string>} The commit ids, blanks left out.
 */
export function noteCommits(entry) {
	const commits = entry?.commits;
	if (!isArray(commits)) {
		return [];
	}
	const ids = [];
	const count = commits.length;
	for (let index = 0; index < count; index += 1) {
		const commitId = commitName(commits[index]);
		if (blank(commitId)) {
			continue;
		}
		ids.push(commitId);
	}
	return ids;
}
/**
 * Whether a strip offers its notes tool. A viewer reads notes and writes
 * none, so a viewer is offered the tool only while there is something to read.
 * @param {*} show - The scope's showNotes flag; only false leaves the tool out.
 * @param {*} notes - The scope's notes.
 * @param {boolean} readOnly - Whether the scope takes no writes.
 * @returns {boolean} True when the strip draws the tool.
 */
export function offersNotes(show, notes, readOnly) {
	if (show === false) {
		return false;
	}
	return readOnly !== true || noteCount(notes) > 0;
}
/**
 * A new entry from a composer's draft. A progress report keeps its title.
 * The id is unique in its scope: the time it was written and its place.
 * @param {{kind?: string, title?: string, text?: string}} draft - What was written.
 * @param {string} author - Who wrote it.
 * @param {number} nowMs - When it was written.
 * @param {number} place - Its place in the scope's notes, from 1.
 * @returns {object} The entry.
 */
export function createNote(draft, author, nowMs, place) {
	const progress = draft?.kind === 'progress';
	const entry = {
		id: `note-${nowMs.toString(36)}-${place}`,
		kind: progress ? 'progress' : 'note',
		author: textOf(author),
		time: new Date(nowMs).toISOString(),
		text: textOf(draft?.text).trim(),
	};
	if (progress) {
		entry.title = textOf(draft?.title).trim();
	}
	return entry;
}
/**
 * Whether a draft can be posted: a note needs text, a progress report a
 * title as well.
 * @param {{kind?: string, title?: string, text?: string}} draft - What was written.
 * @returns {boolean} True when the draft is complete.
 */
export function noteDraftReady(draft) {
	if (textOf(draft?.text).trim() === '') {
		return false;
	}
	return draft?.kind !== 'progress' || textOf(draft?.title).trim() !== '';
}
function joinParts(parts) {
	return parts.filter(Boolean).join(BYLINE_SEPARATOR);
}
// The class that draws an entry's writer: its own, else the feed's, else none.
function writerClass(entry, parts) {
	if (isWebComponentClass(entry?.authorComponent)) {
		return entry.authorComponent;
	}
	return isWebComponentClass(parts.authorComponent) ? parts.authorComponent : null;
}
function newestFirst(left, right) {
	return right.at - left.at;
}
function commitsText(commits, words) {
	if (commits.length === 0) {
		return '';
	}
	if (commits.length === 1) {
		return words.commitCount;
	}
	return fillText(words.commitsCount, commits.length);
}
/**
 * One ui-timeline row. A note reads like a comment: who wrote it, then the
 * text. A progress report leads with its title. The time is the full date
 * the entry was written, and a progress report adds its author and its
 * commits there, with the commit ids in the marker's tooltip. The badge is
 * the entry's own, else its kind, and a label that already reads the kind
 * takes none. tone colours the marker and the badge: the entry's own, else
 * success for a progress report and neutral for a note. The row carries the
 * entry itself, so a title or a text component reads every field it holds,
 * and the entry's titleComponent and textComponent become the row's
 * labelComponent and descriptionComponent.
 * A writer class (the entry's authorComponent, else parts.authorComponent)
 * draws a named writer: a note's label, unless the entry names its own
 * titleComponent, and in a progress report's line, where parts.bylineComponent
 * becomes the row's timeComponent and draws the line from row.byline. With no
 * writer class the line stays the joined words.
 * @param {object} entry - One entry.
 * @param {number} place - Its place in the scope's notes.
 * @param {object} words - The feed's words.
 * @param {{authorComponent?: Function, bylineComponent?: Function}} [parts] - The feed's writer and byline classes.
 * @returns {object} The timeline row.
 */
export function noteFeedItem(entry, place, words, parts = NO_PARTS) {
	const at = noteTime(entry);
	const stamp = at > 0 ? formatLocaleStamp(at) : '';
	const author = noteAuthor(entry);
	const progress = isProgressNote(entry);
	const kindWord = progress ? words.progressLabel : words.noteLabel;
	const label = (progress ? textOf(entry?.title) : author) || kindWord;
	const writer = author === '' ? null : writerClass(entry, parts);
	const row = {
		id: textOf(entry?.id) || `note-${place}`,
		time: stamp,
		label,
		badge: textOf(entry?.badge) || (label === kindWord ? '' : kindWord),
		description: noteText(entry),
		icon: progress ? 'flag' : 'message-square',
		tone: textOf(entry?.tone) || (progress ? 'success' : 'neutral'),
		// The raw entry: a reactive proxy kept in a row would wrap again on every read.
		entry: unwrapBoardItem(entry),
	};
	if (isWebComponentClass(entry?.titleComponent)) {
		row.labelComponent = entry.titleComponent;
	} else if (!progress && writer) {
		row.labelComponent = writer;
	}
	if (isWebComponentClass(entry?.textComponent)) {
		row.descriptionComponent = entry.textComponent;
	}
	if (progress) {
		const commits = noteCommits(entry);
		const commitWords = commitsText(commits, words);
		row.time = joinParts([
			stamp, author, commitWords,
		]);
		row.tooltip = commits.join(', ');
		if (writer && isWebComponentClass(parts.bylineComponent)) {
			row.timeComponent = parts.bylineComponent;
			row.byline = {
				stamp,
				author,
				commits: commitWords,
				authorComponent: writer,
			};
		}
	}
	return row;
}
/*
 * The heading of the day an entry was written: Today, Yesterday, else the
 * date. An entry that names no time goes under the undated heading.
 */
function dayHeading(dayStart, words, nowMs) {
	if (dayStart === 0) {
		return words.undatedGroup;
	}
	const today = startOfDay(nowMs);
	if (dayStart === today) {
		return words.todayGroup;
	}
	if (dayStart === startOfDay(today - 1)) {
		return words.yesterdayGroup;
	}
	return formatLocaleDay(dayStart, nowMs);
}
/*
 * The rows under day headings. The entries arrive newest first, so a day's
 * entries sit together and the undated ones come last. Each heading counts
 * the entries under it.
 */
function dayRows(timed, words, nowMs, parts) {
	const rows = [];
	const count = timed.length;
	let day = -1;
	let heading = null;
	let dayCount = 0;
	for (let index = 0; index < count; index += 1) {
		const row = timed[index];
		const dayStart = row.at > 0 ? startOfDay(row.at) : 0;
		if (dayStart !== day) {
			heading = {
				id: `day-${dayStart}`,
				group: dayHeading(dayStart, words, nowMs),
				badge: '',
			};
			rows.push(heading);
			day = dayStart;
			dayCount = 0;
		}
		dayCount += 1;
		heading.badge = String(dayCount);
		rows.push(noteFeedItem(row.entry, row.place, words, parts));
	}
	return rows;
}
/**
 * A scope's feed as ui-timeline rows, newest first. Entries with no time
 * keep their order after the timed ones. groupBy 'day', the default, heads
 * each day's entries with a { id, group, badge } row that names the day and
 * counts its entries; 'none' lists the entries alone.
 * @param {*} notes - The scope's notes.
 * @param {object} [words] - The feed's words over NOTE_WORDS.
 * @param {number} [nowMs] - The current time, for Today and Yesterday. Defaults to Date.now().
 * @param {string} [groupBy] - 'day' or 'none'.
 * @param {{authorComponent?: Function, bylineComponent?: Function}} [parts] - The feed's writer and byline classes (noteFeedItem).
 * @returns {Array<object>} The rows.
 */
export function noteFeedItems(notes, words = NOTE_WORDS, nowMs = Date.now(), groupBy = 'day', parts = NO_PARTS) {
	const entries = noteList(notes);
	const timed = [];
	const count = entries.length;
	for (let index = 0; index < count; index += 1) {
		timed.push({
			at: noteTime(entries[index]),
			entry: entries[index],
			place: index + 1,
		});
	}
	timed.sort(newestFirst);
	if (groupBy !== 'none') {
		return dayRows(timed, words, nowMs, parts);
	}
	const rows = [];
	for (let index = 0; index < count; index += 1) {
		const row = timed[index];
		rows.push(noteFeedItem(row.entry, row.place, words, parts));
	}
	return rows;
}
