/*
 * Past 16,000,000px the written pads stay under the layout clamp.
 * A shorter list never probes.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register();
const { ListVirtualController } = await import('../listVirtual.js');
const { SyntheticScroll } = await import('../../dom/syntheticScroll.js');
const GATE = 16000000;
function controller() {
	return new ListVirtualController({
		element: document.createElement('div'),
	}, {
		estimatedHeight: 24,
		overscan: 0,
	});
}
function placeRows(virtual, count, height) {
	const index = virtual.heightIndex;
	index.reset(count, 0);
	for (let position = 0; position < count; position += 1) {
		index.place(position, position, height);
	}
}
test('pads clamp once the indexed total passes 16000000px and the warning fires once', () => {
	const virtual = controller();
	const element = virtual.spot.element;
	placeRows(virtual, 3, 8000000);
	virtual.windowStart = 1;
	virtual.windowEnd = 2;
	const index = virtual.heightIndex;
	virtual.padTop = index.offsetOf(1);
	virtual.padBottom = index.total() - index.offsetOf(2);
	let probes = 0;
	virtual.readLayoutClamp = function readClamp() {
		probes += 1;
		return 20000000;
	};
	const warnings = [];
	const previous = console.warn;
	console.warn = function captureWarn(head, style, message) {
		warnings.push(`${head} ${style} ${message}`);
	};
	try {
		virtual.applyPadding();
		virtual.applyPadding();
	} finally {
		console.warn = previous;
	}
	assert.equal(probes > 0, true);
	assert.equal(warnings.length, 1);
	assert.equal(warnings[0].includes('24000000'), true);
	assert.equal(warnings[0].includes('20000000'), true);
	assert.equal(warnings[0].includes('CollectionEngine.trim'), true);
	assert.equal(warnings[0].includes('ListHandle.keyAtDistance'), true);
	assert.equal(warnings[0].includes('synthetic'), true);
	assert.equal(element.style.paddingBlockStart, '8000000px');
	assert.equal(element.style.paddingBlockEnd, '4000000px');
});
test('a list at or under 16000000px does not probe', () => {
	const virtual = controller();
	let probes = 0;
	virtual.readLayoutClamp = function readClamp() {
		probes += 1;
		return 1000;
	};
	placeRows(virtual, 1, GATE);
	virtual.windowStart = 0;
	virtual.windowEnd = 1;
	virtual.padTop = 0;
	virtual.padBottom = 0;
	virtual.applyPadding();
	placeRows(virtual, 1, 1000);
	virtual.applyPadding();
	assert.equal(probes, 0);
	assert.equal(virtual.extentWarned, false);
});
function rectAt(block) {
	return {
		top: block,
		left: 0,
		right: 0,
		bottom: 0,
		width: 0,
		height: 0,
		x: 0,
		y: block,
	};
}
function syntheticBox() {
	const root = document.createElement('div');
	const content = document.createElement('div');
	const host = document.createElement('div');
	content.append(host);
	root.append(content);
	document.body.append(root);
	const engine = SyntheticScroll.install(root, content, {
		axis: 'y',
	});
	const virtual = new ListVirtualController({
		element: host,
	}, {
		estimatedHeight: 100,
		overscan: 0,
	});
	virtual.scrollRoot = root;
	return {
		root,
		host,
		content,
		engine,
		virtual,
		close() {
			engine.uninstall();
			root.remove();
		},
	};
}
function paddingPx(value) {
	const parsed = Number.parseFloat(value);
	if (!Number.isFinite(parsed)) {
		return 0;
	}
	return parsed;
}
function paintedRow(box, pos) {
	return box.virtual.appliedPadTop - pos + box.engine.extentBefore;
}
test('a synthetic box holds pads past the layout limit and the host offset stays true', () => {
	const box = syntheticBox();
	const virtual = box.virtual;
	placeRows(virtual, 4000, 10000);
	const index = virtual.heightIndex;
	virtual.windowStart = 3000;
	virtual.windowEnd = 3001;
	virtual.padTop = index.offsetOf(3000);
	virtual.padBottom = index.total() - index.offsetOf(3001);
	let probes = 0;
	virtual.readLayoutClamp = function readClamp() {
		probes += 1;
		return 20000000;
	};
	const warnings = [];
	const previous = console.warn;
	console.warn = function captureWarn(head, style, message) {
		warnings.push(`${head} ${style} ${message}`);
	};
	try {
		virtual.applyPadding();
	} finally {
		console.warn = previous;
	}
	assert.equal(probes, 0);
	assert.equal(warnings.length, 0);
	assert.equal(virtual.appliedPadTop < 4000000, true, `top ${virtual.appliedPadTop}`);
	assert.equal(virtual.appliedPadBottom < 4000000, true, `bottom ${virtual.appliedPadBottom}`);
	assert.equal(virtual.heldTop + virtual.appliedPadTop, virtual.padTop);
	assert.equal(virtual.heldBottom + virtual.appliedPadBottom, virtual.padBottom);
	assert.equal(box.engine.extentBefore, virtual.heldTop);
	assert.equal(box.engine.extentAfter, virtual.heldBottom);
	assert.equal(box.engine.extentOwner, virtual);
	const pos = 30000000;
	const trueOffset = 0;
	virtual.readScrollTop = function readTop() {
		return pos;
	};
	box.host.getBoundingClientRect = function hostRect() {
		return rectAt(trueOffset - (pos - box.engine.extentBefore));
	};
	box.root.getBoundingClientRect = function rootRect() {
		return rectAt(0);
	};
	assert.equal(virtual.readListOffset(), trueOffset);
	box.close();
});
test('crossing a held boundary keeps the row painted and does not toggle on the way back', () => {
	const box = syntheticBox();
	const virtual = box.virtual;
	placeRows(virtual, 2, 20000000);
	virtual.windowStart = 1;
	virtual.windowEnd = 2;
	virtual.padTop = 30000000;
	virtual.padBottom = 1000000;
	virtual.applyPadding();
	assert.equal(virtual.heldTop, 28000000);
	virtual.padTop = 32900000;
	virtual.applyPadding();
	assert.equal(virtual.heldTop, 28000000);
	const posBefore = 32900000;
	const paintedBefore = paintedRow(box, posBefore);
	virtual.padTop = 33000100;
	virtual.applyPadding();
	const posAfter = 33000100;
	assert.equal(virtual.heldTop, 30000000);
	assert.equal(virtual.appliedPadTop >= 2000000 && virtual.appliedPadTop < 4000000, true, `written ${virtual.appliedPadTop}`);
	assert.equal(paintedRow(box, posAfter), paintedBefore);
	const held = virtual.heldTop;
	virtual.padTop = 32999900;
	virtual.applyPadding();
	assert.equal(virtual.heldTop, held);
	virtual.padTop = 33000200;
	virtual.applyPadding();
	assert.equal(virtual.heldTop, held);
	box.close();
});
test('a second list in the same box keeps the clamp', () => {
	const box = syntheticBox();
	const first = box.virtual;
	placeRows(first, 2, 20000000);
	first.windowStart = 1;
	first.windowEnd = 2;
	first.padTop = 30000000;
	first.padBottom = 1000000;
	first.applyPadding();
	const heldTop = box.engine.extentBefore;
	const secondHost = document.createElement('div');
	box.root.append(secondHost);
	const second = new ListVirtualController({
		element: secondHost,
	}, {
		estimatedHeight: 24,
		overscan: 0,
	});
	second.scrollRoot = box.root;
	placeRows(second, 3, 8000000);
	second.windowStart = 1;
	second.windowEnd = 2;
	const index = second.heightIndex;
	second.padTop = index.offsetOf(1);
	second.padBottom = index.total() - index.offsetOf(2);
	let probes = 0;
	second.readLayoutClamp = function readClamp() {
		probes += 1;
		return 20000000;
	};
	const warnings = [];
	const previous = console.warn;
	console.warn = function captureWarn(head, style, message) {
		warnings.push(`${head} ${style} ${message}`);
	};
	try {
		second.applyPadding();
	} finally {
		console.warn = previous;
	}
	assert.equal(probes > 0, true);
	assert.equal(warnings.length, 1);
	assert.equal(secondHost.style.paddingBlockStart, '8000000px');
	assert.equal(secondHost.style.paddingBlockEnd, '4000000px');
	assert.equal(box.engine.extentOwner, first);
	assert.equal(box.engine.extentBefore, heldTop);
	assert.equal(second.heldTop, 0);
	first.clearPadding();
	assert.equal(box.engine.extentBefore, 0);
	assert.equal(box.engine.extentAfter, 0);
	assert.equal(box.engine.extentOwner, null);
	box.close();
});
test('a reader at the end stays there when the written top pad grows', () => {
	const box = syntheticBox();
	const virtual = box.virtual;
	const host = box.host;
	const seen = [];
	const original = box.engine.setExtent;
	box.engine.setExtent = function recordExtent(before, after) {
		seen.push({
			before,
			after,
			padStart: paddingPx(host.style.paddingBlockStart),
			padEnd: paddingPx(host.style.paddingBlockEnd),
			logicalTop: virtual.padTop + virtual.padShift,
			logicalBottom: virtual.padBottom,
		});
		return original.call(box.engine, before, after);
	};
	const windowHeight = 10000;
	Object.defineProperty(box.content, 'offsetHeight', {
		configurable: true,
		get() {
			return paddingPx(host.style.paddingBlockStart) + paddingPx(host.style.paddingBlockEnd) + windowHeight;
		},
	});
	placeRows(virtual, 4000, 10000);
	virtual.windowStart = 2900;
	virtual.windowEnd = 2901;
	virtual.padTop = 30000000;
	virtual.padBottom = 8000000;
	virtual.applyPadding();
	virtual.padTop = 29000000;
	virtual.applyPadding();
	assert.equal(virtual.heldTop, 28000000);
	assert.equal(virtual.appliedPadTop, 1000000);
	box.root.scrollTop = box.root.scrollHeight;
	const limitBefore = box.engine.limit('y');
	assert.equal(box.root.scrollTop, limitBefore);
	virtual.padTop = 28999999;
	virtual.applyPadding();
	assert.equal(virtual.heldTop, 26000000);
	assert.equal(virtual.appliedPadTop, 2999999);
	const limitAfter = box.engine.limit('y');
	assert.equal(limitBefore - limitAfter, 1);
	assert.equal(box.root.scrollTop, limitAfter);
	assert.equal(box.engine.axisY.pos, limitAfter);
	virtual.clearPadding();
	const cleared = box.engine.limit('y');
	assert.equal(box.root.scrollTop, cleared);
	assert.equal(box.engine.axisY.pos, cleared);
	assert.equal(host.style.paddingBlockStart, '');
	assert.equal(host.style.paddingBlockEnd, '');
	const callCount = seen.length;
	assert.equal(callCount > 0, true);
	for (let index = 0; index < callCount; index += 1) {
		const call = seen[index];
		if (call.before === 0 && call.after === 0) {
			assert.equal(call.padStart, 0);
			assert.equal(call.padEnd, 0);
			continue;
		}
		assert.equal(call.padStart + call.before, call.logicalTop);
		assert.equal(call.padEnd + call.after, call.logicalBottom);
	}
	box.close();
});
test('rows that mount after the extent do not clamp a reader at the end', async () => {
	const box = syntheticBox();
	const virtual = box.virtual;
	const host = box.host;
	const rowBox = 1140;
	let withhold = 0;
	Object.defineProperty(box.content, 'offsetHeight', {
		configurable: true,
		get() {
			return paddingPx(host.style.paddingBlockStart) + paddingPx(host.style.paddingBlockEnd) + rowBox - withhold;
		},
	});
	placeRows(virtual, 4000, 10000);
	virtual.windowStart = 1;
	virtual.windowEnd = 2;
	virtual.padTop = 0;
	virtual.padBottom = 30000000;
	virtual.applyPadding();
	box.root.scrollTop = box.root.scrollHeight;
	const parked = box.engine.axisY.pos;
	assert.equal(box.root.scrollTop, parked);
	withhold = 1140;
	virtual.rangeAfterPaint = true;
	virtual.padBottom = 28000000;
	virtual.applyPadding();
	virtual.rangeAfterPaint = false;
	assert.equal(box.engine.axisY.pos, parked);
	withhold = 0;
	await new Promise((resolve) => {
		queueMicrotask(resolve);
	});
	const settled = box.engine.limit('y');
	assert.equal(parked - settled, 2000000);
	assert.equal(box.engine.axisY.pos, settled);
	assert.equal(box.root.scrollTop, settled);
	box.close();
});
