/*
 * The network chart's policy as plain functions: device and link records,
 * the rank each device sits at, which way each link runs, the groups, the
 * lines a card shows, search and the filters. Nothing here touches the DOM,
 * so the chart derives its inner chart's state from these in one pass.
 */
import { undirectedLists } from 'uwc/core/layout/graph.js';
import {
	isArray,
	isPlainObject,
	isString,
} from 'uwc/core/utilities.js';
const LINE_JOIN = ' · ';
const MAC_SEPARATORS = /[\s:.-]/g;
const MAC_MINIMUM = 4;
const MAX_UTILIZATION = 100;
const BASE_WIDTH = 1;
const UTILIZATION_WIDTH = 3;
const MEGABITS_PER_GIGABIT = 1000;
const MEGABITS_PER_TERABIT = 1000000;
/*
 * Which fields fill a card's second and third lines and a link's label
 * chip. kind is the kind's word. Any other entry names a field of the
 * record, so a host can show its own fields.
 */
export const LINES = {
	author: ['address'],
	description: [
		'kind',
		'model',
	],
	link: [
		'label',
		'speed',
	],
};
/**
 * An id or a field as text: a trimmed string, or a finite number. Anything
 * else is empty.
 * @param {*} value - A field value.
 * @returns {string} The text, or empty.
 */
export function idText(value) {
	if (isString(value)) {
		return value.trim();
	}
	if (Number.isFinite(value)) {
		return String(value);
	}
	return '';
}
/**
 * A finite number from a number or a numeric string, else null.
 * @param {*} value - A field value.
 * @returns {number|null} The number, or null.
 */
function finiteOf(value) {
	if (Number.isFinite(value)) {
		return value;
	}
	if (isString(value) && value.trim() !== '') {
		const parsed = Number(value);
		if (Number.isFinite(parsed)) {
			return parsed;
		}
	}
	return null;
}
/**
 * The device records the chart draws: plain objects with an id. The first
 * record keeps a repeated id. The records are the caller's own, not copies.
 * @param {*} items - The chart's items.
 * @returns {object[]} Device records in input order.
 */
export function deviceList(items) {
	const devices = [];
	if (isArray(items) === false) {
		return devices;
	}
	const seen = new Set();
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (isPlainObject(item) === false) {
			continue;
		}
		const id = idText(item.id);
		if (id === '' || seen.has(id)) {
			continue;
		}
		seen.add(id);
		devices.push(item);
	}
	return devices;
}
/**
 * Device record by id.
 * @param {object[]} devices - From deviceList.
 * @returns {Map<string, object>} Record by id.
 */
export function devicesById(devices) {
	const byId = new Map();
	const count = devices.length;
	for (let index = 0; index < count; index += 1) {
		byId.set(idText(devices[index].id), devices[index]);
	}
	return byId;
}
/**
 * The first id a base can take: the base, then base-1, base-2 and on. Of
 * taken.size + 1 names at most taken.size are taken, so the loop always
 * finds one.
 * @param {string} base - The id wanted.
 * @param {Set<string>} taken - Ids already in use.
 * @returns {string} A free id.
 */
export function freeId(base, taken) {
	const limit = taken.size + 1;
	let id = base;
	for (let step = 1; step <= limit && taken.has(id); step += 1) {
		id = `${base}-${step}`;
	}
	return id;
}
function takenLinkIds(links) {
	const taken = new Set();
	const count = links.length;
	for (let index = 0; index < count; index += 1) {
		const id = isPlainObject(links[index]) ? idText(links[index].id) : '';
		if (id !== '') {
			taken.add(id);
		}
	}
	return taken;
}
/**
 * One record per drawable link: `{ id, from, to, link, index }`, link being
 * the caller's own record and index its place in the input. A link with no
 * id, or one that repeats an earlier link's id, takes link-<index> from its
 * place, before any link is turned, so two parallel uplinks between the
 * same pair stay two links. A link without both ends, or from a device to
 * itself, is dropped.
 * @param {*} links - The chart's links.
 * @returns {object[]} Link records in input order.
 */
