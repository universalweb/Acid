/*
 * virtual.estimate for list and grid. No estimate matches the seed. A hint
 * is asked within a frame budget and cached per width.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register();
const { masonryTracks } = await import('../../layout/masonry.js');
const { ListHandle } = await import('../../state/listHandle.js');
const { ListVirtualController } = await import('../listVirtual.js');
const { normalizeVirtual } = await import('../listOptions.js');
function rowsOf(count) {
	const items = new Array(count);
	for (let slot = 0; slot < count; slot += 1) {
		items[slot] = {
			id: slot,
		};
	}
	return items;
}
function keyOf(item) {
	return item.id;
}
function rootBox(scrollTop, viewHeight) {
	return {
		scrollTop,
		scrollHeight: 10000000,
		clientHeight: viewHeight,
		clientTop: 0,
		clientWidth: 320,
		isConnected: true,
		style: {},
		getBoundingClientRect() {
			return {
				top: 0,
			};
		},
	};
}
function controllerFor(config, viewHeight) {
	const root = rootBox(0, viewHeight);
	const virtual = new ListVirtualController({
		element: null,
	}, config);
	virtual.scrollRoot = root;
	virtual.containerWidth = 320;
	virtual.readContainerWidth = function readWidth() {
		return virtual.containerWidth;
	};
	virtual.readViewportHeight = function readViewport() {
		return viewHeight;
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
function referencePad(count, height, scrollTop) {
	let start = 0;
	let padTop = 0;
	while (start < count && padTop + height <= scrollTop) {
		padTop += height;
		start += 1;
	}
	return {
		start,
		padTop,
		offset: padTop - scrollTop,
	};
}
test('normalizeVirtual keeps a list or grid estimate and rejects a non-function', () => {
	function hint() {
		return 40;
	}
	const list = normalizeVirtual({
		estimatedHeight: 24,
		estimate: hint,
	});
	assert.equal(list.estimate, hint);
	const grid = normalizeVirtual({
		estimatedHeight: 24,
		layout: 'grid',
		estimate: hint,
	});
	assert.equal(grid.estimate, hint);
	const absent = normalizeVirtual({
		estimatedHeight: 24,
	});
	assert.equal(absent.estimate, null);
	assert.throws(() => {
		normalizeVirtual({
			estimatedHeight: 24,
			estimate: 12,
		});
	}, TypeError);
});
test('no estimate matches the seed pads', () => {
	const count = 40;
	const seed = 24;
	const virtual = controllerFor({
		estimatedHeight: seed,
		overscan: 0,
	}, 96);
	virtual.scrollRoot.scrollTop = 200;
	const band = virtual.recompute(rowsOf(count), keyOf);
	const expected = referencePad(count, seed, 200);
	assert.equal(band.start, expected.start);
	assert.equal(virtual.padTop, expected.padTop);
	assert.equal(virtual.estimateSlots.length, 0);
	assert.equal(virtual.estimateFillMs, 0);
});
test('an unmeasured row takes its hint after the fill, and a bad hint is not asked again', () => {
	let calls = 0;
	let mode = 'hint';
	function hint() {
		calls += 1;
		if (mode === 'bad') {
			return 0;
		}
		return 50;
	}
	const virtual = controllerFor({
		estimatedHeight: 24,
		overscan: 0,
		estimate: hint,
	}, 200);
	const items = rowsOf(3);
	virtual.recompute(items, keyOf);
	assert.equal(calls, 3);
	assert.equal(virtual.heightIndex.heights[0], 50);
	assert.equal(virtual.heightIndex.heights[2], 50);
	assert.equal(virtual.estimateSlots.length, 0);
	calls = 0;
	virtual.recompute(items, keyOf);
	assert.equal(calls, 0);
	mode = 'bad';
	virtual.estimateByKey.clear();
	virtual.recompute(items, keyOf);
	assert.equal(calls, 0);
	virtual.refreshEstimates();
	virtual.recompute(items, keyOf);
	assert.equal(calls, 3);
	assert.equal(virtual.heightIndex.heights[1], 24);
	calls = 0;
	virtual.recompute(items, keyOf);
	assert.equal(calls, 0);
});
test('a 100k fill stays inside the frame budget and drains', () => {
	const count = 100000;
	let calls = 0;
	let frameCalls = 0;
	let worst = 0;
	function hint() {
		calls += 1;
		frameCalls += 1;
		return 40;
	}
	const virtual = controllerFor({
		estimatedHeight: 24,
		overscan: 0,
		estimate: hint,
	}, 80);
	const original = performance.now;
	const originalDescriptor = Object.getOwnPropertyDescriptor(performance, 'now');
	let clock = 0;
	function steppedNow() {
		clock += 0.01;
		return clock;
	}
	Object.defineProperty(performance, 'now', {
		configurable: true,
		writable: true,
		value: steppedNow,
	});
	const items = rowsOf(count);
	let frameCount = 0;
	try {
		while (frameCount < 2000) {
			frameCalls = 0;
			virtual.recompute(items, keyOf);
			if (frameCalls > worst) {
				worst = frameCalls;
			}
			frameCount += 1;
			if (virtual.estimateSlots.length === 0) {
				break;
			}
		}
	} finally {
		if (originalDescriptor) {
			Object.defineProperty(performance, 'now', originalDescriptor);
		} else {
			performance.now = original;
		}
	}
	assert.equal(frameCount > 1, true);
	assert.equal(worst <= 210, true);
	assert.equal(worst > 0, true);
	assert.equal(calls, count);
	assert.equal(virtual.estimateSlots.length, 0);
	assert.equal(virtual.heightIndex.heights[count - 1], 40);
});
test('a partial fill takes one run around the window and keeps the rest in order', () => {
	const count = 1000;
	const seed = 24;
	function hint() {
		return 40;
	}
	const virtual = controllerFor({
		estimatedHeight: seed,
		overscan: 0,
		estimate: hint,
	}, 80);
	virtual.scrollRoot.scrollTop = seed * 500;
	const original = performance.now;
	const originalDescriptor = Object.getOwnPropertyDescriptor(performance, 'now');
	let clock = 0;
	function steppedNow() {
		clock += 0.01;
		return clock;
	}
	Object.defineProperty(performance, 'now', {
		configurable: true,
		writable: true,
		value: steppedNow,
	});
	try {
		virtual.recompute(rowsOf(count), keyOf);
	} finally {
		if (originalDescriptor) {
			Object.defineProperty(performance, 'now', originalDescriptor);
		} else {
			performance.now = original;
		}
	}
	const slots = virtual.estimateSlots;
	const heights = virtual.heightIndex.heights;
	const queued = new Set(slots);
	let ascending = true;
	let gaps = 0;
	for (let index = 1; index < slots.length; index += 1) {
		ascending &&= slots[index] > slots[index - 1];
		if (slots[index] - slots[index - 1] > 1) {
			gaps += 1;
		}
	}
	let matches = true;
	let firstTaken = -1;
	let lastTaken = -1;
	for (let slot = 0; slot < count; slot += 1) {
		const taken = queued.has(slot) !== true;
		matches &&= heights[slot] === (taken ? 40 : seed);
		if (taken) {
			lastTaken = slot;
			if (firstTaken < 0) {
				firstTaken = slot;
			}
		}
	}
	assert.equal(slots.length > 0 && slots.length < count, true, 'the budget left some slots queued');
	assert.equal(ascending, true, 'the queue stays ascending');
	assert.equal(gaps, 1, 'the taken slots are one run inside the queue');
	assert.equal(matches, true, 'taken rows hold the hint and queued rows the seed');
	assert.equal(lastTaken - firstTaken + 1, count - slots.length);
	assert.equal(firstTaken < 500 && lastTaken > 500, true, 'the run holds the window');
});
test('a refined slot above the window keeps the first row offset', () => {
	const seed = 24;
	const hinted = 80;
	const scrollTop = 200;
	const viewHeight = 48;
	function hint() {
		return hinted;
	}
	const virtual = controllerFor({
		estimatedHeight: seed,
		overscan: 0,
		estimate: hint,
	}, viewHeight);
	virtual.scrollRoot.scrollTop = scrollTop;
	const before = referencePad(30, seed, scrollTop);
	virtual.recompute(rowsOf(30), keyOf);
	const after = virtual.padTop - virtual.scrollRoot.scrollTop;
	assert.equal(Math.abs(after - before.offset) <= 1, true);
	assert.equal(virtual.windowStart, before.start);
});
test('a width change and refreshEstimates ask again', () => {
	let generation = 1;
	let calls = 0;
	function hint() {
		calls += 1;
		return generation === 1 ? 40 : 70;
	}
	const virtual = controllerFor({
		estimatedHeight: 24,
		overscan: 0,
		estimate: hint,
	}, 200);
	const items = rowsOf(4);
	virtual.recompute(items, keyOf);
	assert.equal(virtual.heightIndex.heights[0], 40);
	const asked = calls;
	generation = 2;
	virtual.readContainerWidth = function readNextWidth() {
		return 480;
	};
	assert.equal(virtual.checkContainerWidth(), true);
	virtual.recompute(items, keyOf);
	assert.equal(calls > asked, true);
	assert.equal(virtual.heightIndex.heights[0], 70);
	const afterWidth = calls;
	generation = 1;
	const handle = new ListHandle({}, 'items');
	handle.attachSpot({
		virtualController: virtual,
	});
	handle.refreshEstimates();
	virtual.recompute(items, keyOf);
	assert.equal(calls > afterWidth, true);
	assert.equal(virtual.heightIndex.heights[2], 40);
});
test('a font loadingdone asks again', () => {
	if (typeof document.fonts?.addEventListener !== 'function') {
		document.fonts = new EventTarget();
	}
	let generation = 1;
	let calls = 0;
	function hint() {
		calls += 1;
		return generation === 1 ? 36 : 64;
	}
	const host = document.createElement('div');
	document.body.append(host);
	const virtual = new ListVirtualController({
		element: host,
	}, {
		estimatedHeight: 24,
		overscan: 0,
		estimate: hint,
	});
	virtual.containerWidth = 320;
	virtual.readContainerWidth = function readWidth() {
		return virtual.containerWidth;
	};
	virtual.readViewportHeight = function readViewport() {
		return 200;
	};
	virtual.readRowGap = function readGap() {
		return 0;
	};
	virtual.windowOffset = function readOffset() {
		return 0;
	};
	virtual.healScrollRoot = function keepRoot() {};
	virtual.scheduleRecompute = function skipSchedule() {};
	virtual.attach();
	const items = rowsOf(2);
	virtual.recompute(items, keyOf);
	assert.equal(virtual.heightIndex.heights[0], 36);
	const asked = calls;
	generation = 2;
	document.fonts.dispatchEvent(new Event('loadingdone'));
	virtual.recompute(items, keyOf);
	assert.equal(calls > asked, true);
	assert.equal(virtual.heightIndex.heights[1], 64);
	virtual.detach();
	host.remove();
});
test('a grid estimate is asked at the cell width', () => {
	let seen = 0;
	function hint(item, width) {
		seen = width;
		return 55;
	}
	const virtual = controllerFor({
		estimatedHeight: 24,
		overscan: 0,
		layout: 'grid',
		columnWidth: 100,
		gap: 0,
		estimate: hint,
	}, 200);
	virtual.recompute(rowsOf(2), keyOf);
	const cell = masonryTracks(320, 100, 0).width;
	assert.equal(Math.abs(seen - cell) < 0.001, true);
	assert.equal(seen === 320, false);
	assert.equal(virtual.gridIndex.heights[0], 55);
});
