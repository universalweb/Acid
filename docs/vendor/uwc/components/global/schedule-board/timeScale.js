/*
	DESCRIPTION: The time axis of ui-schedule-board. A window's minutes count
	from midnight of its first day `from`, so a minute past 1440 falls on a
	later day; `anchor` is the day an undated assignment belongs to. The hour
	and day views cover part of one day, the week and month views whole days
	from midnight. The axis maps minutes to a share of the canvas and back,
	snaps a dragged start, and lays out the header ticks.
	── USAGE ────────────────────────────────────────────────────────────
	  const frame = dayFrame('2026-08-22', 480, 1080);
	  dayOffset('2026-08-23', frame) === 1
	  dayAndClock(1500) → { day: 1, clock: 60 }
	  weekFrame('2026-08-26', 1).from === '2026-08-24'
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-10-02
*/
import {
	addIsoDays,
	daysBetween,
	daysInMonth,
	weekdayOffset,
} from 'uwc/core/time/days.js';
import {
	formatIsoDate,
	formatTime,
	parseIsoDate,
	parseTime,
} from 'uwc/core/time/format.js';
import { MINUTES_PER_DAY, snapTo } from 'uwc/core/time/interval.js';
/* A weekday's short name in the reader's locale; the day of the month follows it. */
const WEEKDAY_NAME = new Intl.DateTimeFormat(undefined, {
	weekday: 'short',
});
/* The toolbar names a day in full, a week by its first and last day, and a month by name. */
const DAY_TITLE = new Intl.DateTimeFormat(undefined, {
	weekday: 'long',
	day: 'numeric',
	month: 'long',
	year: 'numeric',
});
const WEEK_TITLE = new Intl.DateTimeFormat(undefined, {
	day: 'numeric',
	month: 'short',
	year: 'numeric',
});
const MONTH_TITLE = new Intl.DateTimeFormat(undefined, {
	month: 'long',
	year: 'numeric',
});
/**
 * How a view draws its axis: the minutes between grid lines; the shortest
 * extent a block paints, which is also the room it holds when tracks are
 * counted; whether drags snap and the header labels go by whole days; and
 * whether a day label names its weekday.
 * @param {string} view - 'hour', 'day', 'week' or 'month'.
 * @param {number} step - Minutes between grid lines in the hour and day views.
 * @returns {{gridStep: number, minSpan: number, byDay: boolean, weekdays: boolean}} Scale.
 */
export function scaleForView(view, step) {
	switch (view) {
		case 'week': {
			return {
				gridStep: 360,
				minSpan: 240,
				byDay: true,
				weekdays: true,
			};
		}
		case 'month': {
			return {
				gridStep: MINUTES_PER_DAY,
				minSpan: 720,
				byDay: true,
				weekdays: false,
			};
		}
		default: {
			return {
				gridStep: step,
				minSpan: 15,
				byDay: false,
				weekdays: false,
			};
		}
	}
}
/**
 * Day window in minutes. Inverted or invalid end snaps to 1440.
 * @param {string|number} start - Clock or minutes.
 * @param {string|number} end - Clock or minutes.
 * @returns {{start: number, end: number, span: number}} Window.
 */
export function dayWindow(start, end) {
	const from = parseTime(start);
	const to = parseTime(end);
	const windowStart = Number.isFinite(from) ? from : 0;
	let windowEnd = Number.isFinite(to) ? to : MINUTES_PER_DAY;
	if (windowEnd <= windowStart) {
		windowEnd = MINUTES_PER_DAY;
	}
	return {
		start: windowStart,
		end: windowEnd,
		span: windowEnd - windowStart,
	};
}
/**
 * A window over one day, from minute `start` to `end` of `day`, which is also
 * where undated assignments sit. A span of 0 or less shows nothing.
 * @param {string} day - ISO day; empty measures every block from its own midnight.
 * @param {number} start - First minute.
 * @param {number} end - Minute after the last.
 * @returns {{from: string, anchor: string, start: number, end: number, span: number}} Window.
 */
export function dayFrame(day, start, end) {
	return {
		from: day || '',
		anchor: day || '',
		start,
		end,
		span: end - start,
	};
}
/**
 * A window over whole days, from midnight of `from`.
 * @param {string} from - First ISO day.
 * @param {number} days - How many days.
 * @param {string} anchor - Where undated assignments sit.
 * @returns {{from: string, anchor: string, start: number, end: number, span: number}} Window.
 */