export function linkList(links) {
	const records = [];
	if (isArray(links) === false) {
		return records;
	}
	const taken = takenLinkIds(links);
	const used = new Set();
	const count = links.length;
	for (let index = 0; index < count; index += 1) {
		const link = links[index];
		if (isPlainObject(link) === false) {
			continue;
		}
		const from = idText(link.from);
		const to = idText(link.to);
		if (from === '' || to === '' || from === to) {
			continue;
		}
		let id = idText(link.id);
		if (id === '' || used.has(id)) {
			id = freeId(`link-${index}`, taken);
		}
		used.add(id);
		taken.add(id);
		records.push({
			id,
			from,
			to,
			link,
			index,
		});
	}
	return records;
}
/**
 * A table's record for a key, or null.
 * @param {*} table - A vocabulary table.
 * @param {string} key - The word.
 * @returns {object|null} The record, or null.
 */
export function recordOf(table, key) {
	if (isPlainObject(table) && key !== '' && Object.hasOwn(table, key) && isPlainObject(table[key])) {
		return table[key];
	}
	return null;
}
/**
 * A device's tier: its own tier, else its kind's, else null.
 * @param {object} device - Device record.
 * @param {object} kinds - Kind table.
 * @returns {number|null} The tier, or null when neither names one.
 */
export function tierOf(device, kinds) {
	const own = finiteOf(device.tier);
	if (own !== null) {
		return own;
	}
	return finiteOf(recordOf(kinds, idText(device.kind))?.tier);
}
/*
 * Each pass raises no rank: a device takes one more than a ranked
 * neighbour when that is lower than what it has. A device in fixed keeps
 * its rank. A pass that changes nothing ends it, and a shortest chain has
 * fewer links than there are devices, so there are never more passes than
 * devices.
 */
function spreadRanks(ids, lists, ranks, fixed) {
	const count = ids.length;
	for (let pass = 0; pass < count; pass += 1) {
		let changed = false;
		for (let index = 0; index < count; index += 1) {
			const rank = ranks.get(ids[index]);
			if (rank === undefined) {
				continue;
			}
			const next = lists.get(ids[index]);
			const nextCount = next.length;
			for (let nextIndex = 0; nextIndex < nextCount; nextIndex += 1) {
				const other = next[nextIndex];
				const known = ranks.get(other);
				if (fixed.has(other) || (known !== undefined && known <= rank + 1)) {
					continue;
				}
				ranks.set(other, rank + 1);
				changed = true;
			}
		}
		if (changed === false) {
			return;
		}
	}
}
/*
 * A part of the network that no ranked device reaches starts at rank 0
 * from its first device, so every device has a rank. Every rank already
 * settled is frozen, so the new part never pulls another part down.
 */
function rankRest(ids, lists, ranks) {
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		if (ranks.has(ids[index])) {
			continue;
		}
		const settled = new Set(ranks.keys());
		ranks.set(ids[index], 0);
		spreadRanks(ids, lists, ranks, settled);
	}
}
function tierTable(devices, kinds) {
	const tiers = new Map();
	const count = devices.length;
	for (let index = 0; index < count; index += 1) {
		const tier = tierOf(devices[index], kinds);
		if (tier !== null) {
			tiers.set(idText(devices[index].id), tier);
		}
	}
	return tiers;
}
function lowestTier(tiers) {
	let lowest = null;
	const values = [...tiers.values()];
	const count = values.length;
	for (let index = 0; index < count; index += 1) {
		if (lowest === null || values[index] < lowest) {
			lowest = values[index];
		}
	}
	return lowest;
}
/**
 * The rank each device sits at. `tiers` puts a device at its tier, and a
 * device with no tier one rank past its nearest tiered neighbour, counted
 * in links. `hops` counts links from the devices of the lowest tier. A part
 * of the network neither reaches starts at rank 0.
 * @param {object[]} devices - From deviceList.
 * @param {object[]} records - From linkList.
 * @param {object} kinds - Kind table.
 * @param {string} ranking - `tiers` or `hops`.
 * @returns {Map<string, number>} Rank by device id.
 */
