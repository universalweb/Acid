import { ensureAttrBus } from '../attrs/attrs.js';
import { resolveStores } from '../attrs/staticConfig.js';
import { defaultLogger } from '../debug/logger.js';
import { schedule } from '../lifecycle/scheduler.js';
import { getValueAtPath, hasOwn, isArray } from '../utilities.js';
import { globalState, Store } from './globalState.js';
import {
	attachObserver, attachObserverKeys, ComponentSubscriptionTracker, TrackedBundle,
} from './pathSubscriptions.js';
import { ensureStateBus, StateKeyObserver } from './state.js';
function toList(keys) {
	return isArray(keys) ? keys : [keys];
}
function trackUnsubs(set, subscriptions) {
	const subscriptionsLength = subscriptions.length;
	for (let index = 0; index < subscriptionsLength; index += 1) {
		set.add(subscriptions[index]);
	}
	return new TrackedBundle(set, subscriptions);
}
/**
 * Deferred component-state observer. Bus fires stash the latest value +
 * changedPath on the observer; the scheduler dedups by observer identity so
 * a single coalesced `fire()` runs per scheduler flush regardless of how
 * many bus flushes accumulated between scheduler ticks. `previousValue`
 * advances only at fire time so the callback sees the first→last diff of
 * a coalesced batch. The callback fires AFTER the render scheduler has
 * already settled the DOM in this batch.
 */
class DeferredStateObserver {
	constructor(component, handler, previousValue, options) {
		this.component = component;
		this.handler = handler;
		this.previousValue = previousValue;
		this.nextValue = previousValue;
		this.changedPath = '';
		this.fireOnce = options?.once === true;
		this.subscription = null;
	}
	handle(nextValue, changedPath) {
		this.nextValue = nextValue;
		this.changedPath = changedPath;
		schedule(DeferredStateObserver.prototype.fire, this);
	}
	fire() {
		const nextValue = this.nextValue;
		const previousValue = this.previousValue;
		const changedPath = this.changedPath;
		this.previousValue = nextValue;
		this.handler.call(this.component, nextValue, previousValue, changedPath);
		/* `{ once: true }` — detach after the first (coalesced) fire. Scheduler
		 * dedup means multiple bus hits before this tick still yield ONE fire. */
		if (this.fireOnce && this.subscription) {
			this.subscription.unsubscribe();
		}
	}
}
// `immediate` fires at setup, as the sync `observe` does; later fires stay deferred and coalesced.
function observeAsyncKey(component, key, handler, options) {
	const statePath = String(key ?? '');
	const observer = new DeferredStateObserver(component, handler, getValueAtPath(component.STATE, statePath), options);
	return attachObserver(ensureStateBus(component), statePath, observer, options);
}
function attachAsyncKey(component, handler, key, keyOptions) {
	return observeAsyncKey(component, key, handler, keyOptions);
}
export function observeAsync(keys, callback, options) {
	const keyList = toList(keys);
	const subscriptions = attachObserverKeys(this, keyList, callback, options, attachAsyncKey);
	this.stateUnsubs ??= new ComponentSubscriptionTracker();
	return trackUnsubs(this.stateUnsubs, subscriptions);
}
/**
 * Sync global-state observer. The callback fires with `this` bound to the
 * observing component — consistent with `observe` / `observeAsync`, so passing
 * a bare component method (`observeGlobal('wallet', this.handleWalletChange)`)
 * works without a wrapping arrow. `this.component` is carried on the observer
 * so the shared `StateKeyObserver.prototype.handle` stays a single first-class
 * function (no per-call closure) while still supplying component-`this`.
 * @param {object} component - The observing component. The callback fires with this as `this`.
 * @param {Function} callback - Called with the new value.
 * @param {string} key - The global-state key.
 * @returns {Subscription} The subscription on the global bus.
 */
function observeGlobalKey(component, callback, key) {
	/*
	 * StateKeyObserver, not a global-specific twin: the two differed only in a
	 * field name and the `{ once: true }` tail, which no options leave inert.
	 */
	const observer = new StateKeyObserver(component, callback, globalState.get(key), undefined);
	return attachObserver(globalState.bus, key, observer);
}
export function observeGlobal(keys, callback) {
	const keyList = toList(keys);
	const subscriptions = new Array(keyList.length);
	const keyListLength = keyList.length;
	for (let keyIndex = 0; keyIndex < keyListLength; keyIndex++) {
		subscriptions[keyIndex] = observeGlobalKey(this, callback, keyList[keyIndex]);
	}
	this.globalUnsubs ??= new ComponentSubscriptionTracker();
	return trackUnsubs(this.globalUnsubs, subscriptions);
}
/**
 * Tear down every globalState observer this component has on `key`. Same
 * contract as `unobserve` but scoped to the `globalUnsubs` tracker. Other
 * components observing the same key are untouched.
 */
export function unobserveGlobal(key) {
	this.globalUnsubs?.removeByKey(String(key ?? ''));
}
/**
 * Resolve the store an `observeStore` call targets. A `Store` instance passes
 * through (the escape hatch for a store not declared in `static stores` — tests,
 * ad-hoc slices); a string name resolves against the component's chain-merged
 * `static stores` table, the same channel `bind('stores.name.key')` uses, and an
 * undeclared name throws with the component tag so the miss is loud at authoring.
 * @returns {Store} The resolved store instance.
 */
