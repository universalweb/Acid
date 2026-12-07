/*
	DESCRIPTION: How long since an instant, or until one, in its largest whole
	unit on the local calendar: 5 months ago, in 3 days. A month is a calendar
	month and a day is a day on the wall clock, across a clock change too.
	Temporal counts the units where the engine has it. Elsewhere
	timeSinceReady() fetches the Date reading in sinceCalendar.js once, and
	until it lands timeSince returns null.
	── USAGE ────────────────────────────────────────────────────────────
	  await timeSinceReady();
	  timeSince(thenMs, nowMs) → { unit: 'month', amount: 5, sign: -1 }
	  formatTimeSince(thenMs, nowMs, 'short') → '5 mo. ago'
	  nextChangeMs(thenMs, nowMs) → ms until those words can change
	─────────────────────────────────────────────────────────────────────
*/
import { queueAsyncError } from '../utilities.js';
import { HOUR_MS, MINUTE_MS } from './instant.js';
const MAX_EPOCH_MS = 8.64e15;
const UNTIL_OPTIONS = {
	largestUnit: 'years',
	smallestUnit: 'minutes',
	roundingMode: 'trunc',
};
const STYLES = new Set([
	'long',
	'short',
	'narrow',
]);
const PHRASES = new Map();
const fallback = {
	since: null,
	loading: null,
};
/**
 * Keeps the Date reading once its module lands.
 * @param {object} loaded - The fetched sinceCalendar.js module.
 */
function keepFallback(loaded) {
	fallback.since = loaded.calendarSince;
}
/**
 * A failed fetch is reported and forgotten, so the next call fetches again.
 * @param {Error} error - Why the module did not load.
 */
function dropFallback(error) {
	fallback.loading = null;
	queueAsyncError(error);
}
/**
 * Whether timeSince can count calendar units yet. Temporal needs no wait.
 * Without it, the first call fetches sinceCalendar.js.
 * @returns {Promise<void>|undefined} undefined when it can count now, else a
 * promise that settles once it can. The promise never rejects.
 */
export function timeSinceReady() {
	if (globalThis.Temporal || fallback.since) {
		return undefined;
	}
	fallback.loading ??= import('./sinceCalendar.js').then(keepFallback, dropFallback);
	return fallback.loading;
}
/**
 * A whole epoch millisecond, or NaN for anything else.
 * @param {*} value - Epoch milliseconds.
 * @returns {number} The instant, or NaN.
 */
function instantOf(value) {
	if (Number.isFinite(value) && Math.abs(value) <= MAX_EPOCH_MS) {
		return Math.floor(value);
	}
	return Number.NaN;
}
/**
 * Years, months, days, hours and minutes from one instant to a later one,
 * in the local time zone.
 * @param {number} earlier - Epoch milliseconds.
 * @param {number} later - Epoch milliseconds, after earlier.
 * @returns {object|null} The parts, or null while no reading has loaded.
 */
function calendarParts(earlier, later) {
	const temporal = globalThis.Temporal;
	if (temporal) {
		const zone = temporal.Now.timeZoneId();
		const start = temporal.Instant.fromEpochMilliseconds(earlier).toZonedDateTimeISO(zone);
		const end = temporal.Instant.fromEpochMilliseconds(later).toZonedDateTimeISO(zone);
		return start.until(end, UNTIL_OPTIONS);
	}
	return fallback.since?.(earlier, later) ?? null;
}
/**
 * One distance in one unit.
 * @param {string} unit - An Intl.RelativeTimeFormat unit, or now.
 * @param {number} amount - Whole units.
 * @param {number} sign - -1 before now, 1 after, 0 for now.
 * @returns {{unit: string, amount: number, sign: number}} The reading.
 */
function reading(unit, amount, sign) {
	return {
		unit,
		amount,
		sign,
	};
}
/**
 * The largest unit with at least one whole step. Days from seven on read as
 * weeks, because a span under a month has no month to show.
 * @param {object} parts - Years, months, days, hours and minutes.
 * @param {number} sign - -1 before now, 1 after.
 * @returns {{unit: string, amount: number, sign: number}} The reading.
 */
