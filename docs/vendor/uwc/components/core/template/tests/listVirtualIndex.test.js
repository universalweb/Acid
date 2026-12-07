/*
 * List-layout cuts through HeightIndex. start, end and padTop match the
 * linear pitch walk. padBottom stays within 1e-4. A scroll frame reuses
 * the index and calls keyFn only for the window.
 */
import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register();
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
const { WebComponent } = await import('../../base.js');
const {
	suspendRetainedSpots, resumeRetainedSpots,
} = await import('../../template.js');
const { HeightIndex } = await import('../heightIndex.js');
const { ListVirtualController } = await import('../listVirtual.js');
const ROW_COUNT = 100000;
const ROW_GAP = 12.8;
function settle() {
	return new Promise(setImmediate);
}
function readZero() {
	return 0;
}
function keyOf(item) {
	return item.id;
}
function rowsOf(count) {
	const items = new Array(count);
	for (let slot = 0; slot < count; slot += 1) {
		items[slot] = {
			id: slot,
			text: `row-${slot}`,
			hidden: false,
		};
	}
	return items;
}
function rowHeight(slot) {
	return 20 + (slot % 17);
}
/**
 * The linear pitch walk the list cut used before the prefix index.
 * @param {Array<number>} pitches - One pitch per row, gap included.
 * @param {number} local - Viewport top in list coordinates.
 * @param {number} viewportHeight - Visible span.
 * @param {number} estimatedHeight - Floor under the viewport.
 * @param {number} overscanPx - Extra pixels above and below.
 * @returns {{start:number, end:number, padTop:number, padBottom:number}} The slice and its pads.
 */
