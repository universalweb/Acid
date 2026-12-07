/*
 * Outlet lending — a page-wide stack keeps working under an open modal dialog.
 *
 * Everything outside an open showModal dialog is inert, a popover shown later
 * included, so a stack of cards under <body> (ui-toast, ui-notification)
 * paints over the dialog and takes no press. A modal layer draws a layer
 * outlet (core/partials/layerOutlet.js) holding one stack of each kind. While
 * the newest modal layer draws one, every stack of that kind outside its
 * dialog lends the outlet's stack its items: the lender keeps them and paints
 * none, and the outlet stack paints copies where they take presses. The
 * outlet stacks of lower modal layers lend nothing, and a stack inside the
 * open dialog paints its own. A modal layer that a stack of the kind holds,
 * ui-notification's centre, is that stack's own surface and takes none of the
 * kind's lending.
 *
 * One OutletLending per kind. A stack joins at connect and leaves at
 * disconnect, and queues a sync when the items it lends change. Every
 * trigger, a modal layer opening or closing included, runs one sync a
 * microtask later: an outlet connects in the same patch that opens its
 * dialog, before or after the layer registers, so the sync reads both once
 * they settle.
 *
 * A stack holds the policy: lentTo (the outlet stack it lends to, or null),
 * lendTo(view), showLent(lenders), itemKey(item), state.items and
 * state.position. mergeLent is the outlet stack's shared merge.
 */
import { containsDeep } from '../dom/flatTree.js';
import { outletOf } from '../partials/layerOutlet.js';
import { modalLayers, unwatchModalLayers, watchModalLayers } from './layerStack.js';
/**
 * Newest item first.
 * @param {object} left - An item with createdAt.
 * @param {object} right - An item with createdAt.
 * @returns {number} Sort order.
 */
function newestFirst(left, right) {
	return right.createdAt - left.createdAt;
}
export class OutletLending {
	/**
	 * One registry for the stacks of one kind.
	 * @param {string} kind - The outlet part the stacks lend to (layer_<kind>).
	 */
	constructor(kind) {
		this.kind = kind;
		this.stacks = new Set();
		// The outlet stack that shows the lent items, or null.
		this.view = null;
		this.queued = false;
		// queueMicrotask and the modal watcher take no context channel.
		this.syncTick = () => {
			this.sync();
		};
		this.queueTick = () => {
			this.queue();
		};
	}
	/**
	 * A stack connected.
	 * @param {object} stack - The stack component.
	 * @returns {void}
	 */
	join(stack) {
		if (this.stacks.size === 0) {
			watchModalLayers(this.queueTick);
		}
		this.stacks.add(stack);
		this.queue();
	}
	/**
	 * A stack left the page. It lends nothing from here on.
	 * @param {object} stack - The stack component.
	 * @returns {void}
	 */
	leave(stack) {
		this.stacks.delete(stack);
		stack.lentTo = null;
		if (this.stacks.size === 0) {
			unwatchModalLayers(this.queueTick);
		}
		this.queue();
	}
	/**
	 * Queue one sync for this microtask's changes.
	 * @returns {void}
	 */
	queue() {
		if (this.queued === true) {
			return;
		}
		this.queued = true;
		queueMicrotask(this.syncTick);
	}
	/**
	 * Whether a stack is the outlet part of an open modal layer.
	 * @param {object} stack - The stack component.
	 * @returns {boolean} Whether it is an outlet stack.
	 */
	isOutlet(stack) {
		const layers = modalLayers();
		const layerCount = layers.length;
		for (let index = 0; index < layerCount; index += 1) {
			if (outletOf(layers[index], this.kind) === stack) {
				return true;
			}
		}
		return false;
	}
	/**
	 * Point every stack at the newest modal layer's outlet stack, or back at
	 * its own paint, and hand the outlet stack its lenders.
	 * @returns {void}
	 */
	sync() {
		this.queued = false;
		const layers = modalLayers();
		const newestModal = this.newestLendingLayer(layers);
		const view = outletOf(newestModal, this.kind);
		if (this.view !== null && this.view !== view) {
			this.view.showLent([]);
		}
		this.view = view;
		const outlets = new Set();
		const layerCount = layers.length;
		for (let index = 0; index < layerCount; index += 1) {
			outlets.add(outletOf(layers[index], this.kind));
		}
		const lenders = [];
		for (const stack of this.stacks) {
			const lends = view !== null && outlets.has(stack) === false && containsDeep(newestModal, stack) === false;
			stack.lendTo(lends ? view : null);
			if (lends) {
				lenders.push(stack);
			}
		}
		view?.showLent(lenders);
	}
	/**
	 * The newest open modal layer the stacks lend across. A modal layer that a
	 * stack of this kind holds is that stack's own surface (ui-notification's
	 * centre): lending to its outlet would hand the stack's items to itself.
	 * @param {object[]} layers - The open modal layers, oldest first.
	 * @returns {object|null} That layer's owner, or null.
	 */
	newestLendingLayer(layers) {
		for (let index = layers.length - 1; index >= 0; index -= 1) {
			if (this.holdsLayer(layers[index]) === false) {
				return layers[index];
			}
		}
		return null;
	}
	/**
	 * Whether a stack of this kind holds a modal layer in its flat tree.
	 * @param {object} layer - A modal layer's owner.
	 * @returns {boolean} Whether a stack holds it.
	 */
	holdsLayer(layer) {
		for (const stack of this.stacks) {
			if (containsDeep(stack, layer)) {
				return true;
			}
		}
		return false;
	}
}
/**
 * The outlet stack's view of its lenders' items: flat copies, newest first,
 * so nothing the outlet writes reaches a lender's state.
 * @param {object} view - The outlet stack; its itemKey names each item.
 * @param {object[]} lenders - The stacks that lend to it.
 * @returns {{ items: object[], lentFrom: Map, newestLender: object|null, added: boolean }} The copies, each key's lender, the lender of the newest, and whether a key is new to the view.
 */
export function mergeLent(view, lenders) {
	const known = view.lentFrom;
	const lentFrom = new Map();
	const items = [];
	let added = false;
	const lenderCount = lenders.length;
	for (let lenderIndex = 0; lenderIndex < lenderCount; lenderIndex += 1) {
		const lender = lenders[lenderIndex];
		const lent = lender.state.items;
		const itemCount = lent.length;
		for (let itemIndex = 0; itemIndex < itemCount; itemIndex += 1) {
			const item = {
				...lent[itemIndex],
			};
			const key = view.itemKey(item);
			lentFrom.set(key, lender);
			items.push(item);
			added ||= known.has(key) === false;
		}
	}
	items.sort(newestFirst);
	return {
		items,
		lentFrom,
		newestLender: items.length > 0 ? lentFrom.get(view.itemKey(items[0])) : null,
		added,
	};
}
