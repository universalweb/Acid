/*
 * ListHandle — imperative view handle for a mounted `list()` / `filter()` /
 * `collection()` spot, registered on `component.lists` by state key.
 *
 * Template still uses `list(key, Row)` / `this.list(key, Row)` as a binding
 * factory. After mount, `this.list(key)` (one arg) returns this handle for
 * find/search/row access — same dual-mode shape as `this.collection(key)`.
 *
 * Data search walks `state[key]`; row access walks the ListSpot keyMap.
 */
import {
	getValueAtPath,
	isFiniteNumber,
	isFunction,
	isPlainObject,
} from '../utilities.js';
/**
 * Resolve state array for a list key (supports dotted keys like stores.x.items).
 * @param {object} component - Owning component.
 * @param {string} stateKey - List binding key.
 * @returns {Array|null} Items array or null.
 */
function itemsFor(component, stateKey) {
	const value = getValueAtPath(component.state, stateKey);
	return Array.isArray(value) ? value : null;
}
/**
 * View slot for a raw source index. The source indexes are ascending.
 * A hidden target lands on the next shown slot, or past the end when none follows.
 * @param {Array<number>} indices - Raw indexes of the kept rows.
 * @param {number} sourceIndex - Absolute source index.
 * @returns {number} The view slot.
 */
