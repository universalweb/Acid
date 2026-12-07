/**
 * <i0-component name="gantt-chart" tag="ui-gantt-chart" version="1.2.3">
 *
 * NAME: gantt-chart
 * TAG: ui-gantt-chart
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A Gantt chart: tasks on a timeline with progress, milestones,
 * dependency arrows and a today line. The time axis runs on local
 * dates, rows group under summary spans, and dependency arrows run
 * finish-to-start. The finished share inside a bar is 11px. Live
 * updates tween every bar.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-gantt-chart .state.tasks=${[
 *     { id: 'design', label: 'Design', group: 'Plan', start: '2026-10-01', end: '2026-10-09', progress: 60 },
 *     { id: 'build', label: 'Build', group: 'Make', start: '2026-10-08', end: '2026-10-24', dependsOn: ['design'] },
 *     { id: 'ship', label: 'Ship', group: 'Make', start: '2026-10-27', milestone: true, dependsOn: ['build'] },
 *   ]} .state.today=${'2026-10-05'}></ui-gantt-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIGanttChart } from './index.js';
 *   const host = new UIGanttChart({ tasks, today: new Date() });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * gantt-chart:select { id:string, item:object, label:string, group:string, start:number (ms), end:number (ms), progress:number, index:number, mark:'task'|'milestone', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-timeline
 * ui-schedule-board
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIChart } from 'uwc/charts/chartBase.js';
import { MIN_LABEL_SIZE } from 'uwc/charts/chartLayout.js';
import {
	clamp,
	fitText,
	GLYPH_ADVANCE,
	scaleLinear,
	seriesColor,
} from 'uwc/charts/chartMath.js';
import { lerpRowsById } from 'uwc/charts/chartMotion.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
import { parseIsoDate } from 'uwc/core/time/format.js';
const DAY_MS = 86400000;
/* Row geometry in viewBox units. */
const HEADER_HEIGHT = 30;
const ROW_HEIGHT = 30;
const BAR_HEIGHT = 16;
const SUMMARY_HEIGHT = 6;
const MILESTONE_SIZE = 12;
const MILESTONE_TURN = `rotate(45 ${MILESTONE_SIZE / 2} ${MILESTONE_SIZE / 2})`;
const LABEL_SIZE = 12;
const COLUMN_GAP = 12;
/* Elbow run-out before a dependency turns toward its successor. */
const ELBOW = 7;
/* A group row's id, which is also its legend id. */
function groupRowId(group) {
	return `group:${group}`;
}
const TASK_KEYS = [
	'start',
	'end',
	'progress',
];
/* Calendar steps, finest first; the first that keeps the axis under its tick budget wins. */
const TIME_UNITS = [
	[
		'day',
		1,
	],
	[
		'day',
		2,
	],
	[
		'week',
		1,
	],
	[
		'week',
		2,
	],
	[
		'month',
		1,
	],
	[
		'month',
		3,
	],
	[
		'year',
		1,
	],
];
const UNIT_DAYS = {
	day: 1,
	week: 7,
	month: 30.44,
	year: 365.25,
};
const DAY_LABEL = new Intl.DateTimeFormat(undefined, {
	month: 'short',
	day: 'numeric',
});
const MONTH_LABEL = new Intl.DateTimeFormat(undefined, {
	month: 'short',
});
const YEAR_MONTH_LABEL = new Intl.DateTimeFormat(undefined, {
	month: 'short',
	year: 'numeric',
});
/*
 * Local-time milliseconds. A date-only string is local midnight (parseIsoDate),
 * never Date.parse, which reads it as UTC and shifts every bar by the offset.
 */
