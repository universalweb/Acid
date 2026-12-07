import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
/*
 * <ui-collection> component wiring — proves the reparent foundation on the real
 * element: the engine's client-side filter drives visible rows through the
 * filter() spot, a reactive filterArg re-filters WITHOUT reloading, showBar
 * suppresses the chrome, the empty gate reads the filtered (not raw) count,
 * and built-in ui-filter-bar chrome is opt-in via `filters` (empty default
 * mounts nothing; a non-empty array writes filterArg; an external filterArg
 * write still reaches the engine).
 * Register happy-dom, stub the stylesheet fetch, and swap in a no-op IO (the
 * engine arms a sentinel in 'both' mode) BEFORE the component graph loads.
 */
GlobalRegistrator.register();
await import('../../../core/tests/visualViewportShim.js');
await import('../../../core/tests/webcomponentSpecifierShim.js');
await import('../../../core/tests/happyDomRefShim.js');
async function emptyStylesheetText() {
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
const { installAttachInternals } = await import('../../../core/tests/attachInternalsShim.js');
installAttachInternals();
let observerCount = 0;
class NoopIntersectionObserver {
	constructor(callback) {
		this.callback = callback;
		observerCount += 1;
	}
	observe() {}
	unobserve() {}
	disconnect() {}
}
globalThis.IntersectionObserver = NoopIntersectionObserver;
const {
	componentHTML, WebComponent,
} = await import('../../../core/index.js');
const {
	COLLECTION_EVENT, UICollection, visiblePageFor,
} = await import('../index.js');
const COLLECTION_CSS = readFileSync(
	fileURLToPath(new URL('../index.css', import.meta.url)),
	'utf8'
);
const RESET_CSS = readFileSync(
	fileURLToPath(new URL('../../../core/styles/modules/reset.css', import.meta.url)),
	'utf8'
);
function flattenAtLayers(css) {
	let text = css.replace(/@layer\s+[\w.]+(?:\s*,\s*[\w.]+)*\s*;/g, '');
	text = text.replace(/@layer\s+[\w.]+\s*\{/g, '');
	let depth = 0;
	let extraClose = -1;
	const textLength = text.length;
	for (let index = 0; index < textLength; index += 1) {
		const glyph = text[index];
		if (glyph === '{') {
			depth += 1;
		} else if (glyph === '}') {
			depth -= 1;
			if (depth < 0) {
				extraClose = index;
				break;
			}
		}
	}
	if (extraClose === -1) {
		return text;
	}
	return `${text.slice(0, extraClose)}${text.slice(extraClose + 1)}`;
}
function applyBarCascade(element) {
	const styleNode = document.createElement('style');
	styleNode.textContent = `${flattenAtLayers(RESET_CSS)}\n${COLLECTION_CSS}`;
	element.shadowRoot.append(styleNode);
}
function rowMarkup(item) {
	return componentHTML`<div class="tst-row" data-id=${item.id}>${item.label}</div>`;
}
function keepByTag(item, tag) {
	return tag === 'all' || item.tag === tag;
}
function keepInTag(item) {
	return item.tag === 'in';
}
function keepAll() {
	return true;
}
function onePage(items) {
	return async function loader() {
		return {
			items,
			nextCursor: null,
			hasMore: false,
		};
	};
}
async function settle() {
	for (let index = 0; index < 5; index += 1) {
		await new Promise((resolve) => {
			requestAnimationFrame(resolve);
		});
		await Promise.resolve();
	}
}
async function mount(state) {
	// Ctor-arg state MERGES onto static defaults (items/itemsStatus).
	// Tests that are not about virtualization pin virtual:false so happy-dom's
	// zero-geometry viewport does not window-slice tiny fixtures unexpectedly.
	const element = new UICollection({
		virtual: false,
		...state,
	});
	document.body.append(element);
	await element.pendingConnect;
	await settle();
	return element;
}
function rowCount(element) {
	return element.shadowRoot.querySelectorAll('.tst-row').length;
}
test('virtual defaults ON: collection-rows is a sole-content wrapper host (no anchored throw)', async () => {
	const items = [];
	for (let index = 0; index < 40; index++) {
		items.push({
			id: `r${index}`,
			label: `Row ${index}`,
		});
	}
	const element = await mount({
		virtual: true,
		estimatedHeight: 24,
		tableMaxHeight: '120px',
		loader: onePage(items),
		renderRow: rowMarkup,
		keyFn: idKey,
		showBar: false,
		pagingStyle: 'loadmore',
	});
	const rowsHost = element.shadowRoot.querySelector('.collection-rows');
	assert.ok(rowsHost, 'collection-rows wrapper exists');
	assert.ok(element.shadowRoot.querySelector('.collection-table').hasAttribute('data-bounded'), 'tableMaxHeight marks bounded scroll');
	const mounted = rowCount(element);
	assert.ok(mounted > 0 && mounted < items.length, `virtual window mounted ${mounted} of ${items.length}`);
	element.remove();
});
test('scrollChain marks the bounded table, so the block wheel goes on to the page at either end', async () => {
	const element = await mount({
		tableMaxHeight: '120px',
		showBar: false,
	});
	const table = element.shadowRoot.querySelector('.collection-table');
	assert.equal(table.hasAttribute('data-scroll-chain'), false, 'off by default: a bounded table keeps the wheel');
	element.state.scrollChain = true;
	await settle();
	assert.equal(table.hasAttribute('data-scroll-chain'), true);
	element.remove();
});
test('filter: rows render, and a reactive filterArg re-filters client-side with NO reload', async () => {
	let loadCount = 0;
	const items = [
		{
			id: 'a',
			tag: 'in',
			label: 'A',
		},
		{
			id: 'b',
			tag: 'out',
			label: 'B',
		},
		{
			id: 'c',
			tag: 'in',
			label: 'C',
		},
	];
	const element = await mount({
		async loader() {
			loadCount += 1;
			return {
				items,
				nextCursor: null,
				hasMore: false,
			};
		},
		renderRow: rowMarkup,
		filter: keepByTag,
		filterArg: 'all',
		showBar: false,
		pagingStyle: 'loadmore',
	});
	assert.equal(rowCount(element), 3, 'all rows visible under the "all" tag');
	element.state.filterArg = 'in';
	await settle();
	assert.equal(rowCount(element), 2, 'filterArg="in" drops the single "out" row');
	assert.equal(loadCount, 1, 're-filter reused the loaded window — no reload');
	element.remove();
});
function itemHost(element, id) {
	const rows = element.findComponents('ui-item');
	const total = rows.length;
	for (let index = 0; index < total; index += 1) {
		if (rows[index].state.value === id) {
			return rows[index];
		}
	}
	return null;
}
test('filterArg keeps the node for a row that stays, under virtual', async () => {
	const items = [
		{
			id: 'a',
			tag: 'in',
			label: 'A',
		},
		{
			id: 'b',
			tag: 'out',
			label: 'B',
		},
		{
			id: 'c',
			tag: 'in',
			label: 'C',
		},
	];
	const element = await mount({
		loader: onePage(items),
		filter: keepByTag,
		filterArg: 'all',
		showBar: false,
		virtual: true,
		keyFn: idKey,
	});
	const kept = itemHost(element, 'a');
	const dropped = itemHost(element, 'b');
	assert.ok(kept, 'row a mounted');
	assert.ok(dropped, 'row b mounted');
	element.state.filterArg = 'in';
	await settle();
	assert.equal(itemHost(element, 'a'), kept, 'a row that stays is the same node');
	assert.equal(itemHost(element, 'c') === kept, false);
	assert.equal(itemHost(element, 'b'), null, 'a row that leaves is gone');
	element.state.filterArg = 'all';
	await settle();
	assert.equal(itemHost(element, 'a'), kept, 'returning to the wider set keeps a');
	assert.ok(itemHost(element, 'b'), 'the row that re-enters is mounted');
	assert.equal(itemHost(element, 'b') === dropped, false, 'a re-entering row is a new node');
	element.remove();
});
test('a refresh keeps the node for a key that returns, under virtual', async () => {
	const generations = {
		count: 0,
	};
	async function reloadRows() {
		generations.count += 1;
		const mark = String(generations.count);
		return {
			items: [
				{
					id: 'a',
					label: `A${mark}`,
				},
				{
					id: 'b',
					label: `B${mark}`,
				},
			],
			nextCursor: null,
			hasMore: false,
		};
	}
	const element = await mount({
		loader: reloadRows,
		showBar: false,
		virtual: true,
		keyFn: idKey,
	});
	const kept = itemHost(element, 'a');
	assert.ok(kept, 'row a mounted');
	assert.equal(kept.state.heading, 'A1');
	element.refresh();
	await settle();
	assert.equal(itemHost(element, 'a'), kept, 'same key is the same node after refresh');
	assert.equal(kept.state.heading, 'A2', 'the kept node took the new item');
	assert.equal(generations.count, 2);
	element.remove();
});
function idKey(item) {
	return item.id;
}
test('post-mount assignState({ filter }) re-filters rendered rows', async () => {
	const items = [
		{
			id: 'a',
			tag: 'in',
			label: 'A',
		},
		{
			id: 'b',
			tag: 'out',
			label: 'B',
		},
		{
			id: 'c',
			tag: 'in',
			label: 'C',
		},
	];
	const element = await mount({
		loader: onePage(items),
		renderRow: rowMarkup,
		showBar: false,
		pagingStyle: 'button',
	});
	assert.equal(rowCount(element), 3, 'unfiltered seed paints every row');
	element.assignState({
		filter: keepInTag,
	});
	await settle();
	assert.equal(rowCount(element), 2, 'filter function identity swap must re-run keep-predicate');
	element.assignState({
		filter: keepAll,
	});
	await settle();
	assert.equal(rowCount(element), 3, 'a second filter function must restore rows without a filterArg write');
	element.remove();
});
/*
 * showBar hides with ?hidden (8968253). display:flex left .collection-bar
 * in 1cf45da; the row is data-direction="row" on the layout sheet, which
 * this cascade does not load. Shown means the bar is not display:none.
 */
test('showBar: false builds no meta/controls bar, a later true builds it, and the default shows it', async () => {
	const hidden = await mount({
		loader: onePage([]),
		renderRow: rowMarkup,
		showBar: false,
		pagingStyle: 'loadmore',
	});
	assert.equal(hidden.shadowRoot.querySelectorAll('.collection-bar').length, 0, 'the bar off holds no count, controls slot or buttons');
	hidden.state.showBar = true;
	await settle();
	assert.equal(hidden.shadowRoot.querySelectorAll('.collection-bar').length, 1);
	hidden.remove();
	const shown = await mount({
		loader: onePage([]),
		renderRow: rowMarkup,
		pagingStyle: 'loadmore',
	});
	const shownBar = shown.shadowRoot.querySelector('.collection-bar');
	applyBarCascade(shown);
	assert.equal(shownBar.hasAttribute('hidden'), false);
	assert.equal(shownBar.getAttribute('data-direction'), 'row');
	assert.notEqual(getComputedStyle(shownBar).display, 'none');
	shown.remove();
});
test('empty gate: a filtered-to-empty view still surfaces the empty message', async () => {
	const element = await mount({
		loader: onePage([
			{
				id: 'a',
				tag: 'in',
				label: 'A',
			},
		]),
		renderRow: rowMarkup,
		filter: keepByTag,
		filterArg: 'all',
		showBar: false,
		pagingStyle: 'loadmore',
		emptyMessage: 'Nothing matches',
	});
	assert.equal(element.shadowRoot.querySelector('.collection-empty') === null, true, 'no empty message in the DOM while a row is visible');
	element.state.filterArg = 'out';
	await settle();
	assert.equal(rowCount(element), 0, 'no loaded item carries the "out" tag');
	const empty = element.shadowRoot.querySelector('.collection-empty');
	assert.equal(empty === null, false, 'filtered-to-empty (raw items > 0) brings the empty message');
	assert.equal(empty.textContent.trim(), 'Nothing matches');
	element.state.filterArg = 'all';
	await settle();
	assert.equal(rowCount(element), 1, 'the row returns with the filter');
	assert.equal(element.shadowRoot.querySelector('.collection-empty') === null, true, 'the empty message leaves again');
	element.remove();
});
test('button mode: no sentinel/auto-fill, manual load-more, then an end-of-results marker', async () => {
	const pages = [
		[
			{
				id: 'a',
				label: 'A',
			},
			{
				id: 'b',
				label: 'B',
			},
		],
		[
			{
				id: 'c',
				label: 'C',
			},
		],
	];
	let loadCount = 0;
	const before = observerCount;
	const element = await mount({
		async loader({
			reset, cursor,
		}) {
			loadCount += 1;
			const page = reset || cursor == null ? 1 : cursor;
			return {
				items: pages[page - 1] ?? [],
				nextCursor: page + 1,
				hasMore: page < pages.length,
			};
		},
		renderRow: rowMarkup,
		pagingStyle: 'button',
		showBar: false,
	});
	assert.equal(observerCount, before, 'button mode arms NO IntersectionObserver (no scroll auto-load)');
	assert.equal(rowCount(element), 2, 'initial load = page 1 only');
	assert.equal(loadCount, 1, 'button mode does not auto-fill the viewport');
	const root = element.shadowRoot;
	assert.equal(root.querySelector('.collection-loadmore') === null, false, 'LOAD MORE in the DOM while a next page exists');
	assert.equal(root.querySelector('.collection-end') === null, true, 'no end-of-results marker while more remains');
	assert.equal(root.querySelector('.collection-loading-more') === null, true, 'no loading block while idle');
	element.handleLoadMore();
	await settle();
	assert.equal(rowCount(element), 3, 'manual load-more appended page 2');
	assert.equal(root.querySelector('.collection-loadmore') === null, true, 'LOAD MORE leaves once exhausted');
	assert.equal(root.querySelector('.collection-end') === null, false, 'end-of-results marker in the DOM when no more pages');
	assert.equal(root.querySelector('.collection-end').getAttribute('aria-hidden'), 'true', 'the marker is silent: the live region carries its words');
	assert.equal(root.querySelector('.collection-end').hasAttribute('aria-live'), false);
	element.remove();
});
test('one visually hidden live region is always in the DOM, and its words follow loading, nothing, then the end', async () => {
	let release = null;
	const element = await mount({
		async loader({
			reset, cursor,
		}) {
			const page = reset || cursor == null ? 1 : cursor;
			if (page > 1) {
				await new Promise((resolve) => {
					release = resolve;
				});
			}
			return {
				items: [
					{
						id: `p${page}`,
						label: `P${page}`,
					},
				],
				nextCursor: page + 1,
				hasMore: page < 2,
			};
		},
		renderRow: rowMarkup,
		pagingStyle: 'button',
		showBar: false,
	});
	const root = element.shadowRoot;
	function live() {
		return root.querySelectorAll('[aria-live]');
	}
	assert.equal(live().length, 1, 'one live region, with the load-more button showing');
	assert.equal(live()[0].classList.contains('visually-hidden'), true, 'the live region is visually hidden');
	assert.equal(live()[0].getAttribute('aria-live'), 'polite');
	assert.equal(live()[0].getAttribute('aria-atomic'), 'true');
	assert.equal(live()[0].textContent.trim(), '', 'nothing to say while idle');
	assert.equal(root.querySelector('.collection-loadmore') === null, false);
	element.handleLoadMore();
	await settle();
	assert.equal(live().length, 1, 'still the one live region while loading');
	assert.equal(live()[0].textContent.trim(), 'Loading', 'the loading words while more items load');
	assert.equal(root.querySelector('.collection-loading-more') === null, false, 'the loading block is in the DOM while loading');
	assert.equal(root.querySelector('.collection-loading-more').getAttribute('aria-hidden'), 'true');
	assert.equal(root.querySelector('.collection-loading-more').hasAttribute('aria-live'), false);
	assert.equal(root.querySelector('.collection-loadmore') === null, true, 'LOAD MORE leaves while loading');
	release();
	await settle();
	assert.equal(live().length, 1, 'still the one live region at the end');
	assert.equal(live()[0].textContent.trim(), 'End of results', 'the end words while the end shows');
	assert.equal(root.querySelector('.collection-loading-more') === null, true, 'the loading block leaves once loaded');
	assert.equal(root.querySelector('.collection-end') === null, false, 'the end block returns in the DOM at the end');
	element.remove();
});
function pausedPages(lastPage, gate) {
	return async function loader({
		reset, cursor,
	}) {
		const page = reset || cursor == null ? 1 : cursor;
		if (page > 1) {
			await new Promise((resolve) => {
				gate.release = resolve;
			});
		}
		return {
			items: [
				{
					id: `p${page}`,
					label: `P${page}`,
				},
			],
			nextCursor: page + 1,
			hasMore: page < lastPage,
		};
	};
}
test('a Load more press that holds focus keeps it in the foot through the load, then the button takes it back', async () => {
	const gate = {
		release: null,
	};
	const element = await mount({
		loader: pausedPages(3, gate),
		renderRow: rowMarkup,
		pagingStyle: 'button',
		showBar: false,
	});
	const root = element.shadowRoot;
	const more = root.querySelector('.collection-loadmore');
	more.focus();
	assert.equal(root.activeElement === more, true, 'the button holds focus before the press');
	element.handleLoadMore();
	await settle();
	assert.equal(root.querySelector('.collection-loadmore') === null, true, 'the button is out while loading');
	assert.equal(root.activeElement === root.querySelector('.collection-loadmore-bar'), true, 'the foot holds focus through the load');
	gate.release();
	await settle();
	const back = root.querySelector('.collection-loadmore');
	assert.equal(back === null, false, 'the button returns with a next page');
	assert.equal(root.activeElement === back, true, 'the returned button takes focus back');
	element.remove();
});
test('at the end of the list the foot keeps the focus a Load more press held', async () => {
	const gate = {
		release: null,
	};
	const element = await mount({
		loader: pausedPages(2, gate),
		renderRow: rowMarkup,
		pagingStyle: 'button',
		showBar: false,
	});
	const root = element.shadowRoot;
	root.querySelector('.collection-loadmore').focus();
	element.handleLoadMore();
	await settle();
	gate.release();
	await settle();
	assert.equal(root.querySelector('.collection-loadmore') === null, true, 'no button once exhausted');
	assert.equal(root.querySelector('.collection-end') === null, false, 'the end marker shows');
	assert.equal(root.activeElement === root.querySelector('.collection-loadmore-bar'), true, 'the foot keeps focus');
	element.remove();
});
test('a load the engine starts on its own keeps the focus the button held', async () => {
	const gate = {
		release: null,
	};
	const element = await mount({
		loader: pausedPages(3, gate),
		renderRow: rowMarkup,
		pagingStyle: 'button',
		showBar: false,
	});
	const root = element.shadowRoot;
	const more = root.querySelector('.collection-loadmore');
	more.focus();
	element.collection('items').loadMore();
	await settle();
	assert.equal(root.querySelector('.collection-loadmore') === null, true, 'the button is out while the prefetch loads');
	assert.equal(root.activeElement === root.querySelector('.collection-loadmore-bar'), true, 'the foot holds focus');
	gate.release();
	await settle();
	assert.equal(root.activeElement === root.querySelector('.collection-loadmore'), true, 'the button takes focus back');
	element.remove();
});
test('a press that a prefetch follows keeps focus in the foot through both loads, then the button takes it', async () => {
	const gate = {
		release: null,
	};
	const element = await mount({
		loader: pausedPages(4, gate),
		renderRow: rowMarkup,
		pagingStyle: 'button',
		showBar: false,
	});
	const root = element.shadowRoot;
	root.querySelector('.collection-loadmore').focus();
	element.handleLoadMore();
	await settle();
	gate.release();
	for (let index = 0; index < 6; index += 1) {
		await Promise.resolve();
	}
	assert.equal(element.statusChrome().loading, false, 'the pressed load ended');
	element.collection('items').loadMore();
	await settle();
	assert.equal(root.querySelector('.collection-loadmore') === null, true, 'the prefetch keeps the button out');
	assert.equal(root.activeElement === root.querySelector('.collection-loadmore-bar'), true, 'the foot still holds focus');
	gate.release();
	await settle();
	assert.equal(root.activeElement === root.querySelector('.collection-loadmore'), true, 'the button takes focus once both loads end');
	element.remove();
});
test('a Load more press without focus moves no focus', async () => {
	const gate = {
		release: null,
	};
	const element = await mount({
		loader: pausedPages(3, gate),
		renderRow: rowMarkup,
		pagingStyle: 'button',
		showBar: false,
	});
	const root = element.shadowRoot;
	element.handleLoadMore();
	await settle();
	assert.equal(root.activeElement === null, true, 'nothing in the list takes focus while loading');
	gate.release();
	await settle();
	assert.equal(root.activeElement === null, true, 'nor after the load');
	element.remove();
});
test('the count is in the DOM only while showCount allows it, and the empty foot collapses on presence', async () => {
	const element = await mount({
		items: [
			{
				id: 'a',
				label: 'A',
			},
		],
		renderRow: rowMarkup,
	});
	const root = element.shadowRoot;
	assert.equal(root.querySelector('.collection-num') === null, false, 'a local list shows its count by default');
	element.state.showCount = false;
	await settle();
	assert.equal(root.querySelector('.collection-num') === null, true, 'the count leaves with showCount off');
	element.state.showCount = true;
	await settle();
	assert.equal(root.querySelector('.collection-num') === null, false, 'the count returns with showCount on');
	element.remove();
	assert.equal(COLLECTION_CSS.includes('.collection-loadmore-bar:not(:has(> *))'), true, 'the empty foot collapses when none of its parts is in the DOM');
	assert.equal(COLLECTION_CSS.includes(':has(> :not([hidden]))'), false);
});
test('with no load-more foot the live region is still there and says nothing', async () => {
	const element = await mount({
		items: [
			{
				id: 'a',
				label: 'A',
			},
		],
		renderRow: rowMarkup,
		showBar: false,
	});
	const live = element.shadowRoot.querySelectorAll('[aria-live]');
	assert.equal(live.length, 1);
	assert.equal(live[0].textContent.trim(), '');
	assert.equal(element.shadowRoot.querySelector('.collection-loadmore-bar') === null, true, 'a static list builds no foot');
	element.remove();
});
function buttonText(button) {
	return button.state.text;
}
test('every control in the shell is a house button', async () => {
	const pages = [
		[
			{
				id: 'a',
				label: 'A',
			},
			{
				id: 'b',
				label: 'B',
			},
		],
		[
			{
				id: 'c',
				label: 'C',
			},
		],
	];
	const element = await mount({
		async loader({
			reset, cursor,
		}) {
			const page = reset || cursor == null ? 1 : cursor;
			return {
				items: pages[page - 1] ?? [],
				nextCursor: page + 1,
				hasMore: page < pages.length,
			};
		},
		renderRow: rowMarkup,
		pagingStyle: 'loadmore',
	});
	const root = element.shadowRoot;
	assert.equal(root.querySelector('button') === null, true, 'no native button is left in the shell');
	const controls = [...root.querySelectorAll('.collection-controls ui-button')];
	assert.equal(controls.length, 2);
	assert.equal(controls[0].state.variant, 'outline');
	assert.equal(controls[0].state.tone, 'muted');
	assert.equal(controls[0].state.size, 'xs');
	assert.equal(controls[0].state.text, 'Paged', 'the toggle names the other paging style');
	assert.equal(controls[0].state.leadicon, 'layout-grid');
	assert.equal(controls[1].state.text, 'Refresh');
	assert.equal(controls[1].state.leadicon, 'refresh-cw');
	assert.equal(root.querySelectorAll('.collection-pager').length, 0, 'the load-more style builds no pager');
	const more = root.querySelector('.collection-loadmore');
	assert.equal(more.localName, 'ui-button');
	assert.equal(more.state.text, 'Load more');
	assert.equal(more.state.variant, 'solid');
	assert.equal(more.state.tone, 'primary');
	more.click();
	await settle();
	assert.equal(rowCount(element), 3, 'a press loads the next page');
	controls[0].click();
	await settle();
	assert.equal(element.state.pagingStyle, 'paged', 'a press on the toggle switches the paging style');
	assert.equal(controls[0].state.text, 'Load more');
	const pager = [...root.querySelectorAll('.collection-pager ui-button')];
	assert.deepEqual(pager.map(buttonText), [
		'Prev',
		'Next',
	]);
	assert.equal(pager[0].state.leadicon, 'chevron-left');
	assert.equal(pager[1].state.trailicon, 'chevron-right');
	assert.equal(root.querySelectorAll('.collection-loadmore-bar').length, 0, 'the paged style builds no load-more foot');
	element.remove();
});
test('a list with no loader builds none of the paging chrome, and a loader brings it', async () => {
	const element = await mount({
		items: [
			{
				id: 'a',
				label: 'A',
			},
		],
		renderRow: rowMarkup,
	});
	const root = element.shadowRoot;
	assert.equal(rowCount(element), 1);
	assert.equal(root.querySelectorAll('ui-button').length, 0, 'no paging toggle, Refresh, pager or Load more for a list with nothing to load');
	assert.equal(root.querySelectorAll('.collection-bar').length, 1, 'the bar still shows the count');
	element.state.loader = onePage([
		{
			id: 'a',
			label: 'A',
		},
	]);
	await settle();
	assert.equal(root.querySelectorAll('.collection-controls ui-button').length, 2);
	assert.equal(root.querySelectorAll('.collection-loadmore-bar').length, 1);
	element.remove();
});
test('a static list with items and no loader arms no observer, and a later loader arms one', async () => {
	const before = observerCount;
	const element = await mount({
		items: [
			{
				id: 'a',
				label: 'A',
			},
		],
		renderRow: rowMarkup,
		showBar: false,
	});
	assert.equal(rowCount(element), 1, 'seeded items render');
	assert.equal(observerCount, before, 'a static list arms no IntersectionObserver');
	element.state.loader = onePage([
		{
			id: 'a',
			label: 'A',
		},
	]);
	await settle();
	assert.equal(observerCount, before + 1, 'a loader that arrives later arms one sentinel observer');
	element.remove();
});
test('the load more tokens reach the house button and no rule repaints one', () => {
	assert.equal(COLLECTION_CSS.includes('--button-primary-color: var(--collection-loadmore-foreground)'), true);
	assert.equal(COLLECTION_CSS.includes('--button-primary-bg: var(--collection-loadmore-bg)'), true);
	assert.equal(COLLECTION_CSS.includes('--button-primary-hover-color: var(--collection-loadmore-hover-foreground)'), true);
	assert.equal(COLLECTION_CSS.includes('.collection-button {'), false);
	assert.equal(COLLECTION_CSS.includes('::part('), false);
});
/*
 * Host → collection control channel. The host emits COLLECTION_EVENT on ITSELF
 * and the mounted <ui-collection> reacts, because the collection listens on its
 * parent host rather than the host reaching in through a ref. These tests mount
 * a real host component so `parentComponent` resolves (the `mount` helper above
 * appends straight to body, where there is no host to listen on).
 */
let hostSeq = 0;
let hostLoadCount = 0;
const PAGED_ITEMS = [
	{
		id: 'a',
		label: 'A',
	},
	{
		id: 'b',
		label: 'B',
	},
];
async function hostLoader({
	reset, cursor,
}) {
	hostLoadCount += 1;
	const page = reset ? 1 : (cursor ?? 1);
	return {
		items: PAGED_ITEMS,
		nextCursor: page < 3 ? page + 1 : null,
		hasMore: page < 3,
		totalCount: 6,
	};
}
async function mountHost(pagingStyle) {
	const tag = `uc-host-${hostSeq++}`;
	class CollectionHost extends WebComponent {
		listConfig = {
			loader: hostLoader,
			renderRow: rowMarkup,
			pagingStyle,
			showBar: false,
			// Host-channel tests are not about virtualization — pin off so a
			// zero-geometry happy-dom viewport does not empty the window.
			virtual: false,
		};
		render() {
			this.html`<ui-collection .state=${this.listConfig} #list></ui-collection>`;
		}
	}
	customElements.define(tag, CollectionHost);
	const host = document.createElement(tag);
	document.body.append(host);
	await host.pendingConnect;
	await host.lifecycle.whenRendered;
	await settle();
	return host;
}
test('visiblePageFor: cumulative window maps index → page; goto mid-list uses base page', () => {
	// Loaded pages 1..4 (80 items), status.page = 4
	assert.equal(visiblePageFor(0, 20, 4, 80), 1);
	assert.equal(visiblePageFor(19, 20, 4, 80), 1);
	assert.equal(visiblePageFor(20, 20, 4, 80), 2);
	assert.equal(visiblePageFor(45, 20, 4, 80), 3);
	assert.equal(visiblePageFor(79, 20, 4, 80), 4);
	// goto page 4 only (20 items), status.page = 4
	assert.equal(visiblePageFor(0, 20, 4, 20), 4);
	assert.equal(visiblePageFor(15, 20, 4, 20), 4);
	// goto 4 then loadMore to 5 (40 items)
	assert.equal(visiblePageFor(0, 20, 5, 40), 4);
	assert.equal(visiblePageFor(25, 20, 5, 40), 5);
	// no pageSize → loaded page
	assert.equal(visiblePageFor(50, 0, 7, 100), 7);
});
test('syncUrl with pageSize follows virtual window index, not only peak loaded page', async () => {
	const pages = [];
	const element = await mount({
		virtual: false,
		pageSize: 10,
		pageHref(page) {
			pages.push(page);
			return `/list/page/${page}/`;
		},
		async loader() {
			const items = [];
			for (let index = 0; index < 30; index++) {
				items.push({
					id: `i${index}`,
					label: String(index),
				});
			}
			return {
				items,
				nextCursor: null,
				hasMore: false,
			};
		},
		renderRow: rowMarkup,
		keyFn: idKey,
		showBar: false,
		pagingStyle: 'loadmore',
	});
	// Force status to look like 3 pages loaded (engine may report page 1 for one-shot)
	element.state.itemsStatus.page = 3;
	element.urlPage = 0;
	element.syncUrl(0);
	assert.equal(element.urlPage, 1, 'top of list → page 1');
	element.syncUrl(12);
	assert.equal(element.urlPage, 2, 'index 12 / 10 → page 2');
	element.syncUrl(25);
	assert.equal(element.urlPage, 3, 'index 25 / 10 → page 3');
	element.syncUrl(25);
	assert.equal(pages.filter((page) => {
		return page === 3;
	}).length, 1, 'same page does not rewrite history twice');
	element.remove();
});
test('host emits collection:refresh — the mounted collection reloads, no ref involved', async () => {
	hostLoadCount = 0;
	const host = await mountHost('loadmore');
	assert.equal(rowCount(host.getChild('ui-collection')), 2, 'the collection rendered its first page');
	const loadsAfterMount = hostLoadCount;
	assert.ok(loadsAfterMount > 0, 'the mount auto-load ran');
	host.emit(COLLECTION_EVENT.REFRESH);
	await settle();
	assert.ok(hostLoadCount > loadsAfterMount, 'the emitted event drove a reload through the host listener');
	host.remove();
});
test('host emits collection:goToPage with a page number — the collection jumps to it', async () => {
	const host = await mountHost('paged');
	const collection = host.getChild('ui-collection');
	assert.equal(collection.state.itemsStatus.page, 1, 'starts on page 1');
	host.emit(COLLECTION_EVENT.GO_TO_PAGE, 3);
	await settle();
	assert.equal(collection.state.itemsStatus.page, 3, 'the page number rode the event detail');
	host.remove();
});
test('the collection stops listening once disconnected — a later host emit is inert', async () => {
	const host = await mountHost('loadmore');
	const collection = host.getChild('ui-collection');
	collection.remove();
	await settle();
	const loadsAfterRemoval = hostLoadCount;
	host.emit(COLLECTION_EVENT.REFRESH);
	await settle();
	assert.equal(hostLoadCount, loadsAfterRemoval, 'a disconnected collection released its host listener');
	host.remove();
});
test('reorder mutates the SOURCE array under virtual:true — off-window items stay in the source, not the DOM', async () => {
	const items = [];
	for (let index = 0; index < 40; index += 1) {
		items.push({
			id: `r${index}`,
			label: `Row ${index}`,
		});
	}
	const element = await mount({
		virtual: true,
		estimatedHeight: 24,
		tableMaxHeight: '120px',
		reorder: true,
		loader: onePage(items),
		renderRow: rowMarkup,
		keyFn: idKey,
		showBar: false,
		pagingStyle: 'loadmore',
	});
	const source = element.state.items;
	assert.equal(source.length, 40, 'source holds the full loader page');
	const mounted = rowCount(element);
	assert.ok(mounted > 0 && mounted < 40, `window mounted ${mounted} of 40 — need an off-window item`);
	assert.equal(source[39].id, 'r39', 'last item starts off-window in the source');
	assert.equal(element.moveItem(0, 35, false), true);
	assert.equal(element.state.items[0].id, 'r1');
	assert.equal(element.state.items[35].id, 'r0', 'moved onto an off-window source index');
	assert.equal(element.state.items[39].id, 'r39', 'the off-window tail stayed in the SOURCE array');
	const ids = element.state.items.map((item) => {
		return item.id;
	});
	assert.equal(ids.length, 40);
	assert.equal(new Set(ids).size, 40, 'no item dropped from the source');
	element.remove();
});
test('resolveDragIndex adds the virtual windowStart — never a window-relative index', async () => {
	const element = await mount({
		virtual: true,
		estimatedHeight: 24,
		loader: onePage([
			{
				id: 'a',
				label: 'A',
			},
		]),
		renderRow: rowMarkup,
		showBar: false,
		reorder: true,
	});
	const controller = element.virtualController();
	assert.ok(controller, 'virtual list installs a window');
	controller.windowStart = 10;
	controller.windowEnd = 13;
	element.restSlotMids = function restSlotMids() {
		return [
			50, 150, 250,
		];
	};
	element.drag.dragIndex = 12;
	assert.equal(element.resolveDragIndex({
		clientY: 10,
	}), 10, 'above the dragged slot passes back to the window start');
	assert.equal(element.resolveDragIndex({
		clientY: 80,
	}), 11, 'between the first two rest centres');
	assert.equal(element.resolveDragIndex({
		clientY: 160,
	}), 12, 'short of the dragged slot\'s rest centre');
	element.drag.dragIndex = 11;
	assert.equal(element.resolveDragIndex({
		clientY: 151,
	}), 11, 'a pixel past its own centre keeps the slot');
	assert.equal(element.resolveDragIndex({
		clientY: 251,
	}), 12, 'past the next centre takes that slot');
	element.drag.dragIndex = 20;
	assert.equal(element.resolveDragIndex({
		clientY: 160,
	}), 12, 'a row outside the window uses the pointer against the rest centres');
	element.remove();
});
test('selectable and reorder together: default rows paint checkbox and grip; checking does not reorder source', async () => {
	const items = [
		{
			id: 'a',
			label: 'A',
			checked: false,
		},
		{
			id: 'b',
			label: 'B',
			checked: false,
		},
		{
			id: 'c',
			label: 'C',
			checked: false,
		},
	];
	const element = await mount({
		selectable: true,
		reorder: true,
		showBar: false,
		loader: onePage(items),
	});
	assert.equal(element.hasAttribute('data-selectable'), true);
	assert.equal(element.hasAttribute('data-reorder'), true);
	const rows = element.shadowRoot.querySelectorAll('ui-item');
	assert.equal(rows.length, 3, 'all three default rows mounted');
	const first = rows[0];
	assert.equal(first.shadowRoot.querySelector('ui-checkbox') instanceof HTMLElement, true, 'checkbox paints');
	assert.equal(first.shadowRoot.querySelector('.item-grip') instanceof HTMLElement, true, 'grip paints');
	assert.equal(first.getAttribute('data-control-position'), 'start');
	assert.equal(Object.hasOwn(element.state.items[0], 'dragHandle'), false);
	assert.equal(Object.hasOwn(element.state.items[0], 'control'), false);
	assert.equal(Object.hasOwn(element.state.items[0], 'heading'), false);
	const seen = [];
	element.addEventListener('collection-item:change', (domEvent) => {
		seen.push(domEvent.detail?.data);
	});
	first.shadowRoot.querySelector('.item').dispatchEvent(new Event('click', {
		bubbles: true,
		composed: true,
	}));
	await settle();
	assert.equal(element.state.items[0].id, 'a');
	assert.equal(element.state.items[1].id, 'b');
	assert.equal(element.state.items[2].id, 'c');
	assert.equal(element.state.items[0].checked, true, 'the clicked row is checked');
	assert.equal(element.state.items[1].checked, false);
	assert.equal(seen.length, 1);
	assert.equal(seen[0].id, 'a');
	assert.equal(seen[0].checked, true);
	assert.equal(seen[0].item.label, 'A');
	assert.equal(first.hasAttribute('data-checked'), true);
	element.remove();
});
test('selectable and reorder together: moving a checked row keeps its checked flag', async () => {
	const items = [
		{
			id: 'a',
			label: 'A',
			checked: true,
		},
		{
			id: 'b',
			label: 'B',
			checked: false,
		},
		{
			id: 'c',
			label: 'C',
			checked: false,
		},
	];
	const element = await mount({
		selectable: true,
		reorder: true,
		showBar: false,
		loader: onePage(items),
	});
	assert.equal(element.moveItem(0, 2, false), true);
	assert.equal(element.state.items[0].id, 'b');
	assert.equal(element.state.items[2].id, 'a');
	assert.equal(element.state.items[2].checked, true, 'checked rode with the moved item');
	assert.equal(element.state.items[0].checked, false);
	element.remove();
});
test('an item selectable:false hides that checkbox while the collection stays selectable', async () => {
	const items = [
		{
			id: 'a',
			label: 'A',
			selectable: false,
		},
		{
			id: 'b',
			label: 'B',
		},
	];
	const element = await mount({
		selectable: true,
		showBar: false,
		loader: onePage(items),
	});
	const rows = element.shadowRoot.querySelectorAll('ui-item');
	assert.equal(rows[0].shadowRoot.querySelector('ui-checkbox'), null);
	assert.equal(rows[1].shadowRoot.querySelector('ui-checkbox') instanceof HTMLElement, true);
	assert.equal(Object.hasOwn(element.state.items[1], 'control'), false);
	element.remove();
});
test('a host selectable write paints the checkbox without copying the flag onto items', async () => {
	const items = [
		{
			id: 'a',
			label: 'Alpha',
			description: 'Detail',
		},
	];
	const element = await mount({
		selectable: false,
		reorder: false,
		showBar: false,
		loader: onePage(items),
	});
	const row = element.shadowRoot.querySelector('ui-item');
	assert.equal(row.shadowRoot.querySelector('ui-checkbox'), null);
	assert.equal(row.shadowRoot.querySelector('.item-title').textContent.trim(), 'Alpha');
	assert.match(row.shadowRoot.querySelector('.item-description').textContent, /Detail/);
	element.state.selectable = true;
	element.state.reorder = true;
	await settle();
	assert.equal(row.shadowRoot.querySelector('ui-checkbox') instanceof HTMLElement, true);
	assert.equal(row.shadowRoot.querySelector('.item-grip') instanceof HTMLElement, true);
	assert.equal(Object.hasOwn(element.state.items[0], 'control'), false);
	assert.equal(Object.hasOwn(element.state.items[0], 'dragHandle'), false);
	assert.equal(element.state.items[0].label, 'Alpha');
	element.remove();
});
test('checkboxPosition end places the check on the end edge', async () => {
	const element = await mount({
		selectable: true,
		checkboxPosition: 'end',
		showBar: false,
		loader: onePage([
			{
				id: 'a',
				label: 'A',
			},
		]),
	});
	const row = element.shadowRoot.querySelector('ui-item');
	assert.equal(element.getAttribute('data-checkbox-position'), 'end');
	assert.equal(row.getAttribute('data-control-position'), 'end');
	assert.equal(Object.hasOwn(element.state.items[0], 'controlPosition'), false);
	element.remove();
});
test('wholesale this.state = {…} before append still mounts rows (replaceState)', async () => {
	const items = [
		{
			id: 'a',
			label: 'Alpha',
		},
	];
	const element = document.createElement('ui-collection');
	element.state = {
		virtual: false,
		showBar: false,
		pagingStyle: 'button',
		loader: onePage(items),
		renderRow: rowMarkup,
		keyFn: idKey,
	};
	document.body.append(element);
	await element.pendingConnect;
	await settle();
	assert.equal(element.lastFrameworkError, undefined);
	assert.ok(element.shadowRoot.querySelector('.collection-shell'), 'collection chrome mounted');
	assert.equal(rowCount(element), 1);
	const second = [
		{
			id: 'b',
			label: 'Beta',
		},
	];
	element.state = {
		virtual: false,
		showBar: false,
		pagingStyle: 'button',
		loader: onePage(second),
		renderRow: rowMarkup,
		keyFn: idKey,
	};
	await settle();
	assert.equal(element.lastFrameworkError, undefined, 'second replace after mount must not throw');
	assert.ok(element.shadowRoot.querySelector('.collection-shell'), 'chrome still mounted after second replace');
	assert.equal(rowCount(element), 1);
	element.remove();
});
test('pre-append this.state = { items } renders those items (no loader)', async () => {
	const items = [
		{
			id: 'a',
			label: 'Alpha',
		},
		{
			id: 'b',
			label: 'Beta',
		},
		{
			id: 'c',
			label: 'Gamma',
		},
	];
	const element = document.createElement('ui-collection');
	element.state = {
		virtual: false,
		showBar: false,
		pagingStyle: 'button',
		items,
		renderRow: rowMarkup,
		keyFn: idKey,
	};
	document.body.append(element);
	await element.pendingConnect;
	await settle();
	assert.equal(element.lastFrameworkError, undefined);
	assert.equal(element.state.items.length, items.length, 'seeded items must survive attach/start');
	assert.equal(rowCount(element), items.length);
	element.remove();
});
test('listbox default OFF: collection-rows has no listbox role', async () => {
	const items = [
		{
			id: 'a',
			label: 'Alpha',
		},
	];
	const element = await mount({
		showBar: false,
		pagingStyle: 'button',
		loader: onePage(items),
		renderRow: rowMarkup,
		keyFn: idKey,
	});
	const rows = element.shadowRoot.querySelector('.collection-rows');
	assert.equal(rows.getAttribute('role'), null);
	assert.equal(element.getAttribute('role'), null);
	element.remove();
});
test('listbox true: collection-rows is the listbox, the host is not', async () => {
	const items = [
		{
			id: 'a',
			label: 'Alpha',
		},
	];
	const element = await mount({
		showBar: false,
		pagingStyle: 'button',
		listbox: true,
		listboxLabel: 'Commands',
		activeId: 'cmd-opt-a',
		loader: onePage(items),
		renderRow: rowMarkup,
		keyFn: idKey,
	});
	const rows = element.shadowRoot.querySelector('.collection-rows');
	assert.equal(rows.getAttribute('role'), 'listbox');
	assert.equal(rows.getAttribute('aria-label'), 'Commands');
	assert.equal(rows.getAttribute('aria-activedescendant'), 'cmd-opt-a');
	assert.equal(element.getAttribute('role'), null, 'host must not declare listbox — hosting a shadow is not ancestor scope');
	element.remove();
});
/*
 * LAYOUT. ui-collection owns FEATURES — filtering, paging, load-more, virtual
 * scroll, selection, reorder — not structure. These pin that separation: the
 * arrangement is the caller's choice, and the chrome the component used to
 * impose on every consumer is gone.
 */
function rowsBox(element) {
	return element.shadowRoot.querySelector('.collection-rows');
}
test('the default layout is a single-column list', async () => {
	const element = await mount({
		items: onePage([]),
	});
	assert.equal(rowsBox(element).getAttribute('data-layout'), 'list');
	element.remove();
});
test('grid and masonry reach the stylesheet as data-layout', async () => {
	for (const layout of ['grid', 'masonry']) {
		const element = await mount({
			items: onePage([]),
			layout,
		});
		assert.equal(rowsBox(element).getAttribute('data-layout'), layout);
		element.remove();
	}
});
test('an unknown layout falls back to list rather than passing through', async () => {
	const element = await mount({
		items: onePage([]),
		layout: 'spiral',
	});
	assert.equal(rowsBox(element).getAttribute('data-layout'), 'list', 'nothing styles data-layout="spiral"');
	element.remove();
});
test('a list, a grid, tiles and masonry use the virtual window', async () => {
	/*
	 * A list sums row heights into padding and masonry packs its cards through
	 * the masonry window. A grid and a tiles face window whole rows: a row is as
	 * tall as its tallest cell, and the column count is the auto-fill track count.
	 */
	const list = await mount({
		items: onePage([]),
		virtual: true,
	});
	assert.equal(list.canVirtualize(), true, 'a list still virtualises');
	assert.equal('layout' in list.rowListOptions().virtual, false, 'a list is the plain window');
	list.remove();
	for (const layout of ['grid', 'tiles']) {
		const grid = await mount({
			items: onePage([]),
			virtual: true,
			layout,
		});
		assert.equal(grid.canVirtualize(), true, `${layout} windows whole rows`);
		assert.equal(grid.rowListOptions().virtual.layout, 'grid');
		assert.equal(rowsBox(grid).hasAttribute('data-packed'), false, `${layout} is not packed in columns`);
		grid.remove();
	}
	const masonry = await mount({
		items: onePage([]),
		virtual: true,
		layout: 'masonry',
	});
	assert.equal(masonry.canVirtualize(), true, 'masonry has its own window');
	assert.equal(rowsBox(masonry).hasAttribute('data-packed'), true, 'the sheet hands the cards to the window');
	const options = masonry.rowListOptions();
	assert.equal(options.virtual.layout, 'masonry');
	assert.equal(options.virtual.estimatedHeight, 240, 'a card seed, not a list row');
	masonry.remove();
	const unpacked = await mount({
		items: onePage([]),
		virtual: false,
		layout: 'masonry',
	});
	assert.equal(rowsBox(unpacked).hasAttribute('data-packed'), false, 'virtual false keeps the dense grid');
	assert.equal('virtual' in unpacked.rowListOptions(), false);
	unpacked.remove();
});
test('motion reaches the row list in any layout; null moves all but a log and a reorder list, and false keeps them still', async () => {
	const list = await mount({
		items: onePage([]),
	});
	assert.equal(list.rowListOptions().motion, true, 'a list moves by default: a sort, a filter and a new page animate');
	list.remove();
	const log = await mount({
		items: onePage([]),
		anchor: 'end',
	});
	assert.equal('motion' in log.rowListOptions(), false, 'a log is still by default: its older page is held in place');
	log.remove();
	const reorder = await mount({
		items: onePage([]),
		reorder: true,
	});
	assert.equal('motion' in reorder.rowListOptions(), false, 'a reorder list is still by default: the drag flies its rows');
	reorder.remove();
	const moving = await mount({
		items: onePage([]),
		motion: {
			enter: 'fade-in-up',
			leave: 'fade-out',
		},
	});
	assert.deepEqual({
		...moving.rowListOptions().motion,
	}, {
		enter: 'fade-in-up',
		leave: 'fade-out',
	});
	moving.remove();
	const flat = await mount({
		items: onePage([]),
		virtual: false,
		motion: true,
	});
	assert.equal(flat.rowListOptions().motion, true, 'motion does not need the window');
	flat.remove();
	for (const layout of [
		'tiles', 'grid', 'masonry',
	]) {
		const windowed = await mount({
			items: onePage([]),
			virtual: true,
			layout,
		});
		assert.equal(windowed.rowListOptions().motion, true, `windowed ${layout} move by default`);
		windowed.remove();
	}
	const unwindowed = await mount({
		items: onePage([]),
		virtual: false,
		layout: 'tiles',
	});
	assert.equal(unwindowed.rowListOptions().motion, true, 'tiles with the window off move by default too');
	unwindowed.remove();
	const stillTiles = await mount({
		items: onePage([]),
		virtual: true,
		layout: 'tiles',
		motion: false,
	});
	assert.equal('motion' in stillTiles.rowListOptions(), false, 'false keeps windowed tiles still');
	stillTiles.remove();
});
test('a bounded table is the window scroll root, answered once the list is attached', async () => {
	const bounded = await mount({
		items: onePage([]),
		virtual: true,
		tableMaxHeight: '10rem',
	});
	const options = bounded.rowListOptions();
	assert.equal(options.virtual.scrollRoot, bounded.tableScrollRoot);
	assert.equal(bounded.tableScrollRoot() === bounded.refs.pl_table, true);
	bounded.remove();
	const unbounded = await mount({
		items: onePage([]),
	});
	assert.equal(unbounded.tableScrollRoot(), null, 'an unbounded table scrolls with the page');
	unbounded.remove();
});
test('virtual: false still wins on a list layout', async () => {
	const element = await mount({
		items: onePage([]),
		virtual: false,
	});
	assert.equal(element.canVirtualize(), false);
	element.remove();
});
function searchFilters() {
	return [
		{
			key: 'q',
			label: 'Search',
			/* eslint-disable-next-line no-restricted-syntax -- descriptor kind, matches ui-filter-bar-item */
			type: 'search',
			placeholder: 'filter…',
		},
	];
}
const FILTER_ITEMS = [
	{
		id: 'a',
		label: 'Alpha',
		tag: 'in',
	},
	{
		id: 'b',
		label: 'Beta',
		tag: 'out',
	},
	{
		id: 'c',
		label: 'Alpine',
		tag: 'in',
	},
];
function keepByQuery(item, arg) {
	if (!arg) {
		return true;
	}
	const query = String(arg.q || '').trim().toLowerCase();
	if (!query) {
		return true;
	}
	return String(item.label).toLowerCase().includes(query);
}
function collectionFilterBar(element) {
	return element.shadowRoot.querySelector('ui-filter-bar');
}
function collectionSearchInput(element) {
	const bar = collectionFilterBar(element);
	if (!bar) {
		return null;
	}
	const items = bar.shadowRoot.querySelectorAll('ui-filter-bar-item');
	const itemCount = items.length;
	for (let index = 0; index < itemCount; index += 1) {
		const item = items[index];
		if (item.state.type === 'search') {
			return item.shadowRoot.querySelector('ui-search-input')
				?.shadowRoot.querySelector('ui-input')
				?.shadowRoot.querySelector('input') ?? null;
		}
	}
	return null;
}
test('filters: [] (default) renders no ui-filter-bar — existing collections unchanged', async () => {
	const element = await mount({
		loader: onePage(FILTER_ITEMS),
		renderRow: rowMarkup,
		showBar: true,
		pagingStyle: 'button',
	});
	assert.equal(collectionFilterBar(element), null, 'empty filters must not mount a bar');
	assert.equal(element.shadowRoot.querySelector('.collection-filters'), null);
	element.remove();
});
test('filters: [] leaves slot=controls alone — no second bar beside slotted chrome', async () => {
	const element = await mount({
		loader: onePage([]),
		renderRow: rowMarkup,
		showBar: true,
		pagingStyle: 'button',
	});
	const extra = document.createElement('button');
	extra.slot = 'controls';
	extra.textContent = 'Custom';
	element.append(extra);
	await settle();
	assert.equal(collectionFilterBar(element), null);
	const slot = element.shadowRoot.querySelector('slot[name="controls"]');
	assert.ok(slot, 'named controls slot stays');
	const assigned = slot.assignedNodes();
	assert.equal(assigned.length, 1);
	assert.equal(assigned[0], extra);
	element.remove();
});
test('a non-empty filters array mounts ui-filter-bar and drives filterArg', async () => {
	const element = await mount({
		items: FILTER_ITEMS,
		renderRow: rowMarkup,
		filter: keepByQuery,
		filters: searchFilters(),
		showBar: false,
		pagingStyle: 'button',
	});
	assert.ok(collectionFilterBar(element), 'non-empty filters mounts the bar');
	assert.equal(rowCount(element), 3, 'unfiltered seed paints every row');
	const native = collectionSearchInput(element);
	assert.ok(native, 'search descriptor mounts a native input');
	native.value = 'alp';
	native.dispatchEvent(new Event('input', {
		bubbles: true,
		composed: true,
	}));
	await settle();
	assert.equal(element.state.filterArg.q, 'alp', 'bar writes filterArg');
	assert.equal(rowCount(element), 2, 'bar change re-filters rows');
	element.remove();
});
test('external filterArg write wins over the built-in bar for the engine', async () => {
	const element = await mount({
		items: FILTER_ITEMS,
		renderRow: rowMarkup,
		filter: keepByQuery,
		filters: searchFilters(),
		filterArg: {
			q: 'alp',
		},
		showBar: false,
		pagingStyle: 'button',
	});
	assert.equal(rowCount(element), 2, 'seeded filterArg narrows before any bar input');
	element.state.filterArg = {
		q: '',
	};
	await settle();
	assert.equal(rowCount(element), 3, 'external write re-filters even with a bar mounted');
	assert.ok(collectionFilterBar(element), 'bar stays mounted — chrome is not a controlled mirror');
	element.remove();
});
test('showBar: false still shows built-in filter chrome when filters is set', async () => {
	const element = await mount({
		items: FILTER_ITEMS,
		renderRow: rowMarkup,
		filter: keepByQuery,
		filters: searchFilters(),
		showBar: false,
		pagingStyle: 'button',
	});
	assert.ok(collectionFilterBar(element), 'filter chrome is independent of showBar');
	assert.equal(element.shadowRoot.querySelectorAll('.collection-bar').length, 0, 'the meta bar is still not built');
	element.remove();
});
class ProbeValueRow extends WebComponent {
	static state = {
		id: '',
		value: '',
	};
	render() {
		this.html`<span class="probe-value">${this.state.value}</span>`;
	}
}
if (!customElements.get('probe-value-row')) {
	customElements.define('probe-value-row', ProbeValueRow);
}
function distinctItem() {
	return {
		id: 'id-1',
		key: 'key-1',
		value: 'value-1',
		label: 'Alpha',
	};
}
function flagKeys(row) {
	return {
		heading: Object.hasOwn(row.state, 'heading'),
		size: Object.hasOwn(row.state, 'size'),
		control: Object.hasOwn(row.state, 'control'),
		controlPosition: Object.hasOwn(row.state, 'controlPosition'),
		dragHandle: Object.hasOwn(row.state, 'dragHandle'),
	};
}
test('a custom component row keeps its own value and receives no ui-item flags', async () => {
	const item = distinctItem();
	const element = await mount({
		items: [item],
		renderRow: ProbeValueRow,
		selectable: true,
		reorder: true,
	});
	const row = element.shadowRoot.querySelector('probe-value-row');
	assert.ok(row, 'custom row mounted');
	assert.equal(row.state.value, item.value);
	assert.equal(row.state.id, item.id);
	assert.deepEqual(flagKeys(row), {
		heading: false,
		size: false,
		control: false,
		controlPosition: false,
		dragHandle: false,
	});
	element.remove();
});
test('a light-row renderer receives the source item', async () => {
	const item = distinctItem();
	let seen = null;
	function paintSource(row) {
		seen = row;
		return componentHTML`<div class="tst-row" data-id=${row.id}>${row.label}</div>`;
	}
	const element = await mount({
		items: [item],
		renderRow: paintSource,
		selectable: true,
		reorder: true,
	});
	assert.equal(seen, item);
	assert.equal(rowCount(element), 1);
	element.remove();
});
test('a live renderRow swap does not remount or restamp flags', async () => {
	const item = distinctItem();
	const element = await mount({
		items: [item],
		selectable: true,
		reorder: true,
	});
	const host = element.shadowRoot.querySelector('ui-item');
	assert.equal(host.state.value, item.id);
	assert.equal(host.state.heading, item.label);
	assert.equal(host.state.size, 'sm');
	assert.equal(host.state.control, 'check');
	assert.equal(host.state.dragHandle, true);
	/*
	 * The list keeps the renderer it was installed with, and the collection reads
	 * the row kind only while no list is installed, so neither write rebuilds the
	 * row, clears its flags or changes the kind: the ui-item rows on screen keep
	 * their ui-item flags, and a custom row never takes them.
	 */
	const drawnKind = element.rowKind;
	assert.equal(drawnKind.name, 'UIItem', 'the default rows are ui-item');
	element.state.renderRow = ProbeValueRow;
	await settle();
	assert.equal(element.shadowRoot.querySelector('ui-item'), host);
	assert.equal(element.shadowRoot.querySelector('probe-value-row'), null);
	assert.equal(element.rowKind === drawnKind, true, 'the rows keep the kind they were drawn with');
	assert.equal(element.rowState(item).heading, item.label, 'the ui-item rows keep their flags');
	assert.equal(host.state.heading, item.label);
	assert.equal(host.state.size, 'sm');
	assert.equal(host.state.control, 'check');
	assert.equal(host.state.dragHandle, true);
	element.state.renderRow = null;
	await settle();
	assert.equal(element.state.renderRow, null);
	assert.equal(element.rowKind === drawnKind, true);
	assert.equal(element.rowState(item).heading, item.label);
	assert.equal(element.shadowRoot.querySelector('ui-item'), host);
	assert.equal(host.state.value, item.id);
	element.remove();
	const custom = await mount({
		items: [item],
		renderRow: ProbeValueRow,
		selectable: true,
		reorder: true,
	});
	const probe = custom.shadowRoot.querySelector('probe-value-row');
	assert.equal(probe.state.value, item.value);
	assert.deepEqual(flagKeys(probe), {
		heading: false,
		size: false,
		control: false,
		controlPosition: false,
		dragHandle: false,
	});
	custom.state.renderRow = null;
	await settle();
	assert.equal(custom.state.renderRow, null);
	assert.equal(custom.rowKind, ProbeValueRow);
	assert.equal(custom.rowState(item), null);
	assert.equal(custom.shadowRoot.querySelector('probe-value-row'), probe);
	assert.equal(custom.shadowRoot.querySelector('ui-item'), null);
	assert.equal(probe.state.value, item.value);
	assert.deepEqual(flagKeys(probe), {
		heading: false,
		size: false,
		control: false,
		controlPosition: false,
		dragHandle: false,
	});
	custom.remove();
});
/*
 * A Load more press scrolls a bounded list three rows toward the new rows and
 * stops a row short of the end: the end shows the sentinel, which would load
 * the next page, and the next, from the one press.
 */
function stubTableGeometry(table, geometry) {
	Object.defineProperty(table, 'scrollHeight', {
		configurable: true,
		value: geometry.scrollHeight,
	});
	Object.defineProperty(table, 'clientHeight', {
		configurable: true,
		value: geometry.clientHeight,
	});
	table.scrollTop = geometry.scrollTop;
}
function stubPriorBoxes(table, row, geometry) {
	Object.defineProperty(table, 'clientTop', {
		configurable: true,
		value: 0,
	});
	table.getBoundingClientRect = function tableRect() {
		return {
			top: 0,
			left: 0,
			right: 0,
			bottom: geometry.clientHeight,
			width: 0,
			height: geometry.clientHeight,
		};
	};
	row.getBoundingClientRect = function rowRect() {
		const rowTop = geometry.contentTop - table.scrollTop;
		return {
			top: rowTop,
			left: 0,
			right: 0,
			bottom: rowTop + geometry.rowHeight,
			width: 0,
			height: geometry.rowHeight,
		};
	};
}
function priorPageItems() {
	return [
		{
			id: 'a',
			label: 'Older',
		},
		{
			id: 'b',
			label: 'Kept',
		},
		{
			id: 'c',
			label: 'Newest',
		},
	];
}
function recordScrollTo(calls, options) {
	calls.push(options.top);
}
test('Load more scrolls a bounded list to the rows that arrived, short of the sentinel', async () => {
	const element = await mount({
		items: [],
		tableMaxHeight: '10rem',
		estimatedHeight: 40,
	});
	const table = element.refs.pl_table;
	const calls = [];
	table.scrollTo = function scrollToRecorder(options) {
		recordScrollTo(calls, options);
	};
	stubTableGeometry(table, {
		scrollHeight: 2000,
		clientHeight: 200,
		scrollTop: 0,
	});
	// The new rows begin at 1000; the sentinel after them is at 1480.
	element.sentinelTop = function stubLongPage() {
		return 1480;
	};
	element.revealLoadedRows(1000);
	assert.deepEqual(calls, [960], 'from the top, the first new row lands a row below the top');
	// A short page ends at 1120: showing its first row there would show the sentinel.
	element.sentinelTop = function stubShortPage() {
		return 1120;
	};
	element.revealLoadedRows(1000);
	assert.deepEqual(calls, [960, 880], 'stops a row short of where the sentinel would show');
	stubTableGeometry(table, {
		scrollHeight: 2000,
		clientHeight: 200,
		scrollTop: 1000,
	});
	element.revealLoadedRows(1000);
	assert.equal(calls.length, 2, 'already past the new rows: no scroll back up');
	element.revealLoadedRows(Number.NaN);
	assert.equal(calls.length, 2, 'no start measured: no scroll');
	element.sentinelTop = Object.getPrototypeOf(element).sentinelTop;
	element.state.tableMaxHeight = null;
	await settle();
	assert.ok(Number.isNaN(element.sentinelTop()), 'an unbounded list measures nothing');
	element.revealLoadedRows(element.sentinelTop());
	assert.equal(calls.length, 2, 'an unbounded list leaves the page where it is');
	element.remove();
});
test('anchor end puts Load earlier and the sentinel before the rows', async () => {
	const element = await mount({
		anchor: 'end',
		items: [],
		loader: onePage([
			{
				id: 'n',
				label: 'Newest',
			},
		]),
		renderRow: rowMarkup,
		showBar: false,
		tableMaxHeight: '10rem',
	});
	const shell = element.shadowRoot.querySelector('.collection-shell');
	assert.equal(shell.getAttribute('data-anchor'), 'end');
	const bar = shell.querySelector('.collection-loadmore-bar');
	const table = shell.querySelector('.collection-table');
	const barBeforeTable = bar.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING;
	assert.equal(barBeforeTable, Node.DOCUMENT_POSITION_FOLLOWING);
	const sentinel = element.refs.pl_sentinel;
	const rows = element.refs.pl_rows;
	assert.ok(sentinel, 'sentinel ref resolves from the end-anchored markup');
	const sentinelBeforeRows = sentinel.compareDocumentPosition(rows) & Node.DOCUMENT_POSITION_FOLLOWING;
	assert.equal(sentinelBeforeRows, Node.DOCUMENT_POSITION_FOLLOWING);
	assert.equal(element.shadowRoot.querySelector('.collection-end').textContent.trim(), 'Start of results');
	assert.equal(element.shadowRoot.querySelector('.collection-loadmore') === null, true, 'nothing earlier remains, so no Load earlier');
	element.remove();
	const more = await mount({
		anchor: 'end',
		items: [],
		async loader() {
			return {
				items: [
					{
						id: 'n',
						label: 'Newest',
					},
				],
				nextCursor: 2,
				hasMore: true,
			};
		},
		renderRow: rowMarkup,
		showBar: false,
		tableMaxHeight: '10rem',
	});
	const icon = more.shadowRoot.querySelector('.collection-loadmore-arrow');
	assert.equal(icon === null, false, 'the arrow is in the DOM with Load earlier');
	assert.equal(icon.state.name, 'chevron-up');
	assert.equal(more.shadowRoot.querySelector('.collection-loadmore').state.text, 'Load earlier');
	more.remove();
});
test('anchor end scrolls a bounded list to the bottom on the first page', async () => {
	const element = await mount({
		anchor: 'end',
		virtual: false,
		tableMaxHeight: '10rem',
		estimatedHeight: 40,
		loader: onePage([
			{
				id: 'a',
				label: 'Older',
			},
			{
				id: 'z',
				label: 'Newest',
			},
		]),
		renderRow: rowMarkup,
		showBar: false,
	});
	const table = element.refs.pl_table;
	stubTableGeometry(table, {
		scrollHeight: 800,
		clientHeight: 200,
		scrollTop: 0,
	});
	element.endStick.pin();
	element.followEndNow();
	assert.equal(table.scrollTop, 800);
	element.remove();
});
test('anchor end unpins on the first scroll up inside the stick threshold', async () => {
	const element = await mount({
		anchor: 'end',
		virtual: false,
		tableMaxHeight: '10rem',
		showBar: false,
	});
	const table = element.refs.pl_table;
	stubTableGeometry(table, {
		scrollHeight: 207,
		clientHeight: 162,
		scrollTop: 0,
	});
	element.settlingEnd = true;
	element.followEndNow();
	element.settlingEnd = false;
	table.scrollTop = table.scrollTop - 40;
	element.handleEndScroll();
	assert.equal(element.endStick.pinned, false, 'a 40px scroll up inside the threshold leaves the end');
	assert.equal(element.collection('items').priorArmed, true, 'leaving the newest rows arms older pages');
	element.remove();
});
test('Load earlier glides a bounded list up to the prior rows', async () => {
	const element = await mount({
		anchor: 'end',
		items: [],
		tableMaxHeight: '10rem',
		estimatedHeight: 40,
		loader: onePage(priorPageItems()),
		renderRow: rowMarkup,
		showBar: false,
	});
	// The first page's end-follow is still booking frames. A new generation drops them.
	element.settleGeneration += 1;
	element.settlingEnd = false;
	await element.nextFrame();
	const table = element.refs.pl_table;
	const added = 1;
	const row = element.list('items').at(added);
	assert.ok(row, 'the old first row is mounted');
	stubTableGeometry(table, {
		scrollHeight: 2000,
		clientHeight: 200,
		scrollTop: 1500,
	});
	// Content top 480 in a 200px box, row 40: the old first row sits one row above the bottom at 320.
	stubPriorBoxes(table, row, {
		clientHeight: 200,
		contentTop: 480,
		rowHeight: 40,
	});
	assert.equal(element.priorRowsTop(added), 320, 'the old first row lands one row above the bottom');
	const engine = element.collection('items');
	element.revealPriorRows(added);
	assert.equal(engine.paused, true, 'revealPriorRows pauses loads for the glide');
	const frameBudget = 70;
	for (let frameIndex = 0; frameIndex < frameBudget; frameIndex += 1) {
		await element.nextFrame();
		if (table.scrollTop === 320 && engine.paused === false) {
			break;
		}
	}
	assert.equal(table.scrollTop, 320, 'the glide lands on the prior rows');
	assert.equal(engine.paused, false, 'loads resume when the glide lands');
	table.scrollTop = 10;
	element.revealPriorRows(added);
	await element.nextFrame();
	assert.equal(table.scrollTop, 10, 'already up in the prior page: no scroll back down');
	assert.equal(engine.paused, false, 'a glide with nothing to do resumes loads');
	stubPriorBoxes(table, row, {
		clientHeight: 200,
		contentTop: 40,
		rowHeight: 40,
	});
	table.scrollTop = 320;
	assert.equal(element.priorRowsTop(added), 0, 'a page shorter than the box shows from its top');
	element.revealPriorRows(0);
	assert.equal(engine.paused, false, 'nothing inserted: no glide');
	element.state.tableMaxHeight = null;
	element.revealPriorRows(added);
	assert.equal(engine.paused, false, 'an unbounded list leaves the page where it is');
	element.remove();
});
test('a releaseEnd during the Load earlier glide stops it and resumes loads', async () => {
	const element = await mount({
		anchor: 'end',
		items: [],
		tableMaxHeight: '10rem',
		estimatedHeight: 40,
		loader: onePage(priorPageItems()),
		renderRow: rowMarkup,
		showBar: false,
	});
	element.settleGeneration += 1;
	element.settlingEnd = false;
	await element.nextFrame();
	const table = element.refs.pl_table;
	const added = 1;
	const row = element.list('items').at(added);
	assert.ok(row, 'the old first row is mounted');
	stubTableGeometry(table, {
		scrollHeight: 2000,
		clientHeight: 200,
		scrollTop: 1500,
	});
	stubPriorBoxes(table, row, {
		clientHeight: 200,
		contentTop: 480,
		rowHeight: 40,
	});
	const engine = element.collection('items');
	element.revealPriorRows(added);
	assert.equal(engine.paused, true);
	await element.nextFrame();
	const midTop = table.scrollTop;
	assert.equal(midTop < 1500, true, 'the glide has started');
	assert.equal(midTop === 320, false, 'the glide has not landed');
	element.releaseEnd();
	assert.equal(engine.paused, false, 'releaseEnd resumes loads');
	const frameBudget = 40;
	for (let frameIndex = 0; frameIndex < frameBudget; frameIndex += 1) {
		await element.nextFrame();
	}
	assert.equal(table.scrollTop, midTop, 'the glide stops where releaseEnd caught it');
	element.remove();
});
test('onRendered passes the bounded table as the sentinel scroll root', async () => {
	const element = await mount({
		tableMaxHeight: '10rem',
		showBar: false,
		loader: onePage([]),
	});
	const engine = element.collection('items');
	assert.equal(engine.scrollRoot === element.tableScrollRoot, true, 'onRendered passes tableScrollRoot');
	assert.equal(engine.observerRoot === element.refs.pl_table, true, 'the bounded table is the observer root');
	element.remove();
});
test('a prepend leaves the scroller to the list and clears the snapshot', async () => {
	const element = await mount({
		anchor: 'end',
		items: [],
		tableMaxHeight: '10rem',
	});
	const scroller = {
		scrollTop: 0,
		scrollHeight: 206,
		clientHeight: 160,
	};
	element.scrollEl = function stubScrollEl() {
		return scroller;
	};
	element.priorMetrics = {
		scrollTop: 0,
		scrollHeight: 206,
		rowsTop: 0,
		bounded: true,
	};
	element.endStick.pinned = false;
	element.settlingEnd = false;
	element.emit('items:loaded', {
		edge: 'prepend',
	});
	assert.equal(scroller.scrollTop, 0, 'the load event does not hold');
	assert.equal(element.priorMetrics.scrollHeight, 206, 'the snapshot waits for the paint');
	scroller.scrollHeight = 315;
	await element.nextFrame();
	assert.equal(scroller.scrollTop, 0, 'the list holds the reader; the collection does not write the scroller');
	assert.equal(element.priorMetrics, null, 'the snapshot is cleared once the list has the rows');
	element.remove();
});
test('anchor end turns virtual.hold on', async () => {
	const element = await mount({
		anchor: 'end',
		virtual: true,
		showBar: false,
		tableMaxHeight: '10rem',
	});
	assert.equal(element.rowListOptions().virtual.hold, true, 'an end-anchored list holds by key');
	element.remove();
	const start = await mount({
		virtual: true,
		showBar: false,
		tableMaxHeight: '10rem',
	});
	assert.equal(start.rowListOptions().virtual.hold === true, false, 'a start-anchored list does not hold');
	start.remove();
	const plain = await mount({
		anchor: 'end',
		virtual: false,
		showBar: false,
	});
	assert.equal(plain.rowListOptions().virtual == null, true, 'a list that is not virtual has no hold');
	plain.remove();
});
test('the default prefetch is one screen and the engine receives it', async () => {
	const element = await mount({
		showBar: false,
	});
	assert.equal(element.state.prefetch, '100%');
	assert.equal(element.collection('items').config.prefetch, '100%');
	element.remove();
});
function labeledLoader(label, calls) {
	return async function loader() {
		calls.push(label);
		return {
			items: [
				{
					id: label,
					label,
				},
			],
			nextCursor: null,
			hasMore: false,
		};
	};
}
test('swapping the loader resets through the engine once', async () => {
	const calls = [];
	const element = await mount({
		items: [],
		pagingStyle: 'button',
		loader: labeledLoader('first', calls),
		renderRow: rowMarkup,
		showBar: false,
	});
	assert.deepEqual(calls, ['first']);
	const second = labeledLoader('second', calls);
	element.state.loader = second;
	await settle();
	assert.deepEqual(calls, ['first', 'second'], 'one loader swap resets once');
	assert.equal(element.shadowRoot.querySelector('.tst-row').getAttribute('data-id'), 'second');
	element.state.loader = second;
	await settle();
	assert.equal(calls.length, 2, 'the same function does not reset again');
	element.remove();
});
