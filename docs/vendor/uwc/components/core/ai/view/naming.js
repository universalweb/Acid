/*
 * naming.js — slugs, component words and sibling keys for the view.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { registry } from '../../dom/registry.js';
import { isString } from '../../utilities.js';
/**
 * Words of letters and digits in any script. Shared by `slug` and `labelSlug`.
 * @param {*} text - Source text.
 * @returns {string[]|null} The words, or null when none remain.
 */
function alphanumericWords(text) {
	if (!isString(text) || text.length === 0) {
		return null;
	}
	return text.match(/[\p{L}\p{N}]+/gu);
}
function camelWords(words, take) {
	let word = '';
	for (let index = 0; index < take; index++) {
		const part = words[index].toLowerCase();
		if (!word) {
			word = part;
			continue;
		}
		word = `${word}${part.charAt(0).toUpperCase()}${part.slice(1)}`;
	}
	return word;
}
export function slug(text) {
	const words = alphanumericWords(text);
	if (!words) {
		return '';
	}
	const take = words.length < 3 ? words.length : 3;
	const word = camelWords(words, take);
	if ((/^\p{N}+$/u).test(word)) {
		return `_${word}`;
	}
	return word;
}
/*
 * Every word, and no digit prefix. Compared with a key base so a three-word
 * cut or a `_` prefix still shows the accessible name.
 */
export function labelSlug(text) {
	const words = alphanumericWords(text);
	if (!words) {
		return '';
	}
	return camelWords(words, words.length);
}
/**
 * Tag after the first hyphen, camelCase. `ui-nav-rail` is `navRail`.
 * @param {Element} element - A component host.
 * @returns {string} Component word.
 */
export function componentWord(element) {
	const tag = element && isString(element.localName) ? element.localName : '';
	const dash = tag.indexOf('-');
	const rest = dash === -1 ? tag : tag.slice(dash + 1);
	const parts = rest.split('-');
	let word = '';
	const count = parts.length;
	for (let index = 0; index < count; index++) {
		const part = parts[index].toLowerCase();
		if (!part) {
			continue;
		}
		if (!word) {
			word = part;
			continue;
		}
		word = `${word}${part.charAt(0).toUpperCase()}${part.slice(1)}`;
	}
	return word || 'group';
}
/**
 * Id lookup. A connected registered component wins over getElementById.
 * @param {string} id - DOM id, without a leading hash.
 * @returns {Element|null} The element, or null.
 */
export function lookupById(id) {
	if (!isString(id) || id.length === 0) {
		return null;
	}
	const registered = registry[id];
	if (registered && registered.isConnected === true) {
		return registered;
	}
	return document.getElementById(id);
}
/**
 * Id that can key a row.
 * Empty when it is missing, contains `.`, or does not resolve to `element`.
 * @param {Element|null|undefined} element - Candidate element.
 * @returns {string} The id, or `''`.
 */
export function usableId(element) {
	const id = element?.id;
	if (!isString(id) || id.length === 0 || id.includes('.')) {
		return '';
	}
	if (lookupById(id) !== element) {
		return '';
	}
	return id;
}
function baseFor(node) {
	if (node.kind === 'text') {
		return 'text';
	}
	const ownId = usableId(node.element);
	if (ownId) {
		return `#${ownId}`;
	}
	if (node.hostId) {
		return `#${node.hostId}`;
	}
	const fromName = slug(node.name);
	if (fromName) {
		return fromName;
	}
	if (node.kind === 'control' && node.element) {
		const fromAttr = slug(node.element.getAttribute('name') || '');
		if (fromAttr) {
			return fromAttr;
		}
	}
	if (node.word) {
		return node.word;
	}
	return 'node';
}
function claimKey(base, claimed) {
	if (!claimed.has(base)) {
		claimed.add(base);
		return base;
	}
	let suffix = 2;
	let candidate = `${base}${suffix}`;
	while (claimed.has(candidate)) {
		suffix += 1;
		candidate = `${base}${suffix}`;
	}
	claimed.add(candidate);
	return candidate;
}
/**
 * One key per child. Non-text children are named first and `#id` keys are
 * claimed before any slug, so text nodes cannot shift a sibling's key.
 * `bases` keeps the unsuffixed base; a trailing digit in a slug is not a counter.
 * @param {object[]} children - Sibling view nodes.
 * @returns {{keys: string[], bases: string[]}} Keys aligned with `children`.
 */
export function keysFor(children) {
	const count = children.length;
	const bases = new Array(count);
	const keys = new Array(count);
	const nonText = [];
	const textIndex = [];
	for (let index = 0; index < count; index++) {
		bases[index] = baseFor(children[index]);
		if (children[index].kind === 'text') {
			textIndex.push(index);
		} else {
			nonText.push(index);
		}
	}
	const claimed = new Set();
	const nonCount = nonText.length;
	for (let index = 0; index < nonCount; index++) {
		const at = nonText[index];
		if (bases[at].charAt(0) !== '#') {
			continue;
		}
		keys[at] = claimKey(bases[at], claimed);
	}
	for (let index = 0; index < nonCount; index++) {
		const at = nonText[index];
		if (keys[at]) {
			continue;
		}
		keys[at] = claimKey(bases[at], claimed);
	}
	const textCount = textIndex.length;
	for (let index = 0; index < textCount; index++) {
		const at = textIndex[index];
		keys[at] = claimKey(bases[at], claimed);
	}
	return {
		keys,
		bases,
	};
}
