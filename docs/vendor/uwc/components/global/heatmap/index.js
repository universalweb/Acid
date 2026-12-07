/**
 * <i0-component name="heatmap" tag="ui-heatmap" version="1.5.2">
 *
 * NAME: heatmap
 * TAG: ui-heatmap
 * VERSION: 1.5.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Heatmap: a value → colour grid as a matrix — comfortable cells that
 * carry content, or compact squares — or a GitHub-style calendar.
 * Sequential, diverging or heat colour, axis titles, legend ticks,
 * contrast-aware ink, and optional label buttons.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-heatmap
 *   .state.data=${this.state.orders}
 *   .state.rowLabels=${this.state.days}
 *   .state.colLabels=${this.state.hours}
 *   .state.xLabel=${'Hour'}
 *   .state.yLabel=${'Day'}
 *   .state.legendLabel=${'Orders'}></ui-heatmap>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   orders: [
 *     [
 *       {
 *         value: 42,
 *         label: '42',
 *         content: '$1.0k',
 *       },
 *       18,
 *     ],
 *     [
 *       7,
 *       30,
 *     ],
 *   ],
 *   days: [
 *     'Mon',
 *     'Tue',
 *   ],
 *   hours: [
 *     '8 am',
 *     '10 am',
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * heatmap:select { id:string, value:number|null, col:number, row:number, dateKey:number|null, index:number, mark:'cell', selected }
 * heatmap:hover { value:number|null, col:number, row:number, dateKey:number|null, index:number }
 * heatmap:label-select { axis:'row' | 'col', index:number, label:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/scroll-area/index.js';
import { componentHTML, isFiniteNumber, weekdayOffset } from 'uwc';
import { UICrosshairChart } from 'uwc/charts/chartCrosshairBase.js';
import { clamp, divergingFill, formatTick } from 'uwc/charts/chartMath.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
const DAY_MS = 86400000;
const WEEK_MS = DAY_MS * 7;
/*
 * The key walk places a cell by its column and row, MARK_PITCH apart and
 * MARK_SIZE across: the walk lets a box start a unit inside the side it steps
 * past, so the gap between two cells has to be wider than that unit.
 */
const MARK_PITCH = 10;
const MARK_SIZE = 8;
const DEFAULT_SPAN = DAY_MS * 363;
const MIN_INTENSITY = 12;
/* At or above this share of the heat colour, a cell's text switches to the strong ink. */
const STRONG_INTENSITY = 55;
/* The heat legend: the neutral floor, then one step per eighth of the domain. */
const HEAT_LEGEND_LEVELS = [
	0,
	0.125,
	0.25,
	0.375,
	0.5,
	0.625,
	0.75,
	0.875,
	1,
];
const WEEKDAY_LABELS = [
	'Sun',
	'Mon',
	'Tue',
	'Wed',
	'Thu',
	'Fri',
	'Sat',
];
const MONTH_LABELS = [
	'Jan',
	'Feb',
	'Mar',
	'Apr',
	'May',
	'Jun',
	'Jul',
	'Aug',
	'Sep',
	'Oct',
	'Nov',
	'Dec',
];
// Any accepted date input → UTC-midnight ms (or NaN). ISO date-only strings parse
// as UTC per spec; a Date/number is re-floored to its UTC day so the grid never
// drifts by a timezone.
function toTime(input) {
	if (input instanceof Date) {
		return input.getTime();
	}
	if (typeof input === 'number') {
		return input;
	}
	return Date.parse(input);
}
function toUtcDay(input) {
	const time = toTime(input);
	if (!Number.isFinite(time)) {
		return NaN;
	}
	const at = new Date(time);
	return Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), at.getUTCDate());
}
function weekdayIndex(dayMs, weekStart) {
	return weekdayOffset(new Date(dayMs).getUTCDay(), weekStart);
}
function startOfWeek(dayMs, weekStart) {
	return dayMs - (weekdayIndex(dayMs, weekStart) * DAY_MS);
}
function weekdayKey(row) {
	return row.key;
}
/*
 * A matrix cell is a number, or { value, label?, content? }: value drives the
 * colour, label replaces the printed value, content adds a second line.
 */
