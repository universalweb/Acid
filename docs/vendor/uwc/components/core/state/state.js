import { defaultLogger } from '../debug/logger.js';
import { Perf } from '../debug/perf.js';
import { PHASE } from '../lifecycle/phase.js';
import {
	cachedProxy,
	deepMerge,
	getValueAtPath,
	hasOwn,
	isArray,
	isMap,
	isObject,
	isPlainObject,
	isPromiseLike,
	isSet,
	isSymbol,
	joinPath,
	keysOf,
	pathsOverlap,
	plainEqual,
	queueAsyncError,
	runHook,
	setValueAtPath,
} from '../utilities.js';
import {
	attachObserver,
	attachObserverKeys,
	ComponentSubscriptionTracker,
	PathSubscriptions,
	TrackedBundle,
} from './pathSubscriptions.js';
export const STATE_PATH = Symbol('statePath');
/**
 * Concrete bus for a single component's reactive state. Owns a reference to
 * the component so `getValue` and `onFlush` are prototype methods — zero
 * per-component arrow allocations, monomorphic shape across every bus.
 * The render pipeline integration lives on `onFlush`: each flush kicks the
 * component's `updateView` and forwards any async rejection to the global
 * error queue (matching the pre-refactor config-arrow behavior).
 */
class ComponentStateBus extends PathSubscriptions {
	/*
	 * The local renderDep Set channel (see render.js subscribeRenderDeps). Bare
	 * `${this.state.x}` reads all share one idempotent handler
	 * (markRenderDirty), one target (the component), the once-per-batch
	 * contract, and this 1:1 bus — so they need no Subscription objects and no
	 * buckets: one lazy Set of paths replaces per-dep Subscription + bucket-Set
	 * + unsub-map machinery on the create path. `nestedRenderDepCount` keeps
	 * the flat fast path honest: 0 dotted deps ⇒ a changed path overlaps at
	 * most its exact key or its first segment — two O(1) probes.
	 */
	// @engram i0://engram/atom/zjykqfbmw2w2wrdjegnjdvl2c2 — why local renderDeps need no Subscription objects; global/private realms stay on the legacy route
	renderDeps = null;
	nestedRenderDepCount = 0;
	constructor(component) {
		super();
		this.component = component;
	}
	getValue(path) {
		return getValueAtPath(this.component.STATE, path);
	}
	/**
	 * Re-sync the channel to this render pass's tracked local deps. Unchanged
	 * vocabularies (the overwhelmingly common warm pass) run two zero-alloc
	 * probe loops; adds/removes adjust in place. `null`/empty clears — the
	 * template stopped reading local state bare.
	 * @param {Set<string>|null} nextPaths - The pass's tracked local dep paths.
	 */
	syncRenderDeps(nextPaths) {
		const current = this.renderDeps;
		if (!nextPaths || nextPaths.size === 0) {
			if (current !== null && current.size) {
				current.clear();
				this.nestedRenderDepCount = 0;
			}
			return;
		}
		if (current === null) {
			const fresh = new Set();
			let freshNested = 0;
			for (const path of nextPaths) {
				fresh.add(path);
				if (path.indexOf('.') !== -1) {
					freshNested += 1;
				}
			}
			this.renderDeps = fresh;
			this.nestedRenderDepCount = freshNested;
			return;
		}
		let nested = this.nestedRenderDepCount;
		for (const path of current) {
			if (!nextPaths.has(path)) {
				current.delete(path);
				if (path.indexOf('.') !== -1) {
					nested -= 1;
				}
			}
		}
		for (const path of nextPaths) {
			if (!current.has(path)) {
				current.add(path);
				if (path.indexOf('.') !== -1) {
					nested += 1;
				}
			}
		}
		this.nestedRenderDepCount = nested;
	}
	clearRenderDeps() {
		if (this.renderDeps !== null) {
			this.renderDeps = null;
			this.nestedRenderDepCount = 0;
		}
	}
	/*
	 * flush() calls this before the bucket dispatch and outside its `subs`
	 * gate. First overlapping path wins — the dirty flag is idempotent, so
	 * short-circuiting preserves the once-per-batch contract. renderDep
	 * handlers ignore the bus-passed value, so no getValue runs here at all.
	 */
	matchRenderDeps(replaceAll, changed) {
		const renderDeps = this.renderDeps;
		if (renderDeps === null || renderDeps.size === 0) {
			return;
		}
		if (replaceAll) {
			this.component.markRenderDirty();
			return;
		}
		const changedLength = changed.length;
		for (let index = 0; index < changedLength; index++) {
			if (this.renderDepHit(changed[index])) {
				this.component.markRenderDirty();
				return;
			}
		}
	}
	renderDepHit(changedPath) {
		const renderDeps = this.renderDeps;
		if (renderDeps.has(changedPath)) {
			return true;
		}
		/*
		 * All-flat deps: the only other possible overlap is the changed path's
		 * first segment (a deeper write under a bare dep — 'a.b' hits dep 'a').
		 * Any dotted dep forces the full overlap scan; dep sets are small.
		 */
		if (this.nestedRenderDepCount === 0) {
			const dotIndex = changedPath.indexOf('.');
			return dotIndex !== -1 && renderDeps.has(changedPath.slice(0, dotIndex));
		}
		for (const depPath of renderDeps) {
			if (pathsOverlap(depPath, changedPath)) {
				return true;
			}
		}
		return false;
	}
	onFlush() {
		const component = this.component;
		/*
		 * updateView's render side is already gated on `!templateBuilt`, so a flush
		 * that left templateBuilt === true (a surgical spot batch — bind()/list/
		 * two-way patched in place via drainSpots, no bare `${this.state.x}`
		 * renderDep to flip the flag) has exactly ONE residual task: `onStateChange?.()`.
		 * With no such hook, updateView is a pure no-op that STILL allocates a promise
		 * every flush (it is async) — skip it. A renderDep flip (templateBuilt false)
		 * or a live onStateChange both fall through to the real call, so the render
		 * path and the once-per-flush onStateChange contract (incl. replaceState's
		 * zero-subs guarantee, which keys on the hook's presence) stay intact.
		 */
		if (component.templateBuilt === true && !component.onStateChange) {
			return;
		}
		const result = component.updateView();
		if (isPromiseLike(result)) {
			result.catch(queueAsyncError);
		}
	}
}
/**
 * Lazy-init for a component's reactive bus. Single chokepoint so engine
 * callers (render.js subscribeRenderDeps, template.js subscribeStatePath)
 * don't each open-code the `??= new ComponentStateBus(...)` pattern.
 * @param {WebComponent} component - The owning component.
 * @returns {ComponentStateBus} The component's reactive state bus.
 */
