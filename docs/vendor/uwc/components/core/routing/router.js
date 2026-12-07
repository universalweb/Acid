// Generic URL router for the WebComponent framework — the app-agnostic engine
// that replaces the hand-rolled per-app router. Built on the History API: routes
// match against the pathname AFTER the configured `root` is stripped, so an app
// mounted under a subdirectory (`/new/`) still resolves `/swap/` correctly.
//
// Routes support `:name` parameters — `{ id: 'transaction', path: '/tx/:id/' }`
// matches `/tx/abc123/` → `params = { id: 'abc123' }`. Values are URI-decoded on
// extract and URI-encoded when building a URL.
//
// TWO advances over a plain router, both driven by real needs:
//
//  1. OWN REACTIVE STORE. Every navigation publishes the resolved route into a
//     dedicated `Store` (`routerStore`) instead of polluting the app-wide
//     `globalState` with `route*` keys. Components consume it through the named-
//     store channel: `static stores = { router: routerStore }` + `this.stores.
//     router.activeView`, `bind('stores.router.path')`, or `this.observeStore`.
//     `trail` is the root-first crumb chain ({ id, label, href, icon }), walked
//     from each route's `parent` id across the live layers.
//
//  2. LAYERED ROUTES. One engine holds a priority-ordered stack of `RouteLayer`s
//     behind a SINGLE popstate listener and a SINGLE capture-phase link
//     interceptor. Resolution walks layers by priority (a login flow lazily
//     `addLayer`s its user routes at a higher priority; the same URL resolves to
//     the user route while present and falls through to the default layer once
//     `removeLayer` drops it at logout). Adding/removing a layer re-resolves the
//     current URL immediately. This keeps the initial public bundle small while
//     richer logged-in routes load on demand.
//
// HISTORY REQUESTS. `router:back` and `router:forward` are reserved event names:
// any component emits one (cancelable, bubbling to the document) to ask the app
// to step through its history, so nothing imports the router. A started engine
// answers on the document, after anything nearer has had its say: a listener
// that calls preventDefault has taken the request and the router stands down.
// The engine marks a request it answered the same way, so the emitter sees it
// handled. The store publishes `canGoBack` and `canGoForward`, so a control
// draws only the step there is somewhere to take. With no router started the
// events reach nobody and nothing happens.
//
// A lazily-loaded module reaches the live engine through `Router.primary`, so it
// never needs a handle to the app that created the router. An AppShell sets it
// as it primes, before the first paint, so a link painted then can urlFor;
// otherwise `start()` sets it.
import { defaultLogger } from '../debug/logger.js';
import { Store } from '../state/globalState.js';
import { isObject, isString } from '../utilities.js';
export const ROUTER_CONFIG = {
	root: '/',
	interceptLinks: true,
	store: null,
	routes: [],
	fallback: null,
};
// The store components bind — one shared reactive slice for the whole app's
// route state. A bespoke router may pass its own `store` in config instead.
export const routerStore = Store.create();
// The reserved history requests. Components emit these names as plain strings.
export const ROUTER_EVENTS = Object.freeze({
	back: 'router:back',
	forward: 'router:forward',
});
const DEFAULT_LAYER = 'default';
const REGEX_ESCAPE = /[.+*?^${}()|[\]\\]/g;
const PARAM_TOKEN = /:([A-Za-z_][A-Za-z0-9_]*)/g;
// Keys the store publish owns — a route entry may NOT use them as custom fields
// (the core publish pass overwrites them) and they never spread as custom keys.
// `id`/`path` ARE legitimate route fields (handled by the core pass); the rest
// are engine-internal or published-output names.
const RESERVED_ROUTE_KEYS = new Set([
	'id',
	'path',
	'params',
	'query',
	'layer',
	'activeView',
	'trail',
	'hash',
	'canGoBack',
	'canGoForward',
	'layerName',
	'paramNames',
	'regex',
]);
// The published-output names an app route entry must not shadow — a subset of the
// reserved set minus the legitimate `id`/`path`/internal-compile fields. A hit is
// a silent-overwrite footgun, so it warns at compile time.
const OUTPUT_RESERVED_KEYS = new Set([
	'params',
	'query',
	'layer',
	'activeView',
	'trail',
	'hash',
	'canGoBack',
	'canGoForward',
]);
function readFragmentFrom(hash) {
	if (!hash || hash.length < 2) {
		return '';
	}
	const raw = hash.slice(1);
	if (!raw.includes('%')) {
		return raw;
	}
	try {
		return decodeURIComponent(raw);
	} catch {
		return raw;
	}
}
function readFragment() {
	return readFragmentFrom(globalThis.location?.hash || '');
}
function withFragment(url, fragment) {
	if (!fragment) {
		return url;
	}
	return `${url}#${encodeURIComponent(fragment)}`;
}
/*
 * Ids live on hosts inside nested shadow trees. getElementById stops at
 * the first shadow root, and a light-DOM child of a shadowed host is
 * invisible to that root. Walk each host's light tree, then its shadow.
 */
