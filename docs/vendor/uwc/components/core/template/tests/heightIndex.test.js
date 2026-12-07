/*
 * HeightIndex against an independent copy of the linear pitch walk.
 * start, end, and padTop must match that walk. padBottom must match it
 * exactly for dyadic pitches. A 12.8 gap is a subtraction of two prefix
 * entries, so a long tail is only required to stay within 1e-4.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { cutWindow, HeightIndex } from '../heightIndex.js';
const ROW_COUNT = 100000;
const SAMPLE_POSITIONS = [
	0, 1, 2, 3, 10, 100, 1000, 50000, 99999, 100000,
];
const VIEWPORTS = [
	[
		600, 48, 0,
	],
	[
		600, 48, 192,
	],
	[
		20, 80, 80,
	],
	[
		0, 48, 0,
	],
];
/**
 * The linear pitch walk. Same comparisons and the same left-to-right sums
 * as the list window cut, with pitches already including the gap.
 * @param {Array<number>} pitches - One pitch per row.
 * @param {number} local - Viewport top in list coordinates.
 * @param {number} viewportHeight - Visible span in pixels.
 * @param {number} estimatedHeight - Floor under the viewport when it is shorter.
 * @param {number} overscanPx - Extra pixels above and below the view.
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
/**
 * The forward start walk alone, so a binary search can be checked at a
 * prefix boundary without the past-the-end back-off.
 * @param {Array<number>} pitches - One pitch per row.
 * @param {number} target - Distance from the top of the list.
 * @returns {number} The first row whose end is past the target, or the count.
 */
