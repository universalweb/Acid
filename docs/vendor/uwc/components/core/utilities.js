export function isObject(value) {
	return value !== null && typeof value === 'object';
}
export function isPlainObject(value) {
	if (typeof value !== 'object' || value === null) {
		return false;
	}
	const proto = Object.getPrototypeOf(value);
	return proto === Object.prototype || proto === null;
}
export function isString(value) {
	return typeof value === 'string';
}
export function isFunction(source) {
	return source instanceof Function;
}
export function isSymbol(value) {
	return typeof value === 'symbol';
}
export function isElement(value) {
	return value instanceof Element;
}
export function isShadowRoot(value) {
	return value instanceof ShadowRoot;
}
export function isNode(value) {
	return value instanceof Node;
}
export function isHTMLElement(value) {
	return value instanceof HTMLElement;
}
// Input types whose box holds text that the caret edits.
const TEXT_INPUT_TYPES = new Set([
	'email',
	'number',
	'password',
	'search',
	'tel',
	'text',
	'url',
]);
/**
 * Whether a node holds text that an editing chord acts on (select all, cut,
 * copy, paste, undo): a text input, a textarea or an editable box. A
 * checkbox, a range or a select takes keys but holds no text, so a chord
 * pressed on one belongs to the component around it.
 * @param {*} node - The node the key started on, composedPath()[0].
 * @returns {boolean} True when the node keeps its editing chords.
 */
export function holdsText(node) {
	if (!node || node.nodeType !== 1) {
		return false;
	}
	if (node.tagName === 'INPUT') {
		return TEXT_INPUT_TYPES.has(node.type);
	}
	if (node.tagName === 'TEXTAREA') {
		return true;
	}
	return node.isContentEditable === true;
}
/**
 * Whether a node is a form field or an editing host that keeps its own keys.
 * @param {Node|null|undefined} node - A key's origin.
 * @returns {boolean} True for an input, textarea, select or contenteditable element.
 */
export function isEditableTarget(node) {
	if (!node || node.nodeType !== 1) {
		return false;
	}
	const tag = node.tagName;
	if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
		return true;
	}
	return node.isContentEditable === true;
}
export function isCSSStyleSheet(value) {
	return value instanceof CSSStyleSheet;
}
export function isPromiseLike(value) {
	return value !== null && typeof value === 'object' && isFunction(value.then);
}
export function isPromise(value) {
	return value instanceof Promise;
}
export function isError(value) {
	return value instanceof Error;
}
export function isUndefined(value) {
	return value === undefined;
}
export function isTypeUndefined(type) {
	return type === 'undefined';
}
export function isNull(value) {
	return value === null;
}
/**
 * Strict `true` only — not truthy.
 * @param {unknown} value - Candidate.
 * @returns {boolean} True when `value === true`.
 */
export function isTrue(value) {
	return value === true;
}
/**
 * Strict `false` only — not falsy.
 * @param {unknown} value - Candidate.
 * @returns {boolean} True when `value === false`.
 */
export function isFalse(value) {
	return value === false;
}
/**
 * Native `typeof === 'boolean'`.
 * @param {unknown} value - Candidate.
 * @returns {boolean} True when `typeof value === 'boolean'`.
 */
export function isBoolean(value) {
	return typeof value === 'boolean';
}
/**
 * Native `typeof === 'number'` (`NaN` is a number).
 * @param {unknown} value - Candidate.
 * @returns {boolean} True when `typeof value === 'number'`.
 */
export function isNumber(value) {
	return typeof value === 'number';
}
/**
 * A number that is neither `NaN` nor infinite. `Number.isFinite` does not
 * coerce, so a numeric string is false.
 * @param {unknown} value - Candidate.
 * @returns {boolean} True when `value` is a finite number.
 */
export function isFiniteNumber(value) {
	return Number.isFinite(value);
}
/**
 * A finite number, or null. null, undefined and '' stay null so they do not
 * become 0; a numeric string reads as its number.
 * @param {unknown} value - Candidate number.
 * @returns {number|null} The finite number, or null.
 */
