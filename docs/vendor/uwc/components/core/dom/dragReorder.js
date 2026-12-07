/*
	DESCRIPTION: Pointer-capture list-reorder controller. Owns the drag state
	machine (dragIndex/dragFrom/dragDirty/dragLocked/dragRow/dragId), pointer
	capture, move/up/cancel wiring, and the dragged-row follow transform.
	It NEVER touches the data — resolveIndex / onMove / onCommit / onFrame /
	locked are caller policy. That is what lets one mechanism serve an ordinal
	list, a lane board, and a time-positioned board (resolveIndex becomes a snap).
	pointercancel and Escape end with cancelled:true and skip onCommit.
	Escape is the layer stack: the drag is a layer only while it is active.
	onFrame runs after applyFollow even when onMove is skipped.
	riders move with the row: is-dragging, the same translate, one FLIP.
	land: false leaves that FLIP to the owner. An owner that writes the
	order and re-renders it lays out slots end() never sees, so the FLIP
	here would start from the old ones; and a render that moves a focused
	row while that FLIP holds it off its slot can have the browser scroll
	the row into view from the box it shows. Such an owner lands the drop
	itself: holdLanding in onEnd, playLanding in the next frame (flip.js).
	refitGrab rescales the grab offset when the row's rest size changes.
	slotPastNeighbours is the slot rule for a list that holds the dragged row (a
	live splice): the row passes a neighbour by its centre, over the rest centres
	restMidsFromSizes lays out from the rows' sizes. indexFromSlotMids is the
	insertion rule for a list that does not hold it.
	── USAGE ────────────────────────────────────────────────────────────
	  const ctl = new DragReorder({
	    owner: this,
	    host: this,
	    resolveIndex: 'resolveDragIndex',  // → source index, or snapped start minutes
	    onMove: 'moveItem',                // (from, to, live) → boolean; called even when from === to
	    onCommit: 'commitDrag',            // (from, to)
	    locked: 'dragIsLocked',            // optional → boolean
	    edgeScroll: true,                  // false | true | 'nearest' | Element; default off
	    land: false,                       // the owner glides the drop itself; default true
	  });
	  ctl.start(pointerEvent, fromIndex, rowElement, riders);
	  ctl.refitGrab();
	─────────────────────────────────────────────────────────────────────
*/
import { prefersReducedMotion } from '../environment/mediaQueries.js';
import { lockSelection, unlockSelection } from '../gestures/selectionLock.js';
import { closeLayer, openLayer } from '../layers/layerStack.js';
import { isArray, isElement } from '../utilities.js';
import { EdgeScroll } from './edgeScroll.js';
import { playFlip } from './flip.js';
import { rafCoalesce, rafCoalesceCancel } from './rafCoalesce.js';
import {
	scrollBox,
	scrollRootOf,
	toContent,
	VIEWPORT_SCROLLER,
} from './scrollRoot.js';
/**
 * Resolve the EdgeScroll root for this drag. `true` and `'nearest'` reuse
 * the content-space scroller already captured for follow geometry.
 * @param {boolean|string|Element|null|undefined} policy - Constructor option.
 * @param {Element|string} hostScroller - From scrollRootOf.
 * @returns {Element|string|null} EdgeScroll scroller, or null when off.
 */
function resolveEdgeScroller(policy, hostScroller) {
	if (policy === true || policy === 'nearest') {
		return hostScroller;
	}
	if (isElement(policy)) {
		return policy;
	}
	return null;
}
/**
 * Put `items` back into `original` order in place. Live-splice callers capture
 * a slice at drag start and restore it when the drag is cancelled.
 * @param {Array} items - Live list (mutated).
 * @param {Array} original - Order to restore.
 * @returns {boolean} Whether the write ran.
 */