function referenceStart(pitches, target) {
	const count = pitches.length;
	let start = 0;
	let padTop = 0;
	while (start < count && padTop + pitches[start] <= target) {
		padTop += pitches[start];
		start += 1;
	}
	return start;
}
class UnitRandom {
	constructor(seed) {
		this.state = seed >>> 0;
	}
	next() {
		this.state = (Math.imul(this.state, 1664525) + 1013904223) >>> 0;
		return this.state / 4294967296;
	}
}
function integerHeight(random) {
	return 1 + Math.floor(random.next() * 400);
}
function halfHeight(random) {
	return (1 + Math.floor(random.next() * 800)) / 2;
}
function makeHeights(mode, seed) {
	const random = new UnitRandom(seed);
	const heights = new Array(ROW_COUNT);
	for (let position = 0; position < ROW_COUNT; position += 1) {
		heights[position] = mode === 'half' ? halfHeight(random) : integerHeight(random);
	}
	return heights;
}
function pitchesFor(heights, gap) {
	const count = heights.length;
	const pitches = new Array(count);
	for (let position = 0; position < count; position += 1) {
		pitches[position] = heights[position] + gap;
	}
	return pitches;
}
function forwardPrefix(pitches) {
	const count = pitches.length;
	const prefix = new Float64Array(count + 1);
	for (let position = 0; position < count; position += 1) {
		prefix[position + 1] = prefix[position] + pitches[position];
	}
	return prefix;
}
function build(heights, gap) {
	const index = new HeightIndex();
	const count = heights.length;
	index.reset(count, gap);
	for (let position = 0; position < count; position += 1) {
		index.place(position, position, heights[position]);
	}
	index.flush();
	return index;
}
function assertPrefix(index, pitches) {
	const count = pitches.length;
	let running = 0;
	assert.equal(index.prefix[0], 0);
	for (let position = 0; position < count; position += 1) {
		running += pitches[position];
		assert.equal(index.prefix[position + 1], running);
	}
	assert.equal(index.total(), running);
	assert.equal(index.dirtyFrom, Infinity);
}
function assertBand(index, pitches, local, viewportHeight, estimatedHeight, overscanPx, exactBottom) {
	const expected = referenceWindow(pitches, local, viewportHeight, estimatedHeight, overscanPx);
	const actual = cutWindow(index, local, viewportHeight, estimatedHeight, overscanPx);
	assert.equal(actual.start, expected.start);
	assert.equal(actual.end, expected.end);
	assert.equal(actual.padTop, expected.padTop);
	if (exactBottom === true) {
		assert.equal(actual.padBottom, expected.padBottom);
		return;
	}
	const bottomGap = Math.abs(actual.padBottom - expected.padBottom);
	assert.equal(bottomGap <= 1e-4, true);
}
function prefixMismatch(left, right, count) {
	let mismatch = 0;
	for (let position = 0; position <= count; position += 1) {
		if (left[position] !== right[position]) {
			mismatch += 1;
		}
	}
	return mismatch;
}
function runFixture(mode, seed, gap) {
	const heights = makeHeights(mode, seed);
	const pitches = pitchesFor(heights, gap);
	const index = build(heights, gap);
	assertPrefix(index, pitches);
	const prefix = forwardPrefix(pitches);
	const exactBottom = gap === 0 || gap === 8;
	const sampleCount = SAMPLE_POSITIONS.length;
	const viewCount = VIEWPORTS.length;
	for (let sample = 0; sample < sampleCount; sample += 1) {
		const position = SAMPLE_POSITIONS[sample];
		const target = prefix[position];
		assert.equal(index.startFor(target), referenceStart(pitches, target));
		for (let view = 0; view < viewCount; view += 1) {
			const viewBox = VIEWPORTS[view];
			const viewportHeight = viewBox[0];
			const estimatedHeight = viewBox[1];
			const overscanPx = viewBox[2];
			assertBand(index, pitches, target, viewportHeight, estimatedHeight, overscanPx, exactBottom);
		}
	}
	assertBand(index, pitches, prefix[ROW_COUNT] + 10000, 50, 20, 0, exactBottom);
	assertBand(index, pitches, 10, 100, 40, 500, exactBottom);
}
test('startFor stops on the first prefix entry past the target', () => {
	const heights = [
		10, 0, 20, 5,
	];
	const pitches = pitchesFor(heights, 0);
	const index = build(heights, 0);
	assert.equal(index.startFor(0), 0);
	assert.equal(index.startFor(10), 2);
	assert.equal(index.startFor(30), 3);
	assert.equal(index.startFor(35), 4);
	assert.equal(index.startFor(-1), 0);
	assert.equal(index.startFor(9), 0);
	assert.equal(index.startFor(11), 2);
	assert.equal(index.startFor(34), 3);
	assert.equal(index.startFor(36), 4);
	const targets = [
		0, 10, 30, 35, -1, 9, 11, 34, 36,
	];
	const targetCount = targets.length;
	for (let slot = 0; slot < targetCount; slot += 1) {
		const target = targets[slot];
		assert.equal(index.startFor(target), referenceStart(pitches, target));
	}
	const locals = [
		0, 10, 30, 35, 100,
	];
	const localCount = locals.length;
	for (let slot = 0; slot < localCount; slot += 1) {
		assertBand(index, pitches, locals[slot], 40, 16, 0, true);
	}
});
test('an empty list cuts an empty window', () => {
	const index = new HeightIndex();
	index.reset(0, 12.8);
	const band = cutWindow(index, 400, 100, 40, 80);
	assert.equal(band.start, 0);
	assert.equal(band.end, 0);
	assert.equal(band.padTop, 0);
	assert.equal(band.padBottom, 0);
	assert.equal(index.total(), 0);
	assert.equal(index.startFor(0), 0);
	assert.equal(index.startFor(50), 0);
	assert.equal(index.indexOfKey('missing'), -1);
	assert.equal(index.keyAt(0) === undefined, true);
	assertBand(index, [], 400, 100, 40, 80, true);
});
test('one row stays mounted from the top and from past the end', () => {
	const heights = [50];
	const gaps = [
		0, 8, 12.8,
	];
	const gapCount = gaps.length;
	const locals = [
		-20, 0, 10, 58, 1000,
	];
	const localCount = locals.length;
	for (let gapSlot = 0; gapSlot < gapCount; gapSlot += 1) {
		const gap = gaps[gapSlot];
		const index = build(heights, gap);
		const pitches = pitchesFor(heights, gap);
		assertPrefix(index, pitches);
		const exactBottom = gap === 0 || gap === 8;
		for (let localSlot = 0; localSlot < localCount; localSlot += 1) {
			assertBand(index, pitches, locals[localSlot], 100, 40, 0, exactBottom);
			assertBand(index, pitches, locals[localSlot], 20, 80, 40, exactBottom);
		}
	}
});
test('a reader past the end is pinned to the tail', () => {
	const equalHeights = [
		20, 20, 20, 20, 20, 20, 20, 20, 20, 20,
	];
	const equalIndex = build(equalHeights, 0);
	const equalBand = cutWindow(equalIndex, 10000, 50, 20, 0);
	assert.equal(equalBand.start, 7);
	assert.equal(equalBand.end, 10);
	assert.equal(equalBand.padTop, 140);
	assert.equal(equalBand.padBottom, 0);
	assertBand(equalIndex, pitchesFor(equalHeights, 0), 10000, 50, 20, 0, true);
	const tallTail = [
		10, 10, 10, 10, 100,
	];
	const tailIndex = build(tallTail, 0);
	const tailBand = cutWindow(tailIndex, 5000, 40, 10, 0);
	assert.equal(tailBand.start, 4);
	assert.equal(tailBand.end, 5);
	assert.equal(tailBand.padTop, 40);
	assert.equal(tailBand.padBottom, 0);
	const shortList = [
		10, 10, 10,
	];
	const shortIndex = build(shortList, 8);
	const shortBand = cutWindow(shortIndex, 5000, 100, 40, 16);
	assert.equal(shortBand.start, 0);
	assert.equal(shortBand.end, 3);
	assert.equal(shortBand.padTop, 0);
	assert.equal(shortBand.padBottom, 0);
	assertBand(shortIndex, pitchesFor(shortList, 8), 5000, 100, 40, 16, true);
});
test('100k integer heights match the reference window', () => {
	const gaps = [
		0, 8, 12.8,
	];
	const gapCount = gaps.length;
	for (let slot = 0; slot < gapCount; slot += 1) {
		runFixture('integer', 1, gaps[slot]);
	}
});
test('100k half-pixel heights match the reference window', () => {
	const gaps = [
		0, 8, 12.8,
	];
	const gapCount = gaps.length;
	for (let slot = 0; slot < gapCount; slot += 1) {
		runFixture('half', 2, gaps[slot]);
	}
});
test('setHeight plus flush matches a fresh build', () => {
	const heights = makeHeights('integer', 7);
	const count = heights.length;
	const edited = heights.slice();
	const edits = [
		0, 10, 50000, 99999,
	];
	const editCount = edits.length;
	const index = build(heights, 12.8);
	for (let slot = 0; slot < editCount; slot += 1) {
		const position = edits[slot];
		edited[position] += 17.5;
		index.setHeight(position, edited[position]);
	}
	assert.equal(index.dirtyFrom, 0);
	index.flush();
	const fresh = build(edited, 12.8);
	assert.equal(prefixMismatch(index.prefix, fresh.prefix, count), 0);
	assertBand(index, pitchesFor(edited, 12.8), 1000, 600, 48, 192, false);
	assert.equal(index.dirtyFrom, Infinity);
	const kept = index.prefix[10];
	index.setHeight(10, edited[10]);
	assert.equal(index.dirtyFrom, Infinity);
	index.flush();
	assert.equal(index.prefix[10], kept);
	const partial = build(heights, 8);
	const offsetAtEdit = partial.prefix[20];
	const offsetPastEdit = partial.prefix[21];
	partial.setHeight(500, heights[500] + 1);
	assert.equal(partial.dirtyFrom, 500);
	partial.setHeight(800, heights[800] + 1);
	assert.equal(partial.dirtyFrom, 500);
	partial.setHeight(20, heights[20] + 3);
	assert.equal(partial.dirtyFrom, 20);
	partial.flush();
	assert.equal(partial.prefix[20], offsetAtEdit);
	assert.equal(partial.prefix[21] === offsetPastEdit, false);
	const rebuilt = heights.slice();
	rebuilt[500] = heights[500] + 1;
	rebuilt[800] = heights[800] + 1;
	rebuilt[20] = heights[20] + 3;
	const rebuiltIndex = build(rebuilt, 8);
	assert.equal(prefixMismatch(partial.prefix, rebuiltIndex.prefix, count), 0);
	assertBand(partial, pitchesFor(rebuilt, 8), 400, 200, 32, 0, true);
});
test('setGap rewrites the prefix from the first row', () => {
	const heights = makeHeights('half', 3);
	const count = heights.length;
	const index = build(heights, 8);
	const before = index.prefix[100];
	index.setGap(8);
	assert.equal(index.dirtyFrom, Infinity);
	assert.equal(index.prefix[100], before);
	index.setGap(12.8);
	assert.equal(index.dirtyFrom, 0);
	index.flush();
	const fresh = build(heights, 12.8);
	assert.equal(prefixMismatch(index.prefix, fresh.prefix, count), 0);
	assert.equal(index.prefix[100] === before, false);
	assert.equal(index.dirtyFrom, Infinity);
	assertBand(index, pitchesFor(heights, 12.8), 2500, 480, 36, 72, false);
});
test('buffers grow geometrically and are kept when they fit', () => {
	const index = new HeightIndex();
	index.reset(1, 0);
	assert.equal(index.heights.length, 16);
	assert.equal(index.prefix.length, 2);
	const firstHeights = index.heights;
	const firstPrefix = index.prefix;
	index.reset(16, 0);
	assert.equal(index.heights === firstHeights, true);
	assert.equal(index.prefix === firstPrefix, false);
	assert.equal(index.prefix.length, 32);
	const secondPrefix = index.prefix;
	index.reset(17, 0);
	assert.equal(index.heights === firstHeights, false);
	assert.equal(index.heights.length, 32);
	assert.equal(index.prefix === secondPrefix, true);
	const heights = [
		2, 4, 6, 8,
	];
	const keptHeights = index.heights;
	const keptPrefix = index.prefix;
	index.reset(heights.length, 0.5);
	assert.equal(index.heights === keptHeights, true);
	assert.equal(index.prefix === keptPrefix, true);
	const count = heights.length;
	for (let position = 0; position < count; position += 1) {
		index.place(position, `row-${position}`, heights[position]);
	}
	index.flush();
	const pitches = pitchesFor(heights, 0.5);
	assertPrefix(index, pitches);
	assertBand(index, pitches, 3, 10, 4, 1, false);
});
test('keys map to positions', () => {
	const index = build([
		5, 5, 5,
	], 0);
	assert.equal(index.indexOfKey(0), 0);
	assert.equal(index.indexOfKey(2), 2);
	assert.equal(index.indexOfKey(3), -1);
	assert.equal(index.keyAt(1), 1);
	assert.equal(index.keyAt(-1) === undefined, true);
	assert.equal(index.keyAt(3) === undefined, true);
	index.place(1, 'moved', 9);
	assert.equal(index.indexOfKey(1), -1);
	assert.equal(index.indexOfKey('moved'), 1);
	assert.equal(index.keyAt(1), 'moved');
	assert.equal(index.heights[1], 9);
	assert.equal(index.pitch(1), 9);
	assert.equal(index.dirtyFrom, Infinity);
	assert.equal(index.offsetOf(2), 10);
	assert.equal(HeightIndex.is(index), true);
	assert.equal(HeightIndex.is(null), false);
	assert.equal(HeightIndex.is(HeightIndex), false);
});
test('a low edit flushes only the window on a cut near the top', () => {
	const count = ROW_COUNT;
	const heights = new Array(count);
	for (let position = 0; position < count; position += 1) {
		heights[position] = 24;
	}
	const gap = 8;
	const index = build(heights, gap);
	const edited = 40;
	index.setHeight(10, edited);
	index.written = 0;
	const band = cutWindow(index, 80, 400, 24, 0);
	assert.equal(index.written < 1000, true);
	assert.equal(index.dirtyFrom < 1000, true);
	const pitches = new Array(count);
	for (let position = 0; position < count; position += 1) {
		pitches[position] = (position === 10 ? edited : 24) + gap;
	}
	let walk = 0;
	for (let position = 0; position < band.start; position += 1) {
		walk += pitches[position];
	}
	assert.equal(band.padTop, walk);
	let tail = 0;
	for (let position = band.end; position < count; position += 1) {
		tail += pitches[position];
	}
	const bottomGap = Math.abs(band.padBottom - tail);
	assert.equal(bottomGap <= 1e-4, true);
	assert.equal(index.prefix[count], count * (24 + gap));
	assert.equal(index.total(), (count * (24 + gap)) + (edited - 24));
});
test('adoptCount keeps the prefix when the buffers grow', () => {
	const index = new HeightIndex();
	const seeded = 32;
	index.reset(seeded, 0);
	for (let position = 0; position < seeded; position += 1) {
		index.place(position, position, 4);
	}
	index.flush();
	assert.equal(index.prefix[seeded], 128);
	index.adoptCount(64);
	assert.equal(index.heights[0], 4);
	assert.equal(index.prefix[seeded], 128);
	assert.equal(index.total(), 128);
	index.dirtyFrom = seeded;
	index.place(seeded, seeded, 4);
	index.written = 0;
	const band = cutWindow(index, 0, 20, 4, 0);
	assert.equal(band.padTop, 0);
	assert.equal(index.written < seeded, true);
	assert.equal(index.heights[0], 4);
	assert.equal(index.prefix[seeded], 128);
});
/**
 * Build an index over keyed rows the way a full rebuild does.
 * @param {Array} keys - One key per row.
 * @param {Array<number>} heights - One height per row.
 * @param {number} gap - Pixels after every row.
 * @returns {HeightIndex} The index, its prefix not yet flushed.
 */
