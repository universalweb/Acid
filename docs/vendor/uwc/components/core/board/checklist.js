/*
	DESCRIPTION: A card checklist, as an item list or as done/total counts.
	An item is `{ id, label, done, share? }`. `share` is that item's percent
	of the checklist. Items with no share split whatever percent is left;
	with none set, every item is an equal part. Shares that already use the
	whole checklist, or more, are scaled so the list sums to 100, and an
	item with no share then counts 0.
	PERCENT
	  The checklist percent is the sum of the shares of the done items,
	  rounded to a whole number. It stays at most 99 until every item is
	  done, and it reads at least 1 once any done item holds a share. The
	  counts form uses the same clamps on done / total. An empty list is 0.
	  Absent is null.
	── USAGE ────────────────────────────────────────────────────────────
	  checklistShares([{ share: 50 }, { done: true }]); // [50, 50]
	  checklistPercent([{ share: 50, done: true }, {}]); // 50
	  nextChecklistId([{ id: 'check-7' }]);              // 'check-8'
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-10-25
*/
import {
	isArray, isNumber, isObject, isString,
} from '../utilities.js';
import { nextSerial } from './items.js';
import { progressPercent } from './progress.js';
/**
 * Done/total from `{ done, total }` or from an array of `{ done }`.
 * @param {*} value - Checklist value.
 * @returns {{done: number, total: number}|null} Counts, or null when absent.
 */
export function checklistCounts(value) {
	if (isArray(value)) {
		let finished = 0;
		const itemCount = value.length;
		for (let index = 0; index < itemCount; index += 1) {
			if (value[index]?.done === true) {
				finished += 1;
			}
		}
		return {
			done: finished,
			total: itemCount,
		};
	}
	if (isObject(value)) {
		const counted = Number(value.done);
		const expected = Number(value.total);
		if (Number.isFinite(counted) && Number.isFinite(expected)) {
			return {
				done: counted,
				total: expected,
			};
		}
	}
	return null;
}
/**
 * An item's own share, when it is a finite number greater than 0.
 * @param {object} item - Checklist item. A missing item counts as none.
 * @returns {number|null} The share, or null when it is not set.
 */
export function checklistItemShare(item) {
	const share = item?.share;
	if (isNumber(share)) {
		if (Number.isFinite(share) && share > 0) {
			return share;
		}
		return null;
	}
	if (isString(share) && share !== '') {
		const number = Number(share);
		if (Number.isFinite(number) && number > 0) {
			return number;
		}
	}
	return null;
}
/**
 * Whether any item names its own share.
 * @param {*} items - Checklist items.
 * @returns {boolean} True when an item's share is set.
 */
export function checklistWeighted(items) {
	if (isArray(items) !== true) {
		return false;
	}
	const itemCount = items.length;
	for (let index = 0; index < itemCount; index += 1) {
		if (checklistItemShare(items[index]) !== null) {
			return true;
		}
	}
	return false;
}
/**
 * One unrounded percent per item, summing to 100 when the list has items.
 * @param {*} items - Checklist items.
 * @returns {Array<number>} A percent per item, or [] when there are none.
 */
export function checklistShares(items) {
	if (isArray(items) !== true || items.length === 0) {
		return [];
	}
	const itemCount = items.length;
	const explicit = [];
	let summed = 0;
	let unshared = 0;
	for (let index = 0; index < itemCount; index += 1) {
		const share = checklistItemShare(items[index]);
		explicit.push(share);
		if (share === null) {
			unshared += 1;
		} else {
			summed += share;
		}
	}
	const shares = [];
	if (summed < 100 && unshared > 0) {
		const each = (100 - summed) / unshared;
		for (let index = 0; index < itemCount; index += 1) {
			const share = explicit[index];
			shares.push(share === null ? each : share);
		}
		return shares;
	}
	const scale = 100 / summed;
	for (let index = 0; index < itemCount; index += 1) {
		const share = explicit[index];
		shares.push(share === null ? 0 : share * scale);
	}
	return shares;
}
/*
 * A list that is not finished never reads 100, and a done share never
 * reads 0. `progressPercent` rounds and holds the raw sum inside 0..100.
 */