export function finiteOrNull(value) {
	if (noValue(value) || value === '') {
		return null;
	}
	const number = Number(value);
	if (Number.isFinite(number) === false) {
		return null;
	}
	return number;
}
/**
 * A number held to [min, max]. Anything that is not a finite number becomes min.
 * @param {number} value - Candidate.
 * @param {number} min - Inclusive lower bound.
 * @param {number} max - Inclusive upper bound.
 * @returns {number} The value inside the bounds.
 */
export function clamp(value, min, max) {
	if (!Number.isFinite(value)) {
		return min;
	}
	if (value < min) {
		return min;
	}
	if (value > max) {
		return max;
	}
	return value;
}
/*
 * One compare covers null and undefined. Calling isNull and isUndefined
 * measured slower for the same result.
 */
export function noValue(value) {
	return isNull(value) || isUndefined(value);
}
export function hasValue(value) {
	return noValue(value) === false;
}
export function isArray(value) {
	return Array.isArray(value);
}
/*
 * A class constructor's own prototype cannot be rewritten. An arrow, a method,
 * an async function and a bound function have no own prototype, and a plain
 * function or a generator has a writable one. Built-in constructors (Map,
 * HTMLElement) count as classes. The prototype read turns most functions away
 * before a descriptor is built. Measured 2026-11-01 in Chromium at 9.5-15ns. A
 * regex over toString() costs 40-48ns there and misses `class{}`.
 */
export function isClass(value) {
	return typeof value === 'function' && value.prototype !== undefined && Object.getOwnPropertyDescriptor(value, 'prototype')?.writable === false;
}
/*
 * WebComponent and every class that extends it. One read of the static __WC
 * marker WebComponent carries: measured 2026-11-01 in Chromium at 3.5-4.8ns,
 * half the cost of a prototype instanceof HTMLElement test.
 */
export function isWebComponentClass(value) {
	return typeof value === 'function' && value.__WC === true;
}
/*
 * What a template spot can mount: a node, or a WebComponent class whose tag
 * is defined. The spot constructs a class it is given, and a class that was
 * never defined throws on construction, so an owner that falls back to its
 * slots when nothing is mountable keeps them.
 */
export function isMountable(value) {
	return isNode(value) || (isWebComponentClass(value) && customElements.getName(value) !== null);
}
export function isMap(value) {
	return value instanceof Map;
}
export function isSet(value) {
	return value instanceof Set;
}
export function isArrayBuffer(value) {
	return value instanceof ArrayBuffer;
}
export function isUint8Array(value) {
	return value instanceof Uint8Array;
}
export function isDate(value) {
	return value instanceof Date;
}
/* A browser File. False where the platform has no File. */
export function isFile(value) {
	return Boolean(globalThis.File) && value instanceof globalThis.File;
}
/* Object.is. Zero and negative zero differ. NaN matches NaN. */
export function isSame(left, right) {
	return Object.is(left, right);
}
/* One argument. Truthy in the Boolean sense. */
export function isTruthy(value) {
	return Boolean(value);
}
/* First character uppercased. The rest stays as it is. An empty string stays empty. */
export function upperFirst(value) {
	if (isString(value) === false || value.length === 0) {
		return '';
	}
	return value.charAt(0).toUpperCase() + value.slice(1);
}
/* One test per character set, each for a single character. ASCII only, so a mask slot and a pin box take the same characters. */
const CHARACTER_SET_TESTS = new Map([
	['numeric', /[0-9]/],
	['alphabetic', /[A-Za-z]/],
	['alphanumeric', /[A-Za-z0-9]/],
]);
/**
 * The one-character test of a set: numeric, alphabetic or alphanumeric.
 * ui-input-mask reads it for its 9, a and * slots, and ui-pin-input for its type.
 * @param {string} characterSet - The set's name.
 * @returns {RegExp|null} The test, or null for a set that takes every character.
 */
export function characterSetTest(characterSet) {
	return CHARACTER_SET_TESTS.get(characterSet) ?? null;
}
export function assign(target, ...sources) {
	return Object.assign(target, ...sources);
}
export function hasOwn(obj, key) {
	return Object.hasOwn(obj, key);
}
/**
 * Zero-allocation emptiness probe. `Object.keys(obj).length === 0` allocates the
 * whole keys array purely to read its length; a for-in that returns on the first
 * own key avoids it. Hot: every connect probes `STATE` emptiness.
 * @param {object} obj - The object to test.
 * @returns {boolean} True when `obj` has at least one own enumerable key.
 */