export function ensureStateBus(component) {
	if (!component.stateBus) {
		component.stateBus = new ComponentStateBus(component);
	}
	return component.stateBus;
}
/**
 * A per-component LOCAL realm — the object-reference replacement for a bare
 * (unprefixed) dependency string. Carries the component's bus (preserved across
 * replaceState) and reads/writes against the LIVE STATE/stateProxy so it
 * survives state replacement. `global:false` → renderDep subscription picks the
 * plain markRenderDirty. Cached on the component so its identity is stable — it
 * is the key for the tracking accumulator Map and for spot realm resolution.
 */
class LocalRealm {
	constructor(component) {
		this.component = component;
		this.bus = ensureStateBus(component);
		this.global = false;
		/*
		 * Own the flag so render.js's `realm.sharedBus` marker pick is a
		 * monomorphic own-property read across every realm type (StoreRealm
		 * sets it true). The local bus IS the component's stateBus, so its
		 * onFlush → updateView already drives the render; not shared.
		 */
		this.sharedBus = false;
	}
	read(path) {
		return getValueAtPath(this.component.STATE, path);
	}
	/*
	 * App-facing hand-off: the live `stateProxy` value at `path`. Engine
	 * internals keep `read()` (raw STATE).
	 */
	readReactive(path) {
		return getValueAtPath(this.component.stateProxy, path);
	}
	write(path, value) {
		setValueAtPath(this.component.stateProxy, path, value);
	}
}
export function localRealm(component) {
	if (!component.localRealmRef) {
		component.localRealmRef = new LocalRealm(component);
	}
	return component.localRealmRef;
}
function notifyStateChange(component, changedPath) {
	ensureStateBus(component).notify(changedPath);
	/*
	 * A linked attribute reflects here, the one path every reactive top-level
	 * write takes. Unlinked instances pay the null check and nothing else.
	 * The method lives on the component: this module cannot import attrs.js.
	 */
	if (component.attrLinks !== null) {
		component.reflectLinkedState(changedPath);
	}
}
/**
 * `static properties` may declare a path `react: false` — a non-reactive path
 * is written straight through to STATE but fires no notification, so it never
 * schedules a render or a spot patch. Default (no entry) is reactive.
 * @param {WebComponent} component - The owning component.
 * @param {string} fullPath - The dotted state path being written.
 * @returns {boolean} True when a write to the path should notify subscribers.
 */
function pathIsReactive(component, fullPath) {
	const propertyIndex = component.propertyIndex;
	if (!propertyIndex || !propertyIndex.hasNonReactive) {
		return true;
	}
	return !propertyIndex.nonReactivePaths.has(fullPath);
}
/**
 * Deliver a path on a child's own bus when that path is reactive.
 * A deep write under a shared object does not change the top-level
 * reference, so assignState stays silent and the child has to hear the
 * relative path itself. One gate for the `.state=` carrier and for a
 * component list row.
 * @param {WebComponent} childComponent - The linked child or the list row.
 * @param {string} relativePath - Path relative to the child's state root.
 * @returns {void}
 */
export function notifyReactivePath(childComponent, relativePath) {
	if (pathIsReactive(childComponent, relativePath)) {
		notifyStateChange(childComponent, relativePath);
	}
}
/**
 * Forwards deep changes on a SOURCE bus subtree to a CHILD component's own bus,
 * translating the absolute source path to the child-relative path. Installed
 * when a parent passes a SHARED reactive object via `.state=`: the child holds
 * the same object by reference, but a deep mutation made through the source
 * proxy notifies only the source's bus — so without this bridge the child's
 * spots never re-read. Delivering the precise deep path (not a blanket re-fire)
 * lets a list spot take its force-assign partial branch, which a top-level
 * notify would skip for an unchanged item reference. One instance per linked
 * child; the handler lives on the prototype so the bus dispatches
 * `handler.call(target, value, changedPath)` with zero per-link closure.
 */
class StateCarrierForwarder {
	constructor(childComponent, sourcePath) {
		this.childComponent = childComponent;
		this.sourcePath = sourcePath;
		this.prefixLength = sourcePath.length + 1;
	}
	forward(value, changedPath) {
		/*
		 * A change AT or above the source path (the whole shared object replaced)
		 * is already delivered by the `.state=` re-merge; only DEEP sub-paths
		 * need bridging.
		 */
		if (changedPath.length <= this.prefixLength) {
			return;
		}
		notifyReactivePath(this.childComponent, changedPath.slice(this.prefixLength));
	}
}
/**
 * Bridge a child's reactive bus to the SOURCE realm of a shared object passed
 * via `.state=`, so deep mutations made through the source proxy reach the
 * child's spots. Idempotent per (child, source bus + path): re-applying the same
 * `.state=` value keeps the existing record (resuming it when suspended); a
 * different source replaces it. The carrier subscription lives on the FOREIGN
 * source bus, NOT in the child's own-state `stateUnsubs` path-tracker —
 * co-mingling the two keyspaces let an `unobserve(key)` on a same-named child
 * key tear the bridge down as collateral (`removeByKey` is path-keyed and the
 * carrier was bucketed under the SOURCE path). The record lives on
 * `childComponent.stateCarrier` for the child's whole life: the disconnect sweep
 * suspends it, the next connect resumes it, destroy releases it. It also records
 * the `sourceComponent` so the REVERSE leg (forwardSharedWriteToSource) can mirror
 * a child-origin top-level write back onto the source — the carrier is the single
 * home for both directions.
 * @param {WebComponent} childComponent - The component receiving `.state=`.
 * @param {object} carrier - The incoming proxy's `{realm, path}` carrier.
 */
export function linkStateCarrier(childComponent, carrier) {
	const sourceBus = carrier.realm?.bus;
	const sourcePath = carrier.path;
	/*
	 * A ROOT carrier — `.state=${this.state}` passes the WHOLE state, path ''.
	 * There is no subtree prefix to strip, and by `pathsOverlap` semantics a ''
	 * subscription never matches a deep changed path, so the bridge could not
	 * fire anyway. Skip it: whole-state sharing keeps its existing double-proxy +
	 * `.state=` re-merge behavior. Only a NAMED subtree (`.state=${this.state.dock}`)
	 * gets the bridge — the carry-down pattern this targets.
	 */
	if (!sourceBus || sourcePath === '') {
		return;
	}
	const existing = childComponent.stateCarrier;
	if (existing?.sourceBus === sourceBus && existing.sourcePath === sourcePath) {
		resumeStateCarrier(childComponent);
		return;
	}
	existing?.subscription?.unsubscribe();
	childComponent.stateCarrier = {
		sourceBus,
		sourcePath,
		sourceComponent: carrier.realm.component,
		forwarder: new StateCarrierForwarder(childComponent, sourcePath),
		subscription: null,
	};
	resumeStateCarrier(childComponent);
}
// @engram i0://engram/atom/naq5zoijkouuapkdgoeictz7rg — suspend/resume contract; why a move keeps the original binding
/**
 * Hold a child's `.state=` carrier while it is detached. The subscription lives on
 * a FOREIGN bus (the source component's), so it is deliberately absent from this
 * component's `stateUnsubs` path-tracker and the disconnect sweep would miss it —
 * the disconnect lifecycle calls this alongside `stateUnsubs.clear()`. The source
 * bus lets go of the child (no forwarding into a detached node, no pin) and the
 * reverse leg goes quiet, but the record stays: the owner re-commits `.state=` only
 * when its bound subtree changes, so without the record a reconnect would sit
 * unbridged until then. Idempotent.
 * @param {WebComponent} component - The component whose carrier to suspend.
 */
