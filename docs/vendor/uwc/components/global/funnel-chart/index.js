/**
 * <i0-component name="funnel-chart" tag="ui-funnel-chart" version="1.1.2">
 *
 * NAME: funnel-chart
 * TAG: ui-funnel-chart
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Funnel: stages as centred bars scaled to the widest stage; tapered
 * necks carry the step conversion at 11px, and each stage reports its
 * share of the first.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-funnel-chart .state.items=${[
 *     { label: 'Visits', value: 12400 },
 *     { label: 'Add to cart', value: 2600 },
 *     { label: 'Purchase', value: 820 },
 *   ]}></ui-funnel-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIFunnelChart } from './index.js';
 *   const host = new UIFunnelChart({ items });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * funnel-chart:select { id:string, item:object, label:string, value:number, index:number, mark:'stage', selected }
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
import {
	CHART_SEQUENTIAL,
	fitText,
	formatTick,
	sequentialFill,
	toNumber,
} from 'uwc/charts/chartMath.js';
import { lerpRowsById } from 'uwc/charts/chartMotion.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
/* Stage geometry in viewBox units: a bar, then the neck that tapers into the next bar. */
const STAGE_HEIGHT = 36;
const NECK_HEIGHT = 14;
const LABEL_SIZE = 13;
const COLUMN_GAP = 14;
/* The narrowest a stage bar draws, so a tiny stage stays visible and hoverable. */
const MIN_BAR = 6;
const VALUE_KEYS = ['value'];
/* Stages step down the sequential ramp, from full strength to this at the last stage. */
const LAST_STRENGTH = 55;
/* The neck carries the drop from one stage into the next at a quieter strength. */
const NECK_STYLE = `--neck-fill:color-mix(in oklab, ${CHART_SEQUENTIAL} 18%, transparent)`;
function normalizeStages(items) {
	const list = Array.isArray(items) ? items : [];
	const out = [];
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const raw = list[index];
		if (!raw || typeof raw !== 'object') {
			continue;
		}
		out.push({
			id: String(raw.id ?? raw.label ?? index),
			label: String(raw.label ?? raw.id ?? `Stage ${index + 1}`),
			value: Math.max(0, toNumber(raw.value, 0)),
			source: raw,
		});
	}
	return out;
}
function enterStage(target) {
	return {
		id: target.id,
		value: 0,
	};
}
function lerpStages(from, to, progress) {
	return lerpRowsById(from, to, progress, VALUE_KEYS, enterStage);
}
/* Whole percents from 10 up; one decimal below, where the tail of a funnel lives. */
function percentText(part, whole) {
	if (!(whole > 0)) {
		return '—';
	}
	const share = (part / whole) * 100;
	return share >= 10 ? `${Math.round(share)}%` : `${share.toFixed(1)}%`;
}
export class UIFunnelChart extends UIChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartMarks: '../charts/chart-marks.css',
		chartSelect: '../charts/chart-select.css',
		funnelChart: './index.css',
	};
	static selectEvent = 'funnel-chart:select';
	/* The stages are one run from the widest down: every arrow steps to the next stage or back. */
	static keyWalk = 'order';
	static state = {
		/* [{ id?, label, value }] — stages in order, widest first. */
		items: [],
		/* Show each stage's share of the first stage and of the stage before it. */
		showConversion: true,
		showTip: true,
		cells: [],
		viewHeight: 0,
	};
	paintStages = [];
	sources = new Map();
	onConnect() {
		super.onConnect();
		this.paintStages = this.targetStages();
		this.observe(['items'], this.onItemsTarget);
		this.observe([
			...this.constructor.viewKeys,
			'showConversion',
			'showTip',
			'selectedId',
			'cursorKey',
		], this.syncCells);
		this.syncCells();
	}
	onItemsTarget() {
		this.tweenPaint(this.paintStages, this.targetStages(), lerpStages, this.applyStages);
	}
	applyStages(mid) {
		this.paintStages = mid;
		this.syncCells();
	}
	targetStages() {
		const stages = normalizeStages(this.state.items);
		const sources = new Map();
		const count = stages.length;
		for (let index = 0; index < count; index += 1) {
			sources.set(stages[index].id, stages[index].source);
		}
		this.sources = sources;
		return stages;
	}
	syncCells() {
		const width = this.viewWidth();
		const labelWidth = Math.round(width * 0.24);
		const statsWidth = Math.round(width * 0.24);
		const barLeft = labelWidth + COLUMN_GAP;
		const barSpan = width - barLeft - statsWidth - COLUMN_GAP;
		const centre = barLeft + (barSpan / 2);
		const stages = this.paintStages;
		const count = stages.length;
		let widest = 0;
		for (let index = 0; index < count; index += 1) {
			widest = Math.max(widest, stages[index].value);
		}
		const first = count > 0 ? stages[0].value : 0;
		const pitch = STAGE_HEIGHT + NECK_HEIGHT;
		const cells = [];
		for (let index = 0; index < count; index += 1) {
			const stage = stages[index];
			const stageTop = index * pitch;
			const barWidth = widest > 0 ? Math.max(MIN_BAR, (stage.value / widest) * barSpan) : MIN_BAR;
			const strength = count > 1 ? 100 - ((index * (100 - LAST_STRENGTH)) / (count - 1)) : 100;
			const previous = index > 0 ? stages[index - 1].value : stage.value;
			const ofFirst = percentText(stage.value, first);
			const ofPrevious = percentText(stage.value, previous);
			const summary = joinTip([
				stage.label,
				formatTick(stage.value),
				`${ofFirst} of ${stages[0].label}`,
				index > 0 ? `${ofPrevious} from ${stages[index - 1].label}` : '',
			]);
			cells.push({
				id: `${stage.id}:label`,
				kind: 'text',
				textClass: 'chart-row-label',
				x: labelWidth,
				y: stageTop + (STAGE_HEIGHT / 2) + 4.5,
				anchor: 'end',
				label: fitText(stage.label, labelWidth, LABEL_SIZE),
			});
			cells.push({
				id: `${stage.id}:bar`,
				kind: 'bar',
				stageId: stage.id,
				selected: this.state.selectedId === stage.id,
				cursor: this.markCursor(stage.id),
				x: centre - (barWidth / 2),
				y: stageTop,
				w: barWidth,
				h: STAGE_HEIGHT,
				style: `--stage-fill:${sequentialFill(strength)}`,
				summary,
				tip: this.state.showTip === false ? '' : summary,
			});
			cells.push({
				id: `${stage.id}:value`,
				kind: 'text',
				textClass: 'chart-mark-label funnel-value',
				x: width - statsWidth + COLUMN_GAP,
				y: stageTop + (STAGE_HEIGHT / 2) + (this.state.showConversion === false ? 4.5 : -1),
				anchor: 'start',
				label: formatTick(stage.value),
			});
			if (this.state.showConversion !== false) {
				cells.push({
					id: `${stage.id}:rate`,
					kind: 'text',
					textClass: 'chart-row-sublabel',
					x: width - statsWidth + COLUMN_GAP,
					y: stageTop + (STAGE_HEIGHT / 2) + 13,
					anchor: 'start',
					label: fitText(`${ofFirst} of ${stages[0].label}`, statsWidth - COLUMN_GAP, 11),
				});
			}
			if (index + 1 < count) {
				const next = stages[index + 1];
				const nextWidth = widest > 0 ? Math.max(MIN_BAR, (next.value / widest) * barSpan) : MIN_BAR;
				const neckTop = stageTop + STAGE_HEIGHT;
				const neckBottom = neckTop + NECK_HEIGHT;
				cells.push({
					id: `${stage.id}:neck`,
					kind: 'neck',
					style: NECK_STYLE,
					/* The step conversion rides on the neck it describes. */
					label: this.state.showConversion === false ? '' : percentText(next.value, stage.value),
					labelX: centre,
					labelY: neckTop + (NECK_HEIGHT / 2),
					points: `${centre - (barWidth / 2)},${neckTop} ${centre + (barWidth / 2)},${neckTop} ${centre + (nextWidth / 2)},${neckBottom} ${centre - (nextWidth / 2)},${neckBottom}`,
				});
			}
		}
		this.assignState({
			cells,
			viewHeight: Math.max(STAGE_HEIGHT, (count * pitch) - NECK_HEIGHT),
		});
	}
	/* The step label stays a hidden attribute (keep:light, keep:svg): a row function takes no part, and an svg text rooted in a part would parse outside SVG. */
	cellRow(cell) {
		if (cell.kind === 'text') {
			return this.partial`
				<svg class="funnel-cell" x=${cell.x} y=${cell.y} width="1" height="1" overflow="visible">
					<text class=${cell.textClass} text-anchor=${cell.anchor}>${cell.label}</text>
				</svg>`;
		}
		if (cell.kind === 'neck') {
			return this.partial`
				<svg class="funnel-cell" width="100%" height="100%" overflow="visible" style=${cell.style}>
					<polygon class="funnel-neck" points=${cell.points}></polygon>
					<text class="chart-row-sublabel funnel-step" x=${cell.labelX} y=${cell.labelY} text-anchor="middle" dominant-baseline="central" ?hidden=${!cell.label}>${cell.label}</text>
				</svg>`;
		}
		return this.partial`
			<svg class="funnel-cell" x=${cell.x} y=${cell.y} width=${cell.w} height=${cell.h} style=${cell.style}>
				<rect class="funnel-bar chart-mark" data-mark="fill" ?data-selected=${cell.selected} ?data-cursor=${cell.cursor} width="100%" height="100%" rx="3" tooltip=${cell.tip} @click=${this.handleStageClick}></rect>
			</svg>`;
	}
	/* One bar per stage, keyed by the stage, top to bottom. */
	markRows() {
		const cells = this.state.cells;
		const marks = [];
		const count = cells.length;
		for (let index = 0; index < count; index += 1) {
			const cell = cells[index];
			if (cell.kind === 'bar') {
				marks.push({
					...cell,
					key: cell.stageId,
				});
			}
		}
		return marks;
	}
	selectMark(domEvent, row) {
		this.handleStageClick(domEvent, row);
	}
	handleStageClick(domEvent, cell) {
		if (!cell?.stageId) {
			return;
		}
		const stages = this.paintStages;
		const count = stages.length;
		for (let index = 0; index < count; index += 1) {
			if (stages[index].id === cell.stageId) {
				toggleChartSelection(this, cell.stageId, {
					id: cell.stageId,
					item: this.sources.get(cell.stageId) ?? null,
					label: stages[index].label,
					value: stages[index].value,
					index,
					mark: 'stage',
				});
				return;
			}
		}
	}
	/* One band per stage: the layout writes the height it needs. */
	viewHeight() {
		return this.state.viewHeight;
	}
	hideEmpty() {
		return this.state.cells.length > 0;
	}
	chartAriaLabel() {
		return this.state.label || 'Funnel chart';
	}
	render() {
		this.html`
			<div class="funnel-chart chart-shell">
				${this.emptyPart}
				<div class="chart-plot-area" data-grid data-gap="sm" role=${this.plotRole} tabindex=${this.plotTabIndex}
					aria-roledescription=${this.plotRoleDescription} aria-describedby=${this.plotKeyHint} aria-label=${this.chartAriaLabel}
					@keydown=${this.handlePlotKeydown} @focusout=${this.handlePlotFocusOut}>
					${this.headingPart}
					<div #plot class="chart-plot" ?data-motion=${this.state.motion}>
						<svg class="chart-svg" viewBox=${this.viewBox} style=${this.inkStyle} aria-hidden="true">${this.list('cells', this.cellRow)}</svg>
					</div>
				</div>
				${this.renderKeyStatus()}
			</div>
		`;
	}
}
customElements.define('ui-funnel-chart', UIFunnelChart);
