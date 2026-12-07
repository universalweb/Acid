/**
 * <i0-component name="dashboard" tag="ui-dashboard" version="1.0.5">
 *
 * NAME: dashboard
 * TAG: ui-dashboard
 * CATEGORY: layout
 * VERSION: 1.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Panels the user drags between resizable columns. The panels stay the
 * page's own children, so a move never rebuilds one.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-dashboard .state.columns=${this.state.columns}>
 *   <ui-panel slot="sales" .state.heading=${'Sales'} .state.movable=${true}></ui-panel>
 *   <ui-panel slot="costs" .state.heading=${'Costs'} .state.dragHandle=${true}></ui-panel>
 * </ui-dashboard>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // dashboard:change detail.data is columns, panel, column.
 * // A move names the panel. A resize names the column and leaves panel empty.
 * static state = {
 *   columns: [
 *     {
 *       id: 'main',
 *       panels: ['sales'],
 *       resize: 'end',
 *     },
 *     {
 *       id: 'side',
 *       panels: ['costs'],
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * dashboard:change { columns:array, panel:string, column:string }
 * dashboard-columns:resize { id:string, size:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-panel
 * ui-section
 * ui-collection
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/section/index.js';
import {
	captureRects,
	clamp,
	DragReorder,
	indexFromSlotMids,
	MutationWatch,
	playFlip,
	pointInBox,
	scrollBox,
	scrollRootOf,
	toContent,
	WebComponent,
} from 'uwc';
import { replaceItems } from 'uwc/core/board/items.js';
import { KeyboardGrab } from 'uwc/core/board/keyboardGrab.js';
import { MOVE_WORDS } from 'uwc/core/board/moves.js';
import { inlineIsRtl } from 'uwc/core/dom/direction.js';
import { cancelElementMotion, FLIP_ANIMATION_ID } from 'uwc/core/dom/flip.js';
import { fillText } from 'uwc/core/format/text.js';
import { isArray } from 'uwc/core/utilities.js';
/*
	ui-dashboard — panels the user moves between columns. The panels are the
	page's own children, each named by its slot: <ui-panel slot="sales">. The
	dashboard never touches them. Its shadow holds one cell per panel, a div
	with a slot of that name, and hands the cells to ui-dashboard-columns,
	whose columns are ui-section elements with a slot named for each column.
	A move changes which column a cell names, so the browser moves the panel
	with it and the panel is never taken out of the page: its data, its focus
	and its charts stay as they were.
	── LAYOUT ───────────────────────────────────────────────────────────
	columns is the layout the page keeps: [{ id, panels, resize?, size? }].
	The cells show it with a move's aim laid over it, so a cancelled move
	shows the columns again and a finished one writes them. A panel no
	column names goes to the end of the last column, and a name with no
	panel leaves no gap.
	── MOVES ────────────────────────────────────────────────────────────
	A drag from a panel's title bar, or its grip, drags its cell
	(DragReorder, the engine of ui-collection's reorder). The panel asks
	only once the press has travelled, so a click never lifts it. The
	column is the one under the pointer, or the nearest, and the place is
	read from where the other cells rest, so the cells that make room never
	steer the aim while they slide (FLIP).
	The carried panel rides in the top layer, so no frame around the
	dashboard clips it, with its box kept over its cell, which holds the
	panel's height where it will land.
	Space or Enter on the panel's Move panel button, or its grip, grabs the
	panel (KeyboardGrab): the arrow keys move it, Space or Enter drops it,
	and Escape puts it back.
	A finished move or a resize emits dashboard:change { columns, panel, column }.
*/
// The structure a row of equal columns takes, by column count. More columns keep equal shares and never stack.
const EQUAL_STRUCTURES = Object.freeze({
	2: 'halves',
	3: 'thirds',
	4: 'fourths',
});
/**
 * The first column a dashboard with none gets.
 * @returns {{id: string, panels: Array<string>}} One empty column.
 */
function defaultColumn() {
	return {
		id: 'column-1',
		panels: [],
	};
}
/**
 * Where a column sits in the layout.
 * @param {Array<object>} columns - The layout.
 * @param {string} id - Column id.
 * @returns {number} Its index, or -1.
 */
