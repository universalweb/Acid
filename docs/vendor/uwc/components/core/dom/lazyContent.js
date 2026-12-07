/*
 * lazyContent.js — a part of a component's template that stays out of the
 * DOM until the component needs it, and is given up once it does not.
 * The template renders that part as ONE this.htmlElement root that carries
 * the root ref and draws no box of its own (display: contents), and only
 * while the flag state key is true. build() writes the flag, waits for the
 * root and the components in it to mount, then for what an owner wrote into
 * the slot, so the component measures the part whole before it shows it.
 * Every caller of one build gets the same promise. release() gives the root
 * up for good, and the next build makes a new one.
 * When to build and when to release is the component's: ui-dialog builds a
 * lazy dialog's card as it opens and releases it once it has closed.
 *
 *   lazyContent = new LazyContent(this, { flag: 'contentBuilt', root: 'built', slot: 'content' });
 *   const built = await this.lazyContent.build();
 *   this.lazyContent.release();
 *
 * Author: Universal Web
 * Date: 2026-11-17
 */
import { nextFrame } from '../lifecycle/scheduler.js';
import { allChildren } from './children.js';
import { getRef } from './refs.js';
// Whether node is one of the elements, or inside one.
function holdsNode(elements, node) {
	const count = elements.length;
	for (let index = 0; index < count; index += 1) {
		if (elements[index].contains(node)) {
			return true;
		}
	}
	return false;
}
/**
 * Wait for what a slot holds to mount, so its component measures it whole.
 * What an owner writes into the slot registers under the owner, its nested
 * light children too, so the owner's components inside the slotted content
 * are awaited, and none of its others. A component already in the slot that
 * drew new parts since awaits its own.
 * @param {HTMLElement} host - The component whose shadow tree holds the slot.
 * @param {HTMLSlotElement|null|undefined} slot - The slot. None settles at once.
 * @returns {Promise<void>} Settles once the slotted content has mounted.
 */
export async function slotContentMounted(host, slot) {
	const assigned = slot?.assignedElements() ?? [];
	const count = assigned.length;
	if (count === 0) {
		return;
	}
	const owned = host.parentComponent ? allChildren(host.parentComponent) : [];
	const ownedCount = owned.length;
	for (let index = 0; index < ownedCount; index += 1) {
		if (holdsNode(assigned, owned[index])) {
			await owned[index].lifecycle.whenMounted;
		}
	}
	for (let index = 0; index < count; index += 1) {
		const parts = assigned[index].awaitChildren?.('whenMounted');
		if (parts) {
			await parts;
		}
	}
}
export class LazyContent {
	// The build in flight or done, shared by every caller. null while nothing is built.
	building = null;
	/**
	 * Name the owner's flag, root and slot. Nothing is built until build().
	 * @param {HTMLElement} owner - The component whose template renders the root.
	 * @param {object} names - The names the owner's template uses.
	 * @param {string} names.flag - The state key the template renders the root under.
	 * @param {string} names.root - The ref on the root.
	 * @param {string} [names.slot] - The ref on a slot in the root that the owner's own owner fills.
	 */
	constructor(owner, names) {
		this.owner = owner;
		this.flag = names.flag;
		this.root = names.root;
		this.slot = names.slot ?? '';
	}
	/**
	 * Start the build, once. Every caller gets the same promise.
	 * @returns {Promise<boolean>} True once the root and what it holds have mounted; false when the template rendered no root.
	 */
	build() {
		this.building ??= this.mount();
		return this.building;
	}
	async mount() {
		this.owner.state[this.flag] = true;
		// A state write patches the template in the microtask after it; a frame covers a pass that took the long road.
		await Promise.resolve();
		if (!this.builtRoot()) {
			await nextFrame();
		}
		if (!this.builtRoot()) {
			return false;
		}
		await this.owner.awaitChildren('whenMounted');
		const slot = this.slot ? getRef(this.owner, this.slot) : null;
		// The owner's owner writes its slotted content as it hears the open; a frame covers a patch that took the long road.
		if (slot?.assignedElements().length === 0) {
			await nextFrame();
		}
		await slotContentMounted(this.owner, slot);
		return true;
	}
	// The root while it is in the owner's tree, else null. A ref to a released root still answers, so it is read through isConnected.
	builtRoot() {
		const root = getRef(this.owner, this.root);
		return root?.isConnected ? root : null;
	}
	// Give the root up for good: the next build makes a new one.
	release() {
		const root = getRef(this.owner, this.root);
		this.building = null;
		this.owner.state[this.flag] = false;
		this.owner.releaseHtmlElement(root);
	}
}