export function rankDevices(devices, records, kinds, ranking) {
	const ids = [];
	const count = devices.length;
	for (let index = 0; index < count; index += 1) {
		ids.push(idText(devices[index].id));
	}
	const lists = undirectedLists(ids, records);
	const tiers = tierTable(devices, kinds);
	const ranks = new Map();
	if (ranking === 'hops') {
		const lowest = lowestTier(tiers);
		for (let index = 0; index < count; index += 1) {
			if (lowest !== null && tiers.get(ids[index]) === lowest) {
				ranks.set(ids[index], 0);
			}
		}
		spreadRanks(ids, lists, ranks, new Set(ranks.keys()));
	} else {
		for (let index = 0; index < count; index += 1) {
			if (tiers.has(ids[index])) {
				ranks.set(ids[index], tiers.get(ids[index]));
			}
		}
		spreadRanks(ids, lists, ranks, new Set(tiers.keys()));
	}
	rankRest(ids, lists, ranks);
	return ranks;
}
/**
 * A device's category: its kind's, when the category table has it, else other.
 * @param {object} device - Device record.
 * @param {object} kinds - Kind table.
 * @param {object} categories - Category table.
 * @returns {string} Category key.
 */
export function categoryOf(device, kinds, categories) {
	const category = idText(recordOf(kinds, idText(device.kind))?.category);
	if (recordOf(categories, category) !== null) {
		return category;
	}
	return 'other';
}
function pickedSet(values) {
	const picked = new Set();
	if (isArray(values) === false) {
		return picked;
	}
	const count = values.length;
	for (let index = 0; index < count; index += 1) {
		const value = idText(values[index]);
		if (value !== '') {
			picked.add(value);
		}
	}
	return picked;
}
/**
 * The ids the filters keep. A filter with nothing picked keeps every device.
 * @param {object[]} devices - From deviceList.
 * @param {object} vocab - `{ kinds, categories }`.
 * @param {*} categories - Picked category keys.
 * @param {*} statuses - Picked status keys.
 * @returns {Set<string>} Kept ids.
 */
export function shownIds(devices, vocab, categories, statuses) {
	const pickedCategories = pickedSet(categories);
	const pickedStatuses = pickedSet(statuses);
	const shown = new Set();
	const count = devices.length;
	for (let index = 0; index < count; index += 1) {
		const device = devices[index];
		if (pickedCategories.size > 0 && pickedCategories.has(categoryOf(device, vocab.kinds, vocab.categories)) === false) {
			continue;
		}
		if (pickedStatuses.size > 0 && pickedStatuses.has(idText(device.status)) === false) {
			continue;
		}
		shown.add(idText(device.id));
	}
	return shown;
}
/**
 * The devices the filters keep, in input order.
 * @param {object[]} devices - From deviceList.
 * @param {Set<string>} shown - From shownIds.
 * @returns {object[]} Kept device records.
 */
export function keptDevices(devices, shown) {
	const kept = [];
	const count = devices.length;
	for (let index = 0; index < count; index += 1) {
		if (shown.has(idText(devices[index].id))) {
			kept.push(devices[index]);
		}
	}
	return kept;
}
/**
 * A table's word for a key: its record's word, else the key itself.
 * @param {*} table - A vocabulary table.
 * @param {string} key - The word's key.
 * @returns {string} The word.
 */
export function wordOf(table, key) {
	return idText(recordOf(table, key)?.word) || key;
}
/**
 * The group-by choices: none, then each group kind a device holds a value
 * for, in the table's order.
 * @param {object[]} devices - From deviceList.
 * @param {object} groupKinds - Group kind table.
 * @param {string} noneWord - The word for no groups.
 * @returns {object[]} Menu items `{ value, label }`.
 */