export function hasAnyKey(obj) {
	for (const key in obj) {
		if (Object.hasOwn(obj, key)) {
			return true;
		}
	}
	return false;
}
export function keysOf(obj) {
	return Object.keys(obj);
}
export function getProto(value) {
	return Object.getPrototypeOf(value);
}
export function isStringEmpty(value) {
	return isString(value) && value.trim() === '';
}
export function isArrayEmpty(value) {
	return isArray(value) && value.length === 0;
}
export function isObjectEmpty(value) {
	return isObject(value) && Object.keys(value).length === 0;
}
export function isClassEmpty(value) {
	return Object.keys(value).length === 0;
}
// DO NOT USE THIS FOR SPECIFIC TYPES ONLY WHEN ALL TYPES MIGHT BE EXPECTED
// It is a general emptiness check. PREFER using specific checks when possible.
export function isEmpty(value) {
	if (noValue(value)) {
		return true;
	}
	if (isStringEmpty(value)) {
		return true;
	}
	if (isArrayEmpty(value)) {
		return true;
	}
	if (isObjectEmpty(value)) {
		return true;
	}
	return false;
}
export function createElementFromHTML(htmlString) {
	const template = document.createElement('template');
	template.innerHTML = htmlString.trim();
	return template.content.firstElementChild;
}
/**
 * Resolve a target spec to an element: a selector string is queried against
 * the document; an element passes straight through.
 * @param {string|Element} target - A selector, or an element that passes through.
 * @returns {*} The queried element, null when a selector matches nothing, or `target` when it is not a string.
 */
export function resolveTarget(target) {
	return isString(target) ? document.querySelector(target) : target;
}
export function callFn(fn) {
	fn();
}
export function eachArray(arr, fn) {
	const arrLength = arr.length;
	for (let index = 0; index < arrLength; index++) {
		fn(arr[index], index);
	}
}
export function eachObject(obj, fn) {
	const keys = Object.keys(obj);
	const keysLength = keys.length;
	for (let index = 0; index < keysLength; index++) {
		fn(keys[index], obj[keys[index]]);
	}
}
export function eachNodeList(list, fn) {
	const listLength = list.length;
	for (let index = 0; index < listLength; index++) {
		fn(list[index], index);
	}
}
export function queueAsyncError(error) {
	queueMicrotask(() => {
		throw error;
	});
}
export function plainEqualArray(a, b) {
	if (a === b) {
		return true;
	}
	if (a?.constructor !== b?.constructor) {
		return false;
	}
	if (a.length !== b.length) {
		return false;
	}
	for (let i = 0; i < a.length; i++) {
		if (!plainEqual(a[i], b[i])) {
			return false;
		}
	}
	return true;
}
export function plainEqualSet(a, b) {
	if (a === b) {
		return true;
	}
	if (a?.constructor !== b?.constructor) {
		return false;
	}
	for (const item of a) {
		if (!b.has(item)) {
			return false;
		}
	}
	return true;
}
export function plainEqualMap(a, b) {
	if (a === b) {
		return true;
	}
	if (a?.constructor !== b?.constructor) {
		return false;
	}
	for (const [
		key,
		value,
	] of a) {
		if (!b.has(key) || !plainEqual(value, b.get(key))) {
			return false;
		}
	}
	return true;
}
export function plainEqualPlainObject(a, b) {
	if (a === b) {
		return true;
	}
	if (a?.constructor !== b?.constructor) {
		return false;
	}
	const aKeys = Object.keys(a);
	const bKeys = Object.keys(b);
	if (aKeys.length !== bKeys.length) {
		return false;
	}
	for (const key of aKeys) {
		if (!plainEqual(a[key], b[key])) {
			return false;
		}
	}
	return true;
}
// PREFER SPECIFIC type plainEqual checks over this generic one.
export function plainEqual(a, b) {
	if (a === b) {
		return true;
	}
	if (a?.constructor !== b?.constructor) {
		return false;
	}
	if (isArray(a)) {
		return plainEqualArray(a, b);
	}
	if (isPlainObject(a)) {
		const keys = Object.keys(a);
		const keysLength = keys.length;
		if (keysLength !== Object.keys(b).length) {
			return false;
		}
		for (let index = 0; index < keysLength; index++) {
			const key = keys[index];
			if (!plainEqual(a[key], b[key])) {
				return false;
			}
		}
		return true;
	}
	return false;
}
const DOT_CODE = 46;
export function pathsOverlap(a, b) {
	if (a === b) {
		return true;
	}
	const aLen = a.length;
	const bLen = b.length;
	if (aLen < bLen) {
		return b.charCodeAt(aLen) === DOT_CODE && b.startsWith(a);
	}
	if (bLen < aLen) {
		return a.charCodeAt(bLen) === DOT_CODE && a.startsWith(b);
	}
	return false;
}
const PARSED_PATHS = new Map();
/*
 * Bound the split-path cache. Dynamic list-index paths (`items.4821.label`) mint
 * a unique key per row, so an unbounded Map pins one small array per path ever
 * seen — a slow leak across a long session churning large lists. At the cap, drop
 * the whole cache: consumers (getValueAtPath / buildIndex / collectOverlaps) read
 * the returned array locally and never retain it by identity, so a cold re-split
 * is transparent. The check rides ONLY the cache-miss branch, so a cache hit (the
 * hot path) still pays a single Map.get.
 */
