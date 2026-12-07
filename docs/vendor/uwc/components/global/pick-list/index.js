/**
 * <i0-component name="pick-list" tag="ui-pick-list" version="1.2.3">
 *
 * NAME: pick-list
 * TAG: ui-pick-list
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Two lists. Move rows from Available to Selected with the transfer
 * buttons, a per-row arrow, or a drag. Dropping on the other pane
 * inserts at the mark; dragging within a pane reorders it. A pane with
 * a sort comparator stays sorted: a drop anywhere lights the whole pane
 * and sorts the row in. Escape or a cancelled pointer puts the row
 * back.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-pick-list
 *   .state.items=${this.state.available}
 *   .state.target=${this.state.chosen}
 *   .state.moveButtons=${true}
 *   .state.reorderTarget=${true}
 *   @pick-list:change=${this.handleChange}></ui-pick-list>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // pick-list:change detail.data is items, target.
 * // pick-list:add and pick-list:remove detail.data is items, item.
 * // pick-list:reorder detail.data is pane, items, target, from, to, count.
 * static state = {
 *   available: [
 *     {
 *       id: 'eth',
 *       label: 'Ethereum',
 *     },
 *   ],
 *   chosen: [
 *     {
 *       id: 'viat',
 *       label: 'Viat',
 *     },
 *   ],
 * };
 * handleChange(domEvent) {
 *   this.state.available = domEvent.detail.data.items;
 *   this.state.chosen = domEvent.detail.data.target;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * pick-list:add { items:array, item:object }
 * pick-list:remove { items:array, item:object }
 * pick-list:reorder { pane:string, items:array, target:array, from:number, to:number, count:number }
 * pick-list:change { items:array, target:array }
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
	FormControl,
	holdLanding,
	indexFromSlotMids,
	InsertMark,
	isArray,
	isNumber,
	playLanding,
	pointInBox,
	scrollBox,
	scrollRootOf,
	toContent,
	WebComponent,
} from 'uwc';
import { unwrapBoardItem } from 'uwc/core/board/items.js';
import {
	isFunction,
	isNull,
	isPlainObject,
	isString,
	isTrue,
} from 'uwc/core/utilities.js';
const PANE_ITEMS = 'items';
const PANE_TARGET = 'target';
const LABEL_COLLATOR = new Intl.Collator(undefined, {
	numeric: true,
	sensitivity: 'base',
});
function pickLabel(item) {
	return String(item?.label || item?.value || item?.id || '');
}
/**
 * Comparator for a sorted pane: by label, natural number order, case-insensitive.
 * Pass it as `sourceSort` or `targetSort`.
 * @param {object} left - A row.
 * @param {object} right - A row.
 * @returns {number} Negative, zero, or positive.
 */
export function compareByLabel(left, right) {
	return LABEL_COLLATOR.compare(pickLabel(left), pickLabel(right));
}
/*
 * Comparators a template can name. A template cannot hand over a bare
 * function: `.state.sourceSort=${fn}` is a computed spot, so the engine calls
 * fn and stores its return value.
 */
const NAMED_SORTS = new Map([
	[
		'label',
		compareByLabel,
	],
]);
// The item a landing row shows: a row that crosses panes is painted anew, and lands from the box of the row it replaced.
function landingRowKey(row) {
	return pickId(row.state);
}
function pickId(item) {
	if (!item) {
		return '';
	}
	if (item.id != null && item.id !== '') {
		return String(item.id);
	}
	if (item.value != null && item.value !== '') {
		return String(item.value);
	}
	return String(item.label || '');
}
function otherPane(key) {
	if (key === PANE_TARGET) {
		return PANE_ITEMS;
	}
	return PANE_TARGET;
}
/**
 * Index in `slotCount` after the moved rows have already been removed.
 * A non-finite index appends.
 * @param {number} atIndex - Requested slot.
 * @param {number} slotCount - Destination length.
 * @returns {number} Clamped index.
 */
function clampIndex(atIndex, slotCount) {
	if (!isNumber(atIndex) || !Number.isFinite(atIndex)) {
		return slotCount;
	}
	const slot = Math.trunc(atIndex);
	if (slot < 0) {
		return 0;
	}
	if (slot > slotCount) {
		return slotCount;
	}
	return slot;
}
function sameOrder(left, right) {
	if (!isArray(left) || !isArray(right) || left.length !== right.length) {
		return false;
	}
	const count = left.length;
	for (let index = 0; index < count; index += 1) {
		if (left[index] !== right[index]) {
			return false;
		}
	}
	return true;
}
/**
 * Replace `list` contents with `next` without changing the array identity.
 * @param {object[]} list - Bound array.
 * @param {object[]} next - Next occupants, same item objects.
 * @returns {void}
 */
function writeList(list, next) {
	list.splice(0, list.length);
	const count = next.length;
	for (let index = 0; index < count; index += 1) {
		list.push(next[index]);
	}
}
/**
 * Splice and property writes have to hit the raw array. A selected-flag write
 * through the proxy lands on a stub at the old path.
 * @param {*} value - Raw value or a state proxy.
 * @returns {object[]|null} The underlying array, or null when it is not one.
 */
function rawList(value) {
	const unwrapped = unwrapBoardItem(value);
	if (!isArray(unwrapped)) {
		return null;
	}
	return unwrapped;
}
/**
 * Identity first, then id. A state-proxy wrapper is not === the raw item.
 * Each requested row is claimed once so duplicate ids do not all move.
 * @param {object[]} rows - Requested rows.
 * @param {boolean[]} claimed - Parallel flags.
 * @param {object} item - Raw list item.
 * @returns {boolean} Whether this item was requested.
 */