export function restoreListOrder(items, original) {
	if (!items || !original) {
		return false;
	}
	items.length = 0;
	const count = original.length;
	for (let index = 0; index < count; index += 1) {
		items.push(original[index]);
	}
	return true;
}
/**
 * Slot index whose midpoint the pointer is in (or the last slot).
 * `slotMids[i]` is the rest coordinate of positional slot i — not item
 * identity. After a splice, slot geometry stays put; only occupancy changes.
 * Mids that descend with index (RTL inline) use the mirrored compare so
 * LTR ascending lists keep the original branch.
 * @param {Array<number>} slotMids - Mid of each positional slot.
 * @param {number} pointY - Pointer coordinate on that axis.
 * @param {number} fallbackIndex - Used when the list is empty.
 * @returns {number} Slot index under the pointer.
 */
export function indexFromSlotMids(slotMids, pointY, fallbackIndex) {
	if (!slotMids) {
		return fallbackIndex;
	}
	const count = slotMids.length;
	if (count === 0) {
		return fallbackIndex;
	}
	const step = count > 1 && slotMids[0] > slotMids[count - 1] ? -1 : 1;
	let overIndex = fallbackIndex;
	for (let index = 0; index < count; index += 1) {
		if (step * (pointY - slotMids[index]) < 0) {
			overIndex = index;
			break;
		}
		overIndex = index;
	}
	return overIndex;
}
/**
 * The slot a reorder row moves to while it is dragged. The list keeps the row
 * in its slot, and `restMids` are where the slots' centres rest in the current
 * order. The row passes a neighbour once its centre crosses that neighbour's
 * centre. The passed neighbour then rests the dragged row's height nearer, so
 * the way back is that far: a pointer held at a crossing keeps one order
 * instead of swapping the rows every frame. A flick past several rows in one
 * frame passes them all.
 * @param {Array<number>} restMids - Rest centre of each slot, in order.
 * @param {number} centre - The dragged row's centre on the same axis.
 * @param {number} slot - The dragged row's slot in `restMids`.
 * @returns {number} The slot the row moves to.
 */
export function slotPastNeighbours(restMids, centre, slot) {
	const slotCount = restMids.length;
	if (!Number.isFinite(centre) || !(slot >= 0) || slot >= slotCount) {
		return slot;
	}
	let target = slot;
	for (let index = slot + 1; index < slotCount; index += 1) {
		if (centre <= restMids[index]) {
			break;
		}
		target = index;
	}
	for (let index = slot - 1; index >= 0; index -= 1) {
		if (centre >= restMids[index]) {
			break;
		}
		target = index;
	}
	return target;
}
/**
 * Where each slot's centre rests, in content space and the current order:
 * from the row host's content edge, past its block-start padding (a virtual
 * list's top pad), by each row's size and the row gap. A row still gliding to
 * its slot (FLIP) is painted off it, so a row's box gives its size only, never
 * its place. A missing row takes no room.
 * @param {Element} host - The element the rows are laid out in.
 * @param {Array<Element|null|undefined>} rows - The rows, in the current order.
 * @param {object} space - scrollBox of the drag's scroller.
 * @returns {Array<number>} One rest centre per row.
 */
export function restMidsFromSizes(host, rows, space) {
	const restMids = [];
	const style = globalThis.getComputedStyle(host);
	const gap = Number.parseFloat(style.rowGap) || 0;
	const box = host.getBoundingClientRect();
	let edge = toContent(box.left, box.top + host.clientTop + (Number.parseFloat(style.paddingBlockStart) || 0), space).y;
	const rowCount = rows.length;
	for (let index = 0; index < rowCount; index += 1) {
		const size = rows[index]?.getBoundingClientRect().height ?? 0;
		restMids.push(edge + (size / 2));
		edge += size + gap;
	}
	return restMids;
}
/**
 * True when the pointer is inside `box`. A zero-size box is a miss.
 * The right and bottom edges are open so two boxes that share an edge
 * do not both claim the point.
 * @param {number} clientX - Pointer X.
 * @param {number} clientY - Pointer Y.
 * @param {DOMRect|null|undefined} box - Layout box.
 * @returns {boolean} Whether the point is inside.
 */
