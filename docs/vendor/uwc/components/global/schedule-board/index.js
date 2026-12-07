/**
 * <i0-component name="schedule-board" tag="ui-schedule-board" version="1.0.11">
 *
 * NAME: schedule-board
 * TAG: ui-schedule-board
 * VERSION: 1.0.11
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Resource board over an hour to a month. `view` `'day'` (default)
 * shows `value` from `start` to `end`; `'hour'` shows that day, today
 * from the current quarter hour and any other day from `start`, on to
 * the day's last block; `'week'` and `'month'` show the whole days of
 * the week or month that holds `value`. A toolbar switches the view,
 * steps through the dates, goes back to today and names the range, and
 * a switch keeps the moment it aimed at, even when the canvas cannot
 * centre it. A now-line marks the current minute. A dragged block lands
 * where its leading edge is, snapped to `snap` minutes (default 15) in
 * the hour and day views and moved by whole days, keeping its time, in
 * the week and month views, while a ghost slot and a chip show the
 * landing. A drag of one of two or more selected blocks carries them
 * all and keeps their spacing. `placement` `'stack'` (default) gives
 * overlapping blocks their own track and a resource's `capacity` flags
 * only what runs beyond it; `'push'` ripples later blocks instead.
 * Repeating and locked blocks stay put. A refused drop springs back,
 * shakes, and says why. Space grabs a focused block, the arrows aim it
 * at a time or a lane, and Space or Enter drops it. The lanes scroll on
 * both axes under a sticky time header and resource rail, and a drag
 * near an edge scrolls them.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-schedule-board
 *   .state.resources=${this.state.resources}
 *   .state.items=${this.state.assignments}
 *   .state.value=${'2026-08-22'}
 *   @schedule-board:change=${this.handleChange}
 *   @schedule-board:refused=${this.handleRefused}></ui-schedule-board>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // schedule-board:change detail.data is items, id, lane, ids.
 * // schedule-board:refused detail.data is the move, plus rule, reason, blockedBy.
 * // schedule-board:select detail.data is item, id, lane, ids, items, additive, range.
 * static state = {
 *   notice: '',
 *   resources: [
 *     {
 *       id: 'ada',
 *       label: 'Ada',
 *     },
 *     {
 *       id: 'ben',
 *       label: 'Ben',
 *       capacity: 1,
 *     },
 *   ],
 *   assignments: [
 *     {
 *       id: 'hvac',
 *       resourceId: 'ada',
 *       date: '2026-08-22',
 *       start: '09:00',
 *       end: '10:30',
 *       label: 'HVAC service',
 *     },
 *   ],
 * };
 * handleChange(domEvent) {
 *   this.state.assignments = domEvent.detail.data.items;
 * }
 * handleRefused(domEvent) {
 *   this.state.notice = domEvent.detail.data.reason;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * schedule-board:change { items:Array, id:string, lane:string, ids:Array }
 * schedule-board:refused { id:string, item:object, from:string, to:string, date:string, start:number, ids:Array, rule:string, reason:string, blockedBy:object or null }
 * schedule-board:move { id:string, item:object, from:string, to:string, date:string, start:number }
 * schedule-board:select { item:object, id:string, lane:string, ids:Array, items:Array }
 * schedule-board:history { direction:string, label:string, canUndo, canRedo }
 * schedule-board:view { view:string, value:string, from:string, to:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/input/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/toggle-group/index.js';
import {
	addIsoDays,
	componentHTML,
	daysBetween,
	DragReorder,
	durationOf,
	formatIsoDate,
	formatTime,
	holdLanding,
	isArray,
	isDate,
	isFunction,
	isRecurring,
	MINUTES_PER_DAY,
	overlaps,
	parseTime,
	playLanding,
	WebComponent,
} from 'uwc';
import { BoardHistory } from 'uwc/core/board/history.js';
import { findItem, groupIntoLanes } from 'uwc/core/board/items.js';
import { KeyboardGrab } from 'uwc/core/board/keyboardGrab.js';
import {
	evaluateBatch,
	evaluateMove,
	MOVE_WORDS,
	wipRefusal,
} from 'uwc/core/board/moves.js';
import {
	BoardSelection,
	visibleKeys,
} from 'uwc/core/board/selection.js';
import { UIScheduleLane } from 'uwc/schedule-lane/index.js';
import {
	applyReschedule,
	blockName,
	dayAssignments,
	groupAssignments,
	laneItemsExcluding,
	latestEnd,
	numericInterval,
	rippleLane,
	windowAssignments,
} from './lanes.js';
import {
	dayAndClock,
	dayFrame,
	dayLabel,
	dayOffset,
	dayTicks,
	dayWindow,
	endOfDay,
	firstTickOffset,
	frameHolds,
	lastDayOf,
	minutesFromRatio,
	monthFrame,
	nextGridLine,
	rangeLabel,
	scaleForView,
	snapDayStart,
	snapStart,
	stepDay,
	ticksForWindow,
	timePercent,
	weekFrame,
} from './timeScale.js';
const VIEWS = new Set([
	'hour',
	'day',
	'week',
	'month',
]);
/* The hour view opens on the quarter hour at or before now. */
const HOUR_VIEW_STEP = 15;
/* The now-line moves once a minute. */
const CLOCK_TICK_MS = 60000;
/* How each arrow aims a grabbed block: to the lane above or below, or a step earlier or later. */
const AIM_STEPS = new Map([
	[
		'ArrowUp',
		{
			lane: -1,
			time: 0,
		},
	],
	[
		'ArrowDown',
		{
			lane: 1,
			time: 0,
		},
	],
	[
		'ArrowLeft',
		{
			lane: 0,
			time: -1,
		},
	],
	[
		'ArrowRight',
		{
			lane: 0,
			time: 1,
		},
	],
]);
function laneKey(lane) {
	return lane.id;
}
/**
 * Where a lane sits among the board's lanes, top first.
 * @param {Array<{id: string}>} lanes - The board's lanes.
 * @param {string} laneId - Lane id.
 * @returns {number} Its index, or -1.
 */
function laneIndex(lanes, laneId) {
	const needle = String(laneId);
	const count = lanes.length;
	for (let index = 0; index < count; index += 1) {
		if (String(lanes[index].id) === needle) {
			return index;
		}
	}
	return -1;
}
/**
 * Whether focus is inside an element's shadow tree, where a ui-scheduler-event
 * keeps its button.
 * @param {Element|null} node - Element to ask.
 * @returns {boolean} True while something in it has focus.
 */
function holdsFocus(node) {
	return node?.shadowRoot?.activeElement != null;
}
// The assignment a landing block shows: a block dropped into another lane is painted anew there, and lands from the box of the block it replaced.
function landingBlockKey(node) {
	return node.state?.id;
}
/**
 * The ghosts one lane paints: the slots aimed at it, without the lane name.
 * @param {Array<{id: string, to: string, start: number, end: number, refused: boolean}>} slots - Landing slots.
 * @param {string} laneId - The lane.
 * @returns {Array<{id: string, start: number, end: number, refused: boolean}>} Its ghosts.
 */
function ghostsFor(slots, laneId) {
	const ghosts = [];
	const count = slots.length;
	for (let index = 0; index < count; index += 1) {
		const slot = slots[index];
		if (slot.to === laneId) {
			ghosts.push({
				id: slot.id,
				start: slot.start,
				end: slot.end,
				refused: slot.refused,
			});
		}
	}
	return ghosts;
}
/* Whether two windows (timeScale.js frames) show the same minutes from the same first day. */
function sameWindow(frame, other) {
	return frame.from === other.from && frame.start === other.start && frame.end === other.end;
}
/*
 * Whether focus fell back to the page, as it does when the focused element
 * leaves the DOM.
 */
function focusLost() {
	const active = globalThis.document.activeElement;
	return !active || active === globalThis.document.body;
}
/**
 * Minutes from midnight of a clock reading, on its own local day.
 * @param {Date} moment - Clock reading.
 * @returns {number} Minutes from midnight.
 */
function minutesOfDay(moment) {
	return (moment.getHours() * 60) + moment.getMinutes();
}
/**
 * The edge a tick label hugs, so the labels at the window's two ends stay inside it.
 * @param {number} percent - Tick offset along the window.
 * @returns {string} 'start', 'end', or '' for a centred label.
 */
function tickEdge(percent) {
	if (percent === 0) {
		return 'start';
	}
	if (percent === 100) {
		return 'end';
	}
	return '';
}
/**
 * A refused copy of a placement plan. The landing stays so the ghost can still
 * show where the block would have gone.
 * @param {object} plan - Plan from planPlacement.
 * @param {string} rule - Refusal rule.
 * @param {string} reason - Sentence a reader is shown.
 * @param {object|null} [blockedBy] - Another block the drop would have had to move.
 * @returns {object} The refused plan.
 */
function refusePlan(plan, rule, reason, blockedBy = null) {
	return {
		...plan,
		allowed: false,
		rule,
		reason,
		blockedBy,
	};
}
/**
 * A refused copy of a group plan that names the block that refused it.
 * @param {object} plan - Group plan (planGroup).
 * @param {object} landing - The landing that refused.
 * @param {string} rule - Refusal rule.
 * @param {string} reason - Sentence a reader is shown.
 * @param {object|null} [blockedBy] - A block the group would have landed on.
 * @returns {object} The refused plan.
 */
function refuseLanding(plan, landing, rule, reason, blockedBy = null) {
	return {
		...refusePlan(plan, rule, reason, blockedBy),
		failed: landing,
	};
}
/**
 * Every block a plan lands, as `{ item, from, to, start, end }`: the group a
 * drag carries, or the plan's own block. A push moves more blocks than these;
 * they are in the plan's `moves`.
 * @param {object} plan - Plan from planPlacement or planGroup.
 * @returns {Array<object>} Landings.
 */
function planLandings(plan) {
	if (isArray(plan.group)) {
		return plan.group;
	}
	return [
		{
			item: plan.item,
			from: plan.from,
			to: plan.to,
			start: plan.start,
			end: plan.end,
		},
	];
}
/**
 * The ids of the blocks a plan lands, in its order.
 * @param {object} plan - Plan from planPlacement or planGroup.
 * @returns {Array<string>} Ids.
 */
function landingIds(plan) {
	const landings = planLandings(plan);
	const ids = [];
	const count = landings.length;
	for (let index = 0; index < count; index += 1) {
		ids.push(String(landings[index].item.id ?? ''));
	}
	return ids;
}
/**
 * The ghost slots of a plan: one per block it lands, red while it is refused.
 * @param {object} plan - Plan from planPlacement or planGroup.
 * @returns {Array<{id: string, to: string, start: number, end: number, refused: boolean}>} Slots.
 */
function landingSlots(plan) {
	const landings = planLandings(plan);
	const slots = [];
	const count = landings.length;
	for (let index = 0; index < count; index += 1) {
		const landing = landings[index];
		slots.push({
			id: String(landing.item.id ?? ''),
			to: landing.to,
			start: landing.start,
			end: landing.end,
			refused: !plan.allowed,
		});
	}
	return slots;
}
/**
 * Take a block out of one lane of a day's counted lanes (wipLanes), by id.
 * @param {Array<{id: string, items: Array}>} lanes - A day's lanes; their item lists belong to the caller.
 * @param {string} laneId - The lane it leaves.
 * @param {string} id - Its id.
 * @returns {void}
 */