function cellValue(raw) {
	if (isFiniteNumber(raw)) {
		return raw;
	}
	if (raw && typeof raw === 'object') {
		const value = Number(raw.value);
		return raw.value !== null && raw.value !== undefined && raw.value !== '' && Number.isFinite(value) ? value : null;
	}
	return null;
}
function cellLabel(raw) {
	return raw && typeof raw === 'object' && raw.label !== null && raw.label !== undefined ? String(raw.label) : '';
}
function cellContent(raw) {
	return raw && typeof raw === 'object' && raw.content !== null && raw.content !== undefined ? String(raw.content) : '';
}
/* A label entry is a string, or { label, tooltip? }. */
function axisLabelText(entry) {
	if (entry && typeof entry === 'object') {
		if (entry.label === null || entry.label === undefined) {
			return '';
		}
		return String(entry.label);
	}
	if (entry === null || entry === undefined) {
		return '';
	}
	return String(entry);
}
function axisLabelTip(entry) {
	if (entry && typeof entry === 'object' && entry.tooltip !== null && entry.tooltip !== undefined) {
		return String(entry.tooltip);
	}
	return '';
}
/* A date cell keeps its selection across a range change; a matrix cell is its position. */
function cellSelectionKey(item) {
	return item.dateKey === null || item.dateKey === undefined ? item.key : `d${item.dateKey}`;
}
/*
 * Where one column of a grid starts and how wide it is, in px from the grid's
 * start, from the tracks and the gap as the browser resolved them.
 */
