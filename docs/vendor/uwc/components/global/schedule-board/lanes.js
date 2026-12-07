/*
	DESCRIPTION: Pure resource-lane grouping for ui-schedule-board.
	Master `items` are ASSIGNMENTS `{ id, jobId, resourceId, start, end }`,
	not jobs — one item, one lane. Overlap tracks and capacity flags use
	core/time/interval.js (half-open [start, end)). Recurring items carry
	`recurrence` (RRULE subset); expandAssignments materialises the visible
	days only. Occurrence edits are out of scope. Given a window frame
	(timeScale.js), every interval is in minutes from midnight of the window's
	first day, so blocks on different days never overlap. A block lives inside
	one day: its end clock is a time of its own date, 24:00 at the latest.
	Author: TM-UWC-i0
	Date: 2026-08-28
*/
import { groupIntoLanes } from 'uwc/core/board/items.js';
import { addIsoDays, daysBetween } from 'uwc/core/time/days.js';
import { formatTime, parseTime } from 'uwc/core/time/format.js';
import {
	contains,
	durationOf,
	findConflicts,
	MINUTES_PER_DAY,
	overlaps,
} from 'uwc/core/time/interval.js';
import { expandAssignments, isRecurring } from 'uwc/core/time/recurrence.js';
import { isArray } from 'uwc/core/utilities.js';
import {
	dayAndClock,
	dayFrame,
	dayOffset,
	endOfDay,
	frameDays,
} from './timeScale.js';
/**
 * `{ start, end }` in minutes from an assignment's clock fields. Given a
 * window frame they count from midnight of its first day, past 1440 on a
 * later day; without one, from the block's own midnight. Invalid clocks yield
 * null so they cannot falsely overlap.
 * @param {{start?: *, end?: *, date?: string}} item - Assignment.
 * @param {{from?: string, anchor?: string}} [frame] - Window the minutes are measured in.
 * @returns {{start: number, end: number, item: object}|null} Numeric interval.
 */
export function numericInterval(item, frame) {
	if (!item) {
		return null;
	}
	const start = parseTime(item.start);
	const end = parseTime(item.end);
	if (!Number.isFinite(start) || !Number.isFinite(end)) {
		return null;
	}
	const offset = dayOffset(item.date, frame) * MINUTES_PER_DAY;
	return {
		start: offset + start,
		end: offset + end,
		item,
	};
}
/**
 * Blocks in `intervals` that are running at `point` (a zero-length interval).
 * @param {{start: number, end: number}} point - The instant.
 * @param {Array<{start: number, end: number}>} intervals - Every block in the lane.
 * @returns {number} How many run at that instant.
 */
function loadAt(point, intervals) {
	const count = intervals.length;
	let load = 0;
	for (let index = 0; index < count; index += 1) {
		if (contains(intervals[index], point)) {
			load += 1;
		}
	}
	return load;
}
/**
 * Most blocks running at one instant inside `interval`. Load only rises where
 * a block starts, so the starts inside `interval` (its own included) are the
 * only instants worth counting.
 * @param {{start: number, end: number}} interval - Block to measure.
 * @param {Array<{start: number, end: number}>} intervals - Every block in the lane.
 * @returns {number} Peak concurrent count.
 */
function peakLoad(interval, intervals) {
	const count = intervals.length;
	let peak = 0;
	for (let index = 0; index < count; index += 1) {
		const start = intervals[index].start;
		const point = {
			start,
			end: start,
		};
		if (contains(interval, point)) {
			peak = Math.max(peak, loadAt(point, intervals));
		}
	}
	return peak;
}
/**
 * Write `conflict` onto each block that runs while more than `capacity` blocks
 * in its lane run at once. Overlap itself is allowed: without a positive
 * capacity nothing is flagged, and tracks keep overlapping blocks apart.
 * Skips invalid clocks.
 * @param {Array<object>} items - Assignments in one resource lane.
 * @param {number} [capacity] - Jobs the resource can run at once.
 * @param {{from?: string, anchor?: string}} [frame] - Window the blocks are measured in.
 * @returns {void}
 */
export function markConflicts(items, capacity, frame) {
	if (!isArray(items)) {
		return;
	}
	const limit = Number(capacity);
	const limited = Number.isFinite(limit) && limit > 0;
	const count = items.length;
	const intervals = [];
	for (let index = 0; index < count; index += 1) {
		const interval = numericInterval(items[index], frame);
		if (interval) {
			intervals.push(interval);
		} else if (items[index]) {
			items[index].conflict = false;
		}
	}
	const intervalCount = intervals.length;
	for (let index = 0; index < intervalCount; index += 1) {
		const interval = intervals[index];
		interval.item.conflict = limited && peakLoad(interval, intervals) > limit;
	}
}
/*
 * The extent a block paints: never shorter than `minSpan`, so two blocks that
 * would be drawn over each other are given different tracks.
 */
