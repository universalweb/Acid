/*
	DESCRIPTION: Tokens for HTML that carries JavaScript template holes.
	A hole is `${...}` in a tag, an attribute, or the text. The markup
	keeps the code block's kind names. The expression inside a hole is
	read as JavaScript, so a quoted string keeps its spaces.
	── USAGE ────────────────────────────────────────────────────────────
	  templateMarkupTokens('<b .state.title=${\'North plant\'}>')
	    → the string token is 'North plant', quotes included
	─────────────────────────────────────────────────────────────────────
*/
import { isString } from '../utilities.js';
import { isJsKeyword } from './codeTokens.js';
import {
	isDigit, isNameChar, isNameStart, isSpace, pushToken, readQuote, readSpace,
} from './tokenScan.js';
/**
 * Tokens for markup that may contain `${...}` holes.
 * The token texts join back to `value`.
 * @param {*} value - Source text.
 * @returns {{ kind: string, text: string }[]} Tokens.
 */
export function templateMarkupTokens(value) {
	if (!isString(value) || value.length === 0) {
		return [];
	}
	const tokens = [];
	const sourceLength = value.length;
	let index = 0;
	while (index < sourceLength) {
		if (value.startsWith('<!--', index)) {
			const marker = value.indexOf('-->', index + 4);
			const commentEnd = marker === -1 ? sourceLength : marker + 3;
			pushToken(tokens, 'comment', value.slice(index, commentEnd));
			index = commentEnd;
			continue;
		}
		if (value.startsWith('${', index)) {
			index = appendHole(tokens, value, index);
			continue;
		}
		if (value[index] === '<') {
			index = readTag(tokens, value, index);
			continue;
		}
		const nextHole = value.indexOf('${', index);
		const nextTag = value.indexOf('<', index);
		let end = sourceLength;
		if (nextHole !== -1 && nextHole < end) {
			end = nextHole;
		}
		if (nextTag !== -1 && nextTag < end) {
			end = nextTag;
		}
		pushToken(tokens, '', value.slice(index, end));
		index = end;
	}
	return tokens;
}
/**
 * Read one `${...}` hole, including the braces. Strings, comments, and
 * nested braces stay inside the hole.
 * @param {object[]} tokens - Token list to append to.
 * @param {string} value - Source text.
 * @param {number} index - Index of `$`.
 * @returns {number} Index after the hole.
 */
