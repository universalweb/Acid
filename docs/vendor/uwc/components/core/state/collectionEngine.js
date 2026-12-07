/*
 * CollectionEngine — the HEADLESS async-load engine behind list-driven
 * components (ui-collection, feeds). No element, no template binding, no DOM
 * wiring of its own: the HOST component owns the markup (rows via `list()`/
 * `filter()`, buttons via template `@click`, a sentinel div) and the engine
 * owns the load orchestration:
 *
 *   - cursor-based paging (loader({reset, cursor, signal}) → {items,
 *     nextCursor, hasMore, totalCount?}); append on loadMore, replace on
 *     reset/goto; supersede guard (loadToken) + AbortController per request,
 *   - dedupe-by-key across pages (seenKeys) incl. prepend,
 *   - a ledger of additive pages and trim(itemKey). Nothing is dropped
 *     unless the host calls trim. A replace clears the ledger with seenKeys.
 *     With cursorOf set, trim drops every far row and the cursor becomes
 *     cursorOf of the row that stays. Without it, only whole ledger pages go.
 *   - REACTIVE status: writes `host.state[key]` (the row array) and
 *     `host.state[`${key}Status`]` = {loading, error, hasMore, exhausted,
 *     page, hasPrev, totalCount, started} — hosts bind chrome declaratively
 *     (`?disabled=${…status.loading}`); no imperative DOM reflection,
 *   - near-edge auto-load via an IntersectionObserver on a host-supplied
 *     SENTINEL element (modes scroll/both) — replaces scroll-position math
 *     and viewport fill-checks: after each load the sentinel is re-observed,
 *     so a still-visible sentinel (short page, tall screen) re-triggers
 *     natively and a display:none page stays silent until revealed.
 *     The sentinel watches the end. `anchor: 'end'` watches the start and
 *     prepends each later page (a log that opens on its newest rows).
 *     A reader scrolling away from the sentinel never loads through it
 *     (core/dom/scrollDirection.js on the sentinel's scroller): the end waits
 *     while the reader moves up, and the start of a log while it moves down.
 *     Turning back toward a sentinel still in view loads as it would have.
 *     `maxAutoFill` caps consecutive auto-loads (a filter hiding every row
 *     must not hammer the loader) → `${key}:fill-capped`; a manual
 *     `loadMore()` resets the cap.
 *
 * Host contract (preferred — dual-mode `this.collection`):
 *
 *   onConnect() {
 *     this.collection('items', { loader, mode, startPage, dedupe, keyFn, … });
 *   }
 *   onRendered() { this.collection('items')?.attach({ sentinel: this.refs.s, scrollRoot: this.listScroller }); }
 *   // scrollRoot (optional): the box that scrolls the sentinel, an element or a
 *   // host method (scrollRoot.js declaredRoot). Named, it is the observer's root
 *   // before it overflows; omitted, the engine walks to the nearest scroller.
 *   // load: this.collection('items')?.loadMore() / reset / setMode / …
 *   // paint: ${this.list('items', Row)}  — never store the handle on this.list
 *
 * `this.collection(key, plainConfig)` ensure-registers a CollectionEngine on
 * `component.collections`. Dispose via lifecycle `disposeCollections` (or
 * handle.dispose()).
 *
 * Low-level: CollectionEngine.create(host, config) still works; prefer ensure.
 *
 * config: { key (set from ensure key), loader, keyFn, filter (PURE),
 * filterArg, mode ('scroll'|'button'|'both'|'paged'), auto=true,
 * startPage=1, dedupe=true, prefetch (px, or a percent of the scroller), maxAutoFill=8, scrollReport=false,
 * anchor ('start'|'end', default start), cursorOf (item → the cursor that
 * loads the rows past that row, away from the live edge; default null) }.
 * `end` prepends additive pages.
 * Loader runs with `this` = host. Events: `${key}:loading|loaded|error|…`.
 */
import { getBehavior } from '../behaviors/registry.js';
import { ScrollDirection } from '../dom/scrollDirection.js';
import { declaredRoot, findScrollableAncestor } from '../dom/scrollRoot.js';
import { nextFrame } from '../lifecycle/scheduler.js';
import {
	getValueAtPath,
	isArray,
	isFunction,
	isPlainObject,
	plainEqual,
} from '../utilities.js';
import { track } from './binding.js';
import { STATE_PATH } from './state.js';
const DEFAULT_MAX_AUTO_FILL = 8;
/* Same default identity a ListSpot uses — key ?? id ?? index. */
function autoKey(item, index) {
	return item?.key ?? item?.id ?? index;
}
/*
 * Raw STATE array for concat/prepend. `this.items` is `host.state[key]` — a
 * proxy whose index gets mint child proxies. Concat through that copies
 * those proxies into the next array and breaks list identity
 * (`item !== prevItemMap`), re-running every retained row fn.
 */
function hostRawItems(engine) {
	const raw = engine.host.STATE?.[engine.key];
	if (isArray(raw)) {
		return raw;
	}
	const current = engine.items;
	return isArray(current) ? current : [];
}
/*
 * The prefetch margin as a rootMargin length. A number, or a string with no
 * unit, is pixels. A string keeps its px or % unit; a percent is of the
 * scroller's own size, so 100% loads one screen ahead.
 */
function prefetchLength(prefetch) {
	if (typeof prefetch === 'number') {
		return `${prefetch}px`;
	}
	if (typeof prefetch === 'string') {
		const margin = prefetch.trim();
		if ((/^\d+(\.\d+)?(px|%)$/).test(margin)) {
			return margin;
		}
		return `${parseFloat(margin) || 0}px`;
	}
	return '0px';
}
/**
 * Resolve the request cursor + page for a load, shared by the headless engine
 * and the template-bound controller (their status substrates differ — reactive
 * `${key}Status` vs flat fields — but the request math is identical). An
 * explicit cursor (goto) targets that page; a replace without one is page 1
 * (reset — the only case the loader's `reset` flag signals); otherwise the
 * running cursor, whose page is the number itself or the caller's current page.
 * @param {*} runningCursor - The engine's current cursor.
 * @param {number} currentPage - The caller's current page (used when the cursor isn't numeric).
 * @param {boolean} replace - True for a window-replacing load (reset/goto).
 * @param {*} [cursorOverride] - An explicit target cursor (goto), else undefined/null.
 * @returns {{cursor: *, page: number, reset: boolean}} The resolved request.
 */