function claimRow(rows, claimed, item) {
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		if (!claimed[index] && rows[index] === item) {
			claimed[index] = true;
			return true;
		}
	}
	const itemId = pickId(item);
	if (itemId === '') {
		return false;
	}
	for (let index = 0; index < count; index += 1) {
		if (!claimed[index] && pickId(rows[index]) === itemId) {
			claimed[index] = true;
			return true;
		}
	}
	return false;
}
/**
 * Clear selection only when the key is already true, so a move does not
 * add `selected` to an item that never had it.
 * @param {object[]} moved - Rows that changed panes.
 * @returns {void}
 */
function clearMovedSelection(moved) {
	const count = moved.length;
	for (let index = 0; index < count; index += 1) {
		const item = moved[index];
		const record = unwrapBoardItem(item);
		if (record?.selected === true) {
			record.selected = false;
		}
	}
}
/**
 * A pane's row names in order. The target's names are what the form sends.
 * @param {object[]} list - A pane's rows.
 * @returns {string[]} One name per row (pickId).
 */
function paneNames(list) {
	const names = [];
	if (!isArray(list)) {
		return names;
	}
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		names.push(pickId(list[index]));
	}
	return names;
}
/**
 * The rows `names` name, in that order, each taken from `pool` once. A name no
 * row is left for is skipped.
 * @param {object[]} pool - Rows of both panes.
 * @param {boolean[]} claimed - Flags parallel to the pool.
 * @param {*} names - Row names.
 * @returns {object[]} The named rows.
 */