export function groupOptions(devices, groupKinds, noneWord) {
	const options = [
		{
			value: '',
			label: noneWord,
		},
	];
	const keys = isPlainObject(groupKinds) ? Object.keys(groupKinds) : [];
	const keyCount = keys.length;
	const deviceCount = devices.length;
	for (let index = 0; index < keyCount; index += 1) {
		for (let deviceIndex = 0; deviceIndex < deviceCount; deviceIndex += 1) {
			if (fieldText(devices[deviceIndex], keys[index]) !== '') {
				options.push({
					value: keys[index],
					label: wordOf(groupKinds, keys[index]),
				});
				break;
			}
		}
	}
	return options;
}
// Each record of a table under the same key, passed through shape. A key with no record is left out.
function reshapeTable(table, shape) {
	const reshaped = {};
	const keys = Object.keys(table);
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		const record = recordOf(table, keys[index]);
		if (record !== null) {
			reshaped[keys[index]] = shape(record);
		}
	}
	return reshaped;
}
function cardLook(record) {
	return {
		icon: idText(record.icon),
		density: record.density === 'compact' ? 'compact' : 'card',
	};
}
/**
 * The kind table the inner chart paints cards from: each kind's icon and an
 * explicit density, so a network kind that shares a word with one of that
 * chart's own kinds never takes that kind's look.
 * @param {object} kinds - Kind table.
 * @returns {object} `{ icon, density }` by kind.
 */
export function cardKinds(kinds) {
	return reshapeTable(kinds, cardLook);
}
/*
 * A colour or a dash is written into a style attribute. Only the characters
 * of a colour, a theme token or a dash list pass, and no call that loads a
 * resource does, so a value can neither end its declaration nor reach
 * another server. Anything else is dropped, and the line takes the plain look.
 */
