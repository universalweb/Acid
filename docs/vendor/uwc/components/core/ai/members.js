/*
 * members.js — read, write and call through a dotted path, with a ^ hop
 * to the component that renders the target.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { closestFlat } from '../dom/flatTree.js';
import { methodSignature } from '../manifest/readme.js';
import { rowValues, valueSource } from '../manifest/values.js';
import {
	getValueAtPath,
	isArray,
	isElement,
	isFunction,
	isObject,
	isPlainObject,
	isString,
} from '../utilities.js';
import { invalidParams, notFound } from './errors.js';
import { readInheritedManifest } from './manifest.js';
import { sanitize } from './sanitize.js';
import { settle } from './settle.js';
import { locate } from './view/read.js';
import { targetElement } from './view/resolve.js';
/**
 * Summary of the owner, or a sanitized value at `path`.
 * A leading `^` hops to the next enclosing component.
 * @param {Element|string} target - Element or address.
 * @param {string} [path] - Dotted path. Absent, or only carets, returns the summary.
 * @returns {Promise<object|*>} Summary object, or a sanitized value.
 * @throws {{code: number, message: string}} When the address or a `^` hop misses.
 */
export async function get(target, path) {
	const element = targetElement(target);
	if (!isString(path) || path.length === 0) {
		return summarize(element);
	}
	const climbed = peel(element, path);
	if (!climbed) {
		throw notFound(path);
	}
	if (climbed.rest.length === 0) {
		return summarize(climbed.owner);
	}
	return sanitize(getValueAtPath(climbed.owner, climbed.rest));
}
/**
 * Assign the last segment. Missing intermediates are refused and not created.
 * The address in the result is absolute, from the document body, and names the target, not the `^` owner.
 * @param {Element|string} target - Element or address.
 * @param {string} path - Dotted path. A leading `^` hops outward.
 * @param {*} value - Value to assign.
 * @returns {Promise<{ok: true, address: string|null, $?: string}>} Where the target is after the write.
 * @throws {{code: number, message: string}} When the path cannot be written.
 */
export async function set(target, path, value) {
	const element = targetElement(target);
	const climbed = located(element, path, 'set');
	const place = holderFor(climbed.owner, climbed.rest);
	if (!canHold(place.holder) || place.last.length === 0) {
		throw invalidParams(`cannot set ${path}`);
	}
	place.holder[place.last] = value;
	await settle();
	return {
		ok: true,
		...locate(element),
	};
}
/**
 * Call the function at `path` with `args`, then sanitize the result.
 * @param {Element|string} target - Element or address.
 * @param {string} path - Dotted path. A leading `^` hops outward.
 * @param {Array} [args=[]] - Arguments.
 * @returns {Promise<*>} Sanitized return value.
 * @throws {{code: number, message: string}} When the path is not a function. A thrown call rejects with that error.
 */
export async function invoke(target, path, args = []) {
	if (!isArray(args)) {
		throw invalidParams('args must be an array');
	}
	const climbed = located(target, path, 'invoke');
	const place = holderFor(climbed.owner, climbed.rest);
	if (!canHold(place.holder) || place.last.length === 0) {
		throw invalidParams(`cannot invoke ${path}`);
	}
	const fn = place.holder[place.last];
	if (!isFunction(fn)) {
		throw invalidParams(`cannot invoke ${path}`);
	}
	const result = await Reflect.apply(fn, place.holder, args);
	await settle();
	return sanitize(result);
}
function located(target, path, verb) {
	const element = targetElement(target);
	if (!isString(path) || path.length === 0) {
		throw invalidParams('path is required');
	}
	const climbed = peel(element, path);
	if (!climbed) {
		throw notFound(path);
	}
	if (climbed.rest.length === 0) {
		throw invalidParams(`cannot ${verb} ${path}`);
	}
	return climbed;
}
/*
 * `__proto__` walks onto Object.prototype, so a write would land on every object.
 * `constructor` and `prototype` stay reachable.
 */
