/*
	lineFill.js — one greedy line fill for pre-wrap text.
	A word is the run between break chances. A space hangs past the line end.
	A hyphen is a break chance unless a digit follows. A question mark breaks
	after, unless a closer, a quote, a bang or another question mark follows.
	An em dash breaks on either side, and a pair of them stays one run. An en
	dash, U+2010 and an ellipsis break after. A closing mark stays with the
	glyph before it, and an opening bracket stays with the glyph after it.
	A wide glyph otherwise breaks on either side. A line feed ends the line,
	and the empty line after a closing one is not drawn. A word wider than the line breaks across lines. A tab
	advances to the next multiple of eight space widths from the line start.
	A break never falls inside a cluster: none after U+200D, none before an
	emoji modifier, and regional indicators pair. The caller supplies advances
	by overriding the hooks. The base does not measure.
	Author: Thomas Marchi
	Date: 2026-11-29
*/
export const ASCII_FIRST = 32;
export const ASCII_END = 127;
export const SPACE = 32;
const LINE_FEED = 10;
const TAB = 9;
const TAB_STOPS = 8;
const HYPHEN = 45;
const QUESTION = 63;
const DIGIT_FIRST = 48;
const DIGIT_END = 58;
const BREAK_NONE = 0;
const BREAK_HYPHEN = 1;
const BREAK_QUESTION = 2;
const BREAK_ALWAYS = 3;
const EM_DASH = 0x2014;
const EN_DASH = 0x2013;
const BAR_HYPHEN = 0x2010;
const ELLIPSIS = 0x2026;
const CJK_CLOSE = new Set([
	0x3001, 0x3002, 0xFF0C, 0xFF0E, 0xFF1A, 0xFF1B, 0xFF01, 0xFF1F, 0x300D, 0x300F, 0xFF09, 0x3011, 0x3015, 0x3009, 0x300B,
]);
const CJK_OPEN = new Set([
	0x300C, 0x300E, 0xFF08, 0x3010, 0x3014, 0x3008, 0x300A,
]);
const COMBINING_FIRST = 0x0300;
const COMBINING_END = 0x0370;
const ZERO_WIDTH_FIRST = 0x200B;
const ZERO_WIDTH_END = 0x2010;
const ZWJ = 0x200D;
const VARIATION_FIRST = 0xFE00;
const VARIATION_END = 0xFE10;
const WIDE_FIRST = 0x2E80;
const HIGH_SURROGATE_FIRST = 0xD800;
const LOW_SURROGATE_FIRST = 0xDC00;
const PRIVATE_USE_FIRST = 0xE000;
const COMPATIBILITY_FIRST = 0xF900;
const COMPATIBILITY_END = 0xFB00;
const FULL_WIDTH_FIRST = 0xFF00;
const FULL_WIDTH_END = 0xFF61;
const EMOJI_MODIFIER_FIRST = 0x1F3FB;
const EMOJI_MODIFIER_LAST = 0x1F3FF;
const REGIONAL_FIRST = 0x1F1E6;
const REGIONAL_LAST = 0x1F1FF;
export const GLYPH_NARROW = 0;
export const GLYPH_WIDE = 1;
export const GLYPH_NONE = 2;
const FLOAT_SLOP = 1e-9;
/**
 * Narrow, wide, or no advance. A high surrogate is wide: it stands for the
 * astral glyph it opens. A low surrogate takes no room.
 * @param {number} code - A UTF-16 code unit, or a code point in the BMP.
 * @returns {number} GLYPH_NARROW, GLYPH_WIDE, or GLYPH_NONE.
 */