function viewSlotForSource(indices, sourceIndex) {
	const count = indices.length;
	let low = 0;
	let high = count;
	while (low < high) {
		const mid = Math.floor((low + high) / 2);
		if (indices[mid] < sourceIndex) {
			low = mid + 1;
		} else {
			high = mid;
		}
	}
	return low;
}
export class ListHandle {
	constructor(component, stateKey) {
		this.component = component;
		this.stateKey = stateKey;
		/*
		 * get/at/findRow/scroll stay on the last live spot. list() and filter()
		 * on one key each install a spot; reapply has to walk every one or the
		 * later binding silently drops the earlier rows.
		 */
		this.spot = null;
		this.spots = [];
	}
	attachSpot(spot) {
		const spots = this.spots;
		if (spots.indexOf(spot) === -1) {
			spots.push(spot);
		}
		this.spot = spot;
	}
	detachSpot(spot) {
		const spots = this.spots;
		const index = spots.indexOf(spot);
		if (index !== -1) {
			spots.splice(index, 1);
		}
		if (this.spot !== spot) {
			return;
		}
		const remaining = spots.length;
		this.spot = remaining ? spots[remaining - 1] : null;
	}
	/**
	 * Bound items array (live reactive state).
	 * @returns {Array|null} The items, or null when the state value is not an array.
	 */
	get items() {
		return itemsFor(this.component, this.stateKey);
	}
	get size() {
		const items = this.items;
		return items ? items.length : 0;
	}
	/**
	 * Row element for a list key (keyFn result).
	 * @param {*} itemKey - The keyFn result.
	 * @returns {Element|null} The row, or null when that key is not drawn.
	 */
	get(itemKey) {
		return this.spot?.keyMap?.get(itemKey) ?? null;
	}
	/**
	 * Row element at source index.
	 * @param {number} index - Absolute source index.
	 * @returns {Element|null} The row, or null when the index is out of range or undrawn.
	 */
	at(index) {
		const items = this.items;
		const spot = this.spot;
		if (!items || !spot || index < 0 || index >= items.length) {
			return null;
		}
		const itemKey = spot.keyFn(items[index], index);
		return spot.keyMap?.get(itemKey) ?? null;
	}
	/**
	 * The drawn row elements, in source order. An item with no row drawn,
	 * one a keep-test dropped or a virtual list has not reached, is left out.
	 * @returns {Array<Element>} The rows.
	 */
	rows() {
		const rows = [];
		const count = this.size;
		for (let index = 0; index < count; index += 1) {
			const row = this.at(index);
			if (row) {
				rows.push(row);
			}
		}
		return rows;
	}
	/**
	 * First item matching predicate (data search).
	 * @param {(item: any, index: number) => boolean} predicate - Keep test.
	 * @returns {*|null} Matching item or null.
	 */
	find(predicate) {
		const items = this.items;
		if (!items) {
			return null;
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (predicate(items[index], index)) {
				return items[index];
			}
		}
		return null;
	}
	/**
	 * First row element whose item matches predicate.
	 * @param {(item: any, index: number) => boolean} predicate - Keep test.
	 * @returns {Element|null} Row element or null.
	 */
	findRow(predicate) {
		const items = this.items;
		const spot = this.spot;
		if (!items || !spot) {
			return null;
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (predicate(items[index], index)) {
				const itemKey = spot.keyFn(items[index], index);
				return spot.keyMap?.get(itemKey) ?? null;
			}
		}
		return null;
	}
	/**
	 * Case-insensitive substring search on a field (default `label`).
	 * @param {string} query - Search string.
	 * @param {string} [field='label'] - Item field name.
	 * @returns {*|null} First matching item or null.
	 */
	search(query, field = 'label') {
		const needle = String(query ?? '').toLowerCase();
		if (!needle) {
			return null;
		}
		return this.find((item) => {
			const hay = item == null ? '' : String(item[field] ?? '');
			return hay.toLowerCase().includes(needle);
		});
	}
	/**
	 * Case-insensitive field search → row element.
	 * @param {string} query - Search string.
	 * @param {string} [field='label'] - Item field name.
	 * @returns {Element|null} Row element or null.
	 */
	searchRow(query, field = 'label') {
		const needle = String(query ?? '').toLowerCase();
		if (!needle) {
			return null;
		}
		return this.findRow((item) => {
			const hay = item == null ? '' : String(item[field] ?? '');
			return hay.toLowerCase().includes(needle);
		});
	}
	/**
	 * Scroll a virtual list so absolute source index is near the viewport top.
	 * No-op when the spot is not virtual. Offscreen rows stay unmounted until
	 * the next window recompute after scroll.
	 * @param {number} absoluteIndex - Source index.
	 */
	scrollToIndex(absoluteIndex) {
		const controller = this.spot?.virtualController;
		const spot = this.spot;
		if (!controller || !spot) {
			return;
		}
		const view = isFunction(spot.boundView) ? spot.boundView() : this.items;
		let slot = absoluteIndex;
		if (view?.sourceIndices) {
			slot = viewSlotForSource(view.sourceIndices, absoluteIndex);
		}
		controller.scrollToIndex(slot, view, spot.keyFn);
		spot.requestVirtualRefresh();
	}
	/**
	 * Source index of the item whose keyFn matches itemKey, or -1. The walk
	 * starts at the end: a log looks up its newest rows far more often than
	 * its oldest. Keys are unique, so the first match is the only one.
	 * @param {*} itemKey - keyFn result.
	 * @returns {number} The source index, or -1.
	 */
	indexOfKey(itemKey) {
		const items = this.items;
		const keyFn = this.spot?.keyFn;
		if (!items || !keyFn) {
			return -1;
		}
		for (let index = items.length - 1; index >= 0; index -= 1) {
			if (keyFn(items[index], index) === itemKey) {
				return index;
			}
		}
		return -1;
	}
	/**
	 * Scroll a virtual list to the item whose keyFn matches itemKey.
	 * @param {*} itemKey - keyFn result.
	 */
	scrollToKey(itemKey) {
		if (!this.spot?.virtualController) {
			return;
		}
		const index = this.indexOfKey(itemKey);
		if (index !== -1) {
			this.scrollToIndex(index);
		}
	}
	/**
	 * Merges `rowState` into mounted rows of every spot on this key.
	 * Component rows take `assignState`. Partial and light rows re-run their
	 * renderer. Offscreen virtual rows are skipped; they merge when created.
	 * One entry point for every owner.
	 * @returns {void} Nothing.
	 */
	reapplyRowState() {
		const items = this.items;
		if (!items) {
			return;
		}
		const spots = this.spots;
		const count = spots.length;
		for (let index = 0; index < count; index += 1) {
			reapplySpotFlags(spots[index], items);
		}
	}
	/**
	 * Rebuilds every spot on this key. A keep-test that reads owner state
	 * (search text, clock) does not subscribe through the items path, so
	 * membership stays stale until something refreshes the spots.
	 * @returns {void} Nothing.
	 */
	refreshView() {
		const spots = this.spots;
		const count = spots.length;
		for (let index = 0; index < count; index += 1) {
			const spot = spots[index];
			if (isFunction(spot?.refresh)) {
				spot.refresh();
			}
		}
	}
	/**
	 * Drop cached size hints and queue them again. Asks nothing on this call.
	 * @returns {void} Nothing.
	 */
	refreshEstimates() {
		const spots = this.spots;
		const count = spots.length;
		for (let index = 0; index < count; index += 1) {
			const controller = spots[index]?.virtualController;
			if (isFunction(controller?.refreshEstimates)) {
				controller.refreshEstimates();
			}
		}
	}
	/**
	 * Key of the row `px` from an edge, read from the virtual height index.
	 * A list shorter than `px`, a list that is not virtual, or a list with
	 * no rows indexed yet has no such row.
	 * @param {number} px - Distance in list coordinates.
	 * @param {'start'|'end'} edge - The edge to measure from.
	 * @returns {*|null} The key, or null.
	 */
	keyAtDistance(px, edge) {
		const spot = this.spot;
		const controller = spot?.virtual ? spot.virtualController : null;
		const index = controller?.heightIndex;
		if (!index || index.count === 0 || !isFiniteNumber(px) || px < 0) {
			return null;
		}
		if (edge !== 'end' && edge !== 'start') {
			return null;
		}
		const total = index.total();
		if (total < px) {
			return null;
		}
		const target = edge === 'end' ? total - px : px;
		const itemKey = index.keyAt(index.startFor(target));
		if (itemKey === undefined) {
			return null;
		}
		return itemKey;
	}
}
/**
 * One spot's mounted window. A filtered spot's keyMap misses dropped rows;
 * those indexes are skipped. The index passed down is the source index.
 * @param {object} spot - Mounted list spot.
 * @param {Array} items - Source items.
 * @returns {void} Nothing.
 */