function columnIndexOf(columns, id) {
	const count = columns.length;
	for (let index = 0; index < count; index += 1) {
		if (String(columns[index].id) === String(id)) {
			return index;
		}
	}
	return -1;
}
/**
 * The panels a column names that are on the page, in its order. A panel
 * an earlier column already took stays there.
 * @param {Array<string>|undefined} panels - The column's panel ids.
 * @param {Set<string>} present - The panels on the page.
 * @param {Set<string>} placed - The panels already in a column, filled in as they are taken.
 * @returns {Array<string>} The column's panel ids.
 */
function namedLane(panels, present, placed) {
	const lane = [];
	if (!isArray(panels)) {
		return lane;
	}
	const count = panels.length;
	for (let index = 0; index < count; index += 1) {
		const id = String(panels[index]);
		if (present.has(id) && !placed.has(id)) {
			lane.push(id);
			placed.add(id);
		}
	}
	return lane;
}
/**
 * Lay a move's aim over the lanes: the panel leaves its lane and goes to
 * the aimed place among the others in the aimed column.
 * @param {Array<Array<string>>} lanes - Panel ids per column (mutated).
 * @param {Array<object>} columns - The layout.
 * @param {{id: string, column: string, slot: number}} aim - The move.
 * @returns {void}
 */
function aimLanes(lanes, columns, aim) {
	const target = columnIndexOf(columns, aim.column);
	if (target < 0) {
		return;
	}
	const laneCount = lanes.length;
	for (let index = 0; index < laneCount; index += 1) {
		const lane = lanes[index];
		const at = lane.indexOf(aim.id);
		if (at >= 0) {
			lane.splice(at, 1);
			const destination = lanes[target];
			destination.splice(Math.max(0, Math.min(aim.slot, destination.length)), 0, aim.id);
			return;
		}
	}
}
/**
 * The panel ids a column names that are not on the page, in its order.
 * @param {Array<string>|undefined} panels - The column's panel ids.
 * @param {Set<string>} present - The panels on the page.
 * @returns {Array<string>} The absent ids.
 */
function absentIds(panels, present) {
	const absent = [];
	if (!isArray(panels)) {
		return absent;
	}
	const count = panels.length;
	for (let index = 0; index < count; index += 1) {
		const id = String(panels[index]);
		if (!present.has(id)) {
			absent.push(id);
		}
	}
	return absent;
}
/**
 * Whether two lane lists hold the same ids in the same order.
 * @param {Array<Array<string>>} first - Lanes.
 * @param {Array<Array<string>>} second - Lanes.
 * @returns {boolean} Whether they match.
 */
function sameLanes(first, second) {
	const laneCount = first.length;
	if (laneCount !== second.length) {
		return false;
	}
	for (let laneIndex = 0; laneIndex < laneCount; laneIndex += 1) {
		const lane = first[laneIndex];
		const other = second[laneIndex];
		const count = lane.length;
		if (count !== other.length) {
			return false;
		}
		for (let index = 0; index < count; index += 1) {
			if (lane[index] !== other[index]) {
				return false;
			}
		}
	}
	return true;
}
/**
 * Whether two cell lists would paint the same cells.
 * @param {Array<object>} current - The cells now.
 * @param {Array<object>} next - The cells asked for.
 * @returns {boolean} Whether they match.
 */
function sameCells(current, next) {
	const count = next.length;
	if (!isArray(current) || current.length !== count) {
		return false;
	}
	for (let index = 0; index < count; index += 1) {
		const before = current[index];
		const after = next[index];
		if (before.id !== after.id || before.column !== after.column || before.grabbed !== after.grabbed) {
			return false;
		}
	}
	return true;
}
/**
 * Whether any cell sits in a column.
 * @param {Array<object>} cells - The cells.
 * @param {string} columnId - Column id.
 * @returns {boolean} Whether the column holds a cell.
 */
function columnHoldsCell(cells, columnId) {
	const count = cells.length;
	for (let index = 0; index < count; index += 1) {
		if (cells[index].column === columnId) {
			return true;
		}
	}
	return false;
}
/**
 * Whether a batch of mutations changed the dashboard's children or a
 * child's slot. A child that has left may still report its slot.
 * @param {Array<MutationRecord>} records - The batch.
 * @param {Element} host - The dashboard.
 * @returns {boolean} Whether the panels may have changed.
 */
