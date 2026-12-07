/**
 * <i0-component name="waterfall-chart" tag="ui-waterfall-chart" version="1.3.4">
 *
 * NAME: waterfall-chart
 * TAG: ui-waterfall-chart
 * VERSION: 1.3.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Waterfall: a running total built step by step. Increases and
 * decreases float from the running level, total bars stand on zero,
 * with signed labels, dashed connectors and a kind legend. Hover shows
 * X and Y guide lines snapped to the nearest step, with its tooltip; a
 * click anywhere in the plot selects that step.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-waterfall-chart .state.items=${[
 *     { label: 'Revenue', value: 420, total: true },
 *     { label: 'COGS', value: -180 },
 *     { label: 'Gross', total: true },
 *     { label: 'Opex', value: -95 },
 *     { label: 'Net', total: true },
 *   ]}></ui-waterfall-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIWaterfallChart } from './index.js';
 *   const host = new UIWaterfallChart({ items });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * waterfall-chart:select { id:string, item:object, label:string, value:number, total:number, step:'up'|'down'|'total', index:number, mark:'bar', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-bar-chart
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIChart } from 'uwc/charts/chartBase.js';
import { chartCrosshairStateDefaults } from 'uwc/charts/chartCrosshair.js';
import { chartAxisStateDefaults } from 'uwc/charts/chartLayout.js';
import {
	axisTicks,
	CHART_NEGATIVE,
	CHART_POSITIVE,
	domainTicks,
	extentOf,
	fitText,
	formatTick,
	scaleLinear,
} from 'uwc/charts/chartMath.js';
import { lerpRowsById } from 'uwc/charts/chartMotion.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
const VIEW_HEIGHT = 300;
const PAD = {
	top: 22,
	right: 12,
	bottom: 38,
	left: 52,
};
/* Share of each category slot left empty between bars. */
const SLOT_GAP = 0.3;
const VALUE_KEYS = ['value'];
const TOTAL_FILL = 'var(--chart-total, color-mix(in oklab, var(--text-muted, currentColor) 60%, var(--background-panel, Canvas)))';
const KIND_FILLS = {
	up: CHART_POSITIVE,
	down: CHART_NEGATIVE,
	total: TOTAL_FILL,
};
function normalizeSteps(items) {
	const list = Array.isArray(items) ? items : [];
	const out = [];
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const raw = list[index];
		if (!raw || typeof raw !== 'object') {
			continue;
		}
		const value = Number(raw.value);
		const hasValue = raw.value !== null && raw.value !== undefined && raw.value !== '' && Number.isFinite(value);
		out.push({
			id: String(raw.id ?? raw.label ?? index),
			label: String(raw.label ?? raw.id ?? index + 1),
			value: hasValue ? value : 0,
			hasValue,
			total: raw.total === true,
			source: raw,
		});
	}
	return out;
}
/* A new step grows from nothing. */
function enterStep(target) {
	return {
		id: target.id,
		value: 0,
	};
}
function lerpSteps(from, to, progress) {
	return lerpRowsById(from, to, progress, VALUE_KEYS, enterStep);
}
/*
 * Running totals. A step floats from the running total to its new level; a
 * total bar stands on zero at the running total, and a total that carries a
 * value (an opening or restated balance) resets the running total to it.
 */
