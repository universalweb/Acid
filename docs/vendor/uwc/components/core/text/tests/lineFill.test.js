/*
 * LineFill breaks pre-wrap text. The subclass advances every narrow glyph
 * 8 and every wide glyph 16, so each x and line count is exact.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { LineFill } from '../lineFill.js';
const NARROW = 8;
const WIDE = 16;
const LINE = 80;
class FixedFill extends LineFill {
	pending = 0;
	placed = [];
	onWordStart() {
		this.pending = 0;
	}
	addNarrow() {
		this.pending += NARROW;
	}
	addWide() {
		this.pending += WIDE;
	}
	wordWidth() {
		return this.pending;
	}
	spaceWidth() {
		return NARROW;
	}
	placeWord(lineIndex, originX, runWidth) {
		this.placed.push({
			lineIndex,
			originX,
			runWidth,
			text: this.text.slice(this.wordStart, this.wordEnd),
		});
	}
	run(text, lineWidth = LINE) {
		this.placed = [];
		const lines = this.count(text, lineWidth);
		return {
			lines,
			placed: this.placed,
		};
	}
}
function fill() {
	return new FixedFill();
}
test('words wrap at the last space that fits and a space hangs', () => {
	const fitted = fill().run('aaaa bbbb');
	assert.equal(fitted.lines, 1);
	assert.equal(fitted.placed.length, 2);
	assert.equal(fitted.placed[0].text, 'aaaa');
	assert.equal(fitted.placed[0].originX, 0);
	assert.equal(fitted.placed[1].originX, 40);
	const hung = fill().run('aaaa b', 36);
	assert.equal(hung.lines, 2);
	assert.equal(hung.placed[0].lineIndex, 0);
	assert.equal(hung.placed[1].lineIndex, 1);
	assert.equal(hung.placed[1].originX, 0);
	assert.equal(fill().run('aaaa bbbb cccc').lines, 2);
});
test('a line feed starts a line and a closing one adds none', () => {
	const body = fill();
	assert.equal(body.run('a\n\nb').lines, 3);
	assert.equal(body.run('a\n\nb\n').lines, 3);
	assert.equal(body.run('a\n\nb\n\n').lines, 4);
	const placed = body.run('a\n\nb').placed;
	assert.equal(placed[0].lineIndex, 0);
	assert.equal(placed[1].lineIndex, 2);
});
test('a word wider than the line breaks across lines', () => {
	assert.equal(fill().run('x'.repeat(25)).lines, 3);
	assert.equal(fill().run(`ab ${'x'.repeat(25)}`).lines, 4);
});
test('a hyphen is a break chance, a slash and a hyphen before a digit are not', () => {
	const hyphen = fill().run('aaaaaaa-bbbbbb cccc');
	assert.equal(hyphen.lines, 3);
	assert.equal(hyphen.placed[0].text, 'aaaaaaa-');
	assert.equal(hyphen.placed[1].text, 'bbbbbb');
	assert.equal(fill().run('aaaaaaa/bbbbbb cccc').lines, 2);
	assert.equal(fill().run('aaaaaaa-4bbbbb cccc').lines, 2);
	assert.equal(fill().run('aaaa-4bbb', 200).placed.length, 1);
	assert.equal(fill().run('aaaa-4bbb', 200).placed[0].text, 'aaaa-4bbb');
});
test('wide glyphs break on either side', () => {
	const wide = fill().run('日本語の文章は一字');
	assert.equal(wide.lines, 2);
	assert.equal(wide.placed.length, 9);
	assert.equal(wide.placed[0].runWidth, WIDE);
	assert.equal(wide.placed[5].lineIndex, 1);
});
test('a tab advances to the next multiple of eight spaces from the line start', () => {
	const mid = fill().run('a\tb', 200);
	assert.equal(mid.lines, 1);
	assert.equal(mid.placed[0].originX, 0);
	assert.equal(mid.placed[1].text, 'b');
	assert.equal(mid.placed[1].originX, 64);
	const aligned = fill().run('aaaaaaaa\tb', 200);
	assert.equal(aligned.placed[1].originX, 128);
	const wrapped = fill().run('a\tb', 60);
	assert.equal(wrapped.placed[0].lineIndex, 0);
	assert.equal(wrapped.placed[1].lineIndex, 2);
	assert.equal(wrapped.placed[1].originX, 0);
	const leading = fill().run('\ta', 200);
	assert.equal(leading.placed[0].originX, 64);
});
test('a break never falls inside a cluster', () => {
	const family = '👨‍👩‍👧‍👦';
	const joined = fill().run(family, 200);
	assert.equal(joined.placed.length, 1);
	assert.equal(joined.placed[0].text, family);
	assert.equal(joined.placed[0].runWidth, WIDE * 4);
	const tone = fill().run('👍🏻', 200);
	assert.equal(tone.placed.length, 1);
	assert.equal(tone.placed[0].text, '👍🏻');
	const flag = String.fromCodePoint(0x1F1E6, 0x1F1FA);
	assert.equal(fill().run(flag, 200).placed.length, 1);
	const three = String.fromCodePoint(0x1F1E6, 0x1F1FA, 0x1F1E6);
	const split = fill().run(three, 200);
	assert.equal(split.placed.length, 2);
	assert.equal(split.placed[0].text, flag);
	assert.equal(split.placed[1].runWidth, WIDE);
});
test('a question mark breaks after the last one unless a closer, a quote or a bang follows', () => {
	const broken = fill().run('aa?bb', 24);
	assert.equal(broken.placed[0].text, 'aa?');
	assert.equal(broken.placed[1].text, 'bb');
	assert.equal(broken.placed[1].lineIndex, 1);
	const marks = fill().run('aa??bb', 32);
	assert.equal(marks.placed[0].text, 'aa??');
	assert.equal(marks.placed[1].text, 'bb');
	const held = fill().run('aa?)bb aa?]bb aa?}bb aa?"bb aa?\'bb aa?!bb', 200);
	assert.equal(held.placed.length, 6);
	assert.equal(held.placed[0].text, 'aa?)bb');
	assert.equal(held.placed[5].text, 'aa?!bb');
});
test('an em dash breaks on either side and a pair stays one run', () => {
	const single = fill().run('aa—bb', 200);
	assert.equal(single.placed.length, 3);
	assert.equal(single.placed[0].text, 'aa');
	assert.equal(single.placed[1].text, '—');
	assert.equal(single.placed[1].originX, 16);
	assert.equal(single.placed[2].text, 'bb');
	assert.equal(single.placed[2].originX, 24);
	const pair = fill().run('aa——bb', 200);
	assert.equal(pair.placed.length, 3);
	assert.equal(pair.placed[1].text, '——');
	assert.equal(pair.placed[1].runWidth, 16);
	assert.equal(pair.placed[2].originX, 32);
});
test('an en dash, a bar hyphen and an ellipsis break after', () => {
	const en = fill().run(`aa${String.fromCodePoint(0x2013)}bb`, 200);
	assert.equal(en.placed[0].text, `aa${String.fromCodePoint(0x2013)}`);
	assert.equal(en.placed[1].text, 'bb');
	const bar = fill().run(`aa${String.fromCodePoint(0x2010)}bb`, 200);
	assert.equal(bar.placed[0].text, `aa${String.fromCodePoint(0x2010)}`);
	assert.equal(bar.placed[1].text, 'bb');
	const dots = fill().run(`aa${String.fromCodePoint(0x2026)}bb`, 200);
	assert.equal(dots.placed[0].text, `aa${String.fromCodePoint(0x2026)}`);
	assert.equal(dots.placed[1].text, 'bb');
	const bang = fill().run('aa!bb', 200);
	assert.equal(bang.placed.length, 1);
	assert.equal(bang.placed[0].text, 'aa!bb');
});
test('a closing mark stays with the glyph before it', () => {
	const wrapped = fill().run(`${'文'.repeat(5)}文。`, 96);
	assert.equal(wrapped.placed.length, 6);
	assert.equal(wrapped.placed[4].lineIndex, 0);
	assert.equal(wrapped.placed[5].text, '文。');
	assert.equal(wrapped.placed[5].lineIndex, 1);
	assert.equal(wrapped.placed[5].runWidth, 32);
	const bracket = fill().run(`${'文'.repeat(5)}文」`, 96);
	assert.equal(bracket.placed[5].text, '文」');
	assert.equal(bracket.placed[5].lineIndex, 1);
});
test('an opening bracket stays with the glyph after it', () => {
	const wrapped = fill().run(`${'文'.repeat(5)}「文`, 96);
	assert.equal(wrapped.placed.length, 6);
	assert.equal(wrapped.placed[5].text, '「文');
	assert.equal(wrapped.placed[5].lineIndex, 1);
	const quoted = fill().run('「文」', 200);
	assert.equal(quoted.placed.length, 1);
	assert.equal(quoted.placed[0].text, '「文」');
	assert.equal(quoted.placed[0].runWidth, 48);
});
test('leading spaces shift the first word and an empty string is one line', () => {
	const leading = fill().run('  a', 200);
	assert.equal(leading.placed.length, 1);
	assert.equal(leading.placed[0].originX, 16);
	assert.equal(fill().run('').lines, 1);
});