const PAINT_TEXT = /^[\w\s#%.,()+\-*/]*$/;
const RESOURCE_CALL = /(?:url|image|image-set|cross-fade|element|src)\s*\(/i;
function paintText(value) {
	const text = idText(value);
	if (PAINT_TEXT.test(text) && RESOURCE_CALL.test(text) === false) {
		return text;
	}
	return '';
}
function safePaint(record) {
	return {
		...record,
		color: paintText(record.color),
		dash: paintText(record.dash),
	};
}
function linkPaint(record) {
	return {
		...safePaint(record),
		arrow: record.arrow === true,
	};
}
/**
 * The medium table the inner chart paints links from. A link draws no
 * arrow unless its medium asks for one, whatever the inner chart's own
 * relation of that word does.
 * @param {object} relations - Medium table.
 * @returns {object} Paint records by medium.
 */
export function paintRelations(relations) {
	return reshapeTable(relations, linkPaint);
}
/**
 * The status table the inner chart paints marks and alarmed links from,
 * with the same guard on its colours and dashes as the media.
 * @param {object} statuses - Status table.
 * @returns {object} Status records by status.
 */
export function paintStatuses(statuses) {
	return reshapeTable(statuses, safePaint);
}
function countBy(devices, keyOf, vocab) {
	const counts = new Map();
	const count = devices.length;
	for (let index = 0; index < count; index += 1) {
		const key = keyOf(devices[index], vocab);
		if (key !== '') {
			counts.set(key, (counts.get(key) || 0) + 1);
		}
	}
	return counts;
}
function categoryKey(device, vocab) {
	return categoryOf(device, vocab.kinds, vocab.categories);
}
function statusKey(device) {
	return idText(device.status);
}
/*
 * One option per key the network holds, in the table's order, then the
 * keys the table does not know, in the order the devices hold them.
 */
function optionsOf(counts, table) {
	const options = [];
	const keys = isPlainObject(table) ? Object.keys(table) : [];
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		if (counts.has(keys[index])) {
			options.push({
				value: keys[index],
				label: wordOf(table, keys[index]),
			});
		}
	}
	const held = [...counts.keys()];
	const heldCount = held.length;
	for (let index = 0; index < heldCount; index += 1) {
		if (recordOf(table, held[index]) === null) {
			options.push({
				value: held[index],
				label: held[index],
			});
		}
	}
	return options;
}
/**
 * The filter choices: each category and each status the network holds.
 * @param {object[]} devices - From deviceList.
 * @param {object} vocab - `{ kinds, categories, statuses }`.
 * @returns {{categories: object[], statuses: object[]}} Menu items `{ value, label }`.
 */
export function filterOptions(devices, vocab) {
	return {
		categories: optionsOf(countBy(devices, categoryKey, vocab), vocab.categories),
		statuses: optionsOf(countBy(devices, statusKey, vocab), vocab.statuses),
	};
}
/**
 * The line fields with the caller's entries over the built-in ones.
 * @param {*} lines - The chart's lines.
 * @returns {{author: string[], description: string[], link: string[]}} Field lists.
 */
export function linesOf(lines) {
	if (isPlainObject(lines) === false) {
		return LINES;
	}
	return {
		author: isArray(lines.author) ? lines.author : LINES.author,
		description: isArray(lines.description) ? lines.description : LINES.description,
		link: isArray(lines.link) ? lines.link : LINES.link,
	};
}
/**
 * A record's field as text. A list reads as its entries joined by commas.
 * @param {object} record - A record.
 * @param {string} field - The field name.
 * @returns {string} The text, or empty.
 */
export function fieldText(record, field) {
	const value = record[field];
	if (isArray(value)) {
		const parts = [];
		const count = value.length;
		for (let index = 0; index < count; index += 1) {
			const part = idText(value[index]);
			if (part !== '') {
				parts.push(part);
			}
		}
		return parts.join(', ');
	}
	return idText(value);
}
/**
 * Parts joined by a middle dot, without an empty part, a repeat, or a part
 * that is the label.
 * @param {string[]} parts - The parts.
 * @param {string} label - A name the line must not repeat, or empty.
 * @returns {string} The line.
 */
export function joinLine(parts, label) {
	const kept = [];
	const count = parts.length;
	for (let index = 0; index < count; index += 1) {
		if (parts[index] !== '' && parts[index] !== label && kept.includes(parts[index]) === false) {
			kept.push(parts[index]);
		}
	}
	return kept.join(LINE_JOIN);
}
/**
 * A device's display name: its label, else its name, else its id.
 * @param {object} device - Device record.
 * @returns {string} The name.
 */
export function deviceLabel(device) {
	return idText(device.label) || idText(device.name) || idText(device.id);
}
/**
 * One card line: the named fields joined, without a repeat or the card's
 * own name.
 * @param {object} device - Device record.
 * @param {string[]} fields - Field names. kind is the kind's word.
 * @param {object} kinds - Kind table.
 * @returns {string} The line, or empty.
 */
export function deviceLine(device, fields, kinds) {
	const parts = [];
	const count = fields.length;
	for (let index = 0; index < count; index += 1) {
		const field = idText(fields[index]);
		if (field === 'kind') {
			const kind = idText(device.kind);
			parts.push(kind === '' ? '' : wordOf(kinds, kind));
		} else if (field !== '') {
			parts.push(fieldText(device, field));
		}
	}
	return joinLine(parts, deviceLabel(device));
}
function roundTenth(value) {
	return Math.round(value * 10) / 10;
}
/**
 * A link speed as words. A number is megabits per second. Text is the
 * caller's own words.
 * @param {*} speed - The link's speed.
 * @returns {string} The words, or empty.
 */
export function speedText(speed) {
	if (Number.isFinite(speed)) {
		if (speed <= 0) {
			return '';
		}
		if (speed >= MEGABITS_PER_TERABIT) {
			return `${roundTenth(speed / MEGABITS_PER_TERABIT)} Tb/s`;
		}
		if (speed >= MEGABITS_PER_GIGABIT) {
			return `${roundTenth(speed / MEGABITS_PER_GIGABIT)} Gb/s`;
		}
		return `${roundTenth(speed)} Mb/s`;
	}
	return idText(speed);
}
function utilizationOf(link) {
	const value = finiteOf(link.utilization);
	if (value === null) {
		return null;
	}
	return Math.min(MAX_UTILIZATION, Math.max(0, value));
}
/**
 * The link label chip: the named fields joined. speed is spoken as a rate,
 * relation as its medium's word and utilization as a percentage.
 * @param {object} link - Link record.
 * @param {string[]} fields - Field names.
 * @param {object} relations - Medium table.
 * @returns {string} The label, or empty.
 */
export function linkLine(link, fields, relations) {
	const parts = [];
	const count = fields.length;
	for (let index = 0; index < count; index += 1) {
		const field = idText(fields[index]);
		if (field === 'speed') {
			parts.push(speedText(link.speed));
		} else if (field === 'relation') {
			const relation = idText(link.relation);
			parts.push(relation === '' ? '' : wordOf(relations, relation));
		} else if (field === 'utilization') {
			const share = utilizationOf(link);
			parts.push(share === null ? '' : `${roundTenth(share)}%`);
		} else if (field !== '') {
			parts.push(fieldText(link, field));
		}
	}
	return joinLine(parts, '');
}
/**
 * A link's stroke: one pixel, plus up to three more as its utilization
 * rises to 100. No utilization keeps the chart's own stroke.
 * @param {object} link - Link record.
 * @returns {number} Width in pixels, or 0.
 */
export function linkWidth(link) {
	const share = utilizationOf(link);
	if (share === null) {
		return 0;
	}
	return Math.round((BASE_WIDTH + (UTILIZATION_WIDTH * share / MAX_UTILIZATION)) * 100) / 100;
}
/**
 * The inner chart's edges: each link both of whose devices are shown,
 * turned to run from the lower rank to the higher, so folding a device
 * hides what hangs off it. A link between equal ranks keeps its order and
 * draws as a peer.
 * @param {object[]} records - From linkList.
 * @param {Map<string, number>} ranks - From rankDevices.
 * @param {Set<string>} shown - From shownIds.
 * @param {string[]} fields - The link line's fields.
 * @param {object} relations - Medium table.
 * @returns {object[]} Edges `{ id, from, to, relation, status, label, width, flow }`.
 */
export function chartEdges(records, ranks, shown, fields, relations) {
	const edges = [];
	const count = records.length;
	for (let index = 0; index < count; index += 1) {
		const record = records[index];
		if (shown.has(record.from) === false || shown.has(record.to) === false) {
			continue;
		}
		const link = record.link;
		const turned = (ranks.get(record.from) ?? 0) > (ranks.get(record.to) ?? 0);
		edges.push({
			id: record.id,
			from: turned ? record.to : record.from,
			to: turned ? record.from : record.to,
			relation: idText(link.relation),
			status: idText(link.status),
			label: linkLine(link, fields, relations),
			width: linkWidth(link),
			flow: link.flow === true,
		});
	}
	return edges;
}
/**
 * One group row: the record's label, else the VLAN number, else the id,
 * then the VLAN and the address range.
 * @param {string} id - Group id.
 * @param {object|null} record - The group record, or null.
 * @param {object|null} kind - The group kind's record, or null.
 * @returns {{id: string, label: string, icon: string, tone: string}} The row.
 */
function groupRow(id, record, kind) {
	const vlanId = idText(record?.vlanId);
	const vlan = vlanId === '' ? '' : `VLAN ${vlanId}`;
	const label = idText(record?.label) || vlan || id;
	return {
		id,
		label: joinLine([
			label,
			vlan,
			idText(record?.cidr),
		], ''),
		icon: idText(record?.icon) || idText(kind?.icon),
		tone: idText(record?.tone) || idText(kind?.tone) || 'neutral',
	};
}
function groupRecords(groups, key) {
	const records = new Map();
	if (isArray(groups) === false) {
		return records;
	}
	const count = groups.length;
	for (let index = 0; index < count; index += 1) {
		const group = groups[index];
		if (isPlainObject(group) === false || idText(group.kind) !== key) {
			continue;
		}
		const id = idText(group.id);
		if (id !== '' && records.has(id) === false) {
			records.set(id, group);
		}
	}
	return records;
}
/**
 * The groups of one kind. A device's field of that kind's name holds its
 * group's id, and a value with no group record still makes a group. Only
 * groups that hold a device are listed: the records first, in their order,
 * then the rest in the order the devices name them.
 * @param {object[]} devices - The shown devices.
 * @param {*} groups - The chart's group records.
 * @param {*} groupBy - The group kind, or empty for none.
 * @param {object} groupKinds - Group kind table.
 * @returns {{rows: object[], of: Map<string, string>}} Group rows and group id by device id.
 */
export function chartGroups(devices, groups, groupBy, groupKinds) {
	const rows = [];
	const of = new Map();
	const key = idText(groupBy);
	if (key === '') {
		return {
			rows,
			of,
		};
	}
	const held = new Set();
	const count = devices.length;
	for (let index = 0; index < count; index += 1) {
		const value = fieldText(devices[index], key);
		if (value !== '') {
			of.set(idText(devices[index].id), value);
			held.add(value);
		}
	}
	const kind = recordOf(groupKinds, key);
	const records = groupRecords(groups, key);
	const recorded = [...records.keys()];
	const recordCount = recorded.length;
	for (let index = 0; index < recordCount; index += 1) {
		if (held.has(recorded[index])) {
			rows.push(groupRow(recorded[index], records.get(recorded[index]), kind));
		}
	}
	const values = [...held];
	const valueCount = values.length;
	for (let index = 0; index < valueCount; index += 1) {
		if (records.has(values[index]) === false) {
			rows.push(groupRow(values[index], null, kind));
		}
	}
	return {
		rows,
		of,
	};
}
/**
 * The inner chart's items: one per shown device, with its two lines and its
 * group. The kind, status, icon, metrics and aria pass through.
 * @param {object[]} devices - The shown devices.
 * @param {object} kinds - Kind table.
 * @param {object} lines - From linesOf.
 * @param {Map<string, string>} groupOf - From chartGroups.
 * @returns {object[]} Items for the inner chart.
 */
export function chartItems(devices, kinds, lines, groupOf) {
	const items = [];
	const count = devices.length;
	for (let index = 0; index < count; index += 1) {
		const device = devices[index];
		const id = idText(device.id);
		items.push({
			id,
			label: deviceLabel(device),
			kind: idText(device.kind),
			status: idText(device.status),
			icon: idText(device.icon),
			author: deviceLine(device, lines.author, kinds),
			description: deviceLine(device, lines.description, kinds),
			metrics: isArray(device.metrics) ? device.metrics : [],
			group: groupOf.get(id) || '',
			aria: isPlainObject(device.aria) ? device.aria : {},
		});
	}
	return items;
}
function macKey(value) {
	return idText(value).toLowerCase().replace(MAC_SEPARATORS, '');
}
function exactMatch(device, query, mac) {
	if (idText(device.id).toLowerCase() === query || deviceLabel(device).toLowerCase() === query) {
		return true;
	}
	if (idText(device.address).toLowerCase() === query || idText(device.hostname).toLowerCase() === query) {
		return true;
	}
	return mac.length >= MAC_MINIMUM && macKey(device.mac) === mac;
}
function looseMatch(device, query, mac) {
	if (deviceLabel(device).toLowerCase().includes(query) || idText(device.id).toLowerCase().includes(query)) {
		return true;
	}
	if (idText(device.hostname).toLowerCase().includes(query)) {
		return true;
	}
	if (idText(device.address).toLowerCase().startsWith(query)) {
		return true;
	}
	return mac.length >= MAC_MINIMUM && macKey(device.mac).includes(mac);
}
/**
 * The first device a query names: an exact name, id, address, host name or
 * MAC first, then a name, id or host name that holds the query, an address
 * that starts with it, or a MAC that holds it. A MAC matches with or without
 * its separators.
 * @param {object[]} devices - Devices to search.
 * @param {*} query - The words typed.
 * @returns {string} The device id, or empty.
 */
export function findDevice(devices, query) {
	const needle = idText(query).toLowerCase();
	if (needle === '') {
		return '';
	}
	const mac = needle.replace(MAC_SEPARATORS, '');
	const count = devices.length;
	for (let index = 0; index < count; index += 1) {
		if (exactMatch(devices[index], needle, mac)) {
			return idText(devices[index].id);
		}
	}
	for (let index = 0; index < count; index += 1) {
		if (looseMatch(devices[index], needle, mac)) {
			return idText(devices[index].id);
		}
	}
	return '';
}