function paintedInterval(interval, minSpan) {
	const extent = Math.max(durationOf(interval), Number(minSpan) || 0);
	return {
		start: interval.start,
		end: interval.start + extent,
	};
}
/**
 * Greedy track index so overlapping assignments in one lane do not share a
 * row. Back-to-back (non-overlapping) stay on track 0.
 * Writes `track` onto each item. Returns the lane's track count (≥ 1).
 * @param {Array<object>} items - Assignments in one resource lane.
 * @param {{from?: string, anchor?: string}} [frame] - Window the blocks are measured in.
 * @param {number} [minSpan] - Shortest extent a block is painted with, in minutes.
 * @returns {number} Occupied tracks.
 */
export function assignTracks(items, frame, minSpan = 0) {
	if (!isArray(items) || items.length === 0) {
		return 1;
	}
	const count = items.length;
	const tracks = [];
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		const interval = numericInterval(item, frame);
		if (!interval) {
			item.track = 0;
			if (tracks.length === 0) {
				tracks.push([]);
			}
			continue;
		}
		const painted = paintedInterval(interval, minSpan);
		let placed = false;
		const trackCount = tracks.length;
		for (let trackIndex = 0; trackIndex < trackCount; trackIndex += 1) {
			if (findConflicts(painted, tracks[trackIndex]).length === 0) {
				tracks[trackIndex].push(painted);
				item.track = trackIndex;
				placed = true;
				break;
			}
		}
		if (!placed) {
			item.track = tracks.length;
			tracks.push([painted]);
		}
	}
	return tracks.length || 1;
}
/**
 * Assignments in one lane except `movedId`. Missing lane → [].
 * @param {Array<{id?: *, items?: Array}>} lanes - Board lanes.
 * @param {string} laneId - Dest lane id.
 * @param {*} movedId - Assignment to omit.
 * @returns {Array<object>} Dest items excluding the moving block.
 */
export function laneItemsExcluding(lanes, laneId, movedId) {
	if (!isArray(lanes)) {
		return [];
	}
	const needle = String(laneId);
	const skip = String(movedId);
	const laneCount = lanes.length;
	for (let index = 0; index < laneCount; index += 1) {
		const lane = lanes[index];
		if (!lane || String(lane.id) !== needle) {
			continue;
		}
		const items = isArray(lane.items) ? lane.items : [];
		const kept = [];
		const itemCount = items.length;
		for (let itemIndex = 0; itemIndex < itemCount; itemIndex += 1) {
			const item = items[itemIndex];
			if (!item || String(item.id) === skip) {
				continue;
			}
			kept.push(item);
		}
		return kept;
	}
	return [];
}
function compareIntervalStart(first, second) {
	return first.start - second.start;
}
/**
 * The name a refusal sentence uses for a block.
 * @param {object} item - Assignment.
 * @returns {string} Its label, else its id.
 */
export function blockName(item) {
	return String(item?.label || item?.id || 'This block');
}
/*
 * The latest a block starting at `start` may end: the window's end, and never
 * past the midnight that ends its own day.
 */
function endLimit(start, windowEnd) {
	const dayEnd = endOfDay(start);
	return Number.isFinite(windowEnd) && windowEnd < dayEnd ? windowEnd : dayEnd;
}
function refuseRipple(rule, reason) {
	return {
		allowed: false,
		rule,
		reason,
		start: 0,
		end: 0,
		moves: [],
	};
}
/**
 * If `start` sits strictly inside an earlier block, land at that block's end
 * (or the latest such end when several overlap). Half-open: start === B.end
 * is already after B.
 * @param {number} start - Snapped drop instant.
 * @param {Array<{start: number, end: number}>} intervals - Dest lane excluding the moving block.
 * @returns {number} Adjusted start.
 */
function landAfterContaining(start, intervals) {
	let land = start;
	const count = intervals.length;
	for (let index = 0; index < count; index += 1) {
		const interval = intervals[index];
		if (interval.start < start && start < interval.end && interval.end > land) {
			land = interval.end;
		}
	}
	return land;
}
/**
 * Earliest start at or after `start` whose span clears every occupied
 * interval. Each pass bumps past at least one occupant, so `occupied.length`
 * passes is the bound.
 * @param {number} start - Candidate start.
 * @param {number} duration - Block length.
 * @param {Array<{start: number, end: number}>} occupied - Already placed.
 * @returns {number} Conflict-free start.
 */
