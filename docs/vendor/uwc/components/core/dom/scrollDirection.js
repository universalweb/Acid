/*
	DESCRIPTION: Per-scroller active scroll direction + idle settle.
	Tracks `up`/`down` and `left`/`right` independently, and whether the
	scroller is currently moving versus settled. The module owns the
	mechanic; consumers own the visuals (ui-scroll-indicator).
	Shape matches scrollReport: one singleton EventListener object serves
	every installed scroller; per-scroller state lives in a WeakMap, not a
	closure; the listener is `passive: true`; the first geometry read waits
	a frame so layout can settle; subscribers are notified on CHANGE only
	(a continuous gesture is one direction flip, not a flood). A small
	dead-zone swallows sub-pixel jitter. Idle is a plain timer cleared on
	detach — this is not a component, so handle-based timers do not apply.
	Compose findScrollableAncestor (never re-walk) + rafCoalesce (geometry
	reads belong on rAF, not on the raw scroll event).
	HideOnScroll dismisses overlays on any capture-phase scroll (window plus
	overflow ancestors, keepOpen skip) — no direction, no dead-zone, no rAF.
	ScrollDock toggles data-scrolled from scrollTop > threshold (or
	environment.scrolled) — a position bit, not up/down. Neither is this
	subscriber.
	── USAGE ────────────────────────────────────────────────────────────
	  const watch = ScrollDirection.watch(host, {
	    scroller,          // Element | 'nearest' (default)
	    onChange,          // (snapshot) — change only
	    thisArg,           // default: host
	    deadZone,          // px, default 4
	    idleMs,            // settle timeout, default 150
	  });
	  watch.detach();
	  // A script moved the scroller to keep the reader's place: count none of it.
	  ScrollDirection.rebase(scroller, deltaTop, deltaLeft);
	  // snapshot: { vertical, horizontal, active, scroller }
	  // vertical: 'up'|'down'|null  horizontal: 'left'|'right'|null
	─────────────────────────────────────────────────────────────────────
*/
import { isElement, isFunction, isNumber } from '../utilities.js';
import { rafCoalesce, rafCoalesceCancel } from './rafCoalesce.js';
import { findScrollableAncestor } from './scrollRoot.js';
const DEFAULT_DEAD_ZONE = 4;
const DEFAULT_IDLE_MS = 150;
const stateByScroller = new WeakMap();
function resolveScroller(host, scroller) {
	if (isElement(scroller)) {
		return scroller;
	}
	if (scroller === 'nearest' || scroller === undefined) {
		if (!isElement(host)) {
			return null;
		}
		return findScrollableAncestor(host, {
			requireOverflow: false,
		});
	}
	return null;
}
function positiveNumber(value, fallback) {
	if (isNumber(value) && value > 0) {
		return value;
	}
	return fallback;
}
function settleIdle(entry) {
	entry.idleId = 0;
	if (!entry.snapshot.active) {
		return;
	}
	entry.snapshot.active = false;
	notifyEntry(entry);
}
function armIdle(entry) {
	if (entry.idleId) {
		globalThis.clearTimeout(entry.idleId);
	}
	entry.idleId = globalThis.setTimeout(settleIdle, entry.idleMs, entry);
}
function notifyEntry(entry) {
	const subscribers = entry.subscribers;
	const count = subscribers.length;
	const snapshot = entry.snapshot;
	for (let index = 0; index < count; index++) {
		subscribers[index].deliver(snapshot);
	}
}
function readScroller() {
	const entry = stateByScroller.get(this);
	if (!entry) {
		return;
	}
	const scrollTop = this.scrollTop;
	const scrollLeft = this.scrollLeft;
	if (Number.isNaN(entry.lastTop)) {
		entry.lastTop = scrollTop;
		entry.lastLeft = scrollLeft;
		return;
	}
	const snapshot = entry.snapshot;
	const deadZone = entry.deadZone;
	let changed = false;
	let moved = false;
	const deltaTop = scrollTop - entry.lastTop;
	if (deltaTop > deadZone || deltaTop < -deadZone) {
		const next = deltaTop > 0 ? 'down' : 'up';
		if (snapshot.vertical !== next) {
			snapshot.vertical = next;
			changed = true;
		}
		entry.lastTop = scrollTop;
		moved = true;
	}
	const deltaLeft = scrollLeft - entry.lastLeft;
	if (deltaLeft > deadZone || deltaLeft < -deadZone) {
		const next = deltaLeft > 0 ? 'right' : 'left';
		if (snapshot.horizontal !== next) {
			snapshot.horizontal = next;
			changed = true;
		}
		entry.lastLeft = scrollLeft;
		moved = true;
	}
	if (moved && !snapshot.active) {
		snapshot.active = true;
		changed = true;
	}
	if (snapshot.active) {
		armIdle(entry);
	}
	if (changed) {
		notifyEntry(entry);
	}
}
class ScrollDirectionListener {
	handleEvent(scrollEvent) {
		if (scrollEvent.type !== 'scroll') {
			return;
		}
		rafCoalesce(scrollEvent.currentTarget, readScroller);
	}
}
const listener = new ScrollDirectionListener();
function ensureEntry(scroller, options) {
	let entry = stateByScroller.get(scroller);
	if (entry) {
		return entry;
	}
	entry = {
		lastLeft: Number.NaN,
		lastTop: Number.NaN,
		idleId: 0,
		idleMs: positiveNumber(options.idleMs, DEFAULT_IDLE_MS),
		deadZone: positiveNumber(options.deadZone, DEFAULT_DEAD_ZONE),
		subscribers: [],
		snapshot: {
			vertical: null,
			horizontal: null,
			active: false,
			scroller,
		},
	};
	stateByScroller.set(scroller, entry);
	scroller.addEventListener('scroll', listener, {
		passive: true,
	});
	rafCoalesce(scroller, readScroller);
	return entry;
}
function releaseEntry(scroller, session) {
	const entry = stateByScroller.get(scroller);
	if (!entry) {
		return;
	}
	const subscribers = entry.subscribers;
	const count = subscribers.length;
	for (let index = 0; index < count; index++) {
		if (subscribers[index] === session) {
			subscribers.splice(index, 1);
			break;
		}
	}
	if (subscribers.length !== 0) {
		return;
	}
	scroller.removeEventListener('scroll', listener);
	rafCoalesceCancel(scroller);
	if (entry.idleId) {
		globalThis.clearTimeout(entry.idleId);
		entry.idleId = 0;
	}
	stateByScroller.delete(scroller);
}
/**
 * Subscription to one scroller's active direction. The shared listener
 * is installed on the first watch and removed on the last detach.
 */
