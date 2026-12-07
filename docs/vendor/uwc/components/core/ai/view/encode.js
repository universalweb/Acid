/*
 * encode.js — budgeted JSON for one view tree.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { containsDeep } from '../../dom/flatTree.js';
import { isNumber, isString } from '../../utilities.js';
import { getOwnTools, hasOwnTools } from '../registry.js';
import { keysFor, labelSlug, slug } from './naming.js';
import { walkAddressed } from './resolve.js';
import { clipText, optionsOf, valueOf as readValue } from './semantics.js';
const FIND_CAP = 30;
const PEEK_NAMES = 3;
const PEEK_TEXT = 40;
/**
 * Leaf text. A label is the accessible name when it was not the key's base.
 * @param {object} node - View node.
 * @param {string} base - Unsuffixed key base.
 * @param {boolean} detail - Detail mode adds the value and the options.
 * @returns {string} Descriptor.
 */
export function descriptorOf(node, base, detail) {
	let text = node.word || 'node';
	if (node.flags.length > 0) {
		text = `${text} ${node.flags.join(' ')}`;
	}
	const label = labelFor(node, base);
	if (label) {
		text = `${text}: ${label}`;
	}
	if (detail === true && node.element) {
		const current = readValue(node.element, node.role);
		if (current) {
			text = `${text} = ${current}`;
		}
		const options = optionsOf(node.element);
		if (options) {
			text = `${text} ${options}`;
		}
	}
	const tools = toolList(node);
	if (tools) {
		text = `${text} tools=${tools}`;
	}
	return text;
}
function labelFor(node, base) {
	if (!node.name) {
		return '';
	}
	if (labelSlug(node.name) === base) {
		return '';
	}
	return node.name;
}
function toolList(node) {
	const element = node.element;
	if (!element || hasOwnTools(element) === false) {
		return '';
	}
	const tools = getOwnTools(element);
	if (tools.size === 0) {
		return '';
	}
	const names = [];
	for (const toolName of tools.keys()) {
		names.push(toolName);
	}
	return names.join(',');
}
function wholeNumber(value, fallback) {
	if (!isNumber(value) || !Number.isFinite(value)) {
		return fallback;
	}
	const whole = Math.floor(value);
	if (whole < 0) {
		return 0;
	}
	return whole;
}
function insertCount(descriptor, count) {
	let end = descriptor.length;
	const space = descriptor.indexOf(' ');
	const colon = descriptor.indexOf(':');
	if (space !== -1 && space < end) {
		end = space;
	}
	if (colon !== -1 && colon < end) {
		end = colon;
	}
	return `${descriptor.slice(0, end)} ${count}${descriptor.slice(end)}`;
}
/*
 * Map mode skips a child container that only repeats its parent's name.
 * Keys are claimed first, so the siblings that remain keep their keys.
 */