export function pointInBox(clientX, clientY, box) {
	if (!box || !(box.width > 0) || !(box.height > 0)) {
		return false;
	}
	return clientX >= box.left && clientX < box.right && clientY >= box.top && clientY < box.bottom;
}
/**
 * The grab point after the row's rest size changes. A zero old size has no
 * scale, so the point is clamped into the new box.
 * @param {number} offset - Grab offset on one axis.
 * @param {number} oldSize - Size recorded at the last measure.
 * @param {number} newSize - Rest size now.
 * @returns {number} The offset in the new box.
 */
function scaledGrabOffset(offset, oldSize, newSize) {
	if (oldSize > 0) {
		return offset * (newSize / oldSize);
	}
	if (offset < 0) {
		return 0;
	}
	if (offset > newSize) {
		return newSize;
	}
	return offset;
}
/**
 * A copy of the elements that move with the row. Anything else is none.
 * @param {Array<Element>|undefined} riders - Caller list.
 * @returns {Array<Element>} The copy, or an empty list.
 */
function copyRiders(riders) {
	if (!isArray(riders)) {
		return [];
	}
	return riders.slice();
}
export class DragReorder {
	/**
	 * Pointer-drag controller. Policy callbacks may be functions or method names on `owner`.
	 * @param {object} options - resolveIndex, onMove, onCommit, onFrame, locked, owner, host, edgeScroll, land.
	 */
	constructor(options) {
		this.owner = options.owner ?? null;
		this.host = options.host ?? null;
		this.resolveIndex = options.resolveIndex;
		this.onMove = options.onMove;
		this.onCommit = options.onCommit;
		this.onEnd = options.onEnd;
		this.onFrame = options.onFrame;
		this.locked = options.locked;
		this.dragIndex = -1;
		this.dragFrom = -1;
		this.dragDirty = false;
		this.dragLocked = false;
		this.dragRow = null;
		this.dragRiders = [];
		this.dragId = '';
		this.grabOffsetX = 0;
		this.grabOffsetY = 0;
		this.grabWidth = 0;
		this.grabHeight = 0;
		this.layoutLeft = 0;
		this.layoutTop = 0;
		this.pendingX = 0;
		this.pendingY = 0;
		this.dropFollowX = 0;
		this.dropFollowY = 0;
		this.scroller = VIEWPORT_SCROLLER;
		this.edgeScroll = options.edgeScroll ?? false;
		this.translate = options.translate !== false;
		// False when the owner glides the drop: end() releases the row and riders with no FLIP.
		this.land = options.land !== false;
		this.edgeScrollOptions = options.edgeScrollOptions ?? null;
		this.edgeScrollSession = null;
		/*
		 * queueMicrotask has no thisArg channel — one cached forwarder to the
		 * method (js-style tier-3). Logic stays on relayoutFollow.
		 */
		this.afterMoveTick = () => {
			this.relayoutFollow();
		};
		this.onEdgeScrollTick = () => {
			this.onEdgeScroll();
		};
	}
	static is(value) {
		return value instanceof DragReorder;
	}
	get active() {
		return this.dragIndex >= 0;
	}
	/*
	 * The layer stack walks isConnected and parentNode/host. Registering the
	 * controller (not the host) keeps a host already on the stack — an open
	 * editor — from being released when the drag ends.
	 */
	get isConnected() {
		return this.host?.isConnected !== false;
	}
	get parentNode() {
		return this.host ?? null;
	}
	/**
	 * Whether this drag is the open layer. False the moment it ends, so a
	 * stale entry cannot spend the next Escape.
	 * @returns {boolean} Whether a drag is in progress.
	 */
	dragOpen() {
		return this.dragIndex >= 0;
	}
	/**
	 * Invoke a policy callback. String names resolve on `owner`.
	 * @param {Function|string|null|undefined} policy - Callback or method name.
	 * @param {...*} args - Arguments.
	 * @returns {*} Policy return value.
	 */
	callPolicy(policy, ...args) {
		if (typeof policy === 'string') {
			const method = this.owner?.[policy];
			if (typeof method !== 'function') {
				return undefined;
			}
			return method.apply(this.owner, args);
		}
		if (typeof policy !== 'function') {
			return undefined;
		}
		return policy.apply(this.owner, args);
	}
	/**
	 * Begin a pointer drag. `pointerEvent` may be a PointerEvent or a UWC
	 * custom event whose `detail.data` carries clientX/Y/pointerId/id.
	 * @param {Event} pointerEvent - Pointer or intent event.
	 * @param {number} fromIndex - Absolute source index.
	 * @param {Element} rowElement - Row that follows the pointer.
	 * @param {Array<Element>} [riders] - Elements that move with the row as one block.
	 */
	start(pointerEvent, fromIndex, rowElement, riders) {
		if (this.dragIndex >= 0 || fromIndex < 0 || !rowElement) {
			return;
		}
		if (this.locked && this.callPolicy(this.locked) === true) {
			return;
		}
		const data = pointerEvent?.detail?.data;
		const clientX = Number(data?.clientX ?? pointerEvent.clientX);
		const clientY = Number(data?.clientY ?? pointerEvent.clientY);
		const pointerId = data?.pointerId ?? pointerEvent.pointerId;
		this.dragIndex = fromIndex;
		this.dragFrom = fromIndex;
		this.dragDirty = false;
		this.dragRow = rowElement;
		this.dragId = data?.id != null && data.id !== '' ? String(data.id) : '';
		this.pendingX = Number.isFinite(clientX) ? clientX : 0;
		this.pendingY = Number.isFinite(clientY) ? clientY : 0;
		const box = rowElement.getBoundingClientRect();
		this.scroller = scrollRootOf(this.host || rowElement);
		this.grabOffsetX = this.pendingX - box.left;
		this.grabOffsetY = this.pendingY - box.top;
		this.grabWidth = box.width;
		this.grabHeight = box.height;
		const layoutOrigin = toContent(box.left, box.top, scrollBox(this.scroller));
		this.layoutLeft = layoutOrigin.x;
		this.layoutTop = layoutOrigin.y;
		this.dragRiders = copyRiders(riders);
		rowElement.classList.add('is-dragging');
		this.markRiders();
		this.host?.classList.add('is-reordering');
		lockSelection(pointerEvent);
		this.dragLocked = true;
		const captureTarget = pointerEvent?.detail?.source ??
			pointerEvent?.currentTarget ??
			rowElement;
		if (captureTarget && pointerId != null) {
			captureTarget.setPointerCapture(pointerId);
		}
		globalThis.document.addEventListener('pointermove', this, true);
		globalThis.document.addEventListener('pointerup', this, true);
		globalThis.document.addEventListener('pointercancel', this, true);
		openLayer(this, {
			close: 'cancel',
			isOpen: 'dragOpen',
		});
		this.startEdgeScroll();
	}
	/**
	 * Open an EdgeScroll session for this drag when `edgeScroll` is on.
	 * Fed from pointermove; a held pointer has no move events, so each
	 * onScroll tick re-resolves with the same pendingX/Y.
	 * @returns {void}
	 */
	startEdgeScroll() {
		this.stopEdgeScroll();
		const scroller = resolveEdgeScroller(this.edgeScroll, this.scroller);
		if (!scroller) {
			return;
		}
		this.edgeScrollSession = EdgeScroll.create(this.host || this.dragRow, {
			...(this.edgeScrollOptions ?? {}),
			scroller,
			onScroll: this.onEdgeScrollTick,
		});
		this.edgeScrollSession.update(this.pendingX, this.pendingY);
	}
	/**
	 * Stop the EdgeScroll rAF. Must run before teardown so a tick cannot
	 * land after dragIndex is cleared.
	 * @returns {void}
	 */
	stopEdgeScroll() {
		const session = this.edgeScrollSession;
		if (!session) {
			return;
		}
		session.stop();
		this.edgeScrollSession = null;
	}
	/**
	 * Auto-scroll moved the content under a still pointer. Re-measure the
	 * dragged row (transition:none — the one legal rest-measure) and
	 * re-run resolve/onFrame with the same pending coordinates.
	 * @returns {void}
	 */
	onEdgeScroll() {
		if (this.dragIndex < 0) {
			return;
		}
		this.relayoutFollow();
		this.maybeReorder();
		this.notifyFrame();
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'pointermove': {
				this.handleMove(domEvent);
				break;
			}
			case 'pointerup': {
				this.end();
				break;
			}
			case 'pointercancel': {
				this.end({
					cancelled: true,
				});
				break;
			}
			default: {
				break;
			}
		}
	}
	handleMove(domEvent) {
		if (this.dragIndex < 0) {
			return;
		}
		this.pendingY = domEvent.clientY;
		this.pendingX = domEvent.clientX;
		this.edgeScrollSession?.update(this.pendingX, this.pendingY);
		rafCoalesce(this, this.onDragFrame);
	}
	onDragFrame() {
		if (this.dragIndex < 0) {
			return;
		}
		this.applyFollow();
		this.maybeReorder();
		this.notifyFrame();
	}
	notifyFrame() {
		this.callPolicy(this.onFrame, {
			clientX: this.pendingX,
			clientY: this.pendingY,
			from: this.dragFrom,
			index: this.dragIndex,
			id: this.dragId,
			row: this.dragRow,
		});
	}
	followDelta() {
		const pointer = toContent(this.pendingX, this.pendingY, scrollBox(this.scroller));
		return {
			x: pointer.x - this.grabOffsetX - this.layoutLeft,
			y: pointer.y - this.grabOffsetY - this.layoutTop,
		};
	}
	applyFollow() {
		if (this.translate === false) {
			return;
		}
		if (this.dragIndex < 0 || !this.dragRow) {
			return;
		}
		const follow = this.followDelta();
		const transform = `translate(${follow.x}px, ${follow.y}px)`;
		this.dragRow.style.transform = transform;
		this.writeRiderFollow(transform);
	}
	/**
	 * The row changed size under the held pointer. Scale the grab point by
	 * the new rest size, then follow from that box.
	 * @returns {void}
	 */
	refitGrab() {
		const row = this.dragRow;
		if (this.dragIndex < 0 || !row) {
			return;
		}
		row.style.transform = '';
		const box = row.getBoundingClientRect();
		this.grabOffsetX = scaledGrabOffset(this.grabOffsetX, this.grabWidth, box.width);
		this.grabOffsetY = scaledGrabOffset(this.grabOffsetY, this.grabHeight, box.height);
		this.grabWidth = box.width;
		this.grabHeight = box.height;
		const layoutOrigin = toContent(box.left, box.top, scrollBox(this.scroller));
		this.layoutLeft = layoutOrigin.x;
		this.layoutTop = layoutOrigin.y;
		this.applyFollow();
	}
	markRiders() {
		const riders = this.dragRiders;
		const count = riders.length;
		for (let index = 0; index < count; index += 1) {
			riders[index].classList.add('is-dragging');
		}
	}
	writeRiderFollow(transform) {
		const riders = this.dragRiders;
		const count = riders.length;
		for (let index = 0; index < count; index += 1) {
			riders[index].style.transform = transform;
		}
	}
	/**
	 * Drop is-dragging and the follow transform. The caller FLIPs afterwards.
	 * @param {Array<Element>} riders - The riders captured before the reset.
	 * @returns {void}
	 */
	releaseRiders(riders) {
		const count = riders.length;
		for (let index = 0; index < count; index += 1) {
			const rider = riders[index];
			if (!rider) {
				continue;
			}
			rider.classList.remove('is-dragging');
			rider.style.transform = '';
		}
	}
	/**
	 * After the row moves to a new slot, reset the follow origin to the new
	 * rest box so the pointer offset stays correct.
	 */
	relayoutFollow() {
		const row = this.dragRow;
		if (this.dragIndex < 0 || !row) {
			return;
		}
		row.style.transform = '';
		const box = row.getBoundingClientRect();
		const layoutOrigin = toContent(box.left, box.top, scrollBox(this.scroller));
		this.layoutLeft = layoutOrigin.x;
		this.layoutTop = layoutOrigin.y;
		this.applyFollow();
	}
	maybeReorder() {
		if (this.locked && this.callPolicy(this.locked) === true) {
			return;
		}
		const toIndex = this.callPolicy(this.resolveIndex, {
			clientX: this.pendingX,
			clientY: this.pendingY,
		});
		if (!Number.isFinite(toIndex) || toIndex < 0) {
			return;
		}
		const fromIndex = this.dragIndex;
		const moved = this.callPolicy(this.onMove, fromIndex, toIndex, true);
		if (moved === false) {
			return;
		}
		this.dragIndex = toIndex;
		this.dragDirty = true;
		queueMicrotask(this.afterMoveTick);
	}
	/**
	 * Cancel the drag. Skips onCommit and reports cancelled:true to onEnd.
	 */
	cancel() {
		this.end({
			cancelled: true,
		});
	}
	/**
	 * End the drag. Commits when the source order changed unless cancelled.
	 * Safe to call when idle (no-op). Disconnect paths must call this so
	 * capture/lock/Escape registration release.
	 * @param {{ cancelled?: boolean }} [options] - cancelled skips onCommit.
	 */
	end(options) {
		if (this.dragIndex < 0) {
			return;
		}
		this.stopEdgeScroll();
		const cancelled = options?.cancelled === true;
		rafCoalesceCancel(this);
		const fromIndex = this.dragFrom;
		const toIndex = this.dragIndex;
		const dirty = this.dragDirty;
		const dropId = this.dragId;
		const dropX = this.pendingX;
		const dropY = this.pendingY;
		const row = this.dragRow;
		const riders = this.dragRiders;
		const follow = row && this.translate !== false ? this.followDelta() : {
			x: 0,
			y: 0,
		};
		const followX = follow.x;
		const followY = follow.y;
		this.dropFollowX = followX;
		this.dropFollowY = followY;
		this.dragIndex = -1;
		this.dragFrom = -1;
		this.dragDirty = false;
		this.dragRow = null;
		this.dragRiders = [];
		this.dragId = '';
		if (this.dragLocked === true) {
			unlockSelection();
			this.dragLocked = false;
		}
		globalThis.document.removeEventListener('pointermove', this, true);
		globalThis.document.removeEventListener('pointerup', this, true);
		globalThis.document.removeEventListener('pointercancel', this, true);
		closeLayer(this);
		this.callPolicy(this.onEnd, {
			from: fromIndex,
			to: toIndex,
			id: dropId,
			clientX: dropX,
			clientY: dropY,
			dirty,
			cancelled,
			row,
			followX,
			followY,
		});
		if (dirty === true && cancelled !== true) {
			this.callPolicy(this.onCommit, fromIndex, toIndex);
		}
		this.releaseRiders(riders);
		if (row) {
			row.classList.remove('is-dragging');
			row.style.transform = '';
			if (row.isConnected && this.land === true && prefersReducedMotion() !== true) {
				const last = row.getBoundingClientRect();
				const first = new Map();
				const flipping = [row];
				first.set(row, {
					left: last.left + followX,
					top: last.top + followY,
				});
				const riderCount = riders.length;
				for (let index = 0; index < riderCount; index += 1) {
					const rider = riders[index];
					if (!rider || rider === row) {
						continue;
					}
					const box = rider.getBoundingClientRect();
					first.set(rider, {
						left: box.left + followX,
						top: box.top + followY,
					});
					flipping.push(rider);
				}
				playFlip(flipping, first);
			}
		}
		this.host?.classList.remove('is-reordering');
	}
}
