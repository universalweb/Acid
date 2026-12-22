/*
	catalog.js
	Author: Thomas Marchi
	Date: 2026-12-07
	Docs data shaping shared by the shell and its pages: categories, entry anchors,
	sidebar groups, overview cards, palette rows and the hrefs that name a place.
*/
import { upperFirst } from 'uwc/core/utilities.js';
export const MARK_SRC = '/images/brand/acid-mark.svg';
export const GITHUB_HREF = 'https://github.com/universalweb/Acid';
export const NPM_HREF = 'https://www.npmjs.com/package/Acid';
export const SCOPED_NPM_HREF = 'https://www.npmjs.com/package/@universalweb/acid';
export const UTILITYLIB_HREF = 'https://github.com/universalweb/utilitylib';
export const SKILL_HREF = 'https://github.com/universalweb/Acid/blob/master/npm/Acid/skills/utilitylib/SKILL.md';
export const UWC_HREF = 'https://uwc.installation0.com';
export const SOURCE_BASE_URL = 'https://github.com/universalweb/Acid/blob/master/source/';
/* One icon and one sentence per category, each drawn from the function names that category holds. */
const CATEGORY_META = new Map([
	['array', {
		group: 'data',
		icon: 'brackets',
		description: 'Chunk, map, filter and walk arrays, sync or async, plus set operations such as union, difference and zip.',
	}],
	['browser', {
		group: 'runtime',
		icon: 'globe',
		description: 'DOM lookup, events, cookies, storage, clipboard and dynamic import helpers for the browser.',
	}],
	['buffer', {
		group: 'data',
		icon: 'binary',
		description: 'Detect, clear and ensure a buffer, and install the buffer polyfill.',
	}],
	['class', {
		group: 'logic',
		icon: 'box',
		description: 'Construct and extend a class, plus the Emitter and LRUCache classes.',
	}],
	['collection', {
		group: 'data',
		icon: 'layers',
		description: 'Find, count, group, index, sort and pluck the items of a collection.',
	}],
	['file', {
		group: 'runtime',
		icon: 'file',
		description: 'File names and extensions, and checks for JS, JSON, HTML and CSS paths.',
	}],
	['filesystem', {
		group: 'runtime',
		icon: 'folder-tree',
		description: 'Read and write text and JSON, walk a directory and test a path in Node.js.',
	}],
	['function', {
		group: 'logic',
		icon: 'square-function',
		description: 'Curry, debounce, throttle and rate-limit functions, plus once, negate, noop, wrap and timers.',
	}],
	['math', {
		group: 'logic',
		icon: 'calculator',
		description: 'Add, subtract, multiply, divide, round, clamp, average and pick random numbers.',
	}],
	['number', {
		group: 'data',
		icon: 'hash',
		description: 'Checks for even, odd, sign, zero, equality and a numeric range.',
	}],
	['object', {
		group: 'data',
		icon: 'braces',
		description: 'Copy, pick, omit, map, filter and walk the keys and values of an object.',
	}],
	['regex', {
		group: 'logic',
		icon: 'regex',
		description: 'Escape a string for a regular expression, and build one from an array of strings.',
	}],
	['string', {
		group: 'data',
		icon: 'case-sensitive',
		description: 'Change case, slugify, truncate, tokenize and sanitize strings.',
	}],
	['type', {
		group: 'logic',
		icon: 'shapes',
		description: 'Type checks such as isArray, isString and isPlainObject, plus type names and cloneType.',
	}],
	['utility', {
		group: 'logic',
		icon: 'wrench',
		description: 'Shared helpers such as assert, clone, delay, retry, flow, JSON parsing and timers.',
	}],
]);
const FALLBACK_META = Object.freeze({
	group: 'logic',
	icon: 'circle-dashed',
	description: '',
});
const OVERVIEW_ID = 'overview';
/* The footer's category columns, in order. Each category names its group in CATEGORY_META. */
const FOOTER_GROUPS = [
	{
		id: 'data',
		label: 'Data',
	},
	{
		id: 'logic',
		label: 'Logic',
	},
	{
		id: 'runtime',
		label: 'Runtime',
	},
];
const PROJECT_LINKS = [
	{
		id: OVERVIEW_ID,
		label: 'Overview',
		href: '/',
	},
	{
		id: 'github',
		label: 'GitHub',
		href: GITHUB_HREF,
		external: true,
	},
	{
		id: 'npm',
		label: 'npm: Acid',
		href: NPM_HREF,
		external: true,
	},
	{
		id: 'npm-scoped',
		label: 'npm: @universalweb/acid',
		href: SCOPED_NPM_HREF,
		external: true,
	},
	{
		id: 'utilitylib',
		label: 'GitHub: @universalweb/utilitylib',
		href: UTILITYLIB_HREF,
		external: true,
	},
];
function compareLabels(first, second) {
	return first.label.localeCompare(second.label);
}
function includesText(text, query) {
	return text.toLowerCase().includes(query);
}
/**
 * The href of a category page.
 *
 * @param {String} categoryId - The category id.
 * @returns {String} The category's place.
 */
