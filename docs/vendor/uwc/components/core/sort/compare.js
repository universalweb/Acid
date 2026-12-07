/*
	One order for the values a list is sorted by: text, a number or a date.
	No DOM. Empty values (nothing, '', an empty list, a number that is not
	finite, a date that names no time) sort last in both directions. A tie
	is 0, so a stable sort keeps the order the rows came in. Text compares
	in the reader's locale with its digits read as numbers, so 'Item 2'
	comes before 'Item 10'.
	The lane boards (board/sort.js) and the tables (table/columns.js) sort
	with it.
	Author: Thomas Marchi
	Date: 2026-11-11
*/
import { epochOf } from '../time/instant.js';
import {
	isArray,
	isArrayEmpty,
	isDate,
	isFiniteNumber,
	isNumber,
	isPlainObject,
	noValue,
} from '../utilities.js';
/* How a value is read. auto reads two numbers as numbers, two dates as dates, and anything else as text. */
export const SORT_KINDS = Object.freeze([
	'auto',
	'text',
	'number',
	'date',
]);
const TEXT_ORDER = new Intl.Collator(undefined, {
	numeric: true,
});
/**
 * A sort direction: desc, or asc for anything else.
 * @param {*} value - The direction a host handed over.
 * @returns {string} asc or desc.
 */
export function sortDirection(value) {
	return value === 'desc' ? 'desc' : 'asc';
}
/**
 * A known sort kind, else auto.
 * @param {*} value - The kind a host handed over.
 * @returns {string} auto, text, number or date.
 */
export function sortKind(value) {
	return SORT_KINDS.includes(value) ? value : 'auto';
}
/**
 * Whether a value has nothing to sort by. It sorts last either way.
 * @param {*} value - A field's value.
 * @returns {boolean} True for nothing, '', an empty list, a non-finite number (NaN, +Infinity, -Infinity), and a Date whose getTime() is NaN.
 */
export function sortValueEmpty(value) {
	if (noValue(value) || value === '') {
		return true;
	}
	if (isArrayEmpty(value)) {
		return true;
	}
	if (isNumber(value) && isFiniteNumber(value) === false) {
		return true;
	}
	if (isDate(value) && isFiniteNumber(value.getTime()) === false) {
		return true;
	}
	return false;
}
/*
 * The words a value sorts by. A list reads as its entries joined, and a
 * record (a person, a tag) as its name, label or id.
 */
function sortText(value) {
	if (isArray(value)) {
		const parts = [];
		const count = value.length;
		for (let index = 0; index < count; index += 1) {
			parts.push(sortText(value[index]));
		}
		return parts.join(', ');
	}
	if (isPlainObject(value)) {
		return String(value.name || value.label || value.id || '');
	}
	return value;
}
function resolvedKind(left, right, kind) {
	if (kind !== 'auto') {
		return kind;
	}
	if (Number.isFinite(left) && Number.isFinite(right)) {
		return 'number';
	}
	if (isDate(left) && isDate(right)) {
		return 'date';
	}
	return 'text';
}
/*
 * The number a value sorts by, or NaN when it names none. A date or a time
 * names no number when it reads as 0, so it sorts with the empty values.
 */
function sortNumber(value, kind) {
	if (kind === 'date') {
		const time = epochOf(value);
		return time === 0 ? Number.NaN : time;
	}
	if (isDate(value)) {
		return value.getTime();
	}
	return Number(value);
}
function orderOf(leftValue, rightValue, kind) {
	if (kind === 'text') {
		return TEXT_ORDER.compare(String(leftValue), String(rightValue));
	}
	const leftNumber = sortNumber(leftValue, kind);
	const rightNumber = sortNumber(rightValue, kind);
	const leftMissing = !Number.isFinite(leftNumber);
	const rightMissing = !Number.isFinite(rightNumber);
	if (leftMissing === true && rightMissing === true) {
		return 0;
	}
	if (leftMissing === true) {
		return Number.POSITIVE_INFINITY;
	}
	if (rightMissing === true) {
		return Number.NEGATIVE_INFINITY;
	}
	return leftNumber - rightNumber;
}
/**
 * Compare two values of one field. Empty is last in both directions, and a tie is 0.
 * @param {*} left - The first row's value.
 * @param {*} right - The second row's value.
 * @param {string} [kind] - auto, text, number or date. auto by default.
 * @param {string} [direction] - asc or desc. asc by default.
 * @returns {number} Below 0 when left comes first, above 0 when right does, 0 for a tie.
 */
export function compareValues(left, right, kind, direction) {
	const readAs = resolvedKind(left, right, sortKind(kind));
	const leftValue = readAs === 'text' ? sortText(left) : left;
	const rightValue = readAs === 'text' ? sortText(right) : right;
	const leftEmpty = sortValueEmpty(leftValue);
	const rightEmpty = sortValueEmpty(rightValue);
	if (leftEmpty === true && rightEmpty === true) {
		return 0;
	}
	if (leftEmpty === true) {
		return 1;
	}
	if (rightEmpty === true) {
		return -1;
	}
	const order = orderOf(leftValue, rightValue, readAs);
	// A value that names no number or time is empty, so it stays last in both directions.
	if (!Number.isFinite(order)) {
		return order > 0 ? 1 : -1;
	}
	if (sortDirection(direction) === 'desc') {
		return -order;
	}
	return order;
}
/**
 * A row's own field. The default value reader of sortRows.
 * @param {object} row - A row.
 * @param {string|number} key - The field, or a place in a row that is a list.
 * @returns {*} The field's value.
 */
export function rowField(row, key) {
	return row?.[key];
}
/*
 * The order sortRows is running. A sort is synchronous, so one module-wide
 * set of fields serves every caller, and the compare reads them without a
 * closure per call.
 */
let activeKey = '';
let activeKind = 'auto';
let activeDirection = 'asc';
let activeReader = rowField;
function compareActiveRows(left, right) {
	return compareValues(activeReader(left, activeKey), activeReader(right, activeKey), activeKind, activeDirection);
}
/**
 * The rows in the order of one field, as a new array. The rows are not changed.
 * A row with no value for the field sorts last, and a tie keeps its order.
 * @param {Array} rows - The rows, in the order they came in.
 * @param {string|number} key - The field to sort by. Nothing to sort by returns a copy in the same order.
 * @param {string} [direction] - asc or desc.
 * @param {string} [kind] - auto, text, number or date.
 * @param {(row: *, key: string|number) => *} [readValue] - Reads a row's value for the key. A row's own field by default.
 * @returns {Array} The sorted rows.
 */
export function sortRows(rows, key, direction, kind, readValue) {
	const sorted = isArray(rows) ? rows.slice() : [];
	if (key == null || key === '' || sorted.length < 2) {
		return sorted;
	}
	activeKey = key;
	activeKind = sortKind(kind);
	activeDirection = sortDirection(direction);
	activeReader = readValue || rowField;
	sorted.sort(compareActiveRows);
	activeReader = rowField;
	return sorted;
}