export function glyphKind(code) {
	if (code >= COMBINING_FIRST && code < COMBINING_END) {
		return GLYPH_NONE;
	}
	if (code >= ZERO_WIDTH_FIRST && code < ZERO_WIDTH_END) {
		return GLYPH_NONE;
	}
	if (code < WIDE_FIRST) {
		return GLYPH_NARROW;
	}
	if (code < LOW_SURROGATE_FIRST) {
		return GLYPH_WIDE;
	}
	if (code < PRIVATE_USE_FIRST) {
		return GLYPH_NONE;
	}
	if (code >= VARIATION_FIRST && code < VARIATION_END) {
		return GLYPH_NONE;
	}
	if ((code >= COMPATIBILITY_FIRST && code < COMPATIBILITY_END) || (code >= FULL_WIDTH_FIRST && code < FULL_WIDTH_END)) {
		return GLYPH_WIDE;
	}
	return GLYPH_NARROW;
}
/*
	A question mark keeps the next unit when that unit is a closer, a quote,
	a bang or another question mark. The run then breaks after its last one.
*/
function questionHolds(code) {
	if (code === QUESTION || code === 0x21 || code === 0x29 || code === 0x5D || code === 0x7D) {
		return true;
	}
	if (code === 0x22 || code === 0x27 || code === 0x60 || code === 0xAB || code === 0xBB) {
		return true;
	}
	return code >= 0x2018 && code <= 0x201F;
}
/*
	The mode a unit arms, and whether the next unit holds that mode.
	The measured fill and the ASCII table both ask these.
*/
function armedMode(code) {
	if (code === HYPHEN) {
		return BREAK_HYPHEN;
	}
	if (code === QUESTION) {
		return BREAK_QUESTION;
	}
	if (code === EN_DASH || code === BAR_HYPHEN || code === ELLIPSIS) {
		return BREAK_ALWAYS;
	}
	return BREAK_NONE;
}
function holdsMode(mode, code) {
	if (mode === BREAK_HYPHEN) {
		return code >= DIGIT_FIRST && code < DIGIT_END;
	}
	if (mode === BREAK_QUESTION) {
		return questionHolds(code);
	}
	return false;
}
function isCjkClose(code) {
	return CJK_CLOSE.has(code);
}
function isCjkOpen(code) {
	return CJK_OPEN.has(code);
}
/*
	The estimate's ASCII table. The space advance is the table's own space,
	and each closed word goes through placeWidth. The slice stays on wordStart
	and wordEnd so a subclass that records runs can use this path.
*/
function placeTableWord(fill, used, lines, wordStart, wordEnd, pending) {
	fill.used = used;
	fill.lines = lines;
	fill.wordStart = wordStart;
	fill.wordEnd = wordEnd;
	fill.wordOpen = false;
	fill.pending = 0;
	fill.placeWidth(pending);
	return fill.lines;
}
function fillFromTable(fill, table, text, start, unitCount) {
	const spaceAdvance = table[SPACE - ASCII_FIRST];
	let index = start;
	let used = fill.used;
	let lines = fill.lines;
	let pending = fill.pending;
	let wordStart = fill.wordStart;
	let wordEnd = fill.wordEnd;
	let wordOpen = fill.wordOpen === true;
	let breakMode = fill.breakMode;
	while (index < unitCount) {
		const unit = text.charCodeAt(index);
		if (unit === SPACE) {
			if (pending > 0) {
				lines = placeTableWord(fill, used, lines, wordStart, wordEnd, pending);
				used = fill.used;
				pending = 0;
				wordOpen = false;
			}
			breakMode = BREAK_NONE;
			used += spaceAdvance;
			index += 1;
			continue;
		}
		if (unit <= SPACE || unit >= ASCII_END) {
			break;
		}
		if (breakMode !== BREAK_NONE) {
			const mode = breakMode;
			breakMode = BREAK_NONE;
			if (holdsMode(mode, unit) !== true && pending > 0) {
				lines = placeTableWord(fill, used, lines, wordStart, wordEnd, pending);
				used = fill.used;
				pending = 0;
				wordOpen = false;
			}
		}
		if (wordOpen !== true) {
			wordOpen = true;
			wordStart = index;
			pending = 0;
		}
		pending += table[unit - ASCII_FIRST];
		wordEnd = index + 1;
		// Any other ASCII unit arms nothing. Skipping the call keeps this loop inside the estimate budget.
		if (unit === HYPHEN || unit === QUESTION) {
			breakMode = armedMode(unit);
		} else {
			breakMode = BREAK_NONE;
		}
		index += 1;
	}
	fill.used = used;
	fill.lines = lines;
	fill.pending = pending;
	fill.wordStart = wordStart;
	fill.wordEnd = wordEnd;
	fill.wordOpen = wordOpen;
	fill.breakMode = breakMode;
	return index;
}
/**
 * Greedy fill of one string. Subclasses measure; this class only breaks.
 */
