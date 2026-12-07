/*
 * Grid cuts through a row-pitch HeightIndex. Item start, end and padTop
 * match the linear row walk. padBottom stays within 1e-4. A scroll frame
 * calls keyFn only for the mounted cells.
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
const { ListVirtualController } = await import('../listVirtual.js');
const ROW_GAP = 12.8;
const WIDE_COUNT = 100000;
function settle() {
	return new Promise(setImmediate);
}
function keyOf(item) {
	return item.id;
}
function cellHeight(slot) {
	return 20 + (slot % 17);
}
function rowsOf(count) {
	const items = new Array(count);
	for (let slot = 0; slot < count; slot += 1) {
		items[slot] = {
			id: slot,
			hidden: false,
		};
	}
	return items;
}
/**
 * The linear row walk the grid cut used before the row index.
 * @param {Array<number>} heights - Cell heights, without the row gap.
 * @param {number} columns - Cells per row.
 * @param {number} gap - Pixels after every row.
 * @param {number} local - Viewport top in list coordinates.
 * @param {number} viewportHeight - Visible span.
 * @param {number} estimatedHeight - Floor under the viewport.
 * @param {number} overscanPx - Extra pixels above and below.
 * @returns {{start:number, end:number, padTop:number, padBottom:number}} Item range and pads.
 */