function appendHole(tokens, value, index) {
	pushToken(tokens, 'punctuation', '$');
	pushToken(tokens, 'punctuation', '{');
	const sourceLength = value.length;
	let cursor = index + 2;
	let depth = 1;
	while (cursor < sourceLength && depth > 0) {
		const char = value[cursor];
		if (char === '\'' || char === '"') {
			const body = readQuote(value, cursor, char);
			pushToken(tokens, 'string', body);
			cursor += body.length;
			continue;
		}
		if (char === '`') {
			const body = readTemplateLiteral(value, cursor);
			pushToken(tokens, 'template', body);
			cursor += body.length;
			continue;
		}
		if (char === '/' && value[cursor + 1] === '/') {
			const lineEnd = value.indexOf('\n', cursor);
			const commentEnd = lineEnd === -1 ? sourceLength : lineEnd;
			pushToken(tokens, 'comment', value.slice(cursor, commentEnd));
			cursor = commentEnd;
			continue;
		}
		if (char === '/' && value[cursor + 1] === '*') {
			const marker = value.indexOf('*/', cursor + 2);
			const commentEnd = marker === -1 ? sourceLength : marker + 2;
			pushToken(tokens, 'comment', value.slice(cursor, commentEnd));
			cursor = commentEnd;
			continue;
		}
		if (isDigit(char)) {
			const number = readNumber(value, cursor);
			pushToken(tokens, 'number', number);
			cursor += number.length;
			continue;
		}
		if (isNameStart(char)) {
			const word = readWord(value, cursor);
			const kind = isJsKeyword(word) ? 'keyword' : 'name';
			pushToken(tokens, kind, word);
			cursor += word.length;
			continue;
		}
		if (isSpace(char)) {
			const space = readSpace(value, cursor);
			pushToken(tokens, 'space', space);
			cursor += space.length;
			continue;
		}
		if (char === '{') {
			depth += 1;
			pushToken(tokens, 'punctuation', char);
			cursor += 1;
			continue;
		}
		if (char === '}') {
			depth -= 1;
			pushToken(tokens, 'punctuation', char);
			cursor += 1;
			continue;
		}
		pushToken(tokens, 'punctuation', char);
		cursor += 1;
	}
	return cursor;
}
function readTag(tokens, value, index) {
	const sourceLength = value.length;
	pushToken(tokens, 'punctuation', '<');
	let cursor = index + 1;
	if (value[cursor] === '/') {
		pushToken(tokens, 'punctuation', '/');
		cursor += 1;
	}
	if (value[cursor] === '!') {
		const marker = value.indexOf('>', cursor);
		const tagEnd = marker === -1 ? sourceLength : marker;
		pushToken(tokens, 'keyword', value.slice(cursor, tagEnd));
		if (marker !== -1) {
			pushToken(tokens, 'punctuation', '>');
			return marker + 1;
		}
		return sourceLength;
	}
	const tag = readWord(value, cursor);
	pushToken(tokens, 'keyword', tag);
	cursor += tag.length;
	while (cursor < sourceLength && value[cursor] !== '>') {
		if (isSpace(value[cursor])) {
			const space = readSpace(value, cursor);
			pushToken(tokens, 'space', space);
			cursor += space.length;
			continue;
		}
		if (value[cursor] === '/') {
			pushToken(tokens, 'punctuation', value[cursor]);
			cursor += 1;
			continue;
		}
		if (value.startsWith('${', cursor)) {
			cursor = appendHole(tokens, value, cursor);
			continue;
		}
		const attr = readAttributeName(value, cursor);
		if (attr === '') {
			pushToken(tokens, 'punctuation', value[cursor]);
			cursor += 1;
			continue;
		}
		pushToken(tokens, 'name', attr);
		cursor += attr.length;
		cursor = readAttributeValue(tokens, value, cursor);
	}
	if (value[cursor] === '>') {
		pushToken(tokens, 'punctuation', '>');
		return cursor + 1;
	}
	return cursor;
}
function readAttributeValue(tokens, value, index) {
	let cursor = index;
	const sourceLength = value.length;
	if (isSpace(value[cursor])) {
		const space = readSpace(value, cursor);
		pushToken(tokens, 'space', space);
		cursor += space.length;
	}
	if (value[cursor] !== '=') {
		return cursor;
	}
	pushToken(tokens, 'punctuation', '=');
	cursor += 1;
	if (isSpace(value[cursor])) {
		const space = readSpace(value, cursor);
		pushToken(tokens, 'space', space);
		cursor += space.length;
	}
	if (value.startsWith('${', cursor)) {
		return appendHole(tokens, value, cursor);
	}
	const quote = value[cursor];
	if (quote === '"' || quote === '\'') {
		const body = readQuote(value, cursor, quote);
		pushToken(tokens, 'string', body);
		return cursor + body.length;
	}
	const bare = readBare(value, cursor);
	pushToken(tokens, 'string', bare);
	return cursor + bare.length;
}
function readAttributeName(value, index) {
	const sigil = value[index];
	let cursor = index;
	if (sigil === '.' || sigil === '@' || sigil === '#' || sigil === '?') {
		cursor += 1;
	}
	if (!isNameStart(value[cursor]) && value[cursor] !== '-') {
		return '';
	}
	const sourceLength = value.length;
	while (cursor < sourceLength && isAttrChar(value[cursor])) {
		cursor += 1;
	}
	return value.slice(index, cursor);
}
function readTemplateLiteral(value, index) {
	const sourceLength = value.length;
	let cursor = index + 1;
	while (cursor < sourceLength) {
		if (value[cursor] === '\\') {
			cursor += 2;
			continue;
		}
		if (value.startsWith('${', cursor)) {
			let depth = 1;
			cursor += 2;
			while (cursor < sourceLength && depth > 0) {
				if (value[cursor] === '\\') {
					cursor += 2;
					continue;
				}
				if (value[cursor] === '\'' || value[cursor] === '"') {
					cursor += readQuote(value, cursor, value[cursor]).length;
					continue;
				}
				if (value[cursor] === '{') {
					depth += 1;
				} else if (value[cursor] === '}') {
					depth -= 1;
				}
				cursor += 1;
			}
			continue;
		}
		if (value[cursor] === '`') {
			return value.slice(index, cursor + 1);
		}
		cursor += 1;
	}
	return value.slice(index);
}
function readNumber(value, index) {
	let cursor = index;
	const sourceLength = value.length;
	while (cursor < sourceLength && (isDigit(value[cursor]) || value[cursor] === '.')) {
		cursor += 1;
	}
	return value.slice(index, cursor);
}
function readWord(value, index) {
	let cursor = index;
	const sourceLength = value.length;
	while (cursor < sourceLength && (isNameChar(value[cursor]) || value[cursor] === '-')) {
		cursor += 1;
	}
	return value.slice(index, cursor);
}
function readBare(value, index) {
	let cursor = index;
	const sourceLength = value.length;
	while (cursor < sourceLength && !isSpace(value[cursor]) && value[cursor] !== '>') {
		cursor += 1;
	}
	return value.slice(index, cursor);
}
function isAttrChar(char) {
	return isNameChar(char) || char === '-' || char === ':' || char === '.';
}