function namedRows(pool, claimed, names) {
	const rows = [];
	if (!isArray(names)) {
		return rows;
	}
	const nameCount = names.length;
	const poolCount = pool.length;
	for (let nameIndex = 0; nameIndex < nameCount; nameIndex += 1) {
		const rowName = String(names[nameIndex] ?? '');
		for (let index = 0; index < poolCount; index += 1) {
			if (!claimed[index] && pickId(pool[index]) === rowName) {
				claimed[index] = true;
				rows.push(pool[index]);
				break;
			}
		}
	}
	return rows;
}
export class UIPickItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		pickList: './index.css',
	};
	static state = {
		id: '',
		value: '',
		label: '',
		selected: false,
		disabled: false,
		// Row chrome. Not copied from the caller's item.
		pane: 'source',
		moveButtons: false,
		moveTo: '',
	};
	handleActivate() {
		if (this.state.disabled === true) {
			return;
		}
		this.emit('pick-item:select', {
			id: pickId(this.state),
			value: this.state.value || pickId(this.state),
			selected: this.state.selected !== true,
		});
	}
	/**
	 * Grip starts a drag. The label button owns the click, so a press that
	 * does not move the pointer still toggles selection.
	 * @param {PointerEvent} domEvent - Pointer down on the grip.
	 * @returns {void}
	 */
	handleDragStart(domEvent) {
		if (this.state.disabled === true) {
			return;
		}
		if (isNumber(domEvent.button) && domEvent.button !== 0) {
			return;
		}
		domEvent.preventDefault();
		domEvent.stopPropagation();
		const grip = domEvent.currentTarget;
		if (grip && domEvent.pointerId != null) {
			grip.setPointerCapture(domEvent.pointerId);
		}
		this.emit('pick-item:drag', {
			id: pickId(this.state),
			clientX: domEvent.clientX,
			clientY: domEvent.clientY,
			pointerId: domEvent.pointerId,
		});
	}
	blockGripClick(domEvent) {
		domEvent.preventDefault();
		domEvent.stopPropagation();
	}
	/*
	 * Not `handleMove`: that is the framework's connectedMoveCallback entry. A
	 * keyed reorder moves this row with moveBefore, and the shadowed name used
	 * to emit pick-item:move from it, sending the row to the other pane.
	 */
	handleMoveClick(domEvent) {
		domEvent?.stopPropagation?.();
		if (this.state.disabled === true) {
			return;
		}
		this.emit('pick-item:move', {
			id: pickId(this.state),
		});
	}
	displayLabel() {
		return this.state.label || this.state.value || this.state.id;
	}
	hideMove() {
		return this.state.moveButtons !== true;
	}
	// The arrow is in the DOM only with moveButtons; a press moves the row and never writes that flag.
	movePart() {
		if (this.hideMove()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button class="pick-list-button pick-list-move" .state.icon=${this.moveIcon} .state.size=${'xs'} .state.tone=${'muted'} .state.tooltip=${this.moveLabel} .state.disabled=${this.state.disabled}
			@click=${this.handleMoveClick}></ui-icon-button>`;
	}
	moveIcon() {
		if (this.state.pane === 'target') {
			return 'arrow-left';
		}
		return 'arrow-right';
	}
	// The arrow's tooltip, which is also its name.
	moveLabel() {
		const label = this.displayLabel() || 'item';
		const dest = this.state.moveTo || 'the other list';
		return `Move ${label} to ${dest}`;
	}
	/*
	 * The row is the fill: hover and selection paint the whole row, grip and
	 * arrow included. The label button stretches to the row's height so the
	 * whole label area toggles selection. The arrow is a ui-icon-button. The
	 * grip is a drag handle, not an action, so it keeps the native tag in the
	 * framework icon variant (spacing.md rule 6). The arrow answers the native
	 * click: handleMoveClick stops it, so it never reaches the row or the list.
	 */
	render() {
		this.html`
			<div class="pick-list-row" data-direction="row" data-align="center" data-gap="2xs" ?data-selected=${this.state.selected} ?data-disabled=${this.state.disabled}>
				<button type="button" class="pick-list-button pick-list-grip is-icon-only" data-variant="icon" data-size="xs" tabindex="-1" aria-hidden="true"
					?disabled=${this.state.disabled}
					@pointerdown=${this.handleDragStart}
					@click=${this.blockGripClick}>
					<ui-icon .state.name=${'grip-vertical'}></ui-icon>
				</button>
				<button type="button" class="pick-list-item" role="option" data-direction="row" data-align="center" data-flex="auto" data-align-self="stretch"
					?data-selected=${this.state.selected}
					?disabled=${this.state.disabled}
					aria-selected=${this.state.selected ? 'true' : 'false'}
					@click=${this.handleActivate}>
					${this.displayLabel}
				</button>
				${this.movePart}
			</div>
		`;
	}
}
customElements.define('ui-pick-item', UIPickItem);
export class UIPickList extends FormControl {
	static url = import.meta.url;
	static styles = {
		pickList: './index.css',
	};
	static state = {
		items: [],
		target: [],
		sourceHeading: 'Available',
		targetHeading: 'Selected',
		// Target pane: the up / down / top / bottom controls and drag reorder.
		reorderTarget: true,
		// Source pane: drag reorder.
		reorderSource: true,
		/*
		 * Keep a pane sorted: a named comparator ('label') or a function
		 * `(left, right) => number` set from JS (compareByLabel is exported). A
		 * sorted pane takes a drop anywhere and sorts it in; it has no manual
		 * order, so it never reorders.
		 */
		sourceSort: null,
		targetSort: null,
		// Per-row arrow that moves that one row to the other pane.
		moveButtons: false,
	};
	onInit() {
		super.onInit();
		/**
		 * Do not declare `drag` as a class field — fields initialize
		 * AFTER super()/onInit and would wipe this controller.
		 */
		// The list writes the drop and lands it from the boxes it showed (settleLanding), so the drag glides no row.
		this.drag = new DragReorder({
			owner: this,
			host: this,
			resolveIndex: 'rejectLiveMove',
			onFrame: 'handleDragFrame',
			onEnd: 'handleDragEnd',
			edgeScroll: true,
			land: false,
		});
		this.insertMark = InsertMark.create();
		this.previewKey = '';
		this.previewIndex = -1;
		this.dragFromKey = '';
		this.dragExtent = 0;
		// The pane painted as a whole-pane drop target (a sorted destination).
		this.dropPaneKey = '';
		this.chromeTick = () => {
			this.applyRowChrome();
		};
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'items',
			'target',
			'sourceSort',
			'targetSort',
		], this.syncSortedPanes, {
			immediate: true,
		});
		this.observe([
			'items',
			'target',
		], this.syncFormControl);
		this.observe([
			'items',
			'target',
			'moveButtons',
			'sourceHeading',
			'targetHeading',
		], this.scheduleChrome, {
			immediate: true,
		});
	}
	onRendered() {
		this.applyRowChrome();
	}
	onDisconnect() {
		super.onDisconnect();
		this.drag?.end({
			cancelled: true,
		});
		this.insertMark?.clear();
	}
	itemKey(item, index) {
		return pickId(item) || index;
	}
	/**
	 * The target rows' names, in order. A row is named by its id, else its
	 * value, else its label.
	 * @returns {string[]} The model.
	 */
	readValue() {
		return paneNames(rawList(this.STATE[PANE_TARGET]));
	}
	/**
	 * Lay the target out from a list of row names, in that order. Rows that
	 * leave it go to the end of the source, a name no row has is dropped, and
	 * a write that is not a list empties the target. Nothing is emitted.
	 * @param {*} next - Row names.
	 * @returns {void}
	 */
	writeValue(next) {
		this.arrangePanes(isArray(next) ? next : [], null);
	}
	/**
	 * The reset snapshot: both panes' row names, in order.
	 * @returns {{items: string[], target: string[]}} The layout.
	 */
	formState() {
		return {
			items: paneNames(rawList(this.STATE[PANE_ITEMS])),
			target: paneNames(rawList(this.STATE[PANE_TARGET])),
		};
	}
	/**
	 * A reset lays both panes out as they were. A platform restore names the
	 * target rows. Nothing is emitted.
	 * @param {*} state - The snapshot, or the value passed to setFormValue.
	 * @returns {void}
	 */
	restoreFormState(state) {
		if (isPlainObject(state)) {
			this.arrangePanes(state.target, state.items);
			return;
		}
		super.restoreFormState(state);
	}
	/**
	 * Lay the rows out by name. The target holds the rows `targetNames` names,
	 * in that order. With `itemNames` the source holds the rows those name
	 * first. Every other row goes to the end of the source, source rows before
	 * rows the target let go. A row that changes panes drops its selection, and
	 * a sorted pane sorts again. Nothing is emitted.
	 * @param {*} targetNames - Row names for the target.
	 * @param {*} itemNames - Row names for the source, or null.
	 * @returns {void}
	 */
	arrangePanes(targetNames, itemNames) {
		const items = rawList(this.STATE[PANE_ITEMS]);
		const target = rawList(this.STATE[PANE_TARGET]);
		if (!items || !target) {
			return;
		}
		const pool = items.concat(target);
		const claimed = [];
		const nextTarget = namedRows(pool, claimed, targetNames);
		const nextItems = namedRows(pool, claimed, itemNames);
		const poolCount = pool.length;
		for (let index = 0; index < poolCount; index += 1) {
			if (!claimed[index]) {
				nextItems.push(pool[index]);
			}
		}
		if (sameOrder(target, nextTarget) && sameOrder(items, nextItems)) {
			return;
		}
		const wasTarget = new Set(target);
		const inTarget = new Set(nextTarget);
		const moved = [];
		for (let index = 0; index < poolCount; index += 1) {
			const row = pool[index];
			if (wasTarget.has(row) !== inTarget.has(row)) {
				moved.push(row);
			}
		}
		clearMovedSelection(moved);
		writeList(target, nextTarget);
		writeList(items, nextItems);
		this.sortPane(PANE_TARGET);
		this.sortPane(PANE_ITEMS);
		this.stateBus?.notify(PANE_ITEMS);
		this.stateBus?.notify(PANE_TARGET);
	}
	/**
	 * The valueMissing message.
	 * @returns {string} The message.
	 */
	missingMessage() {
		return 'Please select at least one item.';
	}
	/**
	 * A failed check focuses the source list, where the rows to add are.
	 * @returns {Element|null} The list, or null before the first render.
	 */
	validityAnchor() {
		return this.refs.sourcelist ?? null;
	}
	/**
	 * The comparator that keeps a pane sorted, or null for a manual order.
	 * @param {'items'|'target'} key - Pane state key.
	 * @returns {Function|null} The pane's comparator.
	 */
	paneSort(key) {
		const comparator = key === PANE_TARGET ? this.state.targetSort : this.state.sourceSort;
		if (isFunction(comparator)) {
			return comparator;
		}
		if (isString(comparator)) {
			return NAMED_SORTS.get(comparator) ?? null;
		}
		return null;
	}
	/**
	 * Whether rows can be dragged to a new place inside their own pane.
	 * @param {'items'|'target'} key - Pane state key.
	 * @returns {boolean} False for a sorted pane or a pane with reorder off.
	 */
	paneReorders(key) {
		if (this.paneSort(key)) {
			return false;
		}
		if (key === PANE_TARGET) {
			return isTrue(this.state.reorderTarget);
		}
		return isTrue(this.state.reorderSource);
	}
	/**
	 * Sort a pane's raw array in place with its comparator (a stable sort).
	 * @param {'items'|'target'} key - Pane state key.
	 * @returns {boolean} Whether the order changed.
	 */
	sortPane(key) {
		const comparator = this.paneSort(key);
		const list = rawList(this.STATE[key]);
		if (!comparator || !list || list.length < 2) {
			return false;
		}
		const next = list.slice().sort(comparator);
		if (sameOrder(list, next)) {
			return false;
		}
		writeList(list, next);
		return true;
	}
	/*
	 * A sorted pane stays sorted when the caller hands in new rows or a new
	 * comparator. Notify only on a real change, or this observer re-enters
	 * forever. A normalising sort is not a user action, so nothing is emitted.
	 */
	syncSortedPanes() {
		if (this.sortPane(PANE_ITEMS)) {
			this.stateBus?.notify(PANE_ITEMS);
		}
		if (this.sortPane(PANE_TARGET)) {
			this.stateBus?.notify(PANE_TARGET);
		}
	}
	hideReorder() {
		return !isTrue(this.state.reorderTarget) || !isNull(this.paneSort(PANE_TARGET));
	}
	/*
	 * The target's order buttons are in the DOM only while the target reorders.
	 * A press moves rows and never writes reorderTarget or targetSort, so the
	 * pressed button is not the one that leaves.
	 */
	reorderPart() {
		if (this.hideReorder()) {
			return '';
		}
		return this.htmlElement`<div class="pick-list-reorder" data-direction="column" data-justify="center" data-gap="xs">
			<ui-icon-button class="pick-list-button" .state.icon=${'chevrons-up'} .state.size=${'sm'} .state.tone=${'muted'} .state.tooltip=${'Move to top'} @icon-button:click=${this.reorderTop}></ui-icon-button>
			<ui-icon-button class="pick-list-button" .state.icon=${'chevron-up'} .state.size=${'sm'} .state.tone=${'muted'} .state.tooltip=${'Move up'} @icon-button:click=${this.reorderUp}></ui-icon-button>
			<ui-icon-button class="pick-list-button" .state.icon=${'chevron-down'} .state.size=${'sm'} .state.tone=${'muted'} .state.tooltip=${'Move down'} @icon-button:click=${this.reorderDown}></ui-icon-button>
			<ui-icon-button class="pick-list-button" .state.icon=${'chevrons-down'} .state.size=${'sm'} .state.tone=${'muted'} .state.tooltip=${'Move to bottom'} @icon-button:click=${this.reorderBottom}></ui-icon-button>
		</div>`;
	}
	/**
	 * Emit the pick-list:reorder payload. `pane` names the list that moved; both
	 * lists ride along so a listener that persisted `target` keeps working.
	 * @param {'items'|'target'} key - The reordered pane.
	 * @param {number} from - Leading mover's index before the move.
	 * @param {number} to - Its index after.
	 * @param {number} count - Rows moved.
	 * @returns {void}
	 */
	emitReorder(key, from, to, count) {
		this.emit('pick-list:reorder', {
			pane: key,
			items: rawList(this.STATE.items),
			target: rawList(this.STATE.target),
			from,
			to,
			count,
		});
	}
	/**
	 * Reorder selected target rows.
	 * ±1 steps each selected index independently, so scattered selections do
	 * NOT collapse into one block; start/end gathers the selected rows to an
	 * edge, keeping their relative order.
	 * Disabled rows are never movers (selection-driven), but may be displaced when
	 * a selected row steps past them — position is not locked.
	 * @param {number|'start'|'end'} move - Step or edge.
	 */
	reorderSelected(move) {
		const source = rawList(this.STATE.target);
		if (!isArray(source) || this.paneSort(PANE_TARGET) || this.controlDisabled()) {
			return;
		}
		const count = source.length;
		if (count < 2) {
			return;
		}
		if (move === 'start' || move === 'end') {
			this.reorderGather(source, move);
			return;
		}
		const step = Number(move) || 0;
		if (step === 0) {
			return;
		}
		// Independent per-index swap: iterate from the leading edge so neighbors
		// don't double-swap in one pass.
		// Payload from/to = topmost mover after the pass (direction-stable).
		let movedCount = 0;
		let topFrom = -1;
		let topTo = -1;
		if (step < 0) {
			for (let index = 0; index < count; index += 1) {
				const item = source[index];
				if (item?.selected !== true || item?.disabled === true) {
					continue;
				}
				const targetIndex = index + step;
				if (targetIndex < 0) {
					continue;
				}
				const neighbor = source[targetIndex];
				if (neighbor?.selected === true && neighbor?.disabled !== true) {
					continue;
				}
				source[index] = neighbor;
				source[targetIndex] = item;
				movedCount += 1;
				if (topFrom < 0 || targetIndex < topTo) {
					topFrom = index;
					topTo = targetIndex;
				}
			}
		} else {
			for (let index = count - 1; index >= 0; index -= 1) {
				const item = source[index];
				if (item?.selected !== true || item?.disabled === true) {
					continue;
				}
				const targetIndex = index + step;
				if (targetIndex >= count) {
					continue;
				}
				const neighbor = source[targetIndex];
				if (neighbor?.selected === true && neighbor?.disabled !== true) {
					continue;
				}
				source[index] = neighbor;
				source[targetIndex] = item;
				movedCount += 1;
				// After swap, this mover is at targetIndex; track topmost (lowest index).
				if (topTo < 0 || targetIndex < topTo) {
					topFrom = index;
					topTo = targetIndex;
				}
			}
		}
		if (movedCount === 0) {
			return;
		}
		this.stateBus?.notify(PANE_TARGET);
		// Leading-edge (topmost) mover before/after its swap — same meaning both directions.
		this.emitReorder(PANE_TARGET, topFrom, topTo, movedCount);
		this.emitChange();
	}
	/**
	 * Edge gather — selected (!disabled) form one block at start or end.
	 * @param {object[]} source - Mutable copy of target.
	 * @param {'start'|'end'} edge - Top or bottom.
	 */
	reorderGather(source, edge) {
		const selected = [];
		const rest = [];
		let firstFrom = -1;
		const count = source.length;
		for (let index = 0; index < count; index += 1) {
			const item = source[index];
			if (item?.selected === true && item?.disabled !== true) {
				if (firstFrom < 0) {
					firstFrom = index;
				}
				selected.push(item);
			} else {
				rest.push(item);
			}
		}
		if (selected.length === 0 || firstFrom < 0) {
			return;
		}
		const insertAt = edge === 'start' ? 0 : rest.length;
		// Already at edge?
		if (edge === 'start' && firstFrom === 0) {
			let alreadyTop = true;
			for (let index = 0; index < selected.length; index += 1) {
				if (source[index] !== selected[index]) {
					alreadyTop = false;
					break;
				}
			}
			if (alreadyTop) {
				return;
			}
		}
		if (edge === 'end' && firstFrom === count - selected.length) {
			let alreadyBottom = true;
			for (let index = 0; index < selected.length; index += 1) {
				if (source[count - selected.length + index] !== selected[index]) {
					alreadyBottom = false;
					break;
				}
			}
			if (alreadyBottom) {
				return;
			}
		}
		const next = rest.slice(0, insertAt).concat(selected, rest.slice(insertAt));
		writeList(source, next);
		this.stateBus?.notify(PANE_TARGET);
		this.emitReorder(PANE_TARGET, firstFrom, insertAt, selected.length);
		this.emitChange();
	}
	reorderUp() {
		this.reorderSelected(-1);
	}
	reorderDown() {
		this.reorderSelected(1);
	}
	reorderTop() {
		this.reorderSelected('start');
	}
	reorderBottom() {
		this.reorderSelected('end');
	}
	/**
	 * Move `rows` from `fromKey` to `toKey`.
	 * `atIndex` is the slot in the destination AFTER those rows are removed
	 * (omitted appends). A same-pane move reorders that pane, and
	 * pick-list:reorder names it. A sorted destination ignores `atIndex`: the
	 * rows go in and the pane re-sorts. A sorted pane has no manual order, so a
	 * same-pane move inside one is refused. Drag policy (reorderSource,
	 * reorderTarget) is resolveDrop's, not this primitive's. Selection on moved
	 * rows clears; rows that stay put are left alone.
	 * @param {'items'|'target'} fromKey - Source state key.
	 * @param {'items'|'target'} toKey - Destination state key.
	 * @param {object[]} rows - Item identities to move.
	 * @param {number} [atIndex] - Post-removal insert index.
	 * @returns {boolean} Whether the lists changed.
	 */
	transfer(fromKey, toKey, rows, atIndex) {
		// A disabled list takes no move from a person. A write to value still lays it out.
		if (this.controlDisabled()) {
			return false;
		}
		if (fromKey !== PANE_ITEMS && fromKey !== PANE_TARGET) {
			return false;
		}
		if (toKey !== PANE_ITEMS && toKey !== PANE_TARGET) {
			return false;
		}
		if (!isArray(rows) || rows.length === 0) {
			return false;
		}
		const fromList = rawList(this.STATE[fromKey]);
		if (!fromList) {
			return false;
		}
		const claimed = [];
		const removeAt = [];
		const moved = [];
		let firstFrom = -1;
		const fromCount = fromList.length;
		for (let index = 0; index < fromCount; index += 1) {
			const item = fromList[index];
			if (item?.disabled === true || !claimRow(rows, claimed, item)) {
				continue;
			}
			if (firstFrom < 0) {
				firstFrom = index;
			}
			removeAt.push(index);
			moved.push(item);
		}
		if (moved.length === 0) {
			return false;
		}
		const samePane = fromKey === toKey;
		if (samePane && this.paneSort(toKey)) {
			return false;
		}
		const toList = samePane ? fromList : rawList(this.STATE[toKey]);
		if (!toList) {
			return false;
		}
		const keptCount = fromCount - moved.length;
		const insertAt = clampIndex(atIndex, samePane ? keptCount : toList.length);
		if (samePane) {
			const dropping = new Set(removeAt);
			const kept = [];
			for (let index = 0; index < fromCount; index += 1) {
				if (!dropping.has(index)) {
					kept.push(fromList[index]);
				}
			}
			const next = kept.slice(0, insertAt).concat(moved, kept.slice(insertAt));
			if (sameOrder(fromList, next)) {
				return false;
			}
		}
		clearMovedSelection(moved);
		const removeCount = removeAt.length;
		for (let index = removeCount - 1; index >= 0; index -= 1) {
			fromList.splice(removeAt[index], 1);
		}
		const movedCount = moved.length;
		for (let index = 0; index < movedCount; index += 1) {
			toList.splice(insertAt + index, 0, moved[index]);
		}
		if (samePane) {
			this.stateBus?.notify(toKey);
			this.emitReorder(toKey, firstFrom, insertAt, movedCount);
		} else {
			this.sortPane(toKey);
			this.stateBus?.notify(fromKey);
			this.stateBus?.notify(toKey);
			const action = toKey === PANE_TARGET ? 'add' : 'remove';
			this.emit(`pick-list:${action}`, {
				items: moved,
				item: moved[0],
			});
		}
		this.emitChange();
		return true;
	}
	movableRows(list, selectedOnly) {
		if (!isArray(list)) {
			return [];
		}
		const rows = [];
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			const item = list[index];
			if (!item || item.disabled === true) {
				continue;
			}
			if (selectedOnly === true && item.selected !== true) {
				continue;
			}
			rows.push(item);
		}
		return rows;
	}
	/**
	 * Where a drop of `fromKey` onto `toKey` is allowed to land.
	 * Cross-pane transfers at the mark, or sorts in when the destination is
	 * sorted. The same pane reorders while that pane reorders (paneReorders).
	 * Anything else restores.
	 * @param {'items'|'target'} fromKey - Pane the row started in.
	 * @param {'items'|'target'} toKey - Pane under the pointer.
	 * @returns {'transfer'|'sort'|'reorder'|'restore'} What a drop on that pane may do.
	 */
	resolveDrop(fromKey, toKey) {
		if (fromKey !== toKey) {
			if (this.paneSort(toKey)) {
				return 'sort';
			}
			return 'transfer';
		}
		if (this.paneReorders(toKey)) {
			return 'reorder';
		}
		return 'restore';
	}
	/**
	 * Commit one row at `toIndex`, or restore when resolveDrop says so.
	 * `toIndex` uses transfer's post-removal coordinate.
	 * @param {'items'|'target'} fromKey - Source pane.
	 * @param {number} fromIndex - Index in that pane.
	 * @param {'items'|'target'} toKey - Destination pane.
	 * @param {number} toIndex - Post-removal insert index.
	 * @returns {boolean} Whether the lists changed.
	 */
	dropAt(fromKey, fromIndex, toKey, toIndex) {
		if (this.resolveDrop(fromKey, toKey) === 'restore') {
			return false;
		}
		const list = rawList(this.STATE[fromKey]);
		if (!list || !isNumber(fromIndex) || fromIndex < 0 || fromIndex >= list.length) {
			return false;
		}
		const row = list[fromIndex];
		if (!row || row.disabled === true) {
			return false;
		}
		return this.transfer(fromKey, toKey, [row], toIndex);
	}
	toggleFlag(collection, id) {
		const count = collection.length;
		const needle = String(id);
		for (let index = 0; index < count; index += 1) {
			const item = collection[index];
			if (pickId(item) === needle) {
				item.selected = item.selected !== true;
				return item;
			}
		}
		return null;
	}
	handleSourceSelect(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return;
		}
		this.toggleFlag(this.state.items, id);
	}
	handleTargetSelect(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return;
		}
		this.toggleFlag(this.state.target, id);
	}
	emitChange() {
		this.emit('pick-list:change', {
			items: this.state.items,
			target: this.state.target,
		});
	}
	addSelected() {
		this.transfer(PANE_ITEMS, PANE_TARGET, this.movableRows(this.STATE.items, true));
	}
	removeSelected() {
		this.transfer(PANE_TARGET, PANE_ITEMS, this.movableRows(this.STATE.target, true));
	}
	addAll() {
		this.transfer(PANE_ITEMS, PANE_TARGET, this.movableRows(this.STATE.items, false));
	}
	removeAll() {
		this.transfer(PANE_TARGET, PANE_ITEMS, this.movableRows(this.STATE.target, false));
	}
	handleListKey(domEvent) {
		if (domEvent.key !== 'Enter' && domEvent.key !== ' ') {
			return;
		}
		const path = domEvent.composedPath();
		const pathCount = path.length;
		for (let index = 0; index < pathCount; index += 1) {
			const node = path[index];
			if (node?.classList?.contains('pick-list-item') && !node.disabled) {
				domEvent.preventDefault();
				node.click();
				return;
			}
		}
	}
	scheduleChrome() {
		queueMicrotask(this.chromeTick);
	}
	/**
	 * Pane, heading, and moveButtons live on the row component. The caller's
	 * item objects never receive those keys.
	 * @returns {void}
	 */
	applyRowChrome() {
		this.paintList(this.refs.sourcelist, 'source', this.state.targetHeading || '');
		this.paintList(this.refs.targetlist, 'target', this.state.sourceHeading || '');
	}
	paintList(list, pane, destination) {
		if (!list) {
			return;
		}
		const moveButtons = this.state.moveButtons === true;
		const nodes = list.children;
		const count = nodes?.length || 0;
		for (let index = 0; index < count; index += 1) {
			const row = nodes[index];
			if (row?.localName !== 'ui-pick-item') {
				continue;
			}
			if (row.state.pane !== pane) {
				row.state.pane = pane;
			}
			if (row.state.moveButtons !== moveButtons) {
				row.state.moveButtons = moveButtons;
			}
			if (row.state.moveTo !== destination) {
				row.state.moveTo = destination;
			}
		}
	}
	/**
	 * DragReorder would live-splice through onMove. Pick-list commits on drop,
	 * so the frame must not change the index or the source order.
	 * @returns {number} Sentinel that skips the live reorder.
	 */
	rejectLiveMove() {
		return -1;
	}
	listElement(key) {
		if (key === PANE_TARGET) {
			return this.refs.targetlist;
		}
		return this.refs.sourcelist;
	}
	paneElement(key) {
		if (key === PANE_TARGET) {
			return this.refs.targetpane;
		}
		return this.refs.sourcepane;
	}
	paneAtPoint(clientX, clientY) {
		if (pointInBox(clientX, clientY, this.paneElement(PANE_TARGET)?.getBoundingClientRect?.())) {
			return PANE_TARGET;
		}
		if (pointInBox(clientX, clientY, this.paneElement(PANE_ITEMS)?.getBoundingClientRect?.())) {
			return PANE_ITEMS;
		}
		return '';
	}
	paneRows(key) {
		const list = this.listElement(key);
		if (!list) {
			return [];
		}
		const nodes = list.children;
		const rows = [];
		const count = nodes?.length || 0;
		for (let index = 0; index < count; index += 1) {
			const row = nodes[index];
			if (row?.localName === 'ui-pick-item') {
				rows.push(row);
			}
		}
		return rows;
	}
	/**
	 * Insert index among the pane's rows, excluding the dragged row, with a
	 * sentinel at the list bottom so a pointer past the last mid appends.
	 * @param {'items'|'target'} paneKey - Pane to measure.
	 * @param {number} clientY - Pointer Y.
	 * @returns {number} Post-removal insert index.
	 */
	dropIndex(paneKey, clientY) {
		const list = this.listElement(paneKey);
		const scroller = scrollRootOf(list || this);
		const space = scrollBox(scroller);
		const pointY = toContent(0, clientY, space).y;
		const dragRow = this.drag?.dragRow;
		const rows = this.paneRows(paneKey);
		const mids = [];
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			const row = rows[index];
			if (!row || row === dragRow || !isFunction(row.getBoundingClientRect)) {
				continue;
			}
			const box = row.getBoundingClientRect();
			mids.push(toContent(0, box.top + (box.height / 2), space).y);
		}
		if (list && isFunction(list.getBoundingClientRect)) {
			const listBox = list.getBoundingClientRect();
			mids.push(toContent(0, listBox.bottom, space).y);
		}
		const fallback = mids.length > 0 ? mids.length - 1 : 0;
		return indexFromSlotMids(mids, pointY, fallback);
	}
	measureDragExtent(row) {
		if (!row || !isFunction(row.getBoundingClientRect)) {
			return 0;
		}
		const box = row.getBoundingClientRect();
		const list = row.state?.pane === 'target' ? this.refs.targetlist : this.refs.sourcelist;
		let gap = 0;
		if (list) {
			const styles = globalThis.getComputedStyle(list);
			const parsed = Number.parseFloat(styles.rowGap || styles.gap || '0');
			if (Number.isFinite(parsed)) {
				gap = parsed;
			}
		}
		return box.height + gap;
	}
	indexOfItem(key, state) {
		const list = rawList(this.STATE[key]);
		if (!list || !state) {
			return -1;
		}
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			if (list[index] === state) {
				return index;
			}
		}
		const needle = pickId(state);
		for (let index = 0; index < count; index += 1) {
			if (pickId(list[index]) === needle) {
				return index;
			}
		}
		return -1;
	}
	handleDragBegin(domEvent) {
		if (this.drag?.active || this.controlDisabled()) {
			return;
		}
		const row = domEvent.detail?.source;
		if (!row || row.state?.disabled === true) {
			return;
		}
		const fromKey = row.state?.pane === 'target' ? PANE_TARGET : PANE_ITEMS;
		const fromIndex = this.indexOfItem(fromKey, row.state);
		if (fromIndex < 0) {
			return;
		}
		this.dragFromKey = fromKey;
		this.dragExtent = this.measureDragExtent(row);
		const list = this.listElement(fromKey);
		if (list) {
			this.drag.edgeScroll = list;
		}
		this.drag.start(domEvent, fromIndex, row);
		if (this.drag.active !== true) {
			this.dragFromKey = '';
		}
	}
	handleDragFrame(info) {
		const toKey = this.paneAtPoint(info?.clientX, info?.clientY);
		const verdict = toKey ? this.resolveDrop(this.dragFromKey, toKey) : 'restore';
		if (verdict === 'restore') {
			this.clearPreview();
			return;
		}
		if (verdict === 'sort') {
			this.paintSortedTarget(toKey);
			return;
		}
		this.setDropPane('');
		const openAt = this.dropIndex(toKey, info.clientY);
		this.previewKey = toKey;
		this.previewIndex = openAt;
		this.paintPreview(toKey, openAt, info?.clientY);
	}
	/*
	 * A sorted destination takes the row wherever it lands, so no slot opens
	 * there and no bar is drawn: the whole pane lights up instead. The source
	 * still closes the row's vacated slot (InsertMark bar:false).
	 */
	paintSortedTarget(toKey) {
		this.previewKey = toKey;
		this.previewIndex = -1;
		this.setDropPane(toKey);
		const sourceHost = this.listElement(this.dragFromKey);
		if (!sourceHost) {
			return;
		}
		this.insertMark.show({
			host: sourceHost,
			axis: 'block',
			openAt: -1,
			closeAt: this.drag?.dragFrom ?? -1,
			extent: this.dragExtent,
			rows: this.markRows(this.dragFromKey),
			list: sourceHost,
			bar: false,
		});
	}
	/**
	 * Paint (or clear, with '') the whole-pane drop highlight.
	 * @param {''|'items'|'target'} key - Pane to light, or '' for none.
	 * @returns {void}
	 */
	setDropPane(key) {
		if (this.dropPaneKey === key) {
			return;
		}
		this.dropPaneKey = key;
		this.refs.sourcepane?.toggleAttribute('data-drop-target', key === PANE_ITEMS);
		this.refs.targetpane?.toggleAttribute('data-drop-target', key === PANE_TARGET);
	}
	paintPreview(toKey, openAt, clientY) {
		const host = this.listElement(toKey);
		if (!host) {
			return;
		}
		const fromKey = this.dragFromKey;
		const cross = toKey !== fromKey;
		const payload = {
			host,
			axis: 'block',
			openAt,
			extent: this.dragExtent,
			rows: this.markRows(toKey),
			list: host,
			grow: cross,
			shift: true,
		};
		if (cross) {
			const sourceHost = this.listElement(fromKey);
			if (sourceHost) {
				payload.source = {
					host: sourceHost,
					rows: this.markRows(fromKey),
					closeAt: this.drag?.dragFrom ?? -1,
				};
			}
		} else {
			payload.closeAt = this.drag?.dragFrom ?? -1;
		}
		const pointerY = Number(clientY);
		if (Number.isFinite(pointerY)) {
			// Decode with the scroller the mark already cached. A fresh
			// scrollRootOf flips once the cross-pane pad overflows a hidden
			// ancestor, and the bar then sits a scroll-origin away.
			const held = this.insertMark.hosts.get(host)?.rest?.scroller;
			const space = scrollBox(held || scrollRootOf(host));
			payload.lineStart = toContent(0, pointerY, space).y;
		}
		this.insertMark.show(payload);
	}
	markRows(key) {
		const dragRow = this.drag?.dragRow;
		const rows = this.paneRows(key);
		const visible = [];
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			const row = rows[index];
			if (row && row !== dragRow) {
				visible.push(row);
			}
		}
		return visible;
	}
	clearPreview() {
		this.insertMark?.clear();
		this.setDropPane('');
		this.previewKey = '';
		this.previewIndex = -1;
	}
	handleDragEnd(info) {
		const fromKey = this.dragFromKey;
		const fromIndex = isNumber(info?.from) ? info.from : -1;
		const cancelled = info?.cancelled === true;
		const toKey = cancelled ? '' : this.paneAtPoint(info?.clientX, info?.clientY);
		const paintedKey = this.previewKey;
		const paintedIndex = this.previewIndex;
		// Held while the dragged row is at the pointer and the others stand where the preview moved them.
		const first = holdLanding(this, this.landingRows());
		this.clearPreview();
		this.dragFromKey = '';
		if (!cancelled && toKey && fromKey) {
			const toIndex = paintedKey === toKey && paintedIndex >= 0 ? paintedIndex : this.dropIndex(toKey, info.clientY);
			this.dropAt(fromKey, fromIndex, toKey, toIndex);
		}
		this.settleLanding(first);
	}
	// Every row of both panes: a drop moves rows in the pane it leaves and the pane it enters.
	landingRows() {
		return this.paneRows(PANE_ITEMS).concat(this.paneRows(PANE_TARGET));
	}
	/**
	 * Glide every row from the box the drop held, in the frame after the drop.
	 * The lists render on a microtask, so that frame sees the new order laid
	 * out before it paints. A row that crossed panes is painted anew there and
	 * lands from the box the dragged row showed.
	 * @param {Map<Element, DOMRect>} first - The boxes handleDragEnd held.
	 * @returns {Promise<void>} Settles once the glide has started.
	 */
	async settleLanding(first) {
		await this.nextFrame();
		playLanding(this, this.landingRows(), first, {
			keyOf: landingRowKey,
		});
	}
	handleItemMove(domEvent) {
		const row = domEvent.detail?.source;
		if (!row || row.state?.disabled === true) {
			return;
		}
		const fromKey = row.state?.pane === 'target' ? PANE_TARGET : PANE_ITEMS;
		const index = this.indexOfItem(fromKey, row.state);
		if (index < 0) {
			return;
		}
		const item = rawList(this.STATE[fromKey])?.[index];
		this.transfer(fromKey, otherPane(fromKey), [item]);
	}
	render() {
		/*
		 * .pick-list and .pick-list-actions keep authored grid / flex: their
		 * tracks and direction change in the stacked @container query, and a
		 * uwc.util attribute would outrank that query.
		 */
		this.html`
			<div class="pick-list" #shell ?data-disabled=${this.controlDisabled} ?inert=${this.controlDisabled}>
				<section class="pick-list-pane" #sourcepane data-direction="column">
					<header class="pick-list-head" data-direction="row" data-align="center">${this.state.sourceHeading}</header>
					<div class="pick-list-list" #sourcelist role="listbox" tabindex="0" aria-multiselectable="true" data-direction="column"
						@pick-item:select=${this.handleSourceSelect}
						@pick-item:drag=${this.handleDragBegin}
						@pick-item:move=${this.handleItemMove}
						@keydown=${this.handleListKey}>
						${this.list('items', UIPickItem, this.itemKey)}
					</div>
				</section>
				<div class="pick-list-actions">
					<ui-icon-button class="pick-list-button" .state.icon=${'chevron-right'} .state.size=${'sm'} .state.tone=${'muted'} .state.tooltip=${'Add selected'} @icon-button:click=${this.addSelected}></ui-icon-button>
					<ui-icon-button class="pick-list-button" .state.icon=${'chevrons-right'} .state.size=${'sm'} .state.tone=${'muted'} .state.tooltip=${'Add all'} @icon-button:click=${this.addAll}></ui-icon-button>
					<ui-icon-button class="pick-list-button" .state.icon=${'chevron-left'} .state.size=${'sm'} .state.tone=${'muted'} .state.tooltip=${'Remove selected'} @icon-button:click=${this.removeSelected}></ui-icon-button>
					<ui-icon-button class="pick-list-button" .state.icon=${'chevrons-left'} .state.size=${'sm'} .state.tone=${'muted'} .state.tooltip=${'Remove all'} @icon-button:click=${this.removeAll}></ui-icon-button>
				</div>
				<section class="pick-list-pane" #targetpane data-direction="column">
					<header class="pick-list-head" data-direction="row" data-align="center">${this.state.targetHeading}</header>
					<div class="pick-list-target-body" data-direction="row">
						<div class="pick-list-list" #targetlist role="listbox" tabindex="0" aria-multiselectable="true" data-direction="column"
							@pick-item:select=${this.handleTargetSelect}
							@pick-item:drag=${this.handleDragBegin}
							@pick-item:move=${this.handleItemMove}
							@keydown=${this.handleListKey}>
							${this.list('target', UIPickItem, this.itemKey)}
						</div>
						${this.reorderPart}
					</div>
				</section>
			</div>
		`;
	}
}
customElements.define('ui-pick-list', UIPickList);
