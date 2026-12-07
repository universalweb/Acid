/**
 * <i0-component name="radar-chart" tag="ui-radar-chart" version="1.4.3">
 *
 * NAME: radar-chart
 * TAG: ui-radar-chart
 * VERSION: 1.4.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A spider chart. Each series is a polygon on the same axes, and a
 * point click selects that axis value.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-radar-chart
 *   .state.categories=${this.state.axes}
 *   .state.series=${this.state.series}
 *   .state.label=${'Node health'}></ui-radar-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   axes: ['CPU', 'RAM', 'Disk'],
 *   series: [
 *     {
 *       label: 'Node A',
 *       values: [80, 60, 45],
 *     },
 *     {
 *       label: 'Node B',
 *       values: [55, 85, 70],
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * radar-chart:select { id:string, item:object, label:string, value:number, seriesId:string, series:string, index:number, mark:string, selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { composeAria } from 'uwc';
import { UIChart } from 'uwc/charts/chartBase.js';
import { TICK_CENTER } from 'uwc/charts/chartLayout.js';
import {
	formatTick,
	normalizeValueSeries,
	polarToCartesian,
	polylinePoints,
	valueSeriesExtent,
} from 'uwc/charts/chartMath.js';
import {
	bumpPaint,
	cloneValueSeries,
	lerpValueSeries,
} from 'uwc/charts/chartMotion.js';
import { selectionSeries } from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
import {
	chartTipStateDefaults,
	normalizePointMarker,
	tipTextOrEmpty,
	wantPointTips,
	wantSeriesTips,
} from 'uwc/charts/chartTipConfig.js';
const LEVELS = 4;
/* Room between the outer ring and the view box edge for the axis labels. */
const LABEL_ROOM = 30;
/* An axis label's distance past the outer ring. */
const LABEL_OFFSET = 14;
/* A label grows away from the web: rightward on the right, leftward on the left, centred on the spine. */
function labelAnchor(offsetX) {
	if (Math.abs(offsetX) < 1) {
		return 'middle';
	}
	return offsetX < 0 ? 'end' : 'start';
}
export class UIRadarChart extends UIChart {
	/* A polygon has no left or right that reads: the keys walk each series round its axes, and across the series at one axis. */
	static keyWalk = 'series';
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartMarks: '../charts/chart-marks.css',
		chartLayerLight: '../charts/chart-layer-light.css',
		chartSelect: '../charts/chart-select.css',
		radarChart: './index.css',
	};
	/* A square plot capped near its 18rem column, measured in finer steps than a wide plot. */
	static viewWidths = {
		wide: 300,
		compact: 280,
		min: 200,
		max: 360,
	};
	static viewStep = 20;
	static selectEvent = 'radar-chart:select';
	static state = {
		aria: {},
		categories: [],
		series: [],
		seriesLayers: [],
		hitLayers: [],
		ringLayers: [],
		axisLayers: [],
		labelLayers: [],
		max: null,
		showLabels: true,
		...chartTipStateDefaults({
			tipMode: 'both',
			pointMarker: 'hover',
			pointHitRadius: 9,
		}),
	};
	_paintSeries = null;
	onConnect() {
		super.onConnect();
		this._paintSeries = normalizeValueSeries(this.state.series);
		this.observe(['series'], this.onSeriesTarget);
		this.observe([
			'paintGen',
			'categories',
			'showLegend',
			'showLabels',
			'showTip',
			'tipMode',
			'pointMarker',
			'pointHitRadius',
			'pointMarkerRadius',
			'max',
			'selectedId',
			'cursorKey',
			'legendSelection',
			...this.constructor.viewKeys,
		], this.syncPaintLayers);
		this.syncPaintLayers();
	}
	/* The radar is square. */
	viewHeight() {
		return this.viewWidth();
	}
	onSeriesTarget() {
		const target = normalizeValueSeries(this.state.series);
		const from = this._paintSeries ? cloneValueSeries(this._paintSeries) : cloneValueSeries(target);
		this.tweenPaint(from, target, lerpValueSeries, this.applyPaintSeries);
	}
	applyPaintSeries(mid) {
		this._paintSeries = mid;
		bumpPaint(this);
	}
	paintSeries() {
		const paintGen = this.state.paintGen;
		return paintGen >= 0 ? (this._paintSeries ?? normalizeValueSeries(this.state.series)) : [];
	}
	syncPaintLayers() {
		const categories = Array.isArray(this.state.categories) ? this.state.categories : [];
		const series = this.paintSeries();
		const axisCount = categories.length || (series[0]?.values.length ?? 0);
		if (axisCount < 3 || series.length === 0) {
			this.assignState({
				seriesLayers: [],
				hitLayers: [],
				ringLayers: [],
				axisLayers: [],
				labelLayers: [],
				legendItems: [],
			});
			return;
		}
		const seriesCount = series.length;
		let max = Number(this.state.max);
		if (!Number.isFinite(max) || max <= 0) {
			const extent = valueSeriesExtent(normalizeValueSeries(this.state.series));
			max = extent.max > 0 ? extent.max : 100;
		}
		const center = this.viewWidth() / 2;
		const radius = center - LABEL_ROOM;
		const viewBox = this.viewBox();
		/* The rings stack as plates from the outer one up, so each inner plate casts its shadow on the one under it. */
		const ringLayers = [];
		for (let level = LEVELS; level >= 1; level -= 1) {
			const r = (radius * level) / LEVELS;
			const points = [];
			for (let axis = 0; axis < axisCount; axis += 1) {
				const angle = (360 * axis) / axisCount;
				points.push(polarToCartesian(center, center, r, angle));
			}
			ringLayers.push({
				id: `ring-${level}`,
				pointsAttr: polylinePoints(points),
				outer: level === LEVELS,
				style: `--radar-ring-lift:${LEVELS - level + 1}`,
				viewBox,
			});
		}
		const axisLayers = [];
		const labelLayers = [];
		for (let axis = 0; axis < axisCount; axis += 1) {
			const angle = (360 * axis) / axisCount;
			const tip = polarToCartesian(center, center, radius, angle);
			const labelPos = polarToCartesian(center, center, radius + LABEL_OFFSET, angle);
			axisLayers.push({
				id: `axis-${axis}`,
				lineClass: 'chart-grid-line',
				x1: center,
				y1: center,
				x2: tip.x,
				y2: tip.y,
				viewBox,
			});
			if (this.state.showLabels !== false) {
				labelLayers.push({
					id: `lab-${axis}`,
					x: labelPos.x,
					y: labelPos.y + TICK_CENTER,
					anchor: labelAnchor(labelPos.x - center),
					label: categories[axis] == null ? String(axis + 1) : String(categories[axis]),
					viewBox,
				});
			}
		}
		const pointsOn = wantPointTips(this.state);
		const seriesOn = wantSeriesTips(this.state);
		const marker = normalizePointMarker(this.state.pointMarker);
		const hitRadius = Number(this.state.pointHitRadius) || 9;
		const markerRadius = Number(this.state.pointMarkerRadius) || 3.5;
		const seriesLayers = [];
		const hitLayers = [];
		const legend = [];
		const selectedSeries = selectionSeries(this.state.selectedId);
		for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex += 1) {
			const row = series[seriesIndex];
			const points = [];
			const tipParts = [row.label];
			for (let axis = 0; axis < axisCount; axis += 1) {
				const value = row.values[axis] ?? 0;
				const r = (Math.max(0, value) / max) * radius;
				const angle = (360 * axis) / axisCount;
				const point = polarToCartesian(center, center, r, angle);
				points.push(point);
				const axisLabel = categories[axis] == null ? String(axis + 1) : String(categories[axis]);
				tipParts.push(`${axisLabel} ${formatTick(value)}`);
				/* Every vertex keeps a hit target, transparent when markers are off, so any vertex can be selected. */
				const key = `${row.id}:${axis}`;
				const summary = joinTip([
					row.label,
					axisLabel,
					formatTick(value),
				]);
				hitLayers.push({
					id: `${row.id}-a${axis}`,
					key,
					selected: key === this.state.selectedId,
					cursor: this.markCursor(key),
					legendMuted: this.legendMuted(row.id),
					seriesId: row.id,
					seriesLabel: row.label,
					valueIndex: axis,
					category: axisLabel,
					value,
					cx: point.x,
					cy: point.y,
					summary,
					tip: tipTextOrEmpty(pointsOn, summary),
					viewBox,
					marker,
					r: marker === 'always' ? (Number(markerRadius) || 3.5) : (Number(hitRadius) || 8),
					style: `--chart-mark-color:${row.color || 'currentColor'}`,
				});
			}
			points.push(points[0]);
			// Closed area for radar fill (series layer area path)
			let areaD = '';
			const pointCount = points.length;
			if (pointCount > 0) {
				areaD = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
				for (let pointIndex = 1; pointIndex < pointCount; pointIndex += 1) {
					areaD += ` L ${points[pointIndex].x.toFixed(2)} ${points[pointIndex].y.toFixed(2)}`;
				}
				areaD += ' Z';
			}
			const seriesColor = row.color || 'currentColor';
			/* The stroke traces the same closed path the fill takes (UIChart.seriesLayerRow). */
			seriesLayers.push({
				id: row.id,
				d: areaD,
				areaD,
				showArea: Boolean(areaD),
				stacked: false,
				selected: row.id === selectedSeries,
				legendMuted: this.legendMuted(row.id),
				tip: tipTextOrEmpty(seriesOn, tipParts.join(' · ')),
				viewBox,
				variant: 'radar',
				style: `--chart-series-color:${seriesColor}`,
			});
			legend.push({
				id: row.id,
				label: row.label,
				color: row.color,
				tip: row.label,
			});
		}
		this.assignState({
			seriesLayers,
			hitLayers,
			ringLayers,
			axisLayers,
			labelLayers,
			legendItems: this.state.showLegend === true && legend.length >= 2 ? legend : [],
		});
	}
	ringRow(ring) {
		return this.partial`
			<svg class="chart-layer" viewBox=${ring.viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
				<polygon class="radar-ring" ?data-outer=${ring.outer} style=${ring.style} points=${ring.pointsAttr}></polygon>
			</svg>`;
	}
	/* Every vertex, keyed by series and axis: Left and Right go round a series (static keyWalk), Up and Down cross to another at the same axis. */
	markRows() {
		return this.state.hitLayers;
	}
	selectMark(domEvent, row) {
		this.handlePointClick(domEvent, row);
	}
	isEmpty() {
		return this.state.seriesLayers.length === 0;
	}
	hideEmpty() {
		return this.state.seriesLayers.length > 0;
	}
	emptyClass() {
		return 'radar-chart-empty';
	}
	/**
	 * The image name is the painted heading, or Radar chart.
	 * @returns {object} Normalized aria suffix map.
	 */
	ariaAttributes() {
		return composeAria({
			label: this.state.label || 'Radar chart',
		}, this.state.aria, null);
	}
	render() {
		this.html`
			<div class="radar-chart chart-shell" data-tone=${this.state.tone}
				data-legend-position=${this.legendPosition}
				data-legend-orient=${this.legendOrientation}
				data-layout=${this.shellLayout}
				?data-compact=${this.shellCompact}>
				${this.emptyPart}
				<div class="chart-plot-area" data-grid data-gap="sm" role=${this.plotRole} tabindex=${this.plotTabIndex}
					aria-roledescription=${this.plotRoleDescription} aria-describedby=${this.plotKeyHint} aria=${this.ariaAttributes}
					@keydown=${this.handlePlotKeydown} @focusout=${this.handlePlotFocusOut}>
					${this.headingPart}
					<div #plot class="chart-plot" ?data-motion=${this.state.motion}>
						<div class="radar-chart-stack chart-stack" style=${this.viewAspectStyle}>
							${this.list('ringLayers', this.ringRow)}
							${this.list('axisLayers', this.gridRow)}
							${this.list('seriesLayers', this.seriesLayerRow)}
							${this.list('hitLayers', this.hitLayerRow)}
							${this.list('labelLayers', this.tickRow)}
						</div>
					</div>
				</div>
				${this.renderLegend()}
				${this.renderKeyStatus()}
			</div>
		`;
	}
}
customElements.define('ui-radar-chart', UIRadarChart);
