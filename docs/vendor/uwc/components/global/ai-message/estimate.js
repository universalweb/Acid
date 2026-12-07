/*
	The height of one ui-ai-message before a list has drawn it, counted from
	its words. A virtual list asks it for the rows it has not measured, so a
	long answer and a one-line reply start near their drawn heights. The
	words wrap greedily on the advances measureText gives for the body font,
	as pre-wrap with break-word wraps them, inside the chrome of this
	folder's index.css (MESSAGE_BOX): a change to that sheet's strips,
	padding or leading changes the box here too. A markup body, a box too
	narrow for words, or a page with no 2D canvas has no estimate (0).
	Author: Thomas Marchi
*/
import { lengthPx, rootFontSize } from 'uwc/core/styles/length.js';
import {
	ASCII_END, ASCII_FIRST, LineFill, SPACE,
} from 'uwc/core/text/lineFill.js';
import { isElement, isFunction, isString } from 'uwc/core/utilities.js';
import { messageShowsChrome, messageShowsHtml, messageShowsReasoning } from './parts.js';
/*
	index.css in rem, with its 1px lines apart. The block is the head strip's
	2rem (border-box, so its hairline is inside), the words' 0.75rem padding
	above and below, and the frame. The inline is the words' 1rem inset on
	each side and the frame. A closed reasoning block adds its 2.5rem head
	and frame and the 0.5rem gap under it, and the foot toolbar its 2rem
	strip and hairline. The words are --text-md at a 1.55 leading.
*/
const MESSAGE_BOX = Object.freeze({
	blockRem: 3.5,
	blockPx: 2,
	inlineRem: 2,
	inlinePx: 2,
	reasoningRem: 3,
	reasoningPx: 2,
	footRem: 2,
	footPx: 1,
	textRem: 0.875,
	leading: 1.55,
});
const LETTERS = 'abcdefghijklmnopqrstuvwxyz';
// A run of wide glyphs, whose mean advance stands for every wide glyph.
const WIDE_SAMPLE = '日本語の文章は一字ずつ折り返す';
// A line of prose. Its shaped width over the sum of its glyph advances is the kerning every narrow advance takes.
const KERNING_SAMPLE = 'The model reads the whole session, then writes a long answer: every word wraps where the line ends.';
// True once the faces the font names are loaded, or when no face needs loading.
function fontLoaded(font) {
	return globalThis.document?.fonts?.check?.(font) ?? true;
}
/*
	The advances of one font: each printable ASCII glyph and the mean
	lowercase advance for any other narrow glyph, both scaled by the font's
	kerning, and the mean wide advance. A font is measured once it has
	loaded, and kept. Until then its advances come from the fallback face
	and are measured again when the font is in.
*/
class TextAdvances {
	static byFont = new Map();
	static context = undefined;
	static drawingContext() {
		if (TextAdvances.context === undefined) {
			const Canvas = globalThis.OffscreenCanvas;
			TextAdvances.context = isFunction(Canvas) ? new Canvas(1, 1).getContext('2d') : null;
		}
		return TextAdvances.context;
	}
	static for(font) {
		const held = TextAdvances.byFont.get(font);
		if (held && (held.loaded || !fontLoaded(font))) {
			return held;
		}
		const context = TextAdvances.drawingContext();
		if (!context) {
			return null;
		}
		const made = new TextAdvances(font, context);
		TextAdvances.byFont.set(font, made);
		return made;
	}
	constructor(font, context) {
		this.loaded = fontLoaded(font);
		context.font = font;
		const ascii = new Float64Array(ASCII_END - ASCII_FIRST);
		const count = ascii.length;
		for (let index = 0; index < count; index += 1) {
			ascii[index] = context.measureText(String.fromCharCode(ASCII_FIRST + index)).width;
		}
		const kerning = TextAdvances.kerning(context, ascii);
		for (let index = 0; index < count; index += 1) {
			ascii[index] *= kerning;
		}
		this.ascii = ascii;
		this.space = ascii[SPACE - ASCII_FIRST];
		this.narrow = (context.measureText(LETTERS).width / LETTERS.length) * kerning;
		this.wide = context.measureText(WIDE_SAMPLE).width / WIDE_SAMPLE.length;
	}
	static kerning(context, ascii) {
		let summed = 0;
		const glyphCount = KERNING_SAMPLE.length;
		for (let index = 0; index < glyphCount; index += 1) {
			summed += ascii[KERNING_SAMPLE.charCodeAt(index) - ASCII_FIRST];
		}
		if (!(summed > 0)) {
			return 1;
		}
		return context.measureText(KERNING_SAMPLE).width / summed;
	}
}
/*
	The estimate's advances, on the shared line fill. A narrow glyph adds its
	advance to the open word. The word's width is that sum when it closes.
*/
class AdvanceFill extends LineFill {
	advances = null;
	countFor(text, lineWidth, advances) {
		this.advances = advances;
		this.asciiTable = advances.ascii;
		return this.count(text, lineWidth);
	}
	onWordStart() {
		this.pending = 0;
	}
	addNarrow(code) {
		const advances = this.advances;
		if (code >= ASCII_FIRST && code < ASCII_END) {
			this.pending += advances.ascii[code - ASCII_FIRST];
			return;
		}
		this.pending += advances.narrow;
	}
	addWide() {
		this.pending += this.advances.wide;
	}
	wordWidth() {
		return this.pending;
	}
	spaceWidth() {
		return this.advances.space;
	}
}
const LINE_FILL = new AdvanceFill();
/*
	The box in px for one owner at one list width: the root size and the
	--text-md token come from the owner's computed style, read again when the
	width changes, since the root size is fluid. A page with no --text-md
	draws the words at the size they inherit, which is the owner's own.
*/
class MessageMetrics {
	static byOwner = new WeakMap();
	static for(owner, width) {
		const key = isElement(owner) ? owner : MessageMetrics;
		const held = MessageMetrics.byOwner.get(key);
		if (held?.atWidth === width) {
			return held;
		}
		const made = new MessageMetrics(isElement(owner) ? owner : null, width);
		MessageMetrics.byOwner.set(key, made);
		return made;
	}
	constructor(owner, width) {
		this.atWidth = width;
		const rootPx = rootFontSize();
		const style = owner ? globalThis.getComputedStyle(owner) : null;
		const textPx = MessageMetrics.textSize(style, rootPx);
		this.lineHeight = textPx * MESSAGE_BOX.leading;
		this.block = (MESSAGE_BOX.blockRem * rootPx) + MESSAGE_BOX.blockPx;
		this.inline = (MESSAGE_BOX.inlineRem * rootPx) + MESSAGE_BOX.inlinePx;
		this.reasoning = (MESSAGE_BOX.reasoningRem * rootPx) + MESSAGE_BOX.reasoningPx;
		this.foot = (MESSAGE_BOX.footRem * rootPx) + MESSAGE_BOX.footPx;
		this.font = `${textPx}px ${style?.fontFamily || 'sans-serif'}`;
	}
	static textSize(style, rootPx) {
		const fallback = MESSAGE_BOX.textRem * rootPx;
		const token = style?.getPropertyValue('--text-md').trim() ?? '';
		if (token !== '') {
			return lengthPx(token, rootPx, fallback);
		}
		return lengthPx(style?.fontSize, rootPx, fallback);
	}
}
/**
 * The height one message takes at a list width, before it is drawn.
 * @param {object} message - The message's state: content, reasoning, kind, streaming, actions, rateable, branchCount.
 * @param {number} width - The row's width in px.
 * @param {Element} [owner] - The element whose computed style holds the theme's tokens.
 * @returns {number} Pixels, or 0 when there is no estimate.
 */
export function estimateMessageHeight(message, width, owner) {
	if (messageShowsHtml(message)) {
		return 0;
	}
	const metrics = MessageMetrics.for(owner, width);
	const lineWidth = width - metrics.inline;
	if (!(lineWidth > 0)) {
		return 0;
	}
	const advances = TextAdvances.for(metrics.font);
	if (!advances) {
		return 0;
	}
	let height = metrics.block;
	if (messageShowsReasoning(message)) {
		height += metrics.reasoning;
	}
	if (messageShowsChrome(message)) {
		height += metrics.foot;
	}
	const content = message.content;
	if (!isString(content) || content.length === 0) {
		return height;
	}
	return height + (metrics.lineHeight * LINE_FILL.countFor(content, lineWidth, advances));
}