function largestUnit(parts, sign) {
	if (parts.years > 0) {
		return reading('year', parts.years, sign);
	}
	if (parts.months > 0) {
		return reading('month', parts.months, sign);
	}
	if (parts.days >= 7) {
		return reading('week', Math.floor(parts.days / 7), sign);
	}
	if (parts.days > 0) {
		return reading('day', parts.days, sign);
	}
	if (parts.hours > 0) {
		return reading('hour', parts.hours, sign);
	}
	if (parts.minutes > 0) {
		return reading('minute', parts.minutes, sign);
	}
	return reading('now', 0, 0);
}
/**
 * How far an instant is from now, in its largest whole unit. Within a minute
 * either way it reads now. Units are cut, never rounded up: 1 hour 59
 * minutes is 1 hour.
 * @param {number} thenMs - Epoch milliseconds of the instant.
 * @param {number} nowMs - Epoch milliseconds of now.
 * @returns {{unit: string, amount: number, sign: number}|null} unit is year,
 * month, week, day, hour, minute or now; sign is -1 for the past and 1 for
 * the future. null for an instant that is not a finite epoch, or while
 * timeSinceReady() has not settled.
 */
export function timeSince(thenMs, nowMs) {
	const then = instantOf(thenMs);
	const now = instantOf(nowMs);
	if (Number.isNaN(then) || Number.isNaN(now)) {
		return null;
	}
	if (Math.abs(then - now) < MINUTE_MS) {
		return reading('now', 0, 0);
	}
	const parts = calendarParts(Math.min(then, now), Math.max(then, now));
	if (!parts) {
		return null;
	}
	return largestUnit(parts, Math.sign(then - now));
}
/**
 * The formatter and the word for now in one style, built once.
 * @param {string} style - long, short or narrow.
 * @returns {{format: Intl.RelativeTimeFormat, now: string}} The style's phrases.
 */
function phrasesFor(style) {
	let phrases = PHRASES.get(style);
	if (!phrases) {
		phrases = {
			format: new Intl.RelativeTimeFormat([], {
				numeric: 'always',
				style,
			}),
			now: new Intl.RelativeTimeFormat([], {
				numeric: 'auto',
				style,
			}).format(0, 'second'),
		};
		PHRASES.set(style, phrases);
	}
	return phrases;
}
/**
 * The words for timeSince in the runtime locale: 5 months ago, in 3 days, now.
 * The number is always written, so a day back is 1 day ago, never yesterday:
 * a count of whole days does not say which calendar day it was.
 * @param {number} thenMs - Epoch milliseconds of the instant.
 * @param {number} nowMs - Epoch milliseconds of now.
 * @param {string} [style] - long (5 months ago), short (5 mo. ago) or narrow
 * (5mo ago). Anything else is long.
 * @returns {string} The phrase, or '' when timeSince returns null.
 */
export function formatTimeSince(thenMs, nowMs, style = 'long') {
	const since = timeSince(thenMs, nowMs);
	if (!since) {
		return '';
	}
	const phrases = phrasesFor(STYLES.has(style) ? style : 'long');
	if (since.unit === 'now') {
		return phrases.now;
	}
	return phrases.format.format(since.sign * since.amount, since.unit);
}
/**
 * Milliseconds to the next whole step of a distance: 0 to 59999 past a
 * whole minute waits for the next one; ahead of the instant, the count
 * drops just past each whole step.
 * @param {number} distance - nowMs minus thenMs.
 * @param {number} stepMs - The step.
 * @returns {number} Milliseconds, at least 1.
 */
function untilStep(distance, stepMs) {
	if (distance >= 0) {
		return stepMs - (distance % stepMs);
	}
	return (-distance % stepMs) + 1;
}
/**
 * How long the words for an instant stay the same, so a live label knows
 * when to read again. Now and minutes change on the next whole minute of
 * the distance; hours and longer on the next whole hour, which is also
 * where a day, a month or a year turns.
 * @param {number} thenMs - Epoch milliseconds of the instant.
 * @param {number} nowMs - Epoch milliseconds of now.
 * @returns {number} Milliseconds, 1 to an hour. A minute while timeSince
 * returns null.
 */
export function nextChangeMs(thenMs, nowMs) {
	const since = timeSince(thenMs, nowMs);
	if (!since) {
		return MINUTE_MS;
	}
	const distance = Math.floor(nowMs) - Math.floor(thenMs);
	if (since.unit === 'now') {
		return MINUTE_MS - distance;
	}
	if (since.unit === 'minute') {
		return untilStep(distance, MINUTE_MS);
	}
	return untilStep(distance, HOUR_MS);
}
