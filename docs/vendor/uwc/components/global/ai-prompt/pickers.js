/*
 * The pick rules of ui-ai-prompt's one Provider, Account, Harness and Model
 * menu: plain functions over the host's rows, with no DOM, so the rules are
 * tested on their own.
 *
 * A row may name what it works with in another group: a list under the
 * plural key (providers, accounts, harnesses, models) or one value under the
 * singular key (provider, account, harness, model). Two picks fit when
 * neither row's list rules the other out. The pick the reader just made
 * wins. Each other group keeps its pick while it fits and otherwise moves to
 * its first fitting row marked default, else its first fitting row. An empty
 * pick takes the group's first fitting default row and stays empty without
 * one. A pick that no row lists stays until a list rules it out. A group with
 * no rows has no section, so its pick stays and rules nothing out.
 *
 * The menu lists left to right: a group shows only the rows that fit the
 * picks of the groups before it. The provider narrows every other column,
 * and a later column never hides an earlier one's rows, so no two picks can
 * hold each other in place.
 */
import { isArray, isPlainObject, isString } from 'uwc/core/utilities.js';
// The groups in menu order, which is also the order they settle in when no pick leads.
export const PICK_GROUPS = Object.freeze([
	'provider',
	'account',
	'harness',
	'model',
]);
const GROUP_LISTS = Object.freeze({
	provider: 'providers',
	account: 'accounts',
	harness: 'harnesses',
	model: 'models',
});
/**
 * A row's value: value, else id. Rows without either are not picks.
 * @param {object} row - A host row.
 * @returns {string} The value, or ''.
 */
export function pickValue(row) {
	if (!isPlainObject(row)) {
		return '';
	}
	return String(row.value || row.id || '');
}
/**
 * The values a row works with in another group.
 * @param {object} row - A host row.
 * @param {string} group - provider, account, harness or model.
 * @returns {Array|null} The list, or null when the row names none.
 */
export function allowedPicks(row, group) {
	if (!isPlainObject(row)) {
		return null;
	}
	const list = row[GROUP_LISTS[group]];
	if (isArray(list)) {
		return list;
	}
	const single = row[group];
	if (isString(single) && single !== '') {
		return [single];
	}
	return null;
}
function allowsPick(row, group, value) {
	const list = allowedPicks(row, group);
	if (list === null) {
		return true;
	}
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		if (String(list[index]) === value) {
			return true;
		}
	}
	return false;
}
/**
 * The row of a group that holds a value.
 * @param {Array} rows - A group's host rows.
 * @param {string} value - A pick.
 * @returns {object|null} The row, or null.
 */
export function findPickRow(rows, value) {
	if (!isArray(rows) || value === '') {
		return null;
	}
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		if (pickValue(rows[index]) === value) {
			return rows[index];
		}
	}
	return null;
}
/*
 * Whether a pick fits the picks already settled. row is the pick's own row,
 * or null for a value that no row lists. An empty settled pick rules nothing out.
 */
function fitsSettled(group, value, row, settled) {
	const count = settled.length;
	for (let index = 0; index < count; index += 1) {
		const other = settled[index];
		if (other.row && !allowsPick(other.row, group, value)) {
			return false;
		}
		if (row && other.value !== '' && !allowsPick(row, other.group, other.value)) {
			return false;
		}
	}
	return true;
}
/*
 * The value of a group's first row that can be picked and fits the settled
 * picks, or '' when none does. With onlyDefault, only a row marked default
 * counts.
 */
function firstFittingPick(group, rows, settled, onlyDefault) {
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		const row = rows[index];
		const value = pickValue(row);
		if (value !== '' && row.disabled !== true && (row.default === true || !onlyDefault) && fitsSettled(group, value, row, settled)) {
			return value;
		}
	}
	return '';
}
/*
 * A group's pick once the picks before it are settled. A pick that fits
 * stays, but an empty one takes the group's first fitting default row. A pick
 * that does not fit moves to that default row, else to the first row that fits.
 */
function settledValue(group, rows, value, settled) {
	if (fitsSettled(group, value, findPickRow(rows, value), settled)) {
		return value === '' ? firstFittingPick(group, rows, settled, true) : value;
	}
	return firstFittingPick(group, rows, settled, true) || firstFittingPick(group, rows, settled, false);
}
function groupRows(rowsByGroup, group) {
	const rows = rowsByGroup?.[group];
	return isArray(rows) ? rows : [];
}
/*
 * A settled pick as the later groups read it. A group with no rows reads as
 * no pick, so it rules nothing out.
 */
function settledPick(group, rows, value) {
	if (rows.length === 0) {
		return {
			group,
			value: '',
			row: null,
		};
	}
	return {
		group,
		value,
		row: findPickRow(rows, value),
	};
}
function settleOrder(lead) {
	if (!PICK_GROUPS.includes(lead)) {
		return PICK_GROUPS;
	}
	const order = [lead];
	const count = PICK_GROUPS.length;
	for (let index = 0; index < count; index += 1) {
		if (PICK_GROUPS[index] !== lead) {
			order.push(PICK_GROUPS[index]);
		}
	}
	return order;
}
/**
 * The picks the menu shows and a submit carries.
 * @param {object} rowsByGroup - { provider, account, harness, model }: each group's host rows.
 * @param {object} picks - { provider, account, harness, model }: the picks as state holds them.
 * @param {string} [lead] - The group the reader just picked. Empty when none leads.
 * @returns {{ provider: string, account: string, harness: string, model: string }} The settled picks.
 */
export function settlePicks(rowsByGroup, picks, lead = '') {
	const settled = [];
	const result = {};
	const order = settleOrder(lead);
	const count = order.length;
	for (let index = 0; index < count; index += 1) {
		const group = order[index];
		const rows = groupRows(rowsByGroup, group);
		let value = String(picks?.[group] ?? '');
		if (rows.length > 0) {
			value = settledValue(group, rows, value, settled);
		}
		result[group] = value;
		settled.push(settledPick(group, rows, value));
	}
	return result;
}
/**
 * A group's rows that fit the picks of the groups before it: the rows its menu
 * column lists. The first group lists every row.
 * @param {string} group - provider, account, harness or model.
 * @param {object} rowsByGroup - { provider, account, harness, model }: each group's host rows.
 * @param {object} picks - The settled picks.
 * @returns {Array} The fitting rows, in host order.
 */
export function fittingRows(group, rowsByGroup, picks) {
	const settled = [];
	const position = PICK_GROUPS.indexOf(group);
	for (let index = 0; index < position; index += 1) {
		const earlier = PICK_GROUPS[index];
		settled.push(settledPick(earlier, groupRows(rowsByGroup, earlier), String(picks?.[earlier] ?? '')));
	}
	const rows = groupRows(rowsByGroup, group);
	const fitting = [];
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		const row = rows[index];
		if (fitsSettled(group, pickValue(row), row, settled)) {
			fitting.push(row);
		}
	}
	return fitting;
}
