/*
	DESCRIPTION: One glide pill that marks the item under the pointer, else the
	item the keys reached. It pairs a GlidePill with a GlideFollow and answers
	the follower itself, so an owner names three things: its pill (a refs
	key), how its items are found (the name of a method that returns the
	boxes holding them, or a test a node passes) and, when not every item may
	be lit, the name of a method that says which. An item it may not light
	hides the pill. The owner renders the pill (a `.glide-pill` with
	data-pace="fast") in the positioned box its items sit in, and hands its
	events on. While the pill sits on the item the keys reached, it carries
	data-keyed, which a sheet may draw as a focus mark (core/table/row-pill.css).
	── USAGE ────────────────────────────────────────────────────────────
	  rowPill = new HoverPill(this, { pill: 'row_pill', items: 'rowHolders', fit: 'box' });
	  linkPill = new HoverPill(this, { pill: 'hover_pill', items: isRailLink });
	  handleRowOver(domEvent) { this.rowPill.pointerOver(domEvent); }
	  handleRowLeave() { this.rowPill.pointerLeave(); }
	  handleRowFocusIn(domEvent) { this.rowPill.focusIn(domEvent); }
	  handleRowFocusOut(domEvent) { this.rowPill.focusOut(domEvent, this.refs.body); }
	  this.rowPill.relight();  // the items moved: a sort, a branch opening
	  this.rowPill.hide();     // at the owner's teardown
	─────────────────────────────────────────────────────────────────────
	Author: Thomas Marchi
	Date: 2026-11-20
*/
import { isArray, isFunction } from '../utilities.js';
import { GlideFollow } from './glideFollow.js';
import { GlidePill } from './glidePill.js';
export class HoverPill {
	owner = null;
	glide = null;
	follow = null;
	// The refs key of the pill element.
	pillKey = 'pill';
	// The owner method that returns the boxes holding the items, or the test an item passes.
	items = null;
	// The owner method that says whether an item may be lit; '' lights every item.
	lightsKey = '';
	/**
	 * A hover pill for one owner's items.
	 * @param {object} owner - The component that renders the pill.
	 * @param {{pill?:string, items:string|function(EventTarget): boolean, lights?:string, fit?:string}} options - The pill's refs key, how the items are found, which ones light, and the GlidePill fit.
	 */
	constructor(owner, options = {}) {
		this.owner = owner;
		this.pillKey = options.pill || 'pill';
		this.items = options.items ?? null;
		this.lightsKey = options.lights || '';
		this.glide = new GlidePill({
			fit: options.fit,
		});
		this.follow = new GlideFollow(this);
	}
	pillElement() {
		return this.owner.refs?.[this.pillKey] ?? null;
	}
	// The boxes that hold the items, or the test a node passes to be one.
	itemSource() {
		if (isFunction(this.items)) {
			return this.items;
		}
		return this.owner[this.items]?.() ?? [];
	}
	// A resize of these lands the pill on its item again: the holders, or the box the pill sits in.
	watchedBoxes() {
		const source = this.itemSource();
		if (isArray(source)) {
			return source;
		}
		const frame = this.pillElement()?.parentElement;
		return frame ? [frame] : [];
	}
	/**
	 * Glide onto an item, the follower's call. An item the owner may not light
	 * hides the pill, and the follower keeps what it holds.
	 * @param {HTMLElement} item - The item.
	 * @returns {void}
	 */
	lightItem(item) {
		const pill = this.pillElement();
		if (this.lightsKey && this.owner[this.lightsKey](item) !== true) {
			this.glide.hide();
			pill?.toggleAttribute('data-keyed', false);
			return;
		}
		this.glide.light(pill, item, this.watchedBoxes());
		pill?.toggleAttribute('data-keyed', this.glide.shown === true && item === this.follow.keyItem);
	}
	// Nothing is marked, the follower's call: the pill goes and the follower forgets its items.
	hidePill() {
		this.glide.hide();
		this.follow.reset();
		this.pillElement()?.toggleAttribute('data-keyed', false);
	}
	pointerOver(domEvent) {
		return this.follow.pointerOver(domEvent, this.itemSource());
	}
	pointerLeave() {
		this.follow.pointerLeave();
	}
	focusIn(domEvent) {
		this.follow.focusIn(domEvent, this.itemSource());
	}
	/**
	 * Focus left an item. Focus still inside the box keeps the pill.
	 * @param {FocusEvent} domEvent - focusout.
	 * @param {Element} box - The box the items sit in.
	 * @returns {void}
	 */
	focusOut(domEvent, box) {
		this.follow.focusOut(domEvent, box);
	}
	/**
	 * The items moved (a sort, a branch opening or closing): once they have
	 * drawn, the pill glides to where its item went, or goes with it.
	 * @returns {Promise<void>} Settles after the frame.
	 */
	async relight() {
		if (this.glide.shown !== true) {
			return;
		}
		await this.owner.nextFrame();
		if (this.follow.relight() !== true) {
			this.hidePill();
		}
	}
	hide() {
		this.hidePill();
	}
}
