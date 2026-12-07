/*
 * resolve.js — turn an address back into the element it names,
 * and walk the addresses of a built view.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import {
	isElement, isNull, isString, isUndefined,
} from '../../utilities.js';
import { notFound } from '../errors.js';
import { keysFor, lookupById } from './naming.js';
import { buildView } from './tree.js';
/**
 * Element, `#id` or a dotted path. A miss is null. Text leaves are not addressable.
 * @param {Element|string} address - What to resolve.
 * @param {Element} [root] - Path root. Defaults to `document.body`.
 * @returns {Element|null} The element, or null.
 */
export function resolve(address, root) {
	if (isElement(address)) {
		return address;
	}
	if (!isString(address) || address.length === 0) {
		return null;
	}
	if (address.charAt(0) === '#') {
		return resolveId(address);
	}
	return resolvePath(address, root ?? document.body);
}
function resolveId(address) {
	const restAt = address.indexOf('.');
	const id = restAt === -1 ? address.slice(1) : address.slice(1, restAt);
	const rest = restAt === -1 ? '' : address.slice(restAt + 1);
	if (!id) {
		return null;
	}
	const found = lookupById(id);
	if (!found) {
		return null;
	}
	if (!rest) {
		return found;
	}
	return resolvePath(rest, found);
}
function resolvePath(address, root) {
	if (!isElement(root)) {
		return null;
	}
	const segments = address.split('.');
	let node = buildView(root);
	const count = segments.length;
	for (let index = 0; index < count; index++) {
		const segment = segments[index];
		if (!segment) {
			return null;
		}
		const kids = node.children;
		const assigned = keysFor(kids);
		let next = null;
		const childCount = kids.length;
		for (let childIndex = 0; childIndex < childCount; childIndex++) {
			if (assigned.keys[childIndex] === segment) {
				next = kids[childIndex];
				break;
			}
		}
		if (!next || next.kind === 'text') {
			return null;
		}
		node = next;
	}
	return node.element || null;
}
/**
 * Element for a target the caller did provide. A miss throws notFound.
 * @param {Element|string} target - Element or address.
 * @returns {Element} The element.
 * @throws {{code: number, message: string}} When `target` does not resolve.
 */
export function requireElement(target) {
	if (isElement(target)) {
		return target;
	}
	const found = resolve(target);
	if (found) {
		return found;
	}
	throw notFound(isString(target) ? target : String(target));
}
/**
 * Element or address used as a map target. Absent means `document.body`.
 * @param {Element|string|null|undefined} target - Caller target.
 * @returns {Element} The element to read.
 * @throws {{code: number, message: string}} When an address does not resolve.
 */
export function targetElement(target) {
	if (isUndefined(target) || isNull(target)) {
		return document.body;
	}
	return requireElement(target);
}
/*
 * Addresses are the keys of children, so `root` has none of its own.
 * Text is not addressable. `visit` returning false ends the walk.
 */
function walkAddressLevel(node, prefix, visit) {
	const kids = node.children;
	const assigned = keysFor(kids);
	const count = kids.length;
	for (let index = 0; index < count; index++) {
		const child = kids[index];
		if (child.kind === 'text') {
			continue;
		}
		const key = assigned.keys[index];
		const address = prefix ? `${prefix}.${key}` : key;
		if (visit(child, address, assigned.bases[index]) === false) {
			return false;
		}
		if (walkAddressLevel(child, address, visit) === false) {
			return false;
		}
	}
	return true;
}
/**
 * Pre-order over every non-text node below `root`.
 * @param {object} root - View node. Not visited.
 * @param {Function} visit - `(node, address, base)`. Return false to stop.
 * @returns {void}
 */
export function walkAddressed(root, visit) {
	walkAddressLevel(root, '', visit);
}
