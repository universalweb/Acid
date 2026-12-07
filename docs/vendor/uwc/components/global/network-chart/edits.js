/*
 * The chart's working copy. Each edit returns new arrays of plain copies,
 * so a record the caller gave is never written into, and the chart places
 * again from the new arrays.
 */
import {
	isArray,
	isPlainObject,
	isString,
} from 'uwc/core/utilities.js';
import {
	idText,
	linkList,
} from './network.js';
/**
 * Plain copies of a list's records, in order. An entry that is not a record
 * is left out.
 * @param {*} records - A list from the chart's state.
 * @returns {object[]} Copies.
 */
export function plainRecords(records) {
	const copies = [];
	if (isArray(records) === false) {
		return copies;
	}
	const count = records.length;
	for (let index = 0; index < count; index += 1) {
		if (isPlainObject(records[index])) {
			copies.push({
				...records[index],
			});
		}
	}
	return copies;
}
/**
 * Plain copies of the links with each drawable link's id written in. A link
 * with no id is known by its place in the input, so the first edit writes
 * that id into it, and a later removal never moves another link's id.
 * @param {*} links - The chart's links.
 * @returns {object[]} Copies.
 */
export function linksWithIds(links) {
	const copies = [];
	if (isArray(links) === false) {
		return copies;
	}
	const ids = new Map();
	const records = linkList(links);
	const recordCount = records.length;
	for (let index = 0; index < recordCount; index += 1) {
		ids.set(records[index].index, records[index].id);
	}
	const count = links.length;
	for (let index = 0; index < count; index += 1) {
		if (isPlainObject(links[index]) === false) {
			continue;
		}
		const copy = {
			...links[index],
		};
		if (ids.has(index)) {
			copy.id = ids.get(index);
		}
		copies.push(copy);
	}
	return copies;
}
/**
 * The ids a list holds.
 * @param {object[]} records - Records.
 * @returns {Set<string>} Ids.
 */
export function idsOf(records) {
	const ids = new Set();
	const count = records.length;
	for (let index = 0; index < count; index += 1) {
		const id = idText(records[index].id);
		if (id !== '') {
			ids.add(id);
		}
	}
	return ids;
}
/**
 * The list with one record in it: it replaces the record with the same id,
 * or joins at the end, so adding a record twice adds it once.
 * @param {*} records - A list from the chart's state.
 * @param {object} record - The new record.
 * @returns {object[]} Copies.
 */
export function withRecord(records, record) {
	const copies = plainRecords(records);
	const copy = {
		...record,
	};
	const id = idText(copy.id);
	const count = copies.length;
	for (let index = 0; index < count; index += 1) {
		if (id !== '' && idText(copies[index].id) === id) {
			copies[index] = copy;
			return copies;
		}
	}
	copies.push(copy);
	return copies;
}
/**
 * The list with the changes written over the record with this id. A
 * change to an empty value takes the field out.
 * @param {object[]} records - Plain copies.
 * @param {string} id - The record's id.
 * @param {object} changes - Field values by key.
 * @returns {object[]} The same copies, the one record replaced.
 */
export function withChanges(records, id, changes) {
	const count = records.length;
	for (let index = 0; index < count; index += 1) {
		if (idText(records[index].id) === id) {
			records[index] = changedRecord(records[index], changes);
		}
	}
	return records;
}
/**
 * A record with the changes written over it. A change to an empty value
 * takes the field out.
 * @param {object} record - The record.
 * @param {object} changes - Field values by key.
 * @returns {object} A new record.
 */
export function changedRecord(record, changes) {
	const next = {};
	const keys = Object.keys(record);
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		if (Object.hasOwn(changes, keys[index]) === false) {
			next[keys[index]] = record[keys[index]];
		}
	}
	const changed = Object.keys(changes);
	const changedCount = changed.length;
	for (let index = 0; index < changedCount; index += 1) {
		const value = changes[changed[index]];
		if (value !== '' && value !== null && value !== undefined) {
			next[changed[index]] = value;
		}
	}
	return next;
}
/**
 * The list without the records whose ids are given.
 * @param {object[]} records - Plain copies.
 * @param {Set<string>} ids - Ids to take out.
 * @returns {object[]} The records that stay.
 */
export function withoutIds(records, ids) {
	const kept = [];
	const count = records.length;
	for (let index = 0; index < count; index += 1) {
		if (ids.has(idText(records[index].id)) === false) {
			kept.push(records[index]);
		}
	}
	return kept;
}
/**
 * The links with an end at this device.
 * @param {object[]} links - Copies from linksWithIds.
 * @param {string} id - The device.
 * @returns {object[]} Those links.
 */
export function linksTouching(links, id) {
	const touching = [];
	const count = links.length;
	for (let index = 0; index < count; index += 1) {
		if (idText(links[index].from) === id || idText(links[index].to) === id) {
			touching.push(links[index]);
		}
	}
	return touching;
}
/**
 * The group record of one kind with this id, or null.
 * @param {*} groups - The chart's groups.
 * @param {string} kind - The group kind.
 * @param {string} id - The group id.
 * @returns {object|null} The record, or null.
 */
