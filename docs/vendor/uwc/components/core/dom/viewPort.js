/*
 * viewPort — shared IntersectionObserver pool for scroll-driven visibility.
 *
 * Two modes (also exposed as behaviors: view-paint, view-lazy):
 *
 *   paint (visual hide) — element stays in the DOM tree, layout size is
 *     reserved via contain-intrinsic-size, but the browser may skip paint /
 *     some style work for off-screen content (`content-visibility: auto`).
 *     Lightest ongoing cost once mounted.
 *
 *   lazy — element starts paint-suppressed (`content-visibility: hidden`)
 *     until it first intersects the root; then switches to paint mode and
 *     optionally invokes onReady (for host code that defers heavy work).
 *
 * Both modes share one IntersectionObserver per (root, rootMargin, threshold)
 * key so a gallery of hundreds of sections does not open hundreds of observers.
 */
const DEFAULT_ROOT_MARGIN = '200px 0px';
const DEFAULT_THRESHOLD = 0;
/** @type {Map<string, IntersectionObserver>} */
const observers = new Map();
/** @type {WeakMap<Element, { mode: string, onReady?: Function, once: boolean, ready: boolean }>} */
const metaByElement = new WeakMap();
/** Identity key per scroll root — two un-ided scrollers must not share an observer. */
const rootKeys = new WeakMap();
let rootKeySeq = 0;
function observerKey(root, rootMargin, threshold) {
	let rootId = 'viewport';
	if (root) {
		rootId = rootKeys.get(root);
		if (!rootId) {
			rootKeySeq += 1;
			rootId = `root-${rootKeySeq}`;
			rootKeys.set(root, rootId);
		}
	}
	return `${rootId}|${rootMargin}|${threshold}`;
}
function dispatchEntries(entries) {
	const entryCount = entries.length;
	for (let index = 0; index < entryCount; index += 1) {
		const entry = entries[index];
		const element = entry.target;
		const meta = metaByElement.get(element);
		if (!meta) {
			continue;
		}
		if (entry.isIntersecting) {
			enterView(element, meta, entry);
			if (meta.once === true) {
				unobserveInView(element);
			}
		} else {
			leaveView(element, meta, entry);
		}
	}
}
function getObserver(root, rootMargin, threshold) {
	const key = observerKey(root, rootMargin, threshold);
	let observer = observers.get(key);
	if (!observer) {
		observer = new IntersectionObserver(dispatchEntries, {
			root: root || null,
			rootMargin,
			threshold,
		});
		observers.set(key, observer);
	}
	return observer;
}
/**
 * Apply paint-only suppression: DOM + layout remain, paint can be skipped.
 * @param {Element} element - Target.
 * @param {string} [blockSize] - contain-intrinsic-block-size (e.g. 'auto 14rem').
 */
export function applyViewPaint(element, blockSize) {
	if (!element) {
		return;
	}
	element.style.contentVisibility = 'auto';
	element.style.containIntrinsicBlockSize = blockSize || 'auto 12rem';
	element.toggleAttribute('data-view-paint', true);
}
/**
 * Suppress paint until first in-view, then unlock to paint mode.
 * @param {Element} element - Target.
 * @param {string} [blockSize] - Placeholder block size while hidden.
 */