function toTime(input) {
	if (input instanceof Date) {
		return input.getTime();
	}
	if (typeof input === 'number') {
		return input;
	}
	const text = String(input ?? '');
	if (text.length === 10) {
		return parseIsoDate(text).getTime();
	}
	return new Date(text).getTime();
}
/* 0–1 progress; a value above 1 reads as a percent. */
function toProgress(value) {
	const number = Number(value);
	if (!Number.isFinite(number) || number <= 0) {
		return 0;
	}
	return Math.min(1, number > 1 ? number / 100 : number);
}
function normalizeTasks(tasks) {
	const list = Array.isArray(tasks) ? tasks : [];
	const out = [];
	const groups = [];
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const raw = list[index];
		if (!raw || typeof raw !== 'object') {
			continue;
		}
		const start = toTime(raw.start);
		const endInput = raw.end === null || raw.end === undefined ? raw.start : raw.end;
		const end = toTime(endInput);
		if (!Number.isFinite(start) || !Number.isFinite(end)) {
			continue;
		}
		const group = raw.group === null || raw.group === undefined ? '' : String(raw.group);
		if (!groups.includes(group)) {
			groups.push(group);
		}
		out.push({
			id: String(raw.id ?? raw.label ?? index),
			label: String(raw.label ?? raw.id ?? `Task ${index + 1}`),
			group,
			start: Math.min(start, end),
			end: Math.max(start, end),
			progress: toProgress(raw.progress),
			milestone: raw.milestone === true || start === end,
			dependsOn: Array.isArray(raw.dependsOn) ? raw.dependsOn.map(String) : [],
			color: seriesColor(groups.indexOf(group), raw.color),
			source: raw,
		});
	}
	return out;
}
/* A new task grows out of its own start. */
function enterTask(target) {
	return {
		id: target.id,
		start: target.start,
		end: target.start,
		progress: 0,
	};
}
function lerpTasks(from, to, progress) {
	return lerpRowsById(from, to, progress, TASK_KEYS, enterTask);
}
function startOfDay(time) {
	const at = new Date(time);
	return new Date(at.getFullYear(), at.getMonth(), at.getDate());
}
/* First calendar boundary of the unit at or after `time`: the next local midnight, then forward to a Monday, a 1st or a 1 January. */
function firstTick(time, unit) {
	const at = startOfDay(time);
	if (at.getTime() < time) {
		at.setDate(at.getDate() + 1);
	}
	if (unit === 'week') {
		at.setDate(at.getDate() + ((8 - at.getDay()) % 7));
	} else if (unit === 'month' && at.getDate() !== 1) {
		at.setMonth(at.getMonth() + 1, 1);
	} else if (unit === 'year' && (at.getMonth() !== 0 || at.getDate() !== 1)) {
		at.setFullYear(at.getFullYear() + 1, 0, 1);
	}
	return at;
}
function stepTick(at, unit, step) {
	if (unit === 'day' || unit === 'week') {
		at.setDate(at.getDate() + (step * UNIT_DAYS[unit]));
	} else if (unit === 'month') {
		at.setMonth(at.getMonth() + step);
	} else {
		at.setFullYear(at.getFullYear() + step);
	}
}
function tickLabel(at, unit, first) {
	if (unit === 'year') {
		return String(at.getFullYear());
	}
	if (unit === 'month') {
		return first || at.getMonth() === 0 ? YEAR_MONTH_LABEL.format(at) : MONTH_LABEL.format(at);
	}
	return DAY_LABEL.format(at);
}
/**
 * Calendar ticks between two local times: the finest unit that keeps the
 * count within budget, stepped with local setDate/setMonth so DST and month
 * lengths never drift a tick off its boundary.
 * @param {number} min - Domain start (ms).
 * @param {number} max - Domain end (ms).
 * @param {number} budget - Most ticks that fit the axis.
 * @returns {{time:number,label:string}[]} Ticks.
 */
