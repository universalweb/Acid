/*
	NAME: region
	Author: TM-UWC-i0
	Date: 2026-09-10
	DESCRIPTION: The `<i0-component…>` MARKER GRAMMAR — one owner for finding,
	reading, and splicing a generated region inside a host file. Pure string
	work: no fs, no node:*, no bare specifiers, so core stays self-contained and
	the Node generator, the catalog walker, and any future browser consumer all
	share one definition instead of each carrying a private regex.
	WHY A REGION AND NOT WHOLE-FILE REWRITE. manifest.js is the source of truth,
	but README.md is allowed to carry hand-written prose the manifest does not
	model. Rewriting the whole file on every --sync would eat that prose. A
	delimited region lets the generator own its own output byte-for-byte while
	anything outside the markers is never read and never touched.
	THE BLANK-LINE RULE IS LOAD-BEARING, NOT COSMETIC. In CommonMark an unknown
	HTML tag opens an HTML block that runs until a BLANK LINE. Emitting
	`<i0-component-readme>` immediately followed by markdown makes GitHub treat
	that markdown as raw HTML and render it as literal text — tables and fences
	included. The blank line after the opening tag and before the closing tag is
	what keeps the body rendering as markdown, so it is enforced here in the
	writer rather than left to callers to remember.
	── USAGE ────────────────────────────────────────────────────────
	  findRegion(source, 'i0-component-readme')      → match | null
	  extractRegion(source, 'i0-component-readme')   → inner body
	  spliceRegion(source, 'i0-component-readme', attrs, body) → new source
	  parseOpenTagAttrs('<i0-component name="x">')   → { name: 'x' }
	─────────────────────────────────────────────────────────────────
*/
import {
	isPlainObject,
	isString,
} from '../utilities.js';
const ATTR_PATTERN = (/([a-z][\w-]*)\s*=\s*"([^"]*)"/g);
/**
 * Escape a tag name for embedding in a RegExp source.
 * @param {string} value - literal text
 * @returns {string} escaped text
 */
function escapeRegExp(value) {
	return value.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
/**
 * Build the matcher for one named region. Non-greedy so the FIRST region wins
 * and a second marker later in the file cannot be swallowed into the first.
 * @param {string} tagName - marker element name
 * @returns {RegExp} region matcher
 */
function regionPattern(tagName) {
	const safe = escapeRegExp(tagName);
	return new RegExp(`<${safe}\\b[^>]*>[\\s\\S]*?</${safe}>`);
}
/**
 * Locate a region in a host file.
 * @param {string} source - host file contents
 * @param {string} tagName - marker element name
 * @returns {object | null} { start, end, text, openTag, body } or null
 */
function findRegion(source, tagName) {
	if (!isString(source) || !isString(tagName)) {
		return null;
	}
	const match = regionPattern(tagName).exec(source);
	if (match === null) {
		return null;
	}
	const text = match[0];
	const openEnd = text.indexOf('>') + 1;
	const openTag = text.slice(0, openEnd);
	const body = text.slice(openEnd, text.lastIndexOf(`</${tagName}>`));
	return {
		start: match.index,
		end: match.index + text.length,
		text,
		openTag,
		body: body.trim(),
	};
}
/**
 * Read the body of a region.
 * @param {string} source - host file contents
 * @param {string} tagName - marker element name
 * @returns {string} inner body, trimmed; '' when absent
 */
function extractRegion(source, tagName) {
	const found = findRegion(source, tagName);
	if (found === null) {
		return '';
	}
	return found.body;
}
/**
 * Parse the attributes of an opening marker tag. Values are returned verbatim.
 * @param {string} openTag - e.g. `<i0-component name="accordion">`
 * @returns {object} attribute bag
 */
function parseOpenTagAttrs(openTag) {
	const attrs = {};
	if (!isString(openTag)) {
		return attrs;
	}
	ATTR_PATTERN.lastIndex = 0;
	let match = ATTR_PATTERN.exec(openTag);
	while (match !== null) {
		attrs[match[1]] = match[2];
		match = ATTR_PATTERN.exec(openTag);
	}
	return attrs;
}
/**
 * Serialize an attribute bag. Values are lowercased — the marker is a machine
 * surface that scanners key on, and a mixed-case corpus would force every
 * consumer to case-fold defensively.
 * @param {object} attrs - attribute bag
 * @returns {string} ` a="b" c="d"`, or '' when empty
 */
function formatAttrs(attrs) {
	if (!isPlainObject(attrs)) {
		return '';
	}
	const keys = Object.keys(attrs);
	const keyCount = keys.length;
	const parts = [];
	for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
		const key = keys[keyIndex];
		const value = attrs[key];
		if (!isString(value) || value === '') {
			continue;
		}
		parts.push(`${key}="${value.toLowerCase().replaceAll('"', '&quot;')}"`);
	}
	if (parts.length === 0) {
		return '';
	}
	return ` ${parts.join(' ')}`;
}
/**
 * Render a complete region. Blank lines around the body are mandatory — see
 * the CommonMark note in this file's header.
 * @param {string} tagName - marker element name
 * @param {object} attrs - attribute bag for the opening tag
 * @param {string} body - generated content
 * @returns {string} the region text
 */
function renderRegion(tagName, attrs, body) {
	return `<${tagName}${formatAttrs(attrs)}>\n\n${String(body).trim()}\n\n</${tagName}>`;
}
/**
 * Replace a region in place, preserving every byte outside it. When the host
 * has no such region yet the region is PREPENDED and the prior contents are
 * kept below it — never discarded, because that text is by definition
 * hand-written content this module does not own.
 * @param {string} source - host file contents ('' for a new file)
 * @param {string} tagName - marker element name
 * @param {object} attrs - attribute bag for the opening tag
 * @param {string} body - generated content
 * @returns {string} the updated host file contents
 */
function spliceRegion(source, tagName, attrs, body) {
	const region = renderRegion(tagName, attrs, body);
	const host = isString(source) ? source : '';
	const found = findRegion(host, tagName);
	if (found === null) {
		const trailing = host.trim();
		if (trailing === '') {
			return `${region}\n`;
		}
		return `${region}\n\n${trailing}\n`;
	}
	return `${host.slice(0, found.start)}${region}${host.slice(found.end)}`;
}
export {
	extractRegion,
	findRegion,
	parseOpenTagAttrs,
	renderRegion,
	spliceRegion,
};
