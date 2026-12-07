/*
 * Order cards inside a lane. No DOM. Locked and archived cards keep their
 * slots. The other cards are permuted among the other slots. Empty values
 * sort last in both directions. Ties keep their order. The values compare
 * through the one core comparator (sort/compare.js); a priority compares by
 * its rank.
 */
import { compareValues, sortValueEmpty } from '../sort/compare.js';
import { isArray } from '../utilities.js';
const PRIORITY_RANK = new Map([
	['low', 1],
	['medium', 2],
	['high', 3],
	['urgent', 4],
]);
const SORT_KIND = {
	label: 'text',
	priority: 'priority',
	dueDate: 'date',
	assignee: 'text',
	createdAt: 'date',
};
/*
 * The sort menu's words, by key. A host renames any of them through its
 * strings. A lane and a row of a board read the same keys.
 */
export const SORT_WORDS = Object.freeze({
	sortTitleAsc: 'Title, A to Z',
	sortTitleDesc: 'Title, Z to A',
	sortPriorityAsc: 'Priority, low to high',
	sortPriorityDesc: 'Priority, high to low',
	sortDueAsc: 'Due date, earliest',
	sortDueDesc: 'Due date, latest',
	sortAssigneeAsc: 'Assignee, A to Z',
	sortAssigneeDesc: 'Assignee, Z to A',
	sortCreatedAsc: 'Created, oldest',
	sortCreatedDesc: 'Created, newest',
});
/* Each sort menu row, field:direction, in menu order, with the SORT_WORDS key that names it. */
const SORT_ROWS = new Map([
	['label:asc', 'sortTitleAsc'],
	['label:desc', 'sortTitleDesc'],
	['priority:asc', 'sortPriorityAsc'],
	['priority:desc', 'sortPriorityDesc'],
	['dueDate:asc', 'sortDueAsc'],
	['dueDate:desc', 'sortDueDesc'],
	['assignee:asc', 'sortAssigneeAsc'],
	['assignee:desc', 'sortAssigneeDesc'],
	['createdAt:asc', 'sortCreatedAsc'],
	['createdAt:desc', 'sortCreatedDesc'],
]);
const SORT_ITEMS = new WeakMap();
/**
 * The sort menu's rows, each valued field:direction and named in `words`.
 * One list per words object, so every menu that shares the words shares the rows.
 * @param {object} [words] - Words that hold the SORT_WORDS keys.
 * @returns {Array<{value: string, label: string}>} Rows in menu order.
 */
export function cardSortItems(words = SORT_WORDS) {
	const known = SORT_ITEMS.get(words);
	if (known) {
		return known;
	}
	const items = [];
	for (const [
		value,
		word,
	] of SORT_ROWS) {
		items.push({
			value,
			label: words[word],
		});
	}
	SORT_ITEMS.set(words, items);
	return items;
}
/**
 * A sort menu pick split into its card field and its direction.
 * @param {string} value - The row's value, field:direction.
 * @returns {{field: string, direction: string}|null} The sort, or null for a value that names none.
 */
export function sortPickOf(value) {
	const text = String(value ?? '');
	const split = text.indexOf(':');
	if (split < 1) {
		return null;
	}
	return {
		field: text.slice(0, split),
		direction: text.slice(split + 1) === 'desc' ? 'desc' : 'asc',
	};
}
function rankOf(value) {
	const rank = PRIORITY_RANK.get(String(value));
	if (rank == null) {
		return 100;
	}
	return rank;
}
// A priority's place, low to urgent and an unknown one after urgent. No priority stays empty.
function priorityRank(value) {
	if (sortValueEmpty(value)) {
		return '';
	}
	return rankOf(value);
}
/**
 * Compare one field. Empty is last either way. A tie is 0.
 * @param {*} left - The first card's value.
 * @param {*} right - The second card's value.
 * @param {string} field - The card field: label, priority, dueDate, assignee or createdAt.
 * @param {string} direction - asc or desc.
 * @returns {number} Below 0 when left comes first, above 0 when right does, 0 for a tie.
 */
export function compareCardField(left, right, field, direction) {
	const kind = SORT_KIND[field] || 'text';
	if (kind === 'priority') {
		return compareValues(priorityRank(left), priorityRank(right), 'number', direction);
	}
	return compareValues(left, right, kind, direction);
}
function inCell(entry, laneField, laneId, swimlaneField, swimlaneId) {
	if (String(entry?.[laneField] ?? '') !== String(laneId)) {
		return false;
	}
	if (swimlaneId == null) {
		return true;
	}
	return String(entry?.[swimlaneField] ?? '') === String(swimlaneId);
}
let activeField = 'label';
let activeDirection = 'asc';
function compareSortedCards(left, right) {
	return compareCardField(left?.[activeField], right?.[activeField], activeField, activeDirection);
}
function permuteCell(items, indexes, field, direction) {
	const cards = [];
	const count = indexes.length;
	for (let index = 0; index < count; index += 1) {
		cards.push(items[indexes[index]]);
	}
	const sorted = cards.slice();
	activeField = field;
	activeDirection = direction === 'desc' ? 'desc' : 'asc';
	sorted.sort(compareSortedCards);
	for (let index = 0; index < count; index += 1) {
		items[indexes[index]] = sorted[index];
	}
}
/**
 * Sort one lane in place. A swimlane id sorts that cell. Without one, each
 * cell of the lane is sorted on its own. Locked and archived cards stay put.
 * @param {Array} items - The master list.
 * @param {object} spec - laneId, laneField, field, direction, and the gates.
 * @returns {boolean} Whether any slot changed.
 */
export function sortLaneItems(items, spec) {
	if (isArray(items) !== true) {
		return false;
	}
	const laneField = spec.laneField;
	const swimlaneField = spec.swimlaneField || '';
	const cells = new Map();
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const entry = items[index];
		if (inCell(entry, laneField, spec.laneId, swimlaneField, spec.swimlaneId) !== true) {
			continue;
		}
		if (entry?.locked === true || entry?.[spec.archivedField] === true) {
			continue;
		}
		const cell = spec.swimlaneId == null ? String(entry?.[swimlaneField] ?? '') : 'one';
		let bucket = cells.get(cell);
		if (!bucket) {
			bucket = [];
			cells.set(cell, bucket);
		}
		bucket.push(index);
	}
	const before = items.slice();
	const buckets = Array.from(cells.values());
	const bucketCount = buckets.length;
	for (let index = 0; index < bucketCount; index += 1) {
		permuteCell(items, buckets[index], spec.field, spec.direction === 'desc' ? 'desc' : 'asc');
	}
	const after = items.length;
	for (let index = 0; index < after; index += 1) {
		if (items[index] !== before[index]) {
			return true;
		}
	}
	return false;
}
