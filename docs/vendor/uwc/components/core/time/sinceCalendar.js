/*
	DESCRIPTION: The calendar distance between two instants on the local
	calendar, read with Date for an engine that has no Temporal. It takes the
	steps ZonedDateTime#until takes with largestUnit years, smallestUnit
	minutes and trunc rounding, so since.js reads the same parts on either
	path. since.js fetches this module only when Temporal is missing.
	── USAGE ────────────────────────────────────────────────────────────
	  calendarSince(earlierMs, laterMs) → { years, months, days, hours, minutes }
	─────────────────────────────────────────────────────────────────────
*/
import { daysInMonth } from './days.js';
import {
	DAY_MS,
	HOUR_MS,
	MINUTE_MS,
} from './instant.js';
const NO_DATE = {
	years: 0,
	months: 0,
	days: 0,
};
/**
 * The local wall date of an instant, and its wall time in ms from midnight.
 * @param {number} epochMs - Epoch milliseconds.
 * @returns {{year: number, month: number, day: number, time: number}} Month is 1 to 12.
 */
function wallOf(epochMs) {
	const stamp = new Date(epochMs);
	return {
		year: stamp.getFullYear(),
		month: stamp.getMonth() + 1,
		day: stamp.getDate(),
		time: (stamp.getHours() * HOUR_MS) + (stamp.getMinutes() * MINUTE_MS) + (stamp.getSeconds() * 1000) + stamp.getMilliseconds(),
	};
}
/**
 * A calendar date with an overflowing day carried into its month and year.
 * @param {number} year - Full year.
 * @param {number} month - 1 to 12.
 * @param {number} day - Any whole day, 0 and past the month's end included.
 * @returns {{year: number, month: number, day: number}} The balanced date.
 */
function calendarDay(year, month, day) {
	const stamp = new Date(0);
	stamp.setUTCFullYear(year, month - 1, day);
	return {
		year: stamp.getUTCFullYear(),
		month: stamp.getUTCMonth() + 1,
		day: stamp.getUTCDate(),
	};
}
/**
 * A year and an overflowing month carried into the year, with the day cut to
 * that month's last day: January 31 plus one month is February 28.
 * @param {number} year - Full year.
 * @param {number} month - 1 or more.
 * @param {number} day - Day of the month to keep.
 * @returns {{year: number, month: number, day: number}} The constrained date.
 */
function monthDay(year, month, day) {
	const carried = year + Math.floor((month - 1) / 12);
	const monthIndex = (month - 1) % 12;
	return {
		year: carried,
		month: monthIndex + 1,
		day: Math.min(day, daysInMonth(carried, monthIndex)),
	};
}
/**
 * Whole days from 1970-01-01 to a calendar date.
 * @param {{year: number, month: number, day: number}} date - Calendar date.
 * @returns {number} Day ordinal.
 */
function epochDay(date) {
	return new Date(0).setUTCFullYear(date.year, date.month - 1, date.day) / DAY_MS;
}
/**
 * The instant of a local wall date and time. A time the clock skips is read
 * with the offset before the change, and a time the clock repeats is its
 * first pass, as Temporal's compatible choice reads both.
 * @param {{year: number, month: number, day: number}} date - Calendar date.
 * @param {number} time - Wall time in ms from midnight.
 * @returns {number} Epoch milliseconds.
 */
function epochAt(date, time) {
	const stamp = new Date(date.year, date.month - 1, date.day, 0, 0, 0, time);
	if (date.year >= 0 && date.year < 100) {
		stamp.setFullYear(date.year, date.month - 1, date.day);
	}
	return stamp.getTime();
}
/**
 * A date plus whole years, months and days. The years and months land first,
 * with the day cut to the month's end, and the days follow.
 * @param {{year: number, month: number, day: number}} start - Calendar date.
 * @param {{years: number, months: number, days: number}} span - Whole units.
 * @returns {{year: number, month: number, day: number}} The date reached.
 */
function addDate(start, span) {
	const landed = monthDay(start.year + span.years, start.month + span.months, start.day);
	return calendarDay(landed.year, landed.month, landed.day + span.days);
}
/**
 * Whole years, months and days from one date to a date on or after it. A
 * month counts once its day of the month is reached, so January 31 to
 * February 28 is 28 days and a leap day reaches its year on March 1.
 * @param {{year: number, month: number, day: number}} one - Earlier date.
 * @param {{year: number, month: number, day: number}} two - Later date.
 * @returns {{years: number, months: number, days: number}} The distance.
 */