export function suspendStateCarrier(component) {
	const carrier = component.stateCarrier;
	if (!carrier?.subscription) {
		return;
	}
	carrier.subscription.unsubscribe();
	carrier.subscription = null;
}
/**
 * Restore a suspended `.state=` carrier on connect, wherever the child now lives.
 * The binding belongs to the owner's template spot, which keeps targeting this node
 * across a move — the same reason a portal's atomic move keeps it — so a reconnect
 * under a new parent resumes the original source; a new parent that binds its own
 * `.state=` replaces the record through `linkStateCarrier`. Dropped only when the
 * source component has been destroyed. Held off while the child sits detached after
 * a disconnect; a pre-connect link (the constructor's upgrade rescue) subscribes at
 * once.
 * @param {WebComponent} component - The component whose carrier to resume.
 */
export function resumeStateCarrier(component) {
	const carrier = component.stateCarrier;
	if (!carrier || carrier.subscription || (component.isDisconnected && !component.isConnected)) {
		return;
	}
	if (carrier.sourceComponent?.isDestroyed) {
		component.stateCarrier = null;
		return;
	}
	carrier.subscription = carrier.sourceBus.subscribe(carrier.sourcePath, StateCarrierForwarder.prototype.forward, carrier.forwarder, true);
}
/**
 * Release a child's `.state=` carrier for good — terminal destroy. Suspends the
 * foreign-bus subscription and drops the record so no later connect can resume it.
 * Idempotent: a child that never received a shared `.state=` has no carrier.
 * @param {WebComponent} component - The component whose carrier to release.
 */
export function unlinkStateCarrier(component) {
	if (!component.stateCarrier) {
		return;
	}
	suspendStateCarrier(component);
	component.stateCarrier = null;
}
// @engram i0://engram/atom/h2wb63dnopqr4ihusxvvl2yhw3 — why the rescue route must link too; happy-dom hides it
/**
 * Apply a parent's `.state=` binding to this component. The passed object's
 * top-level keys MERGE into state through `assignState`, and a shared reactive
 * proxy additionally links the carrier (`linkStateCarrier`): a deep mutation made
 * through the owner's proxy notifies only the OWNER's bus, so without the bridge
 * the child's spots never re-read and a child-origin top-level primitive write
 * never mirrors back to the source. A plain literal carries no realm and stays a
 * one-shot merge. This is the one application path for both routes a binding
 * arrives by: the template commit onto an upgraded child, and the constructor
 * rescue of a value committed while the child was still un-upgraded. The rescue
 * route is the normal first render, because spots commit into an inert
 * `<template>` clone before the fragment is inserted and its elements upgrade.
 * @param {*} value - The `.state=` value; only a plain object merges, only a state proxy links.
 */
export function applyStateBinding(value) {
	this.assignState(value);
	const carrier = value?.[STATE_PATH];
	if (carrier) {
		linkStateCarrier(this, carrier);
	}
}
function throwCollectionMutate() {
	throw new Error('Do not mutate Map/Set proxy properties directly. Use .set() or .add() instead.');
}
function throwCollectionDelete() {
	throw new Error('Do not delete Map/Set proxy properties directly. Use .delete() instead.');
}
/**
 * Reactive facade for a Set/Map stored under STATE. Every operation lives on
 * the prototype — one function shape across every collection in the app,
 * zero closures + zero `.bind` per instance. Per-instance cost is the four
 * fields below. Mutating methods notify the component bus via the joined
 * (path + key) path; pass-throughs forward to the underlying target.
 *
 * Why a facade behind a Proxy: keeping the Proxy lets us reject foreign
 * `set` / `deleteProperty` and intercept the STATE_PATH symbol read; making
 * the facade the proxy target (instead of the raw Set/Map) means the proxy's
 * `get` dispatches via the facade's prototype chain. The handler overrides
 * `getPrototypeOf` to return `Set.prototype` / `Map.prototype` so external
 * `instanceof Set/Map` checks (e.g. Template.js list-rendering) still pass.
 */
class ReactiveCollection {
	constructor(target, component, path, asMap) {
		this.target = target;
		this.component = component;
		this.path = path;
		this.asMap = asMap;
		this.carrier = null;
	}
	notifyKey(key) {
		notifyStateChange(this.component, joinPath(this.path, key));
	}
	add(item) {
		if (this.target.has(item)) {
			return this.target;
		}
		this.target.add(item);
		this.notifyKey(item);
		return this.target;
	}
	set(key, value) {
		if (this.target.has(key) && this.target.get(key) === value) {
			return this.target;
		}
		this.target.set(key, value);
		this.notifyKey(key);
		return this.target;
	}
	delete(key) {
		if (!this.target.has(key)) {
			return false;
		}
		this.target.delete(key);
		this.notifyKey(key);
		return true;
	}
	clear() {
		if (!this.target.size) {
			return;
		}
		const keys = this.asMap ? [...this.target.keys()] : [...this.target];
		this.target.clear();
		const keysLength = keys.length;
		for (let keyIndex = 0; keyIndex < keysLength; keyIndex++) {
			this.notifyKey(keys[keyIndex]);
		}
	}
	has(key) {
		return this.target.has(key);
	}
	get(key) {
		return this.target.get(key);
	}
	forEach(callback) {
		return this.target.forEach(callback);
	}
	keys() {
		return this.target.keys();
	}
	values() {
		return this.target.values();
	}
	entries() {
		return this.target.entries();
	}
	get size() {
		return this.target.size;
	}
	[Symbol.iterator]() {
		return this.target[Symbol.iterator]();
	}
}
/**
 * Stateless proxy handler shared by every reactive collection — all four
 * traps live on the prototype, no per-proxy state. `get` defers to the
 * facade's prototype dispatch so methods invoked via the proxy receive the
 * proxy as their receiver, which then forwards their `this.target` /
 * `this.component` reads back through the same trap. `getPrototypeOf`
 * reports Set/Map's prototype so `instanceof Set/Map` keeps working.
 */
