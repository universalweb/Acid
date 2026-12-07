/*
	DESCRIPTION: Splits running text into plain text, #hashtags and @mentions,
	for the inline-token partial (core/partials/inlineToken.js) to paint.
	A sigil starts a token only at the start of the text, after white space,
	or after an opening bracket or quote, so an email address, a#b and a
	link's #fragment stay text. A name is letters, marks, digits and _, with
	an inner - or . joining two runs, and holds at least one letter, so #1
	stays text. A trailing . , - or ) ends the token and stays text.
	The opening marks right before a token and the closing marks right after
	it ride on the token as before and after, so a row can keep them on its
	line: a button is a box of its own, and a line may break on either side
	of one.
	── USAGE ────────────────────────────────────────────────────────────
	  inlineTokens('Bleed #north-loop for @ada.')
	    → text 'Bleed ', hashtag '#north-loop', text ' for ', mention '@ada' with after '.'
	  inlineTokens('mail me@host.com') → one text segment
	  inlineTokens('') → [] (one shared frozen array)
	─────────────────────────────────────────────────────────────────────
	Author: Thomas Marchi
	Date: 2026-10-26
*/
import { isString } from '../utilities.js';
const TOKEN_PATTERN = /(?<=^|[\s([{"'“‘«])([#@])([\p{L}\p{M}\p{N}_]+(?:[-.][\p{L}\p{M}\p{N}_]+)*)/gu;
const LETTER = /\p{L}/u;
const OPENING_MARKS = new Set([
	'(',
	'[',
	'{',
	'"',
	'\'',
	'“',
	'‘',
	'«',
]);
const CLOSING_MARKS = new Set([
	'.',
	',',
	';',
	':',
	'!',
	'?',
	'…',
	')',
	']',
	'}',
	'"',
	'\'',
	'’',
	'”',
	'»',
]);
const SIGIL_KINDS = new Map([
	[
		'#',
		'hashtag',
	],
	[
		'@',
		'mention',
	],
]);
/*
 * Every empty text shares this array. Only the empty one is frozen: a frozen
 * array with items breaks the invariants of a state proxy that reads it.
 */
const NO_TOKENS = Object.freeze([]);
/**
 * The segments of a text, in order. key is the segment's place: the whole
 * text parses again on every change, so a position key is honest. text is
 * what shows (#hvac); value is a token's name without its sigil (hvac).
 * before and after are the marks glued to a token, as in (#hvac). Plain
 * text has '' in all three.
 * @param {*} text - Running text.
 * @returns {{ key: string, kind: 'text'|'hashtag'|'mention', text: string, value: string, before: string, after: string }[]} Segments.
 */
export function inlineTokens(text) {
	if (!isString(text) || text === '') {
		return NO_TOKENS;
	}
	const segments = [];
	let cursor = 0;
	for (const match of text.matchAll(TOKEN_PATTERN)) {
		const tokenName = match[2];
		if (LETTER.test(tokenName) !== true) {
			continue;
		}
		const tokenEnd = match.index + match[0].length;
		const runStart = openingMarksStart(text, match.index, cursor);
		const runEnd = closingMarksEnd(text, tokenEnd);
		if (runStart > cursor) {
			pushSegment(segments, 'text', text.slice(cursor, runStart), '', '', '');
		}
		pushSegment(segments, SIGIL_KINDS.get(match[1]), match[0], tokenName, text.slice(runStart, match.index), text.slice(tokenEnd, runEnd));
		cursor = runEnd;
	}
	if (cursor < text.length) {
		pushSegment(segments, 'text', text.slice(cursor), '', '', '');
	}
	return segments;
}
// Where the opening marks before a token start, never behind the text already taken.
function openingMarksStart(text, tokenStart, floor) {
	let start = tokenStart;
	while (start > floor && OPENING_MARKS.has(text[start - 1])) {
		start -= 1;
	}
	return start;
}
function closingMarksEnd(text, tokenEnd) {
	const textLength = text.length;
	let end = tokenEnd;
	while (end < textLength && CLOSING_MARKS.has(text[end])) {
		end += 1;
	}
	return end;
}
function pushSegment(segments, kind, text, value, before, after) {
	segments.push({
		key: `t${segments.length}`,
		kind,
		text,
		value,
		before,
		after,
	});
}
