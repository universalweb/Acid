/*
	DESCRIPTION: JavaScript source split into { kind, text } tokens. The
	texts join back to the input. A template ends at the first unescaped
	backtick, so an interpolation is not scanned again. A slash is a regex
	literal unless the previous significant token is a value (a string, a
	name, a number, ) or ]), or a word outside the regex-keyword set.
	── USAGE ────────────────────────────────────────────────────────────
	  codeTokens('return /a/') → regex
	  codeTokens('n / 2') → division
	─────────────────────────────────────────────────────────────────────
*/
import { isString } from '../utilities.js';
import { isDigit, isHex } from './tokenScan.js';
const KEYWORDS = new Set([
	'await',
	'break',
	'case',
	'catch',
	'class',
	'const',
	'continue',
	'debugger',
	'default',
	'delete',
	'do',
	'else',
	'enum',
	'export',
	'extends',
	'false',
	'finally',
	'for',
	'function',
	'if',
	'implements',
	'import',
	'in',
	'instanceof',
	'interface',
	'let',
	'new',
	'null',
	'package',
	'private',
	'protected',
	'public',
	'return',
	'static',
	'super',
	'switch',
	'this',
	'throw',
	'true',
	'try',
	'typeof',
	'undefined',
	'var',
	'void',
	'while',
	'with',
	'yield',
]);
/**
 * Whether a word is a JavaScript keyword.
 * @param {string} word - One identifier-shaped token.
 * @returns {boolean} True when `word` is in the keyword set.
 */