export function resolveLoadRequest(runningCursor, currentPage, replace, cursorOverride) {
	if (cursorOverride !== undefined && cursorOverride !== null) {
		return {
			cursor: cursorOverride,
			page: cursorOverride,
			reset: false,
		};
	}
	if (replace) {
		return {
			cursor: null,
			page: 1,
			reset: true,
		};
	}
	return {
		cursor: runningCursor,
		page: typeof runningCursor === 'number' ? runningCursor : currentPage,
		reset: false,
	};
}
/**
 * Filter a freshly-loaded page to the items not already seen, recording each
 * kept item's key. Shared by the engine and the controller — the dedupe pass
 * was byte-identical in both (its double-maintenance was a real tk:20 cost).
 * Mutates `seenKeys` (the caller's authoritative dedupe set) in place.
 * @param {Array} incoming - The loader's returned page.
 * @param {(item: any, index: number) => any} keyFn - Item identity function.
 * @param {Set} seenKeys - The running set of seen keys.
 * @returns {Array} The subset of `incoming` not previously seen.
 */
export function dropDuplicates(incoming, keyFn, seenKeys) {
	const kept = [];
	const incomingLength = incoming.length;
	for (let index = 0; index < incomingLength; index += 1) {
		const item = incoming[index];
		const itemKey = keyFn(item, index);
		if (seenKeys.has(itemKey)) {
			continue;
		}
		seenKeys.add(itemKey);
		kept.push(item);
	}
	return kept;
}
/*
 * Where a page lands. A replace is the whole window. An end-anchored list
 * inserts the next page before the rows it already has (those rows are newer).
 * Anything else appends.
 */
function joinPage(currentItems, additions, replace, anchorEnd) {
	if (replace) {
		return additions;
	}
	if (anchorEnd) {
		return additions.concat(currentItems);
	}
	return currentItems.concat(additions);
}
/**
 * Index of itemKey in the raw rows. One walk: trim decides from this index.
 * @param {Array} items - Raw state rows.
 * @param {(item: *, index: number) => *} keyFn - Item identity.
 * @param {*} itemKey - The key to find.
 * @returns {number} The index, or -1.
 */
function indexOfRawKey(items, keyFn, itemKey) {
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		if (keyFn(items[index], index) === itemKey) {
			return index;
		}
	}
	return -1;
}
/*
 * Ledger pages wholly on the far side of rowIndex. Entries are in load
 * order, nearest the live edge first, so the far page is the last one.
 * The walk starts there. The last page it accepts is the nearest dropped
 * page, which is the cursor the next far-edge load has to fetch.
 */
function farPages(pages, itemCount, rowIndex, anchorEnd) {
	const pageCount = pages.length;
	let dropped = 0;
	let droppedPages = 0;
	let nearest = null;
	if (anchorEnd) {
		let far = 0;
		for (let index = pageCount - 1; index >= 0; index -= 1) {
			const page = pages[index];
			const pageEnd = far + page.count;
			if (pageEnd > rowIndex) {
				break;
			}
			dropped += page.count;
			droppedPages += 1;
			nearest = page;
			far = pageEnd;
		}
	} else {
		let farEnd = itemCount;
		for (let index = pageCount - 1; index >= 0; index -= 1) {
			const page = pages[index];
			const pageStart = farEnd - page.count;
			if (pageStart <= rowIndex) {
				break;
			}
			dropped += page.count;
			droppedPages += 1;
			nearest = page;
			farEnd = pageStart;
		}
	}
	if (droppedPages === 0) {
		return null;
	}
	return {
		count: dropped,
		pageCount: droppedPages,
		nearest,
	};
}
/*
 * seenKeys stored each kept row under its index within the loaded page.
 * The dropped pages are the tail of the ledger. Walk that tail from the
 * far page so a key is forgotten before the nearer page's keys.
 */
function forgetDropped(items, keyFn, pages, droppedPages, anchorEnd, seenKeys) {
	const pageCount = pages.length;
	const firstKept = pageCount - droppedPages;
	if (anchorEnd) {
		let far = 0;
		for (let index = pageCount - 1; index >= firstKept; index -= 1) {
			const page = pages[index];
			const pageEnd = far + page.count;
			for (let row = far; row < pageEnd; row += 1) {
				seenKeys.delete(keyFn(items[row], row - far));
			}
			far = pageEnd;
		}
		return;
	}
	let farEnd = items.length;
	for (let index = pageCount - 1; index >= firstKept; index -= 1) {
		const page = pages[index];
		const pageStart = farEnd - page.count;
		for (let row = farEnd - 1; row >= pageStart; row -= 1) {
			seenKeys.delete(keyFn(items[row], row - pageStart));
		}
		farEnd = pageStart;
	}
}
function ledgerSpan(pages) {
	let span = 0;
	const pageCount = pages.length;
	for (let index = 0; index < pageCount; index += 1) {
		span += pages[index].count;
	}
	return span;
}
/*
 * Drop seen keys for ledger rows on the far side of the key. The stored key
 * is the index within the loaded page, so a raw index misses it.
 */
function forgetFarRows(items, keyFn, pages, ledgerEnd, row, anchorEnd, seenKeys) {
	const pageCount = pages.length;
	if (pageCount === 0) {
		return;
	}
	if (anchorEnd) {
		let farEdge = 0;
		for (let index = pageCount - 1; index >= 0; index -= 1) {
			const page = pages[index];
			const pageEnd = farEdge + page.count;
			const dropEnd = row < pageEnd ? row : pageEnd;
			for (let rowIndex = farEdge; rowIndex < dropEnd; rowIndex += 1) {
				seenKeys.delete(keyFn(items[rowIndex], rowIndex - farEdge));
			}
			if (row < pageEnd) {
				return;
			}
			farEdge = pageEnd;
		}
		return;
	}
	let farEnd = ledgerEnd;
	for (let index = pageCount - 1; index >= 0; index -= 1) {
		const page = pages[index];
		const pageStart = farEnd - page.count;
		if (pageStart > row) {
			for (let rowIndex = farEnd - 1; rowIndex >= pageStart; rowIndex -= 1) {
				seenKeys.delete(keyFn(items[rowIndex], rowIndex - pageStart));
			}
			farEnd = pageStart;
			continue;
		}
		for (let rowIndex = farEnd - 1; rowIndex > row; rowIndex -= 1) {
			seenKeys.delete(keyFn(items[rowIndex], rowIndex - pageStart));
		}
		return;
	}
}
/*
 * The replace page and engine prepends sit outside the ledger. Their seen
 * keys use the index within that page, or 0 for a prepend.
 */