function touchesPanels(records, host) {
	const count = records.length;
	for (let index = 0; index < count; index += 1) {
		const record = records[index];
		if (record.type === 'childList' && record.target === host) {
			return true;
		}
		if (record.type === 'attributes' && record.target.parentElement === host) {
			return true;
		}
	}
	return false;
}
/**
 * How far a point is from a box; 0 inside it.
 * @param {number} clientX - Point x.
 * @param {number} clientY - Point y.
 * @param {DOMRect} box - Layout box.
 * @returns {number} The distance in px.
 */
function distanceToBox(clientX, clientY, box) {
	const deltaX = Math.max(box.left - clientX, 0, clientX - box.right);
	const deltaY = Math.max(box.top - clientY, 0, clientY - box.bottom);
	return Math.hypot(deltaX, deltaY);
}
/**
 * A number held between two bounds.
 * @param {number} value - The number.
 * @param {number} low - Lowest.
 * @param {number} high - Highest.
 * @returns {number} The held number.
 */
/**
 * The findIndex test for one panel's cell. The panel id rides as its this.
 * @param {{id: string}} cell - A cell.
 * @returns {boolean} Whether it is that panel's cell.
 */
function isCellOf(cell) {
	return cell.id === String(this);
}
// The dashboard's own children, and the slot of each: what a panel deeper inside one does is the panel's own.
const CHILD_WATCH = {
	childList: true,
};
const SLOT_WATCH = {
	attributes: true,
	attributeFilter: ['slot'],
};
export class UIDashboard extends WebComponent {
	static url = import.meta.url;
	static styles = {
		dashboard: './index.css',
	};
	static state = {
		// The layout: [{ id, panels, resize?, size? }], columns in order and panel ids top to bottom. A move rewrites panels in place, a resize writes size.
		columns: [],
		// A layout-vocabulary structure for the row (halves, golden, rule-of-thirds...). Empty takes the equal split for the column count.
		structure: '',
		// What a keyboard move says. {0} and the rest fill in the panel, column and position.
		words: {
			grabbed: '{0} grabbed. The arrow keys move it, Space drops it and Escape cancels.',
			aimed: 'Column {0} of {1}, position {2} of {3}.',
			dropped: '{0} dropped in column {1}, position {2}.',
			cancelled: MOVE_WORDS.moveCancelled,
		},
		// The cells the shadow paints, one per panel: { id, column, grabbed }.
		cells: [],
		// What each column draws: { id, resize, size, empty }.
		columnViews: [],
		// True while a panel is being moved, so an empty column shows where it can go.
		moving: false,
		// The live region's sentence.
		announcement: '',
	};
	// The pointer drag, the keyboard grab, the watch on the children, and the FLIP that follows a move.
	cellDrag = null;
	keyGrab = null;
	panelWatch = null;
	flipTick = null;
	firstRects = null;
	// The pointer drag's panel and aim { id, column, slot }, and where the other cells rest, by id, in the scroller's content space.
	dragId = '';
	dragAim = null;
	restMids = new Map();
	// The carried panel's box on the screen, 'left top width' in px, so a frame that moved nothing writes nothing.
	liftBox = '';
	onConnect() {
		this.cellDrag ??= new DragReorder({
			owner: this,
			resolveIndex: 'resolveDragIndex',
			onMove: 'moveDraggedCell',
			onCommit: 'commitDrag',
			onEnd: 'handleDragEnd',
			onFrame: 'followLift',
			edgeScroll: true,
		});
		this.keyGrab ??= new KeyboardGrab({
			owner: this,
			begin: 'beginKeyGrab',
			paint: 'paintKeyGrab',
			place: 'placeKeyGrab',
			announce: 'announce',
			cancelText: 'cancelWords',
		});
		this.flipTick ??= () => {
			this.applyCellFlip();
		};
		this.panelWatch ??= new MutationWatch(this, 'handlePanelMutation');
		this.watchPanels();
		this.observe('columns', this.syncCells);
		this.syncCells();
	}
	// One observer on the child list and on each child's slot. Observing a child again only renews it.
	watchPanels() {
		this.panelWatch.observe(this, CHILD_WATCH);
		const children = this.children;
		const count = children.length;
		for (let index = 0; index < count; index += 1) {
			this.panelWatch.observe(children[index], SLOT_WATCH);
		}
	}
	onDisconnect() {
		this.cellDrag?.cancel();
		this.keyGrab?.clear();
		this.panelWatch?.disconnect();
	}
	/**
	 * The slot names of the dashboard's children, in document order.
	 * @returns {Array<string>} Panel ids.
	 */
	panelIds() {
		const ids = [];
		const children = this.children;
		const count = children.length;
		for (let index = 0; index < count; index += 1) {
			const slotName = children[index].slot;
			if (slotName !== '' && !ids.includes(slotName)) {
				ids.push(slotName);
			}
		}
		return ids;
	}
	panelById(id) {
		const children = this.children;
		const count = children.length;
		for (let index = 0; index < count; index += 1) {
			if (children[index].slot === id) {
				return children[index];
			}
		}
		return null;
	}
	// The name a sentence gives a panel: its heading, its label, or its id.
	panelName(id) {
		const panel = this.panelById(id);
		return panel?.state?.heading || panel?.getAttribute('aria-label') || id;
	}
	/**
	 * The panel ids in each column: the order the columns name, then the
	 * panels no column names at the end of the last, then the aim.
	 * @param {{id: string, column: string, slot: number}|null} aim - A move, or null for the columns as they are.
	 * @returns {Array<Array<string>>} Panel ids per column.
	 */
	laneIds(aim) {
		const columns = this.state.columns;
		const columnCount = columns.length;
		const order = this.panelIds();
		const present = new Set(order);
		const placed = new Set();
		const lanes = [];
		for (let columnIndex = 0; columnIndex < columnCount; columnIndex += 1) {
			lanes.push(namedLane(columns[columnIndex].panels, present, placed));
		}
		if (columnCount === 0) {
			return lanes;
		}
		const last = lanes[columnCount - 1];
		const orderCount = order.length;
		for (let index = 0; index < orderCount; index += 1) {
			if (!placed.has(order[index])) {
				last.push(order[index]);
			}
		}
		if (aim) {
			aimLanes(lanes, columns, aim);
		}
		return lanes;
	}
	buildCells(aim) {
		const lanes = this.laneIds(aim);
		const columns = this.state.columns;
		const cells = [];
		const laneCount = lanes.length;
		for (let laneIndex = 0; laneIndex < laneCount; laneIndex += 1) {
			const lane = lanes[laneIndex];
			const columnId = String(columns[laneIndex].id);
			const count = lane.length;
			for (let index = 0; index < count; index += 1) {
				cells.push({
					id: lane[index],
					column: columnId,
					grabbed: this.keyGrab?.holds(lane[index]) === true,
				});
			}
		}
		return cells;
	}
	/**
	 * Show the columns with an aim over them. The cells that move slide
	 * from where they were once the list has moved them.
	 * @param {{id: string, column: string, slot: number}|null} aim - A move, or null.
	 * @returns {boolean} Whether any cell changed.
	 */
	applyCells(aim) {
		const next = this.buildCells(aim);
		if (sameCells(this.state.cells, next)) {
			return false;
		}
		this.firstRects ??= captureRects(this.flipCells());
		this.state.cells = next;
		this.syncColumnViews();
		queueMicrotask(this.flipTick);
		return true;
	}
	syncColumnViews() {
		const columns = this.state.columns;
		const cells = this.state.cells;
		const views = [];
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			const columnId = String(column.id);
			views.push({
				id: columnId,
				resize: String(column.resize ?? ''),
				size: Number(column.size) || 0,
				empty: !columnHoldsCell(cells, columnId),
			});
		}
		this.state.columnViews = views;
	}
	/*
	 * The cells as the columns name them. A move that is open keeps its
	 * aim; it shows the columns again when it ends.
	 */
	syncCells() {
		if (this.cellDrag?.active || this.keyGrab?.active()) {
			return;
		}
		const columns = this.state.columns;
		if (!isArray(columns) || columns.length === 0) {
			this.state.columns = [defaultColumn()];
			return;
		}
		if (!this.applyCells(null)) {
			this.syncColumnViews();
		}
	}
	handlePanelMutation(records) {
		if (!touchesPanels(records, this)) {
			return;
		}
		this.watchPanels();
		if (this.cellDrag?.active && this.panelById(this.dragId) === null) {
			this.cellDrag.cancel();
		}
		const grab = this.keyGrab?.session;
		if (grab && this.panelById(grab.id) === null) {
			this.keyGrab.cancel();
		}
		this.syncCells();
	}
	// The equal split for the column count, unless the page names a structure.
	structureName() {
		return this.state.structure || EQUAL_STRUCTURES[this.state.columns?.length] || '';
	}
	// The cell elements that slide after a move. The cell the pointer carries follows the pointer instead.
	flipCells() {
		const handle = this.list('cells');
		const cells = this.state.cells;
		const elements = [];
		const count = cells.length;
		for (let index = 0; index < count; index += 1) {
			if (this.cellDrag?.active && cells[index].id === this.dragId) {
				continue;
			}
			const element = handle?.at(index);
			if (element) {
				elements.push(element);
			}
		}
		return elements;
	}
	applyCellFlip() {
		const first = this.firstRects;
		this.firstRects = null;
		if (!this.isConnected) {
			return;
		}
		if (this.cellDrag?.active) {
			this.placeLift();
		}
		this.cellDrag?.relayoutFollow();
		const elements = this.flipCells();
		if (this.cellDrag?.active) {
			this.measureRest();
		}
		if (first) {
			playFlip(elements, first);
		}
	}
	/*
	 * Where each cell the pointer does not carry rests, as the middle of its
	 * box in the scroller's content space. A running slide is stopped first,
	 * so the aim is read from the layout and never from a cell in flight;
	 * playFlip starts the slide again from where the cell was.
	 */
	measureRest() {
		const handle = this.list('cells');
		const cells = this.state.cells;
		const space = scrollBox(scrollRootOf(this));
		this.restMids.clear();
		const count = cells.length;
		for (let index = 0; index < count; index += 1) {
			const cell = cells[index];
			const element = handle?.at(index);
			if (!element || cell.id === this.dragId) {
				continue;
			}
			cancelElementMotion(element, FLIP_ANIMATION_ID);
			const box = element.getBoundingClientRect();
			this.restMids.set(cell.id, toContent(0, box.top + (box.height / 2), space).y);
		}
	}
	/**
	 * The place among the other cells of a column that a point aims at.
	 * @param {string} columnId - Column id.
	 * @param {number} clientY - Pointer y.
	 * @returns {number} How many of the column's other cells sit above the point.
	 */
	slotIn(columnId, clientY) {
		const space = scrollBox(scrollRootOf(this));
		const pointY = toContent(0, clientY, space).y;
		const cells = this.state.cells;
		const mids = [];
		const count = cells.length;
		for (let index = 0; index < count; index += 1) {
			const cell = cells[index];
			if (cell.column === columnId && cell.id !== this.dragId) {
				mids.push(this.restMids.get(cell.id) ?? Number.NEGATIVE_INFINITY);
			}
		}
		mids.push(Number.POSITIVE_INFINITY);
		return indexFromSlotMids(mids, pointY, 0);
	}
	/**
	 * Where a cell sits now: its column and how many cells of that column are above it.
	 * @param {string} id - Panel id.
	 * @returns {{column: string, slot: number}|null} Its place, or null when it has no cell.
	 */
	placeOf(id) {
		const cells = this.state.cells;
		const count = cells.length;
		for (let index = 0; index < count; index += 1) {
			if (cells[index].id !== id) {
				continue;
			}
			const columnId = cells[index].column;
			let slot = 0;
			for (let before = 0; before < index; before += 1) {
				if (cells[before].column === columnId) {
					slot += 1;
				}
			}
			return {
				column: columnId,
				slot,
			};
		}
		return null;
	}
	// How many cells a column holds besides the one being moved.
	othersIn(columnId, id) {
		const cells = this.state.cells;
		const count = cells.length;
		let others = 0;
		for (let index = 0; index < count; index += 1) {
			if (cells[index].column === columnId && cells[index].id !== id) {
				others += 1;
			}
		}
		return others;
	}
	/**
	 * Where the moved cell lands in the flat cell list, which DragReorder
	 * keeps as the drag's index.
	 * @param {{id: string, column: string, slot: number}} aim - The move.
	 * @returns {number} Its index once the aim is shown.
	 */
	aimIndex(aim) {
		const columns = this.state.columns;
		const target = columnIndexOf(columns, aim.column);
		const cells = this.state.cells;
		const count = cells.length;
		let index = 0;
		for (let cellIndex = 0; cellIndex < count; cellIndex += 1) {
			const cell = cells[cellIndex];
			if (cell.id !== aim.id && columnIndexOf(columns, cell.column) < target) {
				index += 1;
			}
		}
		return index + aim.slot;
	}
	/**
	 * Write a move into the columns. Every column takes the order it
	 * shows, with the ids of panels not on the page kept at its end.
	 * @param {{id: string, column: string, slot: number}} aim - The move.
	 * @returns {boolean} Whether the columns changed.
	 */
	commitMove(aim) {
		const next = this.laneIds(aim);
		if (sameLanes(next, this.laneIds(null))) {
			this.syncCells();
			return false;
		}
		const columns = this.state.columns;
		const present = new Set(this.panelIds());
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			const absent = absentIds(column.panels, present);
			if (!isArray(column.panels)) {
				column.panels = [];
			}
			replaceItems(column.panels, [
				...next[index],
				...absent,
			]);
		}
		this.syncCells();
		this.emit('dashboard:change', {
			columns,
			panel: aim.id,
			column: aim.column,
		});
		return true;
	}
	// ── Pointer ──────────────────────────────────────────────────────────
	/*
	 * A panel asks to move from its handle. Only a panel of this dashboard
	 * counts: a panel inside a panel's body sends its grab up the same path.
	 */
	handleCellGrab(domEvent, cell) {
		const panel = domEvent.detail?.source;
		if (panel?.parentElement !== this || panel.slot !== cell.id) {
			return;
		}
		if (domEvent.detail.data?.keyboard === true) {
			if (!this.cellDrag.active) {
				this.keyGrab.toggle(cell.id);
			}
			return;
		}
		this.beginPointerDrag(domEvent, cell.id, domEvent.currentTarget);
	}
	beginPointerDrag(domEvent, id, lift) {
		if (this.cellDrag.active) {
			return;
		}
		this.keyGrab.cancel();
		const place = this.placeOf(id);
		if (place === null) {
			return;
		}
		const fromIndex = this.state.cells.findIndex(isCellOf, id);
		this.dragId = id;
		this.dragAim = {
			id,
			column: place.column,
			slot: place.slot,
		};
		this.measureRest();
		this.cellDrag.host = this.refs.columns;
		this.cellDrag.start(domEvent, fromIndex, lift);
		if (this.cellDrag.active) {
			this.state.moving = true;
			this.raiseLift(lift);
			return;
		}
		this.dragId = '';
		this.dragAim = null;
	}
	/*
	 * The carried panel goes to the top layer, as a maximized ui-panel does.
	 * Its cell keeps the panel's height first, so the column does not close
	 * up when the panel leaves it.
	 */
	raiseLift(lift) {
		this.list('cells')?.get(this.dragId)?.style.setProperty('--dashboard-cell-hold', `${lift.offsetHeight}px`);
		lift.setAttribute('popover', 'manual');
		this.placeLift();
		this.showSurfacePopover(lift);
	}
	/**
	 * Put the carried panel's box over its cell, as wide as the column, and
	 * keep the cell as tall as the panel.
	 * @returns {boolean} Whether the box moved.
	 */
	placeLift() {
		const lift = this.cellDrag.dragRow;
		const cell = this.list('cells')?.get(this.dragId);
		if (!lift || !cell) {
			return false;
		}
		const box = cell.getBoundingClientRect();
		const next = `${box.left} ${box.top} ${box.width}`;
		if (next === this.liftBox) {
			return false;
		}
		this.liftBox = next;
		lift.style.setProperty('--dashboard-lift-left', `${box.left}px`);
		lift.style.setProperty('--dashboard-lift-top', `${box.top}px`);
		lift.style.setProperty('--dashboard-lift-width', `${box.width}px`);
		if (lift.matches(':popover-open')) {
			cell.style.setProperty('--dashboard-cell-hold', `${lift.offsetHeight}px`);
		}
		return true;
	}
	// A scroll moves the cell under a still pointer: the box goes with it, and the follow is measured again.
	followLift() {
		if (this.placeLift()) {
			this.cellDrag.relayoutFollow();
		}
	}
	// Back in its cell before DragReorder measures it, so the drop glides from the pointer to the cell.
	lowerLift(lift) {
		this.liftBox = '';
		if (!lift) {
			return;
		}
		this.hideSurfacePopover(lift);
		lift.removeAttribute('popover');
		lift.style.removeProperty('--dashboard-lift-left');
		lift.style.removeProperty('--dashboard-lift-top');
		lift.style.removeProperty('--dashboard-lift-width');
		this.list('cells')?.get(this.dragId)?.style.removeProperty('--dashboard-cell-hold');
	}
	resolveDragIndex(point) {
		const column = this.refs.columns?.columnAt(point.clientX, point.clientY) ?? '';
		if (column === '') {
			return -1;
		}
		this.dragAim = {
			id: this.dragId,
			column,
			slot: this.slotIn(column, point.clientY),
		};
		return this.aimIndex(this.dragAim);
	}
	moveDraggedCell() {
		return this.applyCells(this.dragAim);
	}
	// A cancel shows the columns again. A drop that moved writes them in commitDrag, which runs next.
	handleDragEnd(info) {
		this.lowerLift(info.row);
		this.state.moving = false;
		this.restMids.clear();
		if (info.cancelled === true || info.dirty !== true) {
			this.dragId = '';
			this.dragAim = null;
			this.syncCells();
		}
	}
	commitDrag() {
		const aim = this.dragAim;
		this.dragId = '';
		this.dragAim = null;
		if (aim) {
			this.commitMove(aim);
		}
	}
	// ── Keyboard ─────────────────────────────────────────────────────────
	beginKeyGrab(id) {
		const place = this.placeOf(id);
		if (place === null) {
			return null;
		}
		this.announce(fillText(this.state.words.grabbed, this.panelName(id)));
		return {
			id,
			column: place.column,
			slot: place.slot,
		};
	}
	paintKeyGrab(session) {
		this.state.moving = session !== null;
		this.applyCells(session);
	}
	placeKeyGrab(session) {
		this.commitMove(session);
		const columnIndex = columnIndexOf(this.state.columns, session.column);
		this.announce(fillText(this.state.words.dropped, this.panelName(session.id), columnIndex + 1, session.slot + 1));
		return true;
	}
	cancelWords() {
		return this.state.words.cancelled;
	}
	announce(text) {
		this.state.announcement = text;
	}
	// The arrows a grabbed panel answers. A key it does not answer keeps its default.
	handleCellKey(domEvent, cell) {
		const panel = domEvent.detail?.source;
		if (panel?.parentElement !== this || panel.slot !== cell.id || !this.keyGrab.holds(cell.id)) {
			return;
		}
		if (this.aimKeyGrab(domEvent.detail.data?.key)) {
			domEvent.preventDefault();
		}
	}
	/**
	 * Move the grabbed panel one step. Up and down move it in its column,
	 * the inline arrows move it to the next column at the same place.
	 * @param {string} key - The key.
	 * @returns {boolean} Whether the key moved it.
	 */
	aimKeyGrab(key) {
		const session = this.keyGrab.session;
		const columns = this.state.columns;
		const inlineStep = inlineIsRtl(this) ? -1 : 1;
		let columnIndex = columnIndexOf(columns, session.column);
		let slot = session.slot;
		switch (key) {
			case 'ArrowUp': {
				slot -= 1;
				break;
			}
			case 'ArrowDown': {
				slot += 1;
				break;
			}
			case 'ArrowLeft': {
				columnIndex -= inlineStep;
				break;
			}
			case 'ArrowRight': {
				columnIndex += inlineStep;
				break;
			}
			case 'Home': {
				slot = 0;
				break;
			}
			case 'End': {
				slot = Number.MAX_SAFE_INTEGER;
				break;
			}
			default: {
				return false;
			}
		}
		columnIndex = clamp(columnIndex, 0, columns.length - 1);
		const columnId = String(columns[columnIndex].id);
		const others = this.othersIn(columnId, session.id);
		session.column = columnId;
		session.slot = clamp(slot, 0, others);
		this.paintKeyGrab(session);
		this.announce(fillText(this.state.words.aimed, columnIndex + 1, columns.length, session.slot + 1, others + 1));
		return true;
	}
	// ── Resize ───────────────────────────────────────────────────────────
	handleColumnResize(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		const columns = this.state.columns;
		const columnIndex = columnIndexOf(columns, data?.id);
		if (columnIndex < 0) {
			return;
		}
		columns[columnIndex].size = data.size;
		this.emit('dashboard:change', {
			columns,
			panel: '',
			column: String(columns[columnIndex].id),
		});
	}
	/*
	 * A cell is a slot for its panel, assigned to its column's slot. The lift
	 * inside it is what the pointer carries, so the cell stays in the column
	 * and shows where the panel will land.
	 */
	cellRow(cell) {
		return this.partial`<div class="dashboard-cell" slot=${cell.column} ?data-grabbed=${cell.grabbed === true}><div class="dashboard-lift" @panel:grab=${this.handleCellGrab} @panel:move-key=${this.handleCellKey}><slot name=${cell.id}></slot></div></div>`;
	}
	render() {
		this.html`
			<ui-dashboard-columns class="dashboard-columns" part="columns" #columns
				?data-moving=${this.state.moving}
				.state.columns=${this.state.columnViews}
				.state.structure=${this.structureName}
				@dashboard-columns:resize=${this.handleColumnResize}>${this.list('cells', this.cellRow)}</ui-dashboard-columns>
			<div class="visually-hidden" role="status" aria-live="polite" aria-atomic="true">${this.state.announcement}</div>
		`;
	}
}
/*
	ui-dashboard-columns — the columns of a ui-dashboard. A row of ui-section
	columns on a layout-vocabulary structure, each holding a slot named for
	its column, so a cell lands in the column it names. It draws and reports;
	the dashboard keeps the layout.
*/
export class UIDashboardColumns extends WebComponent {
	static url = import.meta.url;
	static styles = {
		dashboard: './index.css',
	};
	static state = {
		// { id, resize, size, empty } per column, from the dashboard.
		columns: [],
		// The row's structure. Empty gives the columns equal shares.
		structure: '',
	};
	/**
	 * The column under a point, or the nearest one when the point is in a
	 * gap or outside the row.
	 * @param {number} clientX - Pointer x.
	 * @param {number} clientY - Pointer y.
	 * @returns {string} Column id, or '' when there are no columns.
	 */
	columnAt(clientX, clientY) {
		const handle = this.list('columns');
		const columns = this.state.columns;
		const count = columns.length;
		let nearest = '';
		let nearestDistance = Number.POSITIVE_INFINITY;
		for (let index = 0; index < count; index += 1) {
			const element = handle?.at(index);
			if (!element) {
				continue;
			}
			const box = element.getBoundingClientRect();
			if (pointInBox(clientX, clientY, box)) {
				return columns[index].id;
			}
			const distance = distanceToBox(clientX, clientY, box);
			if (distance < nearestDistance) {
				nearestDistance = distance;
				nearest = columns[index].id;
			}
		}
		return nearest;
	}
	// The section's own resize event stays inside; the dashboard hears which column it was.
	handleColumnResize(domEvent, column) {
		domEvent.stopPropagation();
		this.emit('dashboard-columns:resize', {
			id: column.id,
			size: domEvent.detail?.data?.size ?? 0,
		});
	}
	columnRow(column) {
		return this.partial`<ui-section class="dashboard-column" part="column" ?data-empty=${column.empty === true} .state.resize=${column.resize} .state.size=${column.size} @section:change=${this.handleColumnResize}><div class="dashboard-stack" data-direction="column"><slot name=${column.id}></slot></div></ui-section>`;
	}
	render() {
		this.html`<div class="dashboard-row" part="row" data-direction="row" data-structure=${this.state.structure}>${this.list('columns', this.columnRow)}</div>`;
	}
}
customElements.define('ui-dashboard-columns', UIDashboardColumns);
customElements.define('ui-dashboard', UIDashboard);