class CollectionProxyHandler {
	static instance = new CollectionProxyHandler();
	static create(target, component, path, asMap) {
		return cachedProxy(component.proxyCache, target, path, CollectionProxyHandler, component, asMap);
	}
	static build(target, path, component, asMap) {
		const facade = new ReactiveCollection(target, component, path, asMap);
		return new Proxy(facade, CollectionProxyHandler.instance);
	}
	get(facade, key, receiver) {
		if (key === STATE_PATH) {
			/*
			 * Singleton handler → cache the carrier on the per-(target,path)
			 * facade. localRealm(component) and path are stable for its life.
			 */
			facade.carrier ??= {
				realm: localRealm(facade.component),
				path: facade.path,
			};
			return facade.carrier;
		}
		return Reflect.get(facade, key, receiver);
	}
	set() {
		throwCollectionMutate();
	}
	deleteProperty() {
		throwCollectionDelete();
	}
	getPrototypeOf(facade) {
		return facade.asMap ? Map.prototype : Set.prototype;
	}
}
function makeCollectionProxy(target, component, path, asMap) {
	return CollectionProxyHandler.create(target, component, path, asMap);
}
function reportWastedStateSet(target, key, value, fullPath, component) {
	if (!plainEqual(target[key], value)) {
		return null;
	}
	return `[${component.tagName}] wasted set on "${fullPath}" — new value is structurally equal to current but a different reference; reuse the existing reference to avoid re-render.`;
}
/**
 * Reverse leg of the `.state=` carrier. A child that received a shared object via
 * `.state=${parent.state.foo}` holds the source's NESTED objects by reference — so a
 * deep write already reaches the parent through the shared proxy. But a TOP-LEVEL
 * PRIMITIVE (e.g. `activeIndex`) was copied by VALUE at merge time and cannot be shared by
 * reference, so a child-origin write to it would otherwise never reach the parent's
 * object. Mirror such a write back onto the source proxy so the shared object stays in
 * sync from EITHER origin. Three constraints keep it safe and loop-free. Only TOP-LEVEL
 * writes reach here (the set trap gates on `path === ''`); nested keys already share via
 * the double-proxy, so they need no mirror. Only keys the SOURCE already owns are mirrored
 * — a child-private key (declared in the child's own `static state`, absent from the
 * passed object) stays local. And the mirror is skipped when the source already holds the
 * value: a no-op, and the echo break — the mirror write notifies the source bus, whose
 * forward carrier only re-NOTIFIES the child (no write back through the child proxy), so
 * the exchange converges. The initial `.state=` merge writes raw `STATE` via `assignState`
 * (not through the proxy), so it never triggers this leg — only genuine
 * `child.state.key = value` writes do.
 * @param {WebComponent} childComponent - The component whose state was written.
 * @param {string} key - The top-level state key that changed.
 * @param {*} value - The newly written value.
 */
function forwardSharedWriteToSource(childComponent, key, value) {
	const carrier = childComponent.stateCarrier;
	// A suspended carrier (child detached) mirrors nothing until a connect resumes it.
	if (!carrier?.subscription || !carrier.sourceComponent) {
		return;
	}
	const sourceComponent = carrier.sourceComponent;
	const sourceObject = getValueAtPath(sourceComponent.STATE, carrier.sourcePath);
	if (!sourceObject || !hasOwn(sourceObject, key) || sourceObject[key] === value) {
		return;
	}
	setValueAtPath(sourceComponent.stateProxy, joinPath(carrier.sourcePath, key), value);
}
/**
 * Top-level accessor dispatch — a `set foo(v)` declared in `static state`,
 * fired with `this === component`. Every caller-provided write (the proxy,
 * `assignState`, `replaceState`, and the constructor arg) comes through here.
 * Notifies the path so spots subscribed to the key re-evaluate. A getter-only
 * key rejects the write and creates no data property. `silent` skips that
 * notification; the setter still runs, and a setter that writes `this.state.*`
 * notifies those keys through the proxy.
 * @param {WebComponent} component - The owning component.
 * @param {string} key - The top-level key being written.
 * @param {*} value - The value to pass to the setter.
 * @param {boolean} [silent] - Skip the accessor-key notification.
 * @returns {boolean} True when the key is an accessor and the write is handled.
 */
function applyTopLevelAccessor(component, key, value, silent) {
	const propertyIndex = component.propertyIndex;
	if (!propertyIndex?.hasAccessors) {
		return false;
	}
	const setter = propertyIndex.setters.get(key);
	if (setter) {
		setter.call(component, value);
		if (silent === true) {
			return true;
		}
		const accessorPath = String(key);
		if (pathIsReactive(component, accessorPath)) {
			notifyStateChange(component, accessorPath);
		}
		return true;
	}
	return propertyIndex.getters.has(key);
}
/**
 * Copy caller-provided data keys onto `bag`. Accessor keys are withheld: a
 * setter is returned for `commitProvidedAccessors`, and a getter-only key is
 * dropped so it never becomes an own data property. `merge` deep-merges data
 * keys and still passes an accessor value through whole.
 * @param {WebComponent} component - The owning component. `hasAccessors` is true.
 * @param {object} bag - The STATE object that receives data keys.
 * @param {object} providedState - Caller-provided top-level state.
 * @param {boolean} merge - Deep-merge data keys instead of replacing them.
 * @returns {object|null} Accessor keys to commit, or null when there are none.
 */
export function adoptProvidedData(component, bag, providedState, merge) {
	const propertyIndex = component.propertyIndex;
	const setters = propertyIndex.setters;
	const getters = propertyIndex.getters;
	const keys = keysOf(providedState);
	const keysLength = keys.length;
	let accessors = null;
	for (let keyIndex = 0; keyIndex < keysLength; keyIndex += 1) {
		const key = keys[keyIndex];
		if (setters.has(key)) {
			accessors ??= {};
			accessors[key] = providedState[key];
			continue;
		}
		if (getters.has(key)) {
			continue;
		}
		const incoming = providedState[key];
		if (merge) {
			bag[key] = deepMerge(bag[key], incoming);
		} else {
			bag[key] = incoming;
		}
	}
	return accessors;
}
/**
 * Run withheld accessor keys through `applyTopLevelAccessor`.
 * @param {WebComponent} component - The owning component. The state proxy exists.
 * @param {object} accessors - Accessor key → caller value.
 * @returns {void}
 */
export function commitProvidedAccessors(component, accessors) {
	const keys = keysOf(accessors);
	const keysLength = keys.length;
	for (let keyIndex = 0; keyIndex < keysLength; keyIndex += 1) {
		const key = keys[keyIndex];
		applyTopLevelAccessor(component, key, accessors[key]);
	}
}
/**
 * Single trap shape shared by every state proxy. Methods live on the prototype
 * so JIT can monomorphize get/set/deleteProperty across all instances; each
 * proxy only pays for a 2-field handler instance, not 3 fresh closures.
 * Recursion goes through StateProxyHandler.create (a static factory) instead
 * of a free function so the class avoids forward references.
 */
