/*
 * read.js — map, inspect and find over one view tree.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import {
	isElement,
	isNull,
	isString,
	isUndefined,
} from '../../utilities.js';
import { readManifest } from '../manifest.js';
import { encodeView, findDescriptor, findInView } from './encode.js';
import { targetElement, walkAddressed } from './resolve.js';
import { buildView, standsFor } from './tree.js';
/**
 * Map mode. Children of the target, with no text, values or options.
 * @param {Element|string|null} [target] - Element or address. Absent reads `document.body`.
 * @param {object} [opts] - `from`, `limit`, `budget`, `fanout`.
 * @returns {object} Plain JSON tree.
 */
export function map(target, opts) {
	const element = targetElement(target);
	const settings = opts ?? {};
	return encodeView(buildView(element), {
		detail: false,
		from: settings.from,
		limit: settings.limit,
		budget: settings.budget,
		fanout: settings.fanout,
	});
}
/**
 * Detail mode. `$`, then `?` when the target's manifest answers ok, then children.
 * @param {Element|string|null} [target] - Element or address. Absent reads `document.body`.
 * @param {object} [opts] - `from`, `limit`, `budget`, `fanout`.
 * @returns {Promise<object>} Plain JSON tree.
 */
export async function inspect(target, opts) {
	const element = targetElement(target);
	const settings = opts ?? {};
	const encoded = encodeView(buildView(element), {
		detail: true,
		from: settings.from,
		limit: settings.limit,
		budget: settings.budget,
		fanout: settings.fanout,
	});
	const description = await manifestDescription(element);
	if (!description) {
		return encoded;
	}
	return withDescription(encoded, description);
}
async function manifestDescription(element) {
	if (!isElement(element) || element.isWebComponent !== true) {
		return '';
	}
	const manifest = await readManifest(element);
	if (!manifest || !isString(manifest.description) || manifest.description.length === 0) {
		return '';
	}
	return manifest.description;
}
function withDescription(encoded, description) {
	const printed = {};
	if (Object.hasOwn(encoded, '$')) {
		printed.$ = encoded.$;
	}
	printed['?'] = description;
	const keys = Object.keys(encoded);
	const count = keys.length;
	for (let index = 0; index < count; index++) {
		const key = keys[index];
		if (key === '$') {
			continue;
		}
		printed[key] = encoded[key];
	}
	return printed;
}
/**
 * Detail-mode search from `document.body`. Addresses are absolute.
 * Absent `target` searches the whole body.
 * @param {string} query - Substring of a name, word or text.
 * @param {Element|string|null} [target] - When set, only nodes inside it.
 * @returns {object} Address to descriptor, plus `+` when truncated.
 */
function findNodes(query, target) {
	let scope = null;
	if (!isUndefined(target) && !isNull(target)) {
		scope = targetElement(target);
	}
	return findInView(buildView(document.body), query, scope);
}
export { findNodes as find };
function takeAddress(node, address, base, element, hit) {
	if (standsFor(node, element)) {
		hit.address = address;
		hit.descriptor = findDescriptor(node, base);
		return false;
	}
	return true;
}
/**
 * Address of the row that stands for `element` in the view of `document.body`.
 * The row is its own, or the row the view folded it into. `$` is the descriptor `find` prints. A miss has no `$`.
 * @param {*} element - Candidate element.
 * @returns {{address: string|null, $?: string}} That row's address and descriptor, or `{ address: null }` when no row stands for it.
 */
export function locate(element) {
	if (!isElement(element)) {
		return {
			address: null,
		};
	}
	const hit = {
		address: null,
		descriptor: '',
	};
	walkAddressed(buildView(document.body), (node, address, base) => {
		return takeAddress(node, address, base, element, hit);
	});
	if (hit.address === null) {
		return {
			address: null,
		};
	}
	return {
		address: hit.address,
		$: hit.descriptor,
	};
}
/**
 * Address of the row that stands for `element`, from `document.body`.
 * The row is its own, or the row the view folded it into.
 * @param {*} element - Candidate element.
 * @returns {string|null} The address, or null when no row stands for it.
 */
export function addressOf(element) {
	return locate(element).address;
}