function forgetCoreRows(items, keyFn, span, ledgerStart, row, anchorEnd, seenKeys, coreCount) {
	const itemCount = items.length;
	let coreStart = anchorEnd ? span : ledgerStart - coreCount;
	if (coreStart < 0) {
		coreStart = 0;
	}
	const coreEnd = coreStart + coreCount;
	if (anchorEnd) {
		const last = row < coreEnd ? row : coreEnd;
		for (let index = coreStart; index < last && index < itemCount; index += 1) {
			seenKeys.delete(keyFn(items[index], index - coreStart));
		}
		return;
	}
	const dropStart = row + 1;
	if (dropStart < coreStart) {
		const liveEnd = coreStart < itemCount ? coreStart : itemCount;
		for (let index = dropStart; index < liveEnd; index += 1) {
			seenKeys.delete(keyFn(items[index], 0));
		}
	}
	const coreDrop = dropStart > coreStart ? dropStart : coreStart;
	const end = coreEnd < itemCount ? coreEnd : itemCount;
	for (let index = coreDrop; index < end; index += 1) {
		seenKeys.delete(keyFn(items[index], index - coreStart));
	}
}
/*
 * Pages wholly on the far side of the key leave the ledger. The page the
 * cut passes through keeps the count of its rows that stay.
 */
function cutLedger(pages, ledgerEnd, row, anchorEnd) {
	const pageCount = pages.length;
	if (pageCount === 0) {
		return;
	}
	let dropFrom = pageCount;
	if (anchorEnd) {
		let farEdge = 0;
		for (let index = pageCount - 1; index >= 0; index -= 1) {
			const page = pages[index];
			const pageStart = farEdge;
			const pageEnd = farEdge + page.count;
			if (pageEnd <= row) {
				dropFrom = index;
				farEdge = pageEnd;
				continue;
			}
			if (pageStart < row) {
				page.count = pageEnd - row;
			}
			break;
		}
		pages.length = dropFrom;
		return;
	}
	let farEnd = ledgerEnd;
	for (let index = pageCount - 1; index >= 0; index -= 1) {
		const page = pages[index];
		const pageStart = farEnd - page.count;
		if (pageStart > row) {
			dropFrom = index;
			farEnd = pageStart;
			continue;
		}
		if (pageStart <= row && farEnd > row) {
			page.count = row - pageStart + 1;
		}
		break;
	}
	pages.length = dropFrom;
}
/*
 * sentinel element → owning engine. The IO callback is ONE shared module
 * function (house pattern — behaviors/reveal.js); the WeakMap routes each
 * entry to its engine with zero per-instance closures.
 */