function keyedBuild(keys, heights, gap) {
	const index = new HeightIndex();
	const count = keys.length;
	index.reset(count, gap);
	for (let position = 0; position < count; position += 1) {
		index.place(position, keys[position], heights[position]);
	}
	return index;
}
/**
 * Rows where two indexes disagree on the key, its position, the height or
 * the prefix. Both are flushed first.
 * @param {HeightIndex} actual - The index under test.
 * @param {HeightIndex} expected - A fresh build of the same rows.
 * @returns {number} Rows that differ.
 */
function indexMismatch(actual, expected) {
	actual.flush();
	expected.flush();
	const count = expected.count;
	let mismatch = actual.count === count ? 0 : 1;
	for (let position = 0; position < count; position += 1) {
		const key = expected.keyAt(position);
		const keyMoved = actual.keyAt(position) !== key || actual.indexOfKey(key) !== position;
		const pitchMoved = actual.heights[position] !== expected.heights[position] || actual.prefix[position + 1] !== expected.prefix[position + 1];
		if (keyMoved || pitchMoved) {
			mismatch += 1;
		}
	}
	return mismatch;
}
test('a prepend matches a fresh build of the longer list', () => {
	const random = new UnitRandom(41);
	const oldCount = 1000;
	const firstAdd = 64;
	const secondAdd = 3;
	const oldFrom = firstAdd + secondAdd;
	const rowTotal = oldCount + oldFrom;
	const gap = 8;
	const keys = new Array(rowTotal);
	const heights = new Array(rowTotal);
	for (let position = 0; position < rowTotal; position += 1) {
		keys[position] = `row-${position}`;
		heights[position] = halfHeight(random);
	}
	const index = keyedBuild(keys.slice(oldFrom), heights.slice(oldFrom), gap);
	index.offsetOf(500);
	assert.equal(index.prepend(keys.slice(secondAdd, oldFrom), heights.slice(secondAdd, oldFrom)), true);
	assert.equal(index.shift, firstAdd);
	assert.equal(index.dirtyFrom, 0);
	assert.equal(indexMismatch(index, keyedBuild(keys.slice(secondAdd), heights.slice(secondAdd), gap)), 0);
	assert.equal(index.prepend(keys.slice(0, secondAdd), heights.slice(0, secondAdd)), true);
	assert.equal(index.shift, oldFrom);
	const runningTotal = index.total();
	const expected = keyedBuild(keys, heights, gap);
	assert.equal(indexMismatch(index, expected), 0);
	assert.equal(runningTotal, expected.total());
	index.setHeight(5, 99);
	heights[5] = 99;
	index.adoptCount(rowTotal + 1);
	index.place(rowTotal, 'tail', 10);
	keys.push('tail');
	heights.push(10);
	const extended = keyedBuild(keys, heights, gap);
	assert.equal(indexMismatch(index, extended), 0);
	assert.equal(index.total(), extended.total());
	index.reset(4, gap);
	assert.equal(index.shift, 0);
	assert.equal(index.indexOfKey('row-0'), -1);
});
test('a prepend changes nothing when it holds an added key or is part way through a build', () => {
	const index = keyedBuild([
		'a', 'b', 'c',
	], [
		10, 20, 30,
	], 0);
	index.flush();
	assert.equal(index.prepend(['z', 'b'], [5, 5]), false);
	assert.equal(index.count, 3);
	assert.equal(index.shift, 0);
	assert.equal(index.indexOfKey('z'), -1);
	assert.equal(index.indexOfKey('b'), 1);
	assert.equal(index.total(), 60);
	assert.equal(index.dirtyFrom, Infinity);
	const partial = new HeightIndex();
	partial.reset(3, 0);
	partial.place(0, 'a', 10);
	assert.equal(partial.prepend(['z'], [5]), false);
	assert.equal(partial.count, 3);
	assert.equal(partial.indexOfKey('z'), -1);
});
