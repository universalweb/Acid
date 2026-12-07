/*
	NAME: rows
	Author: Universal Web
	Date: 2026-11-21
	DESCRIPTION: The builder's controls, read from a component's manifest
	attribute rows. Pure: no DOM, so the Node tests and the browser share it.
	A row becomes a control when its name is a key of the class's static state
	(the defaults). A row whose values list holds exactly one value is a key the
	class fixes, a row marked derived is a key the component computes from its
	other state, the DOM or its slots, and a row marked owner is a key the
	component's owner writes, which a lone sample has none of, so none of them
	gets a control. A row with
	more than one value makes a
	select, and a row without values makes a switch, a text field or a number
	field by its type. A type that joins a number or text with null, or text
	with a number (number|null, string|number), makes a text field that writes
	the member its words are: the number they read as, null for an empty field,
	or the words. A row marked trigger is what opens the component,
	which the stage's Open button does, so it gets no control either. Any other type, and a row the class has no key for,
	gets none. A row's off rules ride its control: while a rule holds, the
	control is greyed out with the rule's reason. A test on a key the page
	draws no control for reads that key's starting value, which never moves,
	so it is settled when the rows are read: a rule it fails is dropped, and a
	rule that holds on such keys alone leaves its control out, since it could
	never act. An object row that lists its
	fields gets one control per field by the same rules, keyed row.field and
	gathered in a group named for the row, after Options, Text and Flags. The
	row's off rules ride each of its field controls. Only a key whose default is
	a plain object counts: a list row's fields describe each item, and a null
	default has no object to write the fields into.
	── USAGE ────────────────────────────────────────────────────────
	  controls(attributes, defaults)  → control records, grouped Options, Text, Flags
	  sample(attributes, defaults)    → { key: row.sample } for rows that carry one
	  slotted(slots)                  → the children the sample slots, from each slot row's sample
	  trigger(manifest, defaults)     → { key } or { method } that opens the sample, or null
	  shows(manifest, defaults)       → true when the builder fits the component
	  ruleHolds(when, values)         → true when every test of an off rule holds
	  wordsValue(words, accepts)      → what a text field's words write, or undefined when no member takes them
	  fitsText(value, accepts)        → true when a text field could write the value
	─────────────────────────────────────────────────────────────────
*/
import { rowValues } from 'uwc/core/manifest/values.js';
import {
	hasOwn,
	isArray,
	isFiniteNumber,
	isObject,
	isPlainObject,
	isString,
} from 'uwc/core/utilities.js';
import { readDemoNodes } from './live.js';
// The groups in the order they show. A control keeps its manifest order inside one.
const GROUP_ORDER = [
	'Options',
	'Text',
	'Flags',
];
// A category with this segment files a component with the surfaces the page opens over itself.
const OVERLAY_SEGMENT = 'overlays';
// The attribute row of a component that opens. Filed under overlays, it shows nothing until something opens it.
const OPEN_ROW = 'open';
// The control a one-word type draws.
const TYPE_KINDS = Object.freeze({
	boolean: Object.freeze({
		control: 'switch',
		group: 'Flags',
	}),
	string: Object.freeze({
		control: 'text',
		group: 'Text',
	}),
	number: Object.freeze({
		control: 'number',
		group: 'Text',
	}),
});
// Words that read as a number: a sign, then digits with one point.
const NUMBER_WORDS = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;
// The names a manifest gives its default slot. Its children carry no slot attribute.
const DEFAULT_SLOTS = new Set([
	'',
	'default',
	'(default)',
]);
function rowsOf(attributes) {
	if (isArray(attributes)) {
		return attributes;
	}
	return [];
}
function stateOf(defaults) {
	if (isObject(defaults)) {
		return defaults;
	}
	return {};
}
// True when the row names a key the class's state holds.
function isStateRow(row, defaults) {
	return isString(row?.name) && hasOwn(defaults, row.name);
}
// A derived key is the component's to write and an owner key its owner's, so neither is the builder's.
function isWrittenElsewhere(row) {
	return row.derived === true || row.owner === true;
}
// One member of a type, trimmed and lower case. undefined reads as null.
function memberOf(part) {
	const member = part.trim().toLowerCase();
	return member === 'undefined' ? 'null' : member;
}
function isMember(member) {
	return member !== '';
}
// A member a text field can write: its words, the number they read as, or null for an empty field.
function isTextMember(member) {
	return member === 'string' || member === 'number' || member === 'null';
}
// The members of a type, each once and in order: 'number | null' is null and number.
function typeMembers(type) {
	if (!isString(type)) {
		return [];
	}
	return [...new Set(type.split('|').map(memberOf).filter(isMember))].sort();
}
/*
 * The control a row's type draws. One word draws a switch, a text field or a
 * number stepper. A union of a number or text with null, or of text with a
 * number, draws a text field that writes the member its words are, which
 * accepts names. Any other type draws none, a boolean with null among them:
 * a switch has no way to hand null back.
 */