export function categoryHref(categoryId) {
	return `/?category=${encodeURIComponent(categoryId)}`;
}
/**
 * The href of one function on its category page.
 *
 * @param {String} categoryId - The category id.
 * @param {String} anchor - The entry anchor.
 * @returns {String} The function's place.
 */
export function functionHref(categoryId, anchor) {
	return `${categoryHref(categoryId)}&fn=${encodeURIComponent(anchor)}`;
}
function fileStem(sourcePath) {
	const fileName = sourcePath.slice(sourcePath.lastIndexOf('/') + 1);
	return fileName.replace(/\.js$/, '');
}
/* A name that repeats inside one category (clearAll, get) takes its file stem, so every anchor and label on a page is unique. */
function assignAnchors(records) {
	const nameCounts = new Map();
	const recordCount = records.length;
	for (let recordIndex = 0; recordIndex < recordCount; recordIndex++) {
		const functionName = records[recordIndex].name;
		nameCounts.set(functionName, (nameCounts.get(functionName) ?? 0) + 1);
	}
	for (let recordIndex = 0; recordIndex < recordCount; recordIndex++) {
		const record = records[recordIndex];
		if (nameCounts.get(record.name) > 1) {
			const stem = fileStem(record.path);
			record.anchor = `${record.name}-${stem}`;
			record.label = `${record.name} (${stem})`;
		} else {
			record.anchor = record.name;
			record.label = record.name;
		}
	}
	records.sort(compareLabels);
}
/**
 * Groups the doc records by category, sorted by label, each with its records,
 * count and description. Every record gains key, anchor and label.
 *
 * @param {Array<Object>} records - The records from data/docs.json.
 * @returns {Array<Object>} The categories.
 */
export function buildCategories(records) {
	const byId = new Map();
	const categories = [];
	const recordCount = records.length;
	for (let recordIndex = 0; recordIndex < recordCount; recordIndex++) {
		const record = records[recordIndex];
		const categoryId = record.category;
		record.key = `${record.path}#${record.name}`;
		let category = byId.get(categoryId);
		if (!category) {
			const meta = CATEGORY_META.get(categoryId) ?? FALLBACK_META;
			category = {
				id: categoryId,
				label: upperFirst(categoryId),
				group: meta.group,
				icon: meta.icon,
				count: 0,
				description: meta.description,
				records: [],
			};
			byId.set(categoryId, category);
			categories.push(category);
		}
		category.records.push(record);
		category.count += 1;
	}
	const categoryCount = categories.length;
	for (let categoryIndex = 0; categoryIndex < categoryCount; categoryIndex++) {
		assignAnchors(categories[categoryIndex].records);
	}
	categories.sort(compareLabels);
	return categories;
}
/**
 * The category with that id.
 *
 * @param {Array<Object>} categories - The categories.
 * @param {String} categoryId - The id to find.
 * @returns {Object|null} The category, or null.
 */
export function categoryById(categories, categoryId) {
	const categoryCount = categories.length;
	for (let categoryIndex = 0; categoryIndex < categoryCount; categoryIndex++) {
		const category = categories[categoryIndex];
		if (category.id === categoryId) {
			return category;
		}
	}
	return null;
}
/**
 * How many functions the categories hold.
 *
 * @param {Array<Object>} categories - The categories.
 * @returns {Number} The function count.
 */
