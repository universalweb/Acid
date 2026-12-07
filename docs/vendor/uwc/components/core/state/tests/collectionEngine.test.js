import assert from 'node:assert/strict';
import test from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
/*
 * The engine reads DOM globals (IntersectionObserver, getComputedStyle) at
 * attach time — register happy-dom, then swap in a controllable fake IO
 * BEFORE the dynamic import so every observer the engine creates is ours.
 */
GlobalRegistrator.register();
const observers = [];
class FakeIntersectionObserver {
	constructor(callback, options) {
		this.callback = callback;
		this.options = options ?? {};
		this.observed = [];
		this.unobserveCalls = [];
		this.disconnected = false;
		observers.push(this);
	}
	observe(element) {
		this.observed.push(element);
	}
	unobserve(element) {
		this.unobserveCalls.push(element);
	}
	disconnect() {
		this.disconnected = true;
	}
	fire(element, isIntersecting) {
		this.callback([
			{
				target: element,
				isIntersecting,
			},
		], this);
	}
}
globalThis.IntersectionObserver = FakeIntersectionObserver;
const { CollectionEngine } = await import('../collectionEngine.js');
function makeHost() {
	return {
		state: {},
		events: [],
		emit(eventName, data) {
			this.events.push({
				eventName,
				data,
			});
		},
	};
}
function makeSentinel() {
	const sentinel = document.createElement('div');
	document.body.append(sentinel);
	return sentinel;
}
function eventNames(host) {
	return host.events.map(pluckEventName);
}
function pluckEventName(record) {
	return record.eventName;
}
async function settleFrame() {
	await new Promise((resolve) => {
		requestAnimationFrame(resolve);
	});
	await Promise.resolve();
}
function pageLoader(pages) {
	return async function loader({
		reset, cursor,
	}) {
		const page = reset || cursor == null ? 1 : cursor;
		const items = pages[page - 1] ?? [];
		return {
			items,
			nextCursor: page + 1,
			hasMore: page < pages.length,
			totalCount: pages.flat().length,
		};
	};
}
test('initial attach auto-loads page 1 and writes items + status scope', async () => {
	const host = makeHost();
	const loaderCalls = [];
	const engine = CollectionEngine.create(host, {
		key: 'items',
		mode: 'button',
		async loader(options) {
			loaderCalls.push({
				reset: options.reset,
				cursor: options.cursor,
			});
			return {
				items: [
					{
						id: 'a',
					}, {
						id: 'b',
					},
				],
				nextCursor: 2,
				hasMore: true,
				totalCount: 9,
			};
		},
	});
	assert.deepEqual(host.state.itemsStatus.loading, false, 'status scope seeded at create');
	engine.attach({});
	await settleFrame();
	assert.deepEqual(loaderCalls, [
		{
			reset: true,
			cursor: null,
		},
	]);
	assert.equal(host.state.items.length, 2);
	const status = host.state.itemsStatus;
	assert.equal(status.loading, false);
	assert.equal(status.hasMore, true);
	assert.equal(status.exhausted, false);
	assert.equal(status.started, true);
	assert.equal(status.page, 1);
	assert.equal(status.totalCount, 9, 'totalCount captured in the engine on replace');
	assert.deepEqual(eventNames(host), ['items:loading', 'items:loaded']);
	engine.dispose();
});
test('dedupe: overlapping pages and prepend never double-render', async () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		loader: pageLoader([
			[
				{
					id: 'a',
				}, {
					id: 'b',
				},
			],
			[
				{
					id: 'b',
				}, {
					id: 'c',
				},
			],
		]),
	});
	engine.attach({});
	await settleFrame();
	await engine.loadMore();
	assert.deepEqual(host.state.items.map(pluckId), [
		'a', 'b', 'c',
	]);
	engine.prepend({
		id: 'a',
	});
	assert.equal(host.state.items.length, 3, 'seen prepend dropped');
	engine.prepend({
		id: 'fresh',
	});
	assert.deepEqual(host.state.items.map(pluckId), [
		'fresh', 'a', 'b', 'c',
	]);
	engine.dispose();
});
test('anchor end prepends later pages and watches the start', async () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'both',
		anchor: 'end',
		prefetch: 80,
		loader: pageLoader([
			[
				{
					id: 'c',
				}, {
					id: 'd',
				},
			],
			[
				{
					id: 'a',
				}, {
					id: 'b',
				},
			],
		]),
	});
	const sentinel = makeSentinel();
	engine.attach({
		sentinel,
	});
	await settleFrame();
	assert.equal(observers.at(-1).options.rootMargin, '80px 0px 0px 0px');
	assert.equal(observers.at(-1).options.scrollMargin, '80px 0px 0px 0px', 'a scroller across a shadow hop takes the margin too');
	await engine.loadMore();
	assert.deepEqual(host.state.items.map(pluckId), [
		'a', 'b', 'c', 'd',
	]);
	const loaded = host.events.filter(isLoaded);
	assert.equal(loaded[0].data.edge, 'replace');
	assert.equal(loaded[1].data.edge, 'prepend');
	engine.applyConfig({
		anchor: 'start',
	});
	assert.equal(observers.at(-1).options.rootMargin, '0px 0px 80px 0px');
	assert.equal(observers.at(-1).options.scrollMargin, '0px 0px 80px 0px');
	engine.dispose();
	sentinel.remove();
});
test('anchor end ignores an unarmed sentinel, then each in-reach record loads the next older page', async () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'both',
		anchor: 'end',
		loader: pageLoader([
			[
				{
					id: 'c',
				}, {
					id: 'd',
				},
			],
			[
				{
					id: 'a',
				}, {
					id: 'b',
				},
			],
			[
				{
					id: 'e',
				},
			],
		]),
	});
	const sentinel = makeSentinel();
	engine.attach({
		sentinel,
	});
	await settleFrame();
	const observer = observers.at(-1);
	observer.fire(sentinel, true);
	await settleFrame();
	assert.deepEqual(host.state.items.map(pluckId), ['c', 'd'], 'the newest page stays put while the sentinel is unarmed');
	engine.armPrior();
	observer.fire(sentinel, true);
	await settleFrame();
	assert.deepEqual(host.state.items.map(pluckId), [
		'a', 'b', 'c', 'd',
	], 'the first record after armPrior loads the older page');
	observer.fire(sentinel, true);
	await settleFrame();
	assert.deepEqual(host.state.items.map(pluckId), [
		'e', 'a', 'b', 'c', 'd',
	], 'a sentinel that never left loads the page after');
	engine.dispose();
	sentinel.remove();
});
test('anchor end stops a run of loads at maxAutoFill while the sentinel never leaves', async () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		anchor: 'end',
		maxAutoFill: 1,
		loader: pageLoader([
			[
				{
					id: 'c',
				}, {
					id: 'd',
				},
			],
			[
				{
					id: 'a',
				}, {
					id: 'b',
				},
			],
			[
				{
					id: 'e',
				},
			],
		]),
	});
	const sentinel = makeSentinel();
	engine.attach({
		sentinel,
	});
	await settleFrame();
	const observer = observers.at(-1);
	engine.armPrior();
	observer.fire(sentinel, true);
	await settleFrame();
	assert.deepEqual(host.state.items.map(pluckId), [
		'a', 'b', 'c', 'd',
	], 'the first in-reach record loads one older page');
	assert.equal(eventNames(host).includes('items:fill-capped'), false, 'one load stays inside maxAutoFill');
	observer.fire(sentinel, true);
	await settleFrame();
	assert.deepEqual(host.state.items.map(pluckId), [
		'a', 'b', 'c', 'd',
	], 'a second in-reach record does not load');
	assert.equal(host.state.itemsStatus.page, 2, 'the capped record leaves the page');
	assert.equal(eventNames(host).includes('items:fill-capped'), true, 'the host gets the fill-capped event');
	observer.fire(sentinel, false);
	observer.fire(sentinel, true);
	await settleFrame();
	assert.deepEqual(host.state.items.map(pluckId), [
		'e', 'a', 'b', 'c', 'd',
	], 'a record after the sentinel leaves and returns loads again');
	assert.equal(host.state.itemsStatus.page, 3);
	engine.dispose();
	sentinel.remove();
});
function isLoaded(record) {
	return record.eventName === 'items:loaded';
}
function pluckId(item) {
	return item.id;
}
/*
 * Flipping dedupe off must duplicate. Without this, a green overlapping-page
 * test is not evidence the engine is what prevents double-render.
 */