function columnSpan(grid, column) {
	const style = getComputedStyle(grid);
	const tracks = style.gridTemplateColumns.split(' ');
	const gap = parseFloat(style.columnGap) || 0;
	let start = 0;
	for (let index = 0; index < column; index += 1) {
		start += (parseFloat(tracks[index]) || 0) + gap;
	}
	return {
		start,
		size: parseFloat(tracks[column]) || 0,
	};
}
function pointsToGrid(points) {
	let maxX = 0;
	let maxY = 0;
	for (const point of points) {
		if (Number.isInteger(point.x) && point.x > maxX) {
			maxX = point.x;
		}
		if (Number.isInteger(point.y) && point.y > maxY) {
			maxY = point.y;
		}
	}
	const grid = Array.from({
		length: maxY + 1,
	}, () => {
		return new Array(maxX + 1).fill(null);
	});
	for (const point of points) {
		if (Number.isInteger(point.x) && Number.isInteger(point.y)) {
			grid[point.y][point.x] = point;
		}
	}
	return grid;
}
function padGrid(grid) {
	let cols = 0;
	for (const row of grid) {
		if (Array.isArray(row) && row.length > cols) {
			cols = row.length;
		}
	}
	return grid.map((row) => {
		const out = new Array(cols).fill(null);
		if (Array.isArray(row)) {
			for (let index = 0; index < row.length; index += 1) {
				out[index] = row[index];
			}
		}
		return out;
	});
}
// 2D array | {x,y,value} points | flat row → a padded 2D grid of raw cells.
function toMatrix(data) {
	if (!Array.isArray(data) || data.length === 0) {
		return [];
	}
	const first = data[0];
	if (Array.isArray(first)) {
		return padGrid(data);
	}
	if (first && typeof first === 'object' && Number.isInteger(first.x) && Number.isInteger(first.y)) {
		return padGrid(pointsToGrid(data));
	}
	return padGrid([data]);
}
export class UIHeatmap extends UICrosshairChart {
	static url = import.meta.url;
	static styles = {
		chartSelect: '../charts/chart-select.css',
		heatmap: './index.css',
	};
	static selectEvent = 'heatmap:select';
	static state = {
		data: null,
		mode: 'matrix',
		/* Matrix only. comfortable fills the width with tall cells that carry content; compact keeps small squares. Calendar is always compact. */
		density: 'comfortable',
		rowLabels: [],
		colLabels: [],
		/* top | bottom */
		colLabelPosition: 'top',
		/* Axis titles beside the row labels and along the column labels. */
		xLabel: '',
		yLabel: '',
		/* Title over the legend ramp. */
		legendLabel: '',
		/* Null keeps formatTick on the three legend ticks. A function receives the tick value. A bare binding would call it, so a template passes the function inside a .state= bag. */
		formatLegend: null,
		domain: null,
		/* sequential keeps one hue. diverging splits around center. heat warms along the shared heat ramp. */
		scale: 'sequential',
		/* Neutral value of a diverging scale. Sequential does not read it. */
		center: 0,
		/* Off: labels are text. On: they are buttons and emit heatmap:label-select. */
		interactiveLabels: false,
		weekStart: 0,
		start: null,
		end: null,
		showLegend: true,
		showValues: false,
		/* Framework tooltip= on cells. Off → no tip attr. */
		showTip: true,
		/* Outline the last heatmap:select cell. */
		selectHighlight: true,
		/* An arrow beside each side that can still scroll. At a reached side the arrow leaves and its room closes. */
		arrows: false,
		/* The selected cell's selection key, '' when none (see chartSelect.js). */
		selectedId: '',
		items: [],
		templateStyle: '',
		legendMin: '',
		legendMid: '',
		legendMax: '',
		hasData: false,
	};
	cellMap = new Map();
	hoverIndex = -1;
	formatTooltip = null;
	onConnect() {
		super.onConnect();
		this.syncMode();
		this.observe('mode', this.syncMode);
		this.rebuild();
		this.observe([
			'data',
			'mode',
			'density',
			'rowLabels',
			'colLabels',
			'colLabelPosition',
			'domain',
			'scale',
			'center',
			'interactiveLabels',
			'weekStart',
			'start',
			'end',
			'showValues',
			'showTip',
			'formatLegend',
		], this.rebuild);
		// Registered after rebuild, so the new weeks are in the items before it waits for them to paint.
		this.observe([
			'data',
			'mode',
			'start',
			'end',
		], this.showNewest);
	}
	onMount() {
		this.showNewest();
	}
	/*
	 * A calendar that loads data rests on its newest week, the inline end. A
	 * matrix keeps its place: its columns are not dates.
	 */
	async showNewest() {
		if (this.state.mode !== 'calendar') {
			return;
		}
		// The patch pass paints the new weeks first; the end is read after it.
		await this.nextFrame();
		if (this.isConnected) {
			this.refs.scroller?.scrollToEnd();
		}
	}
	// ui-scroll-area draws an arrow only beside a side that can still scroll.
	arrowsMode() {
		return this.state.arrows === true ? 'auto' : 'none';
	}
	isDiverging() {
		return this.state.scale === 'diverging';
	}
	isHeat() {
		return this.state.scale === 'heat';
	}
	centerValue() {
		const center = Number(this.state.center);
		if (Number.isFinite(center)) {
			return center;
		}
		return 0;
	}
	domainOf(values) {
		const override = this.state.domain;
		if (Array.isArray(override) && override.length === 2 && isFiniteNumber(override[0]) && isFiniteNumber(override[1])) {
			return {
				min: override[0],
				max: override[1],
			};
		}
		let min = Infinity;
		let max = -Infinity;
		let reach = 0;
		const center = this.centerValue();
		const diverging = this.isDiverging();
		for (const value of values) {
			if (isFiniteNumber(value)) {
				if (value < min) {
					min = value;
				}
				if (value > max) {
					max = value;
				}
				if (diverging) {
					const distance = Math.abs(value - center);
					if (distance > reach) {
						reach = distance;
					}
				}
			}
		}
		if (diverging) {
			return {
				min: center - reach,
				max: center + reach,
			};
		}
		if (min === Infinity) {
			return {
				min: 0,
				max: 0,
			};
		}
		return {
			min,
			max,
		};
	}
	intensityOf(value, min, max) {
		if (this.isDiverging()) {
			return this.divergingIntensity(value, min, max);
		}
		if (!isFiniteNumber(value)) {
			return -1;
		}
		const span = max - min || 1;
		const normalized = (value - min) / span;
		if (normalized <= 0) {
			return 0;
		}
		return Math.max(MIN_INTENSITY, Math.min(100, Math.round(normalized * 100)));
	}
	/*
	 * Distance from center over that side's half-span, after clamping to the
	 * domain. The same floor as the sequential ramp, so a small move still reads.
	 */
	divergingIntensity(value, min, max) {
		if (!isFiniteNumber(value)) {
			return -1;
		}
		const center = this.centerValue();
		const clamped = clamp(value, min, max);
		if (clamped === center) {
			return 0;
		}
		const span = clamped < center ? center - min : max - center;
		if (!span) {
			return 0;
		}
		const normalized = Math.abs(clamped - center) / span;
		if (normalized <= 0) {
			return 0;
		}
		return Math.max(MIN_INTENSITY, Math.min(100, Math.round(normalized * 100)));
	}
	heatSide(value, min, max) {
		if (!this.isDiverging() || !isFiniteNumber(value)) {
			return 0;
		}
		const clamped = clamp(value, min, max);
		const center = this.centerValue();
		if (clamped < center) {
			return -1;
		}
		if (clamped > center) {
			return 1;
		}
		return 0;
	}
	/*
	 * The fill rides on --cell-fill so the stylesheet can derive the text ink
	 * from it; background-color (not the shorthand) lets a data change transition.
	 */
	cellStyle(gridColumn, gridRow, intensity, side) {
		let style = `grid-column:${gridColumn};grid-row:${gridRow};`;
		if (this.isDiverging()) {
			if (intensity < 0) {
				return style;
			}
			const signed = side < 0 ? -intensity : intensity;
			style += `--cell-fill:${divergingFill(signed)};background-color:var(--cell-fill);`;
			return style;
		}
		// The shared heat ramp paints a heat cell; its level is the cell's share of the domain.
		if (this.isHeat()) {
			if (intensity < 0) {
				return style;
			}
			style += `--ramp-level:${intensity / 100};--cell-fill:var(--ramp-fill);background-color:var(--cell-fill);`;
			return style;
		}
		if (intensity > 0) {
			style += `--cell-fill:color-mix(in oklab, var(--heat-color) ${intensity}%, var(--heat-track));background-color:var(--cell-fill);`;
		}
		return style;
	}
	legendText(value) {
		const format = this.state.formatLegend;
		if (typeof format !== 'function') {
			return formatTick(value);
		}
		const text = format(value);
		if (text === null || text === undefined) {
			return '';
		}
		return String(text);
	}
	tooltipFor(parts, value, raw) {
		if (typeof this.formatTooltip === 'function') {
			return this.formatTooltip(parts, value, raw);
		}
		const head = parts.filter(Boolean).join(' · ');
		const label = cellLabel(raw);
		const content = cellContent(raw);
		let tail = label || (isFiniteNumber(value) ? String(value) : 'no data');
		if (content) {
			tail = `${tail} · ${content}`;
		}
		return head ? `${head}: ${tail}` : tail;
	}
	pushCell(items, options) {
		const cellIndex = this.cellMap.size;
		const empty = !isFiniteNumber(options.value);
		const label = cellLabel(options.raw);
		let text = label;
		if (!text && this.state.showValues && !empty) {
			text = String(options.value);
		}
		const tip = this.state.showTip === false ? '' : options.tooltip;
		const heat = this.isHeat() && !empty;
		const item = {
			key: `c${cellIndex}`,
			kind: 'cell',
			cellIndex,
			value: options.value,
			tooltip: tip,
			col: options.col,
			row: options.row,
			/* The grid column the cell sits in, the label column included, so the keys can scroll it into view. */
			track: options.gridColumn - 1,
			dateKey: options.dateKey ?? null,
			/* What the cell says, whether or not its tooltip shows. */
			summary: options.tooltip,
			text,
			sub: cellContent(options.raw),
			/* The heat ramp passes light yellows well below the strong share, so every heat cell takes its ink from its fill. */
			strong: heat || options.intensity >= STRONG_INTENSITY,
			ramp: heat ? 'heat' : '',
			cls: empty ? 'heatmap-cell is-empty' : 'heatmap-cell',
			style: this.cellStyle(options.gridColumn, options.gridRow, options.intensity, options.side),
		};
		this.cellMap.set(cellIndex, item);
		items.push(item);
	}
	// The host carries the mode, so the stylesheet's per-mode size defaults sit
	// on :host and a rule on ui-heatmap from outside still overrides them.
	syncMode() {
		this.dataset.mode = this.state.mode === 'calendar' ? 'calendar' : 'matrix';
	}
	rebuild() {
		this.cellMap = new Map();
		if (this.state.mode === 'calendar') {
			this.buildCalendar();
			return;
		}
		this.buildMatrix();
	}
	isComfortable() {
		return this.state.mode !== 'calendar' && this.state.density !== 'compact';
	}
	buildMatrix() {
		const grid = toMatrix(this.state.data);
		const rowLabels = Array.isArray(this.state.rowLabels) ? this.state.rowLabels : [];
		const colLabels = Array.isArray(this.state.colLabels) ? this.state.colLabels : [];
		const layout = {
			rowCount: grid.length,
			colCount: grid.length > 0 ? grid[0].length : 0,
			rowLabels,
			colLabels,
			hasRowLabels: rowLabels.length > 0,
			hasColLabels: colLabels.length > 0,
			labelsBelow: this.state.colLabelPosition === 'bottom',
		};
		layout.colOffset = layout.hasRowLabels ? 1 : 0;
		layout.rowOffset = layout.hasColLabels && !layout.labelsBelow ? 1 : 0;
		layout.labelRow = layout.labelsBelow ? layout.rowCount + 1 : 1;
		const flat = [];
		for (const row of grid) {
			for (const raw of row) {
				flat.push(cellValue(raw));
			}
		}
		const domain = this.domainOf(flat);
		const items = [];
		this.pushMatrixLabels(items, layout);
		this.pushMatrixCells(items, grid, domain, layout);
		// The stylesheet sizes the tracks per density; the builder only counts them.
		const labelRow = layout.hasColLabels ? ' auto' : '';
		const cellRows = `repeat(${layout.rowCount}, var(--heatmap-row-track))`;
		const rows = layout.labelsBelow ? `${cellRows}${labelRow}` : `${labelRow} ${cellRows}`;
		const template = `grid-template-columns:${layout.hasRowLabels ? ' auto' : ''} repeat(${layout.colCount}, var(--heatmap-col-track));grid-template-rows:${rows};`;
		this.commit(items, template, domain, layout.rowCount > 0 && layout.colCount > 0);
	}
	pushAxisLabel(items, entry, spec) {
		const interactive = this.state.interactiveLabels === true;
		items.push({
			key: spec.key,
			kind: spec.kind,
			text: axisLabelText(entry),
			tooltip: interactive ? axisLabelTip(entry) : '',
			button: interactive,
			axis: spec.axis,
			labelIndex: spec.index,
			cls: spec.cls,
			style: spec.style,
		});
	}
	pushMatrixLabels(items, layout) {
		if (layout.hasRowLabels && layout.hasColLabels) {
			items.push({
				key: 'corner',
				kind: 'corner',
				text: '',
				cls: 'heatmap-corner',
				style: `grid-column:1;grid-row:${layout.labelRow};`,
			});
		}
		if (layout.hasColLabels) {
			for (let col = 0; col < layout.colCount; col += 1) {
				this.pushAxisLabel(items, layout.colLabels[col], {
					key: `cl${col}`,
					kind: 'collabel',
					axis: 'col',
					index: col,
					cls: 'heatmap-label heatmap-col-label',
					style: `grid-column:${col + 1 + layout.colOffset};grid-row:${layout.labelRow};`,
				});
			}
		}
		if (layout.hasRowLabels) {
			for (let row = 0; row < layout.rowCount; row += 1) {
				this.pushAxisLabel(items, layout.rowLabels[row], {
					key: `rl${row}`,
					kind: 'rowlabel',
					axis: 'row',
					index: row,
					cls: 'heatmap-label heatmap-row-label',
					style: `grid-column:1;grid-row:${row + 1 + layout.rowOffset};`,
				});
			}
		}
	}
	pushMatrixCells(items, grid, domain, layout) {
		for (let row = 0; row < layout.rowCount; row += 1) {
			for (let col = 0; col < layout.colCount; col += 1) {
				const raw = grid[row][col];
				const value = cellValue(raw);
				const colTip = layout.hasColLabels ? axisLabelText(layout.colLabels[col]) : `Col ${col + 1}`;
				const rowTip = layout.hasRowLabels ? axisLabelText(layout.rowLabels[row]) : `Row ${row + 1}`;
				this.pushCell(items, {
					raw,
					value,
					col,
					row,
					gridColumn: col + 1 + layout.colOffset,
					gridRow: row + 1 + layout.rowOffset,
					intensity: this.intensityOf(value, domain.min, domain.max),
					side: this.heatSide(value, domain.min, domain.max),
					tooltip: this.tooltipFor([
						rowTip,
						colTip,
					], value, raw),
				});
			}
		}
	}
	calendarSums() {
		const sums = new Map();
		if (!Array.isArray(this.state.data)) {
			return sums;
		}
		for (const entry of this.state.data) {
			const dayKey = toUtcDay(entry?.date);
			if (!Number.isFinite(dayKey)) {
				continue;
			}
			const value = Number(entry?.value);
			const prior = sums.get(dayKey) ?? 0;
			sums.set(dayKey, prior + (Number.isFinite(value) ? value : 0));
		}
		return sums;
	}
	calendarRange(sums) {
		const explicitStart = toUtcDay(this.state.start);
		const explicitEnd = toUtcDay(this.state.end);
		const keys = [...sums.keys()];
		let start = Number.isFinite(explicitStart) ? explicitStart : Math.min(...keys);
		let end = Number.isFinite(explicitEnd) ? explicitEnd : Math.max(...keys);
		if (!Number.isFinite(start) || !Number.isFinite(end)) {
			end = toUtcDay(Date.now());
			start = end - DEFAULT_SPAN;
		}
		return {
			start,
			end,
			explicitStart,
		};
	}
	// Keyed by year and month: a year-long range starts and ends in the same month, and both get a label.
	pushMonthLabel(items, dayMs, column, monthSeen) {
		const at = new Date(dayMs);
		const month = at.getUTCMonth();
		const monthKey = (at.getUTCFullYear() * 12) + month;
		if (monthSeen.has(monthKey)) {
			return;
		}
		monthSeen.add(monthKey);
		items.push({
			key: `mo${column}`,
			kind: 'monthlabel',
			text: MONTH_LABELS[month],
			cls: 'heatmap-label heatmap-month-label',
			style: `grid-column:${column + 1};grid-row:1;`,
		});
	}
	pushCalendarCell(items, dayMs, column, weekStart, sums, domain) {
		const weekday = weekdayIndex(dayMs, weekStart);
		const value = sums.has(dayMs) ? sums.get(dayMs) : null;
		const at = new Date(dayMs);
		const label = `${MONTH_LABELS[at.getUTCMonth()]} ${at.getUTCDate()}, ${at.getUTCFullYear()}`;
		this.pushCell(items, {
			raw: value,
			value,
			col: column,
			row: weekday,
			dateKey: dayMs,
			gridColumn: column + 1,
			gridRow: weekday + 2,
			intensity: this.intensityOf(value, domain.min, domain.max),
			side: this.heatSide(value, domain.min, domain.max),
			tooltip: this.tooltipFor([label], value, value),
		});
	}
	/**
	 * One entry per calendar row, every other row named, from the week's first day.
	 * @returns {{key: string, text: string}[]} Seven rows; an unnamed row has ''.
	 */
	weekdayRows() {
		const weekStart = Number(this.state.weekStart) || 0;
		const rows = new Array(7);
		for (let row = 0; row < 7; row += 1) {
			rows[row] = {
				key: `wd${row}`,
				text: row % 2 === 1 ? WEEKDAY_LABELS[(row + weekStart) % 7] : '',
			};
		}
		return rows;
	}
	weekdayRow(row) {
		return componentHTML`<div class="heatmap-label heatmap-weekday-label">${row.text}</div>`;
	}
	weekdaysLive() {
		return this.each(this.weekdayRows(), this.weekdayRow, weekdayKey);
	}
	weekdaysHidden() {
		return this.state.mode !== 'calendar';
	}
	buildCalendar() {
		const sums = this.calendarSums();
		const weekStart = Number(this.state.weekStart) || 0;
		const range = this.calendarRange(sums);
		const gridStart = startOfWeek(range.start, weekStart);
		const domain = this.domainOf([...sums.values()]);
		const items = [];
		const monthSeen = new Set();
		let lastColumn = -1;
		for (let dayMs = gridStart; dayMs <= range.end; dayMs += DAY_MS) {
			const elapsed = dayMs - gridStart;
			const column = Math.floor(elapsed / WEEK_MS);
			if (column !== lastColumn) {
				lastColumn = column;
				this.pushMonthLabel(items, dayMs, column, monthSeen);
			}
			this.pushCalendarCell(items, dayMs, column, weekStart, sums, domain);
		}
		const totalSpan = range.end - gridStart;
		const weeks = Math.floor(totalSpan / WEEK_MS);
		const template = `grid-template-columns: repeat(${weeks + 1}, var(--heatmap-col-track));grid-template-rows: auto repeat(7, var(--heatmap-row-track));`;
		this.commit(items, template, domain, sums.size > 0 || Number.isFinite(range.explicitStart));
	}
	commit(items, template, domain, hasData) {
		const mid = this.isDiverging() ? this.centerValue() : (domain.min + domain.max) / 2;
		this.state.legendMin = this.legendText(domain.min);
		this.state.legendMid = this.legendText(mid);
		this.state.legendMax = this.legendText(domain.max);
		this.state.templateStyle = template;
		this.state.hasData = hasData;
		this.state.items = items;
	}
	cellFromEvent(domEvent) {
		const target = domEvent.target?.closest?.('.heatmap-cell');
		if (!target) {
			return null;
		}
		return this.cellMap.get(Number(target.dataset.index)) ?? null;
	}
	cellPayload(item) {
		return {
			value: item.value,
			col: item.col,
			row: item.row,
			dateKey: item.dateKey,
			index: item.cellIndex,
		};
	}
	handlePointerOver(domEvent) {
		const item = this.cellFromEvent(domEvent);
		if (!item) {
			return;
		}
		if (this.hoverIndex === item.cellIndex) {
			return;
		}
		this.hoverIndex = item.cellIndex;
		this.emit('heatmap:hover', this.cellPayload(item));
	}
	handlePointerLeave() {
		this.hoverIndex = -1;
	}
	handleLabelClick(domEvent) {
		const button = domEvent.currentTarget;
		const axis = button?.dataset?.axis;
		if (axis !== 'row' && axis !== 'col') {
			return;
		}
		this.emit('heatmap:label-select', {
			axis,
			index: Number(button.dataset.index),
			label: button.dataset.label ?? '',
		});
	}
	handleClick(domEvent) {
		const item = this.cellFromEvent(domEvent);
		if (!item) {
			return;
		}
		this.selectCell(item);
	}
	selectCell(item) {
		const key = cellSelectionKey(item);
		toggleChartSelection(this, key, {
			...this.cellPayload(item),
			id: key,
			mark: 'cell',
		});
	}
	/* Every cell, empty days included as a press takes them, placed by its column and row so the arrows walk the grid. */
	markRows() {
		const items = this.state.items;
		const marks = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			if (item.kind === 'cell') {
				marks.push({
					...item,
					key: cellSelectionKey(item),
					x: item.col * MARK_PITCH,
					y: item.row * MARK_PITCH,
					width: MARK_SIZE,
					height: MARK_SIZE,
				});
			}
		}
		return marks;
	}
	selectMark(domEvent, row) {
		this.selectCell(row);
	}
	/*
	 * A calendar rests on its newest week, so when no press or selection holds
	 * a place the keys start on its newest day, where the reader is looking.
	 */
	cursorStart(rows) {
		const start = super.cursorStart(rows);
		const first = rows[0]?.key;
		if (this.state.mode === 'calendar' && start === 0 && first !== this.cursorAnchor && first !== this.state.selectedId) {
			return rows.length - 1;
		}
		return start;
	}
	/* The keys may walk to a week the scroller has left behind, so the cursor's column comes into view. */
	showCursor(rows, index) {
		super.showCursor(rows, index);
		const grid = this.refs.grid;
		if (!grid) {
			return;
		}
		const span = columnSpan(grid, rows[index].track);
		this.refs.scroller?.scrollToSpan(span.start, span.size, 'nearest', 'smooth', 'inline');
	}
	heatmapAriaLabel() {
		return this.state.legendLabel || (this.state.mode === 'calendar' ? 'Calendar heatmap' : 'Heatmap');
	}
	/* The sub label stays a hidden attribute (keep:light): a row function takes no part, and the flag is the row's own item. */
	cellRow(item) {
		if (item.kind === 'cell') {
			// tooltip= is a behavior — componentPartial only (not componentHTML).
			return this.partial`<div class=${item.cls} data-direction="column" data-align="center" data-justify="center" data-index=${item.cellIndex} ?data-strong=${item.strong} data-ramp=${item.ramp} data-mark="cell" ?data-selected=${this.state.selectHighlight !== false && cellSelectionKey(item) === this.state.selectedId} ?data-cursor=${this.markCursor(cellSelectionKey(item))} style=${item.style} tooltip=${item.tooltip}><span class="heatmap-val truncate">${item.text}</span><span class="heatmap-sub truncate" ?hidden=${!item.sub}>${item.sub}</span></div>`;
		}
		if (item.button) {
			return this.partial`<ui-button class=${item.cls} style=${item.style} data-axis=${item.axis} data-index=${item.labelIndex} data-label=${item.text} .state.text=${item.text} .state.tooltip=${item.tooltip} .state.variant=${'ghost'} .state.tone=${'muted'} .state.size=${'xs'} @button:click=${this.handleLabelClick}></ui-button>`;
		}
		return componentHTML`<div class=${item.cls} style=${item.style}>${item.text}</div>`;
	}
	// One heat legend step, painted by the same ramp as the cells at that share of the domain.
	legendStep(level) {
		return componentHTML`<span class="heatmap-legend-step" data-ramp="heat" style=${`--ramp-level:${level}`}></span>`;
	}
	/*
	 * each() so selectedId and cursorKey re-paint data-selected and data-cursor.
	 * list() only re-diffs on the items path; light rows have no assignState
	 * child to receive a stamp. Key closes over both (keyFn is unbound — cannot
	 * use this.state). A flip remounts only the previous and the next cell.
	 */
	cellsLive() {
		const selectedId = this.state.selectedId;
		const cursorKey = this.state.cursorKey;
		const highlight = this.state.selectHighlight !== false;
		return this.each(this.state.items, this.cellRow, (item) => {
			if (item.kind === 'cell') {
				const key = cellSelectionKey(item);
				return `${highlight && key === selectedId ? 'sel:' : ''}${key === cursorKey ? 'cur:' : ''}${item.key}`;
			}
			if (item.button) {
				return `btn:${item.key}`;
			}
			return item.key;
		});
	}
	densityAttr() {
		return this.isComfortable() ? 'comfortable' : 'compact';
	}
	render() {
		this.html`
			<div class="heatmap chart-select-scope" data-direction="column" data-gap="xs" data-mode=${this.state.mode}
				data-density=${this.densityAttr} data-scale=${this.state.scale} data-col-labels=${this.state.colLabelPosition}>
				${this.xTitlePart}
				<div class="heatmap-body" data-direction="row" data-align="center" data-gap="xs" role=${this.plotRole} tabindex=${this.plotTabIndex}
					aria-roledescription=${this.plotRoleDescription} aria-describedby=${this.plotKeyHint} aria-label=${this.heatmapAriaLabel}
					@keydown=${this.handlePlotKeydown} @focusout=${this.handlePlotFocusOut}>
					${this.yTitlePart}
					${this.weekdaysPart}
					<ui-scroll-area #scroller class="heatmap-scroll" .state.orientation=${'horizontal'} .state.maxHeight=${''}
						.state.padding=${'none xs xs none'} .state.arrows=${this.arrowsMode} .state.arrowPlacement=${'edges'}>
						<div #grid class="heatmap-grid" style=${this.state.templateStyle}
							@pointerover=${this.handlePointerOver} @pointerleave=${this.handlePointerLeave} @click=${this.handleClick}>
							${this.cellsLive}
						</div>
					</ui-scroll-area>
				</div>
				${this.legendPart}
				${this.renderKeyStatus()}
			</div>
		`;
	}
	legendHidden() {
		return this.state.showLegend !== true || this.state.hasData !== true;
	}
	// The x axis title is in the DOM only while it has words.
	xTitlePart() {
		if (!this.state.xLabel) {
			return '';
		}
		return this.htmlElement`<div class="heatmap-x-title">${this.state.xLabel}</div>`;
	}
	// The y axis title is in the DOM only while it has words.
	yTitlePart() {
		if (!this.state.yLabel) {
			return '';
		}
		return this.htmlElement`<div class="heatmap-y-title">${this.state.yLabel}</div>`;
	}
	// The weekday labels are in the DOM only in calendar mode.
	weekdaysPart() {
		if (this.weekdaysHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="heatmap-weekdays">
				<span class="heatmap-label heatmap-month-label heatmap-weekdays-head" aria-hidden="true">Jan</span>
				${this.weekdaysLive}
			</div>
		`;
	}
	// The legend is in the DOM only while showLegend is on and the chart has data.
	legendPart() {
		if (this.legendHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="heatmap-legend" data-direction="row" data-inline data-align="end" data-gap="sm">
				${this.legendTitlePart}
				<div class="heatmap-legend-scale" data-direction="column" data-gap="2xs">
					${this.legendRampPart}
					${this.legendStepsPart}
					<div class="heatmap-legend-ticks" data-direction="row" data-justify="between" data-gap="sm">
						<span>${this.state.legendMin}</span>
						<span>${this.state.legendMid}</span>
						<span>${this.state.legendMax}</span>
					</div>
				</div>
			</div>
		`;
	}
	// The legend title is in the DOM only while it has words.
	legendTitlePart() {
		if (!this.state.legendLabel) {
			return '';
		}
		return this.htmlElement`<span class="heatmap-legend-title">${this.state.legendLabel}</span>`;
	}
	// The gradient bar is in the DOM for every scale but heat.
	legendRampPart() {
		if (this.state.scale === 'heat') {
			return '';
		}
		return this.htmlElement`<span class="heatmap-legend-ramp"></span>`;
	}
	// The heat steps are in the DOM only on the heat scale.
	legendStepsPart() {
		if (this.state.scale !== 'heat') {
			return '';
		}
		return this.htmlElement`<div class="heatmap-legend-steps" data-direction="row" data-gap="2xs">${this.each(HEAT_LEGEND_LEVELS, this.legendStep)}</div>`;
	}
}
customElements.define('ui-heatmap', UIHeatmap);
