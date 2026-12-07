/**
 * <i0-component name="combo-chart" tag="ui-combo-chart" version="1.4.2">
 *
 * NAME: combo-chart
 * TAG: ui-combo-chart
 * VERSION: 1.4.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Columns and lines in one chart, on one shared value axis. Both come
 * from one series source, and series[].kind picks the layer. A
 * ui-bar-chart and a ui-line-chart overlay in one plot with a shared
 * domain and inset, under one legend, so it reads as one chart. Hover
 * shows X and Y guide lines snapped to the nearest bar or line point,
 * with its tooltip; a click anywhere in the plot selects that mark. The
 * guides glide from one key to the next, and the layer fades in and
 * out. A column-only chart draws the guides on the bars. With a line,
 * the line layer draws them and snaps to the bars as well.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-combo-chart .state.categories=${['Jan', 'Feb', 'Mar']}
 *     .state.series=${[
 *       { label: 'Online', kind: 'column', values: [40, 52, 61] },
 *       { label: 'In-store', kind: 'column', values: [30, 28, 35] },
 *       { label: 'Forecast', kind: 'line', values: [75, 82, 90] },
 *     ]}
 *     .state.stacked=${true} .state.curve=${'smooth'}></ui-combo-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIComboChart } from './index.js';
 *   const host = new UIComboChart({ categories, series, stacked: true });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * combo-chart:select { id:string (seriesId:index), item:object|null (the caller's series), label:string, value:number, seriesId:string, series:string, index:number, mark:'bar'|'point', layer:'column'|'line', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-bar-chart
 * ui-line-chart
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/line-chart/index.js';
import { barSeriesExtent } from 'uwc/bar-chart/index.js';
import { UIChart } from 'uwc/charts/chartBase.js';
import { normalizeCrosshair } from 'uwc/charts/chartCrosshair.js';
import {
	chartAxisStateDefaults,
	PLOT_PAD,
	tickGutter,
} from 'uwc/charts/chartLayout.js';
import {
	domainTicks,
	formatTick,
	normalizeValueSeries,
	seriesColor,
	sourceRowById,
	toNumber,
	valueSeriesExtent,
} from 'uwc/charts/chartMath.js';
const SERIES_KINDS = new Set([
	'column',
	'line',
]);
function seriesKind(row) {
	const kind = String(row?.kind || 'column').toLowerCase();
	return SERIES_KINDS.has(kind) ? kind : 'column';
}
function layerLabel(row, index) {
	return String(row.label || row.id || `Series ${index + 1}`);
}
/* A layer series' id; it also maps a selected mark back to the caller's row. */
function layerId(row, index) {
	return String(row.id ?? layerLabel(row, index));
}
/* The part of a combo selection key that belongs to `layer`, '' when another layer holds it. */
function layerSelection(key, layer) {
	return key.startsWith(`${layer}:`) ? key.slice(layer.length + 1) : '';
}
/* A guide layer's mark keyed the way the combo's selection is: column:<bar key> or line:<point key>. */
function comboMarkKey(row) {
	return `${row.mark === 'bar' ? 'column' : 'line'}:${row.key}`;
}
/* Every layer spans the category axis exactly, so a bar slot and a line point share one x. */
function fitValues(values, slotCount) {
	const out = [];
	for (let index = 0; index < slotCount; index += 1) {
		out.push(toNumber(values?.[index], 0));
	}
	return out;
}
function slotCountOf(categories, list) {
	if (categories.length > 0) {
		return categories.length;
	}
	let longest = 0;
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const values = list[index]?.values;
		if (Array.isArray(values)) {
			longest = Math.max(longest, values.length);
		}
	}
	return longest;
}
export class UIComboChart extends UIChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		comboChart: './index.css',
	};
	static selectEvent = 'combo-chart:select';
	/* Left and Right walk one series, columns included, by category; Up and Down cross the marks at that category. */
	static keyWalk = 'series';
	static state = {
		categories: [],
		/* [{ id?, label, kind: 'column' | 'line', values, color?, stack? }] — one source for both layers. */
		series: [],
		/* Stack the column series; series[].stack keys make grouped stacks. */
		stacked: false,
		/* value | percent */
		stackMode: 'value',
		showValues: false,
		/* linear | smooth | step, for the line series. */
		curve: 'linear',
		/* hover | always | never — line point markers. */
		pointMarker: 'always',
		yMin: null,
		yMax: null,
		/* 'column:<bar key>' | 'line:<line key>', '' = none: one selection across both layers. */
		selectedId: '',
		columnSeries: [],
		lineSeries: [],
		scaleMin: 0,
		scaleMax: 0,
		/*
		 * One plot rectangle for both layers, its left side fitted to the shared
		 * scale's labels. Every side is explicit, so the line layer keeps the
		 * gutters its hidden axes would otherwise collapse.
		 */
		layerPad: PLOT_PAD,
		...chartAxisStateDefaults(),
		crosshair: 'both',
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'series',
			'categories',
			'stacked',
			'stackMode',
			'yMin',
			'yMax',
			'showYTicks',
			'showYAxis',
		], this.syncLayers);
		this.syncLayers();
	}
	/*
	 * Split the one source into the two layers and derive the ONE value range
	 * both scale into. Single axis by design: a column and a line on two scales
	 * would suggest a relationship the data does not carry.
	 */
	syncLayers() {
		const categories = Array.isArray(this.state.categories) ? this.state.categories : [];
		const list = Array.isArray(this.state.series) ? this.state.series : [];
		const slotCount = slotCountOf(categories, list);
		const columnSeries = [];
		const lineSeries = [];
		const legendItems = [];
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			const row = list[index];
			if (!row || typeof row !== 'object') {
				continue;
			}
			const kind = seriesKind(row);
			const label = layerLabel(row, index);
			const layer = {
				id: layerId(row, index),
				label,
				color: seriesColor(index, row.color),
				stack: row.stack,
				values: fitValues(row.values, slotCount),
			};
			if (kind === 'line') {
				lineSeries.push(layer);
			} else {
				columnSeries.push(layer);
			}
			legendItems.push({
				id: layer.id,
				label,
				color: layer.color,
				marker: kind === 'line' ? 'line' : 'swatch',
				tip: label,
			});
		}
		const columns = barSeriesExtent(columnSeries, [], this.state.stacked, this.state.stackMode);
		const lines = lineSeries.length > 0 ? valueSeriesExtent(normalizeValueSeries(lineSeries)) : columns;
		const scaleMin = Number.isFinite(this.state.yMin) ? this.state.yMin : Math.min(0, columns.min, lines.min);
		const scaleMax = Number.isFinite(this.state.yMax) ? this.state.yMax : Math.max(columns.max, lines.max);
		this.assignState({
			columnSeries,
			lineSeries,
			legendItems,
			scaleMin,
			scaleMax,
			layerPad: this.fitLayerPad(scaleMin, scaleMax),
		});
	}
	/* The column layer draws the value labels of the shared scale (bars always include zero), so the gutter fits them. */
	fitLayerPad(scaleMin, scaleMax) {
		const valueTicksOn = this.state.showYTicks !== false && this.state.showYAxis !== false;
		return {
			...PLOT_PAD,
			left: valueTicksOn ? tickGutter(domainTicks(Math.min(0, scaleMin), scaleMax, 5).ticks.map(formatTick)) : PLOT_PAD.right,
		};
	}
	hideColumns() {
		return this.state.columnSeries.length === 0;
	}
	hideLines() {
		return this.state.lineSeries.length === 0;
	}
	hasColumns() {
		return this.state.columnSeries.length > 0;
	}
	/* A column-only chart snaps on the bars. A line layer sits on top, so it draws the guides and snaps to both. */
	barCrosshair() {
		if (this.hideLines()) {
			return normalizeCrosshair(this.state.crosshair);
		}
		return 'none';
	}
	lineCrosshair() {
		if (this.hideLines()) {
			return 'none';
		}
		return normalizeCrosshair(this.state.crosshair);
	}
	/*
	 * The line layer covers the columns. It lets the pointer through to the bars
	 * only while it draws no crosshair; with the crosshair on, its plot is the one
	 * pointer path for both layers.
	 */
	linesPassPointer() {
		return this.hasColumns() && this.lineCrosshair() === 'none';
	}
	/* The column layer's own mark rows: bar centres in the shared view box. The line layer adds them to its rows, so its crosshair snaps to them and the keys reach them. */
	overlayMarkRows() {
		if (this.hideColumns()) {
			return [];
		}
		return this.refs.columns?.markRows() ?? [];
	}
	/*
	 * The layer that draws the guides: the line layer, which snaps to the
	 * columns too, or the columns alone. A layer out of the DOM keeps its ref, so
	 * the pick goes by what shows.
	 */
	guideLayer() {
		if (!this.hideLines()) {
			return this.refs.lines;
		}
		if (!this.hideColumns()) {
			return this.refs.columns;
		}
		return null;
	}
	/*
	 * The keys walk the guide layer's marks, so a column-only chart walks its bars
	 * and a chart with a line walks the points and the bars under them.
	 */
	markRows() {
		const rows = this.guideLayer()?.markRows() ?? [];
		const marks = [];
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			const row = rows[index];
			marks.push({
				...row,
				key: comboMarkKey(row),
				layerRow: row,
			});
		}
		return marks;
	}
	/* A key selects through the guide layer's own press, so it reports what a press on that mark does. */
	selectMark(domEvent, row) {
		this.guideLayer()?.selectMark(domEvent, row.layerRow);
	}
	/* The guides are the guide layer's, so the keys move them there. */
	snapCrosshair(row) {
		this.guideLayer()?.snapCrosshair(row.layerRow);
	}
	handleCrosshairLeave() {
		this.guideLayer()?.handleCrosshairLeave();
	}
	/* While the guides show a mark, the keys go on from it. */
	cursorMarkKey() {
		const guide = this.crosshairOn() ? this.guideLayer() : null;
		const row = guide?.markRowFor(guide.state.crosshairKey);
		return row ? comboMarkKey(row) : this.state.cursorKey;
	}
	/* The plot is the Tab stop while the combo has a series: the layers paint after it, so their rows cannot say. */
	keyboardOn() {
		return this.state.keyboard !== false && !(this.hideColumns() && this.hideLines());
	}
	/* With the guides off, the layer that holds the cursor rings its mark. */
	columnCursor() {
		return this.crosshairOn() ? '' : layerSelection(this.state.cursorKey, 'column');
	}
	lineCursor() {
		return this.crosshairOn() ? '' : layerSelection(this.state.cursorKey, 'line');
	}
	handleBarHit(domEvent) {
		const row = domEvent.detail?.data;
		if (!row) {
			return;
		}
		this.refs.columns?.handleBarClick(domEvent, row);
	}
	/* With no columns underneath, the line layer draws the axes itself. */
	lineAxes() {
		return this.state.columnSeries.length === 0;
	}
	columnSelection() {
		return layerSelection(this.state.selectedId, 'column');
	}
	lineSelection() {
		return layerSelection(this.state.selectedId, 'line');
	}
	/* The layer without the selection steps back as a whole while the other holds it. */
	columnsDimmed() {
		return this.state.selectedId.startsWith('line:');
	}
	linesDimmed() {
		return this.state.selectedId.startsWith('column:');
	}
	/*
	 * A layer's own select event, re-emitted as the combo's. The layer has already
	 * toggled its mark; recording which layer holds it clears the other layer, and
	 * the item becomes the caller's series row.
	 */
	handleLayerSelect(domEvent, element) {
		const detail = domEvent.detail?.data;
		if (!detail) {
			return;
		}
		const layer = element.dataset.layer;
		/* A press moves where the keys start, as it does on a single chart. */
		this.cursorAnchor = `${layer}:${element.cursorAnchor}`;
		this.state.selectedId = detail.selected ? `${layer}:${element.state.selectedId}` : '';
		this.emit(this.constructor.selectEvent, {
			...detail,
			item: sourceRowById(this.state.series, detail.seriesId, layerId),
			layer,
		});
	}
	chartAriaLabel() {
		return this.state.label || 'Column and line chart';
	}
	/* Each layer is in the DOM only while it has series. */
	columnsPart() {
		if (this.hideColumns()) {
			return '';
		}
		return this.htmlElement`
			<ui-bar-chart #columns class="combo-chart-columns" data-layer="column"
				?data-dimmed=${this.columnsDimmed} @bar-chart:select=${this.handleLayerSelect}
				.state.crosshair=${this.barCrosshair}
				.state.keyboard=${false}
				.state.cursorKey=${this.columnCursor}
				.state.selectedId=${this.columnSelection}
				.state.legendSelection=${this.state.legendSelection}
				.state.series=${this.state.columnSeries}
				.state.categories=${this.state.categories}
				.state.stacked=${this.state.stacked}
				.state.stackMode=${this.state.stackMode}
				.state.showValues=${this.state.showValues}
				.state.yMin=${this.state.scaleMin}
				.state.yMax=${this.state.scaleMax}
				.state.plotPad=${this.state.layerPad}
				.state.showLegend=${false}
				.state.showGrid=${this.state.showGrid}
				.state.showXTicks=${this.state.showXTicks}
				.state.showYTicks=${this.state.showYTicks}
				.state.animate=${this.state.animate}
				.state.motionMs=${this.state.motionMs}></ui-bar-chart>
		`;
	}
	/* The line layer reads the columns through its overlay host, this chart. */
	linesPart() {
		if (this.hideLines()) {
			return '';
		}
		return this.htmlElement`
			<ui-line-chart #lines class="combo-chart-lines" data-layer="line"
				.overlayHost=${this}
				?data-pass-pointer=${this.linesPassPointer}
				?data-dimmed=${this.linesDimmed} @line-chart:select=${this.handleLayerSelect}
				@line-chart:bar-hit=${this.handleBarHit}
				.state.keyboard=${false}
				.state.cursorKey=${this.lineCursor}
				.state.selectedId=${this.lineSelection}
				.state.legendSelection=${this.state.legendSelection}
				.state.series=${this.state.lineSeries}
				.state.categories=${this.state.categories}
				.state.xPlacement=${'band'}
				.state.curve=${this.state.curve}
				.state.pointMarker=${this.state.pointMarker}
				.state.yMin=${this.state.scaleMin}
				.state.yMax=${this.state.scaleMax}
				.state.plotPad=${this.state.layerPad}
				.state.showLegend=${false}
				.state.showGrid=${this.lineAxes}
				.state.showXTicks=${this.lineAxes}
				.state.showYTicks=${this.lineAxes}
				.state.animate=${this.state.animate}
				.state.motionMs=${this.state.motionMs}
				.state.crosshair=${this.lineCrosshair}></ui-line-chart>
		`;
	}
	render() {
		this.html`
			<div class="combo-chart chart-shell"
				data-legend-position=${this.legendPosition}
				data-legend-orient=${this.legendOrientation}
				data-layout=${this.shellLayout}
				?data-compact=${this.shellCompact}>
				<div class="chart-plot-area" data-grid data-gap="sm" role=${this.plotRole} tabindex=${this.plotTabIndex}
					aria-roledescription=${this.plotRoleDescription} aria-describedby=${this.plotKeyHint} aria-label=${this.chartAriaLabel}
					@keydown=${this.handlePlotKeydown} @focusout=${this.handlePlotFocusOut}>
					${this.headingPart}
					${this.yLabelPart}
					<div class="chart-plot combo-chart-stack">
						${this.columnsPart}
						${this.linesPart}
					</div>
					${this.xLabelPart}
				</div>
				${this.renderLegend()}
				${this.renderKeyStatus()}
			</div>
		`;
	}
}
customElements.define('ui-combo-chart', UIComboChart);