function dateUntil(one, two) {
	const dayAhead = one.day > two.day;
	const yearAhead = one.month > two.month || (one.month === two.month && dayAhead);
	const years = two.year - one.year - (yearAhead ? 1 : 0);
	const months = ((two.year - one.year - years) * 12) + (two.month - one.month) - (dayAhead ? 1 : 0);
	const anchor = monthDay(one.year + years, one.month + months, one.day);
	return {
		years,
		months,
		days: epochDay(two) - epochDay(anchor),
	};
}
/**
 * Elapsed time cut to whole minutes.
 * @param {number} timeMs - Milliseconds, 0 or more.
 * @returns {number} Milliseconds in whole minutes.
 */
function wholeMinutes(timeMs) {
	return timeMs - (timeMs % MINUTE_MS);
}
/**
 * The parts Temporal returns, with the time split into hours and minutes.
 * @param {{years: number, months: number, days: number}} span - Date units.
 * @param {number} timeMs - The time left over, in whole minutes.
 * @returns {{years: number, months: number, days: number, hours: number, minutes: number}} Parts.
 */
function partsOf(span, timeMs) {
	return {
		years: span.years,
		months: span.months,
		days: span.days,
		hours: Math.floor(timeMs / HOUR_MS),
		minutes: Math.floor((timeMs % HOUR_MS) / MINUTE_MS),
	};
}
/**
 * Carries a day that rounding added into a month, then a year, while the
 * instant reached is at or past where that larger unit ends. A carried unit
 * keeps no time, as Temporal's bubbling keeps none.
 * @param {{year: number, month: number, day: number, time: number}} start - Earlier wall reading.
 * @param {{years: number, months: number, days: number}} span - Date units with the added day.
 * @param {number} timeMs - The time past that day.
 * @param {number} reached - The instant the parts reach.
 * @returns {object} Parts.
 */
function carryUnits(start, span, timeMs, reached) {
	const nextMonth = {
		years: span.years,
		months: span.months + 1,
		days: 0,
	};
	if (reached < epochAt(addDate(start, nextMonth), start.time)) {
		return partsOf(span, timeMs);
	}
	const nextYear = {
		years: span.years + 1,
		months: 0,
		days: 0,
	};
	if (reached < epochAt(addDate(start, nextYear), start.time)) {
		return partsOf(nextMonth, 0);
	}
	return partsOf(nextYear, 0);
}
/**
 * Cuts the time to whole minutes. A time as long as the wall day it starts
 * on (a repeated hour can make it so) becomes one more day.
 * @param {{year: number, month: number, day: number, time: number}} start - Earlier wall reading.
 * @param {{years: number, months: number, days: number}} span - Date units.
 * @param {number} timeMs - Time past those units, 0 or more.
 * @returns {object} Parts.
 */
function roundTime(start, span, timeMs) {
	const anchor = addDate(start, span);
	const dayStart = epochAt(anchor, start.time);
	const dayEnd = epochAt(calendarDay(anchor.year, anchor.month, anchor.day + 1), start.time);
	const rounded = wholeMinutes(timeMs);
	const beyond = rounded - (dayEnd - dayStart);
	if (beyond >= 0) {
		const past = wholeMinutes(beyond);
		return carryUnits(start, {
			...span,
			days: span.days + 1,
		}, past, dayEnd + past);
	}
	return partsOf(span, rounded);
}
/**
 * Whole calendar units from one instant to a later one, in local time:
 * years, months and days on the calendar, then the hours and minutes left.
 * @param {number} earlierMs - Epoch milliseconds, the earlier instant.
 * @param {number} laterMs - Epoch milliseconds, at or after earlierMs.
 * @returns {{years: number, months: number, days: number, hours: number, minutes: number}} Parts.
 */
export function calendarSince(earlierMs, laterMs) {
	const start = wallOf(earlierMs);
	const end = wallOf(laterMs);
	if (start.year === end.year && start.month === end.month && start.day === end.day) {
		return roundTime(start, NO_DATE, laterMs - earlierMs);
	}
	let landing = end;
	let timeMs = -1;
	for (let correction = end.time < start.time ? 1 : 0; correction <= 2 && timeMs < 0; correction += 1) {
		landing = calendarDay(end.year, end.month, end.day - correction);
		timeMs = laterMs - epochAt(landing, start.time);
	}
	return roundTime(start, dateUntil(start, landing), timeMs);
}
