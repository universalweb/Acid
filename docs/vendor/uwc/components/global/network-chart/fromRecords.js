/*
 * Records from an inventory, a monitor or a log turned into the network
 * chart's items, links and groups. Nothing here reads one vendor's format:
 * a record says what it is, its fields keep the chart's own names, and a
 * few common words stand in for them (host for the id and the name, ip for
 * the address, state for the status, the local and remote port of a
 * neighbour table).
 *
 * skills/uwc/network-chart.md documents these words and record kinds
 * for AI tools that read logs. A record-shape change edits that file
 * in the same commit and bumps its version.
 */
import {
	isArray,
	isPlainObject,
	isString,
} from 'uwc/core/utilities.js';
import { idText } from './network.js';
// Keys that would reach an object's prototype are never copied from a record.
const UNSAFE_KEYS = new Set([
	'__proto__', 'constructor', 'prototype',
]);
const RECORD_KINDS = new Set([
	'device', 'link', 'group', 'status', 'metric',
]);
// The fields that can say what a record is, in the order they are read.
const MARK_KEYS = [
	'record', 'entity', 'type',
];
// hostname is a device field of its own, and still names a device that gives no id (deviceIdOf).
const DEVICE_WORDS = new Map([
	['host', 'label'],
	['ip', 'address'],
	['state', 'status'],
]);
const LINK_WORDS = new Map([
	['source', 'from'],
	['target', 'to'],
	['localPort', 'fromPort'],
	['remotePort', 'toPort'],
	['medium', 'relation'],
	['state', 'status'],
]);
const NUMBER_TEXT = /^-?\d+(?:\.\d+)?$/;
const PAIR = /([A-Za-z_][\w.-]*)=("(?:[^"\\]|\\.)*"|\S*)/g;
const QUOTE_ESCAPE = /\\(.)/g;
const LINE_BREAK = /\r?\n/;
const END_JOIN = '\u0000';
const KEY_JOIN = '\u0001';
/**
 * What a record is: the word its record, entity or type field names, else
 * a link when it has two ends, a metric when it names one, else a device.
 * @param {object} record - A record.
 * @returns {string} device, link, group, status or metric.
 */
function recordKind(record) {
	const count = MARK_KEYS.length;
	for (let index = 0; index < count; index += 1) {
		const named = idText(record[MARK_KEYS[index]]).toLowerCase();
		if (RECORD_KINDS.has(named)) {
			return named;
		}
	}
	if (idText(record.from ?? record.source) !== '' && idText(record.to ?? record.target) !== '') {
		return 'link';
	}
	if (idText(record.metric) !== '') {
		return 'metric';
	}
	return 'device';
}
/**
 * The device a record is about: its id, else the device it names, else its host.
 * @param {object} record - A record.
 * @returns {string} The id, or empty.
 */
function deviceIdOf(record) {
	return idText(record.id) || idText(record.device) || idText(record.host) || idText(record.hostname);
}
// A field that says what the record is, rather than something about the device or link.
function isMark(record, key) {
	return MARK_KEYS.includes(key) && RECORD_KINDS.has(idText(record[key]).toLowerCase());
}
/**
 * A record's fields under the chart's names. A common word stands in for a
 * chart field only when the record does not give that field itself. Keys
 * that reach a prototype and the fields that say what the record is are
 * left out.
 * @param {object} record - A record.
 * @param {Map<string, string>} words - Common words by the chart field they stand for.
 * @returns {object} The fields.
 */
function canonical(record, words) {
	const fields = {};
	const keys = Object.keys(record);
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		const key = keys[index];
		if (UNSAFE_KEYS.has(key) || isMark(record, key)) {
			continue;
		}
		const target = words.get(key) ?? key;
		if (target !== key && Object.hasOwn(record, target)) {
			continue;
		}
		fields[target] = record[key];
	}
	return fields;
}
function upsertMetric(metrics, metric) {
	const id = idText(metric.id) || idText(metric.metric) || idText(metric.label);
	if (id === '') {
		return;
	}
	const entry = {
		id,
		label: idText(metric.label) || id,
		value: metric.value,
	};
	if (metric.max !== undefined) {
		entry.max = metric.max;
	}
	if (metric.unit !== undefined) {
		entry.unit = metric.unit;
	}
	const count = metrics.length;
	for (let index = 0; index < count; index += 1) {
		if (metrics[index].id === id) {
			metrics[index] = entry;
			return;
		}
	}
	metrics.push(entry);
}
function deviceEntry(devices, id) {
	let device = devices.get(id);
	if (device === undefined) {
		device = {
			id,
		};
		devices.set(id, device);
	}
	return device;
}
function mergeDevice(devices, record) {
	const id = deviceIdOf(record);
	if (id === '') {
		return;
	}
	const device = deviceEntry(devices, id);
	const fields = canonical(record, DEVICE_WORDS);
	const keys = Object.keys(fields);
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		const key = keys[index];
		if (key === 'id' || key === 'device') {
			continue;
		}
		if (key === 'metrics' && isArray(fields.metrics)) {
			mergeMetrics(device, fields.metrics);
			continue;
		}
		device[key] = fields[key];
	}
}
function mergeMetrics(device, metrics) {
	device.metrics = isArray(device.metrics) ? device.metrics : [];
	const count = metrics.length;
	for (let index = 0; index < count; index += 1) {
		if (isPlainObject(metrics[index])) {
			upsertMetric(device.metrics, metrics[index]);
		}
	}
}
/*
 * Two reports of one cable, one from each end, are one link: the key sorts
 * its two ends, each with its port, so the order the ends come in does not
 * matter. A record with its own id is known by that id.
 */
