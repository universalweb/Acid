/*
	DESCRIPTION: Reorder a list around the items that hold their place.
	An item that holds its place keeps its index while another moves, and the
	free items flow around it; a held item is never the one that moves. The
	owner names the held items with a holdsPlace(item) predicate: the task
	board holds its pinned and locked lanes, and the metro hub its pinned
	tiles.
	THE ONE LANDING RULE
	  A move aimed at a held slot lands in the next free slot the way it was
	  going. With nothing free past it, it takes the nearest free slot back
	  toward the source, at worst the source itself: no move. The landing
	  depends only on the source and the slot aimed at, never on the frames
	  before, so a drop, a pointer aim and a preview that all ask here agree.
	── USAGE ────────────────────────────────────────────────────────────
	  const moved = orderAroundHeld(columns, 3, 0, columnHoldsPlace);
	  if (moved) {
	    replaceItems(columns, moved.order);
	  }
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-11-03
*/
import { isArray } from '../utilities.js';
/**
 * The slot a move aimed at `toIndex` lands in, by the one landing rule.
 * @param {Array<object>} items - The list, in order.
 * @param {number} fromIndex - The item that moves.
 * @param {number} toIndex - The slot aimed at.
 * @param {function(object): boolean} holdsPlace - Whether an item holds its place.
 * @returns {number} The slot, or -1 when the source itself holds its place.
 */
export function freeSlotToward(items, fromIndex, toIndex, holdsPlace) {
	if (holdsPlace(items[fromIndex])) {
		return -1;
	}
	if (!holdsPlace(items[toIndex])) {
		return toIndex;
	}
	const step = fromIndex < toIndex ? 1 : -1;
	const count = items.length;
	for (let cursor = toIndex + step; cursor >= 0 && cursor < count; cursor += step) {
		if (!holdsPlace(items[cursor])) {
			return cursor;
		}
	}
	for (let cursor = toIndex - step; cursor !== fromIndex; cursor -= step) {
		if (!holdsPlace(items[cursor])) {
			return cursor;
		}
	}
	return fromIndex;
}
/**
 * The next index in `delta`'s direction whose item may move or be aimed at:
 * one step of a keyboard grab, passing over the held items.
 * @param {Array<object>} items - The list, in order.
 * @param {number} fromIndex - The index now.
 * @param {number} delta - +1 or -1.
 * @param {function(object): boolean} holdsPlace - Whether an item holds its place.
 * @returns {number} The index, or `fromIndex` when none lies that way.
 */
export function nextFreeIndex(items, fromIndex, delta, holdsPlace) {
	if (!isArray(items) || delta === 0) {
		return fromIndex;
	}
	const count = items.length;
	for (let index = fromIndex + delta; index >= 0 && index < count; index += delta) {
		if (!holdsPlace(items[index])) {
			return index;
		}
	}
	return fromIndex;
}
/**
 * The list after one item moves, every held item keeping its index and the
 * free ones flowing around them. The splice matches a plain reorder: the
 * insert index is the resolved slot, not adjusted after the removal.
 * @param {Array<object>} items - The list, in order.
 * @param {number} fromIndex - A free source.
 * @param {number} toIndex - The slot aimed at.
 * @param {function(object): boolean} holdsPlace - Whether an item holds its place.
 * @returns {{order: Array<object>, target: number}|null} The new order and the
 * slot the move resolved to, or null when nothing moves.
 */
export function orderAroundHeld(items, fromIndex, toIndex, holdsPlace) {
	if (holdsPlace(items[fromIndex])) {
		return null;
	}
	const target = freeSlotToward(items, fromIndex, toIndex, holdsPlace);
	if (target < 0 || target === fromIndex) {
		return null;
	}
	const count = items.length;
	const loose = [];
	let looseFrom = 0;
	let looseTo = 0;
	for (let index = 0; index < count; index += 1) {
		if (holdsPlace(items[index])) {
			continue;
		}
		if (index === fromIndex) {
			looseFrom = loose.length;
		}
		if (index === target) {
			looseTo = loose.length;
		}
		loose.push(items[index]);
	}
	const [moved] = loose.splice(looseFrom, 1);
	loose.splice(looseTo, 0, moved);
	const order = [];
	let looseIndex = 0;
	for (let index = 0; index < count; index += 1) {
		if (holdsPlace(items[index])) {
			order.push(items[index]);
			continue;
		}
		order.push(loose[looseIndex]);
		looseIndex += 1;
	}
	return {
		order,
		target,
	};
}