const SENTINEL_OWNERS = new WeakMap();
function dispatchSentinelEntries(entries) {
	const entriesLength = entries.length;
	for (let index = 0; index < entriesLength; index++) {
		const entry = entries[index];
		const engine = SENTINEL_OWNERS.get(entry.target);
		if (engine) {
			engine.handleSentinel(entry.isIntersecting);
		}
	}
}
export class CollectionEngine {
	static create(host, config) {
		return new CollectionEngine(host, config);
	}
	static is(source) {
		return source instanceof CollectionEngine;
	}
	constructor(host, config = {}) {
		this.host = host;
		this.key = config.key || 'items';
		this.statusKey = `${this.key}Status`;
		this.config = {
			loader: config.loader ?? null,
			keyFn: isFunction(config.keyFn) ? config.keyFn : autoKey,
			filter: isFunction(config.filter) ? config.filter : null,
			mode: config.mode ?? 'scroll',
			auto: config.auto !== false,
			startPage: config.startPage ?? 1,
			dedupe: config.dedupe !== false,
			prefetch: config.prefetch ?? 0,
			maxAutoFill: Number.isFinite(config.maxAutoFill) ? config.maxAutoFill : DEFAULT_MAX_AUTO_FILL,
			scrollReport: config.scrollReport === true,
			anchor: config.anchor === 'end' ? 'end' : 'start',
			cursorOf: isFunction(config.cursorOf) ? config.cursorOf : null,
		};
		this.filterArg = config.filterArg ?? null;
		this.cursor = null;
		this.loadToken = 0;
		this.abortController = null;
		this.seenKeys = new Set();
		/* Additive pages in load order, nearest the live edge first. A replace clears it with seenKeys. */
		this.pages = [];
		/* The replace page's length. Its seen keys use indexes within that page. */
		this.coreCount = 0;
		/* Item count the engine last wrote. Host rows past it sit outside the ledger. */
		this.settledCount = 0;
		this.autoFillCount = 0;
		this.capEmitted = false;
		this.mounted = false;
		this.disposed = false;
		this.paused = false;
		this.observer = null;
		this.observedSentinel = null;
		this.sentinelElement = null;
		// The host's box that scrolls the sentinel (attach({ scrollRoot })): an element or a host method.
		this.scrollRoot = null;
		this.scrollReportBehavior = null;
		this.scrollReportTarget = null;
		/*
		 * An end-anchored list opens on its newest page. The sentinel stays
		 * quiet until the host arms it, when the reader leaves those rows.
		 */
		this.priorArmed = false;
		/*
		 * The sentinel's last intersection, and the way its scroller last moved
		 * ('up', 'down', or null before any scroll). A sentinel the reader is
		 * scrolling away from stays quiet; one still in view when the reader
		 * turns back loads then.
		 */
		this.sentinelVisible = false;
		this.readerDirection = null;
		this.direction = null;
		// The root the sentinel observer was made with, to see when the sentinel's scroller changes.
		this.observerRoot = null;
		/*
		 * The list owner is the host, not this engine. The keep-test runs as
		 * that owner, so an engine method would see the host. This forwarder
		 * is the one per-instance function that calls applyFilter.
		 */
		const engine = this;
		this.keepItem = function keepItem(item) {
			return engine.applyFilter(item);
		};
		this.ensureStatusScope();
	}
	get status() {
		return this.host.state[this.statusKey];
	}
	get items() {
		const current = this.host.state[this.key];
		return Array.isArray(current) ? current : [];
	}
	isExhausted() {
		return this.status.exhausted === true;
	}
	autoScrollMode() {
		return this.config.mode === 'scroll' || this.config.mode === 'both';
	}
	/*
	 * Seed the reactive status scope when the host did not declare it in its
	 * own `static state` (declaring it there is preferred — bindings then
	 * resolve on the very first render, before the engine exists).
	 */
	ensureStatusScope() {
		const existing = this.host.state[this.statusKey];
		if (existing && typeof existing === 'object') {
			return;
		}
		this.host.state[this.statusKey] = {
			loading: false,
			error: '',
			hasMore: true,
			exhausted: false,
			page: 1,
			hasPrev: false,
			totalCount: 0,
			started: false,
		};
	}
	/* Per-key guarded writes — an unchanged value never notifies. */
	writeStatus(partial) {
		this.ensureStatusScope();
		const status = this.status;
		const keys = Object.keys(partial);
		const keysLength = keys.length;
		for (let index = 0; index < keysLength; index++) {
			const statusKey = keys[index];
			if (status[statusKey] !== partial[statusKey]) {
				status[statusKey] = partial[statusKey];
			}
		}
	}
	applyFilter(item) {
		const filterFn = this.config.filter;
		if (!filterFn) {
			return true;
		}
		return filterFn(item, this.filterArg) === true;
	}
	// @engram i0://engram/atom/onzk45yxvrtfryzr67ovmvcjhz — wasted-set swallows items.slice(); notify the items path
	/**
	 * Swap the filter argument so the host's `filter()` spot re-runs
	 * `keepItem`. `keepItem` reads `this.filterArg` at call time; the
	 * remaining work is waking ListSpot.
	 *
	 * A structurally-equal `items` replacement is swallowed by the state
	 * proxy's wasted-set guard (`plainEqual` of the same members, new
	 * reference). On a reactive host the items path is notified instead —
	 * no clone. A host with no bus (engine unit tests) still slices, which
	 * is a real new reference on a plain object.
	 * @param {*} value - The new second argument for the pure filter predicate.
	 */
	setFilterArg(value) {
		if (this.filterArg === value) {
			return;
		}
		this.filterArg = value;
		this.retouchItems();
	}
	/*
	 * Wake the host `filter()` / `list()` spot. keepItem reads config.filter
	 * and filterArg at call time; the items path must notify or the keep
	 * predicate never re-runs.
	 */
	retouchItems() {
		const current = this.host.state[this.key];
		if (!isArray(current) || current.length === 0) {
			return;
		}
		const bus = this.host.stateBus;
		if (bus) {
			bus.notify(this.key);
			return;
		}
		this.host.state[this.key] = current.slice();
	}
	/*
	 * (Re)wire DOM-attached pieces from the host — idempotent and re-render
	 * safe: a full re-render recreates the sentinel, so the host calls this
	 * from `onRendered` and the observer re-arms on the fresh node. The FIRST
	 * attach also kicks the auto-load.
	 */
	attach(options) {
		if (this.disposed) {
			return;
		}
		const sentinel = options?.sentinel ?? null;
		const scrollRoot = options?.scrollRoot ?? null;
		const rootChanged = scrollRoot !== this.scrollRoot;
		this.scrollRoot = scrollRoot;
		this.sentinelElement = sentinel;
		this.ensureScrollReport(sentinel);
		this.armSentinel(sentinel, rootChanged);
		if (this.mounted) {
			return;
		}
		this.mounted = true;
		if (this.config.auto === false) {
			return;
		}
		this.start();
	}
	/* First load honoring startPage — the manual kick for `auto: false` hosts. */
	start() {
		const startPage = Number(this.config.startPage);
		if (Number.isFinite(startPage) && startPage > 1) {
			return this.goto(startPage);
		}
		return this.reset();
	}
	/*
	 * Prefetch margin sits on the edge the sentinel watches: the end, or the
	 * start when later pages are prior rows.
	 */
	sentinelRootMargin() {
		const margin = prefetchLength(this.config.prefetch);
		if (this.anchorsEnd()) {
			return `${margin} 0px 0px 0px`;
		}
		return `0px 0px ${margin} 0px`;
	}
	anchorsEnd() {
		return this.config.anchor === 'end';
	}
	armSentinel(sentinel, force) {
		/* Nothing to fetch, so the end is not watched. */
		if (!isFunction(this.config.loader)) {
			this.disarmSentinel();
			return;
		}
		if (!sentinel || !this.autoScrollMode()) {
			this.disarmSentinel();
			return;
		}
		if (!force && this.observedSentinel === sentinel && this.observer) {
			return;
		}
		this.disarmSentinel();
		const root = this.sentinelRoot(sentinel);
		const margin = this.sentinelRootMargin();
		this.observer = new IntersectionObserver(dispatchSentinelEntries, {
			root,
			rootMargin: margin,
			scrollMargin: margin,
		});
		this.observerRoot = root;
		SENTINEL_OWNERS.set(sentinel, this);
		this.observedSentinel = sentinel;
		this.observer.observe(sentinel);
		this.watchDirection();
	}
	/*
	 * The box that scrolls the sentinel: the host's scroll root when it holds the
	 * sentinel (ui-collection's bounded table, named before that table overflows,
	 * because the only record IO sends a sentinel at rest can come before it does),
	 * else the nearest box that scrolls, overflowing or not.
	 */
	sentinelScroller(sentinel) {
		const named = declaredRoot(this.scrollRoot, this.host);
		if (named?.contains(sentinel)) {
			return named;
		}
		return findScrollableAncestor(sentinel, {
			requireOverflow: false,
		});
	}
	/*
	 * The observer's root: the sentinel's scroller, so a bounded table's prefetch
	 * margin reaches into the table. IO needs a real containing ancestor, so a
	 * scroller reached across a shadow hop would observe nothing; that root is the
	 * viewport (null), where inner scrollers still clip the sentinel. The same
	 * margin as scrollMargin grows those scrollers' clips, so the prefetch still
	 * reaches past their edge. A browser without scrollMargin loads at the edge.
	 */
	sentinelRoot(sentinel) {
		const scroller = this.sentinelScroller(sentinel);
		return scroller && scroller.contains(sentinel) ? scroller : null;
	}
	/*
	 * Watch the way the sentinel's scroller moves. It is read again at each
	 * record of a sentinel in view, because a box the walk finds can be laid out
	 * after the sentinel is armed. A new scroller has no direction yet.
	 */
	watchDirection() {
		const sentinel = this.observedSentinel;
		// A sheet that makes a box scroll can land after the arm: observe again from that box.
		if (sentinel && this.observer && this.sentinelRoot(sentinel) !== this.observerRoot) {
			this.armSentinel(sentinel, true);
			return;
		}
		const scroller = sentinel ? this.sentinelScroller(sentinel) : null;
		if (this.direction && this.direction.scroller === scroller) {
			return;
		}
		this.direction?.detach();
		this.direction = null;
		this.readerDirection = null;
		if (!scroller) {
			return;
		}
		this.direction = ScrollDirection.watch(sentinel, {
			scroller,
			onChange: this.handleDirection,
			thisArg: this,
		});
	}
	disarmSentinel() {
		if (this.observer) {
			this.observer.disconnect();
			this.observer = null;
		}
		this.observerRoot = null;
		if (this.observedSentinel) {
			SENTINEL_OWNERS.delete(this.observedSentinel);
			this.observedSentinel = null;
		}
		this.direction?.detach();
		this.direction = null;
		this.readerDirection = null;
		this.sentinelVisible = false;
	}
	/**
	 * The sentinel's scroller changed direction. A reader who turns back toward
	 * a sentinel that stayed in view gets the load it held back.
	 * @param {{vertical:string|null}} snapshot - ScrollDirection's live snapshot.
	 * @returns {void}
	 */
	handleDirection(snapshot) {
		if (snapshot.vertical === this.readerDirection) {
			return;
		}
		this.readerDirection = snapshot.vertical;
		if (this.sentinelVisible) {
			this.handleSentinel(true);
		}
	}
	/**
	 * The reader is scrolling away from the sentinel's edge: up, away from the
	 * end, or down, away from the start of an end-anchored log.
	 * @returns {boolean} True while a load through the sentinel would chase the reader.
	 */
	readerLeavingSentinel() {
		return this.readerDirection === (this.anchorsEnd() ? 'down' : 'up');
	}
	/*
	 * IO always delivers a fresh initial record on observe — re-observing after
	 * a load re-fires the sentinel if the new rows still leave it visible (the
	 * short-first-page top-up), with no layout math on our side. Deferred one
	 * frame so the row patch has flushed and laid out first.
	 */
	async rearmAfterLoad() {
		if (!this.observer || !this.observedSentinel) {
			return;
		}
		await nextFrame();
		if (this.disposed) {
			return;
		}
		this.reobserveSentinel();
	}
	/* Observe the sentinel again: IO sends a fresh record, so one still in reach fires. */
	reobserveSentinel() {
		if (!this.observer || !this.observedSentinel) {
			return;
		}
		this.observer.unobserve(this.observedSentinel);
		this.observer.observe(this.observedSentinel);
	}
	/*
	 * Hold the loads while the host moves the scroller itself (ui-collection's
	 * Load earlier reveal): a page that lands moves the reader's place, and the
	 * write that keeps it stops a smooth scroll.
	 */
	pause() {
		this.paused = true;
	}
	/* Loads run again, and a sentinel still in reach loads now. */
	resume() {
		if (!this.paused) {
			return;
		}
		this.paused = false;
		this.reobserveSentinel();
	}
	handleSentinel(isIntersecting) {
		this.sentinelVisible = isIntersecting;
		if (!isIntersecting) {
			this.autoFillCount = 0;
			this.capEmitted = false;
			return;
		}
		this.watchDirection();
		if (this.readerLeavingSentinel()) {
			return;
		}
		this.autoLoadMore();
	}
	/* The reader scrolled up. A second call does nothing until reset clears the arm. */
	armPrior() {
		if (this.priorArmed === true) {
			return;
		}
		this.priorArmed = true;
		this.reobserveSentinel();
	}
	autoLoadMore() {
		const status = this.status;
		if (this.disposed || this.paused || status.loading || !status.started || status.exhausted) {
			return;
		}
		if (this.anchorsEnd() && this.priorArmed !== true) {
			return;
		}
		if (!this.autoScrollMode()) {
			return;
		}
		if (this.autoFillCount >= this.config.maxAutoFill) {
			if (!this.capEmitted) {
				this.capEmitted = true;
				this.emitEvent('fill-capped');
			}
			return;
		}
		this.autoFillCount += 1;
		this.load(false);
	}
	ensureScrollReport(sentinel) {
		if (!this.config.scrollReport || !sentinel) {
			return;
		}
		const target = findScrollableAncestor(sentinel);
		if (!target || target === this.scrollReportTarget) {
			return;
		}
		this.removeScrollReport();
		const behavior = getBehavior('scroll-report');
		if (behavior) {
			behavior.install(target);
			this.scrollReportBehavior = behavior;
			this.scrollReportTarget = target;
		}
	}
	removeScrollReport() {
		if (this.scrollReportBehavior && this.scrollReportTarget) {
			this.scrollReportBehavior.uninstall(this.scrollReportTarget);
		}
		this.scrollReportBehavior = null;
		this.scrollReportTarget = null;
	}
	/* Runtime mode swap (loadmore ↔ paged). Switching INTO paged collapses the
	   accumulated window down to the single current page. */
	setMode(mode) {
		if (this.config.mode === mode) {
			return;
		}
		this.config.mode = mode;
		this.armSentinel(this.sentinelElement);
		if (mode === 'paged') {
			this.goto(this.status.page);
		}
	}
	reset() {
		/* The fresh window is the newest page, so older loads wait for the reader again. */
		this.priorArmed = false;
		this.cursor = null;
		this.autoFillCount = 0;
		this.capEmitted = false;
		this.clearSeen();
		if (!isFunction(this.config.loader)) {
			/*
			 * Static seed — attach/start must not wipe host items then fail
			 * `load()` with "no loader". Honor `this.state = { items }` before
			 * connect; there is nothing to fetch.
			 */
			this.writeStatus({
				loading: false,
				error: '',
				hasMore: false,
				exhausted: true,
				started: true,
				page: 1,
				hasPrev: false,
			});
			return Promise.resolve();
		}
		this.writeStatus({
			hasMore: true,
			exhausted: false,
			error: '',
			page: 1,
			hasPrev: false,
		});
		/*
		 * One assignment, inside load(). Blanking a window that already
		 * has rows is the list's full clear, so every row is created again
		 * even when its key returns. A missing array still becomes [], so
		 * the host always holds an array. An empty array stays put.
		 */
		const currentItems = this.host.state[this.key];
		if (!Array.isArray(currentItems)) {
			this.host.state[this.key] = [];
		}
		return this.load(true);
	}
	refresh() {
		return this.reset();
	}
	loadMore() {
		const status = this.status;
		if (status.loading || status.exhausted || this.paused) {
			return Promise.resolve();
		}
		/* A manual load is user intent — it re-opens the auto-fill budget. */
		this.autoFillCount = 0;
		this.capEmitted = false;
		return this.load(false);
	}
	/*
	 * Jump to a specific page/cursor, REPLACING the current window — the paged
	 * (prev/next) complement to the cumulative loadMore. seenKeys clears
	 * because a replace starts a fresh window.
	 */
	goto(targetCursor) {
		this.autoFillCount = 0;
		this.capEmitted = false;
		this.clearSeen();
		this.writeStatus({
			hasMore: true,
			exhausted: false,
			error: '',
		});
		return this.load(true, targetCursor);
	}
	gotoPage(targetPage) {
		const page = Number.isFinite(targetPage) && targetPage >= 1 ? targetPage : 1;
		return this.goto(page);
	}
	goPrev() {
		const status = this.status;
		if (status.loading || !status.hasPrev) {
			return Promise.resolve();
		}
		return this.gotoPage(status.page - 1);
	}
	goNext() {
		const status = this.status;
		if (status.loading || !status.hasMore) {
			return Promise.resolve();
		}
		return this.gotoPage(status.page + 1);
	}
	/*
	 * Prepend a single item — the real-time complement to cursor paging.
	 * Routed through the engine so `seenKeys` stays authoritative: a prepended
	 * item a later page re-fetches won't double-render. Reassigns the array
	 * (not `.unshift`) to fire the same reactive setter `load()` uses.
	 */
	prepend(item) {
		if (this.config.dedupe) {
			const itemKey = this.config.keyFn(item, 0);
			if (this.seenKeys.has(itemKey)) {
				return;
			}
			this.seenKeys.add(itemKey);
		}
		const nextItems = [item].concat(hostRawItems(this));
		this.host.state[this.key] = nextItems;
		this.settledCount = nextItems.length;
	}
	/**
	 * Drop rows on the far side of itemKey. Without cursorOf, only whole
	 * ledger pages go and the reset page stays. With cursorOf, every far row
	 * goes, including the reset page and rows the host added, and the cursor
	 * becomes cursorOf of the row that stays. A load in flight drops nothing.
	 * @param {*} itemKey - keyFn of one raw row.
	 * @returns {number} Rows dropped. Zero when nothing moves.
	 */
	trim(itemKey) {
		if (this.status.loading === true) {
			return 0;
		}
		if (isFunction(this.config.cursorOf)) {
			return this.trimAtRow(itemKey);
		}
		return this.trimPages(itemKey);
	}
	trimPages(itemKey) {
		if (this.pages.length === 0) {
			return 0;
		}
		const items = hostRawItems(this);
		const keyFn = this.config.keyFn;
		const row = indexOfRawKey(items, keyFn, itemKey);
		if (row < 0) {
			return 0;
		}
		const anchorEnd = this.anchorsEnd();
		const dropped = farPages(this.pages, items.length, row, anchorEnd);
		if (!dropped) {
			return 0;
		}
		forgetDropped(items, keyFn, this.pages, dropped.pageCount, anchorEnd, this.seenKeys);
		const kept = anchorEnd ? items.slice(dropped.count) : items.slice(0, items.length - dropped.count);
		this.host.state[this.key] = kept;
		this.cursor = dropped.nearest.cursor;
		this.pages.length -= dropped.pageCount;
		this.settledCount = kept.length;
		this.writeStatus({
			hasMore: true,
			exhausted: false,
		});
		this.emitEvent('evicted', anchorEnd ? 'start' : 'end', {
			dropped: dropped.count,
		});
		return dropped.count;
	}
	/*
	 * Every raw row on the far side of the key goes. The ledger stays the
	 * record of what is loaded: a page the cut passes through keeps its
	 * remaining rows, and a page wholly past the key leaves.
	 */
	trimAtRow(itemKey) {
		const items = hostRawItems(this);
		const keyFn = this.config.keyFn;
		const row = indexOfRawKey(items, keyFn, itemKey);
		if (row < 0) {
			return 0;
		}
		const anchorEnd = this.anchorsEnd();
		const itemCount = items.length;
		const droppedCount = anchorEnd ? row : itemCount - row - 1;
		if (droppedCount === 0) {
			return 0;
		}
		const nextCursor = this.config.cursorOf(items[row]);
		const span = ledgerSpan(this.pages);
		const ledgerEnd = anchorEnd ? span : this.settledCount;
		const ledgerStart = ledgerEnd - span;
		forgetFarRows(items, keyFn, this.pages, ledgerEnd, row, anchorEnd, this.seenKeys);
		forgetCoreRows(items, keyFn, span, ledgerStart, row, anchorEnd, this.seenKeys, this.coreCount);
		cutLedger(this.pages, ledgerEnd, row, anchorEnd);
		const kept = anchorEnd ? items.slice(row) : items.slice(0, row + 1);
		this.host.state[this.key] = kept;
		this.cursor = nextCursor;
		if (anchorEnd === false && this.pages.length > 0) {
			this.settledCount = ledgerStart + ledgerSpan(this.pages);
		} else {
			this.settledCount = kept.length;
		}
		this.writeStatus({
			hasMore: true,
			exhausted: false,
		});
		this.emitEvent('evicted', anchorEnd ? 'start' : 'end', {
			dropped: droppedCount,
		});
		return droppedCount;
	}
	/* A replace starts a fresh window, so the dedupe set and the ledger go together. */
	clearSeen() {
		this.seenKeys.clear();
		this.pages.length = 0;
		this.coreCount = 0;
		this.settledCount = 0;
	}
	/* Core load. `replace` clears+replaces the window (reset / goto). An
	   additive load appends, or prepends when the list is anchored at the end.
	   `cursorOverride` targets a specific page (goto). */
	async load(replace, cursorOverride) {
		const config = this.config;
		if (!isFunction(config.loader)) {
			this.writeStatus({
				error: 'collection: no loader configured',
			});
			return;
		}
		/*
		 * A replace-load (reset/goto) SUPERSEDES an in-flight load — the token
		 * bump + abort turn the stale response into a no-op; only additive
		 * loads are gated, else the supersede machinery is unreachable.
		 */
		if (this.status.loading && !replace) {
			return;
		}
		const token = this.loadToken + 1;
		this.loadToken = token;
		this.abortController?.abort();
		const abortController = new AbortController();
		this.abortController = abortController;
		const request = resolveLoadRequest(this.cursor, this.status.page, replace, cursorOverride);
		this.writeStatus({
			loading: true,
			started: true,
			error: '',
			page: request.page,
			hasPrev: request.page > 1,
		});
		this.emitEvent('loading');
		let result = null;
		let failure = null;
		try {
			result = await config.loader.call(this.host, {
				reset: request.reset,
				cursor: request.cursor,
				signal: abortController.signal,
			});
		} catch (loadError) {
			failure = loadError;
		}
		if (token !== this.loadToken) {
			return;
		}
		if (failure || !result) {
			this.writeStatus({
				loading: false,
				error: failure?.message || 'Could not load results',
			});
			this.emitEvent('error');
			return;
		}
		const incoming = Array.isArray(result.items) ? result.items : [];
		const additions = config.dedupe ? dropDuplicates(incoming, config.keyFn, this.seenKeys) : incoming;
		if (replace === true) {
			this.coreCount = additions.length;
		}
		if (replace !== true && additions.length > 0) {
			this.pages.push({
				cursor: request.cursor,
				count: additions.length,
			});
		}
		const currentItems = hostRawItems(this);
		const anchorEnd = this.anchorsEnd();
		const nextItems = joinPage(currentItems, additions, replace, anchorEnd);
		/*
		 * Reuse the existing reference when the result is structurally identical
		 * — a new-but-equal array would notify a no-op patch pass. plainEqual
		 * bails on a length mismatch first, so the append path (always longer)
		 * pays only a length check.
		 */
		if (!plainEqual(currentItems, nextItems)) {
			this.host.state[this.key] = nextItems;
		}
		this.settledCount = nextItems.length;
		this.cursor = result.nextCursor ?? null;
		const hasMore = Boolean(result.hasMore);
		const statusPatch = {
			loading: false,
			hasMore,
			exhausted: !hasMore,
		};
		if (replace && typeof result.totalCount === 'number') {
			statusPatch.totalCount = result.totalCount;
		}
		this.writeStatus(statusPatch);
		let edge = anchorEnd ? 'prepend' : 'append';
		if (replace) {
			edge = 'replace';
		}
		this.emitEvent('loaded', edge);
		if (!hasMore) {
			this.emitEvent('exhausted');
		}
		/*
		 * The page moved the sentinel, so its last record no longer holds. The
		 * rearm's fresh record sets it again; a turn of the reader before that
		 * loads nothing on the old one.
		 */
		this.sentinelVisible = false;
		this.rearmAfterLoad();
	}
	emitEvent(suffix, edge, extra) {
		const status = this.status;
		const payload = {
			key: this.key,
			loading: status.loading,
			error: status.error,
			hasMore: status.hasMore,
			exhausted: status.exhausted,
			page: status.page,
			totalCount: status.totalCount,
			...extra,
		};
		// count is the list length on every event. extra may add fields, not replace it.
		payload.count = this.items.length;
		if (edge) {
			payload.edge = edge;
		}
		this.host.emit?.(`${this.key}:${suffix}`, payload);
	}
	/*
	 * Detach is not the end of the engine. The list DOM and keepItem stay, so
	 * the next connect re-arms the sentinel instead of loading a second window.
	 * The observer is the external root — it has to drop while the host is gone.
	 */
	suspend() {
		if (this.disposed) {
			return;
		}
		this.loadToken += 1;
		this.abortController?.abort();
		this.abortController = null;
		this.disarmSentinel();
		this.removeScrollReport();
		this.sentinelElement = null;
	}
	dispose() {
		if (this.disposed) {
			return;
		}
		this.clearConfigWatch();
		this.suspend();
		this.disposed = true;
		this.clearSeen();
	}
	/**
	 * Apply a subset of config on an already-live engine (ensure re-entry).
	 * Mode changes go through setMode (sentinel + paged collapse).
	 * @param {object} config - Partial engine config.
	 */
	applyConfig(config) {
		if (!config || this.disposed) {
			return;
		}
		let loaderReplaced = false;
		if (config.loader != null) {
			const previousLoader = this.config.loader;
			const hadLoader = isFunction(previousLoader);
			this.config.loader = config.loader;
			if (hadLoader === false && isFunction(this.config.loader)) {
				this.armSentinel(this.sentinelElement);
			}
			/*
			 * A different function loader replaces the window, and only once
			 * the engine is attached. The first loader, and a swap before
			 * attach, wait for attach's start().
			 */
			if (this.mounted === true && hadLoader === true && isFunction(config.loader) && config.loader !== previousLoader) {
				loaderReplaced = true;
			}
		}
		if (isFunction(config.keyFn)) {
			this.config.keyFn = config.keyFn;
		} else if (config.keyFn === null) {
			// Explicit null clears a custom keyFn back to the default.
			this.config.keyFn = autoKey;
		}
		if (config.dedupe != null) {
			this.config.dedupe = config.dedupe !== false;
		}
		if (config.auto != null) {
			this.config.auto = config.auto !== false;
		}
		if (config.startPage != null) {
			this.config.startPage = config.startPage;
		}
		if (config.prefetch != null) {
			this.config.prefetch = config.prefetch;
		}
		if (Number.isFinite(config.maxAutoFill)) {
			this.config.maxAutoFill = config.maxAutoFill;
		}
		if (config.filterArg !== undefined) {
			this.filterArg = config.filterArg;
		}
		if (Object.hasOwn(config, 'filter')) {
			const nextFilter = isFunction(config.filter) ? config.filter : null;
			if (this.config.filter !== nextFilter) {
				this.config.filter = nextFilter;
				this.retouchItems();
			}
		}
		if (config.mode != null && config.mode !== this.config.mode) {
			this.setMode(config.mode);
		}
		if (config.anchor === 'end' || config.anchor === 'start') {
			if (config.anchor !== this.config.anchor) {
				this.config.anchor = config.anchor;
				this.armSentinel(this.sentinelElement, true);
			}
		}
		if (isFunction(config.cursorOf)) {
			this.config.cursorOf = config.cursorOf;
		} else if (config.cursorOf === null) {
			this.config.cursorOf = null;
		}
		if (loaderReplaced) {
			this.reset();
		}
	}
	/** Tear down reactive config watchers (ensure factory / { from } bindings). */
	clearConfigWatch() {
		this.configWatchBundle?.unsubscribe?.();
		this.configWatchBundle = null;
		this.configWatchPaths = null;
		this.configFactory = null;
		this.configSource = null;
	}
}
/*
 * Reactive config resolution for ensure:
 *  1) Live state object — this.collection(key, this.state.itemsConfig)
 *     (proxy carries STATE_PATH; observe that path for nested writes)
 *  2) Factory fn — track(this.state reads) → observe those paths → re-apply
 *  3) Plain object with { from: 'stateKey', map? } fields
 *  4) Plain snapshot — one-shot (no watchers)
 */
