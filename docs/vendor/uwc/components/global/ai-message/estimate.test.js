/*
 * The message height estimate counts lines the way pre-wrap with
 * break-word lays them out, inside the message sheet's chrome. A stub
 * canvas draws every narrow glyph 8px wide and every wide glyph 16px, so
 * each line count here is exact arithmetic. The root is 16px, so the chrome
 * is 58px of block and 34px of inline, and a line is 14px at 1.55.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register({
	url: 'http://localhost/',
});
await import('../../core/tests/webcomponentSpecifierShim.js');
// The token sits on the owner itself: happy-dom does not pass a custom property down.
document.body.style.setProperty('--text-md', '0.875rem');
const NARROW_PX = 8;
const WIDE_PX = 16;
const WIDE_FIRST = 0x2E80;
const LINE = 14 * 1.55;
const BLOCK = 58;
const INLINE = 34;
const REASONING = 50;
const FOOT = 33;
// A row wide enough for ten narrow glyphs on a line.
const TEN_GLYPHS = INLINE + (10 * NARROW_PX);
function glyphWidth(text) {
	let width = 0;
	const glyphCount = text.length;
	for (let index = 0; index < glyphCount; index += 1) {
		width += text.charCodeAt(index) >= WIDE_FIRST ? WIDE_PX : NARROW_PX;
	}
	return width;
}
class StubContext {
	font = '';
	measureText(text) {
		return {
			width: glyphWidth(text),
		};
	}
}
class StubCanvas {
	getContext() {
		return new StubContext();
	}
}
globalThis.OffscreenCanvas = StubCanvas;
const { estimateMessageHeight } = await import('./estimate.js');
const { estimateEntryHeight } = await import('uwc/ai-transcript/listOptions.js');
function linesOf(text, width = TEN_GLYPHS) {
	const height = estimateMessageHeight({
		content: text,
	}, width, document.body);
	return Math.round((height - BLOCK) / LINE);
}
test('a one-line message is its chrome and one line', () => {
	const height = estimateMessageHeight({
		content: 'Hello',
	}, 600, document.body);
	assert.equal(Math.abs(height - (BLOCK + LINE)) < 1e-9, true);
});
test('an empty message is its chrome alone', () => {
	assert.equal(estimateMessageHeight({
		content: '',
	}, 600, document.body), BLOCK);
});
test('words wrap at the last space that fits', () => {
	assert.equal(linesOf('aaaa bbbb'), 1);
	assert.equal(linesOf('aaaa bbbb cccc'), 2);
});
test('a line feed starts a line and a closing one adds none', () => {
	assert.equal(linesOf('a\n\nb'), 3);
	assert.equal(linesOf('a\n\nb\n'), 3);
	assert.equal(linesOf('a\n\nb\n\n'), 4);
});
test('a word wider than the line breaks across lines', () => {
	assert.equal(linesOf('x'.repeat(25)), 3);
	assert.equal(linesOf(`ab ${'x'.repeat(25)}`), 4);
});
test('a hyphen is a break chance, a slash and a hyphen before a digit are not', () => {
	assert.equal(linesOf('aaaaaaa-bbbbbb cccc'), 3);
	assert.equal(linesOf('aaaaaaa/bbbbbb cccc'), 2);
	assert.equal(linesOf('aaaaaaa-4bbbbb cccc'), 2);
});
test('wide glyphs break on either side', () => {
	assert.equal(linesOf('日本語の文章は一字'), 2);
});
test('a closed reasoning block and the foot add their strips', () => {
	const plain = estimateMessageHeight({
		content: 'Hello',
	}, 600, document.body);
	const reasoned = estimateMessageHeight({
		content: 'Hello',
		reasoning: 'Thinking.',
	}, 600, document.body);
	const rated = estimateMessageHeight({
		content: 'Hello',
		rateable: true,
	}, 600, document.body);
	const streaming = estimateMessageHeight({
		content: 'Hello',
		rateable: true,
		streaming: true,
	}, 600, document.body);
	assert.equal(Math.abs(reasoned - plain - REASONING) < 1e-9, true);
	assert.equal(Math.abs(rated - plain - FOOT) < 1e-9, true);
	assert.equal(streaming, plain);
});
test('with no --text-md the words take the size the owner passes down', () => {
	document.body.style.removeProperty('--text-md');
	const owner = document.createElement('div');
	owner.style.fontSize = '20px';
	document.body.append(owner);
	const height = estimateMessageHeight({
		content: 'Hello',
	}, 600, owner);
	owner.remove();
	document.body.style.setProperty('--text-md', '0.875rem');
	assert.equal(Math.abs(height - (BLOCK + (20 * 1.55))) < 1e-9, true);
});
test('markup and a box too narrow for words have no estimate', () => {
	assert.equal(estimateMessageHeight({
		content: '<p>Hello</p>',
		kind: 'html',
	}, 600, document.body), 0);
	assert.equal(estimateMessageHeight({
		content: 'Hello',
	}, INLINE, document.body), 0);
});
test('an entry estimate counts a message and leaves other kinds to the list', () => {
	const bare = estimateEntryHeight.call(document.body, {
		author: 'user',
		content: 'Hello',
	}, 600);
	const envelope = estimateEntryHeight.call(document.body, {
		kind: 'message',
		data: {
			author: 'user',
			content: 'Hello',
		},
	}, 600);
	const tool = estimateEntryHeight.call(document.body, {
		kind: 'tool-call',
		data: {
			name: 'search',
		},
	}, 600);
	assert.equal(Math.abs(bare - (BLOCK + LINE)) < 1e-9, true);
	assert.equal(envelope, bare);
	assert.equal(tool, 0);
});
