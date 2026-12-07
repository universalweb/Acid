/**
 * <i0-component name="scatter-chart" tag="ui-scatter-chart" version="1.5.3">
 *
 * NAME: scatter-chart
 * TAG: ui-scatter-chart
 * VERSION: 1.5.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Scatter chart: x/y points or series; an optional point size maps to
 * area (bubbles, see ui-bubble-chart), with labels inside marks that
 * fit them, at 11px. connect joins each series' points with a line,
 * reverseX runs the x axis right to left, and xFormat/yFormat print
 * costs, percents and compact numbers. A point can name itself beside
 * its mark, step back as a faint mark, or carry its own tip. Hover
 * shows X and Y guide lines snapped to the nearest point, with its
 * tooltip; a click anywhere in the plot selects that point. The guides
 * glide from one key to the next, and the layer fades in and out.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-scatter-chart .state.points=${this.state.points}
 *   .state.xLabel=${'Hours of practice'} .state.yLabel=${'Score'}></ui-scatter-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   points: [
 *     { x: 1, y: 52 },
 *     { x: 3, y: 61 },
 *     { x: 5, y: 74 },
 *     { x: 8, y: 88 },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * scatter-chart:select { id:string (the point's id, else seriesId:index), item:object, seriesId:string, series:string, label:string, x:number, y:number, size:number|null, index:number, mark:'point', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-bubble-chart
 * ui-line-chart
 * ui-ai-benchmark-chart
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
import {
	chartAxisStateDefaults,
	edgeLabelRoom,
	MIN_LABEL_SIZE,
	PLOT_PAD,
	PLOT_VIEW_WIDTHS,
	plotFrame,
	TICK_BELOW,
	TICK_CENTER,
	TICK_GAP,
	tickGutter,
} from 'uwc/charts/chartLayout.js';
import {
	domainTicks,
	extentOf,
	formatTick,
	GLYPH_ADVANCE,
	linePath,
	normalizedRowId,
	scaleLinear,
	SERIES_INK,
	seriesColor,
} from 'uwc/charts/chartMath.js';
import {
	bumpPaint,
	clonePoints,
	cloneScatterSeries,
	lerpPoints,
	lerpScatterSeries,
} from 'uwc/charts/chartMotion.js';
import {
	selectionSeries,
	toggleChartSelection,
} from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
import { tipTextOrEmpty } from 'uwc/charts/chartTipConfig.js';
import { formatMeasure } from 'uwc/core/format/number.js';
/* In-mark label type, viewBox units (index.css .scatter-chart-label): the chart floor. */
const LABEL_SIZE = MIN_LABEL_SIZE;
/* A callout beside its mark (index.css .scatter-chart-callout), and the room between them. */
const CALLOUT_SIZE = 12;
const CALLOUT_GAP = 6;
function byRadiusDescending(first, second) {
	return second.r - first.r;
}
/* Largest finite point size across the TARGET series; 0 when no point is sized. */
function sizeCeiling(series) {
	let ceiling = 0;
	const seriesCount = series.length;
	for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex += 1) {
		const pts = series[seriesIndex].points;
		const pointCount = pts.length;
		for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
			const size = Number(pts[pointIndex]?.size);
			if (Number.isFinite(size) && size > ceiling) {
				ceiling = size;
			}
		}
	}
	return ceiling;
}
function normalizeScatterSeries(seriesIn, flatPoints) {
	const series = [];
	const list = Array.isArray(seriesIn) ? seriesIn : [];
	if (list.length > 0) {
		const seriesInCount = list.length;
		for (let index = 0; index < seriesInCount; index += 1) {
			const row = list[index];
			if (!row || typeof row !== 'object') {
				continue;
			}
			const pts = Array.isArray(row.points) ? row.points : [];
			series.push({
				id: normalizedRowId(row, index),
				label: String(row.label || row.id || `Series ${index + 1}`),
				color: row.color || seriesColor(index),
				points: pts,
			});
		}
		return series;
	}
	const flat = Array.isArray(flatPoints) ? flatPoints : [];
	if (flat.length > 0) {
		series.push({
			id: 's0',
			label: '',
			color: seriesColor(0),
			points: flat,
		});
	}
	return series;
}
/*
 * The x and y domains a set of series lays out in: nice ticks around every
 * finite x and y. null when no point has a finite x.
 */