const PARSED_PATHS_CAP = 10000;
export function parsePath(path) {
	if (!path) {
		return null;
	}
	let parts = PARSED_PATHS.get(path);
	if (!parts) {
		if (PARSED_PATHS.size >= PARSED_PATHS_CAP) {
			PARSED_PATHS.clear();
		}
		parts = path.split('.');
		PARSED_PATHS.set(path, parts);
	}
	return parts;
}
export function getValueAtPath(source, path) {
	const parts = parsePath(path);
	if (!parts) {
		return source;
	}
	let value = source;
	const partsLength = parts.length;
	for (let index = 0; index < partsLength; index++) {
		if (value == null) {
			return undefined;
		}
		const key = parts[index];
		if (isSet(value)) {
			value = value.has(key);
		} else if (isMap(value)) {
			value = value.get(key);
		} else {
			value = value[key];
		}
	}
	return value;
}
export function getOrInit(map, key, factory) {
	let entry = map.get(key);
	if (entry === undefined) {
		entry = factory();
		map.set(key, entry);
	}
	return entry;
}
// @engram i0://engram/atom/cuqvd7rzcplnh67pjpobx33mlm — the sharing-safety argument, grep-verified
/*
 * One WeakRef per target, ever — every subscription surface (EventEntry,
 * DelegateEntry, hotkeys, cached listeners) refs the same few components, so a
 * fresh WeakRef per registration is pure garbage. Safe to share because a
 * WeakRef is immutable and nothing keys on WeakRef identity; the ephemeron
 * entry dies with its target, so the cache pins nothing.
 */
const weakRefCache = new WeakMap();
export function weakRefFor(target) {
	let ref = weakRefCache.get(target);
	if (ref === undefined) {
		ref = new WeakRef(target);
		weakRefCache.set(target, ref);
	}
	return ref;
}
/**
 * Cache-or-build a path-keyed proxy. `builder` is any object exposing a
 * `static build(target, path, extra1, extra2)` method — typically the
 * ProxyHandler class itself. Passing a class reference (not a closure) means
 * zero arrow allocations per call: `builder.build` is a property lookup on a
 * singleton, not a fresh function. Fixed-arity extras cover every reactive
 * proxy in the codebase (max two trailing args needed; pass `undefined` for
 * sites that need fewer).
 * @param {WeakMap} cache - Target to path-map.
 * @param {object} target - The proxied object.
 * @param {string} path - The path key.
 * @param {{build: Function}} builder - Exposes `static build(target, path, extra1, extra2)`.
 * @param {*} extra1 - First trailing argument, or undefined.
 * @param {*} extra2 - Second trailing argument, or undefined.
 * @returns {object} The cached proxy, or the one `builder.build` just made.
 */