function isEcho(child, owner) {
	if (child.kind !== 'container') {
		return false;
	}
	const childSlug = slug(child.name);
	const ownerSlug = slug(owner.name);
	if (!childSlug || !ownerSlug || childSlug !== ownerSlug) {
		return false;
	}
	return hasListed(child) === false;
}
function hasListed(node) {
	const kids = node.children;
	const count = kids.length;
	for (let index = 0; index < count; index++) {
		const child = kids[index];
		if (child.kind === 'text') {
			continue;
		}
		if (isEcho(child, node)) {
			continue;
		}
		return true;
	}
	return false;
}
function isPrinted(child, owner, detail) {
	if (child.kind === 'text') {
		return detail === true;
	}
	if (detail === true) {
		return true;
	}
	return isEcho(child, owner) === false;
}
function keyedKids(node, detail) {
	const kids = node.children;
	const assigned = keysFor(kids);
	const rows = [];
	const count = kids.length;
	for (let index = 0; index < count; index++) {
		if (!isPrinted(kids[index], node, detail)) {
			continue;
		}
		rows.push({
			node: kids[index],
			key: assigned.keys[index],
			base: assigned.bases[index],
		});
	}
	return rows;
}
function printedLength(node, base, detail) {
	if (node.kind === 'text') {
		return node.text.length;
	}
	const rows = keyedKids(node, detail);
	if (node.kind === 'container' && rows.length > 0) {
		return peekText(node, base, detail, rows).length;
	}
	return descriptorOf(node, base, detail).length;
}
function costOf(rows, detail) {
	let cost = 0;
	const count = rows.length;
	for (let index = 0; index < count; index++) {
		const row = rows[index];
		cost += row.key.length + printedLength(row.node, row.base, detail) + 6;
	}
	return cost;
}
function peekText(node, base, detail, rows) {
	const descriptor = insertCount(descriptorOf(node, base, detail), rows.length);
	const shown = rows.length < PEEK_NAMES ? rows.length : PEEK_NAMES;
	const names = [];
	for (let index = 0; index < shown; index++) {
		names.push(peekName(rows[index].node));
	}
	let text = `${descriptor} > ${names.join(', ')}`;
	const rest = rows.length - shown;
	if (rest > 0) {
		text = `${text}, +${rest}`;
	}
	return text;
}
function peekName(node) {
	if (node.kind === 'text') {
		return clipText(node.text, PEEK_TEXT);
	}
	if (node.name) {
		return node.name;
	}
	return node.word || 'node';
}
function indexTree(node, order, next) {
	order.set(node, next);
	let cursor = next + 1;
	const kids = node.children;
	const count = kids.length;
	for (let index = 0; index < count; index++) {
		cursor = indexTree(kids[index], order, cursor);
	}
	return cursor;
}
function rankOf(node) {
	const token = node.role || node.word;
	if (token === 'dialog' || token === 'alertdialog') {
		return 0;
	}
	if (token === 'main') {
		return 1;
	}
	return 2;
}
function compareLevel(left, right) {
	if (left.rank !== right.rank) {
		return left.rank - right.rank;
	}
	return left.order - right.order;
}
function sortLevel(nodes, order) {
	const decorated = [];
	const count = nodes.length;
	for (let index = 0; index < count; index++) {
		const node = nodes[index];
		decorated.push({
			node,
			rank: rankOf(node),
			order: order.get(node) ?? 0,
		});
	}
	decorated.sort(compareLevel);
	const sorted = [];
	const total = decorated.length;
	for (let index = 0; index < total; index++) {
		sorted.push(decorated[index].node);
	}
	return sorted;
}
function containerNodes(rows, detail) {
	const containers = [];
	const count = rows.length;
	for (let index = 0; index < count; index++) {
		const child = rows[index].node;
		if (child.kind !== 'container') {
			continue;
		}
		if (keyedKids(child, detail).length === 0) {
			continue;
		}
		containers.push(child);
	}
	return containers;
}
function pageRows(rows, from, limit) {
	const total = rows.length;
	const begin = from > total ? total : from;
	const end = begin + limit;
	const shownEnd = end < total ? end : total;
	const page = [];
	for (let index = begin; index < shownEnd; index++) {
		page.push(rows[index]);
	}
	return page;
}
/*
 * The target's page is paid for before any container opens. A row costs
 * what would be printed while it is still closed: the peek line, the text,
 * or the descriptor. Later levels start from the containers on that page.
 */
function decideExpansion(root, budget, fanout, detail, expanded, order, from, limit) {
	const page = pageRows(keyedKids(root, detail), from, limit);
	let level = containerNodes(page, detail);
	let remaining = budget - costOf(page, detail);
	while (level.length > 0) {
		const ordered = sortLevel(level, order);
		const next = [];
		const count = ordered.length;
		for (let index = 0; index < count; index++) {
			const node = ordered[index];
			const rows = keyedKids(node, detail);
			const cost = costOf(rows, detail);
			if (rows.length <= fanout && cost <= remaining) {
				expanded.add(node);
				remaining -= cost;
				const nested = containerNodes(rows, detail);
				const nestedCount = nested.length;
				for (let inner = 0; inner < nestedCount; inner++) {
					next.push(nested[inner]);
				}
			}
		}
		level = next;
	}
}
function encodeNode(node, key, base, detail, expanded) {
	if (node.kind === 'text') {
		return node.text;
	}
	const rows = keyedKids(node, detail);
	if (node.kind !== 'container' || rows.length === 0) {
		return descriptorOf(node, base, detail);
	}
	if (!expanded.has(node)) {
		return peekText(node, base, detail, rows);
	}
	const encoded = {};
	const descriptor = descriptorOf(node, base, detail);
	if (descriptor !== key) {
		encoded.$ = descriptor;
	}
	writeChildren(encoded, node, detail, 0, rows.length, expanded, false);
	return encoded;
}
function writeChildren(encoded, node, detail, from, limit, expanded, page) {
	const rows = keyedKids(node, detail);
	const total = rows.length;
	const start = page === true ? from : 0;
	const cap = page === true ? limit : total;
	const begin = start > total ? total : start;
	const end = begin + cap;
	const shownEnd = end < total ? end : total;
	for (let index = begin; index < shownEnd; index++) {
		const row = rows[index];
		encoded[row.key] = encodeNode(row.node, row.key, row.base, detail, expanded);
	}
	if (page === true) {
		const after = total - shownEnd;
		if (after > 0) {
			encoded['+'] = after;
		}
	}
	return encoded;
}
/**
 * Print `root`. Map mode returns its children. Detail mode also returns `$`.
 * @param {object} root - View root from `buildView`.
 * @param {object} [opts] - `detail`, `from`, `limit`, `budget`, `fanout`.
 * @returns {object} Plain JSON tree.
 */