function seriesDomain(series) {
	const xs = [];
	const ys = [];
	const seriesCount = series.length;
	for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex += 1) {
		const pts = series[seriesIndex].points ?? [];
		const pointCount = pts.length;
		for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
			const point = pts[pointIndex];
			const x = Number(point?.x);
			const y = Number(point?.y);
			if (Number.isFinite(x)) {
				xs.push(x);
			}
			if (Number.isFinite(y)) {
				ys.push(y);
			}
		}
	}
	if (xs.length === 0) {
		return null;
	}
	const xExtent = extentOf(xs);
	const yExtent = extentOf(ys);
	return {
		x: domainTicks(xExtent.min, xExtent.max, 5),
		y: domainTicks(yExtent.min, yExtent.max, 5),
	};
}
/* A value at the same share along the `to` domain as it held along `from`; a non-finite value stays as it is. */
function rescale(value, from, to) {
	const number = Number(value);
	if (!Number.isFinite(number)) {
		return value;
	}
	const span = from.domainMax - from.domainMin || 1;
	return to.domainMin + (((number - from.domainMin) / span) * (to.domainMax - to.domainMin));
}
/*
 * Drawn points moved from the domains they were drawn in into the target's,
 * so each keeps its place on screen when the axes change under it, and the
 * tween eases it from there.
 */