export function daysFrame(from, days, anchor) {
	const end = days * MINUTES_PER_DAY;
	return {
		from,
		anchor,
		start: 0,
		end,
		span: end,
	};
}
/**
 * The first day of the week that holds `day`.
 * @param {string} day - ISO day.
 * @param {number} weekStart - The week's first weekday, 0 (Sunday) to 6.
 * @returns {string} ISO day, or '' when `day` is invalid.
 */
export function startOfWeek(day, weekStart) {
	const stamp = parseIsoDate(day);
	if (!Number.isFinite(stamp.getTime())) {
		return '';
	}
	return addIsoDays(day, -weekdayOffset(stamp.getDay(), weekStart));
}
/**
 * The seven days of the week that holds `day`; undated assignments sit on `day`.
 * @param {string} day - ISO day.
 * @param {number} weekStart - The week's first weekday, 0 (Sunday) to 6.
 * @returns {{from: string, anchor: string, start: number, end: number, span: number}} Window.
 */
export function weekFrame(day, weekStart) {
	return daysFrame(startOfWeek(day, weekStart), 7, day);
}
/**
 * The days of the calendar month that holds `day`; undated assignments sit on `day`.
 * @param {string} day - ISO day.
 * @returns {{from: string, anchor: string, start: number, end: number, span: number}} Window; one unanchored day when `day` is invalid.
 */
export function monthFrame(day) {
	const stamp = parseIsoDate(day);
	if (!Number.isFinite(stamp.getTime())) {
		return daysFrame('', 1, '');
	}
	const year = stamp.getFullYear();
	const month = stamp.getMonth();
	return daysFrame(formatIsoDate(year, month, 1), daysInMonth(year, month), day);
}
/**
 * Whole days a window reaches into.
 * @param {{end: number}} frame - Window.
 * @returns {number} At least 1.
 */
export function frameDays(frame) {
	const days = Math.ceil(frame.end / MINUTES_PER_DAY);
	return days > 0 ? days : 1;
}
/**
 * The last day a window reaches into.
 * @param {{from: string, end: number}} frame - Window.
 * @returns {string} ISO day; '' for a window with no first day.
 */
export function lastDayOf(frame) {
	return addIsoDays(frame.from, frameDays(frame) - 1);
}
/**
 * Whether a window shows any of `day`.
 * @param {{from: string, end: number}} frame - Window.
 * @param {string} day - ISO day.
 * @returns {boolean} False for a window with no first day, or an invalid `day`.
 */
export function frameHolds(frame, day) {
	const offset = daysBetween(frame.from, day);
	return offset >= 0 && offset < frameDays(frame);
}
/**
 * The same day of the month `amount` months on, or that month's last day when
 * it is shorter.
 * @param {string} day - ISO day.
 * @param {number} amount - Signed month delta.
 * @returns {string} ISO day, or '' when `day` is invalid.
 */
export function addIsoMonths(day, amount) {
	const stamp = parseIsoDate(day);
	if (!Number.isFinite(stamp.getTime())) {
		return '';
	}
	const first = new Date(stamp.getFullYear(), stamp.getMonth() + amount, 1);
	const year = first.getFullYear();
	const month = first.getMonth();
	return formatIsoDate(year, month, Math.min(stamp.getDate(), daysInMonth(year, month)));
}
/**
 * The day the toolbar's arrows move `day` to: a week per step in the week
 * view, a month in the month view, a day otherwise.
 * @param {string} view - 'hour', 'day', 'week' or 'month'.
 * @param {string} day - ISO day.
 * @param {number} steps - Signed number of steps.
 * @returns {string} ISO day, or '' when `day` is invalid.
 */
export function stepDay(view, day, steps) {
	switch (view) {
		case 'week': {
			return addIsoDays(day, steps * 7);
		}
		case 'month': {
			return addIsoMonths(day, steps);
		}
		default: {
			return addIsoDays(day, steps);
		}
	}
}
/**
 * Whole days from a window's first day to `day`; an empty `day` is the
 * window's anchor.
 * @param {string} day - ISO day.
 * @param {{from?: string, anchor?: string}} [frame] - Window.
 * @returns {number} Days; 0 without a frame or when either day is invalid.
 */
