/*
 * Long streamed text in sealed blocks. A body that paints one growing string
 * in a single pre-wrap element lays the whole string out again on every
 * write, so a streamed reply costs more each frame as it grows. TextBlocks
 * cuts the string at hard line breaks into blocks of about SIZE characters.
 * A cut block never changes, so a write lays out only the open block at the
 * end.
 *
 * A cut falls on the first line break of a run and drops that break. A
 * pre-wrap block draws no line for a trailing break and an empty line for a
 * leading one, so the blocks draw the lines the whole string draws, and the
 * edge between two blocks copies as a line break.
 */
import { componentHTML } from '../template/list.js';
import { isString } from '../utilities.js';
const LINE_BREAK = 10;
export class TextBlocks {
	// The characters an open block holds before the next line break may cut it.
	static SIZE = 2048;
	// The text the blocks were cut from.
	text = '';
	// The cut blocks, oldest first, and the text up to the last cut's dropped break.
	sealed = [];
	sealedEnd = 0;
	sealedText = '';
	blockRows = [''];
	/**
	 * The blocks of a text: every cut block, then the open one. An append
	 * cuts only the new words. Any other change cuts the text again.
	 * @param {unknown} value - the text; anything else is no text
	 * @returns {string[]} the blocks, never empty
	 */
	rows(value) {
		const text = isString(value) ? value : '';
		if (text === this.text) {
			return this.blockRows;
		}
		if (!text.startsWith(this.sealedText)) {
			this.sealed = [];
			this.sealedEnd = 0;
		}
		for (let cut = nextCut(text, this.sealedEnd); cut >= 0; cut = nextCut(text, this.sealedEnd)) {
			this.sealed.push(text.slice(this.sealedEnd, cut));
			this.sealedEnd = cut + 1;
		}
		this.sealedText = text.slice(0, this.sealedEnd);
		this.text = text;
		this.blockRows = [
			...this.sealed,
			text.slice(this.sealedEnd),
		];
		return this.blockRows;
	}
}
/**
 * The line break that closes the block starting at `start`, or -1 while the
 * block is shorter than SIZE. The cut is the first break of its run, so the
 * block before it never ends in a break.
 * @param {string} text - the text
 * @param {number} start - where the open block starts
 * @returns {number} the index of the break to cut at, or -1
 */
function nextCut(text, start) {
	const found = text.indexOf('\n', start + TextBlocks.SIZE);
	if (found < 0) {
		return -1;
	}
	const cut = runStart(text, start, found);
	if (cut > start) {
		return cut;
	}
	// The open block is all line breaks up to here: cut at the first break after its next words.
	return text.indexOf('\n', wordsAfter(text, start));
}
// The first break of the run of breaks that holds `index`, no earlier than `start`.
function runStart(text, start, index) {
	for (let cut = index; cut > start; cut -= 1) {
		if (text.charCodeAt(cut - 1) !== LINE_BREAK) {
			return cut;
		}
	}
	return start;
}
// The first character at or after `start` that is not a line break.
function wordsAfter(text, start) {
	const textLength = text.length;
	for (let index = start; index < textLength; index += 1) {
		if (text.charCodeAt(index) !== LINE_BREAK) {
			return index;
		}
	}
	return textLength;
}
/**
 * One block as a light row for `each`. The block takes its pre-wrap and its
 * type from the body around it, so it needs no sheet.
 * @param {string} text - the block's words
 * @returns {object} the row's template
 */
export function textBlockRow(text) {
	return componentHTML`<div class="text-block">${text}</div>`;
}
