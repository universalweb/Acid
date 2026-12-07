/**
 * <i0-component name="mekko-chart" tag="ui-mekko-chart" version="1.2.3">
 *
 * NAME: mekko-chart
 * TAG: ui-mekko-chart
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Mekko (Marimekko): column widths are each category's share of the
 * total and segments stack to 100% within each column — a two-way
 * part-of-a-whole.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-mekko-chart .state.categories=${['Enterprise', 'SMB']}
 *     .state.series=${[
 *       { label: 'Northwind', values: [42, 9] },
 *       { label: 'Contoso', values: [25, 14] },
 *     ]}></ui-mekko-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIMekkoChart } from './index.js';
 *   const host = new UIMekkoChart({ categories, series });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * mekko-chart:select { id:string (seriesId:column), item:object|null (the series), label:string, value:number, pct:number, seriesId:string, series:string, index:number, mark:'segment', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-bar-chart
 * ui-treemap
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIChart } from 'uwc/charts/chartBase.js';
import { chartAxisStateDefaults } from 'uwc/charts/chartLayout.js';
import {
	axisTicks,
	fitText,
	formatTick,
	GLYPH_ADVANCE,
	normalizeValueSeries,
	sourceRowById,
} from 'uwc/charts/chartMath.js';
import {
	cloneValueSeries,
	lerpValueSeries,
} from 'uwc/charts/chartMotion.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
const VIEW_HEIGHT = 320;
const PAD = {
	top: 12,
	right: 12,
	bottom: 44,
	left: 44,
};
/* Surface gaps between columns and between stacked segments. */
const COLUMN_GAP = 3;
const SEGMENT_GAP = 2;
const LABEL_SIZE = 11;
/* Both axes are shares: fixed quarter ticks, no data-derived domain to re-derive mid-tween. */
const SHARE_DOMAIN = {
	ticks: [
		0,
		25,
		50,
		75,
		100,
	],
	domainMin: 0,
	domainMax: 100,
};
function percentLabel(value) {
	return `${value}%`;
}
function shareText(part, whole) {
	return whole > 0 ? `${Math.round((part / whole) * 100)}%` : '0%';
}
function columnTotals(series, columnCount) {
	const totals = new Array(columnCount).fill(0);
	const seriesCount = series.length;
	for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex += 1) {
		const values = series[seriesIndex].values;
		for (let column = 0; column < columnCount; column += 1) {
			totals[column] += Math.max(0, values[column] ?? 0);
		}
	}
	return totals;
}
export class UIMekkoChart extends UIChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartMarks: '../charts/chart-marks.css',
		chartSelect: '../charts/chart-select.css',
		mekkoChart: './index.css',
	};
	static selectEvent = 'mekko-chart:select';
	static bodyKeys = ['cells'];
	static state = {
		/* One column per category; its width is the category's share of the grand total. */
		categories: [],
		/* [{ id?, label, values, color? }] — segments stack to 100% within each column. */
		series: [],
		showValues: true,
		showTip: true,
		cells: [],
		...chartAxisStateDefaults(),
	};
	paintSeries = [];
	onConnect() {
		super.onConnect();
		this.paintSeries = normalizeValueSeries(this.state.series);
		this.observe(['series'], this.onSeriesTarget);
		this.observe([
			'categories',
			...this.constructor.viewKeys,
			'showValues',
			'showTip',
			'showGrid',
			'selectedId',
			'cursorKey',
			'legendSelection',
		], this.syncCells);
		this.syncCells();
	}
	onSeriesTarget() {
		this.tweenPaint(cloneValueSeries(this.paintSeries), normalizeValueSeries(this.state.series), lerpValueSeries, this.applySeries);
	}
	applySeries(mid) {
		this.paintSeries = mid;
		this.syncCells();
	}
	columnCount() {
		const categories = Array.isArray(this.state.categories) ? this.state.categories.length : 0;
		let longest = 0;
		const series = this.paintSeries;
		const seriesCount = series.length;
		for (let index = 0; index < seriesCount; index += 1) {
			longest = Math.max(longest, series[index].values.length);
		}
		return Math.max(categories, longest);
	}
	syncCells() {
		const width = this.viewWidth();
		const plot = {
			left: PAD.left,
			right: width - PAD.right,
			top: PAD.top,
			bottom: VIEW_HEIGHT - PAD.bottom,
		};
		const series = this.paintSeries;
		const columnCount = this.columnCount();
		const totals = columnTotals(series, columnCount);
		let grand = 0;
		for (let column = 0; column < columnCount; column += 1) {
			grand += totals[column];
		}
		const cells = [];
		this.pushAxis(cells, plot);
		const plotWidth = plot.right - plot.left;
		let cursor = plot.left;
		for (let column = 0; column < columnCount; column += 1) {
			const span = grand > 0 ? (totals[column] / grand) * plotWidth : 0;
			this.pushColumn(cells, {
				column,
				x: cursor + (COLUMN_GAP / 2),
				w: Math.max(0, span - COLUMN_GAP),
				total: totals[column],
				grand,
				plot,
			});
			cursor += span;
		}
		const legendItems = [];
		const seriesCount = series.length;
		for (let index = 0; index < seriesCount; index += 1) {
			legendItems.push({
				id: series[index].id,
				label: series[index].label,
				color: series[index].color,
				tip: series[index].label,
			});
		}
		this.assignState({
			cells: grand > 0 ? cells : [],
			legendItems,
		});
	}
	pushAxis(cells, plot) {
		const ticks = axisTicks(SHARE_DOMAIN, plot.bottom, plot.top, percentLabel);
		const tickCount = ticks.length;
		for (let index = 0; index < tickCount; index += 1) {
			const tick = ticks[index];
			if (this.state.showGrid !== false) {
				cells.push({
					id: `grid:${tick.id}`,
					kind: 'line',
					lineClass: tick.value === 0 ? 'chart-axis-line' : 'chart-grid-line',
					x1: plot.left,
					x2: plot.right,
					y1: tick.pos,
					y2: tick.pos,
				});
			}
			cells.push({
				id: `tick:${tick.id}`,
				kind: 'text',
				textClass: 'chart-tick-label',
				x: plot.left - 8,
				y: tick.pos + 4,
				anchor: 'end',
				label: tick.label,
			});
		}
	}
	/*
	 * One column: segments stack bottom-up by share of the column total. After
	 * the first, each segment gives up SEGMENT_GAP at its lower edge, so the
	 * column keeps its true top and the fills read apart.
	 */
	pushColumn(cells, frame) {
		const categories = Array.isArray(this.state.categories) ? this.state.categories : [];
		const category = categories[frame.column] == null ? String(frame.column + 1) : String(categories[frame.column]);
		const plotHeight = frame.plot.bottom - frame.plot.top;
		const tipsOn = this.state.showTip !== false;
		const series = this.paintSeries;
		const seriesCount = series.length;
		let stacked = 0;
		for (let index = 0; index < seriesCount; index += 1) {
			const row = series[index];
			const value = Math.max(0, row.values[frame.column] ?? 0);
			if (value <= 0 || frame.total <= 0) {
				continue;
			}
			const height = (value / frame.total) * plotHeight;
			const segmentTop = frame.plot.bottom - stacked - height;
			const gap = stacked > 0 && height > SEGMENT_GAP + 1 ? SEGMENT_GAP : 0;
			const share = shareText(value, frame.total);
			const fits = frame.w >= (share.length * LABEL_SIZE * GLYPH_ADVANCE) + 6 && height - gap >= LABEL_SIZE + 3;
			const key = `${row.id}:${frame.column}`;
			const summary = joinTip([
				row.label,
				category,
				formatTick(value),
				`${share} of ${category}`,
				`${shareText(value, frame.grand)} of all`,
			]);
			cells.push({
				id: key,
				kind: 'segment',
				selected: key === this.state.selectedId,
				cursor: this.markCursor(key),
				legendMuted: this.legendMuted(row.id),
				seriesId: row.id,
				seriesLabel: row.label,
				column: frame.column,
				category,
				value,
				pct: Math.round((value / frame.total) * 1000) / 10,
				x: frame.x,
				y: segmentTop,
				w: frame.w,
				h: Math.max(0, height - gap),
				style: `--segment-fill:${row.color}`,
				label: share,
				showLabel: this.state.showValues !== false && fits,
				summary,
				tip: tipsOn ? summary : '',
			});
			stacked += height;
		}
		cells.push({
			id: `cat:${frame.column}`,
			kind: 'text',
			textClass: 'chart-tick-label',
			x: frame.x + (frame.w / 2),
			y: frame.plot.bottom + 15,
			anchor: 'middle',
			label: fitText(category, frame.w + COLUMN_GAP, 11),
		});
		cells.push({
			id: `share:${frame.column}`,
			kind: 'text',
			textClass: 'chart-row-sublabel',
			x: frame.x + (frame.w / 2),
			y: frame.plot.bottom + 29,
			anchor: 'middle',
			label: frame.w >= 22 ? shareText(frame.total, frame.grand) : '',
		});
	}
	/* The mark label stays a hidden attribute (keep:light, keep:svg): a row function takes no part, and an svg text rooted in a part would parse outside SVG. */
	cellRow(cell) {
		if (cell.kind === 'text') {
			return this.partial`
				<svg class="mekko-cell" x=${cell.x} y=${cell.y} width="1" height="1" overflow="visible">
					<text class=${cell.textClass} text-anchor=${cell.anchor}>${cell.label}</text>
				</svg>`;
		}
		if (cell.kind === 'line') {
			return this.partial`
				<svg class="mekko-cell" width="100%" height="100%" overflow="visible">
					<line class=${cell.lineClass} x1=${cell.x1} y1=${cell.y1} x2=${cell.x2} y2=${cell.y2}></line>
				</svg>`;
		}
		return this.partial`
			<svg class="mekko-cell" data-mark="group" ?data-selected=${cell.selected} ?data-cursor=${cell.cursor} ?data-legend-muted=${cell.legendMuted} x=${cell.x} y=${cell.y} width=${cell.w} height=${cell.h} style=${cell.style}>
				<rect class="mekko-segment chart-mark" width="100%" height="100%" tooltip=${cell.tip} @click=${this.handleSegmentClick}></rect>
				<text class="chart-mark-label" data-on-fill x="50%" y="50%" dominant-baseline="central" text-anchor="middle" ?hidden=${!cell.showLabel}>${cell.label}</text>
			</svg>`;
	}
	/* The segments, keyed by series and column, in the boxes they paint; the keys walk them the way they sit. */
	markRows() {
		const cells = this.state.cells;
		const marks = [];
		const count = cells.length;
		for (let index = 0; index < count; index += 1) {
			const cell = cells[index];
			if (cell.kind === 'segment') {
				marks.push({
					...cell,
					key: cell.id,
				});
			}
		}
		return marks;
	}
	selectMark(domEvent, row) {
		this.handleSegmentClick(domEvent, row);
	}
	/* A segment is one series' value in one category column; the item is the caller's series. */
	handleSegmentClick(domEvent, cell) {
		if (cell?.kind !== 'segment') {
			return;
		}
		toggleChartSelection(this, cell.id, {
			id: cell.id,
			item: sourceRowById(this.state.series, cell.seriesId),
			label: cell.category,
			value: cell.value,
			pct: cell.pct,
			seriesId: cell.seriesId,
			series: cell.seriesLabel,
			index: cell.column,
			mark: 'segment',
		});
	}
	/* A fixed band: the width follows the plot, the height stays. */
	viewHeight() {
		return VIEW_HEIGHT;
	}
	hideEmpty() {
		return this.state.cells.length > 0;
	}
	hideBody() {
		return this.state.cells.length === 0;
	}
	chartAriaLabel() {
		return this.state.label || 'Mekko chart';
	}
	// The plot area leaves with the last cell; chartBase.plotBox answers null then.
	plotAreaPart() {
		if (this.hideBody()) {
			return '';
		}
		return this.htmlElement`
			<div class="chart-plot-area" data-grid data-gap="sm" role=${this.plotRole} tabindex=${this.plotTabIndex}
				aria-roledescription=${this.plotRoleDescription} aria-describedby=${this.plotKeyHint} aria-label=${this.chartAriaLabel}
				@keydown=${this.handlePlotKeydown} @focusout=${this.handlePlotFocusOut}>
				${this.headingPart}
				${this.yLabelPart}
				<div #plot class="chart-plot" ?data-motion=${this.state.motion}>
					<svg class="chart-svg" viewBox=${this.viewBox} style=${this.inkStyle} aria-hidden="true">${this.list('cells', this.cellRow)}</svg>
				</div>
				${this.xLabelPart}
			</div>`;
	}
	render() {
		this.html`
			<div class="mekko-chart chart-shell"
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
customElements.define('ui-mekko-chart', UIMekkoChart);