function clearStart(start, duration, occupied) {
	let nextStart = start;
	const occupiedCount = occupied.length;
	for (let pass = 0; pass < occupiedCount; pass += 1) {
		let bump = nextStart;
		const candidate = {
			start: nextStart,
			end: nextStart + duration,
		};
		for (let occIndex = 0; occIndex < occupiedCount; occIndex += 1) {
			const occ = occupied[occIndex];
			if (!overlaps(candidate, occ)) {
				continue;
			}
			if (occ.end > bump) {
				bump = occ.end;
			}
		}
		if (bump === nextStart) {
			return nextStart;
		}
		nextStart = bump;
	}
	return nextStart;
}
/**
 * Push placement: land `moved` at `start` in the dest lane (already excluding
 * `moved`), bump a drop that sits inside an earlier block to that block's end,
 * and cascade later overlapping blocks by the minimum amount. Durations stay.
 * A gap wide enough absorbs the push. A block that would end past `windowEnd`
 * or past its own day, or a recurring block that would have to move, refuses
 * the whole drop. Whether `moved` itself may move is the caller's question,
 * asked before the ripple.
 * @param {Array<object>} laneItems - Dest lane excluding the moving block.
 * @param {object} moved - Block being placed.
 * @param {number} start - Snapped start minutes.
 * @param {{windowEnd?: number, frame?: object}} [options] - Window end (exclusive
 * of a block that would finish after it), and the window frame the minutes are in.
 * @returns {{allowed: boolean, rule?: string, reason?: string, start: number, end: number, moves: Array<{item: object, start: number, end: number}>}} Verdict.
 */
export function rippleLane(laneItems, moved, start, options = {}) {
	const windowEnd = Number(options.windowEnd);
	const interval = numericInterval(moved, options.frame);
	const span = interval ? durationOf(interval) : 0;
	const others = [];
	const source = isArray(laneItems) ? laneItems : [];
	const sourceCount = source.length;
	for (let index = 0; index < sourceCount; index += 1) {
		const item = source[index];
		if (!item || item === moved) {
			continue;
		}
		if (moved?.id != null && String(item.id) === String(moved.id)) {
			continue;
		}
		const otherInterval = numericInterval(item, options.frame);
		if (otherInterval) {
			others.push(otherInterval);
		}
	}
	others.sort(compareIntervalStart);
	const land = landAfterContaining(start, others);
	const movedEnd = land + span;
	if (movedEnd > endLimit(land, windowEnd)) {
		return refuseRipple('window', `${blockName(moved)} would run past the end of the day.`);
	}
	const moves = [
		{
			item: moved,
			start: land,
			end: movedEnd,
		},
	];
	const occupied = [
		{
			start: land,
			end: movedEnd,
		},
	];
	const otherCount = others.length;
	for (let index = 0; index < otherCount; index += 1) {
		const otherInterval = others[index];
		const item = otherInterval.item;
		const duration = durationOf(otherInterval);
		const nextStart = clearStart(otherInterval.start, duration, occupied);
		const nextEnd = nextStart + duration;
		if (nextStart === otherInterval.start) {
			occupied.push({
				start: nextStart,
				end: nextEnd,
			});
			continue;
		}
		if (isRecurring(item)) {
			return refuseRipple('recurrence', `This drop would push ${blockName(item)}, which repeats.`);
		}
		if (nextEnd > endLimit(otherInterval.start, windowEnd)) {
			return refuseRipple('window', `This drop would push ${blockName(item)} past the end of the day.`);
		}
		moves.push({
			item,
			start: nextStart,
			end: nextEnd,
		});
		occupied.push({
			start: nextStart,
			end: nextEnd,
		});
	}
	return {
		allowed: true,
		start: land,
		end: movedEnd,
		moves,
	};
}
/**
 * Write a new snapped start (duration preserved) and optional resource onto
 * an assignment. Overbooking is allowed — callers re-run `markConflicts`.
 * Given a window frame, `startMinutes` is on the window's axis: the clock is
 * written for the day it falls on, and the date only when that day changes.
 * @param {object} item - Assignment.
 * @param {number} startMinutes - New start.
 * @param {string} [resourceId] - New lane when crossing resources.
 * @param {string} [laneField] - Field the lane id is written to.
 * @param {{from?: string, anchor?: string}} [frame] - Window the minutes are measured in.
 * @returns {object} The same item.
 */