function linkKey(fields) {
	const id = idText(fields.id);
	if (id !== '') {
		return `${KEY_JOIN}${id}`;
	}
	const head = `${idText(fields.from)}${END_JOIN}${idText(fields.fromPort)}`;
	const tail = `${idText(fields.to)}${END_JOIN}${idText(fields.toPort)}`;
	return head < tail ? `${head}${KEY_JOIN}${tail}` : `${tail}${KEY_JOIN}${head}`;
}
/*
 * A later report of a link keeps the way the first one ran: when it comes
 * from the other end, its ends and its ports are read the other way round.
 */
function turnedFields(link, fields) {
	if (idText(fields.from) !== idText(link.to) || idText(fields.to) !== idText(link.from)) {
		return fields;
	}
	const turned = {
		...fields,
		from: fields.to,
		to: fields.from,
	};
	turned.fromPort = fields.toPort;
	turned.toPort = fields.fromPort;
	if (turned.fromPort === undefined) {
		turned.fromPort = link.fromPort;
	}
	if (turned.toPort === undefined) {
		turned.toPort = link.toPort;
	}
	return turned;
}
function mergeLink(links, record) {
	const fields = canonical(record, LINK_WORDS);
	if (idText(fields.from) === '' || idText(fields.to) === '' || idText(fields.from) === idText(fields.to)) {
		return;
	}
	const key = linkKey(fields);
	const link = links.get(key);
	if (link === undefined) {
		links.set(key, fields);
		return;
	}
	links.set(key, {
		...link,
		...withoutUnset(turnedFields(link, fields)),
	});
}
function withoutUnset(fields) {
	const kept = {};
	const keys = Object.keys(fields);
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		if (fields[keys[index]] !== undefined) {
			kept[keys[index]] = fields[keys[index]];
		}
	}
	return kept;
}
function mergeGroup(groups, record) {
	const fields = canonical(record, new Map());
	const id = idText(fields.id);
	const kind = idText(fields.kind);
	if (id === '' || kind === '') {
		return;
	}
	const key = `${kind}${END_JOIN}${id}`;
	groups.set(key, {
		...groups.get(key),
		...fields,
	});
}
/*
 * The links between two devices, whichever way they run. A status that
 * names both ends with no port marks every link between them.
 */
function linksBetween(links, first, second) {
	const found = [];
	const values = [...links.values()];
	const count = values.length;
	for (let index = 0; index < count; index += 1) {
		const from = idText(values[index].from);
		const to = idText(values[index].to);
		if ((from === first && to === second) || (from === second && to === first)) {
			found.push(values[index]);
		}
	}
	return found;
}
// A status that names a port marks the one cable on it; one without a port marks every link between the two.
function markedLinks(links, fields) {
	if (idText(fields.fromPort) === '' && idText(fields.toPort) === '') {
		return linksBetween(links, idText(fields.from), idText(fields.to));
	}
	const exact = links.get(linkKey(fields));
	if (exact === undefined) {
		return [];
	}
	return [exact];
}
function linkWithId(links, id) {
	const values = [...links.values()];
	const count = values.length;
	for (let index = 0; index < count; index += 1) {
		if (idText(values[index].id) === id) {
			return values[index];
		}
	}
	return null;
}
function applyStatus(devices, links, record) {
	const status = idText(record.status) || idText(record.state);
	if (status === '') {
		return;
	}
	const linkId = idText(record.link);
	if (linkId !== '') {
		const link = linkWithId(links, linkId);
		if (link !== null) {
			link.status = status;
		}
		return;
	}
	const fields = canonical(record, LINK_WORDS);
	if (idText(fields.from) !== '' && idText(fields.to) !== '') {
		const marked = markedLinks(links, fields);
		const count = marked.length;
		for (let index = 0; index < count; index += 1) {
			marked[index].status = status;
		}
		return;
	}
	const id = deviceIdOf(record);
	if (id !== '') {
		deviceEntry(devices, id).status = status;
	}
}
function applyMetric(devices, record) {
	const id = deviceIdOf(record);
	if (id === '') {
		return;
	}
	const device = deviceEntry(devices, id);
	device.metrics = isArray(device.metrics) ? device.metrics : [];
	upsertMetric(device.metrics, {
		id: record.metric,
		label: record.label,
		value: record.value,
		max: record.max,
		unit: record.unit,
	});
}
// A link may name a device no record describes; it still shows, as a bare device.
function addLinkEnds(devices, links) {
	const values = [...links.values()];
	const count = values.length;
	for (let index = 0; index < count; index += 1) {
		deviceEntry(devices, idText(values[index].from));
		deviceEntry(devices, idText(values[index].to));
	}
}
/**
 * Merge records into the chart's items, links and groups. Records are read
 * in order and a later field wins, so a status or a metric read after a
 * device updates it. A record says what it is with a record, entity or
 * type field (device, link, group, status or metric); without one, a record
 * with two ends is a link, one that names a metric is a metric, and any
 * other is a device. Two reports of one cable from its two ends are one
 * link, and a device only a link names still shows.
 * @param {*} records - Plain objects, in the order they were seen.
 * @returns {{items: object[], links: object[], groups: object[]}} The network.
 */