export function dayOffset(day, frame) {
	if (!frame?.from) {
		return 0;
	}
	const days = daysBetween(frame.from, day || frame.anchor);
	return Number.isFinite(days) ? days : 0;
}
/**
 * Split a minute on a window's axis into its day and its clock on that day.
 * @param {number} minutes - Minutes from midnight of the window's first day.
 * @returns {{day: number, clock: number}} Day index and minutes from that day's midnight.
 */
export function dayAndClock(minutes) {
	const day = Math.floor(minutes / MINUTES_PER_DAY);
	return {
		day,
		clock: minutes - (day * MINUTES_PER_DAY),
	};
}
/**
 * The midnight that ends the day a minute falls on. A block's end clock is a
 * time of its own day, so nothing may end past it.
 * @param {number} minutes - Minutes on the window's axis.
 * @returns {number} That day's end, on the same axis.
 */
export function endOfDay(minutes) {
	return (dayAndClock(minutes).day + 1) * MINUTES_PER_DAY;
}
/**
 * Percent offset of a minute mark inside a window. 0 when span is not positive.
 * @param {number} value - Minutes on the window's axis.
 * @param {number} windowStart - Window start minutes.
 * @param {number} windowSpan - Window length.
 * @returns {number} Percent in `[0, …]`.
 */
export function timePercent(value, windowStart, windowSpan) {
	if (!(windowSpan > 0) || !Number.isFinite(value)) {
		return 0;
	}
	return ((value - windowStart) / windowSpan) * 100;
}
/**
 * Minute mark for a 0–1 position along a window.
 * @param {number} ratio - Fraction of the canvas (may be outside 0–1).
 * @param {number} windowStart - Window start minutes.
 * @param {number} windowSpan - Window length.
 * @returns {number} Minutes on the window's axis.
 */
export function minutesFromRatio(ratio, windowStart, windowSpan) {
	if (!(windowSpan > 0) || !Number.isFinite(ratio)) {
		return windowStart;
	}
	let clamped = ratio;
	if (ratio < 0) {
		clamped = 0;
	} else if (ratio > 1) {
		clamped = 1;
	}
	return windowStart + (clamped * windowSpan);
}
/**
 * Snap a start instant onto the grid and keep the block inside the window.
 * @param {number} minutes - Unsnapped start.
 * @param {number} stepMinutes - Grid size (`snapTo`).
 * @param {number} windowStart - Window start.
 * @param {number} windowEnd - Window end.
 * @param {number} duration - Block length (end − start).
 * @returns {number} Snapped start.
 */
export function snapStart(minutes, stepMinutes, windowStart, windowEnd, duration) {
	const snapped = snapTo(minutes, stepMinutes);
	const span = duration > 0 ? duration : 0;
	const maxStart = windowEnd - span;
	const high = maxStart >= windowStart ? maxStart : windowStart;
	if (!Number.isFinite(snapped)) {
		return windowStart;
	}
	if (snapped < windowStart) {
		return windowStart;
	}
	if (snapped > high) {
		return high;
	}
	return snapped;
}
/**
 * The next grid line from `minutes` in `direction`. A start on a line moves a
 * whole step; a start between lines moves to the nearer line that way.
 * @param {number} minutes - Start on the window's axis.
 * @param {number} direction - 1 for later, -1 for earlier.
 * @param {number} step - Grid size in minutes.
 * @returns {number} Minutes on the same axis.
 */
export function nextGridLine(minutes, direction, step) {
	if (direction > 0) {
		return (Math.floor(minutes / step) + 1) * step;
	}
	return (Math.ceil(minutes / step) - 1) * step;
}
/**
 * Snap a start to whole days and keep its time of day: it lands on
 * `day × 1440 + clock` for the day nearest `minutes` among the days on which
 * the block still ends inside the window.
 * @param {number} minutes - Unsnapped start on the window's axis.
 * @param {number} clock - The block's start, in minutes of its own day.
 * @param {number} windowStart - Window start.
 * @param {number} windowEnd - Window end.
 * @param {number} duration - Block length (end − start).
 * @returns {number} Snapped start.
 */