function walkSteps(steps) {
	const out = [];
	let running = 0;
	const count = steps.length;
	for (let index = 0; index < count; index += 1) {
		const step = steps[index];
		if (step.total) {
			if (step.hasValue) {
				running = step.value;
			}
			out.push({
				...step,
				kind: 'total',
				from: 0,
				to: running,
			});
			continue;
		}
		const from = running;
		running += step.value;
		out.push({
			...step,
			kind: step.value < 0 ? 'down' : 'up',
			from,
			to: running,
		});
	}
	return out;
}
function walkExtent(walk) {
	const values = [0];
	const count = walk.length;
	for (let index = 0; index < count; index += 1) {
		values.push(walk[index].from, walk[index].to);
	}
	return extentOf(values);
}
/* An abbreviated number with an explicit sign, so a change reads as a direction. */
function signedTick(value) {
	if (value > 0) {
		return `+${formatTick(value)}`;
	}
	if (value < 0) {
		return `−${formatTick(Math.abs(value))}`;
	}
	return formatTick(0);
}
export class UIWaterfallChart extends UIChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartMarks: '../charts/chart-marks.css',
		chartSelect: '../charts/chart-select.css',
		chartCrosshair: '../charts/chart-crosshair.css',
		waterfallChart: './index.css',
	};
	static selectEvent = 'waterfall-chart:select';
	static bodyKeys = ['stepCount'];
	static state = {
		/* [{ id?, label, value, total? }] — total: true draws the running total (a value resets it). */
		items: [],
		showValues: true,
		showConnectors: true,
		showTip: true,
		increaseLabel: 'Increase',
		decreaseLabel: 'Decrease',
		totalLabel: 'Total',
		cells: [],
		stepCount: 0,
		...chartAxisStateDefaults(),
		...chartCrosshairStateDefaults(),
	};
	static legendMinimum = 2;
	/* The steps are one run: Left and Right walk them in order, and Up and Down stay. */
	static keyWalk = 'series';
	paintSteps = [];
	domain = domainTicks(0, 1, 5);
	onConnect() {
		super.onConnect();
		this.paintSteps = this.targetSteps();
		this.observe(['items'], this.onItemsTarget);
		this.observe([
			...this.constructor.viewKeys,
			'showValues',
			'showConnectors',
			'showTip',
			'showGrid',
			'increaseLabel',
			'decreaseLabel',
			'totalLabel',
			'selectedId',
			'cursorKey',
			'legendSelection',
		], this.syncCells);
		this.syncCells();
	}
	onItemsTarget() {
		this.tweenPaint(this.paintSteps, this.targetSteps(), lerpSteps, this.applySteps);
	}
	applySteps(mid) {
		this.paintSteps = mid;
		this.syncCells();
	}
	/* The value axis comes from the TARGET walk, so a mid-tween frame never re-derives it. */
	targetSteps() {
		const steps = normalizeSteps(this.state.items);
		const extent = walkExtent(walkSteps(steps));
		this.domain = domainTicks(extent.min, extent.max, 5);
		return steps;
	}
	syncCells() {
		const width = this.viewWidth();
		const plot = {
			left: PAD.left,
			right: width - PAD.right,
			top: PAD.top,
			bottom: VIEW_HEIGHT - PAD.bottom,
		};
		const walk = walkSteps(this.paintSteps);
		const cells = [];
		this.pushGrid(cells, plot);
		const count = walk.length;
		const slot = (plot.right - plot.left) / Math.max(1, count);
		const barWidth = slot * (1 - SLOT_GAP);
		const kinds = new Set();
		for (let index = 0; index < count; index += 1) {
			const step = walk[index];
			kinds.add(step.kind);
			const x = plot.left + (index * slot) + ((slot - barWidth) / 2);
			this.pushStep(cells, step, x, barWidth, plot);
			if (this.state.showConnectors !== false && index + 1 < count) {
				const level = this.yOf(step.to, plot);
				cells.push({
					id: `${step.id}:link`,
					kind: 'link',
					x1: x + barWidth,
					x2: x + slot,
					y1: level,
					y2: level,
				});
			}
			cells.push({
				id: `${step.id}:cat`,
				kind: 'text',
				textClass: 'chart-tick-label',
				x: x + (barWidth / 2),
				y: plot.bottom + 16,
				anchor: 'middle',
				label: fitText(step.label, slot - 4, 11),
			});
		}
		this.assignState({
			cells,
			stepCount: count,
			legendItems: this.legendFor(kinds),
			plotBox: plot,
		});
		this.followCrosshair();
	}
	yOf(value, plot) {
		return scaleLinear(value, this.domain.domainMin, this.domain.domainMax, plot.bottom, plot.top);
	}
	pushGrid(cells, plot) {
		const ticks = axisTicks(this.domain, plot.bottom, plot.top);
		const tickCount = ticks.length;
		for (let index = 0; index < tickCount; index += 1) {
			const tick = ticks[index];
			if (this.state.showGrid !== false) {
				cells.push({
					id: `grid:${tick.id}`,
					kind: 'grid',
					x1: plot.left,
					x2: plot.right,
					y1: tick.pos,
					y2: tick.pos,
					lineClass: tick.value === 0 ? 'chart-axis-line' : 'chart-grid-line',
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
	pushStep(cells, step, x, barWidth, plot) {
		const barTop = this.yOf(Math.max(step.from, step.to), plot);
		const bottom = this.yOf(Math.min(step.from, step.to), plot);
		const change = step.kind === 'total' ? formatTick(step.to) : signedTick(step.value);
		const legendMuted = this.legendMuted(step.kind);
		const summary = joinTip([
			step.label,
			change,
			step.kind === 'total' ? '' : `→ ${formatTick(step.to)}`,
		]);
		cells.push({
			id: `${step.id}:bar`,
			kind: 'bar',
			stepId: step.id,
			x,
			y: barTop,
			w: barWidth,
			h: Math.max(1, bottom - barTop),
			style: `--step-fill:${KIND_FILLS[step.kind]}`,
			color: KIND_FILLS[step.kind],
			stepKind: step.kind,
			selected: this.state.selectedId === step.id,
			cursor: this.markCursor(step.id),
			legendMuted,
			summary,
			tip: this.state.showTip === false ? '' : summary,
		});
		if (this.state.showValues !== false) {
			const below = step.kind === 'down' || (step.kind === 'total' && step.to < 0);
			cells.push({
				id: `${step.id}:value`,
				kind: 'text',
				legendMuted,
				textClass: 'chart-mark-label',
				x: x + (barWidth / 2),
				y: below ? bottom + 13 : barTop - 5,
				anchor: 'middle',
				label: change,
			});
		}
	}
	legendFor(kinds) {
		const legend = [];
		const labels = {
			up: this.state.increaseLabel,
			down: this.state.decreaseLabel,
			total: this.state.totalLabel,
		};
		const order = [
			'up',
			'down',
			'total',
		];
		const orderCount = order.length;
		for (let index = 0; index < orderCount; index += 1) {
			const kind = order[index];
			if (kinds.has(kind)) {
				legend.push({
					id: kind,
					label: labels[kind],
					color: KIND_FILLS[kind],
					tip: labels[kind],
				});
			}
		}
		return legend;
	}
	cellRow(cell) {
		if (cell.kind === 'text') {
			return this.partial`
				<svg class="waterfall-cell" x=${cell.x} y=${cell.y} width="1" height="1" overflow="visible" ?data-legend-muted=${cell.legendMuted}>
					<text class=${cell.textClass} text-anchor=${cell.anchor}>${cell.label}</text>
				</svg>`;
		}
		if (cell.kind === 'grid' || cell.kind === 'link') {
			return this.partial`
				<svg class="waterfall-cell" data-kind=${cell.kind} width="100%" height="100%" overflow="visible">
					<line class=${cell.lineClass || 'waterfall-link'} x1=${cell.x1} y1=${cell.y1} x2=${cell.x2} y2=${cell.y2}></line>
				</svg>`;
		}
		return this.partial`
			<svg class="waterfall-cell" data-kind="bar" data-step=${cell.stepKind} x=${cell.x} y=${cell.y} width=${cell.w} height=${cell.h} style=${cell.style} ?data-legend-muted=${cell.legendMuted}>
				<rect class="waterfall-bar chart-mark" data-mark="fill" ?data-selected=${cell.selected} ?data-cursor=${cell.cursor} width="100%" height="100%" tooltip=${cell.tip} @click=${this.handleBarClick}></rect>
			</svg>`;
	}
	/* Each step's bar centre, keyed by its step, so the guides snap by column as the bar chart's do. */
	markRows() {
		const cells = this.state.cells;
		const marks = [];
		const count = cells.length;
		for (let index = 0; index < count; index += 1) {
			const cell = cells[index];
			if (cell.kind === 'bar') {
				marks.push({
					...cell,
					key: cell.stepId,
					cx: cell.x + (cell.w / 2),
					cy: cell.y + (cell.h / 2),
				});
			}
		}
		return marks;
	}
	selectMark(domEvent, row) {
		this.handleBarClick(domEvent, row);
	}
	handleBarClick(domEvent, cell) {
		if (!cell?.stepId) {
			return;
		}
		const walk = walkSteps(this.paintSteps);
		const count = walk.length;
		for (let index = 0; index < count; index += 1) {
			const step = walk[index];
			if (step.id === cell.stepId) {
				toggleChartSelection(this, step.id, {
					id: step.id,
					item: step.source,
					label: step.label,
					value: step.value,
					total: step.to,
					step: step.kind,
					index,
					mark: 'bar',
				});
				return;
			}
		}
	}
	/* A fixed band: the width follows the plot, the height stays. */
	viewHeight() {
		return VIEW_HEIGHT;
	}
	hideEmpty() {
		return this.state.stepCount > 0;
	}
	hideBody() {
		return this.state.stepCount === 0;
	}
	chartAriaLabel() {
		return this.state.label || 'Waterfall chart';
	}
	/*
	 * The plot area leaves with the last step; chartBase.plotBox answers null then.
	 * The crosshair refs inside it stay read as they are: the tooltip service
	 * matches its active anchor by identity, so the detached point still hides it.
	 */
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
				<div #plot class="chart-plot" ?data-motion=${this.state.motion}
					?data-crosshair=${this.crosshairOn}
					?data-crosshair-hit=${this.crosshairHit}
					@pointermove=${this.handleCrosshairMove}
					@pointerleave=${this.handleCrosshairLeave}
					@click=${this.handleCrosshairClick}>
					<div class="chart-stack" style=${this.viewAspectStyle}>
						<svg class="chart-svg" viewBox=${this.viewBox} style=${this.inkStyle} aria-hidden="true">${this.list('cells', this.cellRow)}</svg>
						${this.renderCrosshair()}
					</div>
				</div>
				${this.xLabelPart}
			</div>`;
	}
	render() {
		this.html`
			<div class="waterfall-chart chart-shell"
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
customElements.define('ui-waterfall-chart', UIWaterfallChart);