export function applyViewLazy(element, blockSize) {
	if (!element) {
		return;
	}
	element.style.contentVisibility = 'hidden';
	element.style.containIntrinsicBlockSize = blockSize || 'auto 12rem';
	element.toggleAttribute('data-view-lazy', true);
	element.toggleAttribute('data-view-ready', false);
}
function unlockLazy(element, meta) {
	element.style.contentVisibility = 'auto';
	element.toggleAttribute('data-view-ready', true);
	meta.ready = true;
	if (typeof meta.onReady === 'function') {
		meta.onReady.call(meta.thisArg, element);
	}
}
function enterView(element, meta, entry) {
	if (meta.mode === 'lazy' && meta.ready !== true) {
		unlockLazy(element, meta);
	}
	if (typeof meta.onEnter === 'function') {
		meta.onEnter.call(meta.thisArg, element, entry);
	}
	if (meta.emit === true) {
		element.dispatchEvent(new CustomEvent('view:enter', {
			bubbles: true,
			composed: true,
			detail: {
				data: {
					ratio: entry?.intersectionRatio ?? 0,
				},
			},
		}));
	}
}
function leaveView(element, meta, entry) {
	if (typeof meta.onLeave === 'function') {
		meta.onLeave.call(meta.thisArg, element, entry);
	}
	if (meta.emit === true) {
		element.dispatchEvent(new CustomEvent('view:leave', {
			bubbles: true,
			composed: true,
			detail: {
				data: {
					ratio: entry?.intersectionRatio ?? 0,
				},
			},
		}));
	}
}
/**
 * Observe an element for viewport (or scroll-root) entry.
 * Pass emit:true for a composed `view:enter` (detail.data.ratio) — the
 * delegated near-view surface; do not add a second observer module.
 * @param {Element} element - Target.
 * @param {object} [options] - Options.
 * @param {Element|null} [options.root] - Scroll root (null = viewport).
 * @param {string} [options.rootMargin] - IO rootMargin.
 * @param {number} [options.threshold] - IO threshold.
 * @param {'paint'|'lazy'} [options.mode] - Visibility strategy.
 * @param {boolean} [options.once] - Unobserve after first enter.
 * @param {boolean} [options.applyStyles] - Apply content-visibility (default true).
 * @param {boolean} [options.emit] - Dispatch composed view:enter on the element.
 * @param {string} [options.blockSize] - contain-intrinsic-block-size.
 * @param {Function} [options.onReady] - Lazy unlock callback.
 * @param {Function} [options.onEnter] - Every enter (if not once).
 * @param {Function} [options.onLeave] - Every leave (once:false). Paint styles stay; the browser owns leave paint.
 * @param {object} [options.thisArg] - `this` for onEnter / onLeave / onReady.
 * @returns {Function} Unobserve disposer.
 */
export function observeInView(element, options) {
	if (!element) {
		return function noopUnobserve() {};
	}
	const root = options?.root ?? null;
	const rootMargin = options?.rootMargin || DEFAULT_ROOT_MARGIN;
	const threshold = options?.threshold ?? DEFAULT_THRESHOLD;
	const mode = options?.mode === 'lazy' ? 'lazy' : 'paint';
	const once = options?.once !== false;
	const applyStyles = options?.applyStyles !== false;
	if (applyStyles) {
		if (mode === 'lazy') {
			applyViewLazy(element, options?.blockSize);
		} else {
			applyViewPaint(element, options?.blockSize);
		}
	}
	const meta = {
		mode,
		once,
		emit: options?.emit === true,
		ready: mode !== 'lazy',
		onReady: options?.onReady,
		onEnter: options?.onEnter,
		onLeave: options?.onLeave,
		thisArg: options?.thisArg,
	};
	metaByElement.set(element, meta);
	const observer = getObserver(root, rootMargin, threshold);
	observer.observe(element);
	return function dispose() {
		unobserveInView(element);
	};
}
/**
 * Stop observing and clear meta (styles left as last applied).
 * @param {Element} element - Target.
 */
export function unobserveInView(element) {
	const meta = metaByElement.get(element);
	if (!meta) {
		return;
	}
	metaByElement.delete(element);
	// Best-effort unobserve on every live observer (element can only be on one).
	observers.forEach((observer) => {
		observer.unobserve(element);
	});
}
/**
 * Wire every matching descendant under `root` (default: element itself).
 * @param {Element} host - Root to query.
 * @param {string} selector - e.g. '.demo, .cat-section'.
 * @param {object} [options] - Passed to observeInView.
 * @param {Function} [options.onDiscover] - Called with each matched node before observe.
 * @returns {Function} Dispose all.
 */
export function observeAll(host, selector, options) {
	if (!host?.querySelectorAll) {
		return function noop() {};
	}
	const nodes = host.querySelectorAll(selector);
	const disposers = [];
	const nodeCount = nodes.length;
	const onDiscover = options?.onDiscover;
	for (let index = 0; index < nodeCount; index += 1) {
		const node = nodes[index];
		if (typeof onDiscover === 'function') {
			onDiscover.call(options?.thisArg, node);
		}
		disposers.push(observeInView(node, options));
	}
	return function disposeAll() {
		const count = disposers.length;
		for (let index = 0; index < count; index += 1) {
			disposers[index]();
		}
	};
}
