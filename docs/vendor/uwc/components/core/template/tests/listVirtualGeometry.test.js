/*
 * The list window's geometry: where the list host sits in its scroll root.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register();
const { ListVirtualController } = await import('../listVirtual.js');
const { SYNTHETIC_MOTION_ID } = await import('../../dom/syntheticScroll.js');
function rectAt(edge) {
	return {
		top: edge,
		bottom: edge + 10,
		left: 0,
		right: 100,
		width: 100,
		height: 10,
		x: 0,
		y: edge,
	};
}
function pinTop(element, edge) {
	element.getBoundingClientRect = function boundingRect() {
		return rectAt(edge);
	};
}
function keyOf(item) {
	return item.id;
}
function rows(count) {
	const items = new Array(count);
	for (let index = 0; index < count; index += 1) {
		items[index] = {
			id: `row-${index}`,
		};
	}
	return items;
}
function controllerFor(host, root, scrollOffset) {
	const virtual = new ListVirtualController({
		element: host,
	}, {
		overscan: 0,
		estimatedHeight: 20,
		layout: 'list',
	});
	virtual.scrollRoot = root;
	virtual.containerWidth = 100;
	virtual.healScrollRoot = function keepRoot() {};
	virtual.readScrollTop = function readScroll() {
		return scrollOffset;
	};
	virtual.readViewportHeight = function readViewport() {
		return 100;
	};
	virtual.readRowGap = function rowGap() {
		return 0;
	};
	virtual.readContainerWidth = function width() {
		return 100;
	};
	return virtual;
}
function pageRoot() {
	return document.scrollingElement ?? document.documentElement;
}
test('a page root counts the page scroll once', () => {
	const page = pageRoot();
	const pageRect = page.getBoundingClientRect;
	const host = document.createElement('div');
	document.body.append(host);
	// Scrolled 300px: the page box sits at -300 and the list, 500 down the page, at 200.
	pinTop(page, -300);
	pinTop(host, 200);
	const virtual = controllerFor(host, page, 300);
	assert.equal(virtual.readListOffset(), 500, 'the list is 500px down the page');
	page.getBoundingClientRect = pageRect;
	host.remove();
});
test('a page-scrolled list leaves its first band', () => {
	const page = pageRoot();
	const pageRect = page.getBoundingClientRect;
	const host = document.createElement('div');
	document.body.append(host);
	// The list starts 500 down the page; the page is scrolled to 900, so 400px of rows are above the view.
	pinTop(page, -900);
	pinTop(host, -400);
	const virtual = controllerFor(host, page, 900);
	virtual.recompute(rows(100), keyOf);
	assert.equal(virtual.windowStart, 20, '400px of 20px rows are above the view');
	assert.equal(virtual.padTop, 400);
	page.getBoundingClientRect = pageRect;
	host.remove();
});
function playing(endTime, playState = 'running') {
	return {
		playState,
		effect: {
			getComputedTiming() {
				return {
					endTime,
				};
			},
		},
	};
}
function animate(element, animations) {
	element.getAnimations = function listAnimations() {
		return animations;
	};
}
function followingController(host) {
	const virtual = controllerFor(host, document.createElement('div'), 0);
	virtual.offsetNow = 0;
	virtual.frames = 0;
	virtual.readListOffset = function readOffset() {
		return this.offsetNow;
	};
	virtual.scheduleRecompute = function countFrame() {
		this.frames += 1;
	};
	return virtual;
}
test('an ancestor in motion keeps the window following until the list rests', () => {
	const panel = document.createElement('div');
	const host = document.createElement('div');
	panel.append(host);
	document.body.append(panel);
	const virtual = followingController(host);
	animate(panel, [playing(700)]);
	// The swing starts with the list 302px above the view.
	virtual.offsetNow = -302;
	virtual.recompute(rows(40), keyOf);
	assert.equal(virtual.windowStart, 15, 'cut where the motion has the list');
	assert.equal(virtual.frames, 1, 'the next frame cuts again');
	virtual.offsetNow = -120;
	virtual.recompute(rows(40), keyOf);
	assert.equal(virtual.frames, 2, 'still turning, still following');
	// Settled 314 down the root, with nothing left playing.
	animate(panel, []);
	virtual.offsetNow = 314;
	virtual.recompute(rows(40), keyOf);
	assert.equal(virtual.windowStart, 0, 'the first cut at rest starts at row 0');
	assert.equal(virtual.padTop, 0);
	assert.equal(virtual.followingMotion, false);
	assert.equal(virtual.frames, 2, 'no frame once nothing moves');
	panel.remove();
});
test('a steady offset never walks the ancestors', () => {
	const panel = document.createElement('div');
	const host = document.createElement('div');
	panel.append(host);
	document.body.append(panel);
	const virtual = followingController(host);
	virtual.offsetNow = 314;
	virtual.recompute(rows(40), keyOf);
	let walks = 0;
	panel.getAnimations = function countWalk() {
		walks += 1;
		return [playing(700)];
	};
	virtual.recompute(rows(40), keyOf);
	virtual.recompute(rows(40), keyOf);
	assert.equal(walks, 0, 'a scroll or data frame reads the same offset and walks nothing');
	assert.equal(virtual.frames, 0);
	panel.remove();
});
test('an infinite or paused ancestor animation does not hold the window', () => {
	const panel = document.createElement('div');
	const host = document.createElement('div');
	panel.append(host);
	document.body.append(panel);
	const virtual = followingController(host);
	animate(panel, [
		playing(Number.POSITIVE_INFINITY),
		playing(500, 'paused'),
		playing(500, 'finished'),
	]);
	virtual.offsetNow = -302;
	virtual.recompute(rows(40), keyOf);
	assert.equal(virtual.followingMotion, false);
	assert.equal(virtual.frames, 0, 'a pulse or a busy tail never pins the list to every frame');
	panel.remove();
});
test('the scroll engine\'s translate animation is not motion that moves the list', () => {
	const panel = document.createElement('div');
	const host = document.createElement('div');
	panel.append(host);
	document.body.append(panel);
	const virtual = followingController(host);
	const tagged = playing(700);
	tagged.id = SYNTHETIC_MOTION_ID;
	animate(panel, [tagged]);
	virtual.offsetNow = -302;
	virtual.recompute(rows(40), keyOf);
	assert.equal(virtual.followingMotion, false, 'the engine\'s own scroll is not the list moving');
	assert.equal(virtual.frames, 0, 'a tagged animation does not keep the window following');
	virtual.offsetNow = -280;
	animate(panel, [
		tagged,
		playing(500),
	]);
	virtual.recompute(rows(40), keyOf);
	assert.equal(virtual.followingMotion, true, 'any other finite animation still moves the list');
	assert.equal(virtual.frames, 1);
	panel.remove();
});
test('the motion walk climbs through the slot a page is slotted into', () => {
	const sheet = document.createElement('div');
	const shadow = sheet.attachShadow({
		mode: 'open',
	});
	const panel = document.createElement('div');
	const slot = document.createElement('slot');
	panel.append(slot);
	shadow.append(panel);
	const page = document.createElement('div');
	const host = document.createElement('div');
	page.append(host);
	sheet.append(page);
	document.body.append(sheet);
	// happy-dom does not assign slots, so the browser's flat parent is pinned.
	Object.defineProperty(page, 'assignedSlot', {
		value: slot,
	});
	const virtual = followingController(host);
	animate(panel, [playing(700)]);
	virtual.offsetNow = -302;
	virtual.recompute(rows(40), keyOf);
	assert.equal(virtual.followingMotion, true, 'the sheet panel that turns is above the slot');
	assert.equal(virtual.frames, 1);
	sheet.remove();
});
test('rows measured while an ancestor moves do not steer the scroller', () => {
	const root = {
		clientTop: 0,
		scrollTop: 0,
		getBoundingClientRect() {
			return rectAt(0);
		},
	};
	const row = document.createElement('div');
	const virtual = controllerFor(document.createElement('div'), root, 0);
	virtual.readRowTop = function rowAbove() {
		return -500;
	};
	virtual.followingMotion = true;
	virtual.holdRowsAbove([
		{
			element: row,
			delta: 38,
		},
	]);
	assert.equal(root.scrollTop, 0, 'no phantom scroll mid-motion');
	virtual.followingMotion = false;
	virtual.holdRowsAbove([
		{
			element: row,
			delta: 38,
		},
	]);
	assert.equal(root.scrollTop, 38, 'at rest a taller row above the view holds the rows in view');
});
test('an element root measures from its own box plus its scroll', () => {
	const root = document.createElement('div');
	const host = document.createElement('div');
	root.append(host);
	document.body.append(root);
	// The root sits at 40; scrolled 60, the list shows at 140, so it is 160 into the content.
	pinTop(root, 40);
	pinTop(host, 140);
	const virtual = controllerFor(host, root, 60);
	assert.equal(virtual.readListOffset(), 160);
	root.remove();
});
/**
 * A connected row with inline styles and a stubbed offsetHeight, the whole
 * pixel a browser snaps the layout height to.
 * @param {Object<string, string>} styles - Inline style properties.
 * @param {number} snapped - The offsetHeight the row reports.
 * @returns {HTMLElement} The row, appended to the body.
 */
