/*
	NAME: values
	Author: TM-UWC-i0
	Date: 2026-11-21
	DESCRIPTION: The JS source of a JSON-like literal, and the values a manifest
	attribute row lists. Pure: no fs, no node:*, and the only import is
	utilities.js, so the Node generator and the browser share one definition.
	A string, a finite number, a boolean, null, an array or a plain object prints
	as source. Anything else prints nothing, and so does an array or object that
	holds one, so a reader never sees a hole where a value was dropped.
	── USAGE ────────────────────────────────────────────────────────
	  valueSource('a')                          → "'a'"
	  valueSource([1, true])                    → '[1, true]'
	  valueSource({ label: 'One' })             → "{ label: 'One' }"
	  rowValues({ values: [true, true, 'x'] })  → [true, 'x']
	─────────────────────────────────────────────────────────────────
*/
import {
	isArray,
	isBoolean,
	isFiniteNumber,
	isNull,
	isPlainObject,
	isString,
} from '../utilities.js';
const IDENTIFIER_KEY = /^[A-Za-z_$][\w$]*$/;
/**
 * A single-quoted JS string. Backslash, apostrophe and newline are escaped.
 * @param {string} text - Raw text.
 * @returns {string} Quoted source.
 */
function quoteLiteral(text) {
	const body = text
		.replaceAll('\\', '\\\\')
		.replaceAll('\'', '\\\'')
		.replaceAll('\n', '\\n');
	return `'${body}'`;
}
/**
 * An object key. An identifier stays bare. Any other key is a quoted string.
 * @param {string} key - Property name.
 * @returns {string} Source for the key.
 */
export function keySource(key) {
	if (IDENTIFIER_KEY.test(key)) {
		return key;
	}
	return quoteLiteral(key);
}
/**
 * Source for one literal, or null when it cannot be written.
 * @param {unknown} value - Candidate literal.
 * @returns {string|null} JS source, or null.
 */
function literalSource(value) {
	if (isString(value)) {
		return quoteLiteral(value);
	}
	if (isFiniteNumber(value)) {
		return String(value);
	}
	if (isBoolean(value)) {
		if (value === true) {
			return 'true';
		}
		return 'false';
	}
	if (isNull(value)) {
		return 'null';
	}
	if (isArray(value)) {
		return arraySource(value);
	}
	if (isPlainObject(value)) {
		return objectSource(value);
	}
	return null;
}
/**
 * `[a, b]`. One item that cannot be written rejects the array.
 * @param {unknown[]} value - Array.
 * @returns {string|null} JS source, or null.
 */
function arraySource(value) {
	const itemCount = value.length;
	if (itemCount === 0) {
		return '[]';
	}
	const parts = [];
	for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
		const item = literalSource(value[itemIndex]);
		if (item === null) {
			return null;
		}
		parts.push(item);
	}
	return `[${parts.join(', ')}]`;
}
/**
 * `{ key: value }`. One entry that cannot be written, or a symbol key, rejects
 * the object. A symbol key is not a string Object.keys would print.
 * @param {object} value - Plain object.
 * @returns {string|null} JS source, or null.
 */
function objectSource(value) {
	if (Object.getOwnPropertySymbols(value).length > 0) {
		return null;
	}
	const keys = Object.keys(value);
	const keyCount = keys.length;
	if (keyCount === 0) {
		return '{}';
	}
	const parts = [];
	for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
		const key = keys[keyIndex];
		const item = literalSource(value[key]);
		if (item === null) {
			return null;
		}
		parts.push(`${keySource(key)}: ${item}`);
	}
	return `{ ${parts.join(', ')} }`;
}
/**
 * JS source of a literal. '' when the value cannot be written.
 * @param {unknown} value - Candidate literal.
 * @returns {string} Source, or ''.
 */
export function valueSource(value) {
	const source = literalSource(value);
	if (source === null) {
		return '';
	}
	return source;
}
/**
 * A values item a reader can set: a string, a finite number, a boolean or null.
 * @param {unknown} value - Candidate.
 * @returns {boolean} True when the item is kept.
 */
function isListedValue(value) {
	if (isString(value) || isFiniteNumber(value) || isBoolean(value)) {
		return true;
	}
	return isNull(value);
}
/**
 * The row's `values`, in order, with the first copy of a repeat kept.
 * [] when `values` is not an array.
 * @param {object} row - Attribute row.
 * @returns {Array<string|number|boolean|null>} Kept items.
 */
export function rowValues(row) {
	if (!isPlainObject(row) || !isArray(row.values)) {
		return [];
	}
	const kept = [];
	const seen = new Set();
	const items = row.values;
	const itemCount = items.length;
	for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
		const item = items[itemIndex];
		if (!isListedValue(item) || seen.has(item)) {
			continue;
		}
		seen.add(item);
		kept.push(item);
	}
	return kept;
}