export function groupRecord(groups, kind, id) {
	if (isArray(groups) === false) {
		return null;
	}
	const count = groups.length;
	for (let index = 0; index < count; index += 1) {
		const group = groups[index];
		if (isPlainObject(group) && idText(group.kind) === kind && idText(group.id) === id) {
			return group;
		}
	}
	return null;
}
/**
 * The groups with the changes written over the group of this kind and id,
 * or with that group added when it has no record yet.
 * @param {*} groups - The chart's groups.
 * @param {string} kind - The group kind.
 * @param {string} id - The group id.
 * @param {object} changes - Field values by key.
 * @returns {object[]} Copies.
 */
export function withGroupChanges(groups, kind, id, changes) {
	const copies = plainRecords(groups);
	const count = copies.length;
	for (let index = 0; index < count; index += 1) {
		if (idText(copies[index].kind) === kind && idText(copies[index].id) === id) {
			copies[index] = changedRecord(copies[index], changes);
			return copies;
		}
	}
	copies.push(changedRecord({
		id,
		kind,
	}, changes));
	return copies;
}
/**
 * The network with one change applied, the way the chart applies it to its
 * own copy. An add replaces a record with the same id, so a change applied
 * twice lands once, and a device removed takes every link with an end at
 * it. A host that keeps the records and renders again applies each change
 * it lets through, so the records it binds next are the ones the chart
 * already shows.
 * @param {*} network - `{ items, links, groups }`.
 * @param {*} change - The detail of a network-chart:change: `{ op, target, id, item, changes? }`.
 * @returns {{items: object[], links: object[], groups: object[]}} New arrays of plain copies.
 */
export function applyNetworkChange(network, change) {
	const next = {
		items: plainRecords(network?.items),
		links: linksWithIds(network?.links),
		groups: plainRecords(network?.groups),
	};
	if (isPlainObject(change) === false) {
		return next;
	}
	const id = idText(change.id);
	const changes = isPlainObject(change.changes) ? change.changes : {};
	switch (`${idText(change.target)} ${idText(change.op)}`) {
		case 'device add': {
			next.items = withRecord(next.items, change.item);
			break;
		}
		case 'device update': {
			withChanges(next.items, id, changes);
			break;
		}
		case 'device remove': {
			next.items = withoutIds(next.items, new Set([id]));
			next.links = withoutIds(next.links, idsOf(linksTouching(next.links, id)));
			break;
		}
		case 'link add': {
			next.links = withRecord(next.links, change.item);
			break;
		}
		case 'link update': {
			withChanges(next.links, id, changes);
			break;
		}
		case 'link remove': {
			next.links = withoutIds(next.links, new Set([id]));
			break;
		}
		case 'group add':
		case 'group update': {
			next.groups = withGroupChanges(next.groups, idText(change.item?.kind), id, changes);
			break;
		}
		default: {
			break;
		}
	}
	return next;
}
/**
 * Whether an access object leaves one kind of edit on. Only a flag set to
 * false turns it off, so null, an empty object and a missing flag leave it on.
 * @param {*} access - `{ canEdit, canCreate, canDelete }`, or null.
 * @param {string} flag - canEdit, canCreate or canDelete.
 * @returns {boolean} True while that edit stays on.
 */
export function accessAllows(access, flag) {
	return isPlainObject(access) === false || access[flag] !== false;
}
/**
 * The access flag a change needs: a remove needs canDelete, a new device or
 * link canCreate, and anything else canEdit, a group's details included.
 * @param {*} change - `{ op, target }`.
 * @returns {string} canEdit, canCreate or canDelete.
 */
export function changeFlag(change) {
	const op = idText(change?.op);
	if (op === 'remove') {
		return 'canDelete';
	}
	const target = idText(change?.target);
	if (op === 'add' && (target === 'device' || target === 'link')) {
		return 'canCreate';
	}
	return 'canEdit';
}
/**
 * What an editor's text means for a field: a number field takes a finite
 * number, and empty text, or text that is not a number, clears it. Any
 * other field takes the trimmed text.
 * @param {object|null} field - The field's record.
 * @param {*} raw - The editor's value.
 * @returns {number|string} The value to write.
 */
export function fieldValue(field, raw) {
	const text = isString(raw) ? raw.trim() : idText(raw);
	if (field?.number === true) {
		const parsed = Number(text);
		return text !== '' && Number.isFinite(parsed) ? parsed : '';
	}
	return text;
}
/**
 * The field record with this key, or null.
 * @param {object[]} fields - A field list.
 * @param {string} key - The key.
 * @returns {object|null} The field, or null.
 */
export function fieldOf(fields, key) {
	const count = fields.length;
	for (let index = 0; index < count; index += 1) {
		if (idText(fields[index]?.key) === key) {
			return fields[index];
		}
	}
	return null;
}