function typeKind(type) {
	const members = typeMembers(type);
	if (members.length === 1) {
		return hasOwn(TYPE_KINDS, members[0]) ? TYPE_KINDS[members[0]] : null;
	}
	if (members.length === 0 || !members.every(isTextMember)) {
		return null;
	}
	return {
		control: 'text',
		group: 'Text',
		accepts: members,
	};
}
// The kind and group a row's type gives, or null for a type with no control.
// One listed value is fixed by the class, a key written elsewhere is not the
// builder's, and the key that opens it is the stage's Open button, so none is
// a control.
function kindOf(row) {
	if (isWrittenElsewhere(row) || isTriggerRow(row)) {
		return null;
	}
	const values = rowValues(row);
	if (values.length === 1) {
		return null;
	}
	if (values.length > 1) {
		return {
			control: 'select',
			group: 'Options',
		};
	}
	return typeKind(row.type);
}
// A test of one key: the values that turn the control off, or { not } the values that keep it on.
function isValueTest(test) {
	return isArray(test) || isArray(test?.not);
}
function isOffRule(rule) {
	if (!isPlainObject(rule?.when) || !isString(rule.reason) || rule.reason === '') {
		return false;
	}
	return Object.values(rule.when).every(isValueTest);
}
// True when one test holds for a value: the value is listed, or, under { not }, it is not.
function testHolds(test, value) {
	if (isArray(test)) {
		return test.includes(value);
	}
	return !test.not.includes(value);
}
/**
 * True when every key of an off rule's when holds for the values.
 * @param {object} condition - The rule's when: { key: [values] | { not: [values] } }.
 * @param {object} values - Each key's value.
 * @returns {boolean} True when every test holds.
 */
export function ruleHolds(condition, values) {
	const keys = Object.keys(condition);
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		if (!testHolds(condition[keys[index]], values[keys[index]])) {
			return false;
		}
	}
	return true;
}
/**
 * What a text field's words write. A field whose row is one type writes its
 * words. One whose type joins a number or text with null writes an empty
 * field as null where null is a member, words that read as a number as that
 * number where number is one, and other words as they are where string is
 * one. Words no member takes write nothing.
 * @param {string} words - The field's words.
 * @param {string[]|null} accepts - The members its control record names, or null.
 * @returns {*} The value, or undefined when no member takes the words.
 */
export function wordsValue(words, accepts) {
	if (!isArray(accepts)) {
		return words;
	}
	const trimmed = words.trim();
	if (trimmed === '' && accepts.includes('null')) {
		return null;
	}
	if (accepts.includes('number') && NUMBER_WORDS.test(trimmed)) {
		return Number(trimmed);
	}
	if (accepts.includes('string')) {
		return words;
	}
	return undefined;
}
/**
 * True when a text field could write the value: text for a field whose row is
 * one type, else a member its accepts list names.
 * @param {*} value - The value.
 * @param {string[]|null} accepts - The members its control record names, or null.
 * @returns {boolean} True when the field could hand the value over.
 */
