/*
 * Problems in a network document, as data. Nothing here touches the DOM.
 * The keys a document may set are the chart's record, table and view
 * keys. Toolbar, inspector, folded and the shown filters belong to the
 * host, so they are not document keys.
 */
import {
	isArray,
	isPlainObject,
} from 'uwc/core/utilities.js';
import { groupRecord } from './edits.js';
import {
	deviceList,
	devicesById,
	fieldText,
	idText,
	recordOf,
} from './network.js';
import {
	GROUP_KINDS,
	KINDS,
	MEDIA,
	STATUSES,
} from './vocabulary.js';
const MISSING_DEVICE = 'missing-device';
const REPEATED_ID = 'repeated-id';
const UNKNOWN_KIND = 'unknown-kind';
const UNKNOWN_MEDIUM = 'unknown-medium';
const UNKNOWN_STATUS = 'unknown-status';
const MISSING_GROUP = 'missing-group';
/**
 * State keys a network document may set, in the order the chart holds them.
 * @type {readonly string[]}
 */
export const DOCUMENT_KEYS = Object.freeze([
	'items',
	'links',
	'groups',
	'kinds',
	'relations',
	'statuses',
	'groupKinds',
	'categories',
	'lines',
	'deviceFields',
	'linkFields',
	'groupFields',
	'words',
	'ranking',
	'groupBy',
	'direction',
	'focus',
	'focusHops',
]);
/**
 * One problem row.
 * @param {string} path - Where it sits, such as `links[3].to`.
 * @param {string} code - The problem code.
 * @param {*} value - The value that failed.
 * @returns {{path: string, problem: string, value: *}} The row.
 */
function problemRow(path, code, value) {
	return {
		path,
		problem: code,
		value,
	};
}
/**
 * True when the key is a built-in record or one the document declares.
 * @param {object} builtin - The vocabulary table.
 * @param {*} given - The document's table of that name.
 * @param {string} key - The word.
 * @returns {boolean} True when either table holds a record for it.
 */
function declared(builtin, given, key) {
	return recordOf(builtin, key) !== null || recordOf(given, key) !== null;
}
/**
 * Group kind names: the built-ins, then any the document adds.
 * @param {*} given - The document's groupKinds table.
 * @returns {string[]} Field names a device may hold a group id in.
 */
function groupKindKeys(given) {
	const keys = Object.keys(GROUP_KINDS);
	if (isPlainObject(given) === false) {
		return keys;
	}
	const extra = Object.keys(given);
	const count = extra.length;
	for (let index = 0; index < count; index += 1) {
		if (keys.includes(extra[index]) === false) {
			keys.push(extra[index]);
		}
	}
	return keys;
}
/**
 * A set vocabulary word the document did not declare.
 * @param {object} record - The device or link.
 * @param {string} field - The field.
 * @param {object} builtin - The vocabulary table.
 * @param {*} given - The document's table.
 * @param {string} code - The problem code.
 * @param {string} path - Where the field sits.
 * @param {object[]} problems - Rows gathered so far.
 * @returns {void}
 */
function addUnknown(record, field, builtin, given, code, path, problems) {
	const key = idText(record[field]);
	if (key === '' || declared(builtin, given, key)) {
		return;
	}
	problems.push(problemRow(path, code, record[field]));
}
/**
 * A device field a group kind names, with no group record of that kind.
 * @param {object} item - The device.
 * @param {number} index - Its place in items.
 * @param {string[]} kindKeys - Group kind names.
 * @param {*} groups - The document's groups.
 * @param {object[]} problems - Rows gathered so far.
 * @returns {void}
 */
function addMissingGroups(item, index, kindKeys, groups, problems) {
	const count = kindKeys.length;
	for (let keyIndex = 0; keyIndex < count; keyIndex += 1) {
		const kindKey = kindKeys[keyIndex];
		const value = fieldText(item, kindKey);
		if (value === '' || groupRecord(groups, kindKey, value) !== null) {
			continue;
		}
		problems.push(problemRow(`items[${index}].${kindKey}`, MISSING_GROUP, item[kindKey]));
	}
}
/**
 * Device problems: a repeated id, an unknown kind or status, a group
 * value no record describes.
 * @param {*} items - The document's items.
 * @param {*} kinds - The document's kinds table.
 * @param {*} statuses - The document's statuses table.
 * @param {string[]} kindKeys - Group kind names.
 * @param {*} groups - The document's groups.
 * @param {object[]} problems - Rows gathered so far.
 * @returns {void}
 */