function timeTicks(min, max, budget) {
	const days = (max - min) / DAY_MS;
	let unit = 'year';
	let step = 1;
	const unitCount = TIME_UNITS.length;
	for (let index = 0; index < unitCount; index += 1) {
		const [
			candidate,
			candidateStep,
		] = TIME_UNITS[index];
		if (days / (UNIT_DAYS[candidate] * candidateStep) <= budget) {
			unit = candidate;
			step = candidateStep;
			break;
		}
	}
	const ticks = [];
	const at = firstTick(min, unit);
	for (let count = 0; count < 60 && at.getTime() <= max; count += 1) {
		ticks.push({
			time: at.getTime(),
			label: tickLabel(at, unit, count === 0),
		});
		stepTick(at, unit, step);
	}
	return ticks;
}
function durationText(start, end) {
	const days = Math.round((end - start) / DAY_MS);
	return days === 1 ? '1 day' : `${days} days`;
}
export class UIGanttChart extends UIChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartMarks: '../charts/chart-marks.css',
		chartSelect: '../charts/chart-select.css',
		ganttChart: './index.css',
	};
	static selectEvent = 'gantt-chart:select';
	static bodyKeys = ['taskCount'];
	/* One task or milestone per row, top to bottom: every arrow steps to the next one or back. */
	static keyWalk = 'order';
	static state = {
		/* [{ id?, label, start, end?, group?, progress?, milestone?, dependsOn?: [ids], color? }] — dates as 'YYYY-MM-DD', Date or ms. */
		tasks: [],
		/* A date for the "today" line; null hides it. */
		today: null,
		showProgress: true,
		showDependencies: true,
		showTip: true,
		cells: [],
		viewHeight: 0,
		taskCount: 0,
	};
	paintTasks = [];
	sources = new Map();
	span = {
		min: 0,
		max: DAY_MS,
	};
	onConnect() {
		super.onConnect();
		this.paintTasks = this.targetTasks();
		this.observe(['tasks'], this.onTasksTarget);
		this.observe([
			...this.constructor.viewKeys,
			'today',
			'showProgress',
			'showDependencies',
			'showTip',
			'selectedId',
			'cursorKey',
			'legendSelection',
		], this.syncCells);
		this.syncCells();
	}
	onTasksTarget() {
		this.tweenPaint(this.paintTasks, this.targetTasks(), lerpTasks, this.applyTasks);
	}
	applyTasks(mid) {
		this.paintTasks = mid;
		this.syncCells();
	}
	/* The time axis comes from the TARGET tasks, padded half a day each side. */
	targetTasks() {
		const tasks = normalizeTasks(this.state.tasks);
		const sources = new Map();
		let min = Infinity;
		let max = -Infinity;
		const count = tasks.length;
		for (let index = 0; index < count; index += 1) {
			sources.set(tasks[index].id, tasks[index].source);
			min = Math.min(min, tasks[index].start);
			max = Math.max(max, tasks[index].end);
		}
		this.sources = sources;
		if (Number.isFinite(min)) {
			this.span = {
				min: min - (DAY_MS / 2),
				max: max + (DAY_MS / 2),
			};
		}
		return tasks;
	}
	/* Display rows: a heading row opens each named group, then its tasks. */
	displayRows() {
		const rows = [];
		let group = null;
		const tasks = this.paintTasks;
		const count = tasks.length;
		for (let index = 0; index < count; index += 1) {
			const task = tasks[index];
			if (task.group !== group) {
				group = task.group;
				if (group) {
					rows.push({
						kind: 'group',
						id: groupRowId(group),
						label: group,
						color: task.color,
					});
				}
			}
			rows.push({
				kind: 'task',
				id: task.id,
				task,
			});
		}
		return rows;
	}
	syncCells() {
		const width = this.viewWidth();
		const labelWidth = Math.round(width * 0.24);
		const frame = {
			left: labelWidth + COLUMN_GAP,
			right: width - COLUMN_GAP,
			top: HEADER_HEIGHT,
		};
		const rows = this.displayRows();
		const bottom = HEADER_HEIGHT + (rows.length * ROW_HEIGHT);
		const cells = [];
		this.pushAxis(cells, frame, bottom);
		const places = new Map();
		const rowCount = rows.length;
		for (let index = 0; index < rowCount; index += 1) {
			const row = rows[index];
			const rowTop = HEADER_HEIGHT + (index * ROW_HEIGHT);
			const legendMuted = this.legendMuted(row.kind === 'group' ? row.id : groupRowId(row.task.group));
			cells.push({
				id: `label:${row.id}`,
				kind: 'text',
				legendMuted,
				textClass: row.kind === 'group' ? 'chart-row-label gantt-group-label' : 'gantt-task-label',
				x: row.kind === 'group' ? 0 : 10,
				y: rowTop + (ROW_HEIGHT / 2) + 4,
				anchor: 'start',
				label: fitText(row.label ?? row.task.label, labelWidth - (row.kind === 'group' ? 0 : 10), LABEL_SIZE),
			});
			if (row.kind === 'group') {
				this.pushSummary(cells, row, rowTop, frame, legendMuted);
			} else {
				places.set(row.id, this.pushTask(cells, row.task, rowTop, frame, legendMuted));
			}
		}
		if (this.state.showDependencies !== false) {
			this.pushDependencies(cells, places);
		}
		this.pushToday(cells, frame, bottom);
		const legendItems = this.legendFor(rows);
		this.assignState({
			cells,
			legendItems,
			viewHeight: bottom + 4,
			taskCount: this.paintTasks.length,
		});
	}
	xOf(time, frame) {
		return scaleLinear(clamp(time, this.span.min, this.span.max), this.span.min, this.span.max, frame.left, frame.right);
	}
	pushAxis(cells, frame, bottom) {
		const budget = Math.max(2, Math.floor((frame.right - frame.left) / 64));
		const ticks = timeTicks(this.span.min, this.span.max, budget);
		const tickCount = ticks.length;
		for (let index = 0; index < tickCount; index += 1) {
			const x = this.xOf(ticks[index].time, frame);
			cells.push({
				id: `grid:${ticks[index].time}`,
				kind: 'line',
				lineClass: 'chart-grid-line',
				x1: x,
				x2: x,
				y1: HEADER_HEIGHT - 6,
				y2: bottom,
			});
			cells.push({
				id: `tick:${ticks[index].time}`,
				kind: 'text',
				textClass: 'chart-tick-label',
				x: x + 3,
				y: HEADER_HEIGHT - 12,
				anchor: 'start',
				label: ticks[index].label,
			});
		}
		cells.push({
			id: 'axis',
			kind: 'line',
			lineClass: 'chart-axis-line',
			x1: frame.left,
			x2: frame.right,
			y1: HEADER_HEIGHT - 0.5,
			y2: HEADER_HEIGHT - 0.5,
		});
	}
	/* A group row carries a thin bar over the span of its tasks. */
	pushSummary(cells, row, rowTop, frame, legendMuted) {
		let start = Infinity;
		let end = -Infinity;
		const tasks = this.paintTasks;
		const count = tasks.length;
		for (let index = 0; index < count; index += 1) {
			if (groupRowId(tasks[index].group) === row.id) {
				start = Math.min(start, tasks[index].start);
				end = Math.max(end, tasks[index].end);
			}
		}
		if (!Number.isFinite(start)) {
			return;
		}
		const x = this.xOf(start, frame);
		cells.push({
			id: `summary:${row.id}`,
			kind: 'summary',
			legendMuted,
			x,
			y: rowTop + (ROW_HEIGHT / 2) - (SUMMARY_HEIGHT / 2),
			w: Math.max(2, this.xOf(end, frame) - x),
			h: SUMMARY_HEIGHT,
			style: `--task-fill:${row.color}`,
			tip: this.state.showTip === false ? '' : joinTip([
				row.label,
				`${DAY_LABEL.format(start)} → ${DAY_LABEL.format(end)}`,
				durationText(start, end),
			]),
		});
	}
	pushTask(cells, task, rowTop, frame, legendMuted) {
		const startX = this.xOf(task.start, frame);
		const endX = this.xOf(task.end, frame);
		const midY = rowTop + (ROW_HEIGHT / 2);
		const summary = joinTip([
			task.label,
			task.milestone ? DAY_LABEL.format(task.start) : `${DAY_LABEL.format(task.start)} → ${DAY_LABEL.format(task.end)}`,
			task.milestone ? '' : durationText(task.start, task.end),
			task.progress > 0 ? `${Math.round(task.progress * 100)}% done` : '',
		]);
		const tip = this.state.showTip === false ? '' : summary;
		const cursor = this.markCursor(task.id);
		if (task.milestone) {
			cells.push({
				id: `bar:${task.id}`,
				kind: 'milestone',
				taskId: task.id,
				selected: this.state.selectedId === task.id,
				cursor,
				summary,
				legendMuted,
				x: startX - (MILESTONE_SIZE / 2),
				y: midY - (MILESTONE_SIZE / 2),
				w: MILESTONE_SIZE,
				h: MILESTONE_SIZE,
				style: `--task-fill:${task.color}`,
				tip,
			});
			return {
				startX: startX - (MILESTONE_SIZE / 2),
				endX: startX + (MILESTONE_SIZE / 2),
				midY,
			};
		}
		const barWidth = Math.max(2, endX - startX);
		const showProgress = this.state.showProgress !== false && task.progress > 0;
		cells.push({
			id: `bar:${task.id}`,
			kind: 'task',
			taskId: task.id,
			selected: this.state.selectedId === task.id,
			cursor,
			summary,
			legendMuted,
			x: startX,
			y: midY - (BAR_HEIGHT / 2),
			w: barWidth,
			h: BAR_HEIGHT,
			done: showProgress ? `${Math.round(task.progress * 1000) / 10}%` : '0%',
			style: `--task-fill:${task.color}`,
			tip,
		});
		if (showProgress) {
			const percent = `${Math.round(task.progress * 100)}%`;
			const doneWidth = barWidth * task.progress;
			/* Inside the finished part when it fits, clear of any dependency leaving the bar's end. */
			const inside = doneWidth >= (percent.length * MIN_LABEL_SIZE * GLYPH_ADVANCE) + 8;
			cells.push({
				id: `done:${task.id}`,
				kind: 'text',
				legendMuted,
				textClass: inside ? 'chart-mark-label gantt-done-label' : 'chart-row-sublabel',
				onFill: inside,
				x: inside ? startX + doneWidth - 4 : startX + barWidth + 5,
				y: midY + 3.5,
				anchor: inside ? 'end' : 'start',
				label: percent,
			});
		}
		return {
			startX,
			endX: startX + barWidth,
			midY,
		};
	}
	/* Finish-to-start elbows: out from the predecessor's end, down, into the successor's start. */
	pushDependencies(cells, places) {
		const tasks = this.paintTasks;
		const count = tasks.length;
		for (let index = 0; index < count; index += 1) {
			const task = tasks[index];
			const after = places.get(task.id);
			const depCount = task.dependsOn.length;
			for (let depIndex = 0; depIndex < depCount; depIndex += 1) {
				const before = places.get(task.dependsOn[depIndex]);
				if (!before || !after) {
					continue;
				}
				const outX = before.endX + ELBOW;
				let d = `M ${before.endX} ${before.midY} H ${outX} V ${after.midY} H ${after.startX - 1}`;
				if (after.startX - before.endX < ELBOW * 2) {
					const turnY = (before.midY + after.midY) / 2;
					d = `M ${before.endX} ${before.midY} H ${outX} V ${turnY} H ${after.startX - ELBOW} V ${after.midY} H ${after.startX - 1}`;
				}
				cells.push({
					id: `dep:${task.dependsOn[depIndex]}>${task.id}`,
					kind: 'dependency',
					d,
				});
			}
		}
	}
	pushToday(cells, frame, bottom) {
		if (this.state.today === null || this.state.today === undefined) {
			return;
		}
		const time = toTime(this.state.today);
		if (!Number.isFinite(time) || time < this.span.min || time > this.span.max) {
			return;
		}
		const x = this.xOf(time, frame);
		cells.push({
			id: 'today',
			kind: 'line',
			lineClass: 'gantt-today',
			x1: x,
			x2: x,
			y1: HEADER_HEIGHT - 4,
			y2: bottom,
		});
	}
	legendFor(rows) {
		const legend = [];
		const rowCount = rows.length;
		for (let index = 0; index < rowCount; index += 1) {
			if (rows[index].kind === 'group') {
				legend.push({
					id: rows[index].id,
					label: rows[index].label,
					color: rows[index].color,
					tip: rows[index].label,
				});
			}
		}
		return legend;
	}
	cellRow(cell) {
		if (cell.kind === 'text') {
			return this.partial`
				<svg class="gantt-cell" x=${cell.x} y=${cell.y} width="1" height="1" overflow="visible" ?data-legend-muted=${cell.legendMuted}>
					<text class=${cell.textClass} ?data-on-fill=${cell.onFill} text-anchor=${cell.anchor}>${cell.label}</text>
				</svg>`;
		}
		if (cell.kind === 'line') {
			return this.partial`
				<svg class="gantt-cell" width="100%" height="100%" overflow="visible">
					<line class=${cell.lineClass} x1=${cell.x1} y1=${cell.y1} x2=${cell.x2} y2=${cell.y2}></line>
				</svg>`;
		}
		if (cell.kind === 'dependency') {
			return this.partial`
				<svg class="gantt-cell" width="100%" height="100%" overflow="visible">
					<path class="gantt-dependency" d=${cell.d} marker-end="url(#gantt-arrow)"></path>
				</svg>`;
		}
		if (cell.kind === 'milestone') {
			return this.partial`
				<svg class="gantt-cell" x=${cell.x} y=${cell.y} width=${cell.w} height=${cell.h} overflow="visible" style=${cell.style} ?data-legend-muted=${cell.legendMuted}>
					<rect class="gantt-milestone chart-mark" data-mark="fill" ?data-selected=${cell.selected} ?data-cursor=${cell.cursor} x="15%" y="15%" width="70%" height="70%" transform=${MILESTONE_TURN} tooltip=${cell.tip} @click=${this.handleTaskClick}></rect>
				</svg>`;
		}
		if (cell.kind === 'summary') {
			return this.partial`
				<svg class="gantt-cell" x=${cell.x} y=${cell.y} width=${cell.w} height=${cell.h} style=${cell.style} ?data-legend-muted=${cell.legendMuted}>
					<rect class="gantt-summary" width="100%" height="100%" rx="2" tooltip=${cell.tip}></rect>
				</svg>`;
		}
		return this.partial`
			<svg class="gantt-cell" x=${cell.x} y=${cell.y} width=${cell.w} height=${cell.h} style=${cell.style} ?data-legend-muted=${cell.legendMuted}>
				<rect class="gantt-bar chart-mark" data-mark="fill" ?data-selected=${cell.selected} ?data-cursor=${cell.cursor} width="100%" height="100%" rx="4" tooltip=${cell.tip} @click=${this.handleTaskClick}></rect>
				<rect class="gantt-done" width=${cell.done} height="100%" rx="4"></rect>
				<rect class="gantt-ring" width="100%" height="100%" rx="4" ?data-selected=${cell.selected} ?data-cursor=${cell.cursor}></rect>
			</svg>`;
	}
	/* The tasks and milestones, keyed by the task, in row order. */
	markRows() {
		const cells = this.state.cells;
		const marks = [];
		const count = cells.length;
		for (let index = 0; index < count; index += 1) {
			const cell = cells[index];
			if (cell.kind === 'task' || cell.kind === 'milestone') {
				marks.push({
					...cell,
					key: cell.taskId,
				});
			}
		}
		return marks;
	}
	selectMark(domEvent, row) {
		this.handleTaskClick(domEvent, row);
	}
	handleTaskClick(domEvent, cell) {
		if (!cell?.taskId) {
			return;
		}
		const tasks = this.paintTasks;
		const count = tasks.length;
		for (let index = 0; index < count; index += 1) {
			const task = tasks[index];
			if (task.id === cell.taskId) {
				toggleChartSelection(this, task.id, {
					id: task.id,
					item: this.sources.get(task.id) ?? null,
					label: task.label,
					group: task.group,
					start: task.start,
					end: task.end,
					progress: task.progress ?? 0,
					index,
					mark: cell.kind === 'milestone' ? 'milestone' : 'task',
				});
				return;
			}
		}
	}
	/* One row per task: the layout writes the height it needs. */
	viewHeight() {
		return this.state.viewHeight;
	}
	hideEmpty() {
		return this.state.taskCount > 0;
	}
	hideBody() {
		return this.state.taskCount === 0;
	}
	chartAriaLabel() {
		return this.state.label || 'Gantt chart';
	}
	// The plot area leaves with the last task; chartBase.plotBox answers null then.
	plotAreaPart() {
		if (this.hideBody()) {
			return '';
		}
		return this.htmlElement`
			<div class="chart-plot-area" data-grid data-gap="sm" role=${this.plotRole} tabindex=${this.plotTabIndex}
				aria-roledescription=${this.plotRoleDescription} aria-describedby=${this.plotKeyHint} aria-label=${this.chartAriaLabel}
				@keydown=${this.handlePlotKeydown} @focusout=${this.handlePlotFocusOut}>
				${this.headingPart}
				<div #plot class="chart-plot" ?data-motion=${this.state.motion}>
					<svg class="chart-svg" viewBox=${this.viewBox} style=${this.inkStyle} aria-hidden="true">
						<defs>
							<marker id="gantt-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
								<path class="gantt-arrow" d="M 0 0 L 8 4 L 0 8 Z"></path>
							</marker>
						</defs>
						${this.list('cells', this.cellRow)}
					</svg>
				</div>
			</div>`;
	}
	render() {
		this.html`
			<div class="gantt-chart chart-shell"
				data-legend-position=${this.legendPosition}
				data-legend-orient=${this.legendOrientation}
				data-layout=${this.shellLayout}
				?data-compact=${this.shellCompact}>
				${this.emptyPart}
				${this.plotAreaPart}
				${this.renderLegend()}
				${this.renderKeyStatus()}
			</div>
		`;
	}
}
customElements.define('ui-gantt-chart', UIGanttChart);