export function fitsText(value, accepts) {
	if (!isArray(accepts)) {
		return isString(value);
	}
	if (value === null) {
		return accepts.includes('null');
	}
	if (isFiniteNumber(value)) {
		return accepts.includes('number');
	}
	return isString(value) && accepts.includes('string');
}
// The shape page controls take: [{ when: { key: [values] | { not: [values] } }, reason }]. A malformed rule is dropped.
function offRules(row) {
	if (!isArray(row.off)) {
		return [];
	}
	return row.off.filter(isOffRule);
}
// The words a key reads as: hoverVariant is Hover variant, so a manifest row with no label still names its control in words.
function labelOf(key) {
	const words = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
	return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
}
function controlOf(row) {
	const kind = kindOf(row);
	if (!kind) {
		return null;
	}
	const record = {
		key: row.name,
		label: labelOf(row.name),
		group: kind.group,
		control: kind.control,
	};
	if (kind.control === 'select') {
		record.values = rowValues(row);
	}
	if (isArray(kind.accepts)) {
		record.accepts = kind.accepts;
	}
	const off = offRules(row);
	if (off.length > 0) {
		record.off = off;
	}
	return record;
}
// One control per field of an object row, keyed row.field, in a group named for the row. A field with no control by its type is left out. The row's off rules ride every field.
function fieldControls(row, defaults) {
	if (isWrittenElsewhere(row) || !isArray(row.fields) || !isPlainObject(defaults[row.name])) {
		return [];
	}
	const records = [];
	const off = offRules(row);
	const count = row.fields.length;
	for (let index = 0; index < count; index += 1) {
		const field = row.fields[index];
		if (!isString(field?.name) || field.name === '') {
			continue;
		}
		const kind = kindOf(field);
		if (!kind) {
			continue;
		}
		const record = {
			key: `${row.name}.${field.name}`,
			label: labelOf(field.name),
			group: labelOf(row.name),
			control: kind.control,
			path: [
				row.name,
				field.name,
			],
		};
		if (kind.control === 'select') {
			record.values = rowValues(field);
		}
		if (isArray(kind.accepts)) {
			record.accepts = kind.accepts;
		}
		if (off.length > 0) {
			record.off = off;
		}
		records.push(record);
	}
	return records;
}
/**
 * One control record per attribute row whose name is a key of the defaults,
 * in manifest order, then gathered by group in the order Options, Text, Flags.
 * An object row's field controls follow, a group per row.
 * @param {object[]} attributes - A manifest's attribute rows.
 * @param {object} defaults - The class's static state.
 * @returns {object[]} Records of `{ key, label, group, control, values?, off?, path? }`.
 */
export function controls(attributes, defaults) {
	const rows = rowsOf(attributes);
	const state = stateOf(defaults);
	const records = [];
	const fields = [];
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		if (!isStateRow(rows[index], state)) {
			continue;
		}
		const record = controlOf(rows[index]);
		if (record) {
			records.push(record);
		} else {
			fields.push(...fieldControls(rows[index], state));
		}
	}
	const ordered = [];
	const groupCount = GROUP_ORDER.length;
	for (let groupIndex = 0; groupIndex < groupCount; groupIndex += 1) {
		const group = records.filter(inGroup, GROUP_ORDER[groupIndex]);
		ordered.push(...group);
	}
	ordered.push(...fields);
	return settled(ordered, {
		...state,
		...sample(rows, state),
	});
}
function inGroup(record) {
	return record.group === this;
}
function keyOf(record) {
	return record.key;
}
// What settledRule answers for a rule whose every test settled and held.
const ALWAYS_OFF = Symbol('always off');
// One rule with its tests on undrawn keys read against their starting values: null when one fails, ALWAYS_OFF when every test was one, else the rule on the drawn keys.
function settledRule(rule, drawn, starting) {
	const live = {};
	let liveCount = 0;
	const keys = Object.keys(rule.when);
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		const key = keys[index];
		if (drawn.has(key)) {
			live[key] = rule.when[key];
			liveCount += 1;
		} else if (!testHolds(rule.when[key], starting[key])) {
			return null;
		}
	}
	if (liveCount === 0) {
		return ALWAYS_OFF;
	}
	if (liveCount === keyCount) {
		return rule;
	}
	return {
		when: live,
		reason: rule.reason,
	};
}
// The record with its rules settled, or null when one of them always holds.
function settledRecord(record, drawn, starting) {
	if (!isArray(record.off)) {
		return record;
	}
	const {
		off,
		...rest
	} = record;
	const rules = [];
	const ruleCount = off.length;
	for (let index = 0; index < ruleCount; index += 1) {
		const rule = settledRule(off[index], drawn, starting);
		if (rule === ALWAYS_OFF) {
			return null;
		}
		if (rule) {
			rules.push(rule);
		}
	}
	if (rules.length === 0) {
		return rest;
	}
	return {
		...rest,
		off: rules,
	};
}
/*
 * Settles every record's rules against the drawn keys. A control left out
 * stops being drawn, so a rule that read it settles in the next round, until
 * a round leaves every control in.
 */