function searchFragment(scope, selector) {
	if (!scope?.querySelector) {
		return null;
	}
	const direct = scope.querySelector(selector);
	if (direct) {
		return direct;
	}
	const nodes = scope.querySelectorAll('*');
	const count = nodes.length;
	for (let index = 0; index < count; index += 1) {
		const child = nodes[index];
		const light = child.querySelector?.(selector);
		if (light) {
			return light;
		}
		if (child.shadowRoot) {
			const found = searchFragment(child.shadowRoot, selector);
			if (found) {
				return found;
			}
		}
	}
	return null;
}
function findFragmentNode(node, id) {
	if (!node || !id) {
		return null;
	}
	if (node.nodeType === 1 && node.id === id) {
		return node;
	}
	const selector = `#${globalThis.CSS.escape(id)}`;
	const light = searchFragment(node, selector);
	if (light) {
		return light;
	}
	if (node.shadowRoot) {
		return searchFragment(node.shadowRoot, selector);
	}
	return null;
}
function trimSlashes(value) {
	let next = value;
	if (!next.startsWith('/')) {
		next = `/${next}`;
	}
	if (!next.endsWith('/')) {
		next = `${next}/`;
	}
	return next;
}
function normalizePath(value) {
	if (!value || value === '/') {
		return '/';
	}
	return trimSlashes(value);
}
function findAnchor(path) {
	const pathLength = path.length;
	for (let index = 0; index < pathLength; index += 1) {
		const node = path[index];
		if (node?.tagName === 'A') {
			return node;
		}
	}
	return null;
}
function buildQueryString(query) {
	if (!query || !isObject(query)) {
		return '';
	}
	const params = new URLSearchParams();
	const keys = Object.keys(query).sort();
	const keysLength = keys.length;
	for (let index = 0; index < keysLength; index += 1) {
		const key = keys[index];
		const value = query[key];
		if (value == null || value === '') {
			continue;
		}
		params.set(key, String(value));
	}
	return params.toString();
}
// Dev-only guard: a route entry using a published-output name as a custom field
// would be silently clobbered by the core publish pass. Warn at compile so it is
// caught at authoring, not by a mystery-missing field at runtime.
function warnReservedRouteKeys(route) {
	const keys = Object.keys(route);
	const keysLength = keys.length;
	for (let index = 0; index < keysLength; index += 1) {
		const key = keys[index];
		if (OUTPUT_RESERVED_KEYS.has(key)) {
			defaultLogger.warn('router', `Route "${route.id ?? route.path}" declares reserved field "${key}" — it is overwritten by the published route state; rename it.`);
		}
	}
}
function compileRoute(route, layerName) {
	warnReservedRouteKeys(route);
	const path = normalizePath(route.path);
	const paramNames = [];
	const tokenMatches = path.matchAll(PARAM_TOKEN);
	for (const tokenMatch of tokenMatches) {
		paramNames.push(tokenMatch[1]);
	}
	const escaped = path.replace(REGEX_ESCAPE, '\\$&');
	const pattern = escaped.replace(PARAM_TOKEN, '([^/]+)');
	return {
		...route,
		path,
		layerName,
		paramNames,
		regex: new RegExp(`^${pattern}$`),
	};
}
function compileRoutes(routes, layerName) {
	const source = routes || [];
	const sourceLength = source.length;
	const compiled = new Array(sourceLength);
	for (let index = 0; index < sourceLength; index += 1) {
		compiled[index] = compileRoute(source[index], layerName);
	}
	return compiled;
}
function extractParams(route, match) {
	const params = {};
	const paramNames = route.paramNames;
	const paramNamesLength = paramNames.length;
	for (let index = 0; index < paramNamesLength; index += 1) {
		const paramName = paramNames[index];
		const raw = match[index + 1];
		// decodeURIComponent throws on a malformed %-sequence in an external URL;
		// fall back to the raw capture rather than reject the whole match.
		try {
			params[paramName] = decodeURIComponent(raw);
		} catch {
			params[paramName] = raw;
		}
	}
	return params;
}
// Priority DESC, then insertion sequence DESC — a later-added layer of equal
// priority wins, so a freshly registered login layer shadows the default.
function compareLayers(left, right) {
	if (left.priority !== right.priority) {
		return right.priority - left.priority;
	}
	return right.sequence - left.sequence;
}
/*
 * What history keeps for an entry. History clones its state, so the params and
 * the query are copied into plain objects: a caller may hand back the reactive
 * ones the router store publishes, and those cannot be cloned.
 */