export function cachedProxy(cache, target, path, builder, extra1, extra2) {
	let pathMap = cache.get(target);
	if (!pathMap) {
		pathMap = new Map();
		cache.set(target, pathMap);
	}
	const existing = pathMap.get(path);
	if (existing) {
		return existing;
	}
	const proxy = builder.build(target, path, extra1, extra2);
	pathMap.set(path, proxy);
	return proxy;
}
export function joinPath(parentPath, key) {
	return parentPath ? `${parentPath}.${String(key)}` : String(key);
}
const CACHED_RESOLVED_PROMISE = Promise.resolve();
export function assignPromisePair(target, pairName) {
	const deferred = Promise.withResolvers();
	target[pairName] = deferred.promise;
	target[`${pairName}Resolver`] = deferred.resolve;
}
export function fireResolver(target, pairName) {
	const resolverName = `${pairName}Resolver`;
	if (target[resolverName]) {
		target[resolverName]();
		target[resolverName] = null;
		target[pairName] = CACHED_RESOLVED_PROMISE;
	}
}
/*
 * Shared init for error-channel emits — cancelable is the handled-signal:
 * a listener that recovers calls preventDefault(); unprevented falls through
 * to the raw rethrow. Module-static, zero per-error allocation.
 */
const ERROR_EMIT_OPTIONS = {
	cancelable: true,
};
/**
 * Error-as-event channel — failures surface as a cancelable, bubbling,
 * composed CustomEvent on the owning component (detail.data = the error), the
 * same bus shape as every other framework event, so apps handle them where
 * they handle everything else: `@renderError` in a template, addEventListener
 * on the element, or one delegated listener on an app shell (they bubble).
 * preventDefault() marks the error HANDLED. Nobody preventing → the original
 * error rethrows raw via queueAsyncError — silence is impossible, the default
 * is loud. This mirrors the platform's own contract (ErrorEvent /
 * unhandledrejection: preventDefault suppresses the default report).
 * @param {WebComponent} component - The component the failure belongs to.
 * @param {string} eventName - 'renderError' | 'lifecycleError'.
 * @param {unknown} error - The failure, delivered as `detail.data`.
 */
export function emitError(component, eventName, error) {
	component.lastFrameworkError = {
		channel: eventName,
		error,
	};
	if (component.emit(eventName, error, ERROR_EMIT_OPTIONS)) {
		queueAsyncError(error);
	}
}
async function awaitHookResult(result, component, errorEvent) {
	try {
		await result;
		return true;
	} catch (error) {
		emitError(component, errorEvent, error);
		return false;
	}
}
export function runHook(component, hookName, args, errorEvent = 'lifecycleError') {
	if (!component[hookName]) {
		return true;
	}
	let result;
	try {
		result = args ? component[hookName](...args) : component[hookName]();
	} catch (error) {
		emitError(component, errorEvent, error);
		return false;
	}
	if (!isPromiseLike(result)) {
		return true;
	}
	return awaitHookResult(result, component, errorEvent);
}
/*
 * Invoke `.unsubscribe()` on a teardown handle. Module-scope so
 * `set.forEach(disposeItem)` reuses one function reference.
 */
export function disposeItem(item) {
	item.unsubscribe();
}
export function clearUnsubs(set) {
	if (!set) {
		return;
	}
	set.forEach(disposeItem);
	set.clear();
}
/*
 * Tear down one handle filed in a teardown set and take it out of the set, so
 * a gesture an owner rebinds or turns off is not kept, and swept again, by the
 * disconnect. A missing handle is a no-op.
 */
export function dropUnsub(set, item) {
	if (!item) {
		return;
	}
	set?.delete(item);
	item.unsubscribe();
}
/**
 * Lifecycle disconnect sweep for a Set of subscription ENTRIES (EventEntry /
 * DelegateEntry). Distinct from `clearUnsubs` above: that one disposes a set of
 * teardown handles via `disposeItem`, this one tears down entries that
 * REMOVE THEMSELVES from the very set being walked (both `unsubscribe()`
 * implementations end in `owner.<field>?.delete(this)`), so the snapshot is
 * load-bearing, not defensive. The trailing `clear()` is the defensive half —
 * by then the set is already empty.
 * @param {Set<{unsubscribe: Function}>} entries - The owner's entry set.
 */
export function sweepEntrySet(entries) {
	if (!entries?.size) {
		return;
	}
	const snapshot = Array.from(entries);
	const snapshotLength = snapshot.length;
	for (let index = 0; index < snapshotLength; index++) {
		snapshot[index].unsubscribe();
	}
	entries.clear();
}
/**
 * Tear down a 2-level realm unsub store (Map<realm, Map<path, unsub>>): dispose
 * every per-realm submap, then drop the realms. `forEach(clearUnsubs)` passes
 * each submap as clearUnsubs's first arg (extra forEach args ignored).
 */