function laidOutRow(styles, snapped) {
	const row = document.createElement('div');
	const names = Object.keys(styles);
	const nameCount = names.length;
	for (let index = 0; index < nameCount; index += 1) {
		row.style[names[index]] = styles[names[index]];
	}
	Object.defineProperty(row, 'offsetHeight', {
		configurable: true,
		value: snapped,
	});
	document.body.append(row);
	return row;
}
test('a row reads its layout height, not the whole pixel offsetHeight snaps it to', () => {
	const virtual = controllerFor(document.createElement('div'), document.createElement('div'), 0);
	const bordered = laidOutRow({
		boxSizing: 'border-box',
		height: '100.5px',
	}, 101);
	assert.equal(virtual.readRowHeight(bordered), 100.5);
	const padded = laidOutRow({
		boxSizing: 'content-box',
		height: '86.25px',
		paddingTop: '6px',
		paddingBottom: '6px',
		borderTopWidth: '1px',
		borderBottomWidth: '1px',
		borderStyle: 'solid',
	}, 100);
	assert.equal(virtual.readRowHeight(padded), 100.25);
	document.body.replaceChildren();
});
test('a computed height a pixel or more from offsetHeight, or none at all, reads offsetHeight', () => {
	const virtual = controllerFor(document.createElement('div'), document.createElement('div'), 0);
	const stale = laidOutRow({
		boxSizing: 'border-box',
		height: '120px',
	}, 101);
	assert.equal(virtual.readRowHeight(stale), 101);
	const unstyled = laidOutRow({}, 101);
	assert.equal(virtual.readRowHeight(unstyled), 101);
	const hidden = laidOutRow({
		boxSizing: 'border-box',
		height: '0.4px',
	}, 0);
	assert.equal(virtual.readRowHeight(hidden), 0);
	assert.equal(virtual.readRowHeight(document.createElement('div')), 0);
	document.body.replaceChildren();
});
