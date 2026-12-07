/*
 * ui-ai-transcript — a long AI session in the thread family's scroll area.
 * The scroll area owns the scrolling and the follow, and the virtual list
 * owns the window (their own tests cover both). These cover what this
 * component adds: one write a frame for streamed text, the new-entries count,
 * the jump button bound to its own box, and the loader window: older pages
 * wait for the reader, and a reader at the end keeps historyHeight above.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register({
	url: 'http://localhost/',
});
await import('../../core/tests/webcomponentSpecifierShim.js');
await import('../../core/tests/happyDomRefShim.js');
function emptyStylesheetText() {
	return '';
}
function stubbedFetch() {
	return Promise.resolve({
		ok: true,
		status: 200,
		text: emptyStylesheetText,
	});
}
globalThis.fetch = stubbedFetch;
const { UIScrollArea } = await import('../scroll-area/index.js');
await import('./index.js');
// Every scroll area asked to jump to its end, while a test counts them in place of the jump.
const jumps = [];
const scrollToEnd = UIScrollArea.prototype.scrollToEnd;
function countedScrollToEnd() {
	jumps.push(this);
}
// Whether the scroll areas follow their end: a reader at the end, or one who scrolled up.
let followingEnd = true;
function followsEndStub() {
	return followingEnd;
}
UIScrollArea.prototype.followsEnd = followsEndStub;
function session() {
	return [
		{
			id: 'm1',
			author: 'user',
			content: 'Ship it.',
		},
		{
			id: 'm2',
			kind: 'message',
			data: {
				author: 'assistant',
				content: 'On it.',
			},
		},
		{
			id: 'r1',
			author: 'assistant',
			content: '',
			streaming: true,
		},
	];
}
async function settle(element) {
	await Promise.resolve();
	await element.nextFrame();
	await Promise.resolve();
}
async function mount(state) {
	followingEnd = true;
	const element = document.createElement('ui-ai-transcript');
	const keys = Object.keys(state);
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		element.state[keys[index]] = state[keys[index]];
	}
	document.body.append(element);
	await element.pendingConnect;
	await element.lifecycle.whenRendered;
	await element.lifecycle.whenMounted;
	await settle(element);
	return element;
}
function rowsOf(element) {
	return element.shadowRoot.querySelector('.ai-transcript-rows');
}
// The reader leaves the end, or comes back: the follow and the edges agree.
function reportEdges(area, canScrollBlockEnd) {
	followingEnd = canScrollBlockEnd !== true;
	emitEdges(area, canScrollBlockEnd);
}
function emitEdges(area, canScrollBlockEnd) {
	area.emit('scroll-area:edges', {
		canScrollInlineStart: false,
		canScrollInlineEnd: false,
		canScrollBlockStart: true,
		canScrollBlockEnd,
	});
}
test('the entries are a windowed log inside a scroll area that follows its end', async () => {
	UIScrollArea.prototype.scrollToEnd = countedScrollToEnd;
	const element = await mount({
		items: session(),
	});
	const area = element.refs.area;
	const rows = rowsOf(element);
	assert.equal(area.state.stickEnd, true, 'stick is on by default');
	assert.equal(area.state.maxHeight, '', 'a transcript fills the box it is given');
	assert.equal(rows.getAttribute('role'), 'log');
	assert.equal(rows.getAttribute('aria-label'), 'Conversation');
	assert.equal(Boolean(element.list('items').spot.virtualController), true, 'the rows are windowed');
	assert.equal(element.list('items').spot.virtualController.config.hold, true, 'older entries added above keep the reader on their row');
	assert.equal(element.findComponents('ui-ai-session-entry').length, 3);
	assert.equal(jumps.includes(area), true, 'the mount starts at the end');
	assert.equal(element.refs.scrollbottom.scrollTarget === area.scrollingElement(), true, 'the jump button scrolls this box, not the page');
	UIScrollArea.prototype.scrollToEnd = scrollToEnd;
	jumps.length = 0;
	element.remove();
});
test('chunks streamed within one frame land as one write', async () => {
	const element = await mount({
		items: session(),
	});
	element.appendText('r1', 'Each ');
	element.appendText('r1', 'token ');
	element.appendText('r1', 'waits.');
	assert.equal(element.state.items[2].content, '', 'nothing is written before the frame');
	assert.equal(element.pendingText.get('r1'), 'Each token waits.');
	await settle(element);
	assert.equal(element.state.items[2].content, 'Each token waits.');
	assert.equal(element.pendingText.size, 0);
	element.appendText('m2', ' Done.');
	await settle(element);
	assert.equal(element.state.items[1].data.content, 'On it. Done.', 'an envelope keeps its body in data');
	element.appendText('missing', 'lost');
	await settle(element);
	assert.equal(element.pendingText.size, 0, 'text for a key that is gone is dropped');
	element.remove();
});
test('updateItem lands the waiting text first, then writes its fields', async () => {
	const element = await mount({
		items: session(),
	});
	element.appendText('r1', 'Final words.');
	element.updateItem('r1', {
		streaming: false,
	});
	assert.equal(element.state.items[2].content, 'Final words.');
	assert.equal(element.state.items[2].streaming, false);
	assert.equal(element.pendingText.size, 0);
	element.updateItem('missing', {
		streaming: false,
	});
	assert.equal(element.state.items.length, 3);
	element.remove();
});
test('entries that arrive below a reader who scrolled up count on the chip', async () => {
	const element = await mount({
		items: session(),
	});
	const area = element.refs.area;
	element.appendItems([
		{
			id: 'a1',
			author: 'user',
			content: 'At the end.',
		},
	]);
	assert.equal(element.state.newCount, 0, 'a reader at the end sees it arrive');
	reportEdges(area, true);
	assert.equal(element.readerAtEnd, false);
	element.appendItems([
		{
			id: 'a2',
			author: 'assistant',
			content: 'Below the reader.',
		},
		{
			id: 'a3',
			author: 'assistant',
			content: 'Hidden.',
			hidden: true,
		},
		{
			id: 'a4',
			author: 'user',
			content: 'Also below.',
		},
	]);
	assert.equal(element.state.newCount, 2, 'a hidden entry does not count');
	element.prependItems([
		{
			id: 'p1',
			author: 'user',
			content: 'Older.',
		},
		{
			id: 'p2',
			author: 'assistant',
			content: 'Older still in order.',
		},
	]);
	assert.equal(element.state.newCount, 2, 'older entries are not new');
	assert.equal(element.state.items[0].id, 'p1');
	assert.equal(element.state.items[1].id, 'p2');
	assert.equal(element.indexOfKey('a4'), element.state.items.length - 1);
	assert.equal(element.indexOfKey('nope'), -1);
	reportEdges(area, false);
	assert.equal(element.readerAtEnd, true);
	assert.equal(element.state.newCount, 0, 'back at the end clears the count');
	element.remove();
});
test('a row that grows before the follow catches up is not the reader leaving', async () => {
	const element = await mount({
		items: session(),
	});
	emitEdges(element.refs.area, true);
	assert.equal(element.readerAtEnd, true, 'the box still follows its end');
	element.appendItems([
		{
			id: 'g1',
			author: 'assistant',
			content: 'Arrived while the box followed.',
		},
	]);
	assert.equal(element.state.newCount, 0);
	element.remove();
});
test('an edges report from a scroll area inside a row is not the reader leaving', async () => {
	const element = await mount({
		items: session(),
	});
	const inner = document.createElement('ui-scroll-area');
	element.list('items').get('m1').append(inner);
	await inner.lifecycle.whenMounted;
	reportEdges(inner, true);
	assert.equal(element.readerAtEnd, true);
	inner.remove();
	element.remove();
});
test('the chip press clears the count and takes the end back', async () => {
	UIScrollArea.prototype.scrollToEnd = countedScrollToEnd;
	const element = await mount({
		items: session(),
	});
	jumps.length = 0;
	element.state.newCount = 3;
	await settle(element);
	element.findComponent('ui-ai-new-messages').emit('ai-new-messages:click', {
		count: 3,
	});
	assert.equal(element.state.newCount, 0);
	assert.equal(jumps.includes(element.refs.area), true);
	UIScrollArea.prototype.scrollToEnd = scrollToEnd;
	jumps.length = 0;
	element.remove();
});
test('the jump press takes the end back through the area, not an eased scroll', async () => {
	UIScrollArea.prototype.scrollToEnd = countedScrollToEnd;
	const element = await mount({
		items: session(),
	});
	jumps.length = 0;
	const proceeded = element.refs.scrollbottom.emit('scroll-to:click', {
		direction: 'bottom',
	}, {
		cancelable: true,
	});
	assert.equal(proceeded, false);
	assert.equal(jumps.includes(element.refs.area), true);
	UIScrollArea.prototype.scrollToEnd = scrollToEnd;
	jumps.length = 0;
	element.remove();
});
test('a transcript that leaves the page writes the text still waiting', async () => {
	const element = await mount({
		items: session(),
	});
	element.appendText('r1', 'Kept.');
	element.remove();
	assert.equal(element.state.items[2].content, 'Kept.');
	assert.equal(element.pendingText.size, 0);
});
// Entries per page the test loader serves.
const PAGE_SIZE = 10;
// Every request the test loaders saw, the keys handed to trim, and how long the session runs.
const loads = [];
const otherLoads = [];
const trims = [];
let sessionSize = 40;
let releaseLoad = null;
function sessionEntry(index) {
	return {
		id: `s${index}`,
		author: index % 2 === 0 ? 'user' : 'assistant',
		content: `Entry ${index}`,
	};
}
// The newest page first, then each older one: the cursor is the first index already shown.
function servePage(request) {
	loads.push(request);
	const end = request.reset || request.cursor === null ? sessionSize : request.cursor;
	const start = Math.max(0, end - PAGE_SIZE);
	const items = [];
	for (let index = start; index < end; index += 1) {
		items.push(sessionEntry(index));
	}
	return {
		items,
		nextCursor: start,
		hasMore: start > 0,
	};
}
function serveOtherSession(request) {
	otherLoads.push(request);
	return {
		items: [
			{
				id: 'o1',
				author: 'user',
				content: 'Another session.',
			},
		],
		nextCursor: null,
		hasMore: false,
	};
}
function keepRelease(accept) {
	releaseLoad = accept;
}
function holdPage() {
	return new Promise(keepRelease);
}
function cursorOfEntry(item) {
	return Number(item.id.slice(1));
}
function recordTrim(itemKey) {
	trims.push(itemKey);
	return 0;
}
function entryIds(element) {
	return element.state.items.map(pluckEntryId);
}
function pluckEntryId(item) {
	return item.id;
}
function resetLoads() {
	loads.length = 0;
	otherLoads.length = 0;
	trims.length = 0;
	sessionSize = 40;
}
test('a loader opens the session on its newest page and attaches the sentinel above the rows', async () => {
	resetLoads();
	const element = await mount({
		loader: servePage,
		cursorOf: cursorOfEntry,
	});
	await settle(element);
	const engine = element.collection('items');
	assert.equal(Boolean(engine), true, 'a loader brings the collection engine');
	assert.equal(engine.config.anchor, 'end', 'older pages go above');
	assert.equal(engine.config.prefetch, '100%', 'an older page loads a screen before the top');
	assert.equal(loads.length, 1);
	assert.equal(loads[0].reset, true);
	assert.deepEqual(entryIds(element), [
		's30', 's31', 's32', 's33', 's34', 's35', 's36', 's37', 's38', 's39',
	]);
	assert.equal(engine.sentinelElement === element.refs.sentinel, true, 'the engine watches the sentinel above the rows');
	assert.equal(element.refs.sentinel.nextElementSibling === rowsOf(element), true);
	element.remove();
});
test('older pages wait for a wheel, a press or a key, not an edges report', async () => {
	const inputs = [
		'wheel', 'pointerdown', 'keydown',
	];
	const inputCount = inputs.length;
	for (let index = 0; index < inputCount; index += 1) {
		resetLoads();
		const element = await mount({
			loader: servePage,
		});
		await settle(element);
		const engine = element.collection('items');
		reportEdges(element.refs.area, true);
		assert.equal(engine.priorArmed, false, 'the box short of its end is not the reader moving');
		element.refs.area.dispatchEvent(new Event(inputs[index], {
			bubbles: true,
			composed: true,
		}));
		assert.equal(engine.priorArmed, true, `a ${inputs[index]} arms the older pages`);
		element.remove();
	}
});
test('a transcript with no loader has no engine and no loading bar', async () => {
	const element = await mount({
		items: session(),
	});
	assert.equal(element.collection('items'), null);
	assert.equal(element.shadowRoot.querySelector('.ai-transcript-loading') === null, true, 'no pages, no loading bar');
	element.refs.area.dispatchEvent(new Event('wheel', {
		bubbles: true,
	}));
	element.remove();
});
test('with a loader, older entries come only through it', async () => {
	resetLoads();
	const element = await mount({
		loader: servePage,
	});
	await settle(element);
	element.prependItems([
		{
			id: 'p1',
			author: 'user',
			content: 'Not through the loader.',
		},
	]);
	assert.equal(element.state.items[0].id, 's30');
	assert.equal(element.state.items.length, PAGE_SIZE);
	element.remove();
});
test('a reader at the end keeps historyHeight of entries above it', async () => {
	resetLoads();
	const element = await mount({
		loader: servePage,
		cursorOf: cursorOfEntry,
	});
	await settle(element);
	const engine = element.collection('items');
	engine.trim = recordTrim;
	const list = element.list('items');
	const total = list.spot.virtualController.heightIndex.total();
	element.state.historyHeight = total / 2;
	element.appendItems([sessionEntry(40)]);
	assert.equal(trims.length, 1, 'past a quarter over the height, the oldest drop');
	assert.equal(trims[0], list.keyAtDistance(total / 2, 'end'), 'the cut keeps historyHeight above the end');
	reportEdges(element.refs.area, true);
	element.appendItems([sessionEntry(41)]);
	assert.equal(trims.length, 1, 'a reader who scrolled up keeps every entry');
	reportEdges(element.refs.area, false);
	assert.equal(trims.length, 2, 'back at the end, the oldest drop');
	element.state.historyHeight = list.spot.virtualController.heightIndex.total() / 1.05;
	element.appendItems([sessionEntry(42)]);
	assert.equal(trims.length, 2, 'within a quarter over the height nothing drops');
	element.state.historyHeight = 0;
	element.appendItems([sessionEntry(43)]);
	assert.equal(trims.length, 2, '0 keeps every entry');
	element.remove();
});
test('a new loader is another session: the chip clears and the view takes its end', async () => {
	resetLoads();
	UIScrollArea.prototype.scrollToEnd = countedScrollToEnd;
	const element = await mount({
		loader: servePage,
	});
	await settle(element);
	jumps.length = 0;
	element.state.newCount = 2;
	element.state.loader = serveOtherSession;
	await settle(element);
	assert.equal(element.state.newCount, 0);
	assert.equal(jumps.includes(element.refs.area), true);
	assert.equal(otherLoads.length, 1, 'the engine starts the new session over');
	assert.equal(otherLoads[0].reset, true);
	assert.deepEqual(entryIds(element), ['o1']);
	UIScrollArea.prototype.scrollToEnd = scrollToEnd;
	jumps.length = 0;
	element.remove();
});
test('a loader set after the first render attaches the sentinel then', async () => {
	resetLoads();
	const element = await mount({
		items: session(),
	});
	element.state.loader = servePage;
	await settle(element);
	await settle(element);
	const engine = element.collection('items');
	assert.equal(engine.sentinelElement === element.refs.sentinel, true);
	assert.equal(loads.length, 1);
	assert.equal(element.state.items[0].id, 's30', 'the loader opens its newest page');
	element.remove();
});
test('the loading bar shows while a page loads', async () => {
	releaseLoad = null;
	const element = await mount({
		loader: holdPage,
	});
	const bar = element.shadowRoot.querySelector('.ai-transcript-loading');
	assert.equal(bar === null, false, 'a loader brings the bar');
	assert.equal(bar.hidden, false, 'the first page is on its way');
	releaseLoad({
		items: session(),
		nextCursor: null,
		hasMore: false,
	});
	await settle(element);
	assert.equal(bar.hidden, true);
	element.remove();
});
