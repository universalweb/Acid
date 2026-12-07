/*
 * When a board, a lane or a card was made. Each keeps createdAt, an ISO
 * time, and may name createdBy, who made it. The board stamps the lanes and
 * the cards it adds; a record a host hands in keeps its own date, or names
 * none and shows none. A strip's calendar tool names the full date, and the
 * board opens the details in a popover beside the tool.
 *
 * Name: board/created
 * Author: Thomas Marchi
 * Date: 2026-11-05
 */
import { fillText, textOf } from '../format/text.js';
import { epochOf } from '../time/instant.js';
import { formatLocaleStamp } from '../time/locale.js';
import { hasValue } from '../utilities.js';
// The words a created date reads, by key. A host renames any of them through its strings.
export const CREATED_WORDS = Object.freeze({
	fieldCreated: 'Created',
	createdOn: 'Created {0}',
	createdBy: 'By {0}',
});
/**
 * Stamp a record made now with the time, unless it already names one.
 * @param {object} record - The new lane or card, before it is added.
 * @param {number} nowMs - When it was made, in epoch ms.
 * @returns {object} The record.
 */
export function stampCreated(record, nowMs) {
	if (hasValue(record.createdAt) && record.createdAt !== '') {
		return record;
	}
	record.createdAt = new Date(nowMs).toISOString();
	return record;
}
/**
 * When a record was made.
 * @param {object} record - A board's state, a lane or a card.
 * @returns {number} Epoch ms, or 0 when it names no time.
 */
export function createdTime(record) {
	return epochOf(record?.createdAt);
}
/**
 * The full date a record was made: the medium date and the short time.
 * @param {object} record - A board's state, a lane or a card.
 * @returns {string} The date, or '' when the record names no time.
 */
export function createdStamp(record) {
	return formatLocaleStamp(createdTime(record));
}
/**
 * A calendar tool's name: the words with the full date.
 * @param {object} record - A board's state, a lane or a card.
 * @param {object} words - Words that hold the CREATED_WORDS keys.
 * @returns {string} The name, or '' when the record names no time.
 */
export function createdTip(record, words) {
	const stamp = createdStamp(record);
	if (stamp === '') {
		return '';
	}
	return fillText(words.createdOn, stamp);
}
/**
 * When a record was made, as an ISO time for a <time> element's datetime.
 * @param {object} record - A board's state, a lane or a card.
 * @returns {string} The ISO time, or '' when the record names no time.
 */
export function createdIso(record) {
	const at = createdTime(record);
	return at > 0 ? new Date(at).toISOString() : '';
}
/**
 * What the created popover shows of a record: the time as ISO for a
 * <time> element, the medium date with the short time, and who made it.
 * @param {object} record - A board's state, a lane or a card.
 * @param {object} words - Words that hold the CREATED_WORDS keys.
 * @returns {{iso: string, stamp: string, by: string}} The details, each '' when the record does not name it.
 */
export function createdDetails(record, words) {
	const author = textOf(record?.createdBy).trim();
	return {
		iso: createdIso(record),
		stamp: createdStamp(record),
		by: author === '' ? '' : fillText(words.createdBy, author),
	};
}