const CONFIG_LIVE = 'live';
const CONFIG_FACTORY = 'factory';
const CONFIG_PLAIN = 'plain';
function isFromBinding(value) {
	return isPlainObject(value) && typeof value.from === 'string';
}
function liveStatePath(value) {
	const meta = value?.[STATE_PATH];
	if (!meta || typeof meta.path !== 'string' || meta.path === '') {
		return null;
	}
	return meta.path;
}
function flattenDepPaths(deps) {
	const paths = [];
	if (!deps) {
		return paths;
	}
	for (const pathSet of deps.values()) {
		for (const path of pathSet) {
			paths.push(path);
		}
	}
	return paths;
}
/**
 * Resolve a plain config, expanding `{ from, map }` reactive field descriptors.
 * @param {object} host - Component instance.
 * @param {object} config - Ensure config.
 * @returns {{ resolved: object, paths: string[] }} Snapshot + watched paths.
 */
function resolvePlainConfig(host, config) {
	const resolved = {};
	const paths = [];
	const keys = Object.keys(config);
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		const field = keys[index];
		const value = config[field];
		if (isFromBinding(value)) {
			paths.push(value.from);
			const raw = getValueAtPath(host.state, value.from);
			resolved[field] = isFunction(value.map) ? value.map.call(host, raw) : raw;
		} else {
			resolved[field] = value;
		}
	}
	return {
		resolved,
		paths,
	};
}
/**
 * Resolve config from a factory under state tracking (same dep system as templates).
 * @param {object} host - Component instance.
 * @param {Function} configFactory - `function () { return { loader, mode, … }; }`
 * @returns {{ resolved: object, paths: string[] }} Snapshot + watched paths.
 */