function referenceWindow(pitches, local, viewportHeight, estimatedHeight, overscanPx) {
	const count = pitches.length;
	const startTarget = Math.max(0, local - overscanPx);
	let start = 0;
	let padTop = 0;
	while (start < count && padTop + pitches[start] <= startTarget) {
		padTop += pitches[start];
		start += 1;
	}
	if (start >= count && count > 0) {
		const want = Math.max(viewportHeight, estimatedHeight) + overscanPx;
		let back = 0;
		start = count;
		while (start > 0 && back < want) {
			start -= 1;
			back += pitches[start];
		}
		padTop = 0;
		for (let index = 0; index < start; index += 1) {
			padTop += pitches[index];
		}
	}
	const endTarget = local + Math.max(viewportHeight, estimatedHeight) + overscanPx;
	let end = start;
	let span = 0;
	while (end < count && (end === start || padTop + span < endTarget)) {
		span += pitches[end];
		end += 1;
	}
	if (end === start && end < count) {
		end = start + 1;
	}
	padTop = 0;
	for (let index = 0; index < start; index += 1) {
		padTop += pitches[index];
	}
	let padBottom = 0;
	for (let index = end; index < count; index += 1) {
		padBottom += pitches[index];
	}
	return {
		start,
		end,
		padTop,
		padBottom,
	};
}
function controllerFor(gap, estimatedHeight, overscan) {
	const host = document.createElement('div');
	const virtual = new ListVirtualController({
		element: host,
	}, {
		estimatedHeight,
		overscan,
	});
	virtual.scrollTopStub = 0;
	virtual.scrollRoot = host;
	virtual.containerWidth = 100;
	virtual.healScrollRoot = function keepRoot() {};
	virtual.readScrollTop = function readScroll() {
		return virtual.scrollTopStub;
	};
	virtual.readViewportHeight = function readViewport() {
		return 240;
	};
	virtual.readRowGap = function readGap() {
		return gap;
	};
	virtual.readContainerWidth = function readWidth() {
		return 100;
	};
	virtual.windowOffset = function readWindowOffset() {
		return 0;
	};
	return virtual;
}
function watchReset(controller) {
	const tally = {
		count: 0,
	};
	const index = controller.heightIndex;
	index.reset = function countReset(count, gap) {
		tally.count += 1;
		return HeightIndex.prototype.reset.call(index, count, gap);
	};
	return tally;
}
class IndexRow extends WebComponent {
	static state = {
		id: '',
		text: '',
		hidden: false,
	};
	render() {
		this.html`<span>${this.state.text}</span>`;
	}
}
customElements.define('list-index-row', IndexRow);
class IndexHost extends WebComponent {
	static state = {
		items: [],
	};
	rowKey(item) {
		return item.id;
	}
	render() {
		this.html`<div class="rows">${this.list('items', IndexRow, {
			keyFn: this.rowKey,
			virtual: {
				estimatedHeight: 30,
				overscan: 0,
			},
		})}</div>`;
	}
}
customElements.define('list-index-host', IndexHost);
class FlagHost extends WebComponent {
	static state = {
		items: [],
	};
	rowKey(item) {
		return item.id;
	}
	render() {
		this.html`<div class="rows">${this.filter('items', IndexRow, 'hidden', {
			keyFn: this.rowKey,
			virtual: {
				estimatedHeight: 30,
				overscan: 0,
			},
		})}</div>`;
	}
}
customElements.define('list-index-flag-host', FlagHost);
class FnFilterHost extends WebComponent {
	static state = {
		items: [],
	};
	showHidden = false;
	rowKey(item) {
		return item.id;
	}
	keep(item) {
		if (this.showHidden === true) {
			return true;
		}
		return item.hidden !== true;
	}
	render() {
		this.html`<div class="rows">${this.filter('items', IndexRow, this.keep, {
			keyFn: this.rowKey,
			virtual: {
				estimatedHeight: 30,
				overscan: 0,
			},
		})}</div>`;
	}
}
customElements.define('list-index-fn-host', FnFilterHost);
function mountHost(host, items) {
	host.state.items = items;
	document.body.append(host);
	return host.pendingConnect;
}
function stubList(host, viewportHeight) {
	const controller = host.list('items').spot.virtualController;
	controller.scrollRoot = host;
	controller.scrollRootDirty = false;
	controller.containerWidth = 200;
	controller.readViewportHeight = function readViewport() {
		return viewportHeight;
	};
	controller.readScrollTop = readZero;
	controller.readListOffset = readZero;
	controller.readRowGap = readZero;
	controller.readContainerWidth = function readWidth() {
		return 200;
	};
	controller.windowOffset = readZero;
	controller.healScrollRoot = function keepRoot() {};
	return controller;
}
afterEach(() => {
	document.body.replaceChildren();
});
test('100k pads match the linear walk within 1e-4', () => {
	const virtual = controllerFor(ROW_GAP, 24, 1);
	const items = rowsOf(ROW_COUNT);
	for (let slot = 0; slot < ROW_COUNT; slot += 1) {
		virtual.sizeByKey.set(slot, {
			height: rowHeight(slot),
			atWidth: 100,
		});
	}
	const pitches = new Array(ROW_COUNT);
	for (let slot = 0; slot < ROW_COUNT; slot += 1) {
		pitches[slot] = rowHeight(slot) + ROW_GAP;
	}
	const scrolls = [
		0, 250000, 1800000, 9000000,
	];
	const scrollCount = scrolls.length;
	for (let sample = 0; sample < scrollCount; sample += 1) {
		virtual.scrollTopStub = scrolls[sample];
		const band = virtual.recompute(items, keyOf);
		const overscanPx = 1 * 24;
		const expected = referenceWindow(pitches, scrolls[sample], 240, 24, overscanPx);
		assert.equal(band.start, expected.start);
		assert.equal(band.end, expected.end);
		assert.equal(virtual.padTop, expected.padTop);
		const bottomGap = Math.abs(virtual.padBottom - expected.padBottom);
		assert.equal(bottomGap <= 1e-4, true);
	}
});
test('a scroll recompute calls keyFn the same number of times at 10k and 100k', () => {
	function countScroll(count) {
		const virtual = controllerFor(0, 24, 2);
		const items = rowsOf(count);
		let calls = 0;
		function countingKey(item) {
			calls += 1;
			return item.id;
		}
		virtual.recompute(items, countingKey);
		const tally = watchReset(virtual);
		calls = 0;
		virtual.scrollTopStub = 480;
		virtual.recompute(items, countingKey);
		return {
			calls,
			resets: tally.count,
		};
	}
	const narrow = countScroll(10000);
	const wide = countScroll(ROW_COUNT);
	assert.equal(narrow.resets, 0);
	assert.equal(wide.resets, 0);
	assert.equal(narrow.calls, 28);
	assert.equal(narrow.calls, wide.calls);
});
test('a deep write of item text does not rebuild the index', async () => {
	const host = new IndexHost();
	await mountHost(host, rowsOf(6));
	await settle();
	const controller = stubList(host, 400);
	host.list('items').spot.refresh(null, true);
	await settle();
	const tally = watchReset(controller);
	host.state.items[1].text = 'edited';
	await settle();
	assert.equal(tally.count, 0);
	const edited = host.shadowRoot.querySelectorAll('list-index-row')[1];
	assert.equal(edited.state.text, 'edited');
});
test('a write while suspended rebuilds on resume', async () => {
	const host = new IndexHost();
	await mountHost(host, rowsOf(4));
	await settle();
	const spot = host.list('items').spot;
	const controller = stubList(host, 400);
	spot.refresh(null, true);
	await settle();
	const tally = watchReset(controller);
	suspendRetainedSpots.call(host);
	host.state.items[0].text = 'resumed';
	await settle();
	const afterWrite = tally.count;
	resumeRetainedSpots.call(host);
	await settle();
	assert.equal(tally.count > afterWrite, true);
	const resumed = host.shadowRoot.querySelector('list-index-row');
	assert.equal(resumed.state.text, 'resumed');
});
test('a function filter change shows up on the next scroll', async () => {
	const host = new FnFilterHost();
	const items = rowsOf(4);
	items[1].hidden = true;
	await mountHost(host, items);
	await settle();
	const controller = stubList(host, 400);
	const spot = host.list('items').spot;
	spot.refresh(null, true);
	await settle();
	assert.equal(controller.heightIndex.count, 3);
	host.showHidden = true;
	spot.refresh(null, true);
	await settle();
	assert.equal(controller.heightIndex.count, 4);
	assert.equal(controller.heightIndex.indexOfKey(1) >= 0, true);
});
test('a key swapped in the window rebuilds on the next cut', async () => {
	const host = new IndexHost();
	await mountHost(host, rowsOf(4));
	await settle();
	const controller = stubList(host, 400);
	const spot = host.list('items').spot;
	spot.refresh(null, true);
	await settle();
	const tally = watchReset(controller);
	host.state.items[0].id = 'swapped';
	await settle();
	assert.equal(tally.count, 0);
	spot.refresh(null, true);
	await settle();
	assert.equal(tally.count > 0, true);
	assert.equal(spot.keyMap.has('swapped'), true);
});
test('pinKey of an offscreen key changed by a deep write mounts that row', async () => {
	const host = new IndexHost();
	await mountHost(host, rowsOf(30));
	await settle();
	const controller = stubList(host, 30);
	const spot = host.list('items').spot;
	spot.refresh(null, true);
	await settle();
	assert.equal(controller.windowEnd < 30, true);
	host.state.items[20].id = 'moved';
	await settle();
	const tally = watchReset(controller);
	controller.pinKey('moved');
	spot.refresh(null, true);
	await settle();
	assert.equal(tally.count > 0, true);
	assert.equal(spot.keyMap.has('moved'), true);
	assert.equal(controller.pinnedIndex, 20);
});
test('a flag filter drops a mounted hidden row in that refresh', async () => {
	const host = new FlagHost();
	await mountHost(host, rowsOf(4));
	await settle();
	stubList(host, 400);
	const spot = host.list('items').spot;
	spot.refresh(null, true);
	await settle();
	assert.equal(spot.keyMap.has(1), true);
	host.state.items[1].hidden = true;
	await settle();
	assert.equal(spot.keyMap.has(1), false);
	const rows = host.shadowRoot.querySelectorAll('list-index-row');
	const rowCount = rows.length;
	let stillThere = false;
	for (let slot = 0; slot < rowCount; slot += 1) {
		if (rows[slot].state.id === 1) {
			stillThere = true;
		}
	}
	assert.equal(stillThere, false);
});
test('an unfiltered push extends the index without reset', async () => {
	const host = new IndexHost();
	await mountHost(host, rowsOf(6));
	await settle();
	const controller = stubList(host, 400);
	const spot = host.list('items').spot;
	spot.refresh(null, true);
	await settle();
	const tally = watchReset(controller);
	let marked = false;
	const markEntered = controller.markEnteredKeys;
	controller.markEnteredKeys = function watchEntered(viewItems, keyFn, band, previousKeys) {
		markEntered.call(controller, viewItems, keyFn, band, previousKeys);
		if (controller.enteredKeys.has('appended') === true) {
			marked = true;
		}
	};
	host.state.items.push({
		id: 'appended',
		text: 'new',
		hidden: false,
	});
	await settle();
	assert.equal(tally.count, 0);
	assert.equal(marked, true);
	assert.equal(controller.heightIndex.count, 7);
	assert.equal(spot.keyMap.has('appended'), true);
});
test('an unfiltered prepend moves the index without reset and marks the added row', async () => {
	const host = new IndexHost();
	await mountHost(host, rowsOf(6));
	await settle();
	const controller = stubList(host, 400);
	const spot = host.list('items').spot;
	spot.refresh(null, true);
	await settle();
	const tally = watchReset(controller);
	let marked = false;
	const markEntered = controller.markEnteredKeys;
	controller.markEnteredKeys = function watchEntered(viewItems, keyFn, band, previousKeys) {
		markEntered.call(controller, viewItems, keyFn, band, previousKeys);
		if (controller.enteredKeys.has('older') === true) {
			marked = true;
		}
	};
	host.state.items.unshift({
		id: 'older',
		text: 'old',
		hidden: false,
	});
	await settle();
	assert.equal(tally.count, 0);
	assert.equal(marked, true);
	assert.equal(controller.heightIndex.count, 7);
	assert.equal(controller.heightIndex.indexOfKey('older'), 0);
	assert.equal(controller.heightIndex.indexOfKey(0), 1);
	assert.equal(spot.keyMap.has('older'), true);
});
test('a filtered prepend still rebuilds the index', async () => {
	const host = new FlagHost();
	await mountHost(host, rowsOf(4));
	await settle();
	const controller = stubList(host, 400);
	const spot = host.list('items').spot;
	spot.refresh(null, true);
	await settle();
	const tally = watchReset(controller);
	host.state.items.unshift({
		id: 'older',
		text: 'old',
		hidden: false,
	});
	await settle();
	assert.equal(tally.count > 0, true);
	assert.equal(controller.heightIndex.indexOfKey('older'), 0);
	assert.equal(spot.keyMap.has('older'), true);
});
test('a filtered push extends the index without reset', async () => {
	const host = new FlagHost();
	await mountHost(host, rowsOf(4));
	await settle();
	const controller = stubList(host, 400);
	const spot = host.list('items').spot;
	spot.refresh(null, true);
	await settle();
	const tally = watchReset(controller);
	host.state.items.push({
		id: 'shown',
		text: 'kept',
		hidden: false,
	});
	await settle();
	assert.equal(tally.count, 0);
	assert.equal(controller.heightIndex.count, 5);
	assert.equal(spot.keyMap.has('shown'), true);
});
function olderRows(count) {
	const items = new Array(count);
	for (let slot = 0; slot < count; slot += 1) {
		items[slot] = {
			id: `older-${slot}`,
			text: '',
			hidden: false,
		};
	}
	return items;
}
function slotKey(item, slot) {
	return slot;
}
function readyHint() {
	return 30;
}
test('a prepend leaves the same index and window as a rebuild of that view', () => {
	const items = rowsOf(1000);
	const next = olderRows(50).concat(items);
	const fast = controllerFor(8, 24, 1);
	const rebuilt = controllerFor(8, 24, 1);
	const itemCount = items.length;
	for (let slot = 0; slot < itemCount; slot += 1) {
		const measured = {
			height: rowHeight(slot),
			atWidth: 100,
		};
		fast.sizeByKey.set(slot, measured);
		rebuilt.sizeByKey.set(slot, measured);
	}
	fast.scrollTopStub = 4000;
	rebuilt.scrollTopStub = 4000;
	fast.recompute(items, keyOf);
	const tally = watchReset(fast);
	const band = fast.recompute(next, keyOf);
	const expected = rebuilt.recompute(next, keyOf);
	assert.equal(tally.count, 0);
	assert.equal(fast.heightIndex.shift, 50);
	assert.equal(band.start, expected.start);
	assert.equal(band.end, expected.end);
	assert.equal(fast.padTop, rebuilt.padTop);
	assert.equal(fast.padBottom, rebuilt.padBottom);
	const fastIndex = fast.heightIndex;
	const fullIndex = rebuilt.heightIndex;
	fastIndex.flush();
	fullIndex.flush();
	const nextCount = next.length;
	let mismatch = 0;
	for (let slot = 0; slot < nextCount; slot += 1) {
		const itemKey = next[slot].id;
		const keyMoved = fastIndex.keyAt(slot) !== itemKey || fastIndex.indexOfKey(itemKey) !== slot;
		const pitchMoved = fastIndex.heights[slot] !== fullIndex.heights[slot] || fastIndex.offsetOf(slot) !== fullIndex.offsetOf(slot);
		if (keyMoved || pitchMoved) {
			mismatch += 1;
		}
	}
	assert.equal(mismatch, 0);
	assert.equal(fastIndex.total(), fullIndex.total());
});
test('a prepend under a key built from the slot rebuilds the index', () => {
	const virtual = controllerFor(0, 24, 1);
	const items = rowsOf(20);
	virtual.recompute(items, slotKey);
	const tally = watchReset(virtual);
	virtual.recompute(olderRows(2).concat(items), slotKey);
	assert.equal(tally.count > 0, true);
	assert.equal(virtual.heightIndex.shift, 0);
	assert.equal(virtual.heightIndex.indexOfKey(21), 21);
});
test('a prepend lists its rows that wait for a hint before the waiting slots, moved down', () => {
	const virtual = controllerFor(0, 24, 1);
	virtual.config.estimate = readyHint;
	const items = rowsOf(20);
	virtual.recompute(items, keyOf);
	virtual.estimateSlots = [
		3, 7, 15,
	];
	const prior = virtual.prependIndex(olderRows(4).concat(items), keyOf, 0);
	assert.equal(prior === null, false);
	assert.deepEqual(virtual.estimateSlots, [
		0, 1, 2, 3, 7, 11, 19,
	]);
	assert.equal(prior.has(0), true);
	assert.equal(prior.has('older-0'), false);
});
