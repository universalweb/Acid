/*
 * Split code slices into browser spellcheck words. Identifiers stay whole.
 * Strings, comments, and uncolored text are scanned for standalone words.
 * A JavaScript keyword is not a spelling word. A word cut in two by a mark
 * is left unchecked, so the browser does not flag the pieces.
 */
import { isJsKeyword } from 'uwc/core/format/codeTokens.js';
const WORD = /[A-Za-z_$][A-Za-z0-9_$']*/g;
const WORD_EDGE = /[A-Za-z0-9_$']/;
function nextWord(text, from) {
	WORD.lastIndex = from;
	const match = WORD.exec(text);
	if (!match) {
		return null;
	}
	return {
		index: match.index,
		text: match[0],
	};
}
function piece(slice, text, offset, spell) {
	return {
		text,
		role: slice.role,
		mark: slice.mark,
		tooltip: slice.tooltip,
		style: slice.style,
		key: `${slice.key}:${offset}`,
		spell,
	};
}
function wordEdge(text, end) {
	if (!text) {
		return false;
	}
	const index = end ? text.length - 1 : 0;
	if (index < 0) {
		return false;
	}
	return WORD_EDGE.test(text.charAt(index));
}
function wordBroken(text, start, end, previous, next) {
	if (start === 0 && previous && wordEdge(previous.text, true) && wordEdge(text, false)) {
		return true;
	}
	if (end === text.length && next && wordEdge(text, true) && wordEdge(next.text, false)) {
		return true;
	}
	return false;
}
function spellWord(text, word, start, end, previous, next) {
	if (word.length < 2) {
		return false;
	}
	if (wordBroken(text, start, end, previous, next)) {
		return false;
	}
	if (isJsKeyword(word)) {
		return false;
	}
	return true;
}
function splitSlice(out, slice, previous, next) {
	const text = slice.text;
	let cursor = 0;
	while (cursor < text.length) {
		const match = nextWord(text, cursor);
		if (!match) {
			out.push(piece(slice, text.slice(cursor), cursor, false));
			return;
		}
		if (match.index > cursor) {
			out.push(piece(slice, text.slice(cursor, match.index), cursor, false));
		}
		const end = match.index + match.text.length;
		const spell = spellWord(text, match.text, match.index, end, previous, next);
		out.push(piece(slice, match.text, match.index, spell));
		cursor = end;
	}
}
/**
 * Whether this token role is scanned for standalone words.
 * @param {string} role - Slice role from the line index.
 * @returns {boolean} True for plain text, strings, comments, and templates.
 */
function splitsRole(role) {
	return role === '' || role === 'string' || role === 'comment' || role === 'template';
}
/**
 * Split slices into browser spellcheck words.
 * @param {object[]} slices - Paint slices for one line.
 * @param {boolean} enabled - Host asked for native spellcheck.
 * @returns {object[]} Slices, with `spell` set when enabled.
 */
export function spellPieces(slices, enabled) {
	if (enabled !== true || !slices) {
		return slices;
	}
	const out = [];
	for (let index = 0; index < slices.length; index += 1) {
		const slice = slices[index];
		const previous = index > 0 ? slices[index - 1] : null;
		const next = index + 1 < slices.length ? slices[index + 1] : null;
		if (slice.role === 'name') {
			const spell = slice.text.length >= 2 && isJsKeyword(slice.text) === false;
			out.push(piece(slice, slice.text, 0, spell));
			continue;
		}
		if (splitsRole(slice.role)) {
			splitSlice(out, slice, previous, next);
			continue;
		}
		out.push(piece(slice, slice.text, 0, false));
	}
	return out;
}
