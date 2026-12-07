/*
 * TextBlocks cuts long text at line breaks into sealed blocks. The blocks join
 * back to the text with one break each, no cut block ends in a break, and a
 * streamed text cuts the blocks the whole text cuts.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register({
	url: 'http://localhost/',
});
const { TextBlocks } = await import('../textBlocks.js');
// Lines of growing length with blank lines, and now and then a run of three breaks.
function sampleText(lineCount) {
	const lines = new Array(lineCount);
	for (let index = 0; index < lineCount; index += 1) {
		lines[index] = lineAt(index);
	}
	return lines.join('\n');
}
function lineAt(index) {
	if (index % 7 === 3) {
		return '';
	}
	if (index % 31 === 0) {
		return '\n\n';
	}
	return `line ${index} ${'word '.repeat(index % 13)}`;
}
function cutBlocks(text) {
	return new TextBlocks().rows(text);
}
function endsInBreak(block) {
	return block.endsWith('\n');
}
function isEmptyBlock(block) {
	return block.length === 0;
}
test('a short text is one open block', () => {
	assert.deepEqual(cutBlocks('one\ntwo'), ['one\ntwo']);
});
test('the blocks join back to the text with one line break each', () => {
	const text = sampleText(2000);
	const blocks = cutBlocks(text);
	assert.equal(blocks.length > 10, true, 'a long text cuts many blocks');
	assert.equal(blocks.join('\n'), text);
});
test('no cut block ends in a line break or is empty', () => {
	const sealed = cutBlocks(sampleText(2000)).slice(0, -1);
	assert.equal(sealed.some(endsInBreak), false);
	assert.equal(sealed.some(isEmptyBlock), false);
});
test('a streamed text cuts the blocks the whole text cuts and keeps each cut block', () => {
	const text = sampleText(2000);
	const blocks = new TextBlocks();
	let firstCut = '';
	for (let end = 0; end < text.length; end += 97) {
		const streamed = blocks.rows(text.slice(0, end));
		if (streamed.length > 1 && firstCut === '') {
			firstCut = streamed[0];
		}
	}
	const rows = blocks.rows(text);
	assert.deepEqual(rows, cutBlocks(text));
	assert.equal(rows[0], firstCut, 'the first cut block never changed');
});
test('a run of line breaks longer than a block cuts after the next words', () => {
	const text = `${'a'.repeat(10)}${'\n'.repeat(TextBlocks.SIZE * 2)}tail words\nmore`;
	const blocks = cutBlocks(text);
	const sealed = blocks.slice(0, -1);
	assert.equal(blocks.join('\n'), text);
	assert.equal(sealed.length, 2);
	assert.equal(sealed.some(endsInBreak), false);
	assert.equal(sealed.some(isEmptyBlock), false);
});
test('an edit before the last cut cuts the text again', () => {
	const text = sampleText(2000);
	const blocks = new TextBlocks();
	blocks.rows(text);
	const edited = `changed ${text.slice(8)}`;
	assert.deepEqual(blocks.rows(edited), cutBlocks(edited));
});
test('a value that is not a string is one empty block', () => {
	assert.deepEqual(cutBlocks(null), ['']);
	assert.deepEqual(cutBlocks(42), ['']);
});
