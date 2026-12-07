/**
 * @file Reactive, typed HOST-ATTRIBUTE channel — `this.attrs.*`. The third
 * authoring channel alongside `state` (reactive data) and `.prop=` (JS props).
 *
 * TYPE CONTRACT — the `static attrs` default value's TYPE declares the
 * attribute's nature. There is NO boolean→string coercion; a wrong type is a
 * mis-declaration, fixed at the declaration.
 * - boolean → PRESENCE attribute (like `disabled`): write `true` sets an empty
 * attribute, `false`/`null` REMOVES it; read is `hasAttribute` → bool.
 * - string → VALUED / enumerated attribute (like `spellcheck="false"`): write is
 * `String(v)`; read is the raw attribute, or the default when absent.
 * - number → VALUED numeric (like `tabindex`): write `String(v)`; read `Number(raw)`.
 * So a presence toggle declares `false`; an enumerated `"true"`/`"false"` attribute
 * (spellcheck) declares the STRING `'true'` — declaring it boolean makes the intended
 * `spellcheck="false"` read as "present → on", the inverse of intent.
 *
 * REACTIVITY — each component has its own attribute bus. A render-time
 * `this.attrs.x` read records a dep (`trackAttrRead`) on that bus under the bare
 * attribute name. `attributeChangedCallback` (base.js) notifies the same bus, so
 * any spot that read the attribute re-patches. An attribute changed but never
 * read in render() has no render subscriber, does not repaint, and does not run
 * `onStateChange`. `this.observeAttr(name, handler)` subscribes a callback to
 * the typed value. Mutate via `this.attrs.x = v` (write-through → `setAttribute`
 * → the same callback).
 *
 * LINKS — a `{ state: 'key' }` entry ties that attribute to a top-level state
 * key in both directions. The static-state default is the type and the value
 * shown by leaving the attribute out. State writes reflect onto the attribute
 * only after the first connect; until then a host write is pending and wins
 * over the attribute. `state.js` calls in through the component so this module
 * is not imported from the state graph.
 *
 * CHANNEL vs `.prop=` — `.prop=${v}` sets `element[prop]` (a JS property; for a
 * reflected native prop like `spellcheck` it happens to round-trip to the attribute,
 * a coincidence, not a channel). `this.attrs.x` is the typed, reactive channel for
 * ANY attribute. The page is `docs/library/state/attrs.md`.
 */
import { MutationWatch } from '../dom/mutationWatch.js';
import { addDep, currentTracking } from '../state/binding.js';
import { PathSubscriptions } from '../state/pathSubscriptions.js';
import {
	hasAnyKey,
	hasOwn,
	isBoolean,
	isNumber,
	isPlainObject,
	isPromiseLike,
	isSame,
	keysOf,
	noValue,
	queueAsyncError,
} from '../utilities.js';
export function writeHostAttr(host, key, value) {
	if (value == null || value === false) {
		host.removeAttribute(key);
		return;
	}
	if (value === true) {
		host.setAttribute(key, '');
		return;
	}
	host.setAttribute(key, String(value));
}
export function readHostAttr(host, key, defaultValue) {
	if (typeof defaultValue === 'boolean') {
		return host.hasAttribute(key);
	}
	const rawValue = host.getAttribute(key);
	if (rawValue == null) {
		return defaultValue;
	}
	if (typeof defaultValue === 'number') {
		return Number(rawValue);
	}
	return rawValue;
}
/**
 * Stateless handler shared by every attrs proxy — the `{ host, schema }` the
 * traps need rides the proxy TARGET, not per-instance closures (mirrors
 * dom/refs.js REFS_HANDLER). One handler object for the whole app instead of a
 * fresh handler + 5 trap closures per component construct.
 */
