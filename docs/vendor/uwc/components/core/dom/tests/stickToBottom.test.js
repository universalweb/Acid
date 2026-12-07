import assert from 'node:assert/strict';
import test from 'node:test';
import { StickToBottom } from '../stickToBottom.js';
function scroller(scrollTop, scrollHeight, clientHeight) {
	return {
		scrollTop,
		scrollHeight,
		clientHeight,
	};
}
test('pinned at the end', () => {
	const stick = new StickToBottom();
	const box = scroller(100, 200, 100);
	assert.equal(stick.noteScroll(box), true);
	assert.equal(stick.pinned, true);
});
test('up 4px from the end unpins', () => {
	const stick = new StickToBottom();
	const box = scroller(100, 200, 100);
	stick.noteScroll(box);
	box.scrollTop = 96;
	assert.equal(stick.noteScroll(box), false);
	assert.equal(stick.pinned, false);
});
test('a clamp keeps pinned', () => {
	const stick = new StickToBottom();
	const box = scroller(100, 200, 100);
	stick.noteScroll(box);
	box.scrollHeight = 160;
	box.scrollTop = 60;
	assert.equal(stick.noteScroll(box), true);
	assert.equal(stick.pinned, true);
});
test('a correction with an unchanged distance keeps pinned', () => {
	const stick = new StickToBottom();
	const box = scroller(100, 200, 100);
	stick.noteScroll(box);
	box.scrollTop = 140;
	box.scrollHeight = 240;
	assert.equal(stick.noteScroll(box), true);
	assert.equal(stick.pinned, true);
});
test('a correction leaves an unpinned reader unpinned', () => {
	const stick = new StickToBottom();
	const box = scroller(100, 200, 100);
	stick.noteScroll(box);
	box.scrollTop = 70;
	assert.equal(stick.noteScroll(box), false);
	box.scrollTop = 59;
	box.scrollHeight = 189;
	assert.equal(stick.noteScroll(box), false);
});
test('back down within the threshold re-pins', () => {
	const stick = new StickToBottom();
	const box = scroller(100, 200, 100);
	stick.noteScroll(box);
	box.scrollTop = 40;
	assert.equal(stick.noteScroll(box), false);
	box.scrollTop = 90;
	assert.equal(stick.noteScroll(box), true);
	assert.equal(stick.pinned, true);
});
test('a move down that ends past the threshold keeps a pinned reader pinned', () => {
	const stick = new StickToBottom();
	const box = scroller(100, 200, 100);
	stick.noteScroll(box);
	box.scrollTop = 300;
	box.scrollHeight = 665;
	assert.equal(stick.noteScroll(box), true);
	assert.equal(stick.pinned, true);
});
test('a move down short of the threshold leaves an unpinned reader unpinned', () => {
	const stick = new StickToBottom();
	const box = scroller(100, 200, 100);
	stick.noteScroll(box);
	box.scrollTop = 40;
	assert.equal(stick.noteScroll(box), false);
	box.scrollTop = 50;
	assert.equal(stick.noteScroll(box), false);
});
test('follow\'s own assignment is ignored', () => {
	const stick = new StickToBottom();
	const box = scroller(100, 200, 100);
	stick.noteScroll(box);
	stick.follow(box);
	assert.equal(box.scrollTop, 200);
	box.scrollHeight = 400;
	assert.equal(stick.noteScroll(box), true);
	assert.equal(stick.pinned, true);
});
