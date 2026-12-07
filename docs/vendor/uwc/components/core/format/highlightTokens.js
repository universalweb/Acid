/*
	DESCRIPTION: Basic source tokens for the code block. JavaScript stays
	on codeTokens. HTML, CSS, and JSON get the same kind names so the
	existing token colours apply. Anything else returns null.
	── USAGE ────────────────────────────────────────────────────────────
	  highlightTokens('html', '<p class="a">') → keyword, name, string
	  highlightTokens('css', '.a { color: red; }') → name, keyword
	  highlightTokens('py', 'x = 1') → null
	─────────────────────────────────────────────────────────────────────
*/
import { isString } from '../utilities.js';
import { codeTokens } from './codeTokens.js';
import { templateMarkupTokens } from './templateMarkup.js';
import {
	isDigit, isHex, isNameChar, isNameStart, isSpace, pushToken, readQuote, readSpace,
} from './tokenScan.js';
const SCRIPT = new Set([
	'js',
	'javascript',
	'mjs',
	'cjs',
	'jsx',
]);
const MARKUP = new Set([
	'html',
	'htm',
	'xml',
]);
const STYLE = new Set([
	'css',
	'scss',
	'less',
]);
const DATA = new Set(['json']);
const JSON_WORD = new Set([
	'true',
	'false',
	'null',
]);
/**
 * Tokens for a language the code block paints itself.
 * @param {string} language - Language token.
 * @param {*} source - Source text.
 * @returns {{ kind: string, text: string }[]|null} Tokens, or null when this module has no painter.
 */
export function highlightTokens(language, source) {
	const token = String(language || '').trim().toLowerCase();
	if (SCRIPT.has(token)) {
		return codeTokens(source);
	}
	if (MARKUP.has(token)) {
		return markupTokens(source);
	}
	if (STYLE.has(token)) {
		return styleTokens(source);
	}
	if (DATA.has(token)) {
		return dataTokens(source);
	}
	return null;
}
/**
 * HTML-shaped source. Tag names are keywords, attributes are names.
 * @param {*} value - Source text.
 * @returns {{ kind: string, text: string }[]} Tokens.
 */
export function markupTokens(value) {
	return templateMarkupTokens(value);
}
/**
 * CSS-shaped source. Selectors are names, properties are keywords.
 * @param {*} value - Source text.
 * @returns {{ kind: string, text: string }[]} Tokens.
 */
export function styleTokens(value) {
	if (!isString(value) || value.length === 0) {
		return [];
	}
	const tokens = [];
	const sourceLength = value.length;
	let index = 0;
	while (index < sourceLength) {
		const char = value[index];
		if (char === '/' && value[index + 1] === '*') {
			const marker = value.indexOf('*/', index + 2);
			const commentEnd = marker === -1 ? sourceLength : marker + 2;
			pushToken(tokens, 'comment', value.slice(index, commentEnd));
			index = commentEnd;
			continue;
		}
		if (char === '"' || char === '\'') {
			const body = readQuote(value, index, char);
			pushToken(tokens, 'string', body);
			index += body.length;
			continue;
		}
		if (char === '#') {
			const hex = readHex(value, index);
			if (hex !== '') {
				pushToken(tokens, 'number', hex);
				index += hex.length;
				continue;
			}
		}
		if (isDigit(char) || (char === '.' && isDigit(value[index + 1]))) {
			const number = readNumber(value, index);
			pushToken(tokens, 'number', number);
			index += number.length;
			continue;
		}
		if (char === '@' || isNameStart(char)) {
			const word = readWord(value, index);
			pushToken(tokens, styleKind(value, index + word.length, word), word);
			index += word.length;
			continue;
		}
		if (isSpace(char)) {
			const space = readSpace(value, index);
			pushToken(tokens, 'space', space);
			index += space.length;
			continue;
		}
		pushToken(tokens, 'punctuation', char);
		index += 1;
	}
	return tokens;
}
/**
 * JSON. Words true, false, and null are keywords.
 * @param {*} value - Source text.
 * @returns {{ kind: string, text: string }[]} Tokens.
 */
export function dataTokens(value) {
	if (!isString(value) || value.length === 0) {
		return [];
	}
	const tokens = [];
	const sourceLength = value.length;
	let index = 0;
	while (index < sourceLength) {
		const char = value[index];
		if (char === '"') {
			const body = readQuote(value, index, '"');
			pushToken(tokens, 'string', body);
			index += body.length;
			continue;
		}
		if (isDigit(char) || (char === '-' && isDigit(value[index + 1]))) {
			const number = readNumber(value, index);
			pushToken(tokens, 'number', number);
			index += number.length;
			continue;
		}
		if (isNameStart(char)) {
			const word = readWord(value, index);
			const kind = JSON_WORD.has(word) ? 'keyword' : 'name';
			pushToken(tokens, kind, word);
			index += word.length;
			continue;
		}
		if (isSpace(char)) {
			const space = readSpace(value, index);
			pushToken(tokens, 'space', space);
			index += space.length;
			continue;
		}
		pushToken(tokens, 'punctuation', char);
		index += 1;
	}
	return tokens;
}
function styleKind(value, after, word) {
	if (word[0] === '@' || word === 'important') {
		return 'keyword';
	}
	let cursor = after;
	const sourceLength = value.length;
	while (cursor < sourceLength && isSpace(value[cursor])) {
		cursor += 1;
	}
	if (value[cursor] === ':') {
		return 'keyword';
	}
	return 'name';
}
function readHex(value, index) {
	let cursor = index + 1;
	const sourceLength = value.length;
	while (cursor < sourceLength && isHex(value[cursor])) {
		cursor += 1;
	}
	const size = cursor - index - 1;
	if (size !== 3 && size !== 4 && size !== 6 && size !== 8) {
		return '';
	}
	return value.slice(index, cursor);
}
function readNumber(value, index) {
	let cursor = index;
	const sourceLength = value.length;
	if (value[cursor] === '-' || value[cursor] === '.') {
		cursor += 1;
	}
	while (cursor < sourceLength && (isDigit(value[cursor]) || value[cursor] === '.')) {
		cursor += 1;
	}
	return value.slice(index, cursor);
}
function readWord(value, index, allowColon) {
	let cursor = index;
	const sourceLength = value.length;
	if (value[cursor] === '@') {
		cursor += 1;
	}
	if (!isNameStart(value[cursor]) && value[cursor] !== '-') {
		return value.slice(index, cursor);
	}
	while (cursor < sourceLength && isWordChar(value[cursor], allowColon)) {
		cursor += 1;
	}
	return value.slice(index, cursor);
}
function isWordChar(char, allowColon) {
	if (isNameChar(char) || char === '-') {
		return true;
	}
	if (allowColon === true && char === ':') {
		return true;
	}
	return false;
}
