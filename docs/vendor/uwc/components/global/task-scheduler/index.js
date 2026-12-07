/**
 * <i0-component name="task-scheduler" tag="ui-task-scheduler" version="1.0.3">
 *
 * NAME: task-scheduler
 * TAG: ui-task-scheduler
 * CATEGORY: boards>tasks
 * TAGS: task, scheduler, status, kanban, swimlane
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A task board with one row per task and one column per status. The
 * rows are the board's swimlanes, painted by ui-task-row, and rowTools
 * is on, so every row has its own toolbar. The row's plus adds a card
 * to the first column that sets showAdd, or to the first column. The
 * columns default to Open, Doing, Blocked, Done, Deferred and Canceled,
 * and each column is a band. Folding a band folds that status in every
 * row. Cards use status for the column and task for the row.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-task-scheduler
 *   .state.lazy=${false}
 *   .state.swimlanes=${this.state.swimlanes}
 *   .state.items=${this.state.items}
 *   @task-board:change=${this.handleChange}></ui-task-scheduler>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // task-board:change detail.data is items, id, lane, kind, ids.
 * static state = {
 *   swimlanes: [
 *     {
 *       id: 'tk:537',
 *       label: 'Task rows by status',
 *       priority: 'high',
 *       assignee: [
 *         {
 *           name: 'Ada',
 *         },
 *       ],
 *     },
 *   ],
 *   items: [
 *     {
 *       id: 'c1',
 *       label: 'Name the row class',
 *       status: 'open',
 *       task: 'tk:537',
 *     },
 *     {
 *       id: 'c2',
 *       label: 'Stamp the cells',
 *       status: 'done',
 *       task: 'tk:537',
 *     },
 *   ],
 *   moved: '',
 * };
 * handleChange(domEvent) {
 *   this.state.moved = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * task-board:change { items:array, id:string, lane:string, kind:string, ids:array }
 * task-board:group-collapse { id:string, collapsed }
 * task-board:card-create { id:string, item:object, from:string, to:string, kind:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-task-row
 * ui-task-board
 * ui-task-swimlane
 * ui-task-column
 * ui-task-card
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { isArray } from 'uwc';
import { findColumnGroup } from 'uwc/core/board/grid.js';
import { laneIdOf } from 'uwc/core/board/items.js';
import { LANE_SHOW_FLAGS, UITaskBoard } from 'uwc/task-board/index.js';
import { UITaskRow } from 'uwc/task-row/index.js';
/*
 * A task board turned on its side: one row per task, one column per status.
 * The rows are swimlanes. The status names are column groups, one band each.
 */
export class UITaskScheduler extends UITaskBoard {
	static swimlaneRow = UITaskRow;
	static printClasses = [...UITaskBoard.printClasses, UITaskRow];
	static url = import.meta.url;
	static styles = {
		taskScheduler: './index.css',
	};
	static state = {
		laneField: 'status',
		swimlaneField: 'task',
		density: 'compact',
		/* Each row carries the board's tools for its own cards, and a swimlane's own flags win. */
		rowTools: true,
		columns: [
			{
				id: 'open',
				label: 'Open',
				statusType: 'todo',
				icon: 'circle',
			},
			{
				id: 'doing',
				label: 'Doing',
				statusType: 'progress',
				icon: 'circle-dot',
			},
			{
				id: 'blocked',
				label: 'Blocked',
				statusType: 'blocked',
				icon: 'circle-slash',
			},
			{
				id: 'done',
				label: 'Done',
				statusType: 'done',
				icon: 'circle-check',
			},
			{
				id: 'deferred',
				label: 'Deferred',
				statusType: 'deferred',
				icon: 'circle-pause',
			},
			{
				id: 'canceled',
				label: 'Canceled',
				statusType: 'canceled',
				icon: 'circle-x',
			},
		],
	};
	onConnect() {
		super.onConnect();
		this.observe('columns', this.syncColumnGroups, {
			immediate: true,
		});
	}
	/*
	 * One band per column, in column order. A fold stays with its id when the
	 * columns are rebuilt. The colour follows statusType unless the column names one.
	 */
	syncColumnGroups() {
		const columns = isArray(this.state.columns) ? this.state.columns : [];
		const previous = isArray(this.state.columnGroups) ? this.state.columnGroups : [];
		const groups = [];
		const count = columns.length;
		for (let index = 0; index < count; index += 1) {
			const column = columns[index];
			const id = laneIdOf(column, index);
			const prior = findColumnGroup(previous, id);
			const statusType = column?.statusType || '';
			groups.push({
				id,
				label: column?.label || id,
				columns: [id],
				color: column?.color || `var(--task-column-status-${statusType}, var(--text-muted))`,
				icon: column?.icon || '',
				collapsed: prior?.collapsed === true,
			});
		}
		this.state.columnGroups = groups;
	}
	/*
	 * The band above names the column and the cards are the only frame. The
	 * row's plus adds; a column that asks keeps a plus in each of its cells too.
	 */
	stampLaneFlags(lane, column) {
		super.stampLaneFlags(lane, column);
		const flagCount = LANE_SHOW_FLAGS.length;
		for (let index = 0; index < flagCount; index += 1) {
			lane[LANE_SHOW_FLAGS[index]] = false;
		}
		lane.showAdd = column?.showAdd === true;
	}
	/*
	 * A cell's fold is its band's: the request folds or opens the band, which
	 * folds or opens the column in every row.
	 */
	handleColumnCollapse(domEvent) {
		const data = domEvent.detail?.data;
		const id = data?.id;
		if (!id) {
			return;
		}
		const group = this.groupOwning(id);
		if (group) {
			this.setGroupCollapsed(String(group.id || id), data.collapsed === true);
			return;
		}
		super.handleColumnCollapse(domEvent);
	}
}
customElements.define('ui-task-scheduler', UITaskScheduler);
