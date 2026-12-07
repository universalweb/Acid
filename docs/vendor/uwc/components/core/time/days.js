/*
	DESCRIPTION: Calendar-day arithmetic on ISO `YYYY-MM-DD` days, in local
	time. A day steps through Date#setDate and days are counted on UTC day
	ordinals, so a daylight-saving change never yields a 23- or 25-hour day.
	── USAGE ────────────────────────────────────────────────────────────
	  addIsoDays('2026-08-31', 1) === '2026-09-01'
	  daysBetween('2026-08-22', '2026-08-29') === 7
	  weekdayOffset(0, 1) === 6
	  daysInMonth(2026, 1) === 28
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-10-02
*/
import { formatIsoDate, parseIsoDate } from './format.js';
import { DAY_MS } from './instant.js';
/**
 * Advance an ISO day by `amount` calendar days via Date#setDate.
 * @param {string} iso - YYYY-MM-DD.
 * @param {number} amount - Signed day delta.
 * @returns {string} Advanced ISO day, or '' if `iso` is invalid.
 */
export function addIsoDays(iso, amount) {
	const stamp = parseIsoDate(iso);
	if (!Number.isFinite(stamp.getTime())) {
		return '';
	}
	stamp.setDate(stamp.getDate() + amount);
	return formatIsoDate(stamp);
}
/**
 * Whole calendar days from `fromIso` to `toIso` (negative if to < from).
 * Uses UTC date ordinals so DST cannot yield 23/25h.
 * @param {string} fromIso - Start day.
 * @param {string} toIso - End day.
 * @returns {number} Day delta, or NaN when either day is invalid.
 */
export function daysBetween(fromIso, toIso) {
	const from = parseIsoDate(fromIso);
	const to = parseIsoDate(toIso);
	if (!Number.isFinite(from.getTime()) || !Number.isFinite(to.getTime())) {
		return Number.NaN;
	}
	const fromUtc = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
	const toUtc = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
	return Math.round((toUtc - fromUtc) / DAY_MS);
}
/**
 * Where a weekday falls inside a week that starts on `weekStart`. The caller
 * reads the weekday in its own frame, local getDay or UTC getUTCDay.
 * @param {number} weekday - 0 (Sunday) to 6 (Saturday).
 * @param {number} weekStart - The week's first weekday, 0 to 6.
 * @returns {number} 0 to 6; 0 is the week's first day.
 */
export function weekdayOffset(weekday, weekStart) {
	return (((weekday - weekStart) % 7) + 7) % 7;
}
/**
 * Days in a local calendar month.
 * @param {number} year - Full year.
 * @param {number} monthIndex - 0 (January) to 11.
 * @returns {number} 28 to 31.
 */
export function daysInMonth(year, monthIndex) {
	return new Date(year, monthIndex + 1, 0).getDate();
}
