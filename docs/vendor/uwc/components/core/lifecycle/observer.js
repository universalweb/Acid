import { rafCoalesce, rafCoalesceCancel } from '../dom/rafCoalesce.js';
const componentRegistry = new WeakMap();
const pendingVisible = new Set();
let sharedObserver = null;
function checkManualVisibility(element) {
	const styles = getComputedStyle(element);
	if (styles.visibility === 'hidden' || styles.display === 'none') {
		return false;
	}
	return Number(styles.opacity) > 0;
}
/**
 * Drop a component whose visibility no longer waits on the frame.
 * The frame is cancelled once nothing is waiting, so a disconnect
 * does not read style for a component that has already left.
 * @param {object} component - Component removed from the pending set.
 * @returns {void}
 */
function releasePending(component) {
	pendingVisible.delete(component);
	if (pendingVisible.size === 0) {
		rafCoalesceCancel(pendingVisible);
	}
}
/*
 * Style is read on the frame after the intersection task, every pending
 * component first. onVisible then writes in that same frame, before the
 * frame's style and layout. An entry that arrives while this runs waits
 * for the next frame: the set was cleared before the reads.
 */
function drainVisible() {
	const snapshot = [];
	for (const component of pendingVisible) {
		snapshot.push(component);
	}
	pendingVisible.clear();
	const count = snapshot.length;
	const shown = new Array(count);
	for (let index = 0; index < count; index += 1) {
		const component = snapshot[index];
		if (component.intersectObserved !== true) {
			continue;
		}
		shown[index] = checkManualVisibility(component);
	}
	for (let index = 0; index < count; index += 1) {
		const component = snapshot[index];
		if (component.intersectObserved !== true) {
			continue;
		}
		const visibleNow = shown[index] === true;
		component.isVisible = visibleNow;
		if (visibleNow && !component.visibleFired) {
			component.visibleFired = true;
			component.lifecycle.fireVisible();
			component.onVisible?.();
		}
	}
}
export function handleObserverCallback(entry) {
	this.isIntersecting = entry.isIntersecting;
	if (entry.isIntersecting && !this.isIntersected) {
		this.isIntersected = true;
	}
	this.onIntersect?.(entry.isIntersecting);
	if (entry.isIntersecting) {
		pendingVisible.add(this);
		rafCoalesce(pendingVisible, drainVisible);
		return;
	}
	this.isVisible = false;
	releasePending(this);
}
/*
 * The shared observer's dispatch — a first-class module function (the observer
 * invokes it with no useful `this`); each entry routes to its component via
 * the element registry.
 */
function dispatchIntersectionEntries(entries) {
	const entriesLength = entries.length;
	for (let index = 0; index < entriesLength; index++) {
		const entry = entries[index];
		const component = componentRegistry.get(entry.target);
		if (component) {
			handleObserverCallback.call(component, entry);
		}
	}
}
function ensureSharedObserver() {
	sharedObserver ??= new IntersectionObserver(dispatchIntersectionEntries, {
		threshold: 0,
	});
	return sharedObserver;
}
export function installObserver() {
	if (this.intersectObserved) {
		return;
	}
	if (!this.onIntersect && !this.onVisible) {
		return;
	}
	const observer = ensureSharedObserver();
	componentRegistry.set(this, this);
	this.intersectObserved = true;
	observer.observe(this);
}
export function uninstallObserver() {
	if (!this.intersectObserved) {
		return;
	}
	// intersectObserved ⇒ sharedObserver was installed (non-null by construction).
	const observer = sharedObserver;
	componentRegistry.delete(this);
	this.intersectObserved = false;
	observer.unobserve(this);
	releasePending(this);
}