function addItemProblems(items, kinds, statuses, kindKeys, groups, problems) {
	if (isArray(items) === false) {
		return;
	}
	const seen = new Set();
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (isPlainObject(item) === false) {
			continue;
		}
		const id = idText(item.id);
		if (id !== '') {
			if (seen.has(id)) {
				problems.push(problemRow(`items[${index}].id`, REPEATED_ID, item.id));
			} else {
				seen.add(id);
			}
		}
		addUnknown(item, 'kind', KINDS, kinds, UNKNOWN_KIND, `items[${index}].kind`, problems);
		addUnknown(item, 'status', STATUSES, statuses, UNKNOWN_STATUS, `items[${index}].status`, problems);
		addMissingGroups(item, index, kindKeys, groups, problems);
	}
}
/**
 * Link problems: an end that is not a device, a repeated id, an unknown
 * medium or status.
 * @param {*} links - The document's links.
 * @param {*} relations - The document's relations table.
 * @param {*} statuses - The document's statuses table.
 * @param {Map<string, object>} byId - Devices by id.
 * @param {object[]} problems - Rows gathered so far.
 * @returns {void}
 */
function addLinkProblems(links, relations, statuses, byId, problems) {
	if (isArray(links) === false) {
		return;
	}
	const seen = new Set();
	const count = links.length;
	for (let index = 0; index < count; index += 1) {
		const link = links[index];
		if (isPlainObject(link) === false) {
			continue;
		}
		const from = idText(link.from);
		if (from === '' || byId.has(from) === false) {
			problems.push(problemRow(`links[${index}].from`, MISSING_DEVICE, link.from));
		}
		const to = idText(link.to);
		if (to === '' || byId.has(to) === false) {
			problems.push(problemRow(`links[${index}].to`, MISSING_DEVICE, link.to));
		}
		const id = idText(link.id);
		if (id !== '') {
			if (seen.has(id)) {
				problems.push(problemRow(`links[${index}].id`, REPEATED_ID, link.id));
			} else {
				seen.add(id);
			}
		}
		addUnknown(link, 'relation', MEDIA, relations, UNKNOWN_MEDIUM, `links[${index}].relation`, problems);
		addUnknown(link, 'status', STATUSES, statuses, UNKNOWN_STATUS, `links[${index}].status`, problems);
	}
}
/**
 * A later group whose kind and id another group already holds.
 * @param {*} groups - The document's groups.
 * @param {object[]} problems - Rows gathered so far.
 * @returns {void}
 */
function addGroupProblems(groups, problems) {
	if (isArray(groups) === false) {
		return;
	}
	const seen = new Set();
	const count = groups.length;
	for (let index = 0; index < count; index += 1) {
		const group = groups[index];
		if (isPlainObject(group) === false) {
			continue;
		}
		const id = idText(group.id);
		if (id === '') {
			continue;
		}
		const identity = `${idText(group.kind)}\u0000${id}`;
		if (seen.has(identity)) {
			problems.push(problemRow(`groups[${index}].id`, REPEATED_ID, group.id));
		} else {
			seen.add(identity);
		}
	}
}
/**
 * What a network document breaks. A link end that is not a device id, a
 * repeated id, a kind, medium or status neither table declares, and a
 * device group value with no group record of that kind.
 * @param {*} network - The document, or anything else.
 * @returns {{path: string, problem: string, value: *}[]} The problems, in document order.
 */
export function networkProblems(network) {
	if (isPlainObject(network) === false) {
		return [];
	}
	const problems = [];
	const kindKeys = groupKindKeys(network.groupKinds);
	addItemProblems(network.items, network.kinds, network.statuses, kindKeys, network.groups, problems);
	addLinkProblems(network.links, network.relations, network.statuses, devicesById(deviceList(network.items)), problems);
	addGroupProblems(network.groups, problems);
	return problems;
}