class AttrsProxyHandler {
	static instance = new AttrsProxyHandler();
	get(target, key) {
		const schema = target.schema;
		if (typeof key === 'symbol' || !(key in schema)) {
			return undefined;
		}
		/*
		 * Reactive read: during render tracking, subscribe this spot to the
		 * attribute so `attributeChangedCallback` re-patches it. No-op otherwise.
		 */
		trackAttrRead(target.host, key);
		return readHostAttr(target.host, key, schema[key]);
	}
	set(target, key, value) {
		if (typeof key === 'symbol' || !(key in target.schema)) {
			return true;
		}
		writeHostAttr(target.host, key, value);
		return true;
	}
	has(target, key) {
		return key in target.schema;
	}
	ownKeys(target) {
		return Object.keys(target.schema);
	}
	getOwnPropertyDescriptor(target, key) {
		if (key in target.schema) {
			return {
				configurable: true,
				enumerable: true,
			};
		}
		return undefined;
	}
}
/*
 * The common case is `static attrs = {}` (no declared attributes): every trap
 * would no-op on the empty schema without ever touching `host`, so one shared
 * proxy serves every attr-less component — zero per-instance allocation.
 */
const EMPTY_ATTRS_PROXY = new Proxy({
	host: null,
	schema: {},
}, AttrsProxyHandler.instance);
export function makeAttrsProxy(host, schema) {
	if (!schema || !hasAnyKey(schema)) {
		return EMPTY_ATTRS_PROXY;
	}
	return new Proxy({
		host,
		schema,
	}, AttrsProxyHandler.instance);
}
/**
 * One component's attribute bus. Values are the typed host attributes, not state.
 * `onFlush` repaints only when a render read changed and the state bus will not
 * already render later in this pass.
 */
class AttrBus extends PathSubscriptions {
	constructor(component) {
		super();
		this.component = component;
		this.watch = null;
		this.watchedNames = null;
	}
	getValue(attrName) {
		const schema = this.component.constructor.ensureMergedAttrs();
		if (hasOwn(schema, attrName)) {
			return readHostAttr(this.component, attrName, schema[attrName]);
		}
		return this.component.getAttribute(attrName);
	}
	onFlush() {
		const component = this.component;
		if (component.renderDepDirty !== true) {
			return;
		}
		if (component.stateBus?.flushScheduled === true) {
			return;
		}
		const result = component.updateView();
		if (isPromiseLike(result)) {
			result.catch(queueAsyncError);
		}
	}
	/**
	 * Watch one undeclared attribute. The observer is created on the first name
	 * and re-armed with the full name list when another is added.
	 * @param {string} attrName - Attribute name that is not in static attrs.
	 */
	watchUndeclared(attrName) {
		if (this.watchedNames === null) {
			this.watchedNames = [];
		}
		if (this.watchedNames.includes(attrName)) {
			return;
		}
		this.watchedNames.push(attrName);
		if (this.watch === null) {
			this.watch = new MutationWatch(this, 'onAttributeRecords');
		}
		this.watch.observe(this.component, {
			attributes: true,
			attributeOldValue: true,
			attributeFilter: this.watchedNames,
		});
	}
	/**
	 * Mutation records for undeclared names. A record whose value did not
	 * change is skipped, so a same-value write does not notify.
	 * @param {MutationRecord[]} records - The observer's batch.
	 */
	onAttributeRecords(records) {
		const recordCount = records.length;
		for (let recordIndex = 0; recordIndex < recordCount; recordIndex += 1) {
			const record = records[recordIndex];
			const attributeName = record.attributeName;
			if (record.oldValue !== this.component.getAttribute(attributeName)) {
				this.notify(attributeName);
			}
		}
	}
	clearWatch() {
		this.watch?.disconnect();
		this.watchedNames = null;
	}
}
/**
 * The component's attribute realm. Cached so render deps keep one identity.
 * @param {import('../base.js').WebComponent} component - The host.
 * @returns {object} Realm whose bus is the attribute bus.
 */
