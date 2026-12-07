/**
 * <i0-component name="schedule-lane" tag="ui-schedule-lane" version="1.0.5">
 *
 * NAME: schedule-lane
 * TAG: ui-schedule-lane
 * VERSION: 1.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One resource row on a schedule board. Assignments paint as blocks on
 * a clock. Ghosts outline where a drag would land. With showAdd the
 * rail's plus emits schedule-lane:add { id }.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-schedule-lane
 *   .state.id=${'ada'}
 *   .state.label=${'Ada'}
 *   .state.items=${this.state.blocks}></ui-schedule-lane>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // The board holds this row and sets the clock.
 * static state = {
 *   blocks: [
 *     {
 *       id: 'job-1',
 *       label: 'North',
 *       start: '09:00',
 *       end: '10:00',
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * schedule-lane:add { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon-button/index.js';
import {
	componentHTML,
	isArray,
	WebComponent,
} from 'uwc';
import { minutesFromRatio } from 'uwc/schedule-board/timeScale.js';
import { UISchedulerEvent } from 'uwc/scheduler-event/index.js';
export class UIScheduleLane extends WebComponent {
	static url = import.meta.url;
	static styles = {
		scheduleLane: './index.css',
	};
	static state = {
		id: '',
		label: '',
		tone: 'accent',
		items: [],
		trackCount: 1,
		/* Where the blocks dragged over this lane would land: `{ id, start, end, refused }` each. */
		ghosts: [],
		/* The plus on the rail. The board turns it on. */
		showAdd: false,
	};
	handleAddClick() {
		this.emit('schedule-lane:add', {
			id: String(this.state.id || ''),
		});
	}
	onConnect() {
		this.observe('tone', this.syncHostTone, {
			immediate: true,
		});
	}
	syncHostTone(tone) {
		this.dataset.tone = tone || 'accent';
	}
	eventKey(item) {
		return item.id;
	}
	/**
	 * Give every painted event its assignment again. The board rewrites the
	 * clocks, tracks, axis minutes and selection on the same objects this lane
	 * already holds, and the keyed list leaves an event alone while its item is
	 * the same object.
	 * @returns {void}
	 */
	retouchEvents() {
		const rows = this.list('items');
		const items = this.state.items;
		const count = isArray(items) ? items.length : 0;
		for (let index = 0; index < count; index += 1) {
			rows?.at(index)?.assignState(items[index]);
		}
	}
	/**
	 * The painted event of one assignment.
	 * @param {*} id - The assignment's `id`, as the lane keys its events.
	 * @returns {Element|null} Its ui-scheduler-event, or null while this lane does not paint it.
	 */
	eventFor(id) {
		return this.list('items')?.get(id) ?? null;
	}
	canvasVars() {
		const tracks = Number(this.state.trackCount);
		const count = Number.isFinite(tracks) && tracks > 0 ? tracks : 1;
		return `--lane-tracks:${count}`;
	}
	ghostKey(ghost) {
		return ghost.id;
	}
	ghostRow(ghost) {
		return componentHTML`<div class="schedule-lane-ghost" ?data-refused=${ghost.refused === true} style=${`--ghost-start:${ghost.start};--ghost-end:${ghost.end}`} aria-hidden="true"></div>`;
	}
	minutesAt(clientX) {
		const canvas = this.refs.canvas;
		if (!canvas) {
			return Number.NaN;
		}
		const box = canvas.getBoundingClientRect();
		if (!(box.width > 0)) {
			return Number.NaN;
		}
		const styles = globalThis.getComputedStyle(this);
		const windowStart = Number.parseFloat(styles.getPropertyValue('--schedule-board-start')) || 0;
		const windowSpan = Number.parseFloat(styles.getPropertyValue('--schedule-board-span')) || 1440;
		return minutesFromRatio((clientX - box.left) / box.width, windowStart, windowSpan);
	}
	hideAdd() {
		return this.state.showAdd !== true;
	}
	addPart() {
		if (this.hideAdd()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button class="schedule-lane-add" .state.icon=${'plus'} .state.size=${'xs'} .state.tooltip=${'Add a job'} @icon-button:click=${this.handleAddClick}></ui-icon-button>`;
	}
	render() {
		this.html`
			<section class="schedule-lane" data-lane=${this.state.id} data-tone=${this.state.tone || 'accent'}>
				<header class="schedule-lane-rail" data-direction="row" data-align="center" data-gap="xs">
					<span class="schedule-lane-name">${this.state.label}</span>
					${this.addPart}
				</header>
				<div class="schedule-lane-canvas" #canvas style=${this.canvasVars}>
					${this.list('items', UISchedulerEvent, this.eventKey)}
					${this.list('ghosts', this.ghostRow, this.ghostKey)}
				</div>
			</section>
		`;
	}
}
customElements.define('ui-schedule-lane', UIScheduleLane);