export function clearRealmUnsubs(store) {
	if (!store) {
		return;
	}
	store.forEach(clearUnsubs);
	store.clear();
}
// @engram i0://engram/atom/2ahh7e5npsmkiuenn5qjnx6u2a — KNOWN-3: skip-probe bake-in covers both call sites (8.39x unchanged)
/*
 * Fast membership probe for syncSubsByDiff's common case: sizes equal AND every
 * next key already subscribed. When true the diff below is provably a no-op — it
 * would dispose nothing (every current key is still in nextKeys) and subscribe
 * nothing (every next key is already in current) — so returning early elides its
 * two [...spread] snapshots. O(k) tests, zero allocation.
 */
function sameMembership(current, nextKeys) {
	if (current.size !== nextKeys.size) {
		return false;
	}
	for (const key of nextKeys) {
		if (!current.has(key)) {
			return false;
		}
	}
	return true;
}
/**
 * Keep `current` (Map<key, sub>) in sync with `nextKeys` (Set<key>).
 * Dispose the subscription for any key dropped, and subscribe only for keys newly added.
 * Returns the same `current` map (now updated). Stable keys keep their
 * subscription reference so we don't churn subscribers when state shapes
 * are unchanged — the sameMembership probe short-circuits straight to that
 * no-op on the overwhelmingly common unchanged-deps pass.
 *
 * `subscribe` is invoked as `subscribe(key, context)` — the optional 4th
 * arg carries per-call data (component, spot, …) so callers can pass a
 * module-scope first-class fn instead of a wrapper closure that captures
 * the same data. Callbacks that don't need a context simply ignore the
 * second parameter.
 * @param {Map} current - Key to subscription.
 * @param {Set} nextKeys - Keys that should stay subscribed.
 * @param {Function} subscribe - Called as `subscribe(key, context)` for a newly added key.
 * @param {*} context - Passed through as the second argument of `subscribe`.
 * @returns {Map} The same `current` map, updated.
 */
export function syncSubsByDiff(current, nextKeys, subscribe, context) {
	if (sameMembership(current, nextKeys)) {
		return current;
	}
	const entries = [...current.entries()];
	const entriesLength = entries.length;
	for (let index = 0; index < entriesLength; index += 1) {
		const key = entries[index][0];
		if (!nextKeys.has(key)) {
			disposeItem(entries[index][1]);
			current.delete(key);
		}
	}
	const nextArray = [...nextKeys];
	const nextArrayLength = nextArray.length;
	for (let index = 0; index < nextArrayLength; index += 1) {
		const key = nextArray[index];
		if (!current.has(key)) {
			current.set(key, subscribe(key, context));
		}
	}
	return current;
}
/**
 * Deep-merge two values per container-aware rules. Used when `mergeObjects` is
 * on for static-state chain merging and for ctor-arg state when the same key
 * already has a populated container.
 * Both plain objects recurse; incoming keys win on conflicts.
 * Both arrays concat (existing then incoming).
 * Both Sets become their union.
 * Both Maps become a new Map; incoming wins on key conflict.
 * Any other shape pair lets incoming win (replace).
 * Always returns a fresh container at the top level so callers can own it.
 * @param {*} existing - The value already held.
 * @param {*} incoming - The value being folded in.
 * @returns {*} The merged value. A fresh container when both sides are the same container kind, otherwise `incoming`.
 */