function resolveFactoryConfig(host, configFactory) {
	const tracked = track(configFactory, host);
	if (!isPlainObject(tracked.value)) {
		throw new TypeError('this.collection(key, factory): factory must return a plain config object');
	}
	return {
		resolved: tracked.value,
		paths: flattenDepPaths(tracked.deps),
	};
}
/**
 * Snapshot a live state config object (proxy). Nested writes under its path
 * re-fire via a single observe on the root path (path-overlap bus).
 * @param {object} liveConfig - this.state.itemsConfig (state proxy subtree).
 * @param {string} configPath - STATE path e.g. 'itemsConfig'.
 * @returns {{ resolved: object, paths: string[] }} The snapshot and the one watched path.
 */
function resolveLiveConfig(liveConfig, configPath) {
	const resolved = {};
	const keys = Object.keys(liveConfig);
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		const field = keys[index];
		resolved[field] = liveConfig[field];
	}
	return {
		resolved,
		paths: [configPath],
	};
}
function wireConfigWatch(host, handle, key, source, mode, livePath) {
	handle.clearConfigWatch();
	let resolve;
	if (mode === CONFIG_FACTORY) {
		resolve = () => {
			return resolveFactoryConfig(host, source);
		};
	} else if (mode === CONFIG_LIVE) {
		resolve = () => {
			// Re-read the live proxy from state so we always see latest keys/values
			const live = getValueAtPath(host.state, livePath);
			if (!isPlainObject(live)) {
				return {
					resolved: {},
					paths: [livePath],
				};
			}
			return resolveLiveConfig(live, livePath);
		};
	} else {
		resolve = () => {
			return resolvePlainConfig(host, source);
		};
	}
	const first = resolve();
	handle.applyConfig(first.resolved);
	const paths = first.paths;
	if (!paths.length || !isFunction(host.observeAsync)) {
		return first.resolved;
	}
	const onConfigDep = () => {
		if (handle.disposed) {
			return;
		}
		const next = resolve();
		handle.applyConfig(next.resolved);
		const nextPaths = next.paths;
		const prevPaths = handle.configWatchPaths;
		if (mode !== CONFIG_LIVE && !pathSetsEqual(prevPaths, nextPaths)) {
			wireConfigWatch(host, handle, key, source, mode, livePath);
		}
	};
	handle.configWatchPaths = paths.slice();
	handle.configFactory = mode === CONFIG_FACTORY ? source : null;
	handle.configSource = source;
	handle.configLivePath = livePath || null;
	handle.configWatchBundle = host.observeAsync(paths, onConfigDep);
	return first.resolved;
}
function pathSetsEqual(left, right) {
	if (!left || !right || left.length !== right.length) {
		return false;
	}
	const seen = new Set(left);
	const rightLength = right.length;
	for (let index = 0; index < rightLength; index += 1) {
		if (!seen.has(right[index])) {
			return false;
		}
	}
	return true;
}
/**
 * `this.collection(key, config | factory | this.state.itemsConfig)` — get-or-create
 * a headless CollectionEngine. Config is reactive when the source is a live state object (`this.state.itemsConfig` — preferred; one proxy bag), a factory function that reads `this.state.*` (deps tracked), or a plain object with `{ from: 'stateKey', map? }` field descriptors.
 * Re-entry updates the same instance. Do not mix with template collection on one key.
 * @param {string} key - State array key (also `${key}Status`).
 * @param {object|Function} configOrFactory - Live state bag, snapshot, or factory.
 * @returns {CollectionEngine} Live handle.
 */