export function countFunctions(categories) {
	let functionCount = 0;
	const categoryCount = categories.length;
	for (let categoryIndex = 0; categoryIndex < categoryCount; categoryIndex++) {
		functionCount += categories[categoryIndex].count;
	}
	return functionCount;
}
function linkItems(category, activeAnchor, query) {
	const items = [];
	const records = category.records;
	const recordCount = records.length;
	for (let recordIndex = 0; recordIndex < recordCount; recordIndex++) {
		const record = records[recordIndex];
		if (!query || includesText(record.label, query)) {
			items.push({
				id: record.key,
				linkId: record.key,
				label: record.label,
				href: functionHref(category.id, record.anchor),
				active: record.anchor === activeAnchor,
			});
		}
	}
	return items;
}
/**
 * The sidebar groups: one per category, its functions as links. A filter query
 * keeps the matching links, drops the groups with none, and opens the rest.
 *
 * @param {Array<Object>} categories - The categories.
 * @param {String} activeCategoryId - The category shown.
 * @param {String} activeAnchor - The function the place names.
 * @param {String} queryText - The sidebar filter text.
 * @returns {Array<Object>} The nav-rail groups.
 */
export function buildNavGroups(categories, activeCategoryId, activeAnchor, queryText) {
	const query = queryText.trim().toLowerCase();
	const groups = [];
	const categoryCount = categories.length;
	for (let categoryIndex = 0; categoryIndex < categoryCount; categoryIndex++) {
		const category = categories[categoryIndex];
		const isActive = category.id === activeCategoryId;
		const items = linkItems(category, isActive ? activeAnchor : '', query);
		if (items.length) {
			groups.push({
				id: category.id,
				label: category.label,
				icon: category.icon,
				count: items.length,
				open: Boolean(query) || isActive,
				items,
			});
		}
	}
	return groups;
}
/**
 * The rail's top links, above the category groups.
 *
 * @param {Boolean} active - Whether the overview is the page shown.
 * @returns {Array<Object>} The top links.
 */
export function overviewNavItems(active) {
	return [
		{
			id: OVERVIEW_ID,
			linkId: OVERVIEW_ID,
			label: 'Overview',
			href: '/',
			icon: 'book-open',
			active,
		},
	];
}
/**
 * The footer's link columns: one per category group, then the project links.
 *
 * @param {Array<Object>} categories - The categories.
 * @returns {Array<Object>} The columns, each with a label and its links.
 */
export function buildFooterColumns(categories) {
	const columns = [];
	const groupCount = FOOTER_GROUPS.length;
	const categoryCount = categories.length;
	for (let groupIndex = 0; groupIndex < groupCount; groupIndex++) {
		const group = FOOTER_GROUPS[groupIndex];
		const links = [];
		for (let categoryIndex = 0; categoryIndex < categoryCount; categoryIndex++) {
			const category = categories[categoryIndex];
			if (category.group === group.id) {
				links.push({
					id: category.id,
					label: category.label,
					href: categoryHref(category.id),
				});
			}
		}
		if (links.length) {
			columns.push({
				id: group.id,
				label: group.label,
				links,
			});
		}
	}
	columns.push({
		id: 'project',
		label: 'Project',
		links: PROJECT_LINKS,
	});
	return columns;
}
/**
 * The overview's category cards.
 *
 * @param {Array<Object>} categories - The categories.
 * @returns {Array<Object>} One card per category.
 */
export function buildHomeCards(categories) {
	const cards = [];
	const categoryCount = categories.length;
	for (let categoryIndex = 0; categoryIndex < categoryCount; categoryIndex++) {
		const category = categories[categoryIndex];
		cards.push({
			id: category.id,
			label: category.label,
			icon: category.icon,
			count: category.count,
			description: category.description,
			href: categoryHref(category.id),
		});
	}
	return cards;
}
/**
 * The command palette rows: every function, grouped by category.
 *
 * @param {Array<Object>} categories - The categories.
 * @returns {Array<Object>} The palette items.
 */
export function buildPaletteItems(categories) {
	const items = [];
	const categoryCount = categories.length;
	for (let categoryIndex = 0; categoryIndex < categoryCount; categoryIndex++) {
		const category = categories[categoryIndex];
		const records = category.records;
		const recordCount = records.length;
		for (let recordIndex = 0; recordIndex < recordCount; recordIndex++) {
			const record = records[recordIndex];
			items.push({
				key: record.key,
				value: record.key,
				label: record.label,
				description: record.description,
				group: category.label,
				keywords: [category.id],
				categoryId: category.id,
				anchor: record.anchor,
			});
		}
	}
	return items;
}
/**
 * The sentence under a category title.
 *
 * @param {Number} count - The functions in the category.
 * @returns {String} The count sentence.
 */
export function functionCountText(count) {
	if (count === 1) {
		return '1 function';
	}
	return `${count} functions`;
}