function historyState(route, params, query) {
	return {
		routeId: route.id,
		params: {
			...params,
		},
		query: {
			...query,
		},
	};
}
/*
 * A fallback is a route, or the id of one of the layer's own routes. One of
 * those routes, given as itself or by id, is the route the layer compiled, so
 * it is not compiled twice. Compiled as a route, an id was a nameless route on
 * '/' that drew an empty view. An id that names none of them is reported, and
 * the layer keeps no fallback.
 */
function layerFallback(fallback, layerName, sourceRoutes, routes) {
	if (!fallback) {
		return null;
	}
	const routeCount = routes.length;
	for (let index = 0; index < routeCount; index += 1) {
		if (sourceRoutes[index] === fallback || routes[index].id === fallback) {
			return routes[index];
		}
	}
	if (!isString(fallback)) {
		return compileRoute(fallback, layerName);
	}
	defaultLogger.warn('router', `Layer "${layerName}" names fallback "${fallback}", which is none of its route ids; it keeps no fallback.`);
	return null;
}
/*
 * Navigate once the link's click has reached every listener. The router reads
 * links in the capture phase, so a navigation there swapped the page out
 * before the link's own handlers ran, and what they emitted came from a tree
 * no longer in the document. The window's bubble listener is the last one a
 * click reaches, still inside the press. The timer routes a click whose
 * propagation a handler stopped. Whichever comes first navigates, once.
 */
