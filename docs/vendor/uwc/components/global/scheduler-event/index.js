/**
 * <i0-component name="scheduler-event" tag="ui-scheduler-event" version="1.0.8">
 *
 * NAME: scheduler-event
 * TAG: ui-scheduler-event
 * VERSION: 1.0.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-scheduler-event — one timed block: a job on a ui-schedule-board
 * lane, or a row on its own. Receives the event as-is ({ id, label,
 * date, start, end, tone }). On ui-schedule-board, startAt and endAt
 * (minutes on the board's axis, which counts from its first day) place
 * it; elsewhere its clocks do. Emits scheduler-event:select { item,
 * additive, range } on a click anywhere on the host, where a board that
 * drags on pointerdown captures the pointer. additive = ctrl/cmd, range
 * = shift. Space, Enter, Escape and the arrows on the block emit a
 * cancelable scheduler-event:key; only a key the board cancels loses
 * its default. focus() focuses the block's button. data-grabbed on the
 * host draws a dashed ring. Narrower than 7.5rem it shows its label
 * without the time. A locked event, or one in a series (a recurrence
 * rule or an occurrenceOf clone), shows a lock or repeat glyph with a
 * tooltip. The class is-refused on the host plays a short shake. Each
 * edge emits scheduler-event:resize { id, edge, phase, clientX, clientY
 * }: begin on the press, move, then end on the release, or cancel on a
 * pointer cancel or a window blur. An edge drag starts no move, and the
 * click it ends with selects nothing. A locked or repeating block
 * leaves out its edges.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-scheduler-event
 *     .state.label=${'HVAC service'}
 *     .state.start=${'09:00'}
 *     .state.end=${'10:30'}
 *     .state.tone=${'accent'}></ui-scheduler-event>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UISchedulerEvent } from './index.js';
 *   const host = new UISchedulerEvent({
 *     id: 'hvac',
 *     label: 'HVAC service',
 *     start: '09:00',
 *     end: '10:30',
 *     tone: 'accent',
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * scheduler-event:select { item:object, additive, range }
 * scheduler-event:resize { id:string, edge:string, phase:string, clientX:number, clientY:number }
 * scheduler-event:key { id:string, key:string, additive, range, alt, repeat }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-schedule-board
 * ui-schedule-lane
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { isRecurring, parseTime, WebComponent } from 'uwc';
import { relayBoardKey } from 'uwc/core/board/relayKey.js';
/* The keys a block reports to its board. The board claims the ones it acts on. */
const BOARD_KEYS = new Set([
	' ',
	'Enter',
	'Escape',
	'ArrowLeft',
	'ArrowRight',
	'ArrowUp',
	'ArrowDown',
]);
/**
 * Where one edge of the block sits on the board's axis: the minute the board
 * placed it at, else its own clock.
 * @param {*} placed - Minute on the board's axis, when the board set one.
 * @param {string|number} clock - The edge's clock.
 * @returns {number} Minutes; 0 when neither is valid.
 */