function rehomePoints(points, from, to) {
	const list = Array.isArray(points) ? points : [];
	const out = [];
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const point = list[index];
		out.push({
			...point,
			x: rescale(point?.x, from.x, to.x),
			y: rescale(point?.y, from.y, to.y),
		});
	}
	return out;
}
export class UIScatterChart extends UIChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartMarks: '../charts/chart-marks.css',
		chartLayerLight: '../charts/chart-layer-light.css',
		chartSelect: '../charts/chart-select.css',
		chartCrosshair: '../charts/chart-crosshair.css',
		scatterChart: './index.css',
	};
	static crosshairSnap = 'distance';
	static viewWidths = PLOT_VIEW_WIDTHS;
	static selectEvent = 'scatter-chart:select';
	static state = {
		points: [],
		series: [],
		// Partial mini-SVG layers for list()
		dotLayers: [],
		lineLayers: [],
		gridLayers: [],
		tickLayers: [],
		showTip: true,
		/* Join each series' points with a line, in the order they are given. */
		connect: false,
		/* The x axis runs from its largest value at the left to its smallest at the right. */
		reverseX: false,
		/* Tick and tip format per axis: '' keeps the tick format; number, compact, cost or percent (formatMeasure). */
		xFormat: '',
		yFormat: '',
		/* ISO 4217 code for an axis in cost. Empty is USD. */
		currency: '',
		...chartCrosshairStateDefaults(),
		pointRadius: 4,
		/* points[].size → radius: area grows with size, from min to max (viewBox units). */
		minBubbleRadius: 4,
		maxBubbleRadius: 22,
		/* Name the size measure in tooltips. */
		sizeLabel: 'size',
		/* Point labels inside marks big enough to hold them. */
		showLabels: false,
		...chartAxisStateDefaults(),
	};
	_paintSeries = null;
	_paintPoints = null;
	/* The domains the last frame was drawn in (seriesDomain), null before one. */
	drawnDomain = null;
	onConnect() {
		super.onConnect();
		this._paintSeries = normalizeScatterSeries(this.state.series, null);
		this._paintPoints = clonePoints(this.state.points);
		this.observe([
			'points',
			'series',
		], this.onDataTarget);
		this.observe([
			'paintGen',
			'pointRadius',
			'minBubbleRadius',
			'maxBubbleRadius',
			'sizeLabel',
			'showLabels',
			'showLegend',
			'showTip',
			'connect',
			'reverseX',
			'xFormat',
			'yFormat',
			'currency',
			'showGrid',
			'showXTicks',
			'showYTicks',
			'showXAxis',
			'showYAxis',
			'selectedId',
			'cursorKey',
			'legendSelection',
			...this.constructor.viewKeys,
		], this.syncPlotLayers);
		this.syncPlotLayers();
	}
	/*
	 * New data eases every point from where it is drawn: the drawn snapshot is
	 * moved into the new domain first, so a point never jumps when the axes
	 * change under it (a new measure, a wider range).
	 */
	onDataTarget() {
		const multi = normalizeScatterSeries(this.state.series, null);
		if (multi.length > 0) {
			const seriesFrom = this._paintSeries ? this.rehomedSeries(cloneScatterSeries(this._paintSeries), multi) : cloneScatterSeries(multi);
			this.tweenPaint(seriesFrom, multi, lerpScatterSeries, this.applyPaintSeries);
			return;
		}
		const pointsTarget = clonePoints(this.state.points);
		const pointsFrom = this._paintPoints ? this.rehomedPoints(clonePoints(this._paintPoints), pointsTarget) : clonePoints(pointsTarget);
		this.tweenPaint(pointsFrom, pointsTarget, lerpPoints, this.applyPaintPoints);
	}
	/* The domains the last frame was drawn in and the target's, or null when either is missing. */
	domainShift(target) {
		const after = seriesDomain(target);
		if (!this.drawnDomain || !after) {
			return null;
		}
		return {
			before: this.drawnDomain,
			after,
		};
	}
	/* Drawn series moved from the domains of the last frame into the target's (rehomePoints). */
	rehomedSeries(from, target) {
		const shift = this.domainShift(target);
		if (!shift) {
			return from;
		}
		const out = [];
		const count = from.length;
		for (let index = 0; index < count; index += 1) {
			out.push({
				...from[index],
				points: rehomePoints(from[index].points, shift.before, shift.after),
			});
		}
		return out;
	}
	/* Drawn flat points moved the same way. */
	rehomedPoints(points, target) {
		const shift = this.domainShift(normalizeScatterSeries(null, target));
		return shift ? rehomePoints(points, shift.before, shift.after) : points;
	}
	applyPaintSeries(mid) {
		this._paintSeries = mid;
		this._paintPoints = null;
		bumpPaint(this);
	}
	applyPaintPoints(mid) {
		this._paintPoints = mid;
		this._paintSeries = null;
		bumpPaint(this);
	}
	plotModel() {
		const paintGen = this.state.paintGen;
		if (paintGen < 0) {
			return {
				empty: true,
				dots: [],
				lines: [],
				grid: [],
				legend: [],
			};
		}
		let series = [];
		if (this._paintSeries && this._paintSeries.length > 0) {
			series = this._paintSeries;
		} else if (this._paintPoints && this._paintPoints.length > 0) {
			series = [
				{
					id: 's0',
					label: '',
					color: seriesColor(0),
					points: this._paintPoints,
				},
			];
		} else {
			series = normalizeScatterSeries(this.state.series, this.state.points);
		}
		const seriesCount = series.length;
		/* The axes come from the TARGET, never the mid-tween paint, so they do not wobble. */
		const targetSeries = normalizeScatterSeries(this.state.series, this.state.points);
		const domain = seriesDomain(targetSeries);
		if (!domain) {
			return {
				empty: true,
				dots: [],
				lines: [],
				grid: [],
				legend: [],
				domain: null,
			};
		}
		const xDomain = domain.x;
		const yDomain = domain.y;
		const xLabels = xDomain.ticks.map(this.xValue, this);
		const yLabels = yDomain.ticks.map(this.yValue, this);
		const frame = plotFrame(this.state, this.plotInset(yLabels, xLabels), this.viewWidth(), this.viewHeight());
		const plotLeft = frame.left;
		const plotRight = frame.right;
		const plotTop = frame.top;
		const plotBottom = frame.bottom;
		/*
		 * Sized marks reach past their centres. The scale range gives way by the
		 * largest radius, not the domain, so a bubble on a zero edge clears the tick
		 * labels and no tick goes negative. Capped so a huge radius cannot invert it.
		 */
		const reach = sizeCeiling(targetSeries) > 0 ? Math.min(Number(this.state.maxBubbleRadius) || 22, (plotBottom - plotTop) / 4) : 0;
		const rangeLeft = plotLeft + reach;
		const rangeRight = plotRight - reach;
		const rangeTop = plotTop + reach;
		const rangeBottom = plotBottom - reach;
		/* reverseX maps the domain right to left: its smallest value lands on the right edge. */
		const reverse = this.state.reverseX === true;
		const xStart = reverse ? rangeRight : rangeLeft;
		const xEnd = reverse ? rangeLeft : rangeRight;
		const xTicks = xDomain.ticks;
		const yTicks = yDomain.ticks;
		const xMin = xDomain.domainMin;
		const xMax = xDomain.domainMax;
		const yMin = yDomain.domainMin;
		const yMax = yDomain.domainMax;
		const dots = [];
		const lines = [];
		const connect = this.state.connect === true;
		const sizeMax = sizeCeiling(targetSeries);
		for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex += 1) {
			const row = series[seriesIndex];
			const pts = row.points;
			const pointCount = pts.length;
			/* The series line visits the points in the order given, before the radius sort. */
			const path = [];
			for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
				const point = pts[pointIndex];
				const rawX = Number(point?.x);
				const rawY = Number(point?.y);
				if (!Number.isFinite(rawX) || !Number.isFinite(rawY)) {
					continue;
				}
				const pointLabel = String(point?.label || row.label || '');
				const size = Number(point?.size);
				const cx = scaleLinear(rawX, xMin, xMax, xStart, xEnd);
				const cy = scaleLinear(rawY, yMin, yMax, rangeBottom, rangeTop);
				path.push({
					x: cx,
					y: cy,
				});
				dots.push({
					cx,
					cy,
					r: this.dotRadius(point, sizeMax),
					color: point?.color || row.color,
					label: pointLabel,
					x: rawX,
					y: rawY,
					size: Number.isFinite(size) ? size : null,
					seriesId: row.id,
					seriesLabel: row.label,
					pointIndex,
					/* Source order, so a selection survives the radius sort and a data update. */
					key: `${row.id}:${pointIndex}`,
					callout: point?.callout === true && pointLabel !== '',
					faint: point?.faint === true,
					/* A point's own tip wins; the default names the point and both values. */
					tip: point?.tip ? String(point.tip) : joinTip([
						pointLabel || row.label,
						`x ${this.xValue(rawX)}`,
						`y ${this.yValue(rawY)}`,
						Number.isFinite(size) ? `${this.state.sizeLabel} ${formatTick(size)}` : '',
					]),
				});
			}
			if (connect && path.length > 1) {
				lines.push({
					id: row.id,
					label: row.label,
					color: row.color,
					points: path,
				});
			}
		}
		/* Large marks paint first, so a small one is never hidden behind them. */
		dots.sort(byRadiusDescending);
		/* A zero line on either axis reads as an axis; the rest of the grid whispers. */
		const grid = [];
		const yCount = yTicks.length;
		for (let index = 0; index < yCount; index += 1) {
			const value = yTicks[index];
			const y = scaleLinear(value, yMin, yMax, rangeBottom, rangeTop);
			grid.push({
				x1: plotLeft,
				y1: y,
				x2: plotRight,
				y2: y,
				axis: value === 0,
				along: 'y',
				labelX: plotLeft - TICK_GAP,
				labelY: y + TICK_CENTER,
				label: yLabels[index],
				anchor: 'end',
			});
		}
		const xCount = xTicks.length;
		for (let index = 0; index < xCount; index += 1) {
			const value = xTicks[index];
			const x = scaleLinear(value, xMin, xMax, xStart, xEnd);
			grid.push({
				x1: x,
				y1: plotTop,
				x2: x,
				y2: plotBottom,
				axis: value === 0,
				along: 'x',
				labelX: x,
				labelY: plotBottom + TICK_BELOW,
				label: xLabels[index],
				anchor: 'middle',
			});
		}
		const legend = [];
		if (series.length > 1) {
			for (let index = 0; index < seriesCount; index += 1) {
				const row = series[index];
				legend.push({
					id: row.id,
					label: row.label,
					color: row.color,
					tip: row.label,
				});
			}
		}
		return {
			empty: dots.length === 0,
			dots,
			lines,
			grid,
			legend,
			domain,
			plotBox: {
				left: plotLeft,
				top: plotTop,
				right: plotRight,
				bottom: plotBottom,
			},
		};
	}
	/*
	 * The plot inset in view box px: the left side fits the widest y label, and
	 * the x labels on the plot edges keep half their width inside the box.
	 */
	plotInset(yLabels, xLabels) {
		const yTicksOn = this.state.showYTicks !== false && this.state.showYAxis !== false;
		const xTicksOn = this.state.showXTicks !== false && this.state.showXAxis !== false;
		let left = yTicksOn ? tickGutter(yLabels) : PLOT_PAD.right;
		let right = PLOT_PAD.right;
		if (xTicksOn && xLabels.length > 0) {
			const reverse = this.state.reverseX === true;
			left = Math.max(left, edgeLabelRoom(reverse ? xLabels.at(-1) : xLabels[0]));
			right = Math.max(right, edgeLabelRoom(reverse ? xLabels[0] : xLabels.at(-1)));
		}
		return {
			...PLOT_PAD,
			left,
			right,
		};
	}
	/* A tick or tip value on one axis: in the axis format when one is set, else the chart tick format. */
	axisValue(value, format) {
		if (format) {
			return formatMeasure(value, format, this.state.currency);
		}
		return formatTick(value);
	}
	xValue(value) {
		return this.axisValue(value, this.state.xFormat);
	}
	yValue(value) {
		return this.axisValue(value, this.state.yFormat);
	}
	/*
	 * A sized point's AREA follows its size: radius = max · √(size / largest),
	 * floored at the minimum so the smallest stays visible. An explicit r wins,
	 * and an unsized point takes pointRadius.
	 */
	dotRadius(point, sizeMax) {
		const explicit = Number(point?.r);
		if (explicit > 0) {
			return explicit;
		}
		const size = Number(point?.size);
		if (sizeMax > 0 && Number.isFinite(size)) {
			const largest = Number(this.state.maxBubbleRadius) || 22;
			const smallest = Number(this.state.minBubbleRadius) || 4;
			return Math.max(smallest, largest * Math.sqrt(Math.max(0, size) / sizeMax));
		}
		return Number(this.state.pointRadius) || 4;
	}
	syncPlotLayers() {
		const plot = this.plotModel();
		this.drawnDomain = plot.domain ?? null;
		if (plot.empty) {
			this.assignState({
				dotLayers: [],
				lineLayers: [],
				gridLayers: [],
				tickLayers: [],
				legendItems: [],
				plotBox: plot.plotBox || null,
			});
			this.followCrosshair();
			return;
		}
		const viewBox = this.viewBox();
		const tipsOn = this.state.showTip !== false;
		const labelsOn = this.state.showLabels === true;
		/* The line of the series that owns the selected point stays lit (chart-layer-light.css). */
		const selectedSeries = selectionSeries(this.state.selectedId);
		const lineLayers = [];
		const lineCount = plot.lines.length;
		for (let index = 0; index < lineCount; index += 1) {
			const line = plot.lines[index];
			lineLayers.push({
				id: line.id,
				d: linePath(line.points, 'linear'),
				areaD: '',
				showArea: false,
				stacked: false,
				selected: line.id === selectedSeries,
				legendMuted: this.legendMuted(line.id),
				tip: tipTextOrEmpty(tipsOn, line.label),
				viewBox,
				variant: 'line',
				style: `--chart-series-color:${line.color || 'currentColor'}`,
			});
		}
		const plotRight = plot.plotBox.right;
		const dotLayers = [];
		const dotCount = plot.dots.length;
		for (let index = 0; index < dotCount; index += 1) {
			const row = plot.dots[index];
			/* A callout sits after its mark, or before it where it would pass the plot's right edge. */
			const besideX = row.cx + row.r + CALLOUT_GAP;
			const flipCallout = besideX + (row.label.length * CALLOUT_SIZE * GLYPH_ADVANCE) > plotRight;
			dotLayers.push({
				id: row.key,
				key: row.key,
				selected: row.key === this.state.selectedId,
				cursor: this.markCursor(row.key),
				legendMuted: this.legendMuted(row.seriesId),
				pointIndex: row.pointIndex,
				seriesLabel: row.seriesLabel,
				size: row.size,
				cx: row.cx,
				cy: row.cy,
				r: row.r,
				ring: row.r + 3,
				color: row.color || '',
				faint: row.faint,
				callout: row.callout,
				calloutX: flipCallout ? row.cx - row.r - CALLOUT_GAP : besideX,
				calloutAnchor: flipCallout ? 'end' : 'start',
				showLabel: labelsOn && !row.callout && row.label !== '' && row.r * 2 >= (row.label.length * LABEL_SIZE * GLYPH_ADVANCE) + 4,
				style: `--scatter-chart-series:${row.color || 'currentColor'};--scatter-chart-ink:${SERIES_INK}`,
				seriesId: row.seriesId,
				x: row.x,
				y: row.y,
				label: row.label,
				summary: row.tip,
				tip: tipTextOrEmpty(tipsOn, row.tip),
				viewBox,
			});
		}
		/* A horizontal line (along y) at zero is the x axis; a vertical one is the y axis. */
		const showGrid = this.state.showGrid !== false;
		const xAxisOn = this.state.showXAxis !== false;
		const yAxisOn = this.state.showYAxis !== false;
		const xTicksOn = this.state.showXTicks !== false && xAxisOn;
		const yTicksOn = this.state.showYTicks !== false && yAxisOn;
		const gridLayers = [];
		const tickLayers = [];
		const gridCount = plot.grid.length;
		for (let index = 0; index < gridCount; index += 1) {
			const row = plot.grid[index];
			const horizontal = row.along === 'y';
			const axis = row.axis && (horizontal ? xAxisOn : yAxisOn);
			if (axis || showGrid) {
				gridLayers.push({
					id: `g${index}`,
					lineClass: axis ? 'chart-axis-line' : 'chart-grid-line',
					x1: row.x1,
					y1: row.y1,
					x2: row.x2,
					y2: row.y2,
					viewBox,
				});
			}
			if (horizontal ? yTicksOn : xTicksOn) {
				tickLayers.push({
					id: `t${index}`,
					x: row.labelX,
					y: row.labelY,
					anchor: row.anchor,
					label: row.label,
					viewBox,
				});
			}
		}
		let legendItems = [];
		if (this.state.showLegend === true && plot.legend.length >= 2) {
			const next = [];
			const count = plot.legend.length;
			for (let index = 0; index < count; index += 1) {
				const row = plot.legend[index];
				next.push({
					id: row.id,
					label: row.label,
					color: row.color,
					tip: row.tip,
				});
			}
			legendItems = next;
		}
		this.assignState({
			dotLayers,
			lineLayers,
			gridLayers,
			tickLayers,
			legendItems,
			plotBox: plot.plotBox,
		});
		this.followCrosshair();
	}
	/* The label and the callout stay hidden attributes (keep:light, keep:svg): a row function takes no part, and an svg text rooted in a part would parse outside SVG. */
	dotLayerRow(dot) {
		return this.partial`
			<svg class="scatter-chart-layer chart-layer" viewBox=${dot.viewBox} preserveAspectRatio="xMidYMid meet" ?data-legend-muted=${dot.legendMuted} aria-hidden="true">
				<circle class="scatter-chart-dot" style=${dot.style}
					data-mark="point" ?data-selected=${dot.selected} ?data-cursor=${dot.cursor} ?data-faint=${dot.faint} @click=${this.handleDotClick}
					cx=${dot.cx} cy=${dot.cy} r=${dot.r}
					data-series=${dot.seriesId}
					data-x=${dot.x}
					data-y=${dot.y}
					data-label=${dot.label}
					tooltip=${dot.tip}></circle>
				<text class="scatter-chart-label" style=${dot.style} x=${dot.cx} y=${dot.cy}
					text-anchor="middle" dominant-baseline="central" ?hidden=${!dot.showLabel}>${dot.label}</text>
				<text class="scatter-chart-callout" style=${dot.style} x=${dot.calloutX} y=${dot.cy}
					text-anchor=${dot.calloutAnchor} dominant-baseline="central" ?hidden=${!dot.callout}>${dot.label}</text>
			</svg>`;
	}
	/*
	 * Controls a subclass places under the plot, outside its plot area: an
	 * htmlElement with the .chart-controls class (chart-layout.css), or '' for none.
	 */
	renderControls() {
		return '';
	}
	isEmpty() {
		return this.state.dotLayers.length === 0;
	}
	hideEmpty() {
		return this.state.dotLayers.length > 0;
	}
	emptyClass() {
		return 'scatter-chart-empty';
	}
	chartAriaLabel() {
		return this.state.label || 'Scatter chart';
	}
	markRows() {
		return this.state.dotLayers;
	}
	selectMark(domEvent, row) {
		this.handleDotClick(domEvent, row);
	}
	handleDotClick(domEvent, dot) {
		if (!dot?.key) {
			return;
		}
		const item = this.sourcePoint(dot.seriesId, dot.pointIndex);
		toggleChartSelection(this, dot.key, {
			id: item?.id ?? dot.key,
			item,
			seriesId: dot.seriesId,
			series: dot.seriesLabel,
			label: dot.label,
			x: dot.x,
			y: dot.y,
			size: dot.size,
			index: dot.pointIndex,
			mark: 'point',
		});
	}
	/* The caller's point object, from the series it was given in (or the flat points). */
	sourcePoint(seriesId, pointIndex) {
		const series = normalizeScatterSeries(this.state.series, this.state.points);
		const count = series.length;
		for (let index = 0; index < count; index += 1) {
			if (series[index].id === seriesId) {
				return series[index].points[pointIndex] ?? null;
			}
		}
		return null;
	}
	render() {
		this.html`
			<div class="scatter-chart chart-shell" data-tone=${this.state.tone}
				data-legend-position=${this.legendPosition}
				data-legend-orient=${this.legendOrientation}
				data-layout=${this.shellLayout}
				?data-compact=${this.shellCompact}>
				${this.emptyPart}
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
							${this.list('gridLayers', this.gridRow)}
							${this.list('lineLayers', this.seriesLayerRow)}
							${this.list('dotLayers', this.dotLayerRow)}
							${this.renderCrosshair()}
							${this.list('tickLayers', this.tickRow)}
						</div>
					</div>
					${this.xLabelPart}
				</div>
				${this.renderControls()}
				${this.renderLegend()}
				${this.renderKeyStatus()}
			</div>
		`;
	}
}
customElements.define('ui-scatter-chart', UIScatterChart);