function reapplySpotFlags(spot, items) {
	if (!isFunction(spot?.rowState) || !spot.keyMap) {
		return;
	}
	/*
	 * A filtered mount records raw indexes, including a sparse pin.
	 * An unfiltered window's slots are already source indexes.
	 */
	const indices = spot.liveList?.sourceIndices;
	if (indices) {
		const count = indices.length;
		for (let slot = 0; slot < count; slot += 1) {
			assignMountedRowFlags(items, indices[slot], spot);
		}
		return;
	}
	const controller = spot.virtual ? spot.virtualController : null;
	const start = controller ? controller.windowStart : 0;
	const end = controller ? controller.windowEnd : items.length;
	for (let index = start; index < end; index += 1) {
		assignMountedRowFlags(items, index, spot);
	}
	if (!controller) {
		return;
	}
	const pinned = controller.pinnedIndex;
	if (pinned >= 0 && (pinned < start || pinned >= end)) {
		assignMountedRowFlags(items, pinned, spot);
	}
}
/**
 * Calls the owner method and merges its return. A missing row is offscreen.
 * `.call` is required: `rowState` is an owner method ref, and the list host
 * is `this`.
 * @param {Array} items - Source items.
 * @param {number} index - Source index.
 * @param {object} spot - Mounted list spot.
 * @returns {void} Nothing.
 */
function assignMountedRowFlags(items, index, spot) {
	if (index < 0 || index >= items.length) {
		return;
	}
	const item = items[index];
	const element = spot.keyMap.get(spot.keyFn(item, index));
	if (!element) {
		return;
	}
	/*
	 * A partial or light row re-runs its renderer first. A partial whose root
	 * is a component has assignState too, but the flags belong to the renderer.
	 */
	if (isFunction(spot.reapplyLightRow) && spot.reapplyLightRow(element, item, index) === true) {
		return;
	}
	if (isFunction(element.assignState)) {
		const flags = spot.rowState.call(spot.component, item, index);
		if (!isPlainObject(flags)) {
			return;
		}
		element.assignState(flags);
	}
}
/**
 * Get-or-create + attach a ListHandle for a ListSpot.
 * @param {object} component - Owning component.
 * @param {object} spot - ListSpot instance.
 * @returns {ListHandle} The handle.
 */
export function registerListHandle(component, spot) {
	const stateKey = spot.bindingKey;
	let registry = component.lists;
	if (!registry) {
		registry = new Map();
		component.lists = registry;
	}
	let handle = registry.get(stateKey);
	if (!handle) {
		handle = new ListHandle(component, stateKey);
		registry.set(stateKey, handle);
	}
	handle.attachSpot(spot);
	return handle;
}
/**
 * Detach a ListSpot from its handle (spot teardown).
 * @param {object} component - Owning component.
 * @param {object} spot - ListSpot instance.
 */
export function unregisterListHandle(component, spot) {
	const handle = component.lists?.get(spot.bindingKey);
	if (handle) {
		handle.detachSpot(spot);
	}
}
/**
 * `this.list(key)` one-arg lookup — the mounted ListHandle.
 * @param {string} stateKey - List state key.
 * @returns {ListHandle|null} Handle or null.
 */
export function listCtrl(stateKey) {
	return this.lists?.get(stateKey) ?? null;
}
/**
 * Clear list handles on disconnect (spots already unsubscribed).
 */
export function disposeLists() {
	// Drop the last ref — Map.clear() before null is wasted work.
	this.lists = null;
}