function axisMinute(placed, clock) {
	if (Number.isFinite(placed)) {
		return placed;
	}
	const minutes = parseTime(clock);
	return Number.isFinite(minutes) ? minutes : 0;
}
export class UISchedulerEvent extends WebComponent {
	static url = import.meta.url;
	static styles = {
		schedulerEvent: './index.css',
	};
	static state = {
		id: '',
		label: '',
		date: '',
		start: '',
		end: '',
		/* Start and end on ui-schedule-board's axis, which counts from its first day; null places by the clocks alone. */
		startAt: null,
		endAt: null,
		tone: 'accent',
		track: 0,
		conflict: false,
		selected: false,
		/* A locked block, or one in a series (`recurrence` rule or `occurrenceOf` clone), holds its place. */
		locked: false,
		recurrence: null,
		occurrenceOf: '',
	};
	onConnect() {
		this.observe([
			'start',
			'end',
			'startAt',
			'endAt',
			'track',
		], this.syncTimeVars);
		this.syncTimeVars();
		/*
		 * On the host, not the button: a board that starts a drag on pointerdown
		 * moves the pointer capture here, so the click lands on the host.
		 */
		this.on('click', this.handleClick);
		this.on('keydown', this.handleKeydown);
	}
	/*
	 * One drag on the host takes only the presses that land on an edge, so an
	 * edge that comes back with its state needs no new drag.
	 */
	onMount() {
		this.pointerDrag(this, {
			threshold: 0,
			enabled: this.pressesEdge,
			onPress: this.handleEdgePress,
			onMove: this.handleEdgeMove,
			onEnd: this.handleEdgeRelease,
		});
	}
	/* The button carries the block's keys and its click. */
	focus() {
		this.refs.button?.focus();
	}
	syncTimeVars() {
		this.style.setProperty('--event-start', String(axisMinute(this.state.startAt, this.state.start)));
		this.style.setProperty('--event-end', String(axisMinute(this.state.endAt, this.state.end)));
		this.style.setProperty('--event-track', String(Number(this.state.track) || 0));
	}
	// The edge a press landed on: 'start', 'end', or '' for the block's body.
	pressedEdge(domEvent) {
		const edge = domEvent.composedPath()[0]?.dataset?.edge;
		return edge === 'start' || edge === 'end' ? edge : '';
	}
	pressesEdge(domEvent) {
		return this.pressedEdge(domEvent) !== '';
	}
	// An edge press is the resize's alone: neither the block's move nor any drag around the block starts.
	handleEdgePress(session, domEvent) {
		domEvent.stopPropagation();
		domEvent.preventDefault();
		this.resizeEdge = this.pressedEdge(domEvent);
		this.emitResize(this.resizeEdge, 'begin', domEvent);
	}
	handleEdgeMove(session, domEvent) {
		this.emitResize(this.resizeEdge, 'move', domEvent);
	}
	// A release ends the resize. A cancel, a lost capture or a blur gives it up at the last point the drag saw.
	handleEdgeRelease(session, domEvent) {
		const phase = domEvent?.type === 'pointerup' ? 'end' : 'cancel';
		this.emitResize(this.resizeEdge, phase, domEvent ?? session);
		this.resizeEdge = '';
	}
	emitResize(edge, phase, point) {
		this.emit('scheduler-event:resize', {
			id: this.state.id,
			edge,
			phase,
			clientX: point.clientX,
			clientY: point.clientY,
		});
	}
	handlePointerDown(domEvent) {
		if (domEvent.button != null && domEvent.button !== 0) {
			return;
		}
		// An edge press is the resize's (handleEdgePress), on the host after this.
		if (this.pressesEdge(domEvent)) {
			return;
		}
		domEvent.preventDefault();
		const grip = domEvent.currentTarget;
		if (grip && domEvent.pointerId != null) {
			grip.setPointerCapture(domEvent.pointerId);
		}
		this.emit('scheduler-event:drag', {
			id: this.state.id,
			clientX: domEvent.clientX,
			clientY: domEvent.clientY,
			pointerId: domEvent.pointerId,
		});
	}
	handleClick(domEvent) {
		this.emit('scheduler-event:select', {
			item: {
				id: this.state.id,
				label: this.state.label,
				date: this.state.date,
				start: this.state.start,
				end: this.state.end,
				tone: this.state.tone,
			},
			additive: domEvent.metaKey === true || domEvent.ctrlKey === true,
			range: domEvent.shiftKey === true,
		});
	}
	/*
	 * Report a key to the board as a cancelable event. Only a key the board
	 * cancels loses its default, so an unclaimed Enter still clicks the block
	 * and an unclaimed arrow still scrolls the lanes.
	 */
	handleKeydown(domEvent) {
		if (!BOARD_KEYS.has(domEvent.key)) {
			return;
		}
		relayBoardKey(this, domEvent, 'scheduler-event:key', {
			id: this.state.id,
			key: domEvent.key,
			additive: domEvent.metaKey === true || domEvent.ctrlKey === true,
			range: domEvent.shiftKey === true,
			alt: domEvent.altKey === true,
			repeat: domEvent.repeat === true,
		});
	}
	timeLabel() {
		const start = this.state.start;
		const end = this.state.end;
		if (start && end) {
			return `${start}–${end}`;
		}
		return start || end || '';
	}
	hideTime() {
		return !this.timeLabel();
	}
	/* The glyph for a block that holds its place: a series repeats, a locked block is locked. */
	holdIcon() {
		if (isRecurring(this.state)) {
			return 'repeat';
		}
		return this.state.locked === true ? 'lock' : '';
	}
	hideHold() {
		return !this.holdIcon();
	}
	/* A block that holds its place has no edge to drag. */
	hideEdges() {
		return !this.hideHold();
	}
	startEdgePart() {
		if (this.hideEdges()) {
			return '';
		}
		return this.htmlElement`<span class="scheduler-event-edge" data-edge="start"></span>`;
	}
	endEdgePart() {
		if (this.hideEdges()) {
			return '';
		}
		return this.htmlElement`<span class="scheduler-event-edge" data-edge="end"></span>`;
	}
	holdPart() {
		if (this.hideHold()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="scheduler-event-hold" .state.name=${this.holdIcon} .state.size=${'xs'}></ui-icon>`;
	}
	timePart() {
		if (this.hideTime()) {
			return '';
		}
		return this.htmlElement`<span class="scheduler-event-time">${this.timeLabel}</span>`;
	}
	holdTip() {
		const icon = this.holdIcon();
		if (icon === 'repeat') {
			return 'Repeats on a schedule';
		}
		return icon === 'lock' ? 'Locked' : '';
	}
	render() {
		this.html`
			<button type="button" class="scheduler-event" #button data-tone=${this.state.tone || 'accent'} ?data-conflict=${this.state.conflict} data-hold=${this.holdIcon} tooltip=${this.holdTip} aria-selected=${this.state.selected === true ? 'true' : 'false'} @pointerdown=${this.handlePointerDown}>
				${this.startEdgePart}
				${this.holdPart}
				${this.timePart}
				<span class="scheduler-event-label">${this.state.label}</span>
				${this.endEdgePart}
			</button>
		`;
	}
}
customElements.define('ui-scheduler-event', UISchedulerEvent);
