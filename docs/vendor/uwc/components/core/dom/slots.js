/*
	slots.js — slot presence, host data-has-* reflection, the handleEvent
	slotchange bind, and SlotText.
	isSlotFilled is true when flattened assignedNodes holds an element or
	a text node with non-blank textContent. Fallback whitespace and a
	forwarding <slot> that assigns nothing are empty.
	A hidden element is not content: an element with the hidden attribute
	does not fill the slot, so a wrapper a composer hides because it has
	nothing to show leaves the region around the slot closed (a card body).
	Flipping hidden fires no slotchange, so isSlotFilled watches the hidden
	attribute of each element it reads. When a flip changes the fill the
	slot last reported, the slot fires slotchange, and every owner syncs
	again through the handler it already binds. A flip that leaves the fill
	as it was fires nothing, so a handler that writes hidden cannot loop.
	slotHolds asks whether a shown element of one tag is assigned, read
	through nested slots, so a field or a group can tell an addon or a
	button in a side from bare words.
	syncSlotPresence writes wrapper.hidden from that presence (or an explicit
	filled override). A null wrapper is tolerated. A null or empty
	hostAttribute skips the host write; otherwise the host flag is toggled.
	bindSlotChange is the WeakSet-guarded slot.addEventListener('slotchange',
	component) bind (handleEvent tier).
	SlotText is the one slotted-text face. filled starts false so the first
	sync of an empty slot does not re-render. The component binds
	the `slotchange` event on the slot and calls sync with the slot that fired.
	A slot that is not connected is ignored: it has left the shadow and
	its assignment is empty. sync re-renders when the fill or the
	collapsed words change. words() is that collapsed text, or '' when
	the slot is empty or unknown. A raw text-node edit fires no
	slotchange, so a copied name updates on a later re-render or a node
	swap. hasWords is non-blank text or a filled slot. face returns ''
	while the slot has words, otherwise the state text.
	Author: TM-UWC-i0
	Date: 2026-09-15
*/
import { isString } from '../utilities.js';
import { MutationWatch } from './mutationWatch.js';
const boundSlots = new WeakSet();
const HIDDEN_ATTRIBUTE = {
	attributes: true,
	attributeFilter: ['hidden'],
};
/**
 * A slotted element that is hidden is not content. `hidden="until-found"`
 * is searchable content, and its property is that string, not true.
 * @param {Node} node - An assigned node.
 * @returns {boolean} Whether the node is an element with the hidden attribute.
 */
function isHiddenElement(node) {
	return node.nodeType === 1 && node.hidden === true;
}
/**
 * The fill each slot last reported, and which slots read each element, so
 * a hidden flip reads again only the slots that counted that element.
 */
