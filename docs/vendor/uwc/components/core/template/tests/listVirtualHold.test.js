/*
 * virtual.hold keeps the reader on the same row. The delta is signed.
 * Hold off leaves the scroller where it was.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register();
const { ScrollDirection } = await import('../../dom/scrollDirection.js');
const { ListVirtualController } = await import('../listVirtual.js');
const { normalizeVirtual } = await import('../listOptions.js');
const SEED = 24;
const VIEW = 48;
function rowsFrom(start, count) {
	const items = new Array(count);
	for (let slot = 0; slot < count; slot += 1) {
		items[slot] = {
			id: start + slot,
		};
	}
	return items;
}
function keyOf(item) {
	return item.id;
}
class OpenRoot {
	constructor(scrollTop, viewHeight, scrollHeight) {
		this.scrollHeight = scrollHeight;
		this.clientHeight = viewHeight;
		this.clientTop = 0;
		this.clientWidth = 320;
		this.held = scrollTop;
		this.isConnected = true;
		this.style = {};
		this.reads = 0;
		this.writes = 0;
	}
	get scrollTop() {
		this.reads += 1;
		return this.held;
	}
	set scrollTop(value) {
		this.writes += 1;
		const limit = Math.max(0, this.scrollHeight - this.clientHeight);
		this.held = Math.min(Math.max(0, value), limit);
	}
	getBoundingClientRect() {
		return {
			top: 0,
		};
	}
}
function controllerFor(config, root) {
	const virtual = new ListVirtualController({
		element: null,
	}, config);
	virtual.scrollRoot = root;
	virtual.containerWidth = 320;
	virtual.readContainerWidth = function readWidth() {
		return virtual.containerWidth;
	};
	virtual.readViewportHeight = function readViewport() {
		return root.clientHeight;
	};
	virtual.readRowGap = function readGap() {
		return 0;
	};
	virtual.windowOffset = function readOffset() {
		return 0;
	};
	virtual.healScrollRoot = function keepRoot() {};
	virtual.scheduleRecompute = function skipSchedule() {};
	return virtual;
}
function holdConfig() {
	return {
		estimatedHeight: SEED,
		overscan: 0,
		hold: true,
	};
}
function openRoot(scrollTop) {
	return new OpenRoot(scrollTop, VIEW, 10000000);
}
function screenOf(virtual, itemKey) {
	const row = virtual.heightIndex.indexOfKey(itemKey);
	return virtual.heightIndex.offsetOf(row) - virtual.scrollRoot.scrollTop;
}
function paintHeights(virtual, itemKey, height, count) {
	for (let slot = 0; slot < count; slot += 1) {
		virtual.sizeByKey.set(itemKey + slot, {
			height,
			atWidth: 320,
		});
	}
	virtual.indexStale = true;
}
async function paintFrames(count) {
	for (let step = 0; step < count; step += 1) {
		await new Promise((accept) => {
			requestAnimationFrame(accept);
		});
	}
}
let pageMoves = 0;
let restoreScrollBy = null;
function countPageScroll(horizontal, vertical) {
	pageMoves += 1;
	restoreScrollBy(horizontal, vertical);
}
function listBelowFold() {
	return 400;
}
const ESTIMATE_BUMP = 16;
function estimateAboveSeed(item) {
	if (item.id < 0) {
		return SEED + ESTIMATE_BUMP;
	}
	return SEED;
}
function estimateHoldConfig(overscan) {
	return {
		estimatedHeight: SEED,
		overscan,
		hold: true,
		estimate: estimateAboveSeed,
	};
}
function readOffPitch() {
	return SEED + 10;
}
function readAboveView() {
	return -4;
}
function settledRow() {
	return true;
}
function measureAbove(virtual, keys) {
	const rows = new Map();
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		rows.set(keys[index], document.createElement('div'));
	}
	virtual.readRowHeight = readOffPitch;
	virtual.readRowTop = readAboveView;
	virtual.rowSettled = settledRow;
	virtual.measurePass(rows);
	virtual.writePass();
}
test('normalizeVirtual keeps hold off unless it is true, and rejects a non-boolean', () => {
	const absent = normalizeVirtual({
		estimatedHeight: SEED,
	});
	assert.equal(absent.hold, false);
	const enabled = normalizeVirtual({
		estimatedHeight: SEED,
		hold: true,
	});
	assert.equal(enabled.hold, true);
	const grid = normalizeVirtual({
		estimatedHeight: SEED,
		layout: 'grid',
		hold: true,
	});
	assert.equal(grid.hold, true);
	assert.throws(() => {
		normalizeVirtual({
			estimatedHeight: SEED,
			hold: 1,
		});
	}, TypeError);
});
test('a prepend of 200 rows keeps the anchor row within 1px and in the window', () => {
	const root = openRoot(200);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	const before = screenOf(virtual, 8);
	const older = rowsFrom(-200, 200);
	const band = virtual.recompute(older.concat(items), keyOf);
	const row = virtual.heightIndex.indexOfKey(8);
	assert.equal(Math.abs(screenOf(virtual, 8) - before) <= 1, true);
	assert.equal(row >= band.start && row < band.end, true);
	assert.equal(Math.abs(root.scrollTop - 5000) <= 1, true);
});
test('an eviction of rows above keeps the anchor within 1px', () => {
	const root = openRoot(200);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	const before = screenOf(virtual, 8);
	virtual.recompute(items.slice(5), keyOf);
	assert.equal(Math.abs(screenOf(virtual, 8) - before) <= 1, true);
	assert.equal(virtual.heightIndex.indexOfKey(8), 3);
});
test('a growth and a shrink of rows above both hold', () => {
	const grown = controllerFor(holdConfig(), openRoot(200));
	const items = rowsFrom(0, 40);
	grown.recompute(items, keyOf);
	const beforeGrow = screenOf(grown, 8);
	paintHeights(grown, 0, 40, 8);
	grown.recompute(items, keyOf);
	assert.equal(Math.abs(screenOf(grown, 8) - beforeGrow) <= 1, true);
	assert.equal(grown.scrollRoot.scrollTop > 200, true);
	const shrunk = controllerFor(holdConfig(), openRoot(200));
	shrunk.recompute(items, keyOf);
	const beforeShrink = screenOf(shrunk, 8);
	paintHeights(shrunk, 0, 10, 8);
	shrunk.recompute(items, keyOf);
	assert.equal(Math.abs(screenOf(shrunk, 8) - beforeShrink) <= 1, true);
	assert.equal(shrunk.scrollRoot.scrollTop < 200, true);
});
test('a fallback row keeps its own place when the anchor row leaves', () => {
	const root = openRoot(200);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	const before = screenOf(virtual, 9);
	virtual.recompute(items.slice(0, 8).concat(items.slice(9)), keyOf);
	assert.equal(virtual.heightIndex.indexOfKey(8), -1);
	assert.equal(Math.abs(screenOf(virtual, 9) - before) <= 1, true);
});
test('the first row still there holds when the rows under the anchor leave too', () => {
	const root = new OpenRoot(200, 120, 10000000);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	const before = screenOf(virtual, 12);
	virtual.recompute(items.slice(0, 8).concat(items.slice(12)), keyOf);
	assert.equal(virtual.heightIndex.indexOfKey(11), -1);
	assert.equal(Math.abs(screenOf(virtual, 12) - before) <= 1, true);
});
test('a fallback row whose place is above the box top lands at the top', () => {
	const root = openRoot(200);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	virtual.recompute(items.slice(9), keyOf);
	assert.equal(virtual.heightIndex.indexOfKey(8), -1);
	assert.equal(root.scrollTop, 0);
	assert.equal(screenOf(virtual, 9), 0);
});
class ClampRoot {
	constructor(content, viewHeight, scrollTop) {
		this.content = content;
		this.clientHeight = viewHeight;
		this.clientTop = 0;
		this.clientWidth = 320;
		this.held = scrollTop;
		this.isConnected = true;
		this.style = {};
		this.virtual = null;
	}
	get scrollHeight() {
		return this.content + (this.virtual ? this.virtual.padShift : 0);
	}
	get scrollTop() {
		return Math.min(this.held, Math.max(0, this.scrollHeight - this.clientHeight));
	}
	set scrollTop(value) {
		this.held = Math.min(Math.max(0, value), Math.max(0, this.scrollHeight - this.clientHeight));
	}
	getBoundingClientRect() {
		return {
			top: 0,
		};
	}
}
function settleAfterShrink(scrollTop) {
	const root = new ClampRoot(1000, VIEW, scrollTop);
	const virtual = controllerFor({
		estimatedHeight: SEED,
		overscan: 0,
	}, root);
	root.virtual = virtual;
	virtual.padTop = 100;
	virtual.windowStart = 10;
	virtual.readerMoving = true;
	assert.equal(virtual.absorbShift(-40), true);
	assert.equal(virtual.padShift, 40);
	root.content = 960;
	virtual.onReaderMove({
		active: false,
	});
	assert.equal(virtual.padShift, 0);
	return root;
}
test('a settle at the end lets the clamp take the shift, so the end stays', () => {
	const root = settleAfterShrink(1000 - VIEW);
	assert.equal(root.scrollHeight - root.scrollTop - root.clientHeight, 0);
});
test('a settle mid-list moves the scroller by the whole shift', () => {
	const root = settleAfterShrink(400);
	assert.equal(root.scrollTop, 360);
});
test('a reader scroll during the settle is kept, and an unclamped hold is not retaken', () => {
	const root = new OpenRoot(200, VIEW, 300);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	virtual.recompute(rowsFrom(-200, 200).concat(items), keyOf);
	assert.equal(root.scrollTop, 252);
	root.scrollHeight = 10000000;
	root.scrollTop = 180;
	virtual.writePass();
	assert.equal(root.scrollTop, 180);
	const steady = controllerFor(holdConfig(), openRoot(200));
	steady.recompute(items, keyOf);
	steady.recompute(rowsFrom(-200, 200).concat(items), keyOf);
	const placed = steady.scrollRoot.scrollTop;
	steady.writePass();
	assert.equal(steady.scrollRoot.scrollTop, placed);
	assert.equal(steady.holdRetake, null);
});
test('a clamped hold is taken back once the box can hold the place', () => {
	const root = new OpenRoot(200, VIEW, 300);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	virtual.recompute(rowsFrom(-200, 200).concat(items), keyOf);
	assert.equal(root.scrollTop, 252);
	root.scrollHeight = 10000000;
	virtual.writePass();
	assert.equal(Math.abs(root.scrollTop - 5000) <= 1, true);
	const again = root.scrollTop;
	virtual.writePass();
	assert.equal(root.scrollTop, again);
});
test('a shrink under a reader at the end does not move, and an append does not either', () => {
	const root = openRoot(0);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 40);
	root.scrollTop = (40 * SEED) - VIEW;
	root.scrollHeight = root.scrollTop + VIEW;
	virtual.recompute(items, keyOf);
	const endTop = root.scrollTop;
	paintHeights(virtual, 0, 8, 20);
	virtual.recompute(items, keyOf);
	assert.equal(root.scrollTop, endTop);
	const appended = items.concat([
		{
			id: 40,
		},
	]);
	virtual.recompute(appended, keyOf);
	assert.equal(root.scrollTop, endTop);
});
test('a cut that does not write a hold reads scrollTop once', () => {
	const plainRoot = openRoot(200);
	const plain = controllerFor({
		estimatedHeight: SEED,
		overscan: 0,
	}, plainRoot);
	const items = rowsFrom(0, 40);
	plain.recompute(items, keyOf);
	plainRoot.reads = 0;
	plain.recompute(rowsFrom(-200, 200).concat(items), keyOf);
	assert.equal(plainRoot.reads, 1);
	const heldRoot = openRoot(200);
	const held = controllerFor(holdConfig(), heldRoot);
	held.recompute(items, keyOf);
	heldRoot.reads = 0;
	held.recompute(items, keyOf);
	assert.equal(heldRoot.reads, 1);
});
test('a measured growth above the anchor is not counted again on the next prepend', () => {
	const root = openRoot(200);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	const growth = 30;
	virtual.sizeByKey.set(0, {
		height: SEED + growth,
		atWidth: 320,
	});
	virtual.heightIndex.setHeight(0, SEED + growth);
	virtual.measureDelta = growth;
	virtual.writePass();
	const afterMeasure = screenOf(virtual, 8);
	virtual.recompute(rowsFrom(-200, 200).concat(items), keyOf);
	assert.equal(Math.abs(screenOf(virtual, 8) - afterMeasure) <= 1, true);
});
test('a moving reader at the top is written at once on a prepend', () => {
	const root = openRoot(0);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	const before = screenOf(virtual, 0);
	virtual.readerMoving = true;
	const band = virtual.recompute(rowsFrom(-200, 200).concat(items), keyOf);
	const row = virtual.heightIndex.indexOfKey(0);
	assert.equal(Math.abs(root.scrollTop - (200 * SEED)) <= 1, true);
	assert.equal(Math.abs(screenOf(virtual, 0) - before) <= 1, true);
	assert.equal(row >= band.start && row < band.end, true);
	assert.equal(virtual.holdPending, undefined);
});
test('a moving reader past the top overscan keeps the prepend in the pad', () => {
	const root = openRoot(2000);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 200);
	virtual.recompute(items, keyOf);
	const before = screenOf(virtual, 83);
	virtual.readerMoving = true;
	virtual.recompute(rowsFrom(-200, 200).concat(items), keyOf);
	assert.equal(root.scrollTop, 2000);
	assert.equal(virtual.padShift !== 0, true);
	assert.equal(virtual.holdPending, undefined);
	virtual.onReaderMove({
		active: false,
	});
	assert.equal(Math.abs(screenOf(virtual, 83) - before) <= 1, true);
});
test('a page whose list top is in view does not move on a prepend', () => {
	const root = document.scrollingElement || document.documentElement;
	const virtual = controllerFor(holdConfig(), root);
	virtual.windowOffset = listBelowFold;
	const before = globalThis.scrollY || 0;
	pageMoves = 0;
	restoreScrollBy = globalThis.scrollBy;
	globalThis.scrollBy = countPageScroll;
	try {
		const items = rowsFrom(0, 40);
		virtual.recompute(items, keyOf);
		virtual.recompute(rowsFrom(-200, 200).concat(items), keyOf);
		assert.equal(globalThis.scrollY || 0, before);
		assert.equal(pageMoves, 0);
		assert.equal(virtual.holdAnchor, null);
	} finally {
		globalThis.scrollBy = restoreScrollBy;
	}
});
test('a clamped hold plus a measure delta lands on the place plus that delta', () => {
	const root = new OpenRoot(200, VIEW, 300);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	virtual.recompute(rowsFrom(-200, 200).concat(items), keyOf);
	assert.equal(root.scrollTop, 252);
	root.scrollHeight = 10000000;
	const measure = 17;
	virtual.measureDelta = measure;
	virtual.writePass();
	assert.equal(Math.abs(root.scrollTop - (5000 + measure)) <= 1, true);
});
test('the hold write does not mark the root active', async () => {
	const scroller = document.createElement('div');
	let held = 200;
	Object.defineProperty(scroller, 'scrollTop', {
		configurable: true,
		get() {
			return held;
		},
		set(value) {
			held = value;
		},
	});
	Object.defineProperty(scroller, 'scrollHeight', {
		configurable: true,
		writable: true,
		value: 10000000,
	});
	Object.defineProperty(scroller, 'clientHeight', {
		configurable: true,
		writable: true,
		value: VIEW,
	});
	document.body.append(scroller);
	const seen = [];
	const watch = ScrollDirection.watch(scroller, {
		scroller,
		onChange(snapshot) {
			seen.push(snapshot.active);
		},
	});
	try {
		const virtual = controllerFor(holdConfig(), scroller);
		const items = rowsFrom(0, 40);
		virtual.recompute(items, keyOf);
		await paintFrames(2);
		assert.equal(seen.length, 0);
		virtual.recompute(rowsFrom(-200, 200).concat(items), keyOf);
		assert.equal(scroller.scrollTop > 200, true);
		scroller.dispatchEvent(new Event('scroll', {
			bubbles: false,
		}));
		await paintFrames(2);
		assert.equal(seen.length, 0);
	} finally {
		watch.detach();
		scroller.remove();
	}
});
test('a jump from the end to index 0 settles without a chase', () => {
	const root = openRoot(0);
	const virtual = controllerFor(holdConfig(), root);
	const items = rowsFrom(0, 40);
	root.scrollHeight = 40 * SEED;
	root.scrollTop = root.scrollHeight - VIEW;
	virtual.recompute(items, keyOf);
	virtual.scrollToIndex(0, items, keyOf);
	assert.equal(root.scrollTop, 0);
	virtual.recompute(items, keyOf);
	virtual.writePass();
	virtual.recompute(items, keyOf);
	assert.equal(root.scrollTop, 0);
});
test('hold off matches a list with no hold', () => {
	const items = rowsFrom(0, 40);
	const older = rowsFrom(-200, 200).concat(items);
	const held = controllerFor({
		estimatedHeight: SEED,
		overscan: 0,
	}, openRoot(200));
	const plain = controllerFor({
		estimatedHeight: SEED,
		overscan: 0,
	}, openRoot(200));
	held.recompute(items, keyOf);
	plain.recompute(items, keyOf);
	const heldBand = held.recompute(older, keyOf);
	const plainBand = plain.recompute(older, keyOf);
	assert.equal(held.scrollRoot.scrollTop, 200);
	assert.equal(plain.scrollRoot.scrollTop, 200);
	assert.equal(heldBand.start, plainBand.start);
	assert.equal(heldBand.end, plainBand.end);
	assert.equal(held.holdAnchor, null);
});
test('a held prepend corrects new rows above the anchor on their first measure', () => {
	const root = openRoot(0);
	const virtual = controllerFor({
		estimatedHeight: SEED,
		overscan: 2,
		hold: true,
	}, root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	virtual.recompute(rowsFrom(-4, 4).concat(items), keyOf);
	const before = screenOf(virtual, 0);
	const placed = root.scrollTop;
	assert.equal(virtual.enteredKeys.has(-2), true);
	assert.equal(virtual.enteredKeys.has(-1), true);
	measureAbove(virtual, [
		-2,
		-1,
	]);
	assert.equal(Math.abs(screenOf(virtual, 0) - before) <= 1, true);
	assert.equal(Math.abs(root.scrollTop - (placed + 20)) <= 1, true);
	assert.equal(virtual.enteredKeys.has(-2), false);
	assert.equal(virtual.enteredKeys.has(-1), false);
});
test('hold off leaves an entered row above the view unshifted on its first measure', () => {
	const root = openRoot(0);
	const virtual = controllerFor({
		estimatedHeight: SEED,
		overscan: 0,
	}, root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	virtual.recompute(rowsFrom(-1, 1).concat(items), keyOf);
	assert.equal(virtual.enteredKeys.has(-1), true);
	measureAbove(virtual, [-1]);
	assert.equal(root.scrollTop, 0);
	assert.equal(virtual.heightForKey(-1), SEED + 10);
	assert.equal(virtual.enteredKeys.has(-1), false);
});
test('a held prepend at the top keeps the anchor through the estimate fill and the real measure', () => {
	const root = openRoot(0);
	const virtual = controllerFor(estimateHoldConfig(2), root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	const before = screenOf(virtual, 0);
	virtual.recompute(rowsFrom(-4, 4).concat(items), keyOf);
	assert.equal(Math.abs(screenOf(virtual, 0) - before) <= 1, true);
	measureAbove(virtual, [
		-2,
		-1,
	]);
	assert.equal(Math.abs(screenOf(virtual, 0) - before) <= 1, true);
});
test('a held prepend mid-list moves once by the index after the estimate fill', () => {
	const root = openRoot(200);
	const virtual = controllerFor(estimateHoldConfig(0), root);
	const items = rowsFrom(0, 40);
	virtual.recompute(items, keyOf);
	const before = screenOf(virtual, 8);
	root.writes = 0;
	virtual.recompute(rowsFrom(-8, 8).concat(items), keyOf);
	assert.equal(Math.abs(screenOf(virtual, 8) - before) <= 1, true);
	assert.equal(root.writes, 1);
});