function referenceGrid(heights, columns, gap, local, viewportHeight, estimatedHeight, overscanPx) {
	const itemCount = heights.length;
	const rowCount = itemCount === 0 ? 0 : Math.ceil(itemCount / columns);
	const pitches = new Array(rowCount);
	for (let row = 0; row < rowCount; row += 1) {
		let tallest = 0;
		const from = row * columns;
		const to = Math.min(from + columns, itemCount);
		for (let cell = from; cell < to; cell += 1) {
			if (heights[cell] > tallest) {
				tallest = heights[cell];
			}
		}
		pitches[row] = tallest + gap;
	}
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
		start: start * columns,
		end: Math.min(end * columns, itemCount),
		padTop,
		padBottom,
	};
}
function gridController(width) {
	const host = document.createElement('div');
	const virtual = new ListVirtualController({
		element: host,
	}, {
		estimatedHeight: 24,
		overscan: 0,
		layout: 'grid',
		columnWidth: 100,
		gap: 0,
	});
	virtual.scrollTopStub = 0;
	virtual.scrollRoot = host;
	virtual.containerWidth = width;
	virtual.healScrollRoot = function keepRoot() {};
	virtual.readScrollTop = function readScroll() {
		return virtual.scrollTopStub;
	};
	virtual.readViewportHeight = function readViewport() {
		return 240;
	};
	virtual.readRowGap = function readGap() {
		return ROW_GAP;
	};
	virtual.readContainerWidth = function readWidth() {
		return width;
	};
	virtual.windowOffset = function readWindowOffset() {
		return 0;
	};
	virtual.readTracks = function tracks() {
		return {
			columnWidth: 100,
			gap: 0,
		};
	};
	return virtual;
}
class GridFilterRow extends WebComponent {
	static state = {
		id: '',
		hidden: false,
	};
	render() {
		this.html`<span></span>`;
	}
}
customElements.define('list-grid-filter-row', GridFilterRow);
class GridFilterHost extends WebComponent {
	static state = {
		items: [],
	};
	rowKey(item) {
		return item.id;
	}
	render() {
		this.html`<div class="rows">${this.filter('items', GridFilterRow, 'hidden', {
			keyFn: this.rowKey,
			virtual: {
				estimatedHeight: 30,
				overscan: 0,
			},
		})}</div>`;
	}
}
customElements.define('list-grid-filter-host', GridFilterHost);
afterEach(() => {
	document.body.replaceChildren();
});
test('grid pads match the linear row walk within 1e-4', () => {
	const widths = [320, 400];
	const columnsFor = [3, 4];
	const widthCount = widths.length;
	const scrolls = [
		0, 4000, 90000,
	];
	const scrollCount = scrolls.length;
	const count = 10000;
	const heights = new Array(count);
	for (let slot = 0; slot < count; slot += 1) {
		heights[slot] = cellHeight(slot);
	}
	const items = rowsOf(count);
	for (let widthSlot = 0; widthSlot < widthCount; widthSlot += 1) {
		const virtual = gridController(widths[widthSlot]);
		for (let slot = 0; slot < count; slot += 1) {
			virtual.sizeByKey.set(slot, {
				height: heights[slot],
				atWidth: widths[widthSlot],
			});
		}
		const columns = columnsFor[widthSlot];
		for (let sample = 0; sample < scrollCount; sample += 1) {
			virtual.scrollTopStub = scrolls[sample];
			const band = virtual.recompute(items, keyOf);
			assert.equal(virtual.gridStamp.columns, columns);
			const expected = referenceGrid(heights, columns, ROW_GAP, scrolls[sample], 240, 24, 0);
			assert.equal(band.start, expected.start);
			assert.equal(band.end, expected.end);
			assert.equal(virtual.padTop, expected.padTop);
			const bottomGap = Math.abs(virtual.padBottom - expected.padBottom);
			assert.equal(bottomGap <= 1e-4, true);
		}
	}
});
test('a grid scroll recompute calls keyFn a count independent of n', () => {
	function countScroll(count) {
		const virtual = gridController(320);
		const items = rowsOf(count);
		let calls = 0;
		function countingKey(item) {
			calls += 1;
			return item.id;
		}
		virtual.recompute(items, countingKey);
		calls = 0;
		virtual.scrollTopStub = 800;
		virtual.recompute(items, countingKey);
		return calls;
	}
	const narrow = countScroll(10000);
	const wide = countScroll(WIDE_COUNT);
	assert.equal(narrow, 24);
	assert.equal(narrow, wide);
});
test('a cell size write updates its row pitch', () => {
	const virtual = gridController(320);
	const columns = 3;
	const count = 30;
	const items = rowsOf(count);
	virtual.recompute(items, keyOf);
	const row = 2;
	const cell = row * columns;
	const before = virtual.gridIndex.heights[row];
	virtual.sizeByKey.set(cell, {
		height: 180,
		atWidth: 320,
	});
	assert.equal(virtual.gridIndex.heights[row], 180);
	assert.equal(before === 180, false);
	const heights = new Array(count);
	for (let slot = 0; slot < count; slot += 1) {
		heights[slot] = 24;
	}
	heights[cell] = 180;
	virtual.scrollTopStub = 0;
	const band = virtual.recompute(items, keyOf);
	const expected = referenceGrid(heights, columns, ROW_GAP, 0, 240, 24, 0);
	assert.equal(band.start, expected.start);
	assert.equal(band.end, expected.end);
	assert.equal(virtual.padTop, expected.padTop);
	virtual.sizeByKey.delete(cell);
	assert.equal(virtual.gridIndex.heights[row], 24);
});
test('a filtered handle scrollToIndex lands on the view slot', async () => {
	const host = new GridFilterHost();
	const items = rowsOf(5);
	items[2].hidden = true;
	host.state.items = items;
	document.body.append(host);
	await host.pendingConnect;
	await settle();
	const handle = host.list('items');
	const controller = handle.spot.virtualController;
	let landed = null;
	controller.scrollToIndex = function captureScroll(slot, view) {
		landed = {
			slot,
			shown: view.sourceIndices ? view.sourceIndices[slot] : null,
			length: view.length,
		};
	};
	handle.scrollToIndex(2);
	assert.equal(landed.slot, 2);
	assert.equal(landed.shown, 3);
	assert.equal(landed.length, 4);
	handle.scrollToIndex(3);
	assert.equal(landed.slot, 2);
	assert.equal(landed.shown, 3);
	handle.scrollToIndex(0);
	assert.equal(landed.slot, 0);
	assert.equal(landed.shown, 0);
});