export function ensureCollection(key, configOrFactory = {}) {
	const isFactory = isFunction(configOrFactory);
	if (!isFactory && !isPlainObject(configOrFactory)) {
		throw new TypeError('this.collection(key, config): config must be a plain object or a factory function');
	}
	const livePath = isFactory ? null : liveStatePath(configOrFactory);
	const configMode = livePath ? CONFIG_LIVE : CONFIG_PLAIN;
	const mode = isFactory ? CONFIG_FACTORY : configMode;
	let registry = this.collections;
	if (!registry) {
		registry = new Map();
		this.collections = registry;
	}
	let handle = registry.get(key);
	if (handle && !handle.disposed) {
		wireConfigWatch(this, handle, key, configOrFactory, mode, livePath);
		return handle;
	}
	let initial;
	if (mode === CONFIG_FACTORY) {
		initial = resolveFactoryConfig(this, configOrFactory);
	} else if (mode === CONFIG_LIVE) {
		initial = resolveLiveConfig(configOrFactory, livePath);
	} else {
		initial = resolvePlainConfig(this, configOrFactory);
	}
	handle = CollectionEngine.create(this, {
		...initial.resolved,
		key,
	});
	registry.set(key, handle);
	wireConfigWatch(this, handle, key, configOrFactory, mode, livePath);
	return handle;
}
/**
 * `this.collection(key)` — the live handle for a mounted collection: drives
 * `reset()` / `loadMore()` / `attach()` / `gotoPage()` / … and reads its
 * reactive `${key}Status`. Row find/search for the same key: `this.list(key)`.
 * @param {string} stateKey - The collection's state key (its first arg).
 * @returns {CollectionEngine|null} The engine, or null if none registered.
 */
export function collectionCtrl(stateKey) {
	return this.collections?.get(stateKey) ?? null;
}
/**
 * Dispose every collection engine on this component (in-flight fetches, the
 * IntersectionObserver, scroll-report). Called from `handleDisconnect`.
 */
export function suspendCollections() {
	const registry = this.collections;
	if (!registry) {
		return;
	}
	for (const handle of registry.values()) {
		handle.suspend();
	}
}
export function disposeCollections() {
	const registry = this.collections;
	if (!registry) {
		return;
	}
	for (const handle of registry.values()) {
		handle.dispose();
	}
	// Drop the last ref — Map.clear() before null is wasted work.
	this.collections = null;
}