function attrRealm(component) {
	if (component.attrRealmRef) {
		return component.attrRealmRef;
	}
	const bus = ensureAttrBus(component);
	component.attrRealmRef = {
		component,
		bus,
		global: false,
		sharedBus: false,
		attrs: true,
	};
	return component.attrRealmRef;
}
/**
 * Lazy attribute bus. A component that never reads or observes an attribute
 * never allocates one.
 * @param {import('../base.js').WebComponent} component - The host.
 * @returns {AttrBus} The component's attribute bus.
 */
export function ensureAttrBus(component) {
	component.attrBus ??= new AttrBus(component);
	return component.attrBus;
}
/**
 * Record a render-time attribute read on the attribute realm, under the bare name.
 * @param {import('../base.js').WebComponent} component - The host.
 * @param {string} attrName - Attribute name.
 */
function trackAttrRead(component, attrName) {
	if (currentTracking) {
		addDep(currentTracking, attrRealm(component), attrName);
	}
}
/**
 * Notify attribute observers. No bus means nobody read the attribute and nobody
 * subscribed, so the change costs nothing.
 * @param {import('../base.js').WebComponent} component - The host.
 * @param {string} attrName - Attribute name.
 */
export function notifyAttrChange(component, attrName) {
	component.attrBus?.notify(attrName);
}
/**
 * Drop every observeAttr subscription and the undeclared-name watch.
 * @param {import('../base.js').WebComponent} component - The host.
 */
export function clearAttrObservers(component) {
	component.attrUnsubs?.clear();
	component.attrBus?.clearWatch();
}
/**
 * The attribute text a linked state value should show. `null` means the
 * attribute is absent. The static default is shown by absence. A boolean is
 * present only for `true`.
 * @param {boolean|string|number} defaultValue - The static-state default.
 * @param {*} value - The current state value.
 * @returns {string|null} The attribute text, or null to remove it.
 */
function linkedAttributeText(defaultValue, value) {
	if (isBoolean(defaultValue)) {
		if (value === true) {
			return '';
		}
		return null;
	}
	if (noValue(value) || isSame(value, defaultValue)) {
		return null;
	}
	if (isNumber(defaultValue) && Number.isNaN(value)) {
		return null;
	}
	return String(value);
}
/**
 * Write one linked state value to its attribute, then read that attribute
 * back into state. Skips a DOM write that would not change the attribute.
 * State ends as what the attribute reads as. When the DOM write already
 * copied the attribute into state, the read finds the same value.
 * @param {import('../base.js').WebComponent} component - The host.
 * @param {string} attrName - The linked attribute.
 * @param {string} stateKey - The top-level state key.
 * @returns {void}
 */
function reflectLinkedValue(component, attrName, stateKey) {
	const defaultValue = component.constructor.mergedAttrs[attrName];
	const nextText = linkedAttributeText(defaultValue, component.STATE[stateKey]);
	const currentText = component.getAttribute(attrName);
	if (nextText === null) {
		if (currentText !== null) {
			component.removeAttribute(attrName);
		}
	} else if (currentText !== nextText) {
		component.setAttribute(attrName, nextText);
	}
	syncLinkedAttribute(component, attrName);
}
/**
 * Remember a linked key written before the first connect. The set is created
 * on the first key.
 * @param {import('../base.js').WebComponent} component - The host.
 * @param {string} stateKey - The top-level state key.
 * @returns {void}
 */
function notePendingLink(component, stateKey) {
	const pending = component.attrLinkPending ??= new Set();
	pending.add(stateKey);
}
/**
 * Record constructor-argument keys whose value differs from the static default.
 * Those writes never notify, so the pending set would otherwise miss them.
 * @param {import('../base.js').WebComponent} component - The host. Its link record is set.
 * @param {*} providedState - The constructor argument after a function arg is called.
 * @returns {void}
 */
