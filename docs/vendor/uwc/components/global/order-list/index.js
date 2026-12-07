/**
 * <i0-component name="order-list" tag="ui-order-list" version="1.1.8">
 *
 * NAME: order-list
 * TAG: ui-order-list
 * VERSION: 1.1.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * An ordered list of rows. The up and down buttons and a drag commit a
 * new order.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-order-list
 *   .state.heading=${'Stops'}
 *   .state.items=${this.state.rows}
 *   @order-list:change=${this.handleChange}></ui-order-list>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // order-list:change detail.data is items, from, to.
 * // The list splices the same array. Each row is an order item.
 * static state = {
 *   rows: [
 *     {
 *       id: 'north',
 *       label: 'North',
 *     },
 *     {
 *       id: 'south',
 *       label: 'South',
 *     },
 *   ],
 * };
 * handleChange(domEvent) {
 *   this.state.rows = domEvent.detail.data.items;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * order-list:input { items:array, from:number, to:number }
 * order-list:change { items:array, from:number, to:number }
 * order-list:drop { items:array, from:number, to:number, id:string, clientX:number, clientY:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import {
	DragReorder,
	isArray,
	restMidsFromSizes,
	scrollBox,
	slotPastNeighbours,
	toContent,
	WebComponent,
} from 'uwc';
import { SpliceOrder } from 'uwc/core/dom/spliceOrder.js';
function orderId(item) {
	if (!item) {
		return '';
	}
	if (item.id != null && item.id !== '') {
		return String(item.id);
	}
	return String(item.label || item.value || '');
}
export class UIOrderItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		orderList: './index.css',
	};
	static state = {
		id: '',
		label: '',
		value: '',
		disabled: false,
		selected: false,
	};
	/*
	 * Guarded like `handleDragStart` is. `.order-list-item[data-disabled]` sets
	 * `pointer-events: none`, but that is a PAINT-level guard: it stops the
	 * mouse and nothing else. Without this a frozen row could still be reordered
	 * by keyboard, and by any programmatic caller.
	 */
	handleUp(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled === true) {
			return;
		}
		this.emit('order-item:move', {
			id: orderId(this.state),
			delta: -1,
		});
	}
	handleDown(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled === true) {
			return;
		}
		this.emit('order-item:move', {
			id: orderId(this.state),
			delta: 1,
		});
	}
	handleDragStart(domEvent) {
		if (this.state.disabled === true) {
			return;
		}
		domEvent.preventDefault();
		const grip = domEvent.currentTarget;
		if (grip && domEvent.pointerId != null) {
			grip.setPointerCapture(domEvent.pointerId);
		}
		this.emit('order-item:drag', {
			id: orderId(this.state),
			clientX: domEvent.clientX,
			clientY: domEvent.clientY,
			pointerId: domEvent.pointerId,
		});
	}
	displayLabel() {
		return this.state.label || this.state.value || this.state.id;
	}
	handleSelect(domEvent) {
		if (this.state.disabled === true) {
			return;
		}
		this.emit('order-item:select', {
			id: orderId(this.state),
			additive: domEvent.metaKey === true || domEvent.ctrlKey === true,
			range: domEvent.shiftKey === true,
		});
	}
	render() {
		this.html`
			<div class="order-list-item" data-direction="row" data-align="center" data-gap="sm" ?data-disabled=${this.state.disabled}
				aria-selected=${this.state.selected === true ? 'true' : 'false'}>
				<button type="button" class="order-list-handle" data-direction="row" data-inline data-align="center" data-justify="center" aria-label="Drag to reorder"
					?disabled=${this.state.disabled}
					@pointerdown=${this.handleDragStart}>
					<ui-icon .state.name=${'grip-vertical'} .state.size=${'sm'}></ui-icon>
				</button>
				<span class="order-list-label truncate" data-interactive @click=${this.handleSelect}>${this.displayLabel}</span>
				<ui-icon-button class="order-list-button" .state.icon=${'chevron-up'} .state.size=${'xs'} .state.iconSize=${'sm'} .state.tone=${'muted'} .state.tooltip=${'Move up'} .state.disabled=${this.state.disabled} @click=${this.handleUp}></ui-icon-button>
				<ui-icon-button class="order-list-button" .state.icon=${'chevron-down'} .state.size=${'xs'} .state.iconSize=${'sm'} .state.tone=${'muted'} .state.tooltip=${'Move down'} .state.disabled=${this.state.disabled} @click=${this.handleDown}></ui-icon-button>
			</div>
		`;
	}
}
customElements.define('ui-order-item', UIOrderItem);
export class UIOrderList extends WebComponent {
	static url = import.meta.url;
	static styles = {
		orderList: './index.css',
	};
	static state = {
		items: [],
		heading: '',
	};
	onInit() {
		/**
		 * Do not declare `drag = null` as a class field — fields initialize
		 * AFTER super()/onInit and would wipe this controller.
		 * @engram i0://engram/atom/pblwmjrnijeh3j7f6lajomvd5g
		 */
		this.drag = new DragReorder({
			owner: this,
			host: this,
			resolveIndex: 'resolveDragIndex',
			onMove: 'moveItem',
			onCommit: 'commitDrag',
			onEnd: 'handleDragEnd',
			edgeScroll: true,
		});
		this.order = new SpliceOrder(this, 'rowElements');
	}
	onDisconnect() {
		this.drag?.end({
			cancelled: true,
		});
	}
	indexOfId(id) {
		const items = this.state.items;
		const count = items.length;
		const needle = String(id);
		for (let index = 0; index < count; index += 1) {
			if (orderId(items[index]) === needle) {
				return index;
			}
		}
		return -1;
	}
	/**
	 * Reorder items. Live drag emits order-list:input; button moves and drag
	 * drop emit order-list:change (one commit).
	 * @param {number} fromIndex - Source index.
	 * @param {number} toIndex - Destination index.
	 * @param {boolean} [live] - True during pointer drag.
	 * @returns {boolean} True when the list mutated.
	 */
	moveItem(fromIndex, toIndex, live) {
		if (this.order.splice(fromIndex, toIndex) !== true) {
			return false;
		}
		const payload = {
			items: this.state.items,
			from: fromIndex,
			to: toIndex,
		};
		if (live === true) {
			this.emit('order-list:input', payload);
		} else {
			this.emit('order-list:change', payload);
		}
		return true;
	}
	commitDrag(fromIndex, toIndex) {
		this.emit('order-list:change', {
			items: this.state.items,
			from: fromIndex,
			to: toIndex,
		});
	}
	handleDragEnd(info) {
		const cancelled = info?.cancelled === true;
		this.order.settle(cancelled);
		if (cancelled === true) {
			return;
		}
		this.emit('order-list:drop', {
			items: this.state.items,
			from: info.from,
			to: info.to,
			id: info.id,
			clientX: info.clientX,
			clientY: info.clientY,
		});
	}
	// Not `handleMove`: that is the framework's connectedMoveCallback entry.
	handleItemMove(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		const fromIndex = this.indexOfId(data.id);
		this.moveItem(fromIndex, fromIndex + Number(data.delta), false);
	}
	handleDragBegin(domEvent) {
		if (this.drag.active) {
			return;
		}
		const id = domEvent.detail?.data?.id;
		const fromIndex = this.indexOfId(id);
		if (fromIndex < 0) {
			return;
		}
		const row = this.rowById().get(String(id));
		if (!row) {
			return;
		}
		this.order.capture();
		this.drag.start(domEvent, fromIndex, row);
	}
	rowById() {
		/*
		 * liveChildren is connect-order. moveBefore does not re-register, so
		 * the array index is not visual/items order — look up by id.
		 */
		const map = new Map();
		const rows = this.getChildren('ui-order-item');
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			map.set(orderId(rows[index].state), rows[index]);
		}
		return map;
	}
	rowElements() {
		const items = this.state.items;
		const rows = this.rowById();
		const elements = [];
		if (!isArray(items)) {
			return elements;
		}
		const count = items.length;
		const dragRow = this.drag?.dragRow;
		for (let index = 0; index < count; index += 1) {
			const row = rows.get(orderId(items[index]));
			if (!row || row === dragRow) {
				continue;
			}
			elements.push(row);
		}
		return elements;
	}
	/**
	 * The index a dragged row moves to. The list holds the row in its slot, so
	 * the row passes a neighbour once its centre crosses that neighbour's
	 * (slotPastNeighbours): a pixel off a centred grab keeps the order.
	 * @param {{clientX: number, clientY: number}} pointerEvent - Pointer position.
	 * @returns {number} Target index.
	 */
	resolveDragIndex(pointerEvent) {
		const drag = this.drag;
		const space = scrollBox(drag.scroller);
		const point = toContent(pointerEvent.clientX, pointerEvent.clientY, space);
		return slotPastNeighbours(this.restSlotMids(space), point.y - drag.grabOffsetY + (drag.grabHeight / 2), drag.dragIndex);
	}
	/**
	 * Where each slot's centre rests, laid out from the rows' sizes in the
	 * current order. A row still gliding to its slot (FLIP) is painted off it,
	 * so no row's painted place is read.
	 * @param {object} space - scrollBox of the drag's scroller.
	 * @returns {Array<number>} One rest centre per item.
	 */
	restSlotMids(space) {
		const host = this.refs.rows;
		const items = this.state.items;
		if (!host || !isArray(items)) {
			return [];
		}
		const byId = this.rowById();
		const rows = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			rows.push(byId.get(orderId(items[index])));
		}
		return restMidsFromSizes(host, rows, space);
	}
	headingHidden() {
		return !this.state.heading;
	}
	itemKey(item, index) {
		return orderId(item) || index;
	}
	// The title is in the DOM only while there is one.
	headingPart() {
		if (this.headingHidden()) {
			return '';
		}
		return this.htmlElement`<header class="order-list-head">${this.state.heading}</header>`;
	}
	render() {
		this.html`
			<div class="order-list" data-direction="column">
				${this.headingPart}
				<div class="order-list-list" #rows data-direction="column" @order-item:move=${this.handleItemMove} @order-item:drag=${this.handleDragBegin}>
					${this.list('items', UIOrderItem, this.itemKey)}
				</div>
			</div>
		`;
	}
}
customElements.define('ui-order-list', UIOrderList);