export function encodeView(root, opts) {
	const settings = opts ?? {};
	const detail = settings.detail === true;
	const from = wholeNumber(settings.from, 0);
	const limit = wholeNumber(settings.limit, 40);
	const budget = wholeNumber(settings.budget, detail ? 6000 : 2400);
	const fanout = wholeNumber(settings.fanout, 24);
	const order = new Map();
	indexTree(root, order, 0);
	const expanded = new Set();
	decideExpansion(root, budget, fanout, detail, expanded, order, from, limit);
	if (!detail) {
		return writeChildren({}, root, false, from, limit, expanded, true);
	}
	const encoded = {
		$: descriptorOf(root, root.word, true),
	};
	return writeChildren(encoded, root, true, from, limit, expanded, true);
}
function matchesNode(node, needle) {
	if (node.name && node.name.toLowerCase().includes(needle)) {
		return true;
	}
	if (node.word && node.word.toLowerCase().includes(needle)) {
		return true;
	}
	if (node.text && node.text.toLowerCase().includes(needle)) {
		return true;
	}
	return false;
}
function inScope(element, scopeElement) {
	if (!scopeElement) {
		return true;
	}
	if (!element) {
		return false;
	}
	return containsDeep(scopeElement, element);
}
export function findDescriptor(node, base) {
	const rows = keyedKids(node, true);
	if (node.kind === 'container' && rows.length > 0) {
		return peekText(node, base, true, rows);
	}
	return descriptorOf(node, base, true);
}
function recordMatch(node, address, base, found, reported, state) {
	if (!address || !node.element) {
		return;
	}
	if (reported.has(node.element)) {
		return;
	}
	reported.add(node.element);
	if (state.shown >= FIND_CAP) {
		state.hidden += 1;
		return;
	}
	state.shown += 1;
	found[address] = findDescriptor(node, base);
}
/*
 * A text row has no address. A match on one reports this node, the nearest
 * addressable ancestor, and only once.
 */
function visitFind(node, address, base, needle, scopeElement, found, reported, state) {
	if (matchesNode(node, needle) && inScope(node.element, scopeElement)) {
		recordMatch(node, address, base, found, reported, state);
	}
	const kids = node.children;
	const count = kids.length;
	for (let index = 0; index < count; index++) {
		const child = kids[index];
		if (child.kind !== 'text') {
			continue;
		}
		if (child.text && child.text.toLowerCase().includes(needle) && inScope(node.element, scopeElement)) {
			recordMatch(node, address, base, found, reported, state);
		}
	}
	return true;
}
/**
 * Detail-mode search. Addresses are relative to `root`. Text matches report
 * the nearest ancestor that has an element, once.
 * @param {object} root - View root, usually the document body.
 * @param {string} query - Substring, compared without case.
 * @param {Element|null} scopeElement - When set, only nodes inside it.
 * @returns {object} Address to descriptor, plus `+` when more than 30 match.
 */
export function findInView(root, query, scopeElement) {
	if (!isString(query) || query.length === 0) {
		return {};
	}
	const found = {};
	const reported = new Set();
	const state = {
		shown: 0,
		hidden: 0,
	};
	const needle = query.toLowerCase();
	walkAddressed(root, (node, address, base) => {
		return visitFind(node, address, base, needle, scopeElement, found, reported, state);
	});
	if (state.hidden > 0) {
		found['+'] = state.hidden;
	}
	return found;
}