class StateProxyHandler {
	constructor(component, path) {
		this.component = component;
		this.path = path;
		this.carrier = null;
		// Per-key child-proxy cache — skips joinPath + WeakMap/Map on hot re-reads.
		this.children = null;
	}
	static create(target, component, path = '') {
		return cachedProxy(component.proxyCache, target, path, StateProxyHandler, component);
	}
	static build(target, path, component) {
		return new Proxy(target, new StateProxyHandler(component, path));
	}
	/*
	 * Resolve a nested container to its proxy. Handler-local Map keyed by
	 * property key; hit when the raw source identity is unchanged. Miss still
	 * goes through cachedProxy so cross-handler aliasing stays correct.
	 */
	childProxy(key, propertyValue) {
		const entry = this.children?.get(key);
		if (entry && entry.source === propertyValue) {
			return entry.proxy;
		}
		const nestedPath = entry?.path ?? joinPath(this.path, key);
		let proxy;
		if (isArray(propertyValue) || isPlainObject(propertyValue)) {
			proxy = StateProxyHandler.create(propertyValue, this.component, nestedPath);
		} else if (isSet(propertyValue)) {
			proxy = makeCollectionProxy(propertyValue, this.component, nestedPath, false);
		} else if (isMap(propertyValue)) {
			proxy = makeCollectionProxy(propertyValue, this.component, nestedPath, true);
		} else {
			return propertyValue;
		}
		(this.children ??= new Map()).set(key, {
			source: propertyValue,
			path: nestedPath,
			proxy,
		});
		return proxy;
	}
	get(target, key) {
		// Live path meta for ensure/collection(this.state.itemsConfig) and tooling.
		if (key === STATE_PATH) {
			// Per-(target,path) handler — path/component/target immutable, cache once.
			this.carrier ??= {
				path: this.path,
				component: this.component,
				target,
			};
			return this.carrier;
		}
		if (isSymbol(key)) {
			return Reflect.get(target, key);
		}
		/**
		 * Top-level accessor dispatch — declared via `get foo()` in `static
		 * state`. Fires with `this === component` so the getter can read
		 * sibling state through this.state.x and call instance methods.
		 */
		if (this.path === '') {
			const propertyIndex = this.component.propertyIndex;
			if (propertyIndex?.hasAccessors && propertyIndex.getters.has(key)) {
				return propertyIndex.getters.get(key).call(this.component);
			}
		}
		const propertyValue = Reflect.get(target, key);
		/*
		 * Primitive leaf (the common `this.state.user.name` case): bail before
		 * container checks + joinPath. Only objects reach the branches below.
		 */
		if (!isObject(propertyValue)) {
			return propertyValue;
		}
		return this.childProxy(key, propertyValue);
	}
	set(target, key, value) {
		const isTopLevel = this.path === '';
		if (isTopLevel && applyTopLevelAccessor(this.component, key, value)) {
			return true;
		}
		if (target[key] === value) {
			return true;
		}
		const fullPath = joinPath(this.path, key);
		/*
		 * Structural no-op guard (the "wasted set" case): a NEW reference that is
		 * plainEqual to the current value. Previously we only LOGGED this under
		 * perfOn and still wrote+notified — which re-fired observe() handlers and
		 * list patches on every parent patch pass (preview progress tick → flood).
		 * Keep the existing ref, skip notify. Silent by design (collectionEngine
		 * already does the same); a console warn here would re-flood on every
		 * parent patch that re-applies `.state.items=${…}` with a proxy/clone.
		 * Primitives already exited on ===.
		 */
		const current = target[key];
		if (
			current != null &&
			value != null &&
			typeof current === 'object' &&
			typeof value === 'object' &&
			plainEqual(current, value)
		) {
			return true;
		}
		Reflect.set(target, key, value);
		if (pathIsReactive(this.component, fullPath)) {
			notifyStateChange(this.component, fullPath);
		}
		/*
		 * A top-level write may mirror back to a `.state=` source (see
		 * forwardSharedWriteToSource). Gated on the top-level flag so nested writes —
		 * already shared by reference — skip the carrier lookup entirely.
		 */
		if (isTopLevel) {
			forwardSharedWriteToSource(this.component, key, value);
		}
		return true;
	}
	deleteProperty(target, key) {
		/**
		 * `delete state.foo` is translated to null-assignment to preserve the
		 * STATE object's hidden class — using the `delete` keyword would force
		 * V8 to abandon the hot shape. Callers that need true "absent"
		 * semantics should model the field with a Map or use a sentinel.
		 */
		if (!hasOwn(target, key) || target[key] === null) {
			return true;
		}
		const fullPath = joinPath(this.path, key);
		target[key] = null;
		if (pathIsReactive(this.component, fullPath)) {
			notifyStateChange(this.component, fullPath);
		}
		return true;
	}
}
export function initState() {
	this.proxyCache = new WeakMap();
	this.stateProxy = StateProxyHandler.create(this.STATE, this);
}
export function replaceState(state = {}) {
	if (plainEqual(this.STATE, state)) {
		return Promise.resolve();
	}
	let nextState = {};
	let accessors = null;
	if (isPlainObject(state)) {
		if (this.propertyIndex?.hasAccessors) {
			accessors = adoptProvidedData(this, nextState, state, false);
		} else {
			nextState = {
				...state,
			};
		}
	}
	this.STATE = nextState;
	this.proxyCache = new WeakMap();
	this.stateProxy = StateProxyHandler.create(this.STATE, this);
	if (accessors) {
		commitProvidedAccessors(this, accessors);
	}
	/*
	 * Every linked key reflects from the swapped state. A linked key the bag
	 * left out returns to its static default. Before the first connect the
	 * keys are only recorded.
	 */
	if (this.attrLinks !== null) {
		this.reflectLinkedReplace();
	}
	/**
	 * The bus is intentionally preserved across a state replacement. Its
	 * `getValue(path)` closure resolves against `component.STATE` by
	 * reference, so every existing subscription automatically reads the new
	 * STATE on the next flush — including the computed-spot subscriptions
	 * behind function-expression bindings (e.g. `.state=${this.indicatorState}`)
	 * and the renderDep watches behind raw `${this.state.foo}` reads.
	 * Tearing the bus down — or wiping `tplState` to force a full template
	 * rebuild — orphans every one of those subscriptions and silently
	 * recreates every child custom element on each parent update (badge
	 * constructors fire over and over) and yanks focus out of any focused
	 * input. Re-firing every live subscription is enough: the bus coalesces
	 * into a single microtask flush and each spot patches its DOM in place
	 * against the fresh STATE. `notifyAll()` is the bus's replacement
	 * primitive — one flag, one O(subs) dispatch pass with each bucket fired
	 * at its own path (the old per-path notify walk made the flush match
	 * N changed paths against N subscriptions, quadratic on spot-heavy
	 * components).
	 * NOT a diff check (evaluated + rejected — see render-performance.private.md #2):
	 * `assignState` already IS the per-key-diff partial path (an unchanged key
	 * notifies nothing) and is what keyed-list reuse
	 * calls. `replaceState` is the deliberate WHOLESALE swap; usage is full-
	 * replacement-dominated (bench "replace", list-row whole-item), where every key
	 * changes — so `dispatchAll` (fire each bucket once, NO overlap trie) is already
	 * optimal. A top-level ref-diff would route that all-changed case through the
	 * costlier `dispatchChanged` trie build, slow the very "replace" benchmark, AND
	 * risk dropping a reused-nested-ref-mutated-in-place update that `dispatchAll`
	 * catches. Callers wanting partial semantics use `assignState`.
	 */
	/*
	 * Notify-ONLY when a reactive bus exists (mirrors assignState) — the flush's
	 * `onFlush → updateView` renders AND fires `onStateChange` exactly once.
	 * `flush()` calls `onFlush()` UNCONDITIONALLY (after its subs-gated dispatch
	 * block), so even a bus with zero live subscriptions still drives that one
	 * updateView — that is what guarantees onStateChange fires once, not zero
	 * (do NOT move onFlush inside the subs guard). The old shape ALSO called
	 * updateView() here, double-invoking both: the immediate call renders nothing
	 * (notifyAll only SCHEDULES the flush, so templateBuilt is still true), it
	 * merely re-fired onStateChange. Two intentional shifts fall out: onStateChange
	 * is now async on the `.state=` path (patch already is — they now match), and
	 * N replaceState calls in one tick coalesce to a SINGLE onStateChange
	 * (notifyAll early-returns on pendingAll). The flush microtask is queued
	 * above, so an awaiting caller still resumes after the reflected view.
	 */
	if (this.stateBus) {
		this.stateBus.notifyAll();
		return Promise.resolve();
	}
	/*
	 * No reactive bus (render never read state, no observers) — nothing will
	 * flush, so drive the single updateView directly; it fires onStateChange
	 * once and renders. Rare: most components create a bus on first state use.
	 * updateView returns undefined when it finished inline; replaceState's
	 * contract is a thenable either way (the bus branch above returns one), so
	 * normalize rather than leak the fast path's undefined to `.then` callers.
	 */
	return this.updateView() ?? Promise.resolve();
}
/**
 * Shallow-merge a partial patch into top-level state. Bypasses the per-key
 * proxy `set` trap so N writes cost N strict-equality compares instead of N
 * trap invocations. Notifies only the paths that actually changed; the path
 * bus coalesces the batch into a single flush + updateView. Nested writes
 * inside `partial.foo.bar` are NOT tracked — pass a top-level patch object.
 * @param {object} partial - Top-level keys to merge into STATE.
 * @param {object} [options] - `{ silent: true }` writes data keys and runs accessor setters without notifying those keys. A setter that writes `this.state.*` still notifies the keys it writes. An accessor whose getter already returns `next` notifies nothing.
 * @returns {boolean} True if any key changed, false otherwise.
 */
