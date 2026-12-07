/*
	Instants as epoch milliseconds. A host hands a time as a number, a Date,
	or a date string, and epochOf reads every one of those. 0 means no time,
	which is how formatLocaleStamp (locale.js) reads it. A local calendar
	day is parseIsoDate (format.js), never this: Date.parse reads a bare
	'YYYY-MM-DD' as UTC midnight.
*/
import { isDate, isString } from '../utilities.js';
/*
	Elapsed time in milliseconds. A day on the wall clock is not DAY_MS long
	across a clock change: count calendar days with days.js.
*/
export const MINUTE_MS = 60 * 1000;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;
/**
 * Epoch milliseconds from a finite number, a Date, or a date string.
 * @param {*} value - The time a host handed over.
 * @returns {number} The instant in ms, or 0 when there is none.
 */
export function epochOf(value) {
	if (isDate(value)) {
		const time = value.getTime();
		return Number.isFinite(time) ? time : 0;
	}
	if (Number.isFinite(value)) {
		return value;
	}
	if (isString(value) && value.trim() !== '') {
		const parsed = Date.parse(value);
		return Number.isFinite(parsed) ? parsed : 0;
	}
	return 0;
}
/**
 * Local midnight of the calendar day an instant falls in. The day before
 * is startOfDay(startOfDay(epochMs) - 1), which holds across a clock change.
 * @param {number} epochMs - Epoch milliseconds.
 * @returns {number} The day's start in epoch ms.
 */
export function startOfDay(epochMs) {
	const date = new Date(epochMs);
	date.setHours(0, 0, 0, 0);
	return date.getTime();
}
