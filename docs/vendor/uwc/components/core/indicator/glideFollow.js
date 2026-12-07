/*
	DESCRIPTION: Which item a glide pill marks while the pointer and the keys
	move over a set of items. The item under the pointer wins. When the pointer
	leaves, the item the keys placed focus on stays lit; with none, the pill
	goes. Focus lights an item only when it shows as keyboard focus, so a click
	that focuses an item does not leave a lit item behind. A pointer that has
	not moved never takes the pill from the keys: when the keys scroll the
	items under a resting pointer, the browser reports the pointer over the
	item that arrived under it, and the pill stays where the keys put it until
	the pointer moves. The owner hands the events of the box its items sit in,
	names the boxes that hold the items, and answers lightItem(item) and
	hidePill(). The owner keeps the policy: what lighting an item means and
	when the pill hides for other reasons. An owner that holds its pill while
	its items move calls relight() once they land. An owner whose items move
	under a resting pointer hands pointermove too, so the pointer takes the
	item under it as soon as it moves. The pointer lights an item only when it
	reaches a new one: crossing the parts of the item the follower last lit
	asks the owner for nothing, so nothing is measured again. An owner that
	hides its pill outside the follower calls reset().
	── USAGE ────────────────────────────────────────────────────────────
	  glideFollow = new GlideFollow(this);
	  handlePointerOver(domEvent) { this.glideFollow.pointerOver(domEvent, [this.refs.actions]); }
	  handlePointerMove(domEvent) { this.glideFollow.pointerMove(domEvent, [this.refs.actions]); }
	  handlePointerLeave() { this.glideFollow.pointerLeave(); }
	  handleFocusIn(domEvent) { this.glideFollow.focusIn(domEvent, [this.refs.actions]); }
	  handleFocusOut(domEvent) { this.glideFollow.focusOut(domEvent, this.refs.stage); }
	─────────────────────────────────────────────────────────────────────
	Author: Universal Web
	Date: 2026-11-02
*/
import { containsDeep } from '../dom/flatTree.js';
import { pointerHovers } from '../gestures/pointerHover.js';
import { isFunction } from '../utilities.js';
function isConnectedItem(item) {
	return item?.isConnected === true;
}
export class GlideFollow {
	owner = null;
	// The item the keys placed focus on, which stays lit when the pointer leaves.
	keyItem = null;
	// The item the pointer rests on, while it is over the box.
	pointerItem = null;
	// The item the items' own movement carried under a still pointer while the keys held the pill; the pointer takes it once it moves.
	restingItem = null;
	// Where the pointer last stood, and whether it has been seen at all: an event at the same point is the items moving, not the pointer.
	pointerX = 0;
	pointerY = 0;
	pointerSeen = false;
	// The item the follower last asked the owner to light, until it hides the pill or the pointer leaves.
	litItem = null;
	/**
	 * Follow the items of one owner.
	 * @param {object} owner - Answers lightItem(item) and hidePill().
	 */
	constructor(owner) {
		this.owner = owner;
	}
	/**
	 * The item an event came from: the node on its path whose parent is one of
	 * the holders. Items nested at any depth (a rail's links inside its groups)
	 * pass a test instead, and the first node on the path that passes it is
	 * the item.
	 * @param {Event} domEvent - A pointer, focus or key event.
	 * @param {Element[]|function(EventTarget): boolean} holders - The boxes whose children are the items, or the test an item passes.
	 * @returns {HTMLElement|null} The item, or null.
	 */
	itemFromEvent(domEvent, holders) {
		const path = domEvent.composedPath();
		const count = path.length;
		const isItem = isFunction(holders) ? holders : null;
		for (let index = 0; index < count; index++) {
			const node = path[index];
			if (isItem) {
				if (isItem(node)) {
					return node;
				}
				continue;
			}
			const holder = node?.parentNode;
			if (holder && holders.includes(holder)) {
				return node;
			}
		}
		return null;
	}
	/**
	 * The pointer came over an item, and it takes the pill. While the keys hold
	 * the pill, a pointer that stands where it stood takes nothing: the items
	 * moved under it, and it takes the item once it moves.
	 * @param {PointerEvent} domEvent - pointerover.
	 * @param {Element[]} holders - The boxes whose children are the items.
	 * @returns {HTMLElement|null} The item the pointer took, or null.
	 */
	pointerOver(domEvent, holders) {
		if (!pointerHovers(domEvent)) {
			return null;
		}
		const moved = this.notePointer(domEvent);
		const item = this.itemFromEvent(domEvent, holders);
		if (!item) {
			return null;
		}
		if (!moved && this.keyItem?.isConnected) {
			this.restingItem = item;
			return null;
		}
		return this.takePointer(item);
	}
	/**
	 * A pointer that moves again takes the item the items' movement carried
	 * under it. Any other move takes nothing, so a hand resting on the mouse
	 * never pulls the pill off the keys.
	 * @param {PointerEvent} domEvent - pointermove.
	 * @param {Element[]} holders - The boxes whose children are the items.
	 * @returns {HTMLElement|null} The item the pointer took, or null.
	 */
	pointerMove(domEvent, holders) {
		if (!this.notePointer(domEvent) || this.restingItem === null || !pointerHovers(domEvent)) {
			return null;
		}
		const item = this.itemFromEvent(domEvent, holders);
		this.restingItem = null;
		return item ? this.takePointer(item) : null;
	}
	// Whether the pointer stands somewhere it did not stand last time, and where it stands now. The first reading is no move.
	notePointer(domEvent) {
		const moved = this.pointerSeen && (domEvent.clientX !== this.pointerX || domEvent.clientY !== this.pointerY);
		this.pointerX = domEvent.clientX;
		this.pointerY = domEvent.clientY;
		this.pointerSeen = true;
		return moved;
	}
	// The pointer takes an item. One the follower already lit (the pointer crossed its parts) is not lit again.
	takePointer(item) {
		this.restingItem = null;
		this.pointerItem = item;
		if (item !== this.litItem) {
			this.lightItem(item);
		}
		return item;
	}
	lightItem(item) {
		this.litItem = item;
		this.owner.lightItem(item);
	}
	hidePill() {
		this.litItem = null;
		this.owner.hidePill();
	}
	// The next pointer entry lights its item, the one the keys hold included.
	pointerLeave() {
		this.pointerItem = null;
		this.restingItem = null;
		if (this.keyItem?.isConnected) {
			this.owner.lightItem(this.keyItem);
		} else {
			this.owner.hidePill();
		}
		this.litItem = null;
	}
	focusIn(domEvent, holders) {
		const item = this.itemFromEvent(domEvent, holders);
		if (!item || domEvent.composedPath()[0]?.matches?.(':focus-visible') !== true) {
			this.keyItem = null;
			return;
		}
		this.keyItem = item;
		this.lightItem(item);
	}
	/**
	 * Focus leaving the box drops the key item, and the pill goes unless the
	 * pointer still rests on an item.
	 * @param {FocusEvent} domEvent - focusout.
	 * @param {Element} box - The box the items sit in.
	 * @returns {void}
	 */
	focusOut(domEvent, box) {
		if (containsDeep(box, domEvent.relatedTarget)) {
			return;
		}
		this.keyItem = null;
		if (!this.pointerItem?.isConnected) {
			this.hidePill();
		}
	}
	/**
	 * Light the item the follower holds again: the one it last lit, else the
	 * one under the pointer, else the one the keys reached. An owner that held
	 * its pill while its items moved calls it once they have landed. The item
	 * it last lit comes first, so items that redraw under a resting pointer
	 * while the keys walk them (a tree's rows) leave the pill with the keys.
	 * @returns {boolean} Whether an item was lit.
	 */
	relight() {
		const item = [
			this.litItem,
			this.pointerItem,
			this.keyItem,
		].find(isConnectedItem);
		if (!item?.isConnected) {
			return false;
		}
		this.lightItem(item);
		return true;
	}
	reset() {
		this.keyItem = null;
		this.pointerItem = null;
		this.restingItem = null;
		this.litItem = null;
	}
}