export function isJsKeyword(word) {
	return KEYWORDS.has(word);
}
/* A following slash is a regex after these words, and division after any other word. */
const REGEX_KEYWORD = new Set([
	'return',
	'typeof',
	'instanceof',
	'in',
	'of',
	'new',
	'delete',
	'void',
	'do',
	'else',
	'yield',
	'await',
	'case',
]);
const REGEX_LITERAL = /^\/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[a-zA-Z]*/;
function isSpaceChar(char) {
	return (/\s/).test(char);
}
function isIdentStart(char) {
	return (char >= 'A' && char <= 'Z') || (char >= 'a' && char <= 'z') || char === '_' || char === '$';
}
function isIdentChar(char) {
	return isIdentStart(char) || isDigit(char);
}
function digitOk(char, base) {
	if (base === 16) {
		return isHex(char);
	}
	if (base === 2) {
		return char === '0' || char === '1';
	}
	if (base === 8) {
		return char >= '0' && char <= '7';
	}
	return isDigit(char);
}
/* True when a following slash is division. An empty previous token leaves it a regex. */
function precedesDivision(token) {
	if (!token) {
		return false;
	}
	const first = token[0];
	if (first === '"' || first === '\'' || first === '`') {
		return true;
	}
	if (first === ')' || first === ']') {
		return true;
	}
	if (first >= '0' && first <= '9') {
		return true;
	}
	if (isIdentStart(first)) {
		return !REGEX_KEYWORD.has(token);
	}
	return false;
}
function scanDigits(text, index, base) {
	const sourceLength = text.length;
	let cursor = index;
	let sawDigit = false;
	while (cursor < sourceLength) {
		const char = text[cursor];
		if (digitOk(char, base)) {
			sawDigit = true;
			cursor += 1;
			continue;
		}
		if (char === '_' && cursor + 1 < sourceLength && digitOk(text[cursor + 1], base)) {
			cursor += 1;
			continue;
		}
		break;
	}
	return sawDigit ? cursor : index;
}
function scanDecimal(text, index) {
	const sourceLength = text.length;
	let cursor = scanDigits(text, index, 10);
	if (cursor === index) {
		return index;
	}
	if (cursor < sourceLength && text[cursor] === '.' && isDigit(text[cursor + 1])) {
		cursor = scanDigits(text, cursor + 1, 10);
	}
	if (cursor < sourceLength && (text[cursor] === 'e' || text[cursor] === 'E')) {
		let exponent = cursor + 1;
		if (text[exponent] === '+' || text[exponent] === '-') {
			exponent += 1;
		}
		const exponentEnd = scanDigits(text, exponent, 10);
		if (exponentEnd > exponent) {
			cursor = exponentEnd;
		}
	}
	return cursor;
}
function finishNumber(text, start, cursor) {
	const end = text[cursor] === 'n' && !isIdentChar(text[cursor + 1]) ? cursor + 1 : cursor;
	return {
		text: text.slice(start, end),
		next: end,
	};
}
function scanNumber(text, index) {
	const mark = text[index + 1];
	if (text[index] === '0' && (mark === 'x' || mark === 'X' || mark === 'o' || mark === 'O' || mark === 'b' || mark === 'B')) {
		let base = 10;
		if (mark === 'x' || mark === 'X') {
			base = 16;
		} else if (mark === 'b' || mark === 'B') {
			base = 2;
		} else {
			base = 8;
		}
		const digits = scanDigits(text, index + 2, base);
		if (digits > index + 2) {
			return finishNumber(text, index, digits);
		}
	}
	return finishNumber(text, index, scanDecimal(text, index));
}
function scanQuoted(text, index, quote) {
	const sourceLength = text.length;
	let cursor = index + 1;
	while (cursor < sourceLength) {
		const char = text[cursor];
		if (char === '\\') {
			cursor += 1;
			if (cursor < sourceLength && text[cursor] !== '\n') {
				cursor += 1;
			}
			continue;
		}
		if (char === '\n') {
			return null;
		}
		if (char === quote) {
			return text.slice(index, cursor + 1);
		}
		cursor += 1;
	}
	return text.slice(index);
}
function scanTemplate(text, index) {
	const sourceLength = text.length;
	let cursor = index + 1;
	while (cursor < sourceLength) {
		const char = text[cursor];
		if (char === '\\') {
			cursor += 1;
			if (cursor < sourceLength) {
				cursor += 1;
			}
			continue;
		}
		if (char === '`') {
			return text.slice(index, cursor + 1);
		}
		cursor += 1;
	}
	return text.slice(index);
}
function scanLineComment(text, index) {
	const sourceLength = text.length;
	let cursor = index + 2;
	while (cursor < sourceLength && text[cursor] !== '\n') {
		cursor += 1;
	}
	return text.slice(index, cursor);
}
function scanBlockComment(text, index) {
	const sourceLength = text.length;
	let cursor = index + 2;
	while (cursor < sourceLength && !(text[cursor] === '*' && text[cursor + 1] === '/')) {
		cursor += 1;
	}
	if (cursor < sourceLength) {
		cursor += 2;
	}
	return text.slice(index, cursor);
}
function readToken(text, index, lastReal) {
	const char = text[index];
	const sourceLength = text.length;
	if (isSpaceChar(char)) {
		let cursor = index + 1;
		while (cursor < sourceLength && isSpaceChar(text[cursor])) {
			cursor += 1;
		}
		return {
			kind: 'space',
			text: text.slice(index, cursor),
			next: cursor,
		};
	}
	if (char === '/' && text[index + 1] === '/') {
		const body = scanLineComment(text, index);
		return {
			kind: 'comment',
			text: body,
			next: index + body.length,
		};
	}
	if (char === '/' && text[index + 1] === '*') {
		const body = scanBlockComment(text, index);
		return {
			kind: 'comment',
			text: body,
			next: index + body.length,
		};
	}
	if (char === '/' && !precedesDivision(lastReal)) {
		const found = REGEX_LITERAL.exec(text.slice(index));
		if (found) {
			return {
				kind: 'regex',
				text: found[0],
				next: index + found[0].length,
			};
		}
	}
	if (char === '"' || char === '\'') {
		const body = scanQuoted(text, index, char);
		if (body) {
			return {
				kind: 'string',
				text: body,
				next: index + body.length,
			};
		}
	}
	if (char === '`') {
		const body = scanTemplate(text, index);
		return {
			kind: 'template',
			text: body,
			next: index + body.length,
		};
	}
	if (isDigit(char)) {
		const number = scanNumber(text, index);
		return {
			kind: 'number',
			text: number.text,
			next: number.next,
		};
	}
	if (isIdentStart(char)) {
		let cursor = index + 1;
		while (cursor < sourceLength && isIdentChar(text[cursor])) {
			cursor += 1;
		}
		const word = text.slice(index, cursor);
		return {
			kind: KEYWORDS.has(word) ? 'keyword' : 'name',
			text: word,
			next: cursor,
		};
	}
	return {
		kind: 'punctuation',
		text: char,
		next: index + 1,
	};
}
/**
 * Split JavaScript source into tokens. A non-string yields no tokens.
 * @param {*} value - Source text.
 * @returns {{ kind: string, text: string }[]} Tokens whose texts join back to the string.
 */
export function codeTokens(value) {
	if (!isString(value) || value.length === 0) {
		return [];
	}
	const tokens = [];
	let lastReal = '';
	for (let index = 0; index < value.length;) {
		const token = readToken(value, index, lastReal);
		tokens.push({
			kind: token.kind,
			text: token.text,
		});
		if (token.kind !== 'space' && token.kind !== 'comment') {
			lastReal = token.text;
		}
		index = token.next;
	}
	return tokens;
}