export function snapDayStart(minutes, clock, windowStart, windowEnd, duration) {
	const span = duration > 0 ? duration : 0;
	const firstDay = Math.ceil((windowStart - clock) / MINUTES_PER_DAY);
	const lastDay = Math.max(firstDay, Math.floor((windowEnd - span - clock) / MINUTES_PER_DAY));
	const nearest = snapTo(minutes - clock, MINUTES_PER_DAY) / MINUTES_PER_DAY;
	if (!Number.isFinite(nearest)) {
		return (firstDay * MINUTES_PER_DAY) + clock;
	}
	return (Math.min(Math.max(nearest, firstDay), lastDay) * MINUTES_PER_DAY) + clock;
}
/**
 * Minutes from a window's start to its first multiple of `step`, so ticks and
 * grid lines sit on the clock however the window starts.
 * @param {number} windowStart - Start minutes, not negative.
 * @param {number} step - Grid size in minutes.
 * @returns {number} Offset in `[0, step)`; 0 when step is not positive.
 */
export function firstTickOffset(windowStart, step) {
	if (!(step > 0) || !Number.isFinite(windowStart)) {
		return 0;
	}
	const past = windowStart % step;
	return past === 0 ? 0 : step - past;
}
/**
 * Tick marks on every multiple of `step` minutes inside the window, both ends
 * included. A window that starts between multiples ticks from the next one.
 * @param {number} windowStart - Start minutes.
 * @param {number} windowEnd - End minutes.
 * @param {number} step - Grid size in minutes.
 * @returns {Array<{id: string, label: string, start: number, percent: number}>} Ticks.
 */
export function ticksForWindow(windowStart, windowEnd, step) {
	const ticks = [];
	const span = windowEnd - windowStart;
	if (!(span > 0) || !(step > 0)) {
		return ticks;
	}
	for (let minute = windowStart + firstTickOffset(windowStart, step); minute <= windowEnd; minute += step) {
		ticks.push({
			id: `t${minute}`,
			label: formatTime(minute),
			start: minute,
			percent: timePercent(minute, windowStart, span),
		});
	}
	return ticks;
}
/**
 * A day's label: its weekday and date ('Mon 24'), or the date alone ('24').
 * @param {string} day - ISO day.
 * @param {boolean} weekday - Whether to name the weekday.
 * @returns {string} Label; '' when `day` is invalid.
 */
export function dayLabel(day, weekday) {
	const stamp = parseIsoDate(day);
	if (!Number.isFinite(stamp.getTime())) {
		return '';
	}
	const date = String(stamp.getDate());
	return weekday ? `${WEEKDAY_NAME.format(stamp)} ${date}` : date;
}
/**
 * The range a view shows, as the toolbar names it: the day in full in the hour
 * and day views, the first and last day in the week view, and the month.
 * @param {string} view - 'hour', 'day', 'week' or 'month'.
 * @param {{from: string, end: number}} frame - The window shown.
 * @returns {string} Label in the reader's locale; '' for a window with no first day.
 */
export function rangeLabel(view, frame) {
	const first = parseIsoDate(frame.from);
	if (!Number.isFinite(first.getTime())) {
		return '';
	}
	switch (view) {
		case 'week': {
			return WEEK_TITLE.formatRange(first, parseIsoDate(lastDayOf(frame)));
		}
		case 'month': {
			return MONTH_TITLE.format(first);
		}
		default: {
			return DAY_TITLE.format(first);
		}
	}
}
/**
 * One label per day of a window over whole days, centred in its day.
 * @param {{from: string, start: number, end: number, span: number}} frame - Window.
 * @param {boolean} weekday - Whether the labels name the weekday.
 * @returns {Array<{id: string, label: string, start: number, percent: number}>} Ticks.
 */
export function dayTicks(frame, weekday) {
	const ticks = [];
	const days = frameDays(frame);
	for (let index = 0; index < days; index += 1) {
		const day = addIsoDays(frame.from, index);
		const middle = (index * MINUTES_PER_DAY) + (MINUTES_PER_DAY / 2);
		ticks.push({
			id: day || `d${index}`,
			label: dayLabel(day, weekday),
			start: middle,
			percent: timePercent(middle, frame.start, frame.span),
		});
	}
	return ticks;
}