function assertAllowedPath(path) {
	let rest = path;
	while (rest.charAt(0) === '^') {
		rest = rest.slice(1);
	}
	const parts = rest.split('.');
	const count = parts.length;
	for (let index = 0; index < count; index++) {
		if (parts[index] === '__proto__') {
			throw invalidParams(`${path} is not an allowed path`);
		}
	}
}
function peel(element, path) {
	assertAllowedPath(path);
	let owner = element;
	let rest = path;
	while (rest.charAt(0) === '^') {
		owner = enclosingComponent(owner);
		if (!owner) {
			return null;
		}
		rest = rest.slice(1);
	}
	return {
		owner,
		rest,
	};
}
function isComponentNode(node) {
	return isElement(node) && node.isWebComponent === true;
}
function enclosingComponent(element) {
	return closestFlat(element, isComponentNode);
}
function holderFor(owner, path) {
	const dot = path.lastIndexOf('.');
	if (dot === -1) {
		return {
			holder: owner,
			last: path,
		};
	}
	return {
		holder: getValueAtPath(owner, path.slice(0, dot)),
		last: path.slice(dot + 1),
	};
}
function canHold(value) {
	return isObject(value) || isFunction(value);
}
async function summarize(element) {
	const up = upTags(element);
	if (element.isWebComponent === true) {
		return componentSummary(element, up);
	}
	return {
		$: element.localName,
		attributes: attributeMap(element),
		up,
	};
}
async function componentSummary(element, up) {
	const summary = {};
	summary.$ = element.localName;
	const manifest = await readInheritedManifest(element);
	if (manifest && isString(manifest.description) && manifest.description.length > 0) {
		summary['?'] = manifest.description;
	}
	if (isObject(element.STATE)) {
		summary.state = sanitize(element.STATE);
	}
	const listed = manifestMethodLines(manifest);
	if (listed === null) {
		summary.methods = methodSignatures(element);
	} else {
		summary.methods = listed;
	}
	if (manifest && isArray(manifest.attributes)) {
		summary.attributes = attributeLines(manifest.attributes);
	}
	if (manifest && isArray(manifest.events)) {
		summary.events = eventNames(manifest.events);
	}
	summary.up = up;
	return summary;
}
/**
 * Manifest method rows as `name(params) — description`. A row with no
 * description is the signature alone. Null when there are no rows, so the
 * caller keeps the reflected signatures.
 * @param {object|null} manifest - The component manifest.
 * @returns {string[]|null} One line per row, or null.
 */
function manifestMethodLines(manifest) {
	if (!manifest || !isArray(manifest.methods) || manifest.methods.length === 0) {
		return null;
	}
	const lines = [];
	const count = manifest.methods.length;
	for (let index = 0; index < count; index++) {
		const row = manifest.methods[index];
		const signature = methodSignature(row);
		if (signature === '') {
			continue;
		}
		let description = '';
		if (isPlainObject(row) && isString(row.description)) {
			description = row.description.trim();
		}
		if (description === '') {
			lines.push(signature);
			continue;
		}
		lines.push(`${signature} — ${description}`);
	}
	if (lines.length === 0) {
		return null;
	}
	return lines;
}
function attributeLines(rows) {
	const out = {};
	const count = rows.length;
	for (let index = 0; index < count; index++) {
		const row = rows[index];
		if (!isPlainObject(row) || !isString(row.name) || row.name.length === 0) {
			continue;
		}
		const attrType = isString(row.type) ? row.type : '';
		const description = isString(row.description) ? row.description : '';
		let line = `${attrType} — ${description}`;
		const values = rowValues(row);
		const valueCount = values.length;
		if (valueCount > 0) {
			const sources = [];
			for (let valueIndex = 0; valueIndex < valueCount; valueIndex++) {
				sources.push(valueSource(values[valueIndex]));
			}
			line += ` Values: ${sources.join(', ')}.`;
		}
		out[row.name] = line;
	}
	return out;
}
function eventNames(rows) {
	const out = [];
	const count = rows.length;
	for (let index = 0; index < count; index++) {
		const row = rows[index];
		if (isString(row)) {
			out.push(row);
			continue;
		}
		if (isPlainObject(row) && isString(row.name)) {
			out.push(row.name);
		}
	}
	return out;
}
function attributeMap(element) {
	const out = {};
	const attrs = element.attributes;
	if (!attrs) {
		return out;
	}
	const count = attrs.length;
	for (let index = 0; index < count; index++) {
		out[attrs[index].name] = sanitize(attrs[index].value);
	}
	return out;
}
function upTags(element) {
	const tags = [];
	let current = enclosingComponent(element);
	while (current) {
		tags.push(current.localName);
		current = enclosingComponent(current);
	}
	return tags;
}
function isMethodStop(proto) {
	return Object.getPrototypeOf(proto) === HTMLElement.prototype;
}
function methodSignatures(instance) {
	const rows = [];
	let proto = Object.getPrototypeOf(instance);
	while (proto && isMethodStop(proto) === false) {
		collectMethods(proto, rows);
		proto = Object.getPrototypeOf(proto);
	}
	return rows;
}
function collectMethods(proto, rows) {
	const methodNames = Object.getOwnPropertyNames(proto);
	const count = methodNames.length;
	for (let index = 0; index < count; index++) {
		const methodName = methodNames[index];
		if (methodName === 'constructor') {
			continue;
		}
		const described = Object.getOwnPropertyDescriptor(proto, methodName);
		if (!described || !isFunction(described.value)) {
			continue;
		}
		rows.push(signatureOf(described.value, methodName));
	}
}
function signatureOf(fn, methodName) {
	const source = Reflect.apply(Function.prototype.toString, fn, []);
	const parenAt = source.indexOf('(');
	if (parenAt === -1) {
		return `${methodName}/${fn.length}`;
	}
	let depth = 0;
	const count = source.length;
	for (let index = parenAt; index < count; index++) {
		const char = source.charAt(index);
		if (char === '(') {
			depth += 1;
		} else if (char === ')') {
			depth -= 1;
			if (depth === 0) {
				return `${methodName}${source.slice(parenAt, index + 1)}`;
			}
		}
	}
	return `${methodName}/${fn.length}`;
}