export function assignState(partial, options) {
	if (!isPlainObject(partial)) {
		return false;
	}
	const silent = options?.silent === true;
	const keys = Object.keys(partial);
	let touched = false;
	const propertyIndex = this.propertyIndex;
	const hasAccessors = propertyIndex?.hasAccessors === true;
	const setters = hasAccessors ? propertyIndex.setters : null;
	const getters = hasAccessors ? propertyIndex.getters : null;
	const keysLength = keys.length;
	for (let keyIndex = 0; keyIndex < keysLength; keyIndex += 1) {
		const key = keys[keyIndex];
		const next = partial[key];
		if (hasAccessors) {
			const setter = setters.get(key);
			if (setter) {
				const getter = getters.get(key);
				const current = getter ? getter.call(this) : this.STATE[key];
				if (current === next) {
					continue;
				}
				applyTopLevelAccessor(this, key, next, silent);
				touched = true;
				continue;
			}
			if (getters.has(key)) {
				continue;
			}
		}
		if (this.STATE[key] === next) {
			continue;
		}
		this.STATE[key] = next;
		touched = true;
		if (!silent && pathIsReactive(this, key)) {
			notifyStateChange(this, key);
		}
	}
	return touched;
}
/**
 * Sync state-key observer. Wraps the user handler with previousValue tracking
 * so the bus's 2-arg `(value, changedPath)` contract delivers the 3-arg
 * `(nextValue, previousValue, changedPath)` shape callers expect. Subscribed
 * via bus `target` — one shared prototype method serves every observer; no
 * per-subscription closure, stable hidden class for JIT monomorphization.
 */
export class StateKeyObserver {
	constructor(component, handler, previousValue, options) {
		this.component = component;
		this.handler = handler;
		this.previousValue = previousValue;
		this.fireOnce = options?.once === true;
		this.subscription = null;
	}
	handle(nextValue, changedPath) {
		const result = this.handler.call(this.component, nextValue, this.previousValue, changedPath);
		this.previousValue = nextValue;
		/* `{ once: true }` — detach after the first fire. The subscription is
		 * idempotent on unsubscribe, so the disconnect sweep re-clearing it no-ops. */
		if (this.fireOnce && this.subscription) {
			this.subscription.unsubscribe();
		}
		return result;
	}
}
/**
 * Subscribe one path to a handler. The bus batches writes and runs handlers
 * on its shared microtask flush, not inside the write-trap, so code that must
 * act before the writer's next statement calls its method directly.
 * Internal helper for `observe` — returns the bare `Subscription` instance
 * so callers can wire it into their own tracker.
 * @param {WebComponent} component - The owning component.
 * @param {string} key - State path to observe.
 * @param {Function} handler - Called as `(nextValue, previousValue, changedPath)`.
 * @param {object} [options] - `{ immediate, once }`.
 * @returns {Subscription} The bare subscription.
 */