class HeldNavigation {
	static create(router, domEvent, matched, query, fragment) {
		const held = new HeldNavigation(router, domEvent, matched, query, fragment);
		globalThis.addEventListener('click', held);
		globalThis.setTimeout(HeldNavigation.finishLater, 0, held);
		return held;
	}
	static finishLater(held) {
		held.finish();
	}
	constructor(router, domEvent, matched, query, fragment) {
		this.router = router;
		this.domEvent = domEvent;
		this.matched = matched;
		this.query = query;
		this.fragment = fragment;
		this.pending = true;
	}
	handleEvent(windowEvent) {
		if (windowEvent === this.domEvent) {
			this.finish();
		}
	}
	finish() {
		if (!this.pending) {
			return;
		}
		this.pending = false;
		globalThis.removeEventListener('click', this);
		this.router.navigate(this.matched.route.id, this.matched.params, this.query, this.fragment);
	}
}
// One priority band of routes. A layer owns its compiled routes (declaration
// order preserved — literal segments before `:param` captures) and an optional
// fallback used when nothing in ANY layer matches.
export class RouteLayer {
	constructor(layerName, config = {}, sequence = 0) {
		this.name = layerName;
		this.priority = config.priority ?? 0;
		this.sequence = sequence;
		this.routes = compileRoutes(config.routes, layerName);
		this.fallback = layerFallback(config.fallback, layerName, config.routes || [], this.routes);
	}
}
// Handle returned by `router.on()` — an object with an `unsubscribe()` so the
// callback channel matches the store `Subscription` shape.
class RouterSubscription {
	constructor(router, handler) {
		this.router = router;
		this.handler = handler;
	}
	unsubscribe() {
		this.router.handlers.delete(this.handler);
	}
}
export class Router {
	// The app's engine, which a module reaches to `addLayer` or `urlFor` without
	// a handle to the app. Set by the AppShell that primes it, or else by the
	// first `start()`; cleared by its `stop()`, started or not.
	static primary = null;
	static create(config) {
		return new Router(config);
	}
	static is(value) {
		return value instanceof Router;
	}
	constructor(config = {}) {
		const merged = {
			...ROUTER_CONFIG,
			...config,
		};
		this.root = trimSlashes(merged.root || '/');
		this.interceptLinks = merged.interceptLinks !== false;
		this.store = merged.store || routerStore;
		this.layerMap = new Map();
		this.layerList = [];
		this.layerSequence = 0;
		this.handlers = new Set();
		this.current = null;
		this.started = false;
		this.linkTarget = null;
		this.publishedCustomKeys = [];
		// A fragment its writer already brings into view (replaceFragment scrolled).
		this.scrolledFragment = null;
		// The declarative default layer. Only THIS layer auto-falls-back to its
		// first route (ported from the app router); `addLayer` layers stay
		// fallback-null so they fall THROUGH instead of capturing unmatched URLs.
		if (merged.routes?.length || merged.fallback) {
			const routes = merged.routes || [];
			this.addLayer(DEFAULT_LAYER, {
				routes,
				fallback: merged.fallback || routes[0] || null,
				priority: 0,
			});
		}
	}
	handleEvent(domEvent) {
		if (domEvent.type === 'popstate') {
			this.scrolledFragment = null;
			this.dispatch(this.currentPath());
			return;
		}
		if (domEvent.type === 'hashchange') {
			this.scrolledFragment = null;
			this.publishState();
			return;
		}
		if (domEvent.type === 'click') {
			this.handleLinkClick(domEvent);
			return;
		}
		if (domEvent.type === ROUTER_EVENTS.back || domEvent.type === ROUTER_EVENTS.forward) {
			this.handleHistoryRequest(domEvent);
		}
	}
	/*
	 * A component asked for a step through history. A listener that already
	 * took the request (preventDefault) keeps it. Otherwise the engine steps
	 * and marks the request taken, so a second engine does not step again.
	 */
	handleHistoryRequest(domEvent) {
		if (domEvent.defaultPrevented) {
			return;
		}
		const stepped = domEvent.type === ROUTER_EVENTS.back ? this.back() : this.forward();
		if (stepped) {
			domEvent.preventDefault();
		}
	}
	/**
	 * Whether history has an earlier entry of this app to step back to. The
	 * Navigation API knows its own entries. Without it, any earlier entry in
	 * the tab counts.
	 * @returns {boolean} True when Back has somewhere to go.
	 */
	canGoBack() {
		const sessionNavigation = globalThis.navigation;
		if (sessionNavigation) {
			return sessionNavigation.canGoBack === true;
		}
		return (globalThis.history?.length ?? 0) > 1;
	}
	/**
	 * Whether history has a later entry to step forward to. Only the
	 * Navigation API can say, so without it Forward is not offered.
	 * @returns {boolean} True when Forward has somewhere to go.
	 */
	canGoForward() {
		return globalThis.navigation?.canGoForward === true;
	}
	/**
	 * Step back one history entry. The popstate that follows resolves the
	 * address like any other Back, so the route store publishes as usual.
	 * @returns {boolean} False when there was nowhere to go.
	 */
	back() {
		if (!this.canGoBack()) {
			return false;
		}
		globalThis.history.back();
		return true;
	}
	/**
	 * Step forward one history entry.
	 * @returns {boolean} False when there was nowhere to go.
	 */
	forward() {
		if (!this.canGoForward()) {
			return false;
		}
		globalThis.history.forward();
		return true;
	}
	handleLinkClick(domEvent) {
		if (domEvent.defaultPrevented || domEvent.button !== 0) {
			return;
		}
		if (domEvent.metaKey || domEvent.ctrlKey || domEvent.shiftKey || domEvent.altKey) {
			return;
		}
		const anchor = findAnchor(domEvent.composedPath());
		if (!anchor) {
			return;
		}
		if (anchor.target && anchor.target !== '_self') {
			return;
		}
		if (anchor.hasAttribute('download')) {
			return;
		}
		const rel = (anchor.getAttribute('rel') || '').toLowerCase();
		if (rel.split(/\s+/).includes('external')) {
			return;
		}
		const href = anchor.getAttribute('href');
		if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
			return;
		}
		// Explicit escape hatch — the author wants a real navigation (full reload,
		// leave the SPA). Honoured before route resolution so the browser does its
		// default thing.
		if (anchor.hasAttribute('data-route-passthrough')) {
			return;
		}
		const url = new URL(href, globalThis.location.href);
		if (url.origin !== globalThis.location.origin) {
			return;
		}
		const matched = this.matchPath(this.toAppPath(url.pathname));
		if (!matched) {
			return;
		}
		domEvent.preventDefault();
		HeldNavigation.create(this, domEvent, matched, Object.fromEntries(url.searchParams), readFragmentFrom(url.hash));
	}
	addLayer(layerName, layerConfig = {}) {
		this.layerSequence += 1;
		const layer = new RouteLayer(layerName, layerConfig, this.layerSequence);
		this.layerMap.set(layerName, layer);
		this.sortLayers();
		this.refresh();
		return layer;
	}
	removeLayer(layerName) {
		if (!this.layerMap.delete(layerName)) {
			return false;
		}
		this.sortLayers();
		this.refresh();
		return true;
	}
	getLayer(layerName) {
		return this.layerMap.get(layerName) || null;
	}
	hasLayer(layerName) {
		return this.layerMap.has(layerName);
	}
	sortLayers() {
		const layers = [...this.layerMap.values()];
		layers.sort(compareLayers);
		this.layerList = layers;
	}
	// After a layer mutation, re-resolve the current URL: a started engine
	// dispatches (may redirect to a fallback — the logout-off-a-user-URL case);
	// an unstarted one just republishes the store with no history side effects.
	refresh() {
		if (this.started) {
			this.dispatch(this.currentPath());
			return;
		}
		this.prime();
	}
	resolveFallback() {
		const layers = this.layerList;
		const layersLength = layers.length;
		for (let index = 0; index < layersLength; index += 1) {
			if (layers[index].fallback) {
				return layers[index].fallback;
			}
		}
		return null;
	}
	toAppPath(pathname) {
		if (!pathname) {
			return '/';
		}
		if (this.root === '/') {
			return normalizePath(pathname);
		}
		if (pathname === this.root || `${pathname}/` === this.root) {
			return '/';
		}
		if (pathname.startsWith(this.root)) {
			return normalizePath(pathname.slice(this.root.length - 1));
		}
		return normalizePath(pathname);
	}
	currentPath() {
		return this.toAppPath(globalThis.location?.pathname || '/');
	}
	currentQuery() {
		const search = globalThis.location?.search || '';
		if (!search) {
			return {};
		}
		return Object.fromEntries(new URLSearchParams(search));
	}
	matchPath(path) {
		const target = normalizePath(path);
		const layers = this.layerList;
		const layersLength = layers.length;
		for (let layerIndex = 0; layerIndex < layersLength; layerIndex += 1) {
			const routes = layers[layerIndex].routes;
			const routesLength = routes.length;
			for (let routeIndex = 0; routeIndex < routesLength; routeIndex += 1) {
				const route = routes[routeIndex];
				const match = route.regex.exec(target);
				if (match) {
					return {
						route,
						params: extractParams(route, match),
					};
				}
			}
		}
		return null;
	}
	findById(id) {
		if (!id) {
			return null;
		}
		const layers = this.layerList;
		const layersLength = layers.length;
		for (let layerIndex = 0; layerIndex < layersLength; layerIndex += 1) {
			const routes = layers[layerIndex].routes;
			const routesLength = routes.length;
			for (let routeIndex = 0; routeIndex < routesLength; routeIndex += 1) {
				if (routes[routeIndex].id === id) {
					return routes[routeIndex];
				}
			}
		}
		return null;
	}
	findByPath(path) {
		return this.matchPath(path)?.route ?? null;
	}
	resolve(target) {
		if (target == null || target === '') {
			return this.resolveFallback();
		}
		if (isObject(target)) {
			if (target.regex && target.path) {
				return target;
			}
			if (target.id) {
				return this.findById(target.id);
			}
			return this.resolveFallback();
		}
		if (isString(target)) {
			if (target.startsWith('/')) {
				return this.findByPath(target) || this.resolveFallback();
			}
			return this.findById(target) || this.resolveFallback();
		}
		return this.resolveFallback();
	}
	/**
	 * The route a target names and the params it carries. A path target brings
	 * the params its match extracted ('/tx/42/' on '/tx/:id/' gives id '42');
	 * the caller's params win over them.
	 * @param {string|object|null} target - A path, a route id or a route.
	 * @param {object} [params] - Params the caller passes.
	 * @returns {{route: object|null, params: object}} The route and the merged params.
	 */
	resolveTarget(target, params = {}) {
		if (isString(target) && target.startsWith('/')) {
			const matched = this.matchPath(target);
			if (matched) {
				return {
					route: matched.route,
					params: {
						...matched.params,
						...params,
					},
				};
			}
		}
		return {
			route: this.resolve(target),
			params,
		};
	}
	urlFor(target, params = {}, query = {}) {
		const resolved = this.resolveTarget(target, params);
		const route = resolved.route;
		if (!route) {
			return this.root;
		}
		let path = route.path;
		if (route.paramNames?.length) {
			const paramNamesLength = route.paramNames.length;
			for (let index = 0; index < paramNamesLength; index += 1) {
				const paramName = route.paramNames[index];
				const value = resolved.params?.[paramName];
				if (value == null) {
					return this.root;
				}
				path = path.replace(`:${paramName}`, encodeURIComponent(value));
			}
		}
		const basePath = path === '/' ? this.root : this.root + path.slice(1);
		const queryString = buildQueryString(query);
		return queryString ? `${basePath}?${queryString}` : basePath;
	}
	fragment() {
		return readFragment();
	}
	/*
	 * The page renders after the route publish. A patch pass settles
	 * whenRendered before new children connect, so a later epoch is waited
	 * out. The caller then scrollToFragment.
	 */
	async whenRendered(page) {
		if (!page) {
			return null;
		}
		if (page.pendingConnect) {
			await page.pendingConnect;
		}
		const lifecycle = page.lifecycle;
		if (!lifecycle?.whenRendered) {
			return page;
		}
		for (let spin = 0; spin < 4; spin += 1) {
			const epoch = lifecycle.renderedEpoch || 0;
			await lifecycle.whenRendered;
			await Promise.resolve();
			if ((lifecycle.renderedEpoch || 0) === epoch) {
				break;
			}
		}
		return page;
	}
	// `id` defaults to the fragment. A demos route passes its view, which is not in the hash.
	scrollToFragment(root, id = this.fragment()) {
		if (!isString(id) || id === '' || !root) {
			return false;
		}
		// Its writer brings it into view: an instant scroll here would cut that glide short.
		if (id === this.scrolledFragment) {
			this.scrolledFragment = null;
			return true;
		}
		const target = findFragmentNode(root, id);
		if (!target || typeof target.scrollIntoView !== 'function') {
			return false;
		}
		target.scrollIntoView({
			block: 'start',
			behavior: 'auto',
		});
		return true;
	}
	/**
	 * Put a fragment in the URL. A writer that brings the target into view
	 * itself (an outline rail gliding to its section) passes scrolled, so the
	 * route reaction that follows does not scroll there again. Each write adds
	 * a history entry, so Back returns to the fragment before it. A fragment
	 * that names a view of the page rather than a place in it (an open tab)
	 * passes replace: it rewrites the current entry, so Back leaves the page.
	 * @param {string} id - The fragment, without its '#'.
	 * @param {{scrolled?: boolean, replace?: boolean}} [options] - scrolled: the writer scrolls to the target. replace: rewrite the current history entry instead of adding one.
	 * @returns {void}
	 */
	replaceFragment(id, options) {
		const fragment = isString(id) ? id : '';
		const base = `${globalThis.location?.pathname || ''}${globalThis.location?.search || ''}`;
		const next = withFragment(base, fragment);
		const current = `${base}${globalThis.location?.hash || ''}`;
		if (current === next) {
			return;
		}
		if (options?.replace === true) {
			globalThis.history.replaceState(globalThis.history.state, '', next);
		} else {
			globalThis.history.pushState(globalThis.history.state, '', next);
		}
		this.scrolledFragment = options?.scrolled === true ? this.fragment() : null;
		this.publishState();
	}
	// Resolve + publish the current URL WITHOUT touching history or attaching
	// listeners — safe to call before render (so a deep link paints its target
	// page on first paint) and on every layer mutation of an unstarted engine.
	prime() {
		const matched = this.matchPath(this.currentPath());
		const route = matched?.route || this.resolveFallback();
		if (!route) {
			return null;
		}
		this.notify(route, matched?.params || {}, this.currentQuery());
		return route;
	}
	start() {
		if (this.started) {
			return this.current;
		}
		this.started = true;
		Router.primary ??= this;
		globalThis.addEventListener('popstate', this);
		globalThis.addEventListener('hashchange', this);
		globalThis.document?.addEventListener(ROUTER_EVENTS.back, this);
		globalThis.document?.addEventListener(ROUTER_EVENTS.forward, this);
		if (this.interceptLinks) {
			this.attachLinkListener(globalThis.document);
		}
		return this.dispatch(this.currentPath());
	}
	stop() {
		// A shell that leaves before it starts its router releases it too, so the
		// next shell's router can be primary.
		if (Router.primary === this) {
			Router.primary = null;
		}
		if (!this.started) {
			return;
		}
		this.started = false;
		globalThis.removeEventListener('popstate', this);
		globalThis.removeEventListener('hashchange', this);
		globalThis.document?.removeEventListener(ROUTER_EVENTS.back, this);
		globalThis.document?.removeEventListener(ROUTER_EVENTS.forward, this);
		this.detachLinkListener();
	}
	attachLinkListener(target = globalThis.document) {
		if (!target || this.linkTarget) {
			return;
		}
		this.linkTarget = target;
		target.addEventListener('click', this, true);
	}
	detachLinkListener() {
		if (!this.linkTarget) {
			return;
		}
		this.linkTarget.removeEventListener('click', this, true);
		this.linkTarget = null;
	}
	navigate(target, params = {}, query = {}, fragment = '') {
		this.scrolledFragment = null;
		const resolved = this.resolveTarget(target, params);
		const route = resolved.route;
		if (!route) {
			return null;
		}
		const url = withFragment(this.urlFor(route, resolved.params, query), fragment);
		const currentUrl = `${globalThis.location?.pathname || ''}${globalThis.location?.search || ''}${globalThis.location?.hash || ''}`;
		if (currentUrl !== url) {
			globalThis.history.pushState(historyState(route, resolved.params, query), '', url);
		}
		this.notify(route, resolved.params, query);
		return route;
	}
	// The fourth argument is the fragment. Pass '' to leave the hash off. The default keeps the one already in the address.
	replace(target, params = {}, query = {}, fragment = this.fragment()) {
		// A writer sets the flag after this returns. Clearing here keeps a later replace from reusing it.
		this.scrolledFragment = null;
		const resolved = this.resolveTarget(target, params);
		const route = resolved.route;
		if (!route) {
			return null;
		}
		const url = withFragment(this.urlFor(route, resolved.params, query), fragment);
		globalThis.history.replaceState(historyState(route, resolved.params, query), '', url);
		this.notify(route, resolved.params, query);
		return route;
	}
	dispatch(path) {
		// Back and Forward restore an address and scroll to it. The flag belongs to the write that just returned.
		this.scrolledFragment = null;
		const matched = this.matchPath(path);
		if (matched) {
			this.notify(matched.route, matched.params, this.currentQuery());
			return matched.route;
		}
		const fallback = this.resolveFallback();
		if (!fallback) {
			return null;
		}
		const fallbackUrl = this.urlFor(fallback);
		if (globalThis.location?.pathname !== fallbackUrl) {
			globalThis.history.replaceState({
				routeId: fallback.id,
				redirectedFrom: path,
			}, '', fallbackUrl);
		}
		this.notify(fallback, {}, {});
		return fallback;
	}
	notify(route, params = {}, query = {}) {
		this.current = {
			...route,
			params,
			query,
		};
		this.publishState();
		this.fireHandlers();
	}
	/*
	 * Root-first chain for the matched route. Only the live layer stack can
	 * build it: a later addLayer is invisible to a route table copied at boot.
	 * `parent` is another route id. A missing parent ends the walk. A cycle
	 * ends it too. Href ignores the current query — ancestor crumbs are routes,
	 * not the filtered page. Label falls back to id.
	 */
	trailFor(route, params) {
		const chain = [];
		const seen = new Set();
		let cursor = route;
		while (cursor) {
			const key = cursor.id || cursor.path;
			if (!key || seen.has(key)) {
				break;
			}
			seen.add(key);
			chain.push(cursor);
			if (!isString(cursor.parent) || !cursor.parent) {
				break;
			}
			cursor = this.findById(cursor.parent);
		}
		const trail = [];
		for (let index = chain.length - 1; index >= 0; index -= 1) {
			const entry = chain[index];
			const label = isString(entry.label) && entry.label ? entry.label : (entry.id || '');
			trail.push({
				id: entry.id || '',
				label,
				href: this.urlFor(entry, params),
				icon: isString(entry.icon) ? entry.icon : '',
			});
		}
		return trail;
	}
	// Publish the resolved route into the store in three passes: (1) null out
	// custom keys the previous route published that this one lacks (so a stale
	// `filter` never lingers), (2) spread this route's own custom fields, (3)
	// write the core keys last so they always win. The store's equality guard
	// suppresses no-op notifications.
	publishState() {
		const route = this.current ?? {};
		const update = {};
		const previousKeys = this.publishedCustomKeys;
		const previousKeysLength = previousKeys.length;
		for (let index = 0; index < previousKeysLength; index += 1) {
			const key = previousKeys[index];
			if (!Object.hasOwn(route, key)) {
				update[key] = null;
			}
		}
		const customKeys = [];
		const routeKeys = Object.keys(route);
		const routeKeysLength = routeKeys.length;
		for (let index = 0; index < routeKeysLength; index += 1) {
			const key = routeKeys[index];
			if (RESERVED_ROUTE_KEYS.has(key)) {
				continue;
			}
			update[key] = route[key];
			customKeys.push(key);
		}
		update.id = route.id ?? '';
		update.path = this.currentPath();
		update.params = route.params ?? {};
		update.query = route.query ?? {};
		update.layer = route.layerName ?? '';
		update.activeView = route.view || route.section || route.id || '';
		update.hash = this.fragment();
		update.canGoBack = this.canGoBack();
		update.canGoForward = this.canGoForward();
		update.trail = this.trailFor(route, route.params ?? {});
		this.store.set(update);
		this.publishedCustomKeys = customKeys;
	}
	fireHandlers() {
		const current = this.current;
		for (const handler of this.handlers) {
			handler(current);
		}
	}
	on(handler) {
		this.handlers.add(handler);
		return new RouterSubscription(this, handler);
	}
	off(handler) {
		this.handlers.delete(handler);
	}
}
