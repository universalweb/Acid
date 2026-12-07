/**
 * <i0-component name="bullet-chart" tag="ui-bullet-chart" version="1.1.3">
 *
 * NAME: bullet-chart
 * TAG: ui-bullet-chart
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Bullet graph: one row per measure — the value as a bar over
 * qualitative ranges (poor → good), a target tick, and its own scale
 * and value label.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-bullet-chart .state.items=${[
 *     { label: 'Revenue', sublabel: 'YTD, $k', value: 270, target: 250, ranges: [150, 225, 300], unit: 'k' },
 *     { label: 'Profit', sublabel: 'margin', value: 22.5, target: 26, ranges: [20, 25, 30], unit: '%' },
 *   ]}></ui-bullet-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIBulletChart } from './index.js';
 *   const host = new UIBulletChart({ items });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * bullet-chart:select { id:string, item:object, label:string, value:number, target:number|null, index:number, mark:'measure', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-meter-group
 * ui-progress-bar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-25
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIChart } from 'uwc/charts/chartBase.js';
import {
	axisTicks,
	clamp,
	domainTicks,
	fitText,
	formatTick,
	scaleLinear,
	seriesColor,
	toNumber,
} from 'uwc/charts/chartMath.js';
import { lerpRowsById } from 'uwc/charts/chartMotion.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
import { finiteOrNull } from 'uwc/core/utilities.js';
/* Row geometry in viewBox units: a band of qualitative ranges, the measure inside it, ticks under it. */
const ROW_HEIGHT = 64;
const BAND_TOP = 10;
const BAND_HEIGHT = 22;
const MEASURE_HEIGHT = 9;
const TARGET_HEIGHT = 30;
const TARGET_WIDTH = 3;
const TICK_BASELINE = 46;
const LABEL_SIZE = 13;
const VALUE_WIDTH = 52;
const COLUMN_GAP = 14;
const VALUE_KEYS = [
	'value',
	'target',
];
/* Range shades, strongest first: the first (worst) range stands out most against the surface. */
const RANGE_STRONGEST = 44;
const RANGE_WEAKEST = 14;
function byAscending(first, second) {
	return first - second;
}
function normalizeBullets(items) {
	const list = Array.isArray(items) ? items : [];
	const out = [];
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const raw = list[index];
		if (!raw || typeof raw !== 'object') {
			continue;
		}
		const ranges = Array.isArray(raw.ranges) ? raw.ranges.map(Number).filter(Number.isFinite).sort(byAscending) : [];
		out.push({
			id: String(raw.id ?? raw.label ?? index),
			label: String(raw.label ?? raw.id ?? `Measure ${index + 1}`),
			sublabel: raw.sublabel ? String(raw.sublabel) : '',
			value: toNumber(raw.value, 0),
			target: finiteOrNull(raw.target),
			ranges,
			min: toNumber(raw.min, 0),
			max: finiteOrNull(raw.max),
			unit: raw.unit ? String(raw.unit) : '',
			color: seriesColor(0, raw.color),
			source: raw,
		});
	}
	return out;
}
/* A new measure grows from the baseline; its target is placed at once. */
function enterBullet(target) {
	return {
		id: target.id,
		value: Math.max(0, target.min),
		target: target.target,
	};
}
function lerpBullets(from, to, progress) {
	const rows = lerpRowsById(from, to, progress, VALUE_KEYS, enterBullet);
	const rowCount = rows.length;
	for (let index = 0; index < rowCount; index += 1) {
		if (to[index].target === null) {
			rows[index].target = null;
		}
	}
	return rows;
}
/* The scale runs from min to max, else to the last range, value or target, rounded to nice ticks. */
function bulletDomain(item) {
	let ceiling = item.max;
	if (ceiling === null) {
		ceiling = Math.max(item.value, item.target ?? item.value, item.ranges.length > 0 ? item.ranges[item.ranges.length - 1] : item.value);
	}
	return domainTicks(item.min, ceiling, 5);
}
function rangeFill(index, count) {
	const step = count > 1 ? (RANGE_STRONGEST - RANGE_WEAKEST) / (count - 1) : 0;
	const strength = Math.round(RANGE_STRONGEST - (index * step));
	return `color-mix(in oklab, var(--text-muted, currentColor) ${strength}%, var(--background-panel, Canvas))`;
}
function withUnit(value, unit) {
	return `${formatTick(value)}${unit}`;
}
export class UIBulletChart extends UIChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartMarks: '../charts/chart-marks.css',
		chartSelect: '../charts/chart-select.css',
		bulletChart: './index.css',
	};
	static selectEvent = 'bullet-chart:select';
	/* One measure per row, top to bottom: every arrow steps to the next measure or back. */
	static keyWalk = 'order';
	static state = {
		/* [{ id?, label, sublabel?, value, target?, ranges?: [poor, ok, good…], min?, max?, unit?, color? }] */
		items: [],
		showValues: true,
		showTicks: true,
		showTip: true,
		cells: [],
		viewHeight: 0,
	};
	/* Painted values (tween snapshot) and the per-measure scale, read from the TARGET items. */
	paintItems = [];
	domains = new Map();
	sources = new Map();
	onConnect() {
		super.onConnect();
		this.paintItems = this.targetItems();
		this.observe(['items'], this.onItemsTarget);
		this.observe([
			...this.constructor.viewKeys,
			'showValues',
			'showTicks',
			'showTip',
			'selectedId',
			'cursorKey',
		], this.syncCells);
		this.syncCells();
	}
	onItemsTarget() {
		this.tweenPaint(this.paintItems, this.targetItems(), lerpBullets, this.applyItems);
	}
	applyItems(mid) {
		this.paintItems = mid;
		this.syncCells();
	}
	targetItems() {
		const items = normalizeBullets(this.state.items);
		const domains = new Map();
		const sources = new Map();
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			domains.set(items[index].id, bulletDomain(items[index]));
			sources.set(items[index].id, items[index].source);
		}
		this.domains = domains;
		this.sources = sources;
		return items;
	}
	syncCells() {
		const width = this.viewWidth();
		const labelWidth = Math.round(width * 0.26);
		const plotX = labelWidth + COLUMN_GAP;
		const plotW = width - plotX - VALUE_WIDTH - COLUMN_GAP;
		const cells = [];
		const items = this.paintItems;
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const domain = this.domains.get(item.id) ?? bulletDomain(item);
			this.pushRow(cells, item, domain, {
				rowY: index * ROW_HEIGHT,
				labelWidth,
				plotX,
				plotW,
				width,
			});
		}
		this.assignState({
			cells,
			viewHeight: Math.max(ROW_HEIGHT, count * ROW_HEIGHT),
		});
	}
	xOf(value, domain, frame) {
		return frame.plotX + scaleLinear(clamp(value, domain.domainMin, domain.domainMax), domain.domainMin, domain.domainMax, 0, frame.plotW);
	}
	/* Range edges inside the scale, closed by its end, so the band always spans the whole scale. */
	rangeEdges(item, domain) {
		const edges = [];
		const rangeCount = item.ranges.length;
		for (let index = 0; index < rangeCount; index += 1) {
			const edge = item.ranges[index];
			if (edge > domain.domainMin && edge < domain.domainMax) {
				edges.push(edge);
			}
		}
		edges.push(domain.domainMax);
		return edges;
	}
	pushRow(cells, item, domain, frame) {
		const tipsOn = this.state.showTip !== false;
		const bandMid = frame.rowY + BAND_TOP + (BAND_HEIGHT / 2);
		cells.push({
			id: `${item.id}:label`,
			kind: 'label',
			x: 0,
			y: frame.rowY,
			w: frame.labelWidth,
			h: ROW_HEIGHT,
			label: fitText(item.label, frame.labelWidth, LABEL_SIZE),
			labelY: BAND_TOP + (BAND_HEIGHT / 2) + (item.sublabel ? -1 : 4.5),
		});
		const sublabel = fitText(item.sublabel, frame.labelWidth, 11);
		if (sublabel) {
			cells.push({
				id: `${item.id}:sub`,
				kind: 'text',
				textClass: 'chart-row-sublabel',
				x: frame.labelWidth,
				y: frame.rowY + BAND_TOP + BAND_HEIGHT + 6,
				anchor: 'end',
				label: sublabel,
			});
		}
		const edges = this.rangeEdges(item, domain);
		const edgeCount = edges.length;
		let start = domain.domainMin;
		for (let rangeIndex = 0; rangeIndex < edgeCount; rangeIndex += 1) {
			const end = edges[rangeIndex];
			const startX = this.xOf(start, domain, frame);
			cells.push({
				id: `${item.id}:r${rangeIndex}`,
				kind: 'range',
				x: startX,
				y: frame.rowY + BAND_TOP,
				w: Math.max(0, this.xOf(end, domain, frame) - startX),
				h: BAND_HEIGHT,
				style: `--bullet-fill:${rangeFill(rangeIndex, edgeCount)}`,
				tip: tipsOn ? joinTip([
					item.label,
					`${withUnit(start, item.unit)}–${withUnit(end, item.unit)}`,
				]) : '',
			});
			start = end;
		}
		const base = this.xOf(0, domain, frame);
		const valueX = this.xOf(item.value, domain, frame);
		const summary = joinTip([
			item.label,
			withUnit(item.value, item.unit),
			item.target === null ? '' : `target ${withUnit(item.target, item.unit)}`,
		]);
		const tip = tipsOn ? summary : '';
		cells.push({
			id: `${item.id}:m`,
			kind: 'measure',
			itemId: item.id,
			selected: this.state.selectedId === item.id,
			cursor: this.markCursor(item.id),
			summary,
			x: Math.min(base, valueX),
			y: bandMid - (MEASURE_HEIGHT / 2),
			w: Math.abs(valueX - base),
			h: MEASURE_HEIGHT,
			style: `--bullet-fill:${item.color}`,
			tip,
		});
		if (item.target !== null) {
			cells.push({
				id: `${item.id}:t`,
				kind: 'target',
				x: this.xOf(item.target, domain, frame) - (TARGET_WIDTH / 2),
				y: bandMid - (TARGET_HEIGHT / 2),
				w: TARGET_WIDTH,
				h: TARGET_HEIGHT,
				style: '',
				tip,
			});
		}
		if (this.state.showTicks !== false) {
			const ticks = axisTicks(domain, frame.plotX, frame.plotX + frame.plotW);
			const tickCount = ticks.length;
			for (let tickIndex = 0; tickIndex < tickCount; tickIndex += 1) {
				cells.push({
					id: `${item.id}:k${tickIndex}`,
					kind: 'text',
					textClass: 'chart-tick-label',
					x: ticks[tickIndex].pos,
					y: frame.rowY + TICK_BASELINE,
					anchor: 'middle',
					label: ticks[tickIndex].label,
				});
			}
		}
		if (this.state.showValues !== false) {
			cells.push({
				id: `${item.id}:v`,
				kind: 'text',
				textClass: 'chart-mark-label bullet-value',
				x: frame.width,
				y: bandMid + 4.5,
				anchor: 'end',
				label: withUnit(item.value, item.unit),
			});
		}
	}
	cellRow(cell) {
		if (cell.kind === 'label') {
			return this.partial`
				<svg class="bullet-cell" x=${cell.x} y=${cell.y} width=${cell.w} height=${cell.h} overflow="visible">
					<text class="chart-row-label" x=${cell.w} y=${cell.labelY} text-anchor="end">${cell.label}</text>
				</svg>`;
		}
		if (cell.kind === 'text') {
			return this.partial`
				<svg class="bullet-cell" x=${cell.x} y=${cell.y} width="1" height="1" overflow="visible">
					<text class=${cell.textClass} text-anchor=${cell.anchor}>${cell.label}</text>
				</svg>`;
		}
		return this.partial`
			<svg class="bullet-cell" data-kind=${cell.kind} x=${cell.x} y=${cell.y} width=${cell.w} height=${cell.h} style=${cell.style}>
				<rect class="bullet-mark" data-mark=${cell.kind === 'measure' ? 'fill' : ''} ?data-selected=${cell.selected} ?data-cursor=${cell.cursor} width="100%" height="100%" tooltip=${cell.tip} @click=${this.handleMarkClick}></rect>
			</svg>`;
	}
	/* One measure bar per item, keyed by the item, top to bottom. */
	markRows() {
		const cells = this.state.cells;
		const marks = [];
		const count = cells.length;
		for (let index = 0; index < count; index += 1) {
			const cell = cells[index];
			if (cell.kind === 'measure') {
				marks.push({
					...cell,
					key: cell.itemId,
				});
			}
		}
		return marks;
	}
	selectMark(domEvent, row) {
		this.handleMarkClick(domEvent, row);
	}
	handleMarkClick(domEvent, cell) {
		if (!cell?.itemId) {
			return;
		}
		const count = this.paintItems.length;
		for (let index = 0; index < count; index += 1) {
			const item = this.paintItems[index];
			if (item.id === cell.itemId) {
				toggleChartSelection(this, item.id, {
					id: item.id,
					item: this.sources.get(item.id) ?? null,
					label: item.label,
					value: item.value ?? null,
					target: item.target ?? null,
					index,
					mark: 'measure',
				});
				return;
			}
		}
	}
	/* One row per measure: the layout writes the height it needs. */
	viewHeight() {
		return this.state.viewHeight;
	}
	hideEmpty() {
		return this.state.cells.length > 0;
	}
	chartAriaLabel() {
		return this.state.label || 'Bullet chart';
	}
	render() {
		this.html`
			<div class="bullet-chart chart-shell">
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
customElements.define('ui-bullet-chart', UIBulletChart);
