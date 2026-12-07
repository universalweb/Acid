/*
	SpliceOrder — the live splice a reorder host shares.
	DragReorder never writes the list. This class does: it snapshots `items`
	when a drag starts, splices that array in place, puts the snapshot back
	when the drag is cancelled, and plays the row FLIP.
	The host keeps the policy. Events, pins, and whether a move is allowed
	stay on the host. `host.drag` is the drag controller the FLIP re-measures.
	The second argument is the name of the host's rows method. The list key
	is `items`.
	Build it in onInit. A class field on the host initializes later and
	wipes the instance.
	Author: Universal Web
	Date: 2026-11-09
	── USAGE ────────────────────────────────────────────────────────────
	  this.order = new SpliceOrder(this, 'rowElements');
	  this.order.capture();
	  const moved = this.order.splice(fromIndex, toIndex);
	  this.order.settle(cancelled);
	─────────────────────────────────────────────────────────────────────
*/
import { isArray } from '../utilities.js';
import { restoreListOrder } from './dragReorder.js';
import { captureRects, playFlip } from './flip.js';
export class SpliceOrder {
	firstRects = null;
	dragOrder = null;
	/**
	 * Bind the host. `rowsMethod` is called as the host when a splice needs the painted rows.
	 * @param {object} host - The component. Reads `state.items`, `stateBus`, `drag`, and `isDisconnected`.
	 * @param {string} rowsMethod - Name of the host method that returns the rows to flip, in order.
	 */
	constructor(host, rowsMethod) {
		this.host = host;
		this.rowsMethod = rowsMethod;
		/*
		 * queueMicrotask has no thisArg. One forwarder, reused for every splice.
		 */
		this.flipTick = () => {
			this.applyRowFlip();
		};
	}
	/**
	 * The rows the host paints, in list order. The dragged row may be absent.
	 * @returns {Array<Element>} Rows for a FLIP.
	 */
	rows() {
		return this.host[this.rowsMethod]();
	}
	/**
	 * Snapshot `items` before the first splice of this drag.
	 * @returns {void}
	 */
	capture() {
		const items = this.host.state.items;
		this.dragOrder = isArray(items) ? items.slice() : null;
	}
	/**
	 * Move one item from `fromIndex` to `toIndex` inside the live `items` array.
	 * A refused index changes nothing.
	 * @param {number} fromIndex - Source index.
	 * @param {number} toIndex - Destination index.
	 * @returns {boolean} True when the array changed.
	 */
	splice(fromIndex, toIndex) {
		const items = this.host.state.items;
		if (!isArray(items)) {
			return false;
		}
		const count = items.length;
		if (fromIndex < 0 || toIndex < 0 || fromIndex >= count || toIndex >= count || fromIndex === toIndex) {
			return false;
		}
		if (!this.firstRects) {
			this.firstRects = captureRects(this.rows());
		}
		// @engram i0://engram/atom/6txujg6nggm3efslwiee5ueplg — splice the source array, never reassign it
		const [moved] = items.splice(fromIndex, 1);
		items.splice(toIndex, 0, moved);
		/*
		 * A splice mutates the source array in place. That never hits the
		 * state proxy's set trap, so the list binding would not see the new
		 * order. Notify the path. Do not reassign `state.items`: a same-members
		 * new ref is swallowed, and a child reassignment fights a parent carrier.
		 */
		// @engram i0://engram/atom/bmkqjlv4njzztvrcisgwrp6pwl — splice never traps; notify the list path
		this.host.stateBus?.notify('items');
		queueMicrotask(this.flipTick);
		return true;
	}
	/**
	 * End one drag. A cancel puts the snapshot back and flips. Anything else
	 * drops the snapshot and leaves the spliced order.
	 * @param {boolean} cancelled - True when the drag was cancelled.
	 * @returns {void}
	 */
	settle(cancelled) {
		if (cancelled === true) {
			this.restore();
			return;
		}
		this.dragOrder = null;
	}
	/**
	 * Write the drag-start order back into `items` and flip to it.
	 * @returns {void}
	 */
	restore() {
		const original = this.dragOrder;
		this.dragOrder = null;
		const items = this.host.state.items;
		if (!restoreListOrder(items, original)) {
			return;
		}
		if (!this.firstRects) {
			this.firstRects = captureRects(this.rows());
		}
		this.host.stateBus?.notify('items');
		queueMicrotask(this.flipTick);
	}
	/**
	 * Glide the rows from the boxes captured before the splice.
	 * A disconnected host drops the capture and plays nothing.
	 * @returns {void}
	 */
	applyRowFlip() {
		if (this.host.isDisconnected) {
			this.firstRects = null;
			return;
		}
		const first = this.firstRects;
		this.firstRects = null;
		this.host.drag?.relayoutFollow();
		if (first) {
			playFlip(this.rows(), first);
		}
	}
}
