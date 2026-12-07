import { isString } from 'uwc/core/utilities.js';
const LIVE_NOTE = 'This sample needs ui- tags. State is an object or .state.name set to a literal: a string, number, boolean, null, array or object.';
const TAG_NAME = (/^ui-[a-z0-9]+(?:-[a-z0-9]+)*$/);
// A slot name as the tag writes it, so it can ride in the strings of a template.
const SLOT_NAME = (/^[a-z][a-z0-9-]*$/);
const SLOT_ATTRIBUTE = (/(?:^|\s)slot="([a-z][a-z0-9-]*)"/);
const SAMPLE_OPEN = '<div class="demo-live-sample">';
function isSpace(char) {
	return char === ' ' || char === '\n' || char === '\t' || char === '\r';
}
function isBound(char) {
	if (!char) {
		return true;
	}
	const code = char.charCodeAt(0);
	const digit = code >= 48 && code <= 57;
	const upper = code >= 65 && code <= 90;
	const lower = code >= 97 && code <= 122;
	return digit === false && upper === false && lower === false && char !== '_';
}
function skipSpace(text, index) {
	let cursor = index;
	while (isSpace(text[cursor])) {
		cursor += 1;
	}
	return cursor;
}
// A bare key: the identifier shape valueSource writes without quotes.
const BARE_KEY = /[A-Za-z_$][\w$]*/y;
// A number as String(number) writes it, exponent included.
const NUMBER = /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const KEYWORDS = [
	['true', true],
	['false', false],
	['null', null],
];
// Nesting deeper than this reads as a failed sample, so a typed bracket run cannot exhaust the stack.
const MAX_DEPTH = 16;
function readString(text, index) {
	const quote = text[index];
	let cursor = index + 1;
	let value = '';
	while (cursor < text.length) {
		const char = text[cursor];
		if (char === '\\') {
			const next = text[cursor + 1];
			value += next === 'n' ? '\n' : next || '';
			cursor += 2;
			continue;
		}
		if (char === quote) {
			return {
				value,
				end: cursor + 1,
			};
		}
		value += char;
		cursor += 1;
	}
	return null;
}
// An object key: a quoted string or a bare identifier.
function readKey(text, index) {
	const quote = text[index];
	if (quote === '\'' || quote === '"') {
		return readString(text, index);
	}
	BARE_KEY.lastIndex = index;
	const bare = BARE_KEY.exec(text);
	if (!bare) {
		return null;
	}
	return {
		value: bare[0],
		end: index + bare[0].length,
	};
}
// A literal keyword: true, false or null, standing alone.
function readKeyword(text, index) {
	const count = KEYWORDS.length;
	for (let keywordIndex = 0; keywordIndex < count; keywordIndex += 1) {
		const [
			word,
			value,
		] = KEYWORDS[keywordIndex];
		if (text.startsWith(word, index) && isBound(text[index + word.length])) {
			return {
				value,
				end: index + word.length,
			};
		}
	}
	return null;
}
/*
 * One literal: a string, a number, true, false, null, an array or an object,
 * as valueSource writes them. A reader over the text alone, never eval.
 */