export function applyReschedule(item, startMinutes, resourceId, laneField = 'resourceId', frame = null, spanMinutes = null) {
	const interval = numericInterval(item, frame);
	let duration = 0;
	if (Number.isFinite(spanMinutes)) {
		duration = spanMinutes;
	} else if (interval) {
		duration = durationOf(interval);
	}
	const span = duration > 0 ? duration : 0;
	const landing = dayAndClock(startMinutes);
	if (frame?.from && landing.day !== dayOffset(item.date, frame)) {
		item.date = addIsoDays(frame.from, landing.day);
	}
	item.start = formatTime(landing.clock);
	item.end = formatTime(landing.clock + span);
	if (resourceId != null && resourceId !== '') {
		item[laneField] = resourceId;
	}
	return item;
}
/**
 * The assignments a window shows: every recurring rule expanded over its
 * days, every assignment dated on one of them, and every undated one, which
 * sits on the window's anchor. The masters stay templates; their clones are
 * display-only.
 * @param {Array<object>} assignments - Master assignment list.
 * @param {{from?: string, end?: number}} frame - Window; without a first day every assignment is kept and nothing expands.
 * @returns {Array<object>} The window's assignments.
 */
export function windowAssignments(assignments, frame) {
	const source = isArray(assignments) ? assignments : [];
	const from = frame?.from;
	if (!from) {
		return source;
	}
	const days = frameDays(frame);
	const until = addIsoDays(from, days);
	const expanded = until ? expandAssignments(source, from, until) : source;
	const kept = [];
	const count = expanded.length;
	for (let index = 0; index < count; index += 1) {
		const entry = expanded[index];
		if (!entry) {
			continue;
		}
		const offset = entry.date ? daysBetween(from, entry.date) : 0;
		if (offset >= 0 && offset < days) {
			kept.push(entry);
		}
	}
	return kept;
}
/**
 * One ISO day's assignments (windowAssignments over that day).
 * @param {Array<object>} assignments - Master assignment list.
 * @param {string} date - ISO day; empty keeps every assignment and expands nothing.
 * @returns {Array<object>} The day's assignments.
 */
export function dayAssignments(assignments, date) {
	return windowAssignments(assignments, dayFrame(date, 0, MINUTES_PER_DAY));
}
/**
 * The latest end among `items`.
 * @param {Array<object>} items - Assignments.
 * @param {{from?: string, anchor?: string}} [frame] - Window the ends are measured in.
 * @returns {number} Minutes; -Infinity when no item has a valid clock.
 */
export function latestEnd(items, frame) {
	const source = isArray(items) ? items : [];
	const count = source.length;
	let latest = Number.NEGATIVE_INFINITY;
	for (let index = 0; index < count; index += 1) {
		const interval = numericInterval(source[index], frame);
		if (interval && interval.end > latest) {
			latest = interval.end;
		}
	}
	return latest;
}
/*
 * Whether an assignment runs at some moment of `bounds` (half-open). One
 * without a valid clock has no place to test, so it is kept.
 */
function runsInside(entry, bounds) {
	const interval = numericInterval(entry, bounds);
	return !interval || overlaps(interval, bounds);
}
/*
 * Write each block's minutes on the window's axis, which ui-scheduler-event is
 * placed by; null when its clocks are invalid.
 */
function placeOnAxis(items, frame) {
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const interval = numericInterval(items[index], frame);
		items[index].startAt = interval ? interval.start : null;
		items[index].endAt = interval ? interval.end : null;
	}
}
/**
 * Bucket a window's assignments (windowAssignments) into resource lanes,
 * keeping the blocks that run inside `bounds`, then flag capacity overruns and
 * assign overlap tracks per lane. A block wholly outside the window would hold
 * a track nobody can see.
 * @param {Array<{id?: *, value?: *, label?: *, tone?: *, capacity?: number}>} resources - Lanes.
 * @param {Array<object>} items - The window's assignments.
 * @param {{laneField?: string, bounds?: {start: number, end: number}, minSpan?: number}} [options] - The field that names an item's lane; the window frame, without which every block is kept; and the shortest extent a block paints, in minutes.
 * @returns {Array<{id: string, label: string, tone: string, items: Array, trackCount: number}>} Lanes.
 */
export function groupAssignments(resources, items, options = {}) {
	const bounds = options.bounds;
	/*
	 * Bucketing is the SHARED half (core/board/items.js — the same function
	 * ui-task-board groups columns with). Everything below is this board's own
	 * policy, which is why it rides in as hooks rather than living in the shared
	 * module: a day window is a scheduling idea, and overlap tracks are meaningless
	 * on a column board where position is ordinal.
	 */
	return groupIntoLanes(resources, items, {
		laneField: options.laneField || 'resourceId',
		accept(entry) {
			return !bounds || runsInside(entry, bounds);
		},
		decorate(lane, resource) {
			lane.tone = resource?.tone || 'accent';
			markConflicts(lane.items, resource?.capacity, bounds);
			placeOnAxis(lane.items, bounds);
			lane.trackCount = assignTracks(lane.items, bounds, options.minSpan);
		},
	});
}