export class ScrollDirection {
	/**
	 * Subscribe `host` to the nearest (or given) scroller's direction.
	 * @param {Element|object} host - Consumer identity (usually the component).
	 * @param {object} [options] - scroller, onChange, thisArg, deadZone, idleMs.
	 * @returns {ScrollDirection} Attached session.
	 */
	static watch(host, options = {}) {
		const session = new ScrollDirection(host, options);
		session.attach();
		return session;
	}
	/**
	 * True when `value` is a ScrollDirection session.
	 * @param {*} value - Candidate.
	 * @returns {boolean} Whether `value` is a ScrollDirection session.
	 */
	static is(value) {
		return value instanceof ScrollDirection;
	}
	/**
	 * Count a script's own scroll as no movement. A host that writes the
	 * scroller to keep the reader's place passes the change that write made.
	 * The baseline moves by the same pixels, so the next read measures only
	 * the reader: the hold neither turns the direction nor marks the scroller
	 * active. It shifts the baseline rather than taking the current position,
	 * so a reader's move the read has not seen yet still counts.
	 * @param {Element} scroller - A watched scroller.
	 * @param {number} deltaTop - Pixels the script moved scrollTop by.
	 * @param {number} [deltaLeft] - Pixels the script moved scrollLeft by.
	 * @returns {void}
	 */
	static rebase(scroller, deltaTop, deltaLeft = 0) {
		const entry = stateByScroller.get(scroller);
		// No baseline yet: the first read takes the position as it stands.
		if (!entry || Number.isNaN(entry.lastTop)) {
			return;
		}
		entry.lastTop += deltaTop;
		entry.lastLeft += deltaLeft;
	}
	constructor(host, options = {}) {
		this.host = host;
		this.scrollerOption = options.scroller;
		this.onChange = isFunction(options.onChange) ? options.onChange : null;
		this.thisArg = options.thisArg === undefined ? host : options.thisArg;
		this.deadZone = options.deadZone;
		this.idleMs = options.idleMs;
		this.scroller = null;
		this.attached = false;
	}
	/**
	 * Forward a reused snapshot to the consumer. Do not stash the object.
	 * @param {object} snapshot - Live per-scroller snapshot.
	 * @returns {void}
	 */
	deliver(snapshot) {
		const onChange = this.onChange;
		if (!onChange) {
			return;
		}
		onChange.call(this.thisArg, snapshot);
	}
	/**
	 * Install on the resolved scroller. Idempotent; re-attach detaches first.
	 * @returns {void}
	 */
	attach() {
		if (this.attached) {
			this.detach();
		}
		const scroller = resolveScroller(this.host, this.scrollerOption);
		this.scroller = scroller;
		this.attached = true;
		if (!scroller) {
			return;
		}
		const entry = ensureEntry(scroller, this);
		entry.subscribers.push(this);
	}
	/**
	 * Drop this subscriber. Last subscriber tears down the shared listener,
	 * the pending rAF, and the idle timer.
	 * @returns {void}
	 */
	detach() {
		if (!this.attached) {
			return;
		}
		this.attached = false;
		const scroller = this.scroller;
		this.scroller = null;
		if (scroller) {
			releaseEntry(scroller, this);
		}
	}
	/**
	 * Adapter for the disposeItem protocol. Same teardown as detach.
	 * @returns {void}
	 */
	unsubscribe() {
		this.detach();
	}
}
