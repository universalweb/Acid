/*
 * sanitize.js — make any value printable. Depth 4, 50 items, 600 characters.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { truncateText } from '../format/text.js';
import {
	isArray,
	isDate,
	isElement,
	isError,
	isFunction,
	isMap,
	isNull,
	isSet,
	isString,
	isSymbol,
	isUndefined,
} from '../utilities.js';
const MAX_DEPTH = 4;
const MAX_ITEMS = 50;
const MAX_STRING = 600;
function sanitizeFields(value, depth) {
	const out = {};
	const keys = Object.keys(value);
	const count = keys.length;
	const shown = count > MAX_ITEMS ? MAX_ITEMS : count;
	for (let index = 0; index < shown; index++) {
		const key = keys[index];
		out[key] = sanitize(value[key], depth + 1);
	}
	if (count > MAX_ITEMS) {
		out['…'] = `+${count - MAX_ITEMS} more`;
	}
	return out;
}
/**
 * Printable copy of a value. Elements stay `<tag#id>`. A `toJSON()` result
 * is printed one level deeper. Map becomes an entries array. Set becomes an array.
 * An invalid date prints `Invalid Date`. An error prints `Name: message`, cut like any string.
 * Any other object prints its own enumerable fields, at most 50, then `…`.
 * @param {*} value - Anything a member read might return.
 * @param {number} [depth=0] - Current nesting level.
 * @returns {*} A JSON-safe value, or a short placeholder.
 */
export function sanitize(value, depth = 0) {
	if (depth > MAX_DEPTH) {
		return '[depth-limit]';
	}
	if (isNull(value) || isUndefined(value)) {
		return value;
	}
	const valueType = typeof value;
	if (valueType === 'number' || valueType === 'boolean') {
		return value;
	}
	if (isString(value)) {
		return truncateText(value, MAX_STRING);
	}
	if (isFunction(value)) {
		return '[fn]';
	}
	if (isSymbol(value) || valueType === 'bigint') {
		return value.toString();
	}
	if (isArray(value)) {
		const sliced = value.slice(0, MAX_ITEMS);
		const out = new Array(sliced.length);
		const slicedCount = sliced.length;
		for (let index = 0; index < slicedCount; index++) {
			out[index] = sanitize(sliced[index], depth + 1);
		}
		if (value.length > MAX_ITEMS) {
			out.push(`[+${value.length - MAX_ITEMS} more]`);
		}
		return out;
	}
	/*
	 * nodeType on a prototype throws Illegal invocation. A prototype prints its fields.
	 */
	if (value.constructor?.prototype === value) {
		return sanitizeFields(value, depth);
	}
	if (isElement(value)) {
		const suffix = value.id ? `#${value.id}` : '';
		return `<${value.localName}${suffix}>`;
	}
	if (isDate(value)) {
		const time = value.getTime();
		if (Number.isFinite(time)) {
			return value.toISOString();
		}
		return 'Invalid Date';
	}
	if (isMap(value)) {
		return sanitize(Array.from(value.entries()), depth + 1);
	}
	if (isSet(value)) {
		return sanitize(Array.from(value.values()), depth + 1);
	}
	if (isError(value)) {
		return truncateText(`${value.name}: ${value.message}`, MAX_STRING);
	}
	if (isFunction(value.toJSON)) {
		const produced = value.toJSON();
		if (produced !== value) {
			return sanitize(produced, depth + 1);
		}
	}
	if (valueType === 'object') {
		return sanitizeFields(value, depth);
	}
	return `[${valueType}]`;
}