export function deepMerge(existing, incoming) {
	if (isPlainObject(existing) && isPlainObject(incoming)) {
		const out = {
			...existing,
		};
		const keys = Object.keys(incoming);
		const keysLength = keys.length;
		for (let index = 0; index < keysLength; index++) {
			const key = keys[index];
			out[key] = deepMerge(existing[key], incoming[key]);
		}
		return out;
	}
	if (isArray(existing) && isArray(incoming)) {
		return [...existing, ...incoming];
	}
	if (isSet(existing) && isSet(incoming)) {
		return new Set([...existing, ...incoming]);
	}
	if (isMap(existing) && isMap(incoming)) {
		return new Map([...existing, ...incoming]);
	}
	return incoming;
}
/**
 * Recursive *container* clone — gives each instance its own owned-shape graph
 * for state purposes.
 * Arrays and plain objects recurse, and each element or value is smartClone'd.
 * Maps and Sets become a new container with entries copied by reference
 * (matches `new Map(orig)` / `new Set(orig)`; an entry that's an object stays
 * shared — JS would mutate it by reference anyway, and deep-cloning
 * keyed-collection entries forks singletons).
 * Class instances, Date, RegExp, functions, and primitives pass through.
 * Used by the framework to materialize instance state: the constructor clones each
 * container value of the chain-merged `static state` template per instance (base.js), so
 * every component owns its own outer objects/arrays/Maps/Sets while primitives, functions,
 * and class instances are shared by assignment. Provided constructor state is NOT cloned
 * (caller-owned) — only the keys it does not carry fall back to a cloned static default.
 * @param {*} value - The value to clone.
 * @returns {*} A container the caller owns, or `value` when it is not a container.
 */
export function smartClone(value) {
	if (!isObject(value)) {
		return value;
	}
	if (isArray(value)) {
		const out = new Array(value.length);
		const valueLength = value.length;
		for (let index = 0; index < valueLength; index++) {
			out[index] = smartClone(value[index]);
		}
		return out;
	}
	if (isMap(value)) {
		return new Map(value);
	}
	if (isSet(value)) {
		return new Set(value);
	}
	if (isPlainObject(value)) {
		const out = {};
		const keys = Object.keys(value);
		const keysLength = keys.length;
		for (let index = 0; index < keysLength; index++) {
			const key = keys[index];
			out[key] = smartClone(value[key]);
		}
		return out;
	}
	return value;
}
// @engram i0://engram/atom/2ahh7e5npsmkiuenn5qjnx6u2a — X6: cache reuse, never pop (1.53x)
/*
 * Descend via the shared parsePath cache (write paths share the read path's
 * vocabulary, so hits are near-guaranteed) and address the final key BY INDEX.
 * Never parts.pop(): the returned array is the cached instance every future read
 * of this path reuses, so mutating it would corrupt them. The single-key path
 * keeps its includes('.') shortcut to skip the Map lookup entirely.
 */
export function setValueAtPath(source, path, value) {
	if (!path.includes('.')) {
		source[path] = value;
		return;
	}
	const parts = parsePath(path);
	const lastIndex = parts.length - 1;
	let cursor = source;
	for (let index = 0; index < lastIndex; index++) {
		const part = parts[index];
		if (!isPlainObject(cursor[part]) && !isArray(cursor[part])) {
			cursor[part] = {};
		}
		cursor = cursor[part];
	}
	cursor[parts[lastIndex]] = value;
}
/**
 * Buffer / TypedArray / DataView / ArrayBuffer → URL-safe base64 string
 * (unpadded). Modern path is the native `Uint8Array.prototype.toBase64` (TC39,
 * see MDN `Uint8Array/toBase64#alphabet`); falls back to the platform `Buffer`
 * (global in the viat client) and finally a `btoa` encoder for older engines.
 * Any binary view is normalized to its underlying bytes first, so a non-Uint8
 * typed array / DataView encodes its real bytes rather than its element values.
 * @param {Uint8Array|ArrayBuffer|ArrayBufferView} source - The bytes to encode.
 * @returns {string} URL-safe base64 with the padding removed.
 */
export function toBase64Url(source) {
	let bytes;
	if (isUint8Array(source)) {
		bytes = source;
	} else if (isArrayBuffer(source)) {
		bytes = new Uint8Array(source);
	} else {
		bytes = new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
	}
	if (bytes.toBase64) {
		return bytes.toBase64({
			alphabet: 'base64url',
			omitPadding: true,
		});
	}
	const platformBuffer = globalThis.Buffer;
	if (platformBuffer) {
		return platformBuffer.from(bytes).toString('base64url');
	}
	let binary = '';
	const chunkSize = 0x8000;
	for (let offset = 0; offset < bytes.length; offset += chunkSize) {
		binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
	}
	const standardBase64 = btoa(binary);
	return standardBase64
		.split('+')
		.join('-')
		.split('/')
		.join('_')
		.split('=')
		.join('');
}