function clampOpenPercent(raw, hasDoneShare) {
	let percent = progressPercent(raw);
	if (percent === null) {
		percent = 0;
	}
	if (percent > 99) {
		percent = 99;
	}
	if (hasDoneShare === true && percent < 1) {
		return 1;
	}
	return percent;
}
function everyItemDone(items) {
	const itemCount = items.length;
	for (let index = 0; index < itemCount; index += 1) {
		if (items[index]?.done !== true) {
			return false;
		}
	}
	return true;
}
function arrayChecklistPercent(items) {
	const itemCount = items.length;
	if (itemCount === 0) {
		return 0;
	}
	if (everyItemDone(items)) {
		return 100;
	}
	const shares = checklistShares(items);
	let summed = 0;
	let hasDoneShare = false;
	for (let index = 0; index < itemCount; index += 1) {
		if (items[index]?.done === true) {
			const share = shares[index];
			summed += share;
			if (share > 0) {
				hasDoneShare = true;
			}
		}
	}
	return clampOpenPercent(summed, hasDoneShare);
}
function countsChecklistPercent(counts) {
	if (counts.total <= 0) {
		return 0;
	}
	if (counts.done >= counts.total) {
		return 100;
	}
	return clampOpenPercent((counts.done / counts.total) * 100, counts.done > 0);
}
/**
 * Whole percent the checklist has filled. Null when the value is not a
 * checklist. 100 only when every item is done.
 * @param {*} value - Item list, `{ done, total }`, or anything else.
 * @returns {number|null} 0–100, or null when absent.
 */
export function checklistPercent(value) {
	const counts = checklistCounts(value);
	if (counts === null) {
		return null;
	}
	if (isArray(value)) {
		return arrayChecklistPercent(value);
	}
	return countsChecklistPercent(counts);
}
/**
 * One checklist entry's id, or '' when it has none.
 * @param {object|null|undefined} item - Checklist item.
 * @returns {string} The id.
 */
function checklistItemId(item) {
	return String(item?.id ?? '');
}
/**
 * The next `check-N`, past the highest `check-N` already in the list.
 * @param {*} items - Checklist items. A non-array starts at check-1.
 * @returns {string} The next id.
 */
export function nextChecklistId(items) {
	return `check-${nextSerial('check', items, checklistItemId)}`;
}
/**
 * A new list with one item's done mark set. The same list comes back when
 * the mark is already that value, or the index is not an item.
 * @param {*} items - Checklist items.
 * @param {number} index - Item index.
 * @param {*} done - The mark. Only `true` checks the item.
 * @returns {Array<object>|*} The next list, or `items` when nothing changes.
 */
export function setChecklistDone(items, index, done) {
	if (isArray(items) !== true) {
		return items;
	}
	const itemCount = items.length;
	if (Number.isInteger(index) !== true || index < 0 || index >= itemCount) {
		return items;
	}
	const item = items[index];
	const nextDone = done === true;
	if (item?.done === nextDone) {
		return items;
	}
	const next = items.slice();
	next[index] = {
		...item,
		done: nextDone,
	};
	return next;
}
/**
 * A new list with one item appended. `share` is stored only when it is a
 * finite number greater than 0.
 * @param {*} items - Checklist items. A non-array starts from none.
 * @param {*} label - The item's words.
 * @param {*} share - Optional share of the checklist.
 * @returns {Array<object>} The next list.
 */
export function appendChecklistItem(items, label, share) {
	const list = isArray(items) ? items : [];
	const entry = {
		id: nextChecklistId(list),
		label: String(label ?? ''),
		done: false,
	};
	const parsed = checklistItemShare({
		share,
	});
	if (parsed !== null) {
		entry.share = parsed;
	}
	const next = list.slice();
	next.push(entry);
	return next;
}