function observeStateKey(component, key, handler, options) {
	const statePath = String(key ?? '');
	const observer = new StateKeyObserver(component, handler, getValueAtPath(component.STATE, statePath), options);
	return attachObserver(ensureStateBus(component), statePath, observer, options);
}
function attachStateKey(component, handler, key, keyOptions) {
	return observeStateKey(component, key, handler, keyOptions);
}
/**
 * Subscribe to component-state changes. Accepts a single key, an array of keys
 * sharing one callback, or a `{ key: callback }` map. Every resulting
 * `Subscription` registers in `this.stateUnsubs` so `unobserve(key)` can tear
 * it down by path and the disconnect lifecycle cleans danglers automatically.
 * `{ immediate }` on a string, or on an array of one key, calls the handler
 * now as `(value, undefined, path)`. On an array of two or more keys it
 * subscribes every key first, then calls the handler once with no arguments.
 * A later write stays per key as `(next, previous, path)`. `{ immediate, once }`
 * on that multi-key array makes the one call, then unsubscribes every key.
 * `{ once }` without `{ immediate }` still detaches each key on its first write.
 * The `{ key: callback }` map is unchanged and fires each callback on its own key.
 * @param {string|string[]|object} keys - A path, an array of paths, or a `{ path: cb }` map.
 * @param {Function|object} [handler] - Callback for the single-key/array forms; for the
 * `{ path: cb }` map form this slot is the optional `options` bag instead.
 * @param {object} [options] - `{ immediate, once }`.
 * @returns {Subscription|TrackedBundle} Single-key → a Subscription; array/object → a TrackedBundle.
 * @example
 * this.observe('user.name', cb, { immediate: true });
 * this.observe(['a', 'b', 'c'], cb, { immediate: true });
 * this.observe({ a: cb1, b: cb2 }, { immediate: true });
 */
export function observe(keys, handler, options) {
	const stateUnsubs = this.stateUnsubs ??= new ComponentSubscriptionTracker();
	if (isPlainObject(keys)) {
		// Map form: the 2nd arg, when a plain object, is the shared options bag.
		const mapOptions = isPlainObject(handler) ? handler : options;
		const objKeys = Object.keys(keys);
		const subscriptions = [];
		const objKeysLength = objKeys.length;
		for (let keyIndex = 0; keyIndex < objKeysLength; keyIndex += 1) {
			const key = objKeys[keyIndex];
			const objectSub = observeStateKey(this, key, keys[key], mapOptions);
			stateUnsubs.add(objectSub);
			subscriptions.push(objectSub);
		}
		return new TrackedBundle(stateUnsubs, subscriptions);
	}
	if (isArray(keys)) {
		const subscriptions = attachObserverKeys(this, keys, handler, options, attachStateKey);
		const subscriptionCount = subscriptions.length;
		for (let keyIndex = 0; keyIndex < subscriptionCount; keyIndex += 1) {
			stateUnsubs.add(subscriptions[keyIndex]);
		}
		return new TrackedBundle(stateUnsubs, subscriptions);
	}
	const subscription = observeStateKey(this, keys, handler, options);
	stateUnsubs.add(subscription);
	return subscription;
}
/**
 * Tear down every observer this component has on `key`. Looks up the tracker
 * by path in O(1) and unsubscribes each matching `Subscription` — callers
 * don't need to retain the original handler reference. No-op if nothing on
 * this component observes the given key.
 */
export function unobserve(key) {
	this.stateUnsubs?.removeByKey(String(key ?? ''));
}
/**
 * Kick this component's view for one flush. Returns undefined when everything
 * completed synchronously — an eligible patch pass (renderView's fast path) with
 * no async onStateChange never yields, so allocating a promise to represent
 * finished work was pure waste on the dominant re-render path. Callers already
 * gate on `isPromiseLike` (the bus onFlush below, context.js, privateState.js,
 * scheduler.js), and `await undefined` is harmless at the two await sites, so
 * the undefined-or-Promise contract costs them nothing.
 * @returns {Promise<void>|undefined} A Promise when async work is pending, else undefined.
 */
export function updateView() {
	const perfMark = Perf.mark('updateView');
	/*
	 * Start both side-effects synchronously (preserving call order), then await
	 * only what is actually pending. The first-render hot path is a single
	 * task (renderView, no onStateChange) — awaiting it directly skips the
	 * per-child `Promise.all([…])` array + wrapper microtask the batch form
	 * otherwise pays N times during a list create. `onStateChange` runs through
	 * runHook so a throwing hook routes to the 'lifecycleError' event instead of
	 * killing this flush's render; renderView never REJECTS. Its sync fast path may
	 * THROW raw when an app render() body throws — the failure contract: that
	 * is an app bug and unwinds to its origin, no framework laundering.
	 */
	const stateChangeOutcome = runHook(this, 'onStateChange');
	const stateChangePending = isPromiseLike(stateChangeOutcome) ? stateChangeOutcome : null;
	/*
	 * The FIRST render must not outrun the connect pipeline. `isConnected` is
	 * the native DOM flag — true the instant the parent inserts the element,
	 * long before handleConnect's awaited steps (style/theme-sheet fetches)
	 * finish. An external state write landing in that window used to render
	 * here, firing render/onMount BEFORE onConnect — inverting the documented
	 * order and stranding the phase ladder (every promotion in renderView
	 * guards on the previous phase, so the component stayed un-MOUNTED
	 * forever). Gate on the pipeline phase instead: pre-CONNECTED writes just
	 * mutate STATE, and handleConnect's tail updateView (which runs after
	 * `phase = CONNECTED`) renders them — nothing is lost, order is restored.
	 */
	const renderPending = (this.isConnected && !this.templateBuilt && this.atPhase(PHASE.CONNECTED)) ? this.renderView() : null;
	/*
	 * renderView returns undefined when it took the synchronous patch-pass fast
	 * path — the render is already DONE, not pending. With no async onStateChange
	 * either, the whole flush finished inline and there is nothing to await.
	 */
	if (!stateChangePending && !renderPending) {
		Perf.measure('updateView', perfMark);
		return undefined;
	}
	return settleUpdateView(stateChangePending, renderPending, perfMark);
}
async function settleUpdateView(stateChangePending, renderPending, perfMark) {
	if (stateChangePending && renderPending) {
		await Promise.all([stateChangePending, renderPending]);
	} else if (renderPending) {
		await renderPending;
	} else {
		await stateChangePending;
	}
	Perf.measure('updateView', perfMark);
}
/**
 * Pre-upgrade property rescue. A template can assign `.state=${…}`, a dotted
 * `state.*` key, or any `.foo=` whose class declares `set foo` while the
 * element is still an inert HTMLElement. That assignment becomes an own data
 * property and shadows the prototype accessor. `state` and `state.*` write
 * the reactive proxy in the constructor. Every other setter is stashed until
 * connect: invoking it here writes a subclass backing field, and that field's
 * initializer runs after the base constructor returns.
 */
