/**
 * <i0-component name="line-chart" tag="ui-line-chart" version="1.4.2">
 *
 * NAME: line-chart
 * TAG: ui-line-chart
 * VERSION: 1.4.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A line chart: series over categories as straight, smooth or stepped
 * lines, areas, stacked areas or candlesticks. Smooth curves are
 * monotone, areas can also stack to 100%, and points and series carry
 * tooltips. Hover shows X and Y guide lines snapped to the nearest
 * point, with its tooltip; a click anywhere in the plot selects that
 * point. The guides glide from one key to the next, and the layer fades
 * in and out.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-line-chart .state.categories=${['Mon', 'Tue', 'Wed']}
 *     .state.series=${[{ label: 'Visits', values: [12, 18, 15] }]}
 *     .state.curve=${'smooth'}></ui-line-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UILineChart } from './index.js';
 *   const host = new UILineChart({ series, categories, curve: 'smooth' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * line-chart:select { id:string (seriesId:index), item:object|null (the series), label:string, value:number (point), open:number (candle), high:number (candle), low:number (candle), close:number (candle), seriesId:string, series:string, index:number, mark:'point'|'candle', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-area-chart
 * ui-combo-chart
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
	PLOT_PAD,
	PLOT_VIEW_WIDTHS,
	plotFrame,
	TICK_BELOW,
	TICK_CENTER,
	TICK_GAP,
	tickGutter,
	tickStride,
} from 'uwc/charts/chartLayout.js';
import {
	bandPath,
	clamp,
	domainTicks,
	formatTick,
	isCandleVariant,
	linePath,
	normalizeCurve,
	normalizeOhlcSeries,
	normalizeValueSeries,
	ohlcSeriesExtent,
	scaleLinear,
	sourceRowById,
	stackExtent,
	stackRows,
	valueSeriesExtent,
} from 'uwc/charts/chartMath.js';
import {
	bumpPaint,
	cloneOhlcSeries,
	cloneValueSeries,
	lerpOhlcSeries,
	lerpValueSeries,
} from 'uwc/charts/chartMotion.js';
import {
	selectionSeries,
	toggleChartSelection,
} from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
import {
	chartTipStateDefaults,
	normalizePointMarker,
	tipTextOrEmpty,
	wantPointTips,
	wantSeriesTips,
} from 'uwc/charts/chartTipConfig.js';
function hitTargetRadius(marker, hitRadius, markerRadius) {
	if (marker === 'always') {
		return Number(markerRadius) || 3.5;
	}
	return Number(hitRadius) || 8;
}
function normalizePaintSeries(series, candle) {
	if (candle) {
		return normalizeOhlcSeries(series);
	}
	return normalizeValueSeries(series);
}
function clonePaintSeries(series, candle) {
	if (candle) {
		return cloneOhlcSeries(series);
	}
	return cloneValueSeries(series);
}
function seriesLen(row, candle) {
	if (candle) {
		if (Array.isArray(row.ohlc)) {
			return row.ohlc.length;
		}
		return 0;
	}
	if (Array.isArray(row.values)) {
		return row.values.length;
	}
	return 0;
}
function valuesOf(series) {
	const rows = [];
	const seriesCount = series.length;
	for (let index = 0; index < seriesCount; index += 1) {
		rows.push(series[index].values);
	}
	return rows;
}
function paintSeriesExtent(series, candle) {
	if (candle) {
		return ohlcSeriesExtent(normalizeOhlcSeries(series));
	}
	return valueSeriesExtent(normalizeValueSeries(series));
}
/* The label of every category slot: the caller's category, else its 1-based position. */
function categoryLabels(categories, count) {
	const labels = [];
	for (let index = 0; index < count; index += 1) {
		labels.push(categories[index] == null ? String(index + 1) : String(categories[index]));
	}
	return labels;
}
export class UILineChart extends UIChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartMarks: '../charts/chart-marks.css',
		chartLayerLight: '../charts/chart-layer-light.css',
		chartSelect: '../charts/chart-select.css',
		chartCrosshair: '../charts/chart-crosshair.css',
		lineChart: './index.css',
	};
	static viewWidths = PLOT_VIEW_WIDTHS;
	static selectEvent = 'line-chart:select';
	static state = {
		series: [],
		categories: [],
		seriesLayers: [],
		hitLayers: [],
		candleLayers: [],
		xTickLayers: [],
		yTickLayers: [],
		gridPathD: '',
		/* The value baseline: the zero line, or the domain edge nearest zero. */
		axisPathD: '',
		variant: 'line',
		...chartTipStateDefaults({
			// Line: points primary; series tip on the path when tipMode allows
			tipMode: 'both',
			pointMarker: 'hover',
		}),
		...chartCrosshairStateDefaults(),
		...chartAxisStateDefaults(),
		yMin: null,
		yMax: null,
		/* linear | smooth (monotone, never overshoots) | step */
		curve: 'linear',
		/* Stack series on running totals (area bands or cumulative lines). */
		stacked: false,
		/* value | percent (each index rescaled to a 0–100 share) */
		stackMode: 'value',
		/* point (first/last on the plot edges) | band (centred in category slots, as bars are) */
		xPlacement: 'point',
		/* { top, right, bottom, left } override of the plot inset. */
		plotPad: null,
	};
	_paintSeries = null;
	onConnect() {
		super.onConnect();
		this._paintSeries = normalizePaintSeries(
			this.state.series,
			isCandleVariant(this.state.variant)
		);
		this.observe([
			'series',
			'variant',
		], this.onSeriesTarget);
		this.observe([
			'paintGen',
			'showLegend',
			'showGrid',
			'showXAxis',
			'showYAxis',
			'showXTicks',
			'showYTicks',
			'showTip',
			'tipMode',
			'pointMarker',
			'pointHitRadius',
			'pointMarkerRadius',
			'variant',
			'categories',
			'yMin',
			'yMax',
			'curve',
			'stacked',
			'stackMode',
			'xPlacement',
			'plotPad',
			'selectedId',
			'cursorKey',
			'legendSelection',
			...this.constructor.viewKeys,
		], this.syncPaintLayers);
		this.syncPaintLayers();
	}
	onSeriesTarget() {
		const candle = isCandleVariant(this.state.variant);
		const target = normalizePaintSeries(this.state.series, candle);
		const source = this._paintSeries || target;
		this.tweenPaint(clonePaintSeries(source, candle), target, candle ? lerpOhlcSeries : lerpValueSeries, this.applyPaintSeries);
	}
	applyPaintSeries(mid) {
		this._paintSeries = mid;
		bumpPaint(this);
	}
	paintSeries() {
		const paintGen = this.state.paintGen;
		if (paintGen >= 0 && this._paintSeries) {
			return this._paintSeries;
		}
		return normalizePaintSeries(
			this.state.series,
			isCandleVariant(this.state.variant)
		);
	}
	syncPaintLayers() {
		const candle = isCandleVariant(this.state.variant);
		const series = this.paintSeries();
		let yMin = this.state.yMin;
		let yMax = this.state.yMax;
		const seriesCount = series.length;
		const stacked = !candle && this.state.stacked === true;
		if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) {
			const extent = stacked ? this.stackedTargetExtent() : paintSeriesExtent(this.state.series, candle);
			yMin = Number.isFinite(this.state.yMin) ? this.state.yMin : extent.min;
			yMax = Number.isFinite(this.state.yMax) ? this.state.yMax : extent.max;
			if (this.state.variant === 'area' && yMin > 0) {
				yMin = 0;
			}
		}
		const domain = domainTicks(yMin, yMax, 5);
		const yTicks = domain.ticks;
		const domainMin = domain.domainMin;
		const domainMax = domain.domainMax;
		const categories = Array.isArray(this.state.categories) ? this.state.categories : [];
		let maxLen = 0;
		for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex += 1) {
			const row = series[seriesIndex];
			const len = seriesLen(row, candle);
			if (len > maxLen) {
				maxLen = len;
			}
		}
		const slotCount = Math.max(maxLen, categories.length);
		const xLabels = categoryLabels(categories, slotCount);
		const viewBox = this.viewBox();
		const frame = plotFrame(this.state, this.plotInset(yTicks.map(formatTick), xLabels), this.viewWidth(), this.viewHeight());
		const plotLeft = frame.left;
		const plotRight = frame.right;
		const plotTop = frame.top;
		const plotBottom = frame.bottom;
		const plotW = plotRight - plotLeft;
		const isArea = this.state.variant === 'area';
		const pointsOn = wantPointTips(this.state);
		const seriesOn = wantSeriesTips(this.state);
		const marker = normalizePointMarker(this.state.pointMarker);
		const hitRadius = Number(this.state.pointHitRadius) || 8;
		const markerRadius = Number(this.state.pointMarkerRadius) || 3.5;
		const seriesLayers = [];
		const hitLayers = [];
		const candleLayers = [];
		const legend = [];
		if (candle) {
			this.paintCandleLayers(series, {
				plotLeft,
				plotW,
				plotTop,
				plotBottom,
				domainMin,
				domainMax,
				categories,
				pointsOn,
				seriesOn,
				viewBox,
				candleLayers,
				legend,
			});
		} else {
			this.paintValueLayers(series, {
				plotLeft,
				plotW,
				plotTop,
				plotBottom,
				domainMin,
				domainMax,
				categories,
				slotCount,
				viewBox,
				pointsOn,
				seriesOn,
				marker,
				hitRadius,
				markerRadius,
				isArea,
				stacked,
				seriesLayers,
				hitLayers,
				legend,
			});
		}
		let gridPathD = '';
		let axisPathD = '';
		const yTickLayers = [];
		const showGrid = this.state.showGrid !== false && this.state.showYAxis !== false;
		const showAxis = this.state.showXAxis !== false;
		const showYTicks = this.state.showYTicks !== false && this.state.showYAxis !== false;
		/* The baseline the areas fill to: zero, or the domain edge nearest it. */
		const baseline = clamp(0, domainMin, domainMax);
		const tickCount = yTicks.length;
		for (let index = 0; index < tickCount; index += 1) {
			const value = yTicks[index];
			const y = scaleLinear(value, domainMin, domainMax, plotBottom, plotTop);
			if (value === baseline && showAxis) {
				axisPathD = `M ${plotLeft} ${y} L ${plotRight} ${y}`;
			} else if (showGrid) {
				gridPathD += `M ${plotLeft} ${y} L ${plotRight} ${y} `;
			}
			if (showYTicks) {
				yTickLayers.push({
					id: `y-${index}`,
					x: plotLeft - TICK_GAP,
					y: y + TICK_CENTER,
					anchor: 'end',
					label: formatTick(value),
					viewBox,
				});
			}
		}
		const xTickLayers = [];
		const showXTicks = this.state.showXTicks !== false && this.state.showXAxis !== false;
		if (showXTicks) {
			const banded = candle || this.state.xPlacement === 'band';
			const stride = tickStride(xLabels, plotW);
			for (let index = 0; index < slotCount; index += stride) {
				let x = plotLeft + (plotW / 2);
				if (banded) {
					x = plotLeft + ((index + 0.5) * (plotW / slotCount));
				} else if (slotCount > 1) {
					x = scaleLinear(index, 0, slotCount - 1, plotLeft, plotRight);
				}
				xTickLayers.push({
					id: `x-${index}`,
					x,
					y: plotBottom + TICK_BELOW,
					anchor: 'middle',
					label: xLabels[index],
					viewBox,
				});
			}
		}
		this.assignState({
			seriesLayers,
			hitLayers,
			candleLayers,
			xTickLayers,
			yTickLayers,
			gridPathD: gridPathD.trim(),
			axisPathD,
			legendItems: this.state.showLegend === true && legend.length >= 2 ? legend : [],
			plotBox: {
				left: plotLeft,
				top: plotTop,
				right: plotRight,
				bottom: plotBottom,
			},
		});
		this.followCrosshair();
	}
	/* Target-series extent of the stacked bands (percent is always 0–100). */
	stackedTargetExtent() {
		if (this.state.stackMode === 'percent') {
			return {
				min: 0,
				max: 100,
			};
		}
		return stackExtent(stackRows(valuesOf(normalizeValueSeries(this.state.series)), 'value'));
	}
	/*
	 * The plot inset in view box px: the left side fits the widest value label,
	 * and with points on the plot edges the first and last category labels keep
	 * half their width inside the box.
	 */
	plotInset(valueLabels, slotLabels) {
		const yTicksOn = this.state.showYTicks !== false && this.state.showYAxis !== false;
		const xTicksOn = this.state.showXTicks !== false && this.state.showXAxis !== false;
		let left = yTicksOn ? tickGutter(valueLabels) : PLOT_PAD.right;
		let right = PLOT_PAD.right;
		const edgePoints = this.state.xPlacement !== 'band' && !isCandleVariant(this.state.variant);
		if (xTicksOn && edgePoints && slotLabels.length > 0) {
			left = Math.max(left, edgeLabelRoom(slotLabels[0]));
			right = Math.max(right, edgeLabelRoom(slotLabels.at(-1)));
		}
		return {
			...PLOT_PAD,
			left,
			right,
		};
	}
	xFor(index, count, pack) {
		if (this.state.xPlacement === 'band') {
			return pack.plotLeft + ((index + 0.5) * (pack.plotW / Math.max(1, pack.slotCount)));
		}
		if (count > 1) {
			return scaleLinear(index, 0, count - 1, pack.plotLeft, pack.plotLeft + pack.plotW);
		}
		return pack.plotLeft + (pack.plotW / 2);
	}
	/*
	 * Value series → stroke and area layers plus point hits. A stacked chart
	 * draws each band between running totals; a plain area fills to the zero
	 * line, or to the plot floor when zero sits outside the domain.
	 */
	paintValueLayers(series, pack) {
		const curve = normalizeCurve(this.state.curve);
		const percent = this.state.stackMode === 'percent';
		const bands = pack.stacked ? stackRows(valuesOf(series), percent ? 'percent' : 'value') : null;
		const baselineY = scaleLinear(clamp(0, pack.domainMin, pack.domainMax), pack.domainMin, pack.domainMax, pack.plotBottom, pack.plotTop);
		const selectedSeries = selectionSeries(this.state.selectedId);
		const seriesCount = series.length;
		for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex += 1) {
			const row = series[seriesIndex];
			const upper = [];
			const lower = [];
			const valueCount = row.values.length;
			for (let valueIndex = 0; valueIndex < valueCount; valueIndex += 1) {
				const x = this.xFor(valueIndex, valueCount, pack);
				const band = bands ? bands[seriesIndex][valueIndex] : null;
				const y = scaleLinear(band ? band.high : row.values[valueIndex], pack.domainMin, pack.domainMax, pack.plotBottom, pack.plotTop);
				upper.push({
					x,
					y,
				});
				lower.push({
					x,
					y: band ? scaleLinear(band.low, pack.domainMin, pack.domainMax, pack.plotBottom, pack.plotTop) : baselineY,
				});
				this.pushPointHit(pack, row, valueIndex, x, y, band);
			}
			const areaD = pack.isArea ? bandPath(upper, lower, curve) : '';
			pack.seriesLayers.push({
				id: row.id,
				d: linePath(upper, curve),
				areaD,
				showArea: Boolean(areaD),
				selected: row.id === selectedSeries,
				legendMuted: this.legendMuted(row.id),
				stacked: pack.stacked,
				tip: tipTextOrEmpty(pack.seriesOn, row.label),
				viewBox: pack.viewBox,
				variant: 'line',
				style: `--chart-series-color:${row.color || 'currentColor'}`,
			});
			pack.legend.push({
				id: row.id,
				label: row.label,
				color: row.color,
				tip: row.label,
			});
		}
	}
	/* Every point keeps a hit target, transparent when markers are off, so any point can be selected. */
	pushPointHit(pack, row, valueIndex, x, y, band) {
		const category = pack.categories[valueIndex] == null ? String(valueIndex + 1) : String(pack.categories[valueIndex]);
		const percent = band && this.state.stackMode === 'percent';
		const valueText = percent ? `${formatTick(band.value)}%` : formatTick(row.values[valueIndex]);
		const key = `${row.id}:${valueIndex}`;
		const summary = joinTip([
			row.label,
			category,
			valueText,
		]);
		const pointTip = tipTextOrEmpty(pack.pointsOn, summary);
		pack.hitLayers.push({
			id: `${row.id}-p${valueIndex}`,
			key,
			selected: key === this.state.selectedId,
			cursor: this.markCursor(key),
			legendMuted: this.legendMuted(row.id),
			seriesId: row.id,
			seriesLabel: row.label,
			valueIndex,
			category,
			value: row.values[valueIndex],
			cx: x,
			cy: y,
			color: row.color || '',
			summary,
			tip: pointTip,
			readout: pointTip || tipTextOrEmpty(!pack.pointsOn && pack.seriesOn, row.label),
			viewBox: pack.viewBox,
			marker: pack.marker,
			r: hitTargetRadius(pack.marker, pack.hitRadius, pack.markerRadius),
			style: `--chart-mark-color:${row.color || 'currentColor'}`,
		});
	}
	paintCandleLayers(series, pack) {
		const seriesCount = series.length;
		for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex += 1) {
			const row = series[seriesIndex];
			const bars = Array.isArray(row.ohlc) ? row.ohlc : [];
			const barCount = bars.length;
			if (barCount === 0) {
				continue;
			}
			const slotW = pack.plotW / barCount;
			const bodyW = Math.max(1.2, slotW * 0.62);
			for (let barIndex = 0; barIndex < barCount; barIndex += 1) {
				const bar = bars[barIndex];
				const cx = pack.plotLeft + ((barIndex + 0.5) * slotW);
				const yHigh = scaleLinear(bar.high, pack.domainMin, pack.domainMax, pack.plotBottom, pack.plotTop);
				const yLow = scaleLinear(bar.low, pack.domainMin, pack.domainMax, pack.plotBottom, pack.plotTop);
				const yOpen = scaleLinear(bar.open, pack.domainMin, pack.domainMax, pack.plotBottom, pack.plotTop);
				const yClose = scaleLinear(bar.close, pack.domainMin, pack.domainMax, pack.plotBottom, pack.plotTop);
				const bodyTop = Math.min(yOpen, yClose);
				const bodyH = Math.max(1, Math.abs(yClose - yOpen));
				const up = bar.close >= bar.open;
				const category = pack.categories[barIndex] == null ? String(barIndex + 1) : String(pack.categories[barIndex]);
				const key = `${row.id}:c${barIndex}`;
				const summary = joinTip([
					row.label,
					category,
					`O ${formatTick(bar.open)}`,
					`H ${formatTick(bar.high)}`,
					`L ${formatTick(bar.low)}`,
					`C ${formatTick(bar.close)}`,
				]);
				const pointTip = tipTextOrEmpty(pack.pointsOn, summary);
				pack.candleLayers.push({
					id: `${row.id}-c${barIndex}`,
					key,
					selected: key === this.state.selectedId,
					cursor: this.markCursor(key),
					legendMuted: this.legendMuted(row.id),
					seriesId: row.id,
					seriesLabel: row.label,
					barIndex,
					category,
					open: bar.open,
					high: bar.high,
					low: bar.low,
					close: bar.close,
					cx,
					cy: yClose,
					color: row.color || '',
					summary,
					readout: pointTip || tipTextOrEmpty(!pack.pointsOn && pack.seriesOn, row.label),
					viewBox: pack.viewBox,
					wickX: cx.toFixed(2),
					wickY1: yHigh.toFixed(2),
					wickY2: yLow.toFixed(2),
					bodyX: (cx - (bodyW / 2)).toFixed(2),
					bodyY: bodyTop.toFixed(2),
					bodyW: bodyW.toFixed(2),
					bodyH: bodyH.toFixed(2),
					tone: up ? 'success' : 'danger',
					tip: pointTip,
				});
			}
			pack.legend.push({
				id: row.id,
				label: row.label,
				color: row.color,
				tip: row.label,
			});
		}
	}
	/*
	 * Feature-light rows — framework tooltip= without a CE per mark.
	 * Display fields are precomputed in paint (plain values only). The series
	 * and point hit rows are UIChart's: seriesLayerRow and hitLayerRow.
	 */
	candleLayerRow(layer) {
		return this.partial`
			<svg class="chart-candle-svg" viewBox=${layer.viewBox} preserveAspectRatio="xMidYMid meet"
				data-tone=${layer.tone} ?data-legend-muted=${layer.legendMuted} aria-hidden="true">
				<line class="chart-candle-wick"
					x1=${layer.wickX} x2=${layer.wickX}
					y1=${layer.wickY1} y2=${layer.wickY2}></line>
				<rect class="chart-candle-body"
					data-mark="fill" ?data-selected=${layer.selected} ?data-cursor=${layer.cursor} @click=${this.handleCandleClick}
					x=${layer.bodyX} y=${layer.bodyY}
					width=${layer.bodyW} height=${layer.bodyH}
					tooltip=${layer.tip}></rect>
			</svg>`;
	}
	/* A combo sets itself as overlayHost, so its columns join the snap and the key walk. */
	markRows() {
		const own = isCandleVariant(this.state.variant) ? this.state.candleLayers : this.state.hitLayers;
		const extra = this.overlayHost?.overlayMarkRows() ?? [];
		if (extra.length === 0) {
			return own;
		}
		return own.concat(extra);
	}
	/* The keys walk a value series along its points; candles walk the way they sit. */
	keyWalk() {
		if (isCandleVariant(this.state.variant)) {
			return 'spatial';
		}
		return 'series';
	}
	selectMark(domEvent, row) {
		if (row?.mark === 'bar') {
			this.emit('line-chart:bar-hit', row);
			return;
		}
		if (isCandleVariant(this.state.variant)) {
			this.handleCandleClick(domEvent, row);
			return;
		}
		this.handlePointClick(domEvent, row);
	}
	handleCandleClick(domEvent, candle) {
		if (!candle?.key) {
			return;
		}
		toggleChartSelection(this, candle.key, {
			id: candle.key,
			item: sourceRowById(this.state.series, candle.seriesId),
			label: candle.category,
			open: candle.open,
			high: candle.high,
			low: candle.low,
			close: candle.close,
			seriesId: candle.seriesId,
			series: candle.seriesLabel,
			index: candle.barIndex,
			mark: 'candle',
		});
	}
	chartAriaLabel() {
		if (this.state.label) {
			return this.state.label;
		}
		if (isCandleVariant(this.state.variant)) {
			return 'Candlestick chart';
		}
		return 'Line chart';
	}
	hasPlot() {
		return this.state.seriesLayers.length > 0 || this.state.candleLayers.length > 0;
	}
	isEmpty() {
		return !this.hasPlot();
	}
	hideEmpty() {
		return this.hasPlot();
	}
	emptyClass() {
		return 'line-chart-empty';
	}
	/* The grid and axis paths stay hidden attributes (keep:svg): a part rooted at a path would parse outside SVG and draw nothing. */
	hideGrid() {
		return !this.state.gridPathD;
	}
	hideAxis() {
		return !this.state.axisPathD;
	}
	render() {
		this.html`
			<div class="line-chart chart-shell" data-tone=${this.state.tone}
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
							<svg class="chart-layer" viewBox=${this.viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
								<path class="chart-grid-line" d=${this.state.gridPathD} ?hidden=${this.hideGrid}></path>
								<path class="chart-axis-line" d=${this.state.axisPathD} ?hidden=${this.hideAxis}></path>
							</svg>
							${this.list('seriesLayers', this.seriesLayerRow)}
							${this.list('candleLayers', this.candleLayerRow)}
							${this.list('hitLayers', this.hitLayerRow)}
							${this.renderCrosshair()}
							${this.list('xTickLayers', this.tickRow)}
							${this.list('yTickLayers', this.tickRow)}
						</div>
					</div>
					${this.xLabelPart}
				</div>
				${this.renderLegend()}
				${this.renderKeyStatus()}
			</div>
		`;
	}
}
customElements.define('ui-line-chart', UILineChart);