function dropFromLane(lanes, laneId, id) {
	const items = findItem(lanes, laneId)?.items;
	if (!isArray(items)) {
		return;
	}
	for (let index = items.length - 1; index >= 0; index -= 1) {
		if (String(items[index]?.id ?? '') === id) {
			items.splice(index, 1);
		}
	}
}
export class UIScheduleBoard extends WebComponent {
	static url = import.meta.url;
	static styles = {
		scheduleBoard: './index.css',
	};
	static state = {
		resources: [],
		items: [],
		value: '',
		start: '08:00',
		end: '18:00',
		/*
		 * 'day' shows `value` from `start` to `end`. 'hour' shows that same day:
		 * today from the quarter hour it was opened at, any other day from
		 * `start`, on to `end` or the day's last block. 'week' and 'month' show
		 * the whole days of the week or month that holds `value`, today when empty.
		 */
		view: 'day',
		/* The toolbar above the lanes: the views, steps through the dates, and the range shown. */
		showToolbar: true,
		/* A plus on each resource row, the date board's row tool. */
		showAdd: true,
		/* The views the toolbar offers, in order. A host may relabel them or leave some out. */
		viewItems: [
			{
				value: 'hour',
				label: 'Hour',
			},
			{
				value: 'day',
				label: 'Day',
			},
			{
				value: 'week',
				label: 'Week',
			},
			{
				value: 'month',
				label: 'Month',
			},
		],
		/* The range shown, as the toolbar names it; syncBoard writes it. */
		rangeLabel: '',
		/* The week view's first weekday, 0 (Sunday) to 6. */
		weekStart: 0,
		/*
		 * The clock. null reads the system time; a Date, or a function returning
		 * one, fixes it. Set it from JS: a function in a template binding is
		 * called, not stored.
		 */
		now: null,
		/* Whether the current minute is inside the window on the day shown; the now-line reads it. */
		nowShown: false,
		/* The hour view past its last block: the lanes give way to a step to tomorrow. */
		dayOver: false,
		step: 60,
		/*
		 * Drag grid in minutes. Independent of `step` (tick spacing) so a
		 * dispatcher can drop on a quarter hour under hourly ticks.
		 */
		snap: 15,
		lanes: [],
		ticks: [],
		/*
		 * Which assignment field names its lane, and which holds its identity —
		 * the same two knobs ui-task-board carries, so one job list can be grouped
		 * by technician here and by status there without changing shape.
		 */
		laneField: 'resourceId',
		dataKey: 'id',
		/*
		 * The same move rules ui-task-board carries, through the same gate. Here a
		 * WIP cap is "how many jobs one technician may hold" and a transition is
		 * "who may hand work to whom" — different sentences, one mechanism.
		 * placement `'stack'` (default) lands a drop where it is released and
		 * gives overlapping blocks their own track. A resource's `capacity` is how
		 * many jobs it runs at once; only blocks beyond it are flagged. `'push'`
		 * ripples later blocks in the dest lane so an insert-between drop moves
		 * them instead.
		 */
		placement: 'stack',
		readOnly: false,
		wipLimits: null,
		transitions: null,
		/* Commands kept for undo; each pins the assignments it names. */
		historyLimit: 50,
		selectionMode: 'multiple',
		/* The status line, which a screen reader reads aloud: why the last drop did not land, or a keyboard grab's steps. */
		notice: '',
		/* Whether `notice` is a refusal, which reads in the danger colour. */
		noticeRefused: false,
		/* The landing a release would make now, `{ label, reason }`, while a block is dragged. */
		landing: null,
		/* The one selected job the editor is writing. Empty hides the editor. */
		editorId: '',
		editorLabel: '',
		editorStart: '',
		editorEnd: '',
		editorNameAria: {
			label: 'Job',
		},
		editorStartAria: {
			label: 'Start',
		},
		editorEndAria: {
			label: 'End',
		},
	};
	onInit() {
		/* The gate calls canMove as a bare function, so a method reference would lose `this`. */
		this.moveProbe = (move) => {
			return this.probeMove(move);
		};
		/* Default depth here, configured depth on connect — `onInit` runs inside
		   the constructor, before `this.state` exists. */
		this.history = new BoardHistory();
		this.selection = new BoardSelection();
		/*
		 * Edge auto-scroll pans the board's own scroller on both axes; start() points it there.
		 * The board writes the drop and lands every block from the box it showed
		 * (settleLanding), so the drag glides no block.
		 */
		this.drag = new DragReorder({
			owner: this,
			host: this,
			resolveIndex: 'resolveDragIndex',
			onMove: 'moveAssignment',
			onFrame: 'paintLanding',
			onCommit: 'commitDrag',
			onEnd: 'handleDragEnd',
			edgeScroll: true,
			land: false,
		});
		// Settles once the last drop's glide has started; a refused block shakes after it.
		this.landed = null;
		this.dragItemId = '';
		this.dragOriginLane = '';
		this.dragOriginStart = 0;
		this.dragDuration = 0;
		/* The dragged block's time of day, which the week and month views keep. */
		this.dragClock = 0;
		/* An edge resize: the block, which edge, and the span it started with. */
		this.resizeId = '';
		this.resizeEdge = '';
		this.resizeOriginStart = 0;
		this.resizeOriginEnd = 0;
		this.jobSerial = 1;
		this.dropLaneId = '';
		this.dropRow = null;
		this.pendingStart = 0;
		this.pendingLane = '';
		this.ghostKey = '';
		this.dragSuppressSelect = false;
		/*
		 * The blocks a drag carries, the one under the pointer among them, as
		 * `{ item, lane, start, end }` on the window's axis in master order; empty
		 * while a block moves alone.
		 */
		this.dragGroup = [];
		/* Space grabs a block from the keyboard, the arrows aim it, and Space or Enter drops it. */
		this.blockGrab = new KeyboardGrab({
			owner: this,
			begin: 'beginBlockGrab',
			paint: 'paintBlockGrab',
			place: 'placeBlockGrab',
			announce: 'announce',
		});
		/* The painted event marked data-grabbed. */
		this.grabbedBlock = null;
		/*
		 * The window shown (timeScale.js): its first day, anchor day and minutes.
		 * syncBoard sets it; every interval, the landing, the snap and a push read it.
		 */
		this.timeWindow = dayFrame('', 0, MINUTES_PER_DAY);
		/* How the view draws that window (timeScale.js scaleForView); syncBoard sets it. */
		this.scale = scaleForView('day', 60);
		/*
		 * The hour view's day and its first and last minute. The first holds until
		 * the view is entered again; the last only grows until then.
		 */
		this.hourDay = '';
		this.hourStart = 0;
		this.hourEnd = 0;
		/*
		 * The moment a view switch or a step aimed at, and the scroll that aim
		 * landed on. A canvas that cannot put the moment in the middle clamps
		 * the scroll; the next switch keeps the aim until the reader scrolls.
		 */
		this.aimedMoment = null;
		this.aimedScroll = 0;
	}
	onDisconnect() {
		this.drag?.end({
			cancelled: true,
		});
		this.releaseBlockGrab();
	}
	onConnect() {
		this.observe([
			'resources',
			'items',
			'value',
			'start',
			'end',
			'step',
			'snap',
			'weekStart',
			'placement',
			'laneField',
			'dataKey',
		], this.syncBoard);
		this.observe('view', this.syncView);
		this.observe('now', this.syncClock);
		this.observe('historyLimit', this.syncHistoryLimit, {
			immediate: true,
		});
		this.observe('selectionMode', this.syncSelectionMode, {
			immediate: true,
		});
		this.syncView();
		this.addInterval(UIScheduleBoard.onClockTick, CLOCK_TICK_MS);
	}
	/* setInterval calls this unbound, with the board as its argument. */
	static onClockTick(board) {
		board.syncClock();
	}
	syncHistoryLimit() {
		this.history.setLimit(this.state.historyLimit);
	}
	syncSelectionMode() {
		this.selection.setMode(this.state.selectionMode);
		this.stampSelection();
	}
	/*
	 * Write the selection onto the assignments, then repaint every painted event.
	 * The board writes `selected`, the clocks, the tracks and the axis minutes
	 * onto the same objects a lane already holds, and a lane's keyed list leaves
	 * an event alone while its item is the same object.
	 */
	stampSelection() {
		this.selection.stamp(this.state.items, this.dataKey());
		const lanes = this.renderedLanes();
		const count = lanes.length;
		for (let index = 0; index < count; index += 1) {
			lanes[index].retouchEvents();
		}
	}
	probeMove(move) {
		return this.emit('schedule-board:move', move, {
			cancelable: true,
		}) !== false;
	}
	moveRules() {
		return {
			readOnly: this.state.readOnly === true,
			wipLimits: this.state.wipLimits,
			transitions: this.state.transitions,
			canMove: this.moveProbe,
		};
	}
	/*
	 * The ghost asks the board's own rules on every move. The host's
	 * `schedule-board:move` veto runs once, on release.
	 */
	previewRules() {
		return {
			...this.moveRules(),
			canMove: null,
		};
	}
	/*
	 * A reschedule moves a block in TIME as well as between lanes, so undo has to
	 * put the day and the clock back too — the lane alone would return the job to
	 * the right technician on the wrong day or at the wrong hour.
	 */
	trackedFields() {
		return [
			this.laneField(),
			'date',
			'start',
			'end',
			'label',
		];
	}
	commitMove(move) {
		const command = this.history.commit(this.state.items, move.kind);
		this.emit('schedule-board:change', {
			items: this.state.items,
			id: move.id,
			lane: move.to,
			ids: move.ids,
		});
		/* A landed move changes what undo can reach — see ui-task-board. */
		if (command) {
			this.emitHistory('commit', command.label);
		}
	}
	emitHistory(direction, label) {
		this.emit('schedule-board:history', {
			direction,
			label,
			canUndo: this.history.canUndo,
			canRedo: this.history.canRedo,
		});
	}
	/**
	 * Step the history and republish. Read-only blocks both directions.
	 * @param {string} direction - 'undo' or 'redo'.
	 * @returns {boolean} Whether a command was applied.
	 */
	stepHistory(direction) {
		if (this.state.readOnly === true) {
			return false;
		}
		let command = null;
		if (direction === 'redo') {
			command = this.history.redo(this.state.items);
		} else {
			command = this.history.undo(this.state.items);
		}
		if (!command) {
			return false;
		}
		this.stateBus?.notify('items');
		this.syncBoard();
		this.emit('schedule-board:change', {
			items: this.state.items,
			id: '',
			lane: '',
		});
		this.emitHistory(direction, command.label);
		return true;
	}
	undo() {
		return this.stepHistory('undo');
	}
	redo() {
		return this.stepHistory('redo');
	}
	laneField() {
		return this.state.laneField || 'resourceId';
	}
	dataKey() {
		return this.state.dataKey || 'id';
	}
	/**
	 * Drag snap in minutes. `step` stays the tick spacing.
	 * @returns {number} Positive snap, or 15 when the field is missing/invalid.
	 */
	dragSnap() {
		const snap = Number(this.state.snap);
		if (Number.isFinite(snap) && snap > 0) {
			return snap;
		}
		return 15;
	}
	placementMode() {
		if (this.state.placement === 'push') {
			return 'push';
		}
		return 'stack';
	}
	viewMode() {
		return VIEWS.has(this.state.view) ? this.state.view : 'day';
	}
	weekStart() {
		const weekStart = Number(this.state.weekStart);
		return Number.isInteger(weekStart) ? weekStart : 0;
	}
	/**
	 * The current time: the `now` state when it holds a Date, or a function that
	 * returns one, and the system clock otherwise.
	 * @returns {Date} A valid clock reading.
	 */
	clockNow() {
		const source = this.state.now;
		const reading = isFunction(source) ? source() : source;
		if (isDate(reading) && Number.isFinite(reading.getTime())) {
			return reading;
		}
		return new Date();
	}
	/*
	 * Entering the hour view measures its window afresh. Later syncs keep the
	 * left edge and only grow the right one, so a drop or an edit never
	 * rescales the canvas under the pointer.
	 */
	syncView() {
		this.dataset.view = this.viewMode();
		if (this.viewMode() === 'hour') {
			this.openHourWindow();
		}
		this.syncBoard();
	}
	/**
	 * The hour view follows the day the board is on. Today opens at the quarter
	 * hour at or before now. Any other day opens at `start`, so its jobs are on
	 * the canvas instead of an empty "now".
	 * @returns {void}
	 */
	openHourWindow() {
		const now = this.clockNow();
		const today = formatIsoDate(now);
		const day = this.anchorDay() || today;
		this.hourDay = day;
		if (day === today) {
			this.hourStart = Math.floor(minutesOfDay(now) / HOUR_VIEW_STEP) * HOUR_VIEW_STEP;
		} else {
			this.hourStart = dayWindow(this.state.start, this.state.end).start;
		}
		this.hourEnd = 0;
	}
	/**
	 * The day the week and month views are built around: `value`, else today.
	 * @returns {string} ISO day.
	 */
	anchorDay() {
		return this.state.value || formatIsoDate(this.clockNow());
	}
	/**
	 * The window a view asks for. The day view is `value` from `start` to `end`;
	 * the week and month views are whole days; the hour view is that day from
	 * where it opened, and syncWindow measures how far it runs.
	 * @param {string} [view] - The view; the current one by default.
	 * @returns {{from: string, anchor: string, start: number, end: number, span: number}} Window.
	 */
	viewFrame(view = this.viewMode()) {
		const clock = dayWindow(this.state.start, this.state.end);
		switch (view) {
			case 'week': {
				return weekFrame(this.anchorDay(), this.weekStart());
			}
			case 'month': {
				return monthFrame(this.anchorDay());
			}
			case 'hour': {
				return dayFrame(this.hourDay, this.hourStart, clock.end);
			}
			default: {
				return dayFrame(this.state.value || '', clock.start, clock.end);
			}
		}
	}
	/**
	 * Keep the window shown on `timeWindow`. The hour view runs from where it
	 * opened to `end` or the day's last block, whichever is later, and never past
	 * midnight; a span of 0 or less means nothing is left that day.
	 * @param {object} frame - The window the view asks for (viewFrame).
	 * @param {Array<object>} items - The window's assignments.
	 * @returns {{from: string, anchor: string, start: number, end: number, span: number}} Window.
	 */
	syncWindow(frame, items) {
		if (this.viewMode() !== 'hour') {
			this.timeWindow = frame;
			return frame;
		}
		/* Moving the day's last block earlier must not pull the right edge in under the pointer. */
		this.hourEnd = Math.min(Math.max(this.hourEnd, frame.end, latestEnd(items, frame)), MINUTES_PER_DAY);
		this.timeWindow = dayFrame(frame.from, frame.start, this.hourEnd);
		return this.timeWindow;
	}
	syncBoard() {
		const frame = this.viewFrame();
		const shown = windowAssignments(this.state.items, frame);
		const bounds = this.syncWindow(frame, shown);
		this.state.rangeLabel = rangeLabel(this.viewMode(), bounds);
		const step = Number(this.state.step);
		this.scale = scaleForView(this.viewMode(), Number.isFinite(step) && step > 0 ? step : 60);
		const gridStep = this.scale.gridStep;
		this.style.setProperty('--schedule-board-start', String(bounds.start));
		this.style.setProperty('--schedule-board-span', String(bounds.span));
		this.style.setProperty('--schedule-board-step', String(gridStep));
		this.style.setProperty('--schedule-board-tick-offset', String(firstTickOffset(bounds.start, gridStep)));
		this.style.setProperty('--schedule-board-min-span', String(this.scale.minSpan));
		this.state.dayOver = !(bounds.span > 0);
		if (this.scale.byDay) {
			this.state.ticks = dayTicks(bounds, this.scale.weekdays);
		} else {
			this.state.ticks = ticksForWindow(bounds.start, bounds.end, gridStep);
		}
		this.state.lanes = groupAssignments(this.state.resources, shown, {
			laneField: this.laneField(),
			bounds,
			minSpan: this.scale.minSpan,
		});
		this.stampLaneAdd();
		this.selection.prune(this.state.items, this.dataKey());
		/* Stamping repaints every event, which carries the new clocks, tracks and places too. */
		this.stampSelection();
		this.syncEditor();
		this.syncClock();
		this.syncBlockGrab();
	}
	/**
	 * Place the now-line on the window's axis. It shows while the current
	 * minute falls inside the window.
	 * @returns {void}
	 */
	syncClock() {
		const now = this.clockNow();
		const bounds = this.timeWindow;
		const minutes = (daysBetween(bounds.from, formatIsoDate(now)) * MINUTES_PER_DAY) + minutesOfDay(now);
		this.style.setProperty('--schedule-board-now', String(Number.isFinite(minutes) ? minutes : 0));
		this.state.nowShown = minutes >= bounds.start && minutes < bounds.end;
	}
	/**
	 * Show `view` around `moment`, then say so. The day, week and month views keep
	 * `value` while their window still shows the moment's day, because undated
	 * blocks sit on `value`, and move it to that day otherwise. The hour view
	 * anchors on the moment's day. The moment's clock is centred in the scroller,
	 * and schedule-board:view reports the days shown.
	 * @param {string} view - 'hour', 'day', 'week' or 'month'.
	 * @param {{date: string, clock: number|null}} moment - The day to show, and the clock to centre; null keeps the scroll.
	 * @returns {void}
	 */
	showView(view, moment) {
		if (moment.date && (view === 'hour' || !frameHolds(this.viewFrame(view), moment.date))) {
			this.state.value = moment.date;
		}
		this.state.view = view;
		/* Now rather than on the observers' later pass, so the scroll and the event read the new window. */
		this.syncView();
		this.revealMoment(moment);
		this.emit('schedule-board:view', this.viewDetail());
	}
	/**
	 * The view and the days it shows, as schedule-board:view reports them.
	 * @returns {{view: string, value: string, from: string, to: string}} `value` is the day the view is built around; `from` and `to` are the first and last day shown.
	 */
	viewDetail() {
		const bounds = this.timeWindow;
		return {
			view: this.viewMode(),
			value: bounds.anchor,
			from: bounds.from,
			to: lastDayOf(bounds),
		};
	}
	/**
	 * Step the dates shown by a day, a week or a month. The hour view only shows
	 * today, so from it a step opens the day view on the day before or after.
	 * @param {number} steps - Signed number of steps.
	 * @returns {void}
	 */
	stepRange(steps) {
		const view = this.viewMode();
		if (view === 'hour') {
			this.showView('day', {
				date: addIsoDays(this.hourDay || formatIsoDate(this.clockNow()), steps),
				clock: null,
			});
			return;
		}
		this.showView(view, {
			date: stepDay(view, this.anchorDay(), steps),
			clock: null,
		});
	}
	/* Today in the current view with the current minute centred. The hour view opens again at the current quarter hour. */
	showToday() {
		const now = this.clockNow();
		this.showView(this.viewMode(), {
			date: formatIsoDate(now),
			clock: minutesOfDay(now),
		});
	}
	handleViewPick(domEvent) {
		const view = domEvent.detail?.data?.value;
		if (!VIEWS.has(view) || view === this.viewMode()) {
			return;
		}
		this.showView(view, this.centreMoment());
	}
	handlePrevClick() {
		this.stepRange(-1);
	}
	/* The › arrow, and Tomorrow in the hour view after its last block. */
	handleNextClick() {
		this.stepRange(1);
	}
	/* The arrows are named by their step; the hour view steps by days. */
	stepUnit() {
		const view = this.viewMode();
		return view === 'week' || view === 'month' ? view : 'day';
	}
	prevTip() {
		return `Previous ${this.stepUnit()}`;
	}
	nextTip() {
		return `Next ${this.stepUnit()}`;
	}
	/**
	 * The canvas the scroller shows, in viewport x: after the sticky rail,
	 * before a vertical scrollbar.
	 * @returns {{left: number, right: number}} Visible span.
	 */
	visibleCanvas() {
		const scroller = this.refs.scroller;
		const box = scroller.getBoundingClientRect();
		return {
			left: this.refs.corner?.getBoundingClientRect().right ?? box.left,
			right: box.left + scroller.clientWidth,
		};
	}
	/* The middle of the canvas the scroller shows, in viewport x. */
	visibleCentre() {
		const canvas = this.visibleCanvas();
		return (canvas.left + canvas.right) / 2;
	}
	/**
	 * Where a minute on the window's axis is, in viewport x.
	 * @param {number} minute - Minutes on the window's axis.
	 * @param {{left: number, width: number}} strip - The time strip's box.
	 * @returns {number} Viewport x.
	 */
	axisX(minute, strip) {
		const bounds = this.timeWindow;
		return strip.left + ((timePercent(minute, bounds.start, bounds.span) / 100) * strip.width);
	}
	/**
	 * The moment in the middle of the canvas the scroller shows: its day and its
	 * clock. Without a canvas to measure, as in the hour view after its last
	 * block, it is the view's own day with no clock.
	 * @returns {{date: string, clock: number|null}} Moment.
	 */
	centreMoment() {
		const bounds = this.timeWindow;
		const scroller = this.refs.scroller;
		/*
		 * The scroll a reveal asked for may have been clamped. While it is still
		 * there, the moment under the middle is the one we aimed at, not the
		 * minute the clamp left in the middle.
		 */
		if (this.aimedMoment && scroller && Math.abs(scroller.scrollLeft - this.aimedScroll) < 1) {
			return this.aimedMoment;
		}
		const strip = this.refs.times?.getBoundingClientRect();
		if (!scroller || !(strip?.width > 0) || !(bounds.span > 0)) {
			return {
				date: bounds.anchor || this.anchorDay(),
				clock: null,
			};
		}
		const minute = minutesFromRatio((this.visibleCentre() - strip.left) / strip.width, bounds.start, bounds.span);
		const moment = dayAndClock(minute);
		return {
			date: bounds.from ? addIsoDays(bounds.from, moment.day) : this.anchorDay(),
			clock: moment.clock,
		};
	}
	/**
	 * Scroll the canvas so `moment` sits in the middle of the scroller, or as
	 * near as the canvas reaches. The canvas widths come from custom properties
	 * on the host, which syncBoard sets at once, so the new window measures
	 * straight away.
	 * @param {{date: string, clock: number|null}} moment - Moment to centre; no clock leaves the scroll alone.
	 * @returns {void}
	 */
	revealMoment(moment) {
		const scroller = this.refs.scroller;
		const bounds = this.timeWindow;
		const strip = this.refs.times?.getBoundingClientRect();
		if (!Number.isFinite(moment.clock)) {
			if (this.aimedMoment && moment.date) {
				this.aimedMoment = {
					date: moment.date,
					clock: this.aimedMoment.clock,
				};
			}
			return;
		}
		if (scroller && strip?.width > 0 && bounds.span > 0) {
			const minute = (dayOffset(moment.date, bounds) * MINUTES_PER_DAY) + moment.clock;
			scroller.scrollLeft += this.axisX(minute, strip) - this.visibleCentre();
		}
		this.aimedMoment = {
			date: moment.date,
			clock: moment.clock,
		};
		this.aimedScroll = scroller ? scroller.scrollLeft : 0;
	}
	findItem(id) {
		return findItem(this.state.items, id, this.dataKey());
	}
	handleEventSelect(domEvent) {
		if (this.dragSuppressSelect === true) {
			this.dragSuppressSelect = false;
			return;
		}
		const data = domEvent.detail?.data;
		const selected = data?.item;
		const entry = this.findItem(selected?.id) || selected;
		const id = entry?.id || '';
		const modifiers = {
			additive: data?.additive === true,
			range: data?.range === true,
		};
		this.selection.apply(id, modifiers, visibleKeys(this.state.lanes, this.dataKey()));
		this.stampSelection();
		this.syncEditor();
		this.emit('schedule-board:select', {
			item: entry,
			id,
			lane: entry?.[this.laneField()] || '',
			ids: this.selection.ids(),
			items: this.selection.items(this.state.items, this.dataKey()),
			additive: modifiers.additive,
			range: modifiers.range,
		});
	}
	selectedItems() {
		return this.selection.items(this.state.items, this.dataKey());
	}
	clearSelection() {
		this.selection.clear();
		this.stampSelection();
		this.syncEditor();
	}
	selectAll() {
		this.selection.selectAll(visibleKeys(this.state.lanes, this.dataKey()));
		this.stampSelection();
		this.syncEditor();
	}
	renderedLanes() {
		return this.findComponents('ui-schedule-lane') || [];
	}
	/*
	 * The lane under `clientY`, among the rows the scroller shows. A lane that has
	 * scrolled under the sticky time header, or out of the scroller, is not a target.
	 */
	laneAtPoint(clientY) {
		const scroller = this.refs.scroller?.getBoundingClientRect();
		const head = this.refs.head?.getBoundingClientRect();
		if (scroller && head && (clientY < head.bottom || clientY > scroller.bottom)) {
			return null;
		}
		const lanes = this.renderedLanes();
		const count = lanes.length;
		for (let index = 0; index < count; index += 1) {
			const lane = lanes[index];
			const box = lane.getBoundingClientRect();
			if (clientY >= box.top && clientY <= box.bottom) {
				return lane;
			}
		}
		return null;
	}
	/**
	 * The block on screen with this id: a master assignment, or a recurring
	 * clone that exists only in the lanes.
	 * @param {string} id - Block id.
	 * @returns {object|null} The lane item, or null when none is shown.
	 */
	laneItem(id) {
		const lanes = isArray(this.state.lanes) ? this.state.lanes : [];
		const count = lanes.length;
		for (let index = 0; index < count; index += 1) {
			const entry = findItem(lanes[index].items, id, this.dataKey());
			if (entry) {
				return entry;
			}
		}
		return null;
	}
	blockById(id) {
		return this.findItem(id) || this.laneItem(id);
	}
	/**
	 * Where the dragged block lands for a pointer position: the lane under the
	 * pointer, and the time under the block's LEADING EDGE (the pointer minus
	 * where the block was grabbed), snapped and kept inside the day. Every move,
	 * the ghost and the release read this one answer. A group lands where its
	 * block under the pointer does, as far as it fits (dragReach, dragLane).
	 * @param {{clientX: number, clientY: number}} pointer - Viewport point.
	 * @returns {{laneId: string, start: number}|null} Landing, or null off every lane.
	 */
	resolveLanding(pointer) {
		const lane = this.laneAtPoint(pointer.clientY);
		const minutes = lane?.minutesAt(pointer.clientX - this.drag.grabOffsetX);
		if (!Number.isFinite(minutes)) {
			return null;
		}
		const reach = this.dragReach();
		const laneId = this.dragLane(String(lane.state.id || ''));
		/* An hour on a week or month canvas is a few pixels wide, so there a drag moves a block by whole days. */
		if (this.scale.byDay) {
			return {
				laneId,
				start: snapDayStart(minutes, this.dragClock, reach.start, reach.end, this.dragDuration),
			};
		}
		return {
			laneId,
			start: snapStart(minutes, this.dragSnap(), reach.start, reach.end, this.dragDuration),
		};
	}
	/**
	 * The span the dragged block may land in on the window's axis: the window,
	 * for a block on its own. A group moves as one, so its block under the
	 * pointer goes only as far as keeps every block of the group in the window,
	 * whole days at a time in the week and month views. A group that already
	 * reaches past an edge stays where it is on that side rather than jumping in.
	 * @returns {{start: number, end: number}} The dragged block's earliest start and latest end.
	 */
	dragReach() {
		const bounds = this.timeWindow;
		const group = this.dragGroup;
		if (group.length === 0) {
			return bounds;
		}
		let first = Number.POSITIVE_INFINITY;
		let last = Number.NEGATIVE_INFINITY;
		const count = group.length;
		for (let index = 0; index < count; index += 1) {
			first = Math.min(first, group[index].start);
			last = Math.max(last, group[index].end);
		}
		let earlier = bounds.start - first;
		let later = bounds.end - last;
		if (this.scale.byDay) {
			earlier = Math.ceil(earlier / MINUTES_PER_DAY) * MINUTES_PER_DAY;
			later = Math.floor(later / MINUTES_PER_DAY) * MINUTES_PER_DAY;
		}
		return {
			start: this.dragOriginStart + Math.min(earlier, 0),
			end: this.dragOriginStart + this.dragDuration + Math.max(later, 0),
		};
	}
	/**
	 * The lane the dragged block lands in for the lane under the pointer. A group
	 * keeps its blocks' rows apart, so it moves only as many lanes as keep every
	 * block of it on the board.
	 * @param {string} laneId - Lane under the pointer.
	 * @returns {string} Landing lane.
	 */
	dragLane(laneId) {
		const group = this.dragGroup;
		const lanes = isArray(this.state.lanes) ? this.state.lanes : [];
		const home = laneIndex(lanes, this.dragOriginLane);
		if (group.length === 0 || home < 0) {
			return laneId;
		}
		let firstRow = home;
		let lastRow = home;
		const count = group.length;
		for (let index = 0; index < count; index += 1) {
			const row = laneIndex(lanes, group[index].lane);
			if (row >= 0) {
				firstRow = Math.min(firstRow, row);
				lastRow = Math.max(lastRow, row);
			}
		}
		const shift = Math.min(Math.max(laneIndex(lanes, laneId) - home, -firstRow), lanes.length - 1 - lastRow);
		return String(lanes[home + shift].id);
	}
	/* DragReorder's index is the snapped start; off every lane keeps the last one. */
	resolveDragIndex(pointer) {
		const landing = this.resolveLanding(pointer);
		if (!landing) {
			return this.drag.dragIndex;
		}
		this.dropLaneId = landing.laneId;
		return landing.start;
	}
	moveAssignment(fromStart, toStart) {
		const laneId = this.dropLaneId || this.dragOriginLane;
		const sameTime = toStart === fromStart;
		const sameLane = String(laneId) === String(this.pendingLane);
		if (sameTime && sameLane) {
			return false;
		}
		this.pendingStart = toStart;
		this.pendingLane = laneId;
		return true;
	}
	/**
	 * Show where a release would land the block now: a ghost slot in the target
	 * lane, and a chip above the dragged block with the time, the lane and, while
	 * the board's rules refuse that slot, the reason. DragReorder calls it every
	 * frame; the plan is only recomputed when the landing changes.
	 * @param {{row?: Element}} [info] - DragReorder frame info.
	 * @returns {void}
	 */
	paintLanding(info) {
		this.placeChip(info?.row);
		const key = `${this.pendingLane}|${this.pendingStart}`;
		if (key === this.ghostKey) {
			return;
		}
		this.ghostKey = key;
		const entry = this.blockById(this.dragItemId);
		if (!entry) {
			return;
		}
		const group = this.dragGroup;
		const landing = this.previewLanding(entry, this.pendingStart, this.pendingLane, group);
		const label = `${landing.time} · ${landing.lane}`;
		this.state.landing = {
			label: group.length > 0 ? `${label} · ${group.length} blocks` : label,
			reason: landing.plan.allowed ? '' : landing.plan.reason,
		};
	}
	/**
	 * Show where `entry` would land for a drop at `start` in `laneId`, and the
	 * group it carries with it: a ghost slot per block, red while the board's own
	 * rules refuse the drop. A pointer drag shows the result on its chip, a
	 * keyboard aim on the status line.
	 * @param {object} entry - The block.
	 * @param {number} start - Start on the window's axis.
	 * @param {string} laneId - Lane aimed at.
	 * @param {Array<object>} [group] - The blocks a pointer drag carries (carriedBlocks); empty for one block.
	 * @returns {{plan: object, time: string, lane: string}} The plan (landingPlan), the landing's time and its lane's label.
	 */
	previewLanding(entry, start, laneId, group = []) {
		const plan = this.landingPlan(entry, start, laneId, group, this.previewRules());
		this.showGhosts(landingSlots(plan));
		return {
			plan,
			time: this.spanLabel(plan.start, plan.end),
			lane: this.laneLabel(plan.to),
		};
	}
	laneLabel(laneId) {
		return findItem(this.state.lanes, laneId)?.label || laneId;
	}
	/**
	 * A landing's time as the chip shows it: the clock range, after the day's
	 * name in the views that move blocks between days.
	 * @param {number} start - Start on the window's axis.
	 * @param {number} end - End on the window's axis.
	 * @returns {string} Label.
	 */
	spanLabel(start, end) {
		const landing = dayAndClock(start);
		const clocks = `${formatTime(landing.clock)}–${formatTime(end - (landing.day * MINUTES_PER_DAY))}`;
		if (!this.scale.byDay) {
			return clocks;
		}
		return `${dayLabel(addIsoDays(this.timeWindow.from, landing.day), true)} · ${clocks}`;
	}
	/*
	 * Keep the landing chip just above the dragged block and inside the board,
	 * below the block when there is no room above. It moves every frame, so it is
	 * placed by style rather than through state.
	 */
	placeChip(row) {
		const chip = this.refs.chip;
		const frame = this.refs.frame;
		if (!chip || !frame || !row) {
			return;
		}
		const block = row.getBoundingClientRect();
		const bounds = frame.getBoundingClientRect();
		const gap = 6;
		const chipLeft = Math.min(Math.max(block.left - bounds.left, gap), bounds.width - chip.offsetWidth - gap);
		let chipTop = block.top - bounds.top - chip.offsetHeight - gap;
		if (chipTop < gap) {
			chipTop = block.bottom - bounds.top + gap;
		}
		chip.style.translate = `${chipLeft}px ${chipTop}px`;
	}
	landingLabel() {
		return this.state.landing?.label || '';
	}
	landingReason() {
		return this.state.landing?.reason || '';
	}
	landingRefused() {
		return Boolean(this.state.landing?.reason);
	}
	/**
	 * Give every rendered lane the ghosts of the slots aimed at it. A lane that
	 * had none and gets none is left alone, so a landing change repaints only
	 * the lanes it touches.
	 * @param {Array<{id: string, to: string, start: number, end: number, refused: boolean}>} slots - Landing slots; `to` names the lane.
	 * @returns {void}
	 */
	showGhosts(slots) {
		const lanes = this.renderedLanes();
		const count = lanes.length;
		for (let index = 0; index < count; index += 1) {
			const lane = lanes[index];
			const ghosts = ghostsFor(slots, String(lane.state.id));
			if (ghosts.length === 0 && !(lane.state.ghosts?.length > 0)) {
				continue;
			}
			lane.state.ghosts = ghosts;
		}
	}
	clearLanding() {
		this.ghostKey = '';
		this.showGhosts([]);
		this.state.landing = null;
	}
	/**
	 * The plan for a drop that lands `entry` at `startMinutes` in `laneId`: the
	 * group's (planGroup) while a drag carries one, else the block's own
	 * (planPlacement). The ghost asks it on every move with previewRules, and a
	 * release with moveRules.
	 * @param {object} entry - The dragged block.
	 * @param {number} startMinutes - Its snapped start.
	 * @param {string} laneId - Its landing lane.
	 * @param {Array<object>} group - The blocks the drag carries (carriedBlocks); empty for one block.
	 * @param {object} rules - Gate rules.
	 * @returns {object} Plan.
	 */
	landingPlan(entry, startMinutes, laneId, group, rules) {
		if (group.length > 0) {
			return this.planGroup(entry, group, startMinutes, laneId, rules);
		}
		return this.planPlacement(entry, startMinutes, laneId, rules);
	}
	/**
	 * Where `entry` lands for a drop at `startMinutes` in `laneId`, and whether
	 * it may. The placement verdict for one block: a keyboard drop and
	 * `reschedule()` ask it, and a pointer drag of one block. A block that
	 * holds its place (holdRefusal) is refused first; `push` ripples the lane;
	 * then the gate judges the move and every block the push would move.
	 * @param {object} entry - The block: a master assignment or a recurring clone.
	 * @param {number} startMinutes - Snapped start.
	 * @param {string} [laneId] - Destination lane; empty keeps the current one.
	 * @param {object} rules - Gate rules.
	 * @returns {{allowed: boolean, rule: string, reason: string, item: object, from: string, to: string, start: number, end: number, moves: Array|null, blockedBy: object|null}} Plan.
	 */
	planPlacement(entry, startMinutes, laneId, rules, spanMinutes) {
		const from = String(entry[this.laneField()] ?? '');
		const interval = numericInterval(entry, this.timeWindow);
		const kept = interval ? durationOf(interval) : 0;
		const span = Number.isFinite(spanMinutes) && spanMinutes > 0 ? spanMinutes : kept;
		const plan = {
			allowed: true,
			rule: '',
			reason: '',
			item: entry,
			from,
			to: String(laneId || from),
			start: startMinutes,
			end: startMinutes + span,
			moves: null,
			blockedBy: null,
		};
		const held = this.holdRefusal(entry);
		if (held) {
			return refusePlan(plan, held.rule, held.reason);
		}
		if (plan.end > endOfDay(plan.start)) {
			return refusePlan(plan, 'window', `${blockName(entry)} would run past the end of the day.`);
		}
		/* A resize names its own length. Push is for a move that keeps its length. */
		if (spanMinutes == null && this.placementMode() === 'push') {
			const ripple = rippleLane(laneItemsExcluding(this.state.lanes, plan.to, entry.id), entry, startMinutes, {
				windowEnd: this.timeWindow.end,
				frame: this.timeWindow,
			});
			if (!ripple.allowed) {
				return refusePlan(plan, ripple.rule, ripple.reason);
			}
			plan.start = ripple.start;
			plan.end = ripple.end;
			plan.moves = ripple.moves;
			/* The ripple lists the dropped block first; it takes its landing lane, and the blocks it pushes keep theirs. */
			plan.moves[0].to = plan.to;
		}
		const move = this.placementMove(plan);
		const lanes = this.wipLanes(move.date);
		const verdict = evaluateMove(move, rules, lanes);
		if (!verdict.allowed) {
			return refusePlan(plan, verdict.rule, verdict.reason);
		}
		const dayFull = this.dayWipRefusal(entry, move, rules, lanes);
		if (dayFull) {
			return refusePlan(plan, dayFull.rule, dayFull.reason);
		}
		return this.pushedRefusal(plan, rules, lanes) || plan;
	}
	/**
	 * Why a block holds its place wherever it would land: it repeats, it is
	 * locked, or the board's rules allow no move at all. planPlacement asks
	 * first, so the reason names the real obstacle, and a keyboard grab asks
	 * before it starts.
	 * @param {object} entry - The block.
	 * @returns {{rule: string, reason: string}|null} Refusal, or null while it may move.
	 */
	holdRefusal(entry) {
		if (isRecurring(entry)) {
			return {
				rule: 'recurrence',
				reason: `${blockName(entry)} repeats, so it can't move on its own.`,
			};
		}
		const lane = String(entry[this.laneField()] ?? '');
		/* A move that stays in its lane meets only the rules that hold the block itself. */
		const verdict = evaluateMove({
			id: String(entry.id ?? ''),
			item: entry,
			from: lane,
			to: lane,
			kind: 'reschedule',
		}, this.previewRules());
		if (verdict.allowed) {
			return null;
		}
		return {
			rule: verdict.rule,
			reason: verdict.rule === 'locked' ? `${blockName(entry)} is locked.` : verdict.reason,
		};
	}
	/**
	 * Every assignment on `date` bucketed by lane, finished ones and those outside
	 * the window included: a WIP cap counts jobs per resource per day in every
	 * view. Bucketing only, so the blocks on screen keep their tracks.
	 * @param {string} date - ISO day; empty counts every assignment.
	 * @returns {Array<{id: string, items: Array}>} Lanes the gate counts.
	 */
	wipLanes(date) {
		return groupIntoLanes(this.state.resources, dayAssignments(this.state.items, date), {
			laneField: this.laneField(),
		});
	}
	/**
	 * The gate counts WIP when a block changes lane. Here a cap counts per day,
	 * so a block moved to another day of its own lane joins that day's count.
	 * @param {object} entry - The block.
	 * @param {object} move - Its move (placementMove).
	 * @param {object} rules - Gate rules.
	 * @param {Array<object>} lanes - The landing day's lanes (wipLanes).
	 * @returns {object|null} Refusal, or null.
	 */
	dayWipRefusal(entry, move, rules, lanes) {
		const fromDay = String(entry.date || this.timeWindow.anchor || '');
		if (move.from !== move.to || move.date === fromDay) {
			return null;
		}
		return wipRefusal(rules.wipLimits, lanes, move.to);
	}
	/**
	 * The plan refused for the first block a push would move that the gate holds
	 * in place, or null when every pushed block may move.
	 * @param {object} plan - Allowed plan with its ripple `moves`.
	 * @param {object} rules - Gate rules.
	 * @param {Array<object>} lanes - The landing day's lanes (wipLanes).
	 * @returns {object|null} Refused plan, or null.
	 */
	pushedRefusal(plan, rules, lanes) {
		const moves = isArray(plan.moves) ? plan.moves : [];
		const count = moves.length;
		for (let index = 0; index < count; index += 1) {
			const pushed = moves[index].item;
			if (pushed === plan.item) {
				continue;
			}
			const lane = String(pushed[this.laneField()] ?? plan.to);
			const verdict = evaluateMove(this.axisMove(pushed, lane, lane, moves[index].start), rules, lanes);
			if (!verdict.allowed) {
				const reason = verdict.rule === 'locked' ? `This drop would push ${blockName(pushed)}, which is locked.` : verdict.reason;
				return refusePlan(plan, verdict.rule, reason, pushed);
			}
		}
		return null;
	}
	/**
	 * Where a dragged group lands when its block under the pointer, `entry`,
	 * lands at `startMinutes` in `laneId`, and whether it may. Every block moves
	 * as far in time and as many lanes as that one, so the group keeps its shape.
	 * The verdict is the whole group's (groupRefusal).
	 * @param {object} entry - The block under the pointer.
	 * @param {Array<{item: object, lane: string, start: number, end: number}>} group - The blocks the drag carries (carriedBlocks).
	 * @param {number} startMinutes - Where `entry` starts (resolveLanding).
	 * @param {string} laneId - Its lane.
	 * @param {object} rules - Gate rules.
	 * @returns {object} Plan, as planPlacement's for `entry`, whose `group` and `moves` both list every block's landing `{ item, from, to, origin, start, end }`. A refusal adds `failed`, the landing that refused.
	 */
	planGroup(entry, group, startMinutes, laneId, rules) {
		const lanes = isArray(this.state.lanes) ? this.state.lanes : [];
		const shift = startMinutes - this.dragOriginStart;
		const laneShift = laneIndex(lanes, laneId) - laneIndex(lanes, this.dragOriginLane);
		const landings = [];
		const count = group.length;
		for (let index = 0; index < count; index += 1) {
			const block = group[index];
			const lane = lanes[laneIndex(lanes, block.lane) + laneShift];
			landings.push({
				item: block.item,
				from: block.lane,
				to: lane ? String(lane.id) : block.lane,
				origin: block.start,
				start: block.start + shift,
				end: block.end + shift,
			});
		}
		const plan = {
			allowed: true,
			rule: '',
			reason: '',
			item: entry,
			from: this.dragOriginLane,
			to: String(laneId),
			start: startMinutes,
			end: startMinutes + this.dragDuration,
			moves: landings,
			group: landings,
			blockedBy: null,
		};
		return this.groupRefusal(plan, rules) || plan;
	}
	/**
	 * The group plan refused for its first obstacle, or null while every block
	 * may land. In order, so the reason names the real obstacle: a block that
	 * holds its place, one that would run past its day, one that would land on a
	 * block the group leaves behind in push placement, a full day, then the gate
	 * for each block, the host's veto last.
	 * @param {object} plan - Allowed group plan (planGroup).
	 * @param {object} rules - Gate rules.
	 * @returns {object|null} Refused plan, or null.
	 */
	groupRefusal(plan, rules) {
		const landings = plan.group;
		const count = landings.length;
		for (let index = 0; index < count; index += 1) {
			const held = this.holdRefusal(landings[index].item);
			if (held) {
				return refuseLanding(plan, landings[index], held.rule, held.reason);
			}
		}
		for (let index = 0; index < count; index += 1) {
			const landing = landings[index];
			if (landing.end > endOfDay(landing.start)) {
				return refuseLanding(plan, landing, 'window', `${blockName(landing.item)} would run past the end of the day.`);
			}
		}
		if (this.placementMode() === 'push') {
			const collision = this.groupCollision(landings);
			if (collision) {
				const reason = `Blocks moved together push nothing: ${blockName(collision.landing.item)} would overlap ${blockName(collision.other)}.`;
				return refuseLanding(plan, collision.landing, 'overlap', reason, collision.other);
			}
		}
		const full = this.groupWipRefusal(landings, rules);
		if (full) {
			return refuseLanding(plan, full.landing, full.verdict.rule, full.verdict.reason);
		}
		const moves = [];
		for (let index = 0; index < count; index += 1) {
			const landing = landings[index];
			moves.push(this.axisMove(landing.item, landing.from, landing.to, landing.start));
		}
		/* The caps were counted per day above; the gate counts lanes on one day only. */
		const verdict = evaluateBatch(moves, {
			...rules,
			wipLimits: null,
		});
		if (!verdict.allowed) {
			return refuseLanding(plan, landings[verdict.index] ?? null, verdict.rule, verdict.reason);
		}
		return null;
	}
	/**
	 * The first block a group would land on that it does not carry, with the
	 * landing that meets it, or null. Recurring copies count.
	 * @param {Array<object>} landings - The group's landings (planGroup).
	 * @returns {{landing: object, other: object}|null} Collision, or null.
	 */
	groupCollision(landings) {
		const carried = new Set();
		const count = landings.length;
		for (let index = 0; index < count; index += 1) {
			carried.add(String(landings[index].item.id ?? ''));
		}
		for (let index = 0; index < count; index += 1) {
			const landing = landings[index];
			const others = findItem(this.state.lanes, landing.to)?.items;
			const otherCount = isArray(others) ? others.length : 0;
			for (let otherIndex = 0; otherIndex < otherCount; otherIndex += 1) {
				const other = others[otherIndex];
				if (!carried.has(String(other.id ?? '')) && overlaps(landing, numericInterval(other, this.timeWindow))) {
					return {
						landing,
						other,
					};
				}
			}
		}
		return null;
	}
	/**
	 * The first landing a WIP cap refuses, with the refusal, or null. A cap
	 * counts a resource's jobs per day. Every block of the group leaves its day
	 * before any lands, so one may take the place another leaves, and blocks that
	 * land on one day count one after another. A block that keeps its lane and
	 * its day changes no count.
	 * @param {Array<object>} landings - The group's landings (planGroup).
	 * @param {object} rules - Gate rules.
	 * @returns {{landing: object, verdict: object}|null} The refused landing and its verdict, or null.
	 */
	groupWipRefusal(landings, rules) {
		if (rules.wipLimits == null) {
			return null;
		}
		const days = new Map();
		const arrivals = [];
		const count = landings.length;
		for (let index = 0; index < count; index += 1) {
			const landing = landings[index];
			const leaving = this.axisMove(landing.item, landing.from, landing.from, landing.origin);
			const arriving = this.axisMove(landing.item, landing.from, landing.to, landing.start);
			if (arriving.date === leaving.date && landing.to === landing.from) {
				continue;
			}
			dropFromLane(this.dayLanes(days, leaving.date), landing.from, leaving.id);
			arrivals.push({
				landing,
				date: arriving.date,
			});
		}
		const arrivalCount = arrivals.length;
		for (let index = 0; index < arrivalCount; index += 1) {
			const arrival = arrivals[index];
			const lanes = this.dayLanes(days, arrival.date);
			const verdict = wipRefusal(rules.wipLimits, lanes, arrival.landing.to);
			if (verdict) {
				return {
					landing: arrival.landing,
					verdict,
				};
			}
			findItem(lanes, arrival.landing.to)?.items.push(arrival.landing.item);
		}
		return null;
	}
	/**
	 * One day's counted lanes (wipLanes), built once per check: `days` keeps
	 * each day's copy, so the blocks taken out of it and put in stay counted.
	 * @param {Map<string, Array<object>>} days - Lanes by ISO day.
	 * @param {string} date - ISO day.
	 * @returns {Array<{id: string, items: Array}>} That day's lanes.
	 */
	dayLanes(days, date) {
		if (!days.has(date)) {
			days.set(date, this.wipLanes(date));
		}
		return days.get(date);
	}
	/**
	 * The gate's move for a plan; also the `schedule-board:refused` payload.
	 * @param {object} plan - Placement plan, or one landing of a group plan.
	 * @returns {{id: string, item: object, from: string, to: string, date: string, start: number, kind: string}} Move.
	 */
	placementMove(plan) {
		return this.axisMove(plan.item, plan.from, plan.to, plan.start);
	}
	/**
	 * A move as hosts see it, whatever the view: the day it lands on and its
	 * start in minutes of that day.
	 * @param {object} item - The block.
	 * @param {string} from - Lane it leaves.
	 * @param {string} to - Lane it lands in.
	 * @param {number} startMinutes - Start on the window's axis.
	 * @returns {{id: string, item: object, from: string, to: string, date: string, start: number, kind: string}} Move.
	 */
	axisMove(item, from, to, startMinutes) {
		const landing = dayAndClock(startMinutes);
		const first = this.timeWindow.from;
		return {
			id: String(item.id ?? ''),
			item,
			from,
			to,
			date: first ? addIsoDays(first, landing.day) : String(item.date || ''),
			start: landing.clock,
			kind: 'reschedule',
		};
	}
	/**
	 * Say why a placement did not land: the status line for the reader and
	 * `schedule-board:refused` for the host. The payload names the block that
	 * refused, and `ids` every block the drop would have moved.
	 * @param {object} plan - Refused plan.
	 * @returns {void}
	 */
	announceRefusal(plan) {
		this.announce(plan.reason, true);
		this.emit('schedule-board:refused', {
			...this.placementMove(plan.failed ?? plan),
			ids: landingIds(plan),
			rule: plan.rule,
			reason: plan.reason,
			blockedBy: plan.blockedBy,
		});
	}
	/**
	 * Place one block through planPlacement, as `reschedule()` and a keyboard
	 * drop do. Callers commit history after a true return.
	 * @param {object} entry - The block being placed.
	 * @param {number} startMinutes - Snapped or programmatic start.
	 * @param {string} [resourceId] - Dest lane; omitted keeps the current one.
	 * @returns {boolean} Whether the items were mutated.
	 */
	placeAssignment(entry, startMinutes, resourceId) {
		return this.applyPlan(this.planPlacement(entry, startMinutes, resourceId, this.moveRules()));
	}
	/**
	 * Carry out a plan: every block it moves, under one history entry. A refused
	 * plan changes nothing and announces itself. Callers commit history after a
	 * true return.
	 * @param {object} plan - Plan from planPlacement or planGroup.
	 * @returns {boolean} Whether the items were mutated.
	 */
	applyPlan(plan) {
		if (!plan.allowed) {
			this.announceRefusal(plan);
			return false;
		}
		this.history.begin(this.state.items, this.trackedFields());
		if (typeof plan.label === 'string') {
			plan.item.label = plan.label;
		}
		if (plan.moves) {
			this.applyMoves(plan.moves);
		} else {
			applyReschedule(plan.item, plan.start, plan.to, this.laneField(), this.timeWindow, plan.end - plan.start);
		}
		this.stateBus?.notify('items');
		this.syncBoard();
		return true;
	}
	/**
	 * Write each move's start, and its lane where it names one. A block a push
	 * moves names none and keeps its lane field as it was.
	 * @param {Array<{item: object, start: number, to?: string}>} moves - A plan's moves.
	 * @returns {void}
	 */
	applyMoves(moves) {
		const laneField = this.laneField();
		const count = moves.length;
		for (let index = 0; index < count; index += 1) {
			const move = moves[index];
			applyReschedule(move.item, move.start, move.to, laneField, this.timeWindow);
		}
	}
	commitDrag() {
		/* The click that ends a drag must still be swallowed even when the gate
		   refused it, or a refused drop opens the block's detail on release. */
		this.dragSuppressSelect = true;
		const row = this.dropRow;
		this.dropRow = null;
		const group = this.dragGroup;
		this.dragGroup = [];
		const entry = this.blockById(this.dragItemId);
		const backAtOrigin = this.pendingStart === this.dragOriginStart && this.pendingLane === this.dragOriginLane;
		if (!entry || backAtOrigin) {
			return;
		}
		const plan = this.landingPlan(entry, this.pendingStart, this.pendingLane, group, this.moveRules());
		if (!this.applyPlan(plan)) {
			this.shakeBlock(row);
			return;
		}
		this.commitMove({
			id: this.dragItemId,
			to: this.pendingLane || '',
			kind: 'reschedule',
			ids: landingIds(plan),
		});
	}
	/*
	 * A refused block shakes as it glides home. The glide starts in the frame
	 * after the drop (settleLanding) and cancels any motion already running on a
	 * block it moves, so the shake waits for it. The glide animates `transform`
	 * and the shake `translate`, so both run.
	 */
	async shakeBlock(row) {
		await this.landed;
		if (!row?.isConnected) {
			return;
		}
		await this.animateIn({
			target: row,
			className: 'is-refused',
		});
	}
	// Every block the lanes paint: a drop moves the blocks it pushes and carries as well as its own.
	paintedBlocks() {
		const blocks = [];
		const lanes = this.renderedLanes();
		const laneCount = lanes.length;
		for (let laneSlot = 0; laneSlot < laneCount; laneSlot += 1) {
			const lane = lanes[laneSlot];
			const items = lane.state.items;
			const count = isArray(items) ? items.length : 0;
			for (let index = 0; index < count; index += 1) {
				const node = lane.eventFor(items[index]?.id);
				if (node) {
					blocks.push(node);
				}
			}
		}
		return blocks;
	}
	/**
	 * Glide every block from the box the drop held, in the frame after the drop,
	 * once the new times are laid out: the dropped block from the pointer into
	 * its landing, the blocks it pushed or carried from where they stood, and a
	 * refused block home. A block dropped into another lane is painted anew
	 * there and lands from the box the dragged block showed.
	 * @param {Map<Element, DOMRect>} first - The boxes handleDragEnd held.
	 * @returns {Promise<void>} Settles once the glide has started.
	 */
	async settleLanding(first) {
		await this.nextFrame();
		playLanding(this, this.paintedBlocks(), first, {
			keyOf: landingBlockKey,
		});
	}
	handleDragEnd(info) {
		// Held while the dragged block is at the pointer, before the drop moves any block.
		this.landed = this.settleLanding(holdLanding(this, this.paintedBlocks()));
		this.clearLanding();
		if (!info) {
			return;
		}
		if (info.cancelled === true) {
			this.pendingStart = 0;
			this.pendingLane = '';
			this.dropLaneId = '';
			this.dragGroup = [];
			this.dragSuppressSelect = true;
			return;
		}
		this.dropRow = info.row ?? null;
		/* The release lands where the pointer is now; off every lane keeps the last landing. */
		const landing = this.resolveLanding(info);
		if (landing) {
			this.pendingStart = landing.start;
			this.pendingLane = landing.laneId;
		}
		/* A drag that never moved commits nothing, so nothing reads its group after this. */
		if (info.dirty !== true) {
			this.dragGroup = [];
		}
	}
	handleDragBegin(domEvent) {
		if (this.drag.active) {
			return;
		}
		/*
		 * A press starts afresh. A drop into another lane paints its block there
		 * anew, so no click follows that release to use up the suppression.
		 */
		this.dragSuppressSelect = false;
		const data = domEvent.detail?.data;
		if (!data?.id) {
			return;
		}
		const interval = numericInterval(this.blockById(data.id), this.timeWindow);
		if (!interval) {
			return;
		}
		this.releaseBlockGrab();
		/* Cleared first, so the same refusal twice is announced twice. */
		this.announce('');
		this.dragItemId = String(data.id);
		this.dragOriginLane = String(interval.item[this.laneField()] || '');
		this.dragOriginStart = interval.start;
		this.dragDuration = durationOf(interval);
		this.dragClock = dayAndClock(interval.start).clock;
		this.dropLaneId = this.dragOriginLane;
		this.dropRow = null;
		this.pendingStart = interval.start;
		this.pendingLane = this.dragOriginLane;
		this.ghostKey = '';
		this.dragGroup = this.carriedBlocks(interval.item);
		const row = domEvent.detail?.source;
		this.drag.edgeScroll = this.refs.scroller || true;
		this.drag.start(domEvent, interval.start, row);
	}
	/**
	 * The blocks a drag of `entry` carries (`BoardSelection.carried`), each with
	 * its lane and its minutes on the window's axis: every selected block the
	 * lanes show, in master order, while `entry` is one of two or more. Empty
	 * when `entry` moves alone. A selected block without a valid time has no
	 * place to move from and stays behind.
	 * @param {object} entry - The block under the pointer.
	 * @returns {Array<{item: object, lane: string, start: number, end: number}>} The group, or an empty list.
	 */
	carriedBlocks(entry) {
		const dataKey = this.dataKey();
		const carried = this.selection.carried(entry, this.state.items, dataKey, visibleKeys(this.state.lanes, dataKey));
		const blocks = [];
		if (carried.length < 2) {
			return blocks;
		}
		const laneField = this.laneField();
		const count = carried.length;
		for (let index = 0; index < count; index += 1) {
			const interval = numericInterval(carried[index], this.timeWindow);
			if (interval) {
				blocks.push({
					item: interval.item,
					lane: String(interval.item[laneField] || ''),
					start: interval.start,
					end: interval.end,
				});
			}
		}
		return blocks.length < 2 ? [] : blocks;
	}
	/**
	 * Move a block in code. Nothing snaps: the caller already chose the minute.
	 * @param {string} id - Block id.
	 * @param {number} startMinutes - Start in minutes of the day.
	 * @param {string} [resourceId] - Destination lane; omitted keeps the current one.
	 * @param {string} [date] - ISO day to land on; omitted keeps the block's own day.
	 * @returns {boolean} Whether it landed.
	 */
	reschedule(id, startMinutes, resourceId, date) {
		const entry = this.findItem(id);
		if (!entry) {
			return false;
		}
		const laneField = this.laneField();
		const start = (dayOffset(date || entry.date, this.timeWindow) * MINUTES_PER_DAY) + startMinutes;
		if (!this.placeAssignment(entry, start, resourceId)) {
			return false;
		}
		this.commitMove({
			id: String(id),
			to: String(resourceId || entry[laneField] || ''),
			kind: 'reschedule',
			ids: [String(id)],
		});
		return true;
	}
	/**
	 * The span an edge drag makes: the other edge stays, the dragged edge snaps,
	 * and the block stays on its own day at least one snap long.
	 * @param {string} edge - 'start' or 'end'.
	 * @param {number} minute - Unsnapped minute on the window's axis.
	 * @param {number} originStart - The block's start before the drag.
	 * @param {number} originEnd - The block's end before the drag.
	 * @returns {{start: number, end: number}} Snapped span.
	 */
	edgeSpan(edge, minute, originStart, originEnd) {
		const snap = this.dragSnap();
		const dayEnd = endOfDay(originStart);
		const dayStart = dayEnd - MINUTES_PER_DAY;
		if (edge === 'start') {
			return {
				start: snapStart(minute, snap, dayStart, originEnd, snap),
				end: originEnd,
			};
		}
		return {
			start: originStart,
			end: snapStart(minute, snap, originStart + snap, dayEnd, 0),
		};
	}
	/**
	 * Change one edge of a block. `clockMinutes` is minutes from midnight of the
	 * block's own day. Nothing else moves. A locked or repeating block is refused.
	 * @param {string} id - Block id.
	 * @param {string} edge - 'start' or 'end'.
	 * @param {number} clockMinutes - The edge's new clock.
	 * @returns {boolean} Whether it landed.
	 */
	resizeBlock(id, edge, clockMinutes) {
		const entry = this.findItem(id);
		const interval = entry ? numericInterval(entry, this.timeWindow) : null;
		if (!interval || (edge !== 'start' && edge !== 'end')) {
			return false;
		}
		const day = dayAndClock(interval.start).day;
		const mark = (day * MINUTES_PER_DAY) + clockMinutes;
		const span = this.edgeSpan(edge, mark, interval.start, interval.end);
		if (span.start === interval.start && span.end === interval.end) {
			return false;
		}
		const lane = String(entry[this.laneField()] || '');
		const plan = this.planPlacement(entry, span.start, lane, this.moveRules(), span.end - span.start);
		if (!this.applyPlan(plan)) {
			return false;
		}
		this.commitMove({
			id: String(id),
			to: lane,
			kind: 'resize',
			ids: [String(id)],
		});
		return true;
	}
	/**
	 * Write the one selected job. `patch` is `{ label, start, end }` in clocks.
	 * A board with any other selection changes nothing.
	 * @param {{label?: string, start?: string, end?: string}} patch - Fields to write.
	 * @returns {boolean} Whether it landed.
	 */
	editSelection(patch) {
		const selected = this.selectedItems();
		if (selected.length !== 1 || !patch) {
			return false;
		}
		const entry = this.findItem(selected[0].id) || selected[0];
		const interval = numericInterval(entry, this.timeWindow);
		if (!interval) {
			return false;
		}
		const startClock = parseTime(patch.start ?? entry.start);
		const endClock = parseTime(patch.end ?? entry.end);
		if (!Number.isFinite(startClock) || !Number.isFinite(endClock) || endClock <= startClock) {
			this.announce('The job needs a start before its end.', true);
			return false;
		}
		const day = dayAndClock(interval.start).day;
		const start = (day * MINUTES_PER_DAY) + startClock;
		const span = endClock - startClock;
		const label = patch.label == null ? String(entry.label || '') : String(patch.label);
		if (label === String(entry.label || '') && start === interval.start && start + span === interval.end) {
			return false;
		}
		const lane = String(entry[this.laneField()] || '');
		const plan = this.planPlacement(entry, start, lane, this.moveRules(), span);
		plan.label = label;
		if (!this.applyPlan(plan)) {
			return false;
		}
		this.commitMove({
			id: String(entry.id ?? ''),
			to: lane,
			kind: 'edit',
			ids: [String(entry.id ?? '')],
		});
		this.assignState({
			editorLabel: entry.label || '',
			editorStart: entry.start || '',
			editorEnd: entry.end || '',
		});
		return true;
	}
	/* Each resource row offers a plus while showAdd is on. */
	stampLaneAdd() {
		const lanes = isArray(this.state.lanes) ? this.state.lanes : [];
		const show = this.state.showAdd !== false;
		const count = lanes.length;
		for (let index = 0; index < count; index += 1) {
			lanes[index].showAdd = show;
		}
	}
	/**
	 * Add a one-hour job on a resource, on the day the board is on, from `start`.
	 * The new job is selected. Undo removes it.
	 * @param {string} resourceId - Lane id.
	 * @returns {object|null} The new job, or null when the lane is blank.
	 */
	addJob(resourceId) {
		const lane = String(resourceId || '');
		if (!lane) {
			return null;
		}
		const startClock = parseTime(this.state.start);
		const start = Number.isFinite(startClock) ? startClock : 9 * 60;
		const end = Math.min(start + 60, MINUTES_PER_DAY);
		const id = `job-${this.jobSerial}`;
		this.jobSerial += 1;
		const item = {
			id,
			label: 'New job',
			[this.laneField()]: lane,
			date: this.anchorDay(),
			start: formatTime(start),
			end: formatTime(end === start ? start + 60 : end),
		};
		this.history.begin(this.state.items, this.trackedFields());
		this.state.items.push(item);
		this.stateBus?.notify('items');
		this.syncBoard();
		this.selection.apply(id, {}, visibleKeys(this.state.lanes, this.dataKey()));
		this.stampSelection();
		this.syncEditor();
		this.commitMove({
			id,
			to: lane,
			kind: 'add',
			ids: [id],
		});
		return item;
	}
	handleLaneAdd(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (id) {
			this.addJob(id);
		}
	}
	/* The editor follows a single selection and hides for any other. */
	syncEditor() {
		const selected = this.selectedItems();
		if (selected.length !== 1) {
			this.state.editorId = '';
			return;
		}
		const entry = selected[0];
		const id = String(entry.id ?? '');
		if (id === this.state.editorId) {
			return;
		}
		this.assignState({
			editorId: id,
			editorLabel: entry.label || '',
			editorStart: entry.start || '',
			editorEnd: entry.end || '',
		});
	}
	handleEditorLabel(domEvent) {
		this.state.editorLabel = domEvent.detail?.data?.value ?? '';
	}
	handleEditorStart(domEvent) {
		this.state.editorStart = domEvent.detail?.data?.value ?? '';
	}
	handleEditorEnd(domEvent) {
		this.state.editorEnd = domEvent.detail?.data?.value ?? '';
	}
	handleEditorApply() {
		this.editSelection({
			label: this.state.editorLabel,
			start: this.state.editorStart,
			end: this.state.editorEnd,
		});
	}
	handleResize(domEvent) {
		const data = domEvent.detail?.data;
		if (!data?.id) {
			return;
		}
		if (data.phase === 'begin') {
			this.beginResize(data);
			return;
		}
		if (data.phase === 'move') {
			this.paintResize(data);
			return;
		}
		if (data.phase === 'end') {
			this.commitResize(data);
			return;
		}
		this.resizeId = '';
		this.clearLanding();
	}
	beginResize(data) {
		this.clearLanding();
		this.resizeId = '';
		const entry = this.blockById(data.id);
		const interval = numericInterval(entry, this.timeWindow);
		if (!entry || !interval) {
			return;
		}
		const held = this.holdRefusal(entry);
		if (held) {
			this.announce(held.reason, true);
			return;
		}
		this.resizeId = String(data.id);
		this.resizeEdge = data.edge === 'start' ? 'start' : 'end';
		this.resizeOriginStart = interval.start;
		this.resizeOriginEnd = interval.end;
	}
	paintResize(data) {
		if (!this.resizeId || String(data.id) !== this.resizeId) {
			return;
		}
		const entry = this.blockById(this.resizeId);
		const laneId = String(entry?.[this.laneField()] || '');
		const minute = this.renderedLane(laneId)?.minutesAt(data.clientX);
		if (!Number.isFinite(minute)) {
			return;
		}
		const span = this.edgeSpan(this.resizeEdge, minute, this.resizeOriginStart, this.resizeOriginEnd);
		const plan = this.planPlacement(entry, span.start, laneId, this.previewRules(), span.end - span.start);
		this.showGhosts([
			{
				id: this.resizeId,
				to: plan.to,
				start: plan.start,
				end: plan.end,
				refused: plan.allowed !== true,
			},
		]);
		this.state.landing = {
			label: this.spanLabel(plan.start, plan.end),
			reason: plan.allowed ? '' : plan.reason,
		};
	}
	commitResize(data) {
		const id = this.resizeId;
		const edge = this.resizeEdge;
		const originStart = this.resizeOriginStart;
		const originEnd = this.resizeOriginEnd;
		this.resizeId = '';
		this.resizeEdge = '';
		this.clearLanding();
		if (!id) {
			return;
		}
		const entry = this.blockById(id);
		const laneId = String(entry?.[this.laneField()] || '');
		const minute = this.renderedLane(laneId)?.minutesAt(data.clientX);
		if (!Number.isFinite(minute)) {
			return;
		}
		const span = this.edgeSpan(edge, minute, originStart, originEnd);
		const clock = dayAndClock(edge === 'start' ? span.start : span.end).clock;
		this.resizeBlock(id, edge, clock);
	}
	/**
	 * Put a sentence on the status line under the board, which a screen reader
	 * reads out.
	 * @param {string} text - Sentence; empty clears the line.
	 * @param {boolean} [refused] - Whether it says why something was refused.
	 * @returns {void}
	 */
	announce(text, refused = false) {
		this.state.notice = text || '';
		this.state.noticeRefused = refused === true;
	}
	renderedLane(laneId) {
		const needle = String(laneId);
		const lanes = this.renderedLanes();
		const count = lanes.length;
		for (let index = 0; index < count; index += 1) {
			if (String(lanes[index].state.id) === needle) {
				return lanes[index];
			}
		}
		return null;
	}
	/**
	 * The painted event of a block, in whichever lane shows it.
	 * @param {*} id - Block id, as the lanes key their events.
	 * @returns {Element|null} Its ui-scheduler-event, or null when none is painted.
	 */
	paintedBlock(id) {
		const lanes = this.renderedLanes();
		const count = lanes.length;
		for (let index = 0; index < count; index += 1) {
			const node = lanes[index].eventFor(id);
			if (node) {
				return node;
			}
		}
		return null;
	}
	/**
	 * A key on a block. The board cancels only the keys it acts on, so only
	 * those lose their default: an unclaimed Enter still clicks the block and an
	 * unclaimed arrow still scrolls the lanes. A chord with Ctrl, Cmd or Alt is
	 * never the board's.
	 * @param {CustomEvent} domEvent - scheduler-event:key.
	 * @returns {void}
	 */
	handleEventKey(domEvent) {
		/* A key starts afresh too, so the click Enter makes is not taken for a drop's (handleDragBegin). */
		this.dragSuppressSelect = false;
		const data = domEvent.detail?.data;
		if (data?.id == null || data.id === '' || data.additive === true || data.alt === true) {
			return;
		}
		if (this.actOnKey(data)) {
			domEvent.preventDefault();
		}
	}
	/**
	 * Act on a block key. Space grabs the block, or drops the one grabbed; held
	 * down, Space and Enter repeat only their claim. While a block is grabbed the
	 * arrows aim it, Enter drops it and Escape cancels it. Escape with nothing
	 * grabbed clears the selection. Shift with Space or an arrow is left to the
	 * browser.
	 * @param {{id: *, key: string, range: boolean, repeat: boolean}} data - The key as the event reports it.
	 * @returns {boolean} Whether the key was the board's.
	 */
	actOnKey(data) {
		const aim = AIM_STEPS.get(data.key);
		if (aim) {
			if (!this.blockGrab.active() || data.range === true) {
				return false;
			}
			this.aimBlockGrab(aim.lane, aim.time);
			return true;
		}
		switch (data.key) {
			case ' ': {
				if (data.range === true) {
					return false;
				}
				if (data.repeat !== true) {
					this.blockGrab.toggle(data.id);
				}
				return true;
			}
			case 'Enter': {
				if (data.repeat === true) {
					return true;
				}
				if (!this.blockGrab.active()) {
					return false;
				}
				this.blockGrab.drop();
				return true;
			}
			case 'Escape': {
				if (this.blockGrab.active() === true) {
					return false;
				}
				if (this.selection.size === 0) {
					return false;
				}
				this.clearSelection();
				return true;
			}
			default: {
				return false;
			}
		}
	}
	/**
	 * The keyboard grab of a block (blockGrab's begin). A block that holds its
	 * place says why and is not grabbed. The session's minutes are on the axis
	 * of the window it starts in, which it keeps.
	 * @param {*} id - Block id, as the event reports it.
	 * @returns {object|null} The session, or null.
	 */
	beginBlockGrab(id) {
		const entry = this.blockById(id);
		const interval = numericInterval(entry, this.timeWindow);
		if (!interval || this.drag.active) {
			return null;
		}
		const held = this.holdRefusal(entry);
		if (held) {
			this.announce(held.reason, true);
			return null;
		}
		const lane = String(entry[this.laneField()] ?? '');
		this.announce(`Grabbed ${blockName(entry)}. Arrow keys choose a slot, Space drops, Escape cancels.`);
		return {
			id,
			frame: this.timeWindow,
			fromLane: lane,
			fromStart: interval.start,
			destLane: lane,
			destStart: interval.start,
			clock: dayAndClock(interval.start).clock,
			duration: durationOf(interval),
		};
	}
	/**
	 * Paint a keyboard grab: the dashed ring on its block and the ghost where it
	 * is aimed; null clears both. Nothing is announced here, so the reason a
	 * refused drop gave stays on the status line when the grab is painted again.
	 * @param {object|null} grab - blockGrab's session.
	 * @returns {{plan: object, time: string, lane: string}|null} The landing shown (previewLanding), or null.
	 */
	paintBlockGrab(grab) {
		this.markGrabbedBlock(grab ? grab.id : null);
		const entry = grab ? this.blockById(grab.id) : null;
		if (!entry) {
			this.clearLanding();
			return null;
		}
		return this.previewLanding(entry, grab.destStart, grab.destLane);
	}
	markGrabbedBlock(id) {
		this.grabbedBlock?.toggleAttribute('data-grabbed', false);
		this.grabbedBlock = id == null ? null : this.paintedBlock(id);
		this.grabbedBlock?.toggleAttribute('data-grabbed', true);
	}
	/**
	 * Drop a keyboard grab (blockGrab's place). A drop where the block started
	 * moves nothing. A refused drop says why, shakes the block and keeps the
	 * grab for another aim. A block that held focus keeps it after it lands.
	 * @param {object} grab - blockGrab's session.
	 * @returns {boolean} Whether the grab is over.
	 */
	placeBlockGrab(grab) {
		const entry = this.blockById(grab.id);
		if (!entry || (grab.destStart === grab.fromStart && grab.destLane === grab.fromLane)) {
			this.announce(MOVE_WORDS.moveCancelled);
			return true;
		}
		const node = this.paintedBlock(grab.id);
		const focused = holdsFocus(node);
		if (!this.placeAssignment(entry, grab.destStart, grab.destLane)) {
			this.shakeBlock(node);
			return false;
		}
		this.commitMove({
			id: String(grab.id),
			to: grab.destLane,
			kind: 'reschedule',
			ids: [String(grab.id)],
		});
		const landed = numericInterval(entry, this.timeWindow);
		this.announce(`Moved ${blockName(entry)} to ${this.spanLabel(landed.start, landed.end)} on ${this.laneLabel(grab.destLane)}.`);
		if (focused) {
			this.refocusBlock(grab.destLane, grab.id);
		}
		return true;
	}
	/**
	 * Aim the grabbed block one step: a lane up or down, or a step earlier or
	 * later. The landing is shown, scrolled into view and read out.
	 * @param {number} laneDelta - Lanes to move, -1, 0 or 1.
	 * @param {number} timeDelta - Steps to move, -1, 0 or 1.
	 * @returns {void}
	 */
	aimBlockGrab(laneDelta, timeDelta) {
		const grab = this.blockGrab.session;
		if (laneDelta !== 0) {
			grab.destLane = this.adjacentLaneId(grab.destLane, laneDelta);
		}
		if (timeDelta !== 0) {
			grab.destStart = this.steppedStart(grab, timeDelta);
		}
		const landing = this.paintBlockGrab(grab);
		if (!landing) {
			return;
		}
		this.revealLanding(landing.plan);
		const reason = landing.plan.allowed ? '' : ` ${landing.plan.reason}`;
		this.announce(`Drop at ${landing.time} on ${landing.lane}.${reason}`, !landing.plan.allowed);
	}
	/**
	 * A grab's start one step on, inside the window: the next snap line in the
	 * hour and day views, and the same time a day on in the week and month views.
	 * @param {object} grab - blockGrab's session.
	 * @param {number} direction - 1 for later, -1 for earlier.
	 * @returns {number} Start on the window's axis.
	 */
	steppedStart(grab, direction) {
		const bounds = this.timeWindow;
		if (this.scale.byDay) {
			return snapDayStart(grab.destStart + (direction * MINUTES_PER_DAY), grab.clock, bounds.start, bounds.end, grab.duration);
		}
		const snap = this.dragSnap();
		return snapStart(nextGridLine(grab.destStart, direction, snap), snap, bounds.start, bounds.end, grab.duration);
	}
	/**
	 * The lane `delta` rows from `laneId`, stopping at the first and last lane.
	 * @param {string} laneId - Lane aimed at now.
	 * @param {number} delta - Rows to move.
	 * @returns {string} Lane id.
	 */
	adjacentLaneId(laneId, delta) {
		const lanes = isArray(this.state.lanes) ? this.state.lanes : [];
		const count = lanes.length;
		if (count === 0) {
			return laneId;
		}
		const current = Math.max(laneIndex(lanes, laneId), 0);
		return String(lanes[Math.min(Math.max(current + delta, 0), count - 1)].id);
	}
	/**
	 * Scroll the least that shows a landing: its time right of the sticky rail
	 * and its lane below the sticky time header. A pointer drag scrolls at the
	 * edges instead. The ghost paints a frame later, so the slot is placed by the
	 * axis rather than measured.
	 * @param {{to: string, start: number, end: number}} plan - Landing (planPlacement).
	 * @returns {void}
	 */
	revealLanding(plan) {
		const scroller = this.refs.scroller;
		const strip = this.refs.times?.getBoundingClientRect();
		if (!scroller || !(strip?.width > 0) || !(this.timeWindow.span > 0)) {
			return;
		}
		const canvas = this.visibleCanvas();
		const left = this.axisX(plan.start, strip);
		/* A short block still paints the view's shortest extent. */
		const right = this.axisX(Math.max(plan.end, plan.start + this.scale.minSpan), strip);
		if (left < canvas.left) {
			scroller.scrollLeft -= canvas.left - left;
		} else if (right > canvas.right) {
			/* A slot wider than the view keeps its start in sight. */
			scroller.scrollLeft += Math.min(right - canvas.right, left - canvas.left);
		}
		const lane = this.renderedLane(plan.to)?.getBoundingClientRect();
		const head = this.refs.head?.getBoundingClientRect();
		if (!lane || !head) {
			return;
		}
		const bottom = scroller.getBoundingClientRect().top + scroller.clientHeight;
		if (lane.top < head.bottom) {
			scroller.scrollTop -= head.bottom - lane.top;
		} else if (lane.bottom > bottom) {
			scroller.scrollTop += Math.min(lane.bottom - bottom, lane.top - head.bottom);
		}
	}
	/*
	 * A grab is aimed inside the window it started in. A change to that window
	 * (a view, a date, the day's first or last minute, the hour view opened
	 * again) or an edit that takes the block off the lanes cancels the grab;
	 * anything else paints it again on the new lanes.
	 */
	syncBlockGrab() {
		const grab = this.blockGrab.session;
		if (!grab) {
			return;
		}
		if (!sameWindow(grab.frame, this.timeWindow) || !this.laneItem(grab.id)) {
			this.blockGrab.cancel();
			return;
		}
		this.paintBlockGrab(grab);
	}
	/* End a keyboard grab without a word: a pointer drag takes over, or the board leaves the page. */
	releaseBlockGrab() {
		if (this.blockGrab.clear()) {
			this.paintBlockGrab(null);
		}
	}
	/**
	 * Focus a block a keyboard drop moved, once it is painted. The board hands
	 * the lanes their items on one render pass and a lane paints its events on
	 * the next, so a block that changed lanes exists only after both. Focus the
	 * reader moved somewhere else stays there.
	 * @param {string} laneId - Lane the block landed in.
	 * @param {*} id - Block id, as the lanes key their events.
	 * @returns {Promise<void>} Settles once the block has focus, or will not get it.
	 */
	async refocusBlock(laneId, id) {
		await this.lifecycle.whenRendered;
		const lane = this.renderedLane(laneId);
		await lane?.lifecycle.whenRendered;
		const node = lane?.eventFor(id);
		if (!node || holdsFocus(node) || !focusLost()) {
			return;
		}
		await node.lifecycle.whenRendered;
		node.focus();
	}
	tickRow(tick) {
		return componentHTML`<span class="schedule-board-tick" data-edge=${tickEdge(tick.percent)} style=${`inset-inline-start:${tick.percent}%`}>${tick.label}</span>`;
	}
	hideToolbar() {
		return !this.state.showToolbar;
	}
	hideNow() {
		return !this.state.nowShown;
	}
	hideEditor() {
		return !this.state.editorId;
	}
	toolbarPart() {
		if (this.hideToolbar()) {
			return '';
		}
		return this.htmlElement`
			<header class="schedule-board-toolbar" data-direction="row" data-wrap data-align="center" data-gap="sm">
				<ui-toggle-group
					.state.items=${this.state.viewItems}
					.state.value=${this.viewMode}
					.state.size=${'sm'}
					@toggle-group:change=${this.handleViewPick}></ui-toggle-group>
				<nav class="schedule-board-steps" data-direction="row" data-inline data-gap="xs" data-align="center" aria-label="Dates shown">
					<ui-icon-button
						.state.icon=${'chevron-left'}
						.state.size=${'sm'}
						.state.tooltip=${this.prevTip}
						@icon-button:click=${this.handlePrevClick}></ui-icon-button>
					<ui-button .state.text=${'Today'} .state.size=${'sm'} @button:click=${this.showToday}></ui-button>
					<ui-icon-button
						.state.icon=${'chevron-right'}
						.state.size=${'sm'}
						.state.tooltip=${this.nextTip}
						@icon-button:click=${this.handleNextClick}></ui-icon-button>
				</nav>
				<span class="schedule-board-range" aria-live="polite">${this.state.rangeLabel}</span>
			</header>`;
	}
	nowMarkPart() {
		if (this.hideNow()) {
			return '';
		}
		return this.htmlElement`<span class="schedule-board-now-mark" aria-hidden="true"></span>`;
	}
	nowPart() {
		if (this.hideNow()) {
			return '';
		}
		return this.htmlElement`<div class="schedule-board-now" aria-hidden="true"></div>`;
	}
	editorPart() {
		if (this.hideEditor()) {
			return '';
		}
		return this.htmlElement`
			<div class="schedule-board-editor" data-direction="row" data-wrap data-align="center" data-gap="sm">
				<ui-input .state.size=${'sm'} .state.placeholder=${'Job'} .state.aria=${this.state.editorNameAria} .state.value=${this.state.editorLabel} @input:input=${this.handleEditorLabel}></ui-input>
				<ui-input .state.size=${'sm'} .state.placeholder=${'Start'} .state.aria=${this.state.editorStartAria} .state.value=${this.state.editorStart} @input:input=${this.handleEditorStart}></ui-input>
				<ui-input .state.size=${'sm'} .state.placeholder=${'End'} .state.aria=${this.state.editorEndAria} .state.value=${this.state.editorEnd} @input:input=${this.handleEditorEnd}></ui-input>
				<ui-button .state.text=${'Apply'} .state.size=${'sm'} @button:click=${this.handleEditorApply}></ui-button>
			</div>`;
	}
	/*
	 * Three boxes stay hidden attributes. The scroller is keep:measure: it, its
	 * head, corner and times strip are read for geometry in reveal, edge scroll
	 * and the axis. The empty notice is keep:focus: its Tomorrow press steps the
	 * range, which writes dayOver, the condition that hides it. The landing chip
	 * is keep:measure: placeChip reads its size and writes its translate every
	 * frame.
	 */
	render() {
		this.html`
			<div class="schedule-board" #frame @scheduler-event:select=${this.handleEventSelect} @scheduler-event:drag=${this.handleDragBegin} @scheduler-event:resize=${this.handleResize} @scheduler-event:key=${this.handleEventKey} @schedule-lane:add=${this.handleLaneAdd}>
				${this.toolbarPart}
				<div class="schedule-board-scroller" #scroller ?hidden=${this.state.dayOver}>
					<div class="schedule-board-sheet">
						<header class="schedule-board-head" #head>
							<span class="schedule-board-corner" #corner></span>
							<div class="schedule-board-times" #times>
								${this.list('ticks', this.tickRow)}
								${this.nowMarkPart}
							</div>
						</header>
						${this.list('lanes', UIScheduleLane, laneKey)}
						${this.nowPart}
					</div>
				</div>
				<div class="schedule-board-empty" data-direction="column" data-gap="sm" data-align="start" ?hidden=${!this.state.dayOver}>
					<p class="schedule-board-empty-text">Nothing else is scheduled today.</p>
					<ui-button .state.text=${'Tomorrow'} .state.size=${'sm'} @button:click=${this.handleNextClick}></ui-button>
				</div>
				<div class="schedule-board-chip" #chip data-direction="column" ?hidden=${!this.state.landing} ?data-refused=${this.landingRefused} aria-hidden="true">
					<span class="schedule-board-chip-label">${this.landingLabel}</span>
					<span class="schedule-board-chip-reason">${this.landingReason}</span>
				</div>
				<p class="schedule-board-notice" role="status" ?data-empty=${!this.state.notice} ?data-refused=${this.state.noticeRefused}>${this.state.notice || ''}</p>
				${this.editorPart}
			</div>
		`;
	}
}
customElements.define('ui-schedule-board', UIScheduleBoard);