test('dedupe off: overlapping pages append duplicates', async () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		dedupe: false,
		loader: pageLoader([
			[
				{
					id: 'a',
				}, {
					id: 'b',
				},
			],
			[
				{
					id: 'b',
				}, {
					id: 'c',
				},
			],
		]),
	});
	engine.attach({});
	await settleFrame();
	await engine.loadMore();
	assert.deepEqual(host.state.items.map(pluckId), [
		'a', 'b', 'b', 'c',
	]);
	engine.dispose();
});
test('supersede: a stale slow response never clobbers a newer one', async () => {
	const host = makeHost();
	let resolveSlow = null;
	let callIndex = 0;
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		auto: false,
		loader() {
			callIndex += 1;
			if (callIndex === 1) {
				return new Promise((resolve) => {
					resolveSlow = resolve;
				});
			}
			return Promise.resolve({
				items: [
					{
						id: 'fresh',
					},
				],
				nextCursor: null,
				hasMore: false,
			});
		},
	});
	engine.attach({});
	const slowLoad = engine.start();
	/* Force a competing reset while the first request hangs. */
	engine.writeStatus({
		loading: false,
	});
	await engine.reset();
	resolveSlow({
		items: [
			{
				id: 'stale',
			},
		],
		nextCursor: 9,
		hasMore: true,
	});
	await slowLoad;
	assert.deepEqual(host.state.items.map(pluckId), ['fresh'], 'stale result dropped by loadToken');
	assert.equal(host.state.itemsStatus.hasMore, false);
	engine.dispose();
});
test('abort: a reset mid-flight aborts the previous request signal', async () => {
	const host = makeHost();
	const signals = [];
	let resolveFirst = null;
	let callIndex = 0;
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		auto: false,
		loader({ signal }) {
			signals.push(signal);
			callIndex += 1;
			if (callIndex === 1) {
				return new Promise((resolve) => {
					resolveFirst = resolve;
				});
			}
			return Promise.resolve({
				items: [],
				nextCursor: null,
				hasMore: false,
			});
		},
	});
	engine.attach({});
	engine.start();
	engine.writeStatus({
		loading: false,
	});
	await engine.reset();
	assert.equal(signals[0].aborted, true, 'first request signal aborted by the superseding load');
	assert.equal(signals[1].aborted, false);
	resolveFirst(null);
	engine.dispose();
});
test('paged semantics: gotoPage replaces, goPrev floors, goNext guards on hasMore', async () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'paged',
		loader: pageLoader([
			[
				{
					id: 'p1',
				},
			],
			[
				{
					id: 'p2',
				},
			],
			[
				{
					id: 'p3',
				},
			],
		]),
	});
	engine.attach({});
	await settleFrame();
	await engine.gotoPage(2);
	assert.deepEqual(host.state.items.map(pluckId), ['p2'], 'goto REPLACES the window');
	assert.equal(host.state.itemsStatus.page, 2);
	assert.equal(host.state.itemsStatus.hasPrev, true);
	await engine.goNext();
	assert.equal(host.state.itemsStatus.page, 3);
	assert.equal(host.state.itemsStatus.hasMore, false);
	await engine.goNext();
	assert.equal(host.state.itemsStatus.page, 3, 'goNext no-ops at the last page');
	await engine.goPrev();
	await engine.goPrev();
	assert.equal(host.state.itemsStatus.page, 1);
	await engine.goPrev();
	assert.equal(host.state.itemsStatus.page, 1, 'goPrev no-ops at page 1');
	engine.dispose();
});
test('error path: status.error set, items untouched, items:error emitted', async () => {
	const host = makeHost();
	let fail = false;
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		async loader() {
			if (fail) {
				throw new Error('boom');
			}
			return {
				items: [
					{
						id: 'a',
					},
				],
				nextCursor: 2,
				hasMore: true,
			};
		},
	});
	engine.attach({});
	await settleFrame();
	fail = true;
	await engine.loadMore();
	assert.equal(host.state.itemsStatus.error, 'boom');
	assert.equal(host.state.itemsStatus.loading, false);
	assert.deepEqual(host.state.items.map(pluckId), ['a'], 'items untouched by the failure');
	assert.ok(eventNames(host).includes('items:error'));
	engine.dispose();
});
test('sentinel: enter auto-loads, maxAutoFill caps with fill-capped, leave resets the budget', async () => {
	const host = makeHost();
	const sentinel = makeSentinel();
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		maxAutoFill: 2,
		loader: pageLoader([
			[
				{
					id: '1',
				},
			], [
				{
					id: '2',
				},
			], [
				{
					id: '3',
				},
			], [
				{
					id: '4',
				},
			], [
				{
					id: '5',
				},
			],
		]),
	});
	engine.attach({
		sentinel,
	});
	await settleFrame();
	const observer = observers.at(-1);
	assert.equal(observer.observed[0], sentinel);
	observer.fire(sentinel, true);
	await settleFrame();
	assert.equal(host.state.itemsStatus.page, 2, 'sentinel enter auto-loaded');
	observer.fire(sentinel, true);
	await settleFrame();
	observer.fire(sentinel, true);
	await settleFrame();
	assert.equal(host.state.itemsStatus.page, 3, 'third consecutive auto-load capped');
	assert.ok(eventNames(host).includes('items:fill-capped'));
	observer.fire(sentinel, false);
	observer.fire(sentinel, true);
	await settleFrame();
	assert.equal(host.state.itemsStatus.page, 4, 'leaving the sentinel re-opened the budget');
	engine.dispose();
	sentinel.remove();
});
test('sentinel re-arms (unobserve+observe) after each successful load', async () => {
	const host = makeHost();
	const sentinel = makeSentinel();
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		loader: pageLoader([
			[
				{
					id: '1',
				},
			], [
				{
					id: '2',
				},
			],
		]),
	});
	engine.attach({
		sentinel,
	});
	await settleFrame();
	await settleFrame();
	const observer = observers.at(-1);
	assert.ok(observer.unobserveCalls.includes(sentinel), 'post-load re-arm unobserved the sentinel');
	assert.ok(observer.observed.length >= 2, 'post-load re-arm re-observed the sentinel');
	engine.dispose();
	assert.equal(observer.disconnected, true, 'dispose disconnects the observer');
	sentinel.remove();
});
test('setFilterArg retouches the array reference so a filter spot re-runs', async () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		filter(item, tag) {
			return tag === 'all' || item.tag === tag;
		},
		filterArg: 'all',
		loader: pageLoader([
			[
				{
					id: 'a',
					tag: 'in',
				},
				{
					id: 'b',
					tag: 'out',
				},
			],
		]),
	});
	engine.attach({});
	await settleFrame();
	const before = host.state.items;
	assert.equal(engine.keepItem(before[0]), true);
	engine.setFilterArg('in');
	assert.notEqual(host.state.items, before, 'array reference retouched');
	assert.deepEqual(host.state.items.map(pluckId), ['a', 'b'], 'same items, new reference');
	assert.equal(engine.keepItem(before[0]), true);
	assert.equal(engine.keepItem(before[1]), false, 'predicate now filters by the new arg');
	const retouched = host.state.items;
	engine.setFilterArg('in');
	assert.equal(host.state.items, retouched, 'same-arg setFilterArg is a no-op');
	engine.dispose();
});
test('setFilterArg notifies items on a reactive host (wasted-set swallows a slice)', () => {
	const items = [
		{
			id: 'a',
			tag: 'in',
		},
		{
			id: 'b',
			tag: 'out',
		},
	];
	const notified = [];
	const host = {
		state: {
			items,
		},
		stateBus: {
			notify(path) {
				notified.push(path);
			},
		},
		emit() {},
	};
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		filter(item, tag) {
			return tag === 'all' || item.tag === tag;
		},
		filterArg: 'all',
	});
	engine.setFilterArg('in');
	assert.equal(host.state.items, items, 'reactive host keeps the same array reference');
	assert.deepEqual(notified, [engine.key]);
	assert.equal(engine.keepItem(items[1]), false, 'predicate uses the new arg');
	engine.dispose();
});
test('empty reset skips the wasted []→[] reassign', async () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		loader: pageLoader([[]]),
	});
	engine.attach({});
	await settleFrame();
	const emptyRef = host.state.items;
	assert.equal(Array.isArray(emptyRef), true);
	await engine.reset();
	assert.equal(host.state.items, emptyRef, 'empty-over-empty kept the same reference');
	engine.dispose();
});
test('dispose: no further loads, aborted in-flight, seenKeys cleared', async () => {
	const host = makeHost();
	const signals = [];
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		loader({ signal }) {
			signals.push(signal);
			return new Promise(() => {});
		},
	});
	engine.attach({});
	engine.dispose();
	assert.equal(signals[0].aborted, true, 'in-flight request aborted on dispose');
	assert.equal(engine.seenKeys.size, 0);
	engine.attach({});
	assert.equal(signals.length, 1, 'a disposed engine never attaches or loads again');
});
test('attach/start keeps pre-seeded items when there is no loader', async () => {
	const host = makeHost();
	host.state.items = [
		{
			id: 'a',
		},
		{
			id: 'b',
		},
		{
			id: 'c',
		},
	];
	const engine = CollectionEngine.create(host, {
		key: 'items',
		mode: 'button',
	});
	engine.attach({
		sentinel: makeSentinel(),
	});
	await settleFrame();
	assert.equal(host.state.items.length, 3, 'static seed must survive start/reset');
	assert.equal(host.state.itemsStatus.started, true);
	assert.equal(host.state.itemsStatus.error, '');
	engine.dispose();
});
test('a static list with items and no loader arms no observer, and a later loader arms one', async () => {
	const host = makeHost();
	host.state.items = [
		{
			id: 'a',
		},
	];
	const before = observers.length;
	const engine = CollectionEngine.create(host, {
		key: 'items',
	});
	const sentinel = makeSentinel();
	engine.attach({
		sentinel,
	});
	await settleFrame();
	assert.equal(host.state.items.length, 1, 'seeded items stay');
	assert.equal(observers.length, before, 'a static list arms no IntersectionObserver');
	engine.applyConfig({
		loader: pageLoader([
			[
				{
					id: 'a',
				},
			],
		]),
	});
	assert.equal(observers.length, before + 1, 'a loader that arrives later arms one sentinel observer');
	assert.equal(observers.at(-1).observed.includes(sentinel), true, 'the new observer watches the sentinel');
	engine.dispose();
	sentinel.remove();
});
function countingLoader(calls) {
	return async function loader() {
		calls.push('load');
		return {
			items: [
				{
					id: 'a',
				},
			],
			nextCursor: 2,
			hasMore: true,
		};
	};
}
function isolateDirection(engine) {
	engine.direction?.detach();
	engine.direction = null;
	engine.watchDirection = function noop() {};
}
test('a start sentinel does not load while the reader moves up, then loads when they turn back', async () => {
	const host = makeHost();
	const calls = [];
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		loader: countingLoader(calls),
	});
	const sentinel = makeSentinel();
	engine.attach({
		sentinel,
	});
	await settleFrame();
	isolateDirection(engine);
	engine.readerDirection = 'up';
	const before = calls.length;
	engine.handleSentinel(true);
	await settleFrame();
	assert.equal(calls.length, before, 'moving up does not load');
	engine.handleDirection({
		vertical: 'down',
	});
	await settleFrame();
	assert.equal(calls.length, before + 1, 'turning back toward a visible sentinel loads once');
	engine.dispose();
	sentinel.remove();
});
test('a start sentinel with no direction still loads the next page', async () => {
	const host = makeHost();
	const calls = [];
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		loader: countingLoader(calls),
	});
	const sentinel = makeSentinel();
	engine.attach({
		sentinel,
	});
	await settleFrame();
	isolateDirection(engine);
	engine.readerDirection = null;
	const before = calls.length;
	engine.handleSentinel(true);
	await settleFrame();
	assert.equal(calls.length, before + 1, 'the first page still tops up');
	engine.dispose();
	sentinel.remove();
});
test('an end sentinel waits while the reader moves down and loads when they move up', async () => {
	const host = makeHost();
	const calls = [];
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		anchor: 'end',
		loader: countingLoader(calls),
	});
	const sentinel = makeSentinel();
	engine.attach({
		sentinel,
	});
	await settleFrame();
	isolateDirection(engine);
	engine.priorArmed = true;
	engine.readerDirection = 'down';
	const before = calls.length;
	engine.handleSentinel(true);
	await settleFrame();
	assert.equal(calls.length, before, 'moving down does not load older rows');
	engine.readerDirection = 'up';
	engine.handleSentinel(true);
	await settleFrame();
	assert.equal(calls.length, before + 1, 'moving up loads the older page');
	engine.dispose();
	sentinel.remove();
});
test('the direction watch follows the sentinel into its scroller', () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		loader: pageLoader([
			[
				{
					id: 'a',
				},
			],
		]),
	});
	const sentinel = document.createElement('div');
	const boxA = document.createElement('div');
	const boxB = document.createElement('div');
	boxA.style.overflowY = 'auto';
	boxB.style.overflowY = 'auto';
	boxA.append(sentinel);
	document.body.append(boxA);
	engine.observedSentinel = sentinel;
	engine.watchDirection();
	assert.equal(engine.direction?.scroller === boxA, true, 'the sentinel parent is the scroller');
	document.body.append(boxB);
	boxB.append(sentinel);
	engine.watchDirection();
	assert.equal(engine.direction?.scroller === boxB, true, 'the sentinel is watched on its new scroller');
	assert.equal(engine.readerDirection, null, 'a new scroller has no direction yet');
	engine.direction.detach();
	engine.dispose();
	boxA.remove();
	boxB.remove();
});
function armedObserver(prefetch, anchor) {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		auto: false,
		prefetch,
		anchor,
		loader: pageLoader([[]]),
	});
	const sentinel = makeSentinel();
	engine.attach({
		sentinel,
	});
	return {
		engine,
		sentinel,
		rootMargin: observers.at(-1).options.rootMargin,
	};
}
test('prefetch 100% gives a margin of one screen past the end', () => {
	const armed = armedObserver('100%');
	assert.equal(armed.rootMargin, '0px 0px 100% 0px');
	armed.engine.dispose();
	armed.sentinel.remove();
});
test('prefetch 40px gives a margin of forty pixels past the end', () => {
	const armed = armedObserver('40px');
	assert.equal(armed.rootMargin, '0px 0px 40px 0px');
	armed.engine.dispose();
	armed.sentinel.remove();
});
test('a unitless prefetch is pixels', () => {
	const armed = armedObserver('25');
	assert.equal(armed.rootMargin, '0px 0px 25px 0px');
	armed.engine.dispose();
	armed.sentinel.remove();
});
test('anchor end puts the prefetch margin on top', () => {
	const armed = armedObserver('100%', 'end');
	assert.equal(armed.rootMargin, '100% 0px 0px 0px');
	armed.engine.dispose();
	armed.sentinel.remove();
});
test('the observer roots at the sentinel scroll box before that box overflows', () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		auto: false,
		loader: pageLoader([[]]),
	});
	const box = document.createElement('div');
	const sentinel = document.createElement('div');
	box.style.overflowY = 'auto';
	box.append(sentinel);
	document.body.append(box);
	engine.attach({
		sentinel,
	});
	assert.equal(observers.at(-1).options.root === box, true);
	engine.dispose();
	box.remove();
});
test('a sentinel record in a new scroll box arms an observer rooted there', () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		auto: false,
		loader: pageLoader([[]]),
	});
	const boxA = document.createElement('div');
	const boxB = document.createElement('div');
	const sentinel = document.createElement('div');
	boxA.style.overflowY = 'auto';
	boxB.style.overflowY = 'auto';
	boxA.append(sentinel);
	document.body.append(boxA);
	engine.attach({
		sentinel,
	});
	assert.equal(observers.at(-1).options.root === boxA, true);
	const observerCount = observers.length;
	document.body.append(boxB);
	boxB.append(sentinel);
	engine.handleSentinel(true);
	assert.equal(observers.length, observerCount + 1);
	assert.equal(observers.at(-1).options.root === boxB, true);
	assert.equal(engine.sentinelRoot(sentinel) === engine.observerRoot, true);
	engine.direction?.detach();
	engine.dispose();
	boxA.remove();
	boxB.remove();
});
test('a named scroll root that holds the sentinel and does not overflow roots the observer there', () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		auto: false,
		loader: pageLoader([[]]),
	});
	const box = document.createElement('div');
	const sentinel = document.createElement('div');
	box.append(sentinel);
	document.body.append(box);
	engine.attach({
		sentinel,
		scrollRoot: box,
	});
	assert.equal(observers.at(-1).options.root === box, true, 'the named box is the observer root before it overflows');
	assert.equal(engine.direction?.scroller === box, true, 'direction is watched on that box');
	engine.direction?.detach();
	engine.dispose();
	box.remove();
});
test('a scroll root given as a host method runs on the host', () => {
	const host = makeHost();
	const box = document.createElement('div');
	const sentinel = document.createElement('div');
	box.append(sentinel);
	document.body.append(box);
	host.box = box;
	let receiver = null;
	host.scrollRoot = function scrollRoot() {
		receiver = this;
		return this.box;
	};
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		auto: false,
		loader: pageLoader([[]]),
	});
	engine.attach({
		sentinel,
		scrollRoot: host.scrollRoot,
	});
	assert.equal(receiver === host, true, 'the method runs with the host as this');
	assert.equal(observers.at(-1).options.root === box, true, 'the method answer is the observer root');
	engine.direction?.detach();
	engine.dispose();
	box.remove();
});
test('pause blocks auto and manual loads until resume re-observes', async () => {
	const host = makeHost();
	const calls = [];
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		loader: countingLoader(calls),
	});
	const sentinel = makeSentinel();
	engine.attach({
		sentinel,
	});
	const frameBudget = 8;
	for (let frameIndex = 0; frameIndex < frameBudget; frameIndex += 1) {
		await settleFrame();
		if (engine.status.started === true && engine.status.loading === false) {
			break;
		}
	}
	assert.equal(engine.status.loading, false, 'the first page has settled');
	assert.equal(engine.status.started, true);
	assert.equal(engine.status.exhausted, false);
	const before = calls.length;
	engine.pause();
	engine.autoLoadMore();
	await engine.loadMore();
	await settleFrame();
	assert.equal(calls.length, before, 'pause blocks autoLoadMore and loadMore');
	const observer = observers.at(-1);
	const observed = observer.observed.length;
	engine.resume();
	assert.equal(observer.observed.length, observed + 1, 'resume re-observes the sentinel');
	observer.fire(sentinel, true);
	await settleFrame();
	assert.equal(calls.length, before + 1, 'a fresh record after resume loads');
	engine.direction?.detach();
	engine.dispose();
	sentinel.remove();
});
test('a landing clears the sentinel until the next record, so a turn in between loads nothing', async () => {
	const host = makeHost();
	const calls = [];
	const engine = CollectionEngine.create(host, {
		mode: 'scroll',
		loader: countingLoader(calls),
	});
	const sentinel = makeSentinel();
	engine.attach({
		sentinel,
	});
	await settleFrame();
	isolateDirection(engine);
	const observer = observers.at(-1);
	observer.fire(sentinel, true);
	await settleFrame();
	const afterLanding = calls.length;
	assert.equal(afterLanding > 0, true, 'the intersecting sentinel loads');
	assert.equal(engine.status.loading, false, 'the landing has settled');
	/*
	 * Down turns toward the sentinel of a list that opens at its start. A
	 * record still marked visible would load on that turn; the landing has to
	 * drop it first.
	 */
	assert.equal(engine.sentinelVisible, false, 'the landing drops the stale sentinel record');
	engine.handleDirection({
		vertical: 'down',
	});
	await settleFrame();
	assert.equal(engine.readerDirection, 'down', 'the turn is recorded');
	assert.equal(calls.length, afterLanding, 'a turn before the fresh record loads nothing');
	observer.fire(sentinel, true);
	await settleFrame();
	assert.equal(calls.length, afterLanding + 1, 'the next intersecting record loads');
	engine.dispose();
	sentinel.remove();
});
function pair(prefix) {
	return [
		{
			id: `${prefix}0`,
		},
		{
			id: `${prefix}1`,
		},
	];
}
function logPages() {
	return [
		pair('r'),
		pair('a'),
		pair('b'),
		pair('c'),
	];
}
function isEvicted(record) {
	return record.eventName === 'items:evicted';
}
async function openLog(anchor) {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		anchor,
		loader: pageLoader(logPages()),
	});
	engine.attach({});
	await settleFrame();
	await engine.loadMore();
	await engine.loadMore();
	await engine.loadMore();
	return {
		host,
		engine,
	};
}
const heldLoad = {
	pages: [],
	page: 0,
};
function parkLoad(accept) {
	parkLoad.pending = accept;
}
function loadHeld(options) {
	const page = options.reset || options.cursor == null ? 1 : options.cursor;
	const pages = heldLoad.pages;
	if (page === heldLoad.page) {
		return new Promise(parkLoad);
	}
	return {
		items: pages[page - 1] ?? [],
		nextCursor: page + 1,
		hasMore: page < pages.length,
	};
}
test('trim drops whole far pages and the next load re-fetches that page', async () => {
	const opened = await openLog('end');
	const host = opened.host;
	const engine = opened.engine;
	assert.deepEqual(host.state.items.map(pluckId), [
		'c0', 'c1', 'b0', 'b1', 'a0', 'a1', 'r0', 'r1',
	]);
	assert.equal(engine.trim('b1'), 2);
	assert.deepEqual(host.state.items.map(pluckId), [
		'b0', 'b1', 'a0', 'a1', 'r0', 'r1',
	], 'the page that holds the key stays whole');
	assert.equal(engine.cursor, 4, 'the cursor is the dropped page nearest the live edge');
	await engine.loadMore();
	assert.deepEqual(host.state.items.map(pluckId), [
		'c0', 'c1', 'b0', 'b1', 'a0', 'a1', 'r0', 'r1',
	], 'the dropped rows re-enter');
	engine.dispose();
});
test('trim reports the far edge, the dropped count, and reopens the status', async () => {
	const opened = await openLog('end');
	const host = opened.host;
	const engine = opened.engine;
	assert.equal(host.state.itemsStatus.exhausted, true);
	host.state.items = host.state.items.concat([
		{
			id: 'new',
		},
	]);
	assert.equal(engine.trim('new'), 6);
	assert.deepEqual(host.state.items.map(pluckId), [
		'r0', 'r1', 'new',
	], 'the reset page and a row written at the live edge stay');
	assert.equal(engine.cursor, 2, 'every page dropped, so the cursor is the nearest one');
	assert.equal(host.state.itemsStatus.hasMore, true);
	assert.equal(host.state.itemsStatus.exhausted, false);
	const evicted = host.events.filter(isEvicted);
	assert.equal(evicted.length, 1);
	assert.equal(evicted[0].data.edge, 'start');
	assert.equal(evicted[0].data.count, 3);
	assert.equal(evicted[0].data.dropped, 6);
	assert.equal(evicted[0].data.hasMore, true);
	assert.equal(evicted[0].data.exhausted, false);
	await engine.loadMore();
	assert.deepEqual(host.state.items.map(pluckId), [
		'a0', 'a1', 'r0', 'r1', 'new',
	]);
	engine.dispose();
});
test('an unknown key and an empty ledger drop nothing', async () => {
	const opened = await openLog('end');
	const host = opened.host;
	const engine = opened.engine;
	const before = host.state.items.length;
	assert.equal(engine.trim('missing'), 0);
	assert.equal(host.state.items.length, before);
	assert.equal(host.events.filter(isEvicted).length, 0);
	engine.dispose();
	const fresh = makeHost();
	const idle = CollectionEngine.create(fresh, {
		mode: 'button',
		loader: pageLoader(logPages()),
	});
	idle.attach({});
	await settleFrame();
	assert.equal(idle.pages.length, 0);
	assert.equal(idle.trim('r0'), 0);
	assert.equal(fresh.events.filter(isEvicted).length, 0);
	idle.dispose();
});
test('trim during a load drops nothing', async () => {
	heldLoad.pages = logPages();
	heldLoad.page = 3;
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		anchor: 'end',
		loader: loadHeld,
	});
	engine.attach({});
	await settleFrame();
	await engine.loadMore();
	const pending = engine.loadMore();
	assert.equal(engine.status.loading, true);
	assert.equal(engine.trim('r0'), 0);
	assert.deepEqual(host.state.items.map(pluckId), [
		'a0', 'a1', 'r0', 'r1',
	]);
	assert.equal(host.events.filter(isEvicted).length, 0);
	parkLoad.pending({
		items: pair('b'),
		nextCursor: 4,
		hasMore: true,
	});
	await pending;
	heldLoad.page = 0;
	engine.dispose();
});
test('reset clears the ledger', async () => {
	const opened = await openLog('end');
	const engine = opened.engine;
	assert.equal(engine.pages.length, 3);
	engine.reset();
	await settleFrame();
	assert.equal(engine.pages.length, 0);
	assert.equal(engine.trim('r0'), 0);
	assert.deepEqual(opened.host.state.items.map(pluckId), ['r0', 'r1']);
	engine.dispose();
});
test('anchor start trims the tail and keeps a prepended row', async () => {
	const opened = await openLog('start');
	const host = opened.host;
	const engine = opened.engine;
	engine.prepend({
		id: 'new',
	});
	assert.equal(engine.trim('b0'), 2);
	assert.deepEqual(host.state.items.map(pluckId), [
		'new', 'r0', 'r1', 'a0', 'a1', 'b0', 'b1',
	]);
	assert.equal(engine.cursor, 4);
	const evicted = host.events.filter(isEvicted);
	assert.equal(evicted.length, 1);
	assert.equal(evicted[0].data.edge, 'end');
	assert.equal(evicted[0].data.count, 7);
	assert.equal(evicted[0].data.dropped, 2);
	await engine.loadMore();
	assert.deepEqual(host.state.items.map(pluckId), [
		'new', 'r0', 'r1', 'a0', 'a1', 'b0', 'b1', 'c0', 'c1',
	]);
	engine.dispose();
});
function cursorAfter(item) {
	return `after-${item.id}`;
}
function indexedKey(item, index) {
	return `${item.id}:${index}`;
}
function rowReplay(replay) {
	const base = pageLoader(logPages());
	const cursors = [];
	return {
		cursors,
		async loader(request) {
			cursors.push(request.cursor);
			if (request.cursor === replay.cursor) {
				return {
					items: replay.items,
					nextCursor: null,
					hasMore: false,
				};
			}
			return base(request);
		},
	};
}
async function openRows(anchor, loader, keyFn) {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		anchor,
		cursorOf: cursorAfter,
		keyFn,
		loader,
	});
	engine.attach({});
	await settleFrame();
	return {
		host,
		engine,
	};
}
test('row trim of an end anchor drops the reset page and a host append, then reloads them', async () => {
	const replay = {
		cursor: 'after-n1',
		items: [
			{
				id: 'r0',
			},
			{
				id: 'a0',
			},
		],
	};
	const recorded = rowReplay(replay);
	const opened = await openRows('end', recorded.loader);
	const host = opened.host;
	const engine = opened.engine;
	assert.equal(engine.pages.length, 0, 'the reset page is not a ledger page');
	host.state.items = host.state.items.concat([
		{
			id: 'n0',
		},
		{
			id: 'n1',
		},
	]);
	assert.equal(engine.trim('r0'), 0, 'the far edge itself drops nothing');
	assert.equal(host.events.filter(isEvicted).length, 0);
	assert.equal(engine.trim('n1'), 3);
	assert.deepEqual(host.state.items.map(pluckId), ['n1']);
	assert.equal(engine.cursor, 'after-n1');
	assert.equal(engine.pages.length, 0);
	assert.equal(engine.seenKeys.has('r0'), false, 'the reset row can load again');
	assert.equal(engine.seenKeys.has('r1'), false);
	const evicted = host.events.filter(isEvicted);
	assert.equal(evicted.length, 1);
	assert.equal(evicted[0].data.count, 1);
	assert.equal(evicted[0].data.dropped, 3);
	assert.equal(evicted[0].data.edge, 'start');
	await engine.loadMore();
	assert.equal(recorded.cursors.at(-1), 'after-n1');
	assert.deepEqual(host.state.items.map(pluckId), [
		'r0', 'a0', 'n1',
	]);
	engine.dispose();
});
test('row trim cuts through a ledger page and forgets the page-local key', async () => {
	const replay = {
		cursor: 'after-b1',
		items: [
			{
				id: 'c0',
			},
			{
				id: 'c1',
			},
			{
				id: 'b0',
			},
		],
	};
	const recorded = rowReplay(replay);
	const opened = await openRows('end', recorded.loader, indexedKey);
	const host = opened.host;
	const engine = opened.engine;
	await engine.loadMore();
	await engine.loadMore();
	await engine.loadMore();
	assert.equal(engine.trim('c0:0'), 0, 'the far edge itself drops nothing');
	assert.equal(engine.trim('b1:3'), 3);
	assert.deepEqual(host.state.items.map(pluckId), [
		'b1', 'a0', 'a1', 'r0', 'r1',
	]);
	assert.equal(engine.cursor, 'after-b1');
	assert.equal(engine.pages.length, 2);
	assert.equal(engine.pages[0].count, 2, 'the page nearer the live edge stays whole');
	assert.equal(engine.pages[1].count, 1, 'the cut page keeps the row that stays');
	assert.equal(engine.pages[1].cursor, 3);
	assert.equal(engine.seenKeys.has('c0:0'), false);
	assert.equal(engine.seenKeys.has('b0:0'), false);
	assert.equal(engine.seenKeys.has('b1:1'), true, 'the kept row keeps the key its page stored');
	const evicted = host.events.filter(isEvicted);
	assert.equal(evicted.length, 1);
	assert.equal(evicted[0].data.count, 5);
	assert.equal(evicted[0].data.dropped, 3);
	await engine.loadMore();
	assert.equal(recorded.cursors.at(-1), 'after-b1');
	assert.deepEqual(host.state.items.map(pluckId), [
		'c0', 'c1', 'b0', 'b1', 'a0', 'a1', 'r0', 'r1',
	]);
	engine.dispose();
});
test('row trim of a start anchor drops the reset page, the ledger, and a host row', async () => {
	const replay = {
		cursor: 'after-live',
		items: [
			{
				id: 'r0',
			},
			{
				id: 'a0',
			},
		],
	};
	const recorded = rowReplay(replay);
	const opened = await openRows('start', recorded.loader);
	const host = opened.host;
	const engine = opened.engine;
	await engine.loadMore();
	await engine.loadMore();
	await engine.loadMore();
	engine.prepend({
		id: 'live',
	});
	host.state.items = host.state.items.concat([
		{
			id: 'tail',
		},
	]);
	assert.equal(engine.trim('b0'), 4);
	assert.deepEqual(host.state.items.map(pluckId), [
		'live', 'r0', 'r1', 'a0', 'a1', 'b0',
	]);
	assert.equal(engine.pages.length, 2);
	assert.equal(engine.pages[0].count, 2);
	assert.equal(engine.pages[1].count, 1, 'the cut page keeps the rows up to the key');
	assert.equal(engine.cursor, 'after-b0');
	assert.equal(engine.seenKeys.has('b1'), false);
	assert.equal(engine.seenKeys.has('c0'), false);
	assert.equal(engine.seenKeys.has('tail'), false);
	const far = engine.trim('live');
	assert.equal(far, 5);
	assert.deepEqual(host.state.items.map(pluckId), ['live']);
	assert.equal(engine.pages.length, 0);
	assert.equal(engine.cursor, 'after-live');
	assert.equal(engine.seenKeys.has('r0'), false, 'the reset page can load again');
	assert.equal(engine.seenKeys.has('a0'), false);
	const evicted = host.events.filter(isEvicted);
	assert.equal(evicted.length, 2);
	assert.equal(evicted[1].data.edge, 'end');
	assert.equal(evicted[1].data.count, 1);
	assert.equal(evicted[1].data.dropped, 5);
	await engine.loadMore();
	assert.equal(recorded.cursors.at(-1), 'after-live');
	assert.deepEqual(host.state.items.map(pluckId), [
		'live', 'r0', 'a0',
	]);
	engine.dispose();
});
test('armPrior re-observes once and reset clears the arm', async () => {
	const host = makeHost();
	const engine = CollectionEngine.create(host, {
		mode: 'both',
		anchor: 'end',
		loader: pageLoader(logPages()),
	});
	const sentinel = makeSentinel();
	let observes = 0;
	const reobserve = engine.reobserveSentinel;
	engine.reobserveSentinel = function countReobserve() {
		observes += 1;
		return reobserve.call(engine);
	};
	engine.attach({
		sentinel,
	});
	await settleFrame();
	const afterStart = observes;
	engine.armPrior();
	assert.equal(engine.priorArmed, true);
	assert.equal(observes, afterStart + 1);
	engine.armPrior();
	assert.equal(observes, afterStart + 1, 'an armed engine does not re-observe');
	await engine.reset();
	await settleFrame();
	assert.equal(engine.priorArmed, false);
	const observer = observers.at(-1);
	const loadsBefore = host.events.filter(isLoaded).length;
	observer.fire(sentinel, true);
	await settleFrame();
	assert.equal(host.events.filter(isLoaded).length, loadsBefore, 'an unarmed sentinel loads nothing');
	engine.armPrior();
	observer.fire(sentinel, true);
	await settleFrame();
	assert.equal(host.events.filter(isLoaded).length, loadsBefore + 1);
	engine.dispose();
	sentinel.remove();
});
function loaderFor(label, calls) {
	return async function loader(request) {
		calls.push(`${label}:${request.reset === true}`);
		return {
			items: [
				{
					id: label,
				},
			],
			nextCursor: null,
			hasMore: false,
		};
	};
}
test('replacing a function loader resets once, and only after attach', async () => {
	const calls = [];
	const host = makeHost();
	const first = loaderFor('a', calls);
	const engine = CollectionEngine.create(host, {
		mode: 'button',
		loader: first,
	});
	const second = loaderFor('b', calls);
	engine.applyConfig({
		loader: second,
	});
	await settleFrame();
	assert.equal(calls.length, 0, 'a swap before attach does not reset');
	engine.attach({});
	await settleFrame();
	assert.deepEqual(calls, ['b:true'], 'attach loads the loader that is current');
	const third = loaderFor('c', calls);
	engine.applyConfig({
		loader: third,
	});
	await settleFrame();
	assert.deepEqual(calls, ['b:true', 'c:true'], 'one swap resets once');
	engine.applyConfig({
		loader: third,
	});
	await settleFrame();
	assert.equal(calls.length, 2, 'the same function does not reset again');
	engine.dispose();
});