function readValue(text, index, depth = 0) {
	const quote = text[index];
	if (quote === '\'' || quote === '"') {
		return readString(text, index);
	}
	if (quote === '[') {
		return readArray(text, index, depth);
	}
	if (quote === '{') {
		return readObject(text, index, depth);
	}
	const keyword = readKeyword(text, index);
	if (keyword) {
		return keyword;
	}
	NUMBER.lastIndex = index;
	const number = NUMBER.exec(text);
	if (number) {
		return {
			value: Number(number[0]),
			end: index + number[0].length,
		};
	}
	return null;
}
function readArray(text, index, depth = 0) {
	if (text[index] !== '[' || depth >= MAX_DEPTH) {
		return null;
	}
	const value = [];
	let cursor = skipSpace(text, index + 1);
	while (cursor < text.length) {
		if (text[cursor] === ']') {
			return {
				value,
				end: cursor + 1,
			};
		}
		const parsed = readValue(text, cursor, depth + 1);
		if (!parsed) {
			return null;
		}
		value.push(parsed.value);
		cursor = skipSpace(text, parsed.end);
		if (text[cursor] === ',') {
			cursor = skipSpace(text, cursor + 1);
			continue;
		}
		if (text[cursor] !== ']') {
			return null;
		}
	}
	return null;
}
function readObject(text, index, depth = 0) {
	if (text[index] !== '{' || depth >= MAX_DEPTH) {
		return null;
	}
	const value = {};
	let cursor = skipSpace(text, index + 1);
	while (cursor < text.length) {
		if (text[cursor] === '}') {
			return {
				value,
				end: cursor + 1,
			};
		}
		const key = readKey(text, cursor);
		if (!key || key.value === '__proto__') {
			return null;
		}
		cursor = skipSpace(text, key.end);
		if (text[cursor] !== ':') {
			return null;
		}
		cursor = skipSpace(text, cursor + 1);
		const parsed = readValue(text, cursor, depth + 1);
		if (!parsed) {
			return null;
		}
		value[key.value] = parsed.value;
		cursor = skipSpace(text, parsed.end);
		if (text[cursor] === ',') {
			cursor = skipSpace(text, cursor + 1);
			continue;
		}
		if (text[cursor] !== '}') {
			return null;
		}
	}
	return null;
}
function copyState(target, source) {
	const keys = Object.keys(source);
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		target[keys[index]] = source[keys[index]];
	}
}
// .state=${{ }} and .state.name=${literal}. Anything else in the tag is left unread.
function readState(attrs) {
	const state = {};
	let cursor = 0;
	while (cursor < attrs.length) {
		const dot = attrs.indexOf('.state', cursor);
		if (dot < 0) {
			return state;
		}
		const rest = attrs.slice(dot);
		if (rest.startsWith('.state=${')) {
			const stateObject = readObject(attrs, dot + '.state=${'.length);
			if (!stateObject) {
				return null;
			}
			copyState(state, stateObject.value);
			cursor = stateObject.end;
			continue;
		}
		const key = (/^\.state\.([A-Za-z_][\w]*)=\$\{/).exec(rest);
		if (!key) {
			cursor = dot + 6;
			continue;
		}
		const parsed = readValue(attrs, dot + key[0].length);
		if (!parsed || attrs[parsed.end] !== '}') {
			return null;
		}
		state[key[1]] = parsed.value;
		cursor = parsed.end + 1;
	}
	return state;
}
/*
 * The first `>` outside every `${…}` expression, so a `>` inside a state value
 * stays in the tag. Inside an expression a quoted string is skipped whole
 * (escapes as readString reads them), so its braces do not count. -1 when
 * there is none.
 */
function tagEnd(text, openIndex) {
	let depth = 0;
	let cursor = openIndex;
	while (cursor < text.length) {
		const char = text[cursor];
		if (depth === 0) {
			if (char === '>') {
				return cursor;
			}
			if (char === '$' && text[cursor + 1] === '{') {
				depth = 1;
				cursor += 2;
				continue;
			}
			cursor += 1;
			continue;
		}
		if (char === '\'' || char === '"' || char === '`') {
			const quoted = readString(text, cursor);
			if (!quoted) {
				return -1;
			}
			cursor = quoted.end;
			continue;
		}
		if (char === '{') {
			depth += 1;
		} else if (char === '}') {
			depth -= 1;
		}
		cursor += 1;
	}
	return -1;
}
function readNodes(text, closer) {
	const nodes = [];
	let index = 0;
	while (index < text.length) {
		const openIndex = text.indexOf('<', index);
		if (openIndex < 0) {
			break;
		}
		if (closer && text.startsWith(closer, openIndex)) {
			return {
				nodes,
				end: openIndex + closer.length,
				ok: true,
			};
		}
		if (text.startsWith('<!--', openIndex)) {
			const comment = text.indexOf('-->', openIndex + 4);
			index = comment < 0 ? text.length : comment + 3;
			continue;
		}
		if (text.startsWith('<ui-', openIndex) === false) {
			index = openIndex + 1;
			continue;
		}
		const end = tagEnd(text, openIndex);
		if (end < 0) {
			return {
				nodes,
				end: text.length,
				ok: false,
			};
		}
		let head = text.slice(openIndex + 1, end).trim();
		const selfClose = head.endsWith('/');
		if (selfClose) {
			head = head.slice(0, -1).trim();
		}
		const space = head.search(/\s/);
		const tag = space < 0 ? head : head.slice(0, space);
		const attrs = space < 0 ? '' : head.slice(space + 1);
		const state = TAG_NAME.test(tag) ? readState(attrs) : null;
		if (!state) {
			return {
				nodes,
				end: text.length,
				ok: false,
			};
		}
		const node = {
			tag,
			slot: SLOT_ATTRIBUTE.exec(attrs)?.[1] ?? '',
			state,
			children: [],
		};
		nodes.push(node);
		if (selfClose) {
			index = end + 1;
			continue;
		}
		const inner = readNodes(text.slice(end + 1), `</${tag}>`);
		if (inner.ok === false) {
			return {
				nodes,
				end: text.length,
				ok: false,
			};
		}
		node.children = inner.nodes;
		index = end + 1 + inner.end;
	}
	if (closer) {
		return {
			nodes,
			end: text.length,
			ok: false,
		};
	}
	return {
		nodes,
		end: text.length,
		ok: true,
	};
}
export function readDemoNodes(source) {
	if (!isString(source)) {
		return {
			ok: false,
			nodes: [],
			message: LIVE_NOTE,
		};
	}
	const read = readNodes(source, '');
	if (read.ok === false) {
		return {
			ok: false,
			nodes: [],
			message: LIVE_NOTE,
		};
	}
	return {
		ok: true,
		nodes: read.nodes,
		message: '',
	};
}
/*
 * One node as static text and a bound value: `<tag .state=`, the state, then
 * `>`, its children and `</tag>`. The text left open between two values rides
 * in `out.text` until the next value closes it.
 */
function writeNodes(nodes, out) {
	const count = nodes.length;
	for (let index = 0; index < count; index += 1) {
		const node = nodes[index];
		const slot = SLOT_NAME.test(node.slot ?? '') ? ` slot="${node.slot}"` : '';
		out.strings.push(`${out.text}<${node.tag}${slot} .state=`);
		out.values.push(node.state);
		out.text = '>';
		writeNodes(node.children, out);
		out.text += `</${node.tag}>`;
	}
}
/**
 * The nodes as the strings and values of one template, ready for
 * `this.htmlElement(strings, ...values)`. The nodes sit in one wrapper, because
 * htmlElement builds exactly one root. Only strict `ui-` tag names reach the
 * strings (readDemoNodes holds each to one); every state object is a value. The
 * strings array is new for each call, so the recipe cache that keys on it is
 * collected with it.
 * @param {Array<{ tag: string, state: object, children: Array }>} nodes - Nodes from `readDemoNodes`.
 * @returns {{ strings: string[], values: object[] }} The template parts; `values` is empty for no nodes.
 */
export function demoTemplate(nodes) {
	const out = {
		strings: [],
		values: [],
		text: SAMPLE_OPEN,
	};
	writeNodes(nodes, out);
	out.strings.push(`${out.text}</div>`);
	return {
		strings: Object.freeze(out.strings),
		values: out.values,
	};
}
/**
 * One host and the children it slots as one template, the host its root:
 * `<tag .state=`, the host's state, `>`, the children and `</tag>`. The host's
 * tag is held to a ui- name as each child's is. Like demoTemplate, the strings
 * array is new for each call.
 * @param {{ tag: string, state: object, children: Array }} node - The host, its state and its children (nodes from `readDemoNodes`).
 * @returns {{ strings: string[], values: object[] }|null} The template parts, or null for a tag that is not a ui- name.
 */
export function hostTemplate(node) {
	if (!TAG_NAME.test(node.tag)) {
		return null;
	}
	const out = {
		strings: [],
		values: [],
		text: '',
	};
	writeNodes([node], out);
	out.strings.push(out.text);
	return {
		strings: Object.freeze(out.strings),
		values: out.values,
	};
}