export function noteLinkedConstructorArgs(component, providedState) {
	if (isPlainObject(providedState) === false) {
		return;
	}
	const links = component.attrLinks;
	const defaults = component.constructor.ensureMergedState();
	const stateKeys = keysOf(providedState);
	const keyCount = stateKeys.length;
	for (let index = 0; index < keyCount; index += 1) {
		const stateKey = stateKeys[index];
		if (links.byState.has(stateKey) === false) {
			continue;
		}
		if (isSame(component.STATE[stateKey], defaults[stateKey])) {
			continue;
		}
		notePendingLink(component, stateKey);
	}
}
/**
 * State → attribute for one notification. An attribute-side write is ignored.
 * Before the first connect the key is only recorded.
 * @param {import('../base.js').WebComponent} component - The host. Its link record is set.
 * @param {string} changedPath - The path passed to the state bus.
 * @returns {void}
 */
export function syncLinkedStateWrite(component, changedPath) {
	if (component.attrLinkEcho === true) {
		return;
	}
	const attrName = component.attrLinks.byState.get(changedPath);
	if (attrName === undefined) {
		return;
	}
	if (component.attrLinksLive !== true) {
		notePendingLink(component, changedPath);
		return;
	}
	reflectLinkedValue(component, attrName, changedPath);
}
/**
 * State → attribute for every linked key after `replaceState`. Before the
 * first connect each key is recorded and the host is left unchanged.
 * @param {import('../base.js').WebComponent} component - The host. Its link record is set.
 * @returns {void}
 */
export function syncLinkedReplace(component) {
	const links = component.attrLinks;
	const stateKeys = Array.from(links.byState.keys());
	const keyCount = stateKeys.length;
	if (component.attrLinksLive !== true) {
		for (let index = 0; index < keyCount; index += 1) {
			notePendingLink(component, stateKeys[index]);
		}
		return;
	}
	for (let index = 0; index < keyCount; index += 1) {
		const stateKey = stateKeys[index];
		reflectLinkedValue(component, links.byState.get(stateKey), stateKey);
	}
}
/**
 * Attribute → state. A pending key is left alone before the first connect so
 * the host's state wins. The echo flag keeps this write out of the pending set.
 * @param {import('../base.js').WebComponent} component - The host. Its link record is set.
 * @param {string} attrName - The attribute that changed.
 * @returns {void}
 */
export function syncLinkedAttribute(component, attrName) {
	const stateKey = component.attrLinks.byAttr.get(attrName);
	if (stateKey === undefined) {
		return;
	}
	if (component.attrLinksLive !== true) {
		const pending = component.attrLinkPending;
		if (pending !== null && pending.has(stateKey)) {
			return;
		}
	}
	const defaultValue = component.constructor.mergedAttrs[attrName];
	const typed = readHostAttr(component, attrName, defaultValue);
	if (isSame(component.STATE[stateKey], typed)) {
		return;
	}
	/*
	 * Clear the flag when the write throws. A stuck flag would drop the next
	 * host write's reflect.
	 */
	component.attrLinkEcho = true;
	try {
		component.stateProxy[stateKey] = typed;
	} finally {
		component.attrLinkEcho = false;
	}
}
/**
 * First connect: pending host writes land on the attribute, then the pending
 * set is dropped. Later connects are a no-op; the link stays live while detached.
 * @param {import('../base.js').WebComponent} component - The host.
 * @returns {void}
 */
export function commitPendingAttrLinks(component) {
	if (component.attrLinks === null) {
		return;
	}
	component.attrLinksLive = true;
	const pending = component.attrLinkPending;
	if (pending === null) {
		return;
	}
	const stateKeys = Array.from(pending);
	const keyCount = stateKeys.length;
	const links = component.attrLinks;
	for (let index = 0; index < keyCount; index += 1) {
		const stateKey = stateKeys[index];
		reflectLinkedValue(component, links.byState.get(stateKey), stateKey);
	}
	component.attrLinkPending = null;
}