export class LineFill {
	lineWidth = 0;
	text = '';
	lines = 1;
	used = 0;
	wordOpen = false;
	wordStart = 0;
	wordEnd = 0;
	unitIndex = 0;
	breakMode = 0;
	joinNext = false;
	riOpen = false;
	dashOpen = false;
	pending = 0;
	asciiTable = null;
	/**
	 * Fill one string and return how many lines it draws.
	 * @param {string} text - The text, with its line feeds.
	 * @param {number} lineWidth - The line's width in the caller's unit.
	 * @returns {number} The drawn line count. An empty string is one line.
	 */
	count(text, lineWidth) {
		this.text = text;
		this.lineWidth = lineWidth;
		this.lines = 1;
		this.used = 0;
		this.wordOpen = false;
		this.breakMode = BREAK_NONE;
		this.joinNext = false;
		this.riOpen = false;
		this.dashOpen = false;
		this.pending = 0;
		if (!(lineWidth > 0)) {
			return 0;
		}
		const unitCount = text.length;
		let index = 0;
		while (index < unitCount) {
			const unit = text.charCodeAt(index);
			// A printable ASCII unit joins nothing of its own. Only a pending joiner or an open regional pair can attach it.
			if ((unit === SPACE || (unit > SPACE && unit < ASCII_END)) && this.joinNext === false && this.riOpen === false) {
				index = this.fillPlain(text, index, unitCount);
				continue;
			}
			let code = unit;
			let units = 1;
			if (unit >= HIGH_SURROGATE_FIRST && unit < LOW_SURROGATE_FIRST) {
				code = text.codePointAt(index);
				if (code > 0xFFFF) {
					units = 2;
				}
			}
			this.unitIndex = index;
			this.read(code, units);
			index += units;
		}
		this.joinNext = false;
		this.riOpen = false;
		this.commitWord();
		if (this.lines > 1 && this.used === 0) {
			this.lines -= 1;
		}
		return this.lines;
	}
	/**
	 * Add one narrow code point to the open word. The argument is the code point.
	 * @returns {void}
	 */
	addNarrow() {}
	/**
	 * Add one wide code point to the open word. The argument is the code point.
	 * @returns {void}
	 */
	addWide() {}
	/**
	 * Add a mark that takes no room of its own: a joiner, a combining mark
	 * or a variation selector. The argument is the code point. The slice still contains it.
	 * @returns {void}
	 */
	addMark() {}
	/**
	 * The open word's width, asked when the word closes.
	 * @returns {number} Width in the caller's unit.
	 */
	wordWidth() {
		return 0;
	}
	/**
	 * The advance of one space.
	 * @returns {number} Width in the caller's unit.
	 */
	spaceWidth() {
		return 0;
	}
	/**
	 * A placed word. The base draws nothing; a subclass records the run.
	 * Arguments are the line counting from 0, the distance from the line start,
	 * and the placed width. The word's slice is wordStart and wordEnd.
	 * @returns {void}
	 */
	placeWord() {}
	/**
	 * The word just opened. A subclass clears its accumulator here.
	 * @returns {void}
	 */
	onWordStart() {}
	/**
	 * A word wider than the line. The base splits it by width, with no
	 * regard for graphemes. A subclass that knows graphemes overrides this.
	 * @param {number} width - The whole word.
	 * @returns {void}
	 */
	breakWide(width) {
		const spill = Math.ceil(width / this.lineWidth) - 1;
		this.lines += spill;
		this.used = width - (spill * this.lineWidth);
	}
	fillPlain(text, start, unitCount) {
		const table = this.asciiTable;
		if (table) {
			return fillFromTable(this, table, text, start, unitCount);
		}
		let spaceAdvance = -1;
		let index = start;
		while (index < unitCount) {
			const unit = text.charCodeAt(index);
			if (unit === SPACE) {
				if (spaceAdvance < 0) {
					spaceAdvance = this.spaceWidth();
				}
				this.finishBreak();
				this.commitWord();
				this.used += spaceAdvance;
				index += 1;
				continue;
			}
			if (unit <= SPACE || unit >= ASCII_END) {
				return index;
			}
			this.unitIndex = index;
			this.takeBreak(unit);
			if (this.wordOpen !== true) {
				this.wordOpen = true;
				this.wordStart = index;
				this.onWordStart();
			}
			this.addNarrow(unit);
			this.wordEnd = index + 1;
			this.armBreak(unit);
			index += 1;
		}
		return index;
	}
	read(code, units) {
		if (code === LINE_FEED) {
			this.finishBreak();
			this.commitWord();
			this.lines += 1;
			this.used = 0;
			return;
		}
		if (code === TAB) {
			this.finishBreak();
			this.commitWord();
			this.advanceTab();
			return;
		}
		if (code === SPACE) {
			this.finishBreak();
			this.commitWord();
			this.used += this.spaceWidth();
			return;
		}
		if (code < ASCII_FIRST) {
			return;
		}
		const attaching = this.attaches(code);
		if (attaching) {
			this.breakMode = BREAK_NONE;
			this.joinNext = false;
		} else {
			this.takeBreak(code);
		}
		if (code === EM_DASH) {
			this.readEmDash(units, attaching);
			return;
		}
		const kind = this.kindOf(code);
		if (kind === GLYPH_NONE) {
			this.appendMark(code);
			if (code === ZWJ) {
				this.joinNext = true;
			}
			return;
		}
		if (kind === GLYPH_NARROW) {
			if (this.riOpen) {
				this.commitWord();
				this.riOpen = false;
			}
			this.appendNarrow(code);
			this.armBreak(code);
			return;
		}
		if (!attaching) {
			this.commitWord();
			this.riOpen = false;
		}
		this.appendWide(code);
		if (isCjkOpen(code)) {
			this.joinNext = true;
			return;
		}
		const paired = this.isRegional(code) && attaching;
		const openingPair = this.isRegional(code) && !attaching && this.isRegional(this.peek(this.unitIndex + units));
		if (this.isRegional(code)) {
			this.riOpen = !paired;
		}
		if (!openingPair && !this.holdsAfter(units)) {
			this.riOpen = false;
			this.commitWord();
		}
	}
	kindOf(code) {
		if (code > 0xFFFF) {
			return GLYPH_WIDE;
		}
		return glyphKind(code);
	}
	isRegional(code) {
		return code >= REGIONAL_FIRST && code <= REGIONAL_LAST;
	}
	isModifier(code) {
		return code >= EMOJI_MODIFIER_FIRST && code <= EMOJI_MODIFIER_LAST;
	}
	attaches(code) {
		if (this.joinNext) {
			return true;
		}
		if (this.isModifier(code)) {
			return true;
		}
		if (this.riOpen && this.isRegional(code)) {
			return true;
		}
		if (this.wordOpen && this.kindOf(code) === GLYPH_NONE) {
			return true;
		}
		if (this.wordOpen && isCjkClose(code)) {
			return true;
		}
		return false;
	}
	holdsAfter(units) {
		const after = this.peek(this.unitIndex + units);
		if (after < 0) {
			return false;
		}
		if (after === ZWJ || this.isModifier(after) || isCjkClose(after)) {
			return true;
		}
		if (after <= 0xFFFF && glyphKind(after) === GLYPH_NONE) {
			return true;
		}
		return false;
	}
	takeBreak(code) {
		const mode = this.breakMode;
		if (mode === BREAK_NONE) {
			return;
		}
		this.breakMode = BREAK_NONE;
		if (holdsMode(mode, code)) {
			return;
		}
		this.commitWord();
	}
	armBreak(code) {
		this.breakMode = armedMode(code);
	}
	readEmDash(units, attached) {
		if (this.dashOpen !== true && attached !== true) {
			this.commitWord();
		}
		this.appendNarrow(EM_DASH);
		if (this.peek(this.unitIndex + units) === EM_DASH) {
			this.dashOpen = true;
			this.breakMode = BREAK_NONE;
			return;
		}
		this.dashOpen = false;
		this.commitWord();
	}
	peek(index) {
		if (index >= this.text.length) {
			return -1;
		}
		return this.text.codePointAt(index);
	}
	finishBreak() {
		this.breakMode = BREAK_NONE;
		this.joinNext = false;
		this.riOpen = false;
		this.dashOpen = false;
	}
	advanceTab() {
		const tabStop = this.spaceWidth() * TAB_STOPS;
		if (!(tabStop > 0)) {
			return;
		}
		let next = (Math.floor((this.used / tabStop) + FLOAT_SLOP) + 1) * tabStop;
		if (next > this.lineWidth && this.used > 0) {
			this.lines += 1;
			this.used = 0;
			next = tabStop;
		}
		this.used = next;
	}
	openWord() {
		if (this.wordOpen) {
			return;
		}
		this.wordOpen = true;
		this.wordStart = this.unitIndex;
		this.onWordStart();
	}
	extendWord(code) {
		this.wordEnd = this.unitIndex + (code > 0xFFFF ? 2 : 1);
	}
	appendNarrow(code) {
		this.openWord();
		this.addNarrow(code);
		this.extendWord(code);
	}
	appendWide(code) {
		this.openWord();
		this.addWide(code);
		this.extendWord(code);
	}
	appendMark(code) {
		this.openWord();
		this.addMark(code);
		this.extendWord(code);
	}
	commitWord() {
		if (this.wordOpen !== true) {
			return;
		}
		const width = this.wordWidth();
		this.wordOpen = false;
		this.placeWidth(width);
	}
	/**
	 * Put one closed word on the line. A word wider than the line goes to breakWide.
	 * @param {number} width - The word's width in the caller's unit.
	 * @returns {void}
	 */
	placeWidth(width) {
		if (!(width > 0)) {
			return;
		}
		if (this.used > 0 && this.used + width > this.lineWidth) {
			this.lines += 1;
			this.used = 0;
		}
		if (width > this.lineWidth) {
			this.breakWide(width);
			return;
		}
		this.placeWord(this.lines - 1, this.used, width);
		this.used += width;
	}
}