class SlotFillWatch {
	fills = new WeakMap();
	slotsByElement = new WeakMap();
	watch = new MutationWatch(this, 'handleHiddenFlip');
	/**
	 * Watch the hidden attribute of an element the slot read.
	 * @param {HTMLSlotElement} slot - The slot that read it.
	 * @param {Element} element - An assigned element.
	 * @returns {void}
	 */
	track(slot, element) {
		let slots = this.slotsByElement.get(element);
		if (!slots) {
			slots = new Set();
			this.slotsByElement.set(element, slots);
		}
		if (slots.has(slot)) {
			return;
		}
		slots.add(slot);
		this.watch.observe(element, HIDDEN_ATTRIBUTE);
	}
	remember(slot, filled) {
		this.fills.set(slot, filled);
		return filled;
	}
	/**
	 * Read each slot a flipped element filled, and announce the ones whose
	 * fill changed. A slot that left the document is skipped.
	 * @param {Array<MutationRecord>} records - Hidden attribute changes.
	 * @returns {void}
	 */
	handleHiddenFlip(records) {
		const touched = new Set();
		const count = records.length;
		for (let index = 0; index < count; index += 1) {
			const slots = this.slotsByElement.get(records[index].target);
			if (!slots) {
				continue;
			}
			for (const slot of slots) {
				touched.add(slot);
			}
		}
		for (const slot of touched) {
			if (slot.isConnected !== true) {
				continue;
			}
			const before = this.fills.get(slot);
			if (isSlotFilled(slot) !== before) {
				slot.dispatchEvent(new Event('slotchange', {
					bubbles: true,
				}));
			}
		}
	}
}
const slotFills = new SlotFillWatch();
export function isSlotFilled(slot) {
	if (!slot) {
		return false;
	}
	/*
	 * A flattened read of an unassigned slot returns the slot's own fallback,
	 * which is the component's content, not the author's. Only an assigned
	 * slot can be filled.
	 */
	if (slot.assignedNodes().length === 0) {
		return slotFills.remember(slot, false);
	}
	const assigned = slot.assignedNodes({
		flatten: true,
	});
	const count = assigned.length;
	for (let index = 0; index < count; index += 1) {
		const node = assigned[index];
		if (node.nodeType === 1) {
			slotFills.track(slot, node);
			if (!isHiddenElement(node)) {
				return slotFills.remember(slot, true);
			}
			continue;
		}
		if (node.nodeType === 3 && isString(node.textContent) && node.textContent.trim() !== '') {
			return slotFills.remember(slot, true);
		}
	}
	return slotFills.remember(slot, false);
}
/**
 * Whether a slot holds a shown element of this tag, read through nested
 * slots. A hidden element is not there, as isSlotFilled counts it, and an
 * unassigned slot holds none of the author's elements.
 * @param {HTMLSlotElement|null} slot - The slot.
 * @param {string} localName - The lower-case tag name.
 * @returns {boolean} Whether a shown element of that tag is assigned.
 */
export function slotHolds(slot, localName) {
	if (!slot || slot.assignedNodes().length === 0) {
		return false;
	}
	const assigned = slot.assignedElements({
		flatten: true,
	});
	const count = assigned.length;
	for (let index = 0; index < count; index += 1) {
		const element = assigned[index];
		if (element.localName === localName && !isHiddenElement(element)) {
			return true;
		}
	}
	return false;
}
export function syncSlotPresence(host, slot, wrapper, hostAttribute, filled = isSlotFilled(slot)) {
	if (isString(hostAttribute) && hostAttribute !== '') {
		host.toggleAttribute(hostAttribute, filled);
	}
	if (wrapper) {
		wrapper.hidden = !filled;
	}
	return filled;
}
export function bindSlotChange(component, slot) {
	if (!slot || boundSlots.has(slot)) {
		return;
	}
	boundSlots.add(slot);
	slot.addEventListener('slotchange', component);
}
export class SlotText {
	filled = false;
	slot = null;
	component = null;
	lastWords = '';
	constructor(component) {
		this.component = component;
	}
	/*
	 * Flattened assigned text, whitespace collapsed. '' when the slot
	 * is missing or not filled.
	 */
	readWords() {
		if (!this.slot || isSlotFilled(this.slot) !== true) {
			return '';
		}
		const assigned = this.slot.assignedNodes({
			flatten: true,
		});
		let text = '';
		const count = assigned.length;
		for (let index = 0; index < count; index += 1) {
			const node = assigned[index];
			if (!isHiddenElement(node)) {
				text += node.textContent || '';
			}
		}
		return text.replace(/\s+/g, ' ').trim();
	}
	words() {
		if (this.filled !== true || !this.slot) {
			return '';
		}
		return this.readWords();
	}
	/*
	 * A removed slot still fires slotchange, and its assignment is empty.
	 * Reading that would clear a face the live slot still shows.
	 * Words are copied by some callers, so a change re-renders even
	 * when the slot was already filled.
	 */
	sync(slot) {
		if (slot && slot.isConnected === false) {
			return;
		}
		if (slot) {
			this.slot = slot;
		}
		const filled = isSlotFilled(this.slot);
		const nextWords = filled ? this.readWords() : '';
		if (filled === this.filled && nextWords === this.lastWords) {
			return;
		}
		this.filled = filled;
		this.lastWords = nextWords;
		this.component.invalidateRender();
	}
	hasWords(text) {
		if (isString(text) && text.trim() !== '') {
			return true;
		}
		return this.filled === true;
	}
	face(text) {
		if (this.filled === true) {
			return '';
		}
		return text;
	}
}