function resolveObservedStore(component, storeOrName) {
	if (Store.is(storeOrName)) {
		return storeOrName;
	}
	const store = resolveStores(component.constructor)[storeOrName];
	if (!store) {
		throw new Error(`<${component.localName}> observes store "${storeOrName}" but declares no such store in static stores.`);
	}
	return store;
}
// `{ immediate: true }` makes router start order irrelevant: a late subscriber reads the published route.
function observeStoreKey(component, store, callback, key, options) {
	const statePath = String(key ?? '');
	const observer = new StateKeyObserver(component, callback, store.get(statePath), options);
	return attachObserver(store.bus, statePath, observer, options);
}
function attachStoreKey(component, handler, key, keyOptions, store) {
	return observeStoreKey(component, store, handler, key, keyOptions);
}
/**
 * Subscribe a component to a NAMED store's key(s) with a callback — the store
 * twin of `observeGlobal`, filling the gap for side-effectful reactions to a
 * `static stores` slice (a route change driving a data load, not a render read).
 * `storeOrName` is a declared store name or a `Store` instance; `keys` is a key
 * or array sharing one callback fired as `(nextValue, previousValue, changedPath)`
 * with `this` bound to the component. `{ immediate }` on a string, or on an array
 * of one key, calls the handler now as `(value, undefined, path)`. On an array of
 * two or more keys it subscribes every key first, then calls the handler once
 * with no arguments. A later write stays per key. `{ immediate, once }` on that
 * multi-key array makes the one call, then unsubscribes every key. `{ once }`
 * without `{ immediate }` still detaches each key on its first write.
 * Auto-cleaned on disconnect via a per-store tracker in `this.storeUnsubs`
 * (per store, not one flat tracker, since a tracker buckets by path — two stores
 * sharing a key name must stay independent).
 * @param {Store|string} storeOrName - A declared store name or a `Store` instance.
 * @param {string|Array} keys - One path, or a list sharing `callback`.
 * @param {Function} callback - Shared handler.
 * @param {object} [options] - `{ immediate, once }`.
 * @returns {TrackedBundle} Handle whose unsubscribe() releases every created subscription.
 */
export function observeStore(storeOrName, keys, callback, options) {
	const store = resolveObservedStore(this, storeOrName);
	const keyList = toList(keys);
	const subscriptions = attachObserverKeys(this, keyList, callback, options, attachStoreKey, store);
	this.storeUnsubs ??= new Map();
	let tracker = this.storeUnsubs.get(store);
	if (!tracker) {
		tracker = new ComponentSubscriptionTracker();
		this.storeUnsubs.set(store, tracker);
	}
	return trackUnsubs(tracker, subscriptions);
}
function observeAttrKey(component, handler, key, keyOptions) {
	const attrName = String(key ?? '');
	const schema = component.constructor.ensureMergedAttrs();
	const bus = ensureAttrBus(component);
	if (!hasOwn(schema, attrName)) {
		if (defaultLogger.debugOn) {
			defaultLogger.warn('attrs', `<${component.localName}> observes "${attrName}" but does not declare it in static attrs.`);
		}
		bus.watchUndeclared(attrName);
	}
	const observer = new StateKeyObserver(component, handler, bus.getValue(attrName), keyOptions);
	return attachObserver(bus, attrName, observer, keyOptions);
}
/**
 * Subscribe to host-attribute changes. A name or a list shares one callback
 * fired as `(nextValue, previousValue, changedPath)` with `this` bound to the
 * component. The value is the typed attribute, not state. `{ immediate, once }`
 * matches `observeStore`. A name absent from `static attrs` is still delivered,
 * through a mutation watch created for that name only, and a debug warning
 * asks for the declaration. Disconnect clears the subscriptions.
 * @param {string|Array} names - One attribute name, or a list sharing `handler`.
 * @param {Function} handler - Shared handler.
 * @param {object} [options] - `{ immediate, once }`.
 * @returns {TrackedBundle} Handle whose unsubscribe() releases every created subscription.
 */
export function observeAttr(names, handler, options) {
	const keyList = toList(names);
	const subscriptions = attachObserverKeys(this, keyList, handler, options, observeAttrKey);
	this.attrUnsubs ??= new ComponentSubscriptionTracker();
	return trackUnsubs(this.attrUnsubs, subscriptions);
}
/**
 * Tear down every attribute observer this component has on `attrName`.
 * @param {string} attrName - Attribute name.
 */
export function unobserveAttr(attrName) {
	this.attrUnsubs?.removeByKey(String(attrName ?? ''));
}
/**
 * Tear down every observer this component has on `key` of the named store. Same
 * contract as `unobserveGlobal`, scoped to that store's tracker; other components
 * (and this component's other stores) are untouched.
 */
export function unobserveStore(storeOrName, key) {
	const store = resolveObservedStore(this, storeOrName);
	this.storeUnsubs?.get(store)?.removeByKey(String(key ?? ''));
}
/**
 * Disconnect sweep — unsubscribe every named-store observer across every store
 * this component observed. A bare `this.storeUnsubs?.clear()` would empty the Map
 * without unsubscribing, so the teardown walks each tracker.
 */
export function clearStoreObservers() {
	if (!this.storeUnsubs) {
		return;
	}
	for (const tracker of this.storeUnsubs.values()) {
		tracker.clear();
	}
	this.storeUnsubs = null;
}
