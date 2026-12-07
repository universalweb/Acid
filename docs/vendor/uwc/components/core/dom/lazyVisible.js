/*
	DESCRIPTION: armLazy / onLazyVisible / syncLazy — one helper for media
	components that withhold construction or src until first onVisible.
	state.lazy default true; flipping lazy off loads now. Loaded never unloads.
	armLazy(this, { print: true }) also loads a withheld component on
	beforeprint, for one that builds from data it already holds.
	── USAGE ────────────────────────────────────────────────────────────
	  static state = { lazy: true, loaded: false, … };
	  onConnect() { this.observe('lazy', this.onLazyFlag); armLazy(this); }
	  onVisible() { onLazyVisible(this); }
	  onLazyFlag() { syncLazy(this); }
	─────────────────────────────────────────────────────────────────────
*/
import { unwatchPrint, watchPrint } from '../environment/print.js';
import { isArray, isFunction } from '../utilities.js';
/*
 * Withheld components have not built yet, so a print snapshot would show
 * an empty frame. beforeprint loads every one that opted in and is still in
 * the document. Only a component that builds from data it holds opts in: an
 * image, a video, a map or an iframe would start a fetch that cannot land
 * before the snapshot. The hold is filed on gestureUnsubs, so disconnect
 * runs unsubscribe and the component leaves this set.
 */
const pendingLazy = new Set();
const lazyHolds = new WeakMap();
class LazyPrintHold {
	constructor(component) {
		this.component = component;
	}
	unsubscribe() {
		dropLazyPrint(this.component);
	}
}
function dropLazyPrint(component) {
	if (pendingLazy.delete(component) !== true) {
		return;
	}
	const hold = lazyHolds.get(component);
	if (hold) {
		lazyHolds.delete(component);
		component.gestureUnsubs?.delete(hold);
	}
	if (pendingLazy.size === 0) {
		unwatchPrint(onLazyPrint);
	}
}
function holdLazyPrint(component) {
	if (pendingLazy.has(component) === true) {
		return;
	}
	const hold = new LazyPrintHold(component);
	lazyHolds.set(component, hold);
	pendingLazy.add(component);
	(component.gestureUnsubs ??= new Set()).add(hold);
	if (pendingLazy.size === 1) {
		watchPrint(onLazyPrint);
	}
}
function warmPrintClasses(component) {
	const classes = component?.constructor?.printClasses;
	if (isArray(classes) !== true) {
		return;
	}
	const count = classes.length;
	for (let index = 0; index < count; index += 1) {
		const ComponentClass = classes[index];
		if (isFunction(ComponentClass?.preload)) {
			ComponentClass.preload();
		}
	}
}
function onLazyPrint(printing) {
	if (printing !== true) {
		return;
	}
	const pending = Array.from(pendingLazy);
	const count = pending.length;
	for (let index = 0; index < count; index += 1) {
		const component = pending[index];
		if (component.isConnected === true) {
			component.state.loaded = true;
		}
		dropLazyPrint(component);
	}
}
/**
 * Load now when lazy is off or the component already loaded; otherwise wait
 * for onLazyVisible.
 * @param {object} component - The withheld component.
 * @param {{print?: boolean}} [options] - print: also load on beforeprint.
 * @returns {void}
 */
export function armLazy(component, options) {
	if (options?.print === true) {
		warmPrintClasses(component);
	}
	if (component.state.lazy === false || component.state.loaded === true) {
		component.state.loaded = true;
		dropLazyPrint(component);
		return;
	}
	if (options?.print === true) {
		holdLazyPrint(component);
	}
}
export function onLazyVisible(component) {
	if (component.state.loaded !== true) {
		component.state.loaded = true;
	}
	dropLazyPrint(component);
}
export function syncLazy(component) {
	if (component.state.lazy === false) {
		component.state.loaded = true;
		dropLazyPrint(component);
	}
}