function settled(records, starting) {
	let kept = records;
	const recordCount = records.length;
	for (let round = 0; round <= recordCount; round += 1) {
		const drawn = new Set(kept.map(keyOf));
		const next = [];
		const keptCount = kept.length;
		for (let index = 0; index < keptCount; index += 1) {
			const record = settledRecord(kept[index], drawn, starting);
			if (record) {
				next.push(record);
			}
		}
		const done = next.length === kept.length;
		kept = next;
		if (done) {
			break;
		}
	}
	return kept;
}
/**
 * The starting sample: each row that carries a sample and names a key of the
 * defaults. A page's own sample keys override these.
 * @param {object[]} attributes - A manifest's attribute rows.
 * @param {object} defaults - The class's static state.
 * @returns {object} `{ key: row.sample }`.
 */
export function sample(attributes, defaults) {
	const rows = rowsOf(attributes);
	const state = stateOf(defaults);
	const starting = {};
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		if (isStateRow(rows[index], state) && rows[index].sample !== undefined) {
			starting[rows[index].name] = rows[index].sample;
		}
	}
	return starting;
}
/**
 * The children the sample slots: each slot row's sample, read as demo markup
 * (ui- tags, `.state.name=${literal}`), its top nodes given the row's slot
 * name, which the default slot leaves off. A row with no sample, or one that
 * does not read, adds nothing.
 * @param {object[]} slots - A manifest's slot rows.
 * @returns {object[]} Nodes of `{ tag, slot, state, children }`, in row order.
 */
export function slotted(slots) {
	const rows = rowsOf(slots);
	const nodes = [];
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		const row = rows[index];
		if (!isString(row?.sample) || row.sample === '') {
			continue;
		}
		const read = readDemoNodes(row.sample);
		if (!read.ok) {
			continue;
		}
		const slotName = isString(row.name) && !DEFAULT_SLOTS.has(row.name) ? row.name : '';
		const nodeCount = read.nodes.length;
		for (let nodeIndex = 0; nodeIndex < nodeCount; nodeIndex += 1) {
			const node = read.nodes[nodeIndex];
			nodes.push({
				...node,
				slot: slotName === '' ? node.slot : slotName,
			});
		}
	}
	return nodes;
}
function isTriggerRow(row) {
	return row?.trigger === true;
}
/**
 * What opens the sample: the row its manifest marks trigger. An attribute row
 * names a key of the class's state, which the stage writes true; a method row
 * names a method, which it calls with no arguments. Attributes are read
 * first. A component that shows nothing until it opens, such as a dialog,
 * marks one, and the stage draws an Open button for it.
 * @param {object} manifest - A component manifest.
 * @param {object} defaults - The class's static state.
 * @returns {object|null} `{ key }` or `{ method }`, or null when no row is marked.
 */
export function trigger(manifest, defaults) {
	if (!isObject(manifest)) {
		return null;
	}
	const row = rowsOf(manifest.attributes).find(isTriggerRow);
	if (isStateRow(row, stateOf(defaults))) {
		return Object.freeze({
			key: row.name,
		});
	}
	const method = rowsOf(manifest.methods).find(isTriggerRow);
	if (isString(method?.name) && method.name !== '') {
		return Object.freeze({
			method: method.name,
		});
	}
	return null;
}
// True when the manifest's category has an overlays segment.
function isOverlay(category) {
	if (!isString(category)) {
		return false;
	}
	return category.split('>').some(isOverlaySegment);
}
function isOverlaySegment(segment) {
	return segment.trim().toLowerCase() === OVERLAY_SEGMENT;
}
function isOpenRow(row) {
	return row?.name === OPEN_ROW;
}
// True for a surface the page opens over itself: an overlays category and an open row. No sample stands for it until something opens it.
function opensOver(manifest) {
	return isOverlay(manifest.category) && rowsOf(manifest.attributes).some(isOpenRow);
}
/**
 * Whether the builder fits a component: it has controls, and an overlay that
 * opens, one filed under overlays with an open row, marks what opens it
 * (trigger). A part filed under overlays with no open row, such as a
 * palette's row, shows as drawn. A list row with no sample starts at its
 * default, so a component whose content is a list shows empty until its
 * manifest gives a sample. No manifest is false.
 * @param {object} manifest - A component manifest, or nothing for a summary page.
 * @param {object} defaults - The class's static state.
 * @returns {boolean} True when the page should show a builder.
 */
export function shows(manifest, defaults) {
	if (!isObject(manifest)) {
		return false;
	}
	if (controls(rowsOf(manifest.attributes), defaults).length === 0) {
		return false;
	}
	return !opensOver(manifest) || trigger(manifest, defaults) !== null;
}