// @engram i0://engram/atom/b5see5m3674tcrhei62pp5lsgc — this walk was ~30% of a 300-row list create before the per-class cache
/*
 * Per-class rescue map: prototype → Map<key, setterDescriptor|null>. The
 * prototype chain is static after module load (all accessors land at class
 * definition), so the answer to "does own key K shadow a chain setter?" is a
 * per-class constant — walking the chain with getOwnPropertyDescriptor per own
 * key per CONSTRUCT was the single largest JS cost of a 300-row list create.
 * Nearest-proto-level-wins is preserved by first-seen-wins during the single
 * walk; a nearest data property (a method) maps to null exactly like the old
 * walk returning null. An accessor added to a prototype AFTER the first
 * construct would be missed — none exist, and the fold is module-load-time.
 */
const ACCESSOR_RESCUE_MAPS = new WeakMap();
/*
 * Instance → Map<key, value> for accessor assignments committed before
 * upgrade. The map is dropped at the first replay, and a write through the
 * forwarder below drops its own key, so a later assignment wins.
 */
const PRE_UPGRADE = new WeakMap();
/*
 * Setter descriptor → own get/set pair. One pair per accessor, shared by
 * every instance of that class. The accessor protocol does not pass the
 * property name, so the pair has to close over its key; building it at
 * module load is impossible because the key is not known until the class
 * is walked.
 */
const GAP_ACCESSORS = new WeakMap();
function ensureAccessorRescueMap(instance) {
	const prototype = Object.getPrototypeOf(instance);
	let rescueMap = ACCESSOR_RESCUE_MAPS.get(prototype);
	if (rescueMap !== undefined) {
		return rescueMap;
	}
	rescueMap = new Map();
	let currentPrototype = prototype;
	while (currentPrototype && currentPrototype !== HTMLElement.prototype) {
		const names = Object.getOwnPropertyNames(currentPrototype);
		const namesLength = names.length;
		for (let nameIndex = 0; nameIndex < namesLength; nameIndex += 1) {
			const key = names[nameIndex];
			if (rescueMap.has(key)) {
				continue;
			}
			const descriptor = Object.getOwnPropertyDescriptor(currentPrototype, key);
			rescueMap.set(key, descriptor.set ? descriptor : null);
		}
		currentPrototype = Object.getPrototypeOf(currentPrototype);
	}
	ACCESSOR_RESCUE_MAPS.set(prototype, rescueMap);
	return rescueMap;
}
function createGapAccessors(key, enumerable) {
	return {
		configurable: true,
		enumerable,
		get() {
			const pending = PRE_UPGRADE.get(this);
			if (pending) {
				return pending.get(key);
			}
			return undefined;
		},
		set(value) {
			const pending = PRE_UPGRADE.get(this);
			if (pending) {
				pending.delete(key);
				if (pending.size === 0) {
					PRE_UPGRADE.delete(this);
				}
			}
			/*
			 * Assignment cannot remove an own accessor. Left in place, this
			 * forwarder shadows the prototype setter and the write below
			 * re-enters here.
			 */
			delete this[key];
			this[key] = value;
		},
	};
}
function gapAccessorsFor(descriptor, key) {
	const cached = GAP_ACCESSORS.get(descriptor);
	if (cached) {
		return cached;
	}
	const created = createGapAccessors(key, descriptor.enumerable === true);
	GAP_ACCESSORS.set(descriptor, created);
	return created;
}
/**
 * Unshadow pre-upgrade assignments. Reactive `state` writes apply here,
 * once the proxy exists, so a `.state=` carrier subscribes before connect.
 * Other setters are stashed: the subclass backing field does not exist yet.
 * @returns {void}
 */
export function upgradeShadowedProperties() {
	const rescueMap = ensureAccessorRescueMap(this);
	const ownKeys = Object.getOwnPropertyNames(this);
	const ownKeysLength = ownKeys.length;
	const deepKeys = [];
	for (let keyIndex = 0; keyIndex < ownKeysLength; keyIndex += 1) {
		const key = ownKeys[keyIndex];
		/*
		 * Deep-state pre-init rescue. A parent's `.state.x=` that committed while
		 * this element was still an undefined custom element (no live `.state`)
		 * landed as a dotted own property `element['state.x']` via the commit
		 * fallthrough. The dotted key has no prototype setter, so the accessor
		 * rescue below would skip it — route it into reactive state now that the
		 * proxy is live. Mirrors the auto-router's own-prop rescue so a lazily
		 * upgraded child never drops a parent's first-render deep write. It
		 * applies after the loop: a `.state=` bag committed beside it must merge
		 * first and stop shadowing `state`, so the parent's own key wins and never
		 * writes into the bag, whatever the order on the element.
		 */
		if (key.charCodeAt(0) === 115 && key.startsWith('state.')) {
			deepKeys.push(key);
			continue;
		}
		const descriptor = rescueMap.get(key);
		if (!descriptor) {
			continue;
		}
		const shadowValue = this[key];
		/*
		 * `.state=` stays on the constructor path. The value is reactive state,
		 * not a subclass field, and the carrier must subscribe before connect.
		 */
		if (key === 'state') {
			Object.defineProperty(this, key, descriptor);
			if (isPlainObject(shadowValue)) {
				this.applyStateBinding(shadowValue);
				continue;
			}
			this[key] = shadowValue;
			continue;
		}
		let pending = PRE_UPGRADE.get(this);
		if (!pending) {
			pending = new Map();
			PRE_UPGRADE.set(this, pending);
		}
		pending.set(key, shadowValue);
		/*
		 * The template left an own data property. Assignment cannot remove
		 * it, and the setter must not run in this constructor: it writes the
		 * subclass backing field, whose initializer then wipes that write.
		 */
		delete this[key];
		Object.defineProperty(this, key, gapAccessorsFor(descriptor, key));
	}
	const deepCount = deepKeys.length;
	for (let deepIndex = 0; deepIndex < deepCount; deepIndex += 1) {
		setValueAtPath(this.state, deepKeys[deepIndex].slice(6), this[deepKeys[deepIndex]]);
	}
}
/**
 * Apply accessor values stashed at construct time. Connect is the first
 * moment subclass fields exist and onConnect plus the first render have
 * not run. The stash is dropped before the writes, so a second call is a
 * no-op and an assignment that already reached the setter is not overwritten.
 * @returns {void}
 */
// @engram i0://engram/atom/xmm24lunbiskza4jiiixq5cmbm — subclass field initializers run after this constructor, so the setter waits until connect
export function replayShadowedProperties() {
	const pending = PRE_UPGRADE.get(this);
	if (!pending) {
		return;
	}
	PRE_UPGRADE.delete(this);
	const keys = [];
	for (const key of pending.keys()) {
		keys.push(key);
	}
	const keyCount = keys.length;
	for (let keyIndex = 0; keyIndex < keyCount; keyIndex += 1) {
		const key = keys[keyIndex];
		this[key] = pending.get(key);
	}
}