export function networkFromRecords(records) {
	const devices = new Map();
	const links = new Map();
	const groups = new Map();
	const list = isArray(records) ? records : [];
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const record = list[index];
		if (isPlainObject(record) === false) {
			continue;
		}
		switch (recordKind(record)) {
			case 'link': {
				mergeLink(links, record);
				break;
			}
			case 'group': {
				mergeGroup(groups, record);
				break;
			}
			case 'status': {
				applyStatus(devices, links, record);
				break;
			}
			case 'metric': {
				applyMetric(devices, record);
				break;
			}
			default: {
				mergeDevice(devices, record);
				break;
			}
		}
	}
	addLinkEnds(devices, links);
	return {
		items: [...devices.values()],
		links: [...links.values()],
		groups: [...groups.values()],
	};
}
function unquote(raw) {
	if (raw.length >= 2 && raw.startsWith('"') && raw.endsWith('"')) {
		return raw.slice(1, -1).replace(QUOTE_ESCAPE, '$1');
	}
	return raw;
}
function typedValue(raw) {
	const text = unquote(raw);
	if (text !== raw) {
		return text;
	}
	if (NUMBER_TEXT.test(text)) {
		return Number(text);
	}
	if (text === 'true' || text === 'false') {
		return text === 'true';
	}
	return text;
}
/**
 * The key=value pairs of one line, anywhere in it, so a timestamp or a
 * program name before them is passed over. A quoted value keeps its spaces
 * and stays text. A bare number becomes a number, and true and false become
 * booleans.
 * @param {string} line - One log line.
 * @returns {object|null} The record, or null when the line holds no pair.
 */
function pairRecord(line) {
	const record = {};
	let found = false;
	const pairs = [...line.matchAll(PAIR)];
	const count = pairs.length;
	for (let index = 0; index < count; index += 1) {
		const key = pairs[index][1];
		if (UNSAFE_KEYS.has(key)) {
			continue;
		}
		record[key] = typedValue(pairs[index][2]);
		found = true;
	}
	return found ? record : null;
}
/*
 * A line that starts with a brace is read as JSON. JSON.parse throws on a
 * line that is not, and that line is reported back as skipped, so a bad
 * line never stops the lines after it.
 */
function jsonRecord(line) {
	let parsed = null;
	try {
		parsed = JSON.parse(line);
	} catch {
		return null;
	}
	if (isPlainObject(parsed) === false) {
		return null;
	}
	return safeFields(parsed);
}
// A copy without the keys that would reach a prototype.
function safeFields(record) {
	const fields = {};
	const keys = Object.keys(record);
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		if (UNSAFE_KEYS.has(keys[index]) === false) {
			fields[keys[index]] = record[keys[index]];
		}
	}
	return fields;
}
/**
 * Read log text into records: one JSON object per line, or key=value pairs
 * on a line. A blank line and a line that starts with # are passed over. A
 * line that is neither is reported by its number.
 * @param {*} text - The log text.
 * @returns {{records: object[], skipped: number[]}} The records, and the one-based numbers of the lines that held none.
 */
export function parseNetworkLines(text) {
	const records = [];
	const skipped = [];
	const lines = isString(text) ? text.split(LINE_BREAK) : [];
	const count = lines.length;
	for (let index = 0; index < count; index += 1) {
		const line = lines[index].trim();
		if (line === '' || line.startsWith('#')) {
			continue;
		}
		const record = line.startsWith('{') ? jsonRecord(line) : pairRecord(line);
		if (record === null) {
			skipped.push(index + 1);
			continue;
		}
		records.push(record);
	}
	return {
		records,
		skipped,
	};
}
