/*
	DESCRIPTION: Locale labels shared by message clocks and session stamps.
	A missing or invalid instant is an empty string, so the caller can hide
	the <time> without a second guard.
	── USAGE ────────────────────────────────────────────────────────────
	  formatLocaleTime(epochMs) → hour and minute
	  formatLocaleStamp(epochMs) → medium date and short time
	  formatLocaleStamp(epochMs, 'full') → weekday, day, month, year and short time
	  formatLocaleAge(epochMs, nowMs) → Now, 12m, 5h, 3d, then the day
	  formatLocaleDay(value, nowMs) → day and month, year when it is not this one
	  formatLocaleSpan(milliseconds, 'hours') → 2h 13m, 3m 20s, 0s
	─────────────────────────────────────────────────────────────────────
*/
import {
	DAY_MS,
	HOUR_MS,
	MINUTE_MS,
} from './instant.js';
const WEEK_MS = 7 * DAY_MS;
const SECOND_MS = 1000;
// The units a span is written in, largest first, and the length of each.
const SPAN_UNITS = [
	'days',
	'hours',
	'minutes',
	'seconds',
];
const SPAN_UNIT_MS = [
	DAY_MS,
	HOUR_MS,
	MINUTE_MS,
	SECOND_MS,
];
const SPAN_FORMAT = new Intl.DurationFormat(undefined, {
	style: 'narrow',
});
// One format per smallest unit, built on first use.
const SPAN_FLOOR_FORMATS = new Map();
const DAY_LABEL = new Intl.DateTimeFormat([], {
	day: 'numeric',
	month: 'short',
});
const YEAR_LABEL = new Intl.DateTimeFormat([], {
	day: 'numeric',
	month: 'short',
	year: 'numeric',
});
/**
 * Hour and minute in the runtime locale. A falsy value (including 0) and
 * an invalid date are empty. A negative epoch is still a clock.
 * Named apart from media formatClock, which is a duration.
 * @param {*} value - Epoch ms, date string, or Date.
 * @returns {string} Clock label, or ''.
 */
export function formatLocaleTime(value) {
	if (!value) {
		return '';
	}
	const stamp = new Date(value);
	if (Number.isNaN(stamp.getTime())) {
		return '';
	}
	return stamp.toLocaleTimeString([], {
		hour: '2-digit',
		minute: '2-digit',
	});
}
/**
 * A date and a short time: the medium date by default, or full, which
 * names the weekday and the month. Non-finite and ≤ 0 are empty, matching
 * a session envelope whose time was never set.
 * @param {*} epochMs - Epoch milliseconds.
 * @param {string} [dateStyle] - An Intl dateStyle: medium, or full.
 * @returns {string} Stamp label, or ''.
 */
export function formatLocaleStamp(epochMs, dateStyle = 'medium') {
	const value = Number(epochMs);
	if (!Number.isFinite(value) || value <= 0) {
		return '';
	}
	const stamp = new Date(value);
	if (Number.isNaN(stamp.getTime())) {
		return '';
	}
	return stamp.toLocaleString([], {
		dateStyle,
		timeStyle: 'short',
	});
}
/**
 * Day and month in the runtime locale, with the year once it is not this
 * one. A missing or invalid instant is empty.
 * @param {*} value - Epoch ms, a Date, or a date string.
 * @param {number} [nowMs] - The current time. Defaults to Date.now().
 * @returns {string} Day label, or ''.
 */
export function formatLocaleDay(value, nowMs = Date.now()) {
	if (!value) {
		return '';
	}
	const written = new Date(value);
	if (Number.isNaN(written.getTime())) {
		return '';
	}
	const now = Number(nowMs);
	if (!Number.isFinite(now)) {
		return '';
	}
	if (written.getFullYear() === new Date(now).getFullYear()) {
		return DAY_LABEL.format(written);
	}
	return YEAR_LABEL.format(written);
}
/**
 * How long ago an instant was, in the fewest characters: Now, 12m, 5h, 3d,
 * then the day and month, with the year once it is not this one. An instant
 * ahead of now reads Now, so a clock a little behind the server's shows no
 * negative age. Non-finite and ≤ 0 are empty, as formatLocaleStamp is.
 * @param {*} epochMs - Epoch milliseconds.
 * @param {number} [nowMs] - The current time. Defaults to Date.now().
 * @returns {string} Age label, or ''.
 */
export function formatLocaleAge(epochMs, nowMs = Date.now()) {
	const value = Number(epochMs);
	if (!Number.isFinite(value) || value <= 0) {
		return '';
	}
	const age = Number(nowMs) - value;
	if (!Number.isFinite(age)) {
		return '';
	}
	if (age < MINUTE_MS) {
		return 'Now';
	}
	if (age < HOUR_MS) {
		return `${Math.floor(age / MINUTE_MS)}m`;
	}
	if (age < DAY_MS) {
		return `${Math.floor(age / HOUR_MS)}h`;
	}
	if (age < WEEK_MS) {
		return `${Math.floor(age / DAY_MS)}d`;
	}
	return formatLocaleDay(value, nowMs);
}
/**
 * The DurationFormat that writes a span's smallest unit even at 0, so a span
 * under it reads 0s or 0m, never ''. Narrow style drops a zero unit.
 * @param {string} unit - days, hours, minutes or seconds.
 * @returns {Intl.DurationFormat} The format.
 */
function spanFloorFormat(unit) {
	let format = SPAN_FLOOR_FORMATS.get(unit);
	if (!format) {
		format = new Intl.DurationFormat(undefined, {
			style: 'narrow',
			[`${unit}Display`]: 'always',
		});
		SPAN_FLOOR_FORMATS.set(unit, format);
	}
	return format;
}
/**
 * A span of time in its two largest units, narrow, in the runtime locale:
 * 2d 4h, 3h 20m, 45s. Units are cut, never rounded up. The largest unit holds
 * all the time above it, so 30 hours with hours largest reads 30h, and a span
 * under the smallest unit reads 0 of it.
 * @param {number} milliseconds - The span.
 * @param {string} [largest] - days, hours, minutes or seconds.
 * @param {string} [smallest] - days, hours, minutes or seconds, not above largest.
 * @returns {string} The span, or '' when milliseconds is not a finite number.
 */
export function formatLocaleSpan(milliseconds, largest = 'days', smallest = 'seconds') {
	if (!Number.isFinite(milliseconds)) {
		return '';
	}
	const first = SPAN_UNITS.indexOf(largest);
	const last = SPAN_UNITS.indexOf(smallest);
	let rest = Math.max(0, Math.floor(milliseconds));
	for (let index = first; index <= last; index += 1) {
		const amount = Math.floor(rest / SPAN_UNIT_MS[index]);
		rest -= amount * SPAN_UNIT_MS[index];
		if (amount > 0) {
			const parts = {
				[SPAN_UNITS[index]]: amount,
			};
			if (index < last) {
				parts[SPAN_UNITS[index + 1]] = Math.floor(rest / SPAN_UNIT_MS[index + 1]);
			}
			return SPAN_FORMAT.format(parts);
		}
	}
	return spanFloorFormat(smallest).format({
		[smallest]: 0,
	});
}
