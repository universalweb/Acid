/**
 * <i0-component name="bar-chart" tag="ui-bar-chart" version="1.3.3">
 *
 * NAME: bar-chart
 * TAG: ui-bar-chart
 * VERSION: 1.3.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A bar chart, vertical or horizontal: grouped, stacked or 100% stacked
 * bars with value labels. Bars come from items or series, can also form
 * grouped stacks (series[].stack), and leave a surface gap between
 * stacked segments.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-bar-chart .state.categories=${['Q1', 'Q2']}
 *     .state.series=${[{ label: 'Direct', values: [34, 20] }, { label: 'Online', values: [28, 24] }]}
 *     .state.stacked=${true} .state.stackMode=${'percent'} .state.showValues=${true}></ui-bar-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIBarChart } from './index.js';
 *   const host = new UIBarChart({ series, categories, stacked: true });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * bar-chart:select { id:string (the item id, else seriesId:index), item:object|null (the item, else the series), label:string, value:number, seriesId:string, series:string, index:number, mark:'bar', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-combo-chart
 * ui-mekko-chart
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
	TICK_SIZE,
	tickGutter,
	tickStride,
} from 'uwc/charts/chartLayout.js';
import {
	domainTicks,
	fitText,
	formatTick,
	GLYPH_ADVANCE,
	normalizeCategoryItems,
	normalizeValueSeries,
	scaleLinear,
	SERIES_INK,
	seriesColor,
	sourceRowById,
	stackExtent,
	stackRows,
} from 'uwc/charts/chartMath.js';
import {
	bumpPaint,
	cloneCategoryItems,
	cloneValueSeries,
	lerpCategoryItems,
	lerpValueSeries,
} from 'uwc/charts/chartMotion.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
import { tipTextOrEmpty } from 'uwc/charts/chartTipConfig.js';
const GROUP_GAP = 0.2;
/* Surface gap between stacked segments, in view box px. */
const SEGMENT_GAP = 2;
/* Value labels take tick type: average glyph advance and the line a label needs. */
const LABEL_CHAR = TICK_SIZE * GLYPH_ADVANCE;
const LABEL_LINE = TICK_SIZE + 2;
/* Horizontal bars: category labels take at most this share of the view width. */
const CATEGORY_GUTTER_SHARE = 0.36;
function buildBarGroups(multi, items, categories) {
	const useMulti = multi.length > 0 && multi[0].values.length > 0;
	const groups = [];
	let seriesMeta = [];
	if (useMulti) {
		seriesMeta = multi;
		let maxLen = 0;
		const multiCount = multi.length;
		for (let seriesIndex = 0; seriesIndex < multiCount; seriesIndex += 1) {
			if (multi[seriesIndex].values.length > maxLen) {
				maxLen = multi[seriesIndex].values.length;
			}
		}
		for (let groupIndex = 0; groupIndex < maxLen; groupIndex += 1) {
			const values = [];
			for (let seriesIndex = 0; seriesIndex < multiCount; seriesIndex += 1) {
				values.push(multi[seriesIndex].values[groupIndex] ?? 0);
			}
			groups.push({
				id: `g-${groupIndex}`,
				label: categories[groupIndex] == null ? String(groupIndex + 1) : String(categories[groupIndex]),
				values,
			});
		}
	} else {
		seriesMeta = [
			{
				id: 's0',
				label: '',
				color: seriesColor(0),
			},
		];
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			groups.push({
				id: items[index].id,
				label: items[index].label,
				values: [items[index].value],
				colors: [items[index].color],
			});
		}
	}
	return {
		groups,
		seriesMeta,
		useMulti,
	};
}
/**
 * Bar slots per category. Unstacked, every series stands alone; stacked,
 * series that share a `stack` key share one column and distinct keys stand
 * side by side (grouped stacks).
 * @param {object[]} seriesMeta - Normalized series.
 * @param {boolean} stacked - Stack series on running totals.
 * @returns {{slotCount:number, slotOf:number[], members:number[][]}} Slot map.
 */
function stackSlots(seriesMeta, stacked) {
	const keys = [];
	const slotOf = [];
	const members = [];
	const seriesCount = seriesMeta.length;
	for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex += 1) {
		const key = stacked ? String(seriesMeta[seriesIndex].stack ?? '') : String(seriesIndex);
		let slot = keys.indexOf(key);
		if (slot === -1) {
			slot = keys.length;
			keys.push(key);
			members.push([]);
		}
		slotOf.push(slot);
		members[slot].push(seriesIndex);
	}
	return {
		slotCount: keys.length,
		slotOf,
		members,
	};
}
function seriesColumn(groups, seriesIndex) {
	const values = [];
	const groupCount = groups.length;
	for (let groupIndex = 0; groupIndex < groupCount; groupIndex += 1) {
		values.push(groups[groupIndex].values[seriesIndex] ?? 0);
	}
	return values;
}
/**
 * Bands for every series across every category. One stackRows pass per slot,
 * so one grouped stack never stacks onto another.
 * @param {object[]} groups - buildBarGroups() groups.
 * @param {object} slots - stackSlots() output.
 * @param {string} mode - value | percent.
 * @returns {{low:number,high:number,value:number}[][]} bands[seriesIndex][groupIndex].
 */
function barBands(groups, slots, mode) {
	const bands = [];
	const slotCount = slots.slotCount;
	for (let slot = 0; slot < slotCount; slot += 1) {
		const members = slots.members[slot];
		const rows = [];
		const memberCount = members.length;
		for (let memberIndex = 0; memberIndex < memberCount; memberIndex += 1) {
			rows.push(seriesColumn(groups, members[memberIndex]));
		}
		const slotBands = stackRows(rows, mode);
		for (let memberIndex = 0; memberIndex < memberCount; memberIndex += 1) {
			bands[members[memberIndex]] = slotBands[memberIndex];
		}
	}
	return bands;
}
function emptyPlot(horizontal) {
	return {
		empty: true,
		bars: [],
		grid: [],
		labels: [],
		legend: [],
		horizontal,
	};
}
function groupLabels(groups) {
	const labels = [];
	const groupCount = groups.length;
	for (let index = 0; index < groupCount; index += 1) {
		labels.push(String(groups[index].label ?? ''));
	}
	return labels;
}
/* Percent shares sum in floating point; 100.0000001 must not buy a 120 tick. */
function roundExtent(value) {
	return Math.round(value * 1e6) / 1e6;
}
/**
 * Value extent of bars as they are drawn: per-slot stacks when stacked, zero
 * included. The bar chart and anything overlaid on it (ui-combo-chart) share
 * this, so both scale into one domain.
 * @param {object[]} series - Raw series ({ values, stack? }).
 * @param {object[]} items - Raw categorical items (used when series is empty).
 * @param {boolean} stacked - Stack series.
 * @param {string} stackMode - value | percent.
 * @returns {{min:number,max:number}} Extent.
 */
export function barSeriesExtent(series, items, stacked, stackMode) {
	const built = buildBarGroups(normalizeValueSeries(series), normalizeCategoryItems(items), []);
	const stack = Boolean(stacked) && built.seriesMeta.length > 1;
	const mode = stack && stackMode === 'percent' ? 'percent' : 'value';
	const extent = stackExtent(barBands(built.groups, stackSlots(built.seriesMeta, stack), mode));
	return {
		min: roundExtent(extent.min),
		max: roundExtent(extent.max),
	};
}
export class UIBarChart extends UIChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartMarks: '../charts/chart-marks.css',
		chartSelect: '../charts/chart-select.css',
		chartCrosshair: '../charts/chart-crosshair.css',
		barChart: './index.css',
	};
	static viewWidths = PLOT_VIEW_WIDTHS;
	static selectEvent = 'bar-chart:select';
	static state = {
		aria: {},
		items: [],
		series: [],
		categories: [],
		// Partial mini-SVG layers for list()
		barLayers: [],
		gridLayers: [],
		tickLayers: [],
		orientation: 'vertical',
		/* Stack series on running totals; series[].stack keys split one category into grouped stacks. */
		stacked: false,
		/* value | percent (each stack rescaled to a 0–100 share) */
		stackMode: 'value',
		/* Value labels: centred inside stacked segments that fit them, past the end of a lone bar. */
		showValues: false,
		/* The thickest a bar is drawn, in px; a wide plot keeps the rest of each slot as room. 0 = fill the slot. */
		maxBarSize: 56,
		showTip: true,
		yMin: null,
		yMax: null,
		/* { top, right, bottom, left } override of the plot inset. */
		plotPad: null,
		...chartCrosshairStateDefaults(),
		...chartAxisStateDefaults(),
	};
	_paintItems = null;
	_paintSeries = null;
	onConnect() {
		super.onConnect();
		this._paintItems = normalizeCategoryItems(this.state.items);
		this._paintSeries = normalizeValueSeries(this.state.series);
		this.observe([
			'items',
			'series',
		], this.onDataTarget);
		this.observe([
			'paintGen',
			'orientation',
			'stacked',
			'stackMode',
			'showValues',
			'yMin',
			'yMax',
			'plotPad',
			'categories',
			'showLegend',
			'showTip',
			'showGrid',
			'showXTicks',
			'showYTicks',
			'showXAxis',
			'showYAxis',
			'selectedId',
			'cursorKey',
			'legendSelection',
			'maxBarSize',
			...this.constructor.viewKeys,
		], this.syncPlotLayers);
		this.syncPlotLayers();
	}
	onDataTarget() {
		const multi = normalizeValueSeries(this.state.series);
		const useMulti = multi.length > 0 && multi[0].values.length > 0;
		if (useMulti) {
			const seriesFrom = this._paintSeries ? cloneValueSeries(this._paintSeries) : cloneValueSeries(multi);
			this.tweenPaint(seriesFrom, multi, lerpValueSeries, this.applyPaintSeries);
			return;
		}
		const itemsTarget = normalizeCategoryItems(this.state.items);
		const itemsFrom = this._paintItems ? cloneCategoryItems(this._paintItems) : cloneCategoryItems(itemsTarget);
		this.tweenPaint(itemsFrom, itemsTarget, lerpCategoryItems, this.applyPaintItems);
	}
	applyPaintSeries(mid) {
		this._paintSeries = mid;
		bumpPaint(this);
	}
	applyPaintItems(mid) {
		this._paintItems = mid;
		bumpPaint(this);
	}
	plotModel() {
		const paintGen = this.state.paintGen;
		const horizontal = this.state.orientation === 'horizontal';
		if (paintGen < 0) {
			return emptyPlot(horizontal);
		}
		const categories = Array.isArray(this.state.categories) ? this.state.categories.slice() : [];
		const paintBuilt = buildBarGroups(
			this._paintSeries ?? normalizeValueSeries(this.state.series),
			this._paintItems ?? normalizeCategoryItems(this.state.items),
			categories
		);
		const groups = paintBuilt.groups;
		const seriesMeta = paintBuilt.seriesMeta;
		const groupCount = groups.length;
		if (groupCount === 0) {
			return emptyPlot(horizontal);
		}
		const stacked = Boolean(this.state.stacked) && seriesMeta.length > 1;
		const stackMode = stacked && this.state.stackMode === 'percent' ? 'percent' : 'value';
		const domain = this.valueDomain(barSeriesExtent(this.state.series, this.state.items, this.state.stacked, this.state.stackMode));
		const yTicks = domain.ticks;
		const domainMin = domain.domainMin;
		const domainMax = domain.domainMax;
		const valueLabels = yTicks.map(formatTick);
		const categoryLabels = groupLabels(groups);
		const viewWidth = this.viewWidth();
		const frame = plotFrame(this.state, this.plotInset(valueLabels, categoryLabels, horizontal, viewWidth), viewWidth, this.viewHeight());
		const plotLeft = frame.left;
		const plotRight = frame.right;
		const plotTop = frame.top;
		const plotBottom = frame.bottom;
		const plotW = plotRight - plotLeft;
		const plotH = plotBottom - plotTop;
		const slots = stackSlots(seriesMeta, stacked);
		const bands = barBands(groups, slots, stackMode);
		const pack = {
			horizontal,
			slotSpan: (horizontal ? plotH : plotW) / groupCount,
			catStart: horizontal ? plotTop : plotLeft,
			valueStart: horizontal ? plotLeft : plotBottom,
			valueEnd: horizontal ? plotRight : plotTop,
			multi: paintBuilt.useMulti,
			domainMin,
			domainMax,
			percent: stackMode === 'percent',
		};
		const bars = [];
		for (let groupIndex = 0; groupIndex < groupCount; groupIndex += 1) {
			this.pushGroupBars(bars, pack, groups[groupIndex], groupIndex, seriesMeta, slots, bands);
		}
		const grid = [];
		const tickCount = yTicks.length;
		for (let index = 0; index < tickCount; index += 1) {
			const value = yTicks[index];
			/* Zero is the line the bars grow from. */
			const axis = value === 0;
			if (horizontal) {
				const x = scaleLinear(value, domainMin, domainMax, plotLeft, plotRight);
				grid.push({
					x1: x,
					y1: plotTop,
					x2: x,
					y2: plotBottom,
					axis,
					labelX: x,
					labelY: plotBottom + TICK_BELOW,
					label: valueLabels[index],
					anchor: 'middle',
				});
			} else {
				const y = scaleLinear(value, domainMin, domainMax, plotBottom, plotTop);
				grid.push({
					x1: plotLeft,
					y1: y,
					x2: plotRight,
					y2: y,
					axis,
					labelX: plotLeft - TICK_GAP,
					labelY: y + TICK_CENTER,
					label: valueLabels[index],
					anchor: 'end',
				});
			}
		}
		const labels = [];
		/* Category labels thin out before they collide: by width across, by line height down. */
		const stride = horizontal ? Math.max(1, Math.ceil((TICK_SIZE + 6) / (plotH / groupCount))) : tickStride(categoryLabels, plotW);
		const gutterRoom = plotLeft - TICK_GAP - 2;
		for (let groupIndex = 0; groupIndex < groupCount; groupIndex += stride) {
			if (horizontal) {
				const y = scaleLinear(groupIndex + 0.5, 0, groupCount, plotTop, plotBottom);
				labels.push({
					x: plotLeft - TICK_GAP,
					y: y + TICK_CENTER,
					label: fitText(categoryLabels[groupIndex], gutterRoom, TICK_SIZE),
					anchor: 'end',
				});
			} else {
				const x = scaleLinear(groupIndex + 0.5, 0, groupCount, plotLeft, plotRight);
				labels.push({
					x,
					y: plotBottom + TICK_BELOW,
					label: categoryLabels[groupIndex],
					anchor: 'middle',
				});
			}
		}
		const legend = [];
		if (seriesMeta.length > 1 || (seriesMeta[0] && seriesMeta[0].label)) {
			const legendCount = seriesMeta.length;
			for (let index = 0; index < legendCount; index += 1) {
				const meta = seriesMeta[index];
				const legendLabel = meta.label || meta.id;
				legend.push({
					id: meta.id,
					label: legendLabel,
					color: meta.color,
					tip: legendLabel,
				});
			}
		}
		return {
			empty: false,
			bars,
			grid,
			labels,
			legend,
			horizontal,
			plotBox: frame,
		};
	}
	/*
	 * Value domain from the TARGET extent, so a mid-tween frame never re-derives
	 * the axis. Bars always include zero; yMin/yMax override either end.
	 */
	valueDomain(extent) {
		const min = Number.isFinite(this.state.yMin) ? this.state.yMin : extent.min;
		const max = Number.isFinite(this.state.yMax) ? this.state.yMax : extent.max;
		return domainTicks(Math.min(0, min), max, 5);
	}
	/*
	 * The plot inset in view box px. Upright bars: the left side fits the widest
	 * value label. Across: it fits the category labels up to a share of the
	 * width (a longer label is clipped), and the last value label, centred on the
	 * right edge, keeps half its width inside the box.
	 */
	plotInset(valueLabels, categoryLabels, horizontal, viewWidth) {
		const valueTicksOn = this.state.showYTicks !== false && this.state.showYAxis !== false;
		const categoryTicksOn = this.state.showXTicks !== false && this.state.showXAxis !== false;
		if (!horizontal) {
			return {
				...PLOT_PAD,
				left: valueTicksOn ? tickGutter(valueLabels) : PLOT_PAD.right,
			};
		}
		return {
			...PLOT_PAD,
			left: categoryTicksOn ? Math.min(tickGutter(categoryLabels), Math.round(viewWidth * CATEGORY_GUTTER_SHARE)) : PLOT_PAD.right,
			right: valueTicksOn ? Math.max(PLOT_PAD.right, edgeLabelRoom(valueLabels.at(-1))) : PLOT_PAD.right,
		};
	}
	/* One slot's share of a category, narrowed so no bar is drawn thicker than maxBarSize. */
	barSpan(slotSpan, slotCount) {
		const span = (slotSpan * (1 - GROUP_GAP)) / slotCount;
		const cap = Number(this.state.maxBarSize);
		if (!Number.isFinite(cap) || cap <= 0) {
			return span;
		}
		return Math.min(span, slotCount > 1 ? cap / 0.9 : cap);
	}
	/*
	 * One category's bars. Each band spans low→high on the value axis; after the
	 * first segment on a side of a stack, a segment gives up SEGMENT_GAP at its
	 * baseline end, so the stack keeps its true top and reads as separate fills.
	 */
	pushGroupBars(bars, pack, group, groupIndex, seriesMeta, slots, bands) {
		const barSpan = this.barSpan(pack.slotSpan, slots.slotCount);
		const thickness = slots.slotCount > 1 ? barSpan * 0.9 : barSpan;
		/* The group sits centred in its category slot. */
		const groupStart = pack.catStart + (groupIndex * pack.slotSpan) + ((pack.slotSpan - (barSpan * slots.slotCount)) / 2);
		const started = new Set();
		const seriesCount = seriesMeta.length;
		for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex += 1) {
			const band = bands[seriesIndex]?.[groupIndex];
			if (!band) {
				continue;
			}
			const slot = slots.slotOf[seriesIndex];
			const negative = band.value < 0;
			const across = groupStart + (slot * barSpan);
			let from = scaleLinear(band.low, pack.domainMin, pack.domainMax, pack.valueStart, pack.valueEnd);
			let to = scaleLinear(band.high, pack.domainMin, pack.domainMax, pack.valueStart, pack.valueEnd);
			const side = negative ? -(slot + 1) : slot + 1;
			if (started.has(side) && Math.abs(to - from) > SEGMENT_GAP + 1) {
				if (negative) {
					to -= Math.sign(to - from) * SEGMENT_GAP;
				} else {
					from += Math.sign(to - from) * SEGMENT_GAP;
				}
			}
			if (band.value !== 0) {
				started.add(side);
			}
			const valueSpan = Math.abs(to - from);
			const valueEdge = Math.min(from, to);
			const rect = pack.horizontal ? {
				x: valueEdge,
				y: across,
				width: valueSpan,
				height: thickness,
			} : {
				x: across,
				y: valueEdge,
				width: thickness,
				height: valueSpan,
			};
			const raw = group.values[seriesIndex] ?? 0;
			const share = pack.percent ? `${formatTick(Math.round(band.value * 10) / 10)}%` : '';
			const labelText = pack.percent ? `${Math.round(band.value)}%` : formatTick(raw);
			const series = seriesMeta[seriesIndex];
			bars.push({
				...rect,
				/* Series and category, so a selection survives a data update or a re-sort. */
				key: `${series.id}:${group.id}`,
				seriesId: series.id,
				seriesLabel: series.label,
				groupId: group.id,
				groupIndex,
				category: group.label,
				value: raw,
				multi: pack.multi,
				color: group.colors?.[seriesIndex] || seriesMeta[seriesIndex].color,
				tip: joinTip([
					seriesMeta[seriesIndex].label,
					group.label,
					formatTick(raw),
					share,
				]),
				...this.barLabel(pack, rect, labelText, negative, slots.members[slot].length > 1),
			});
		}
	}
	/*
	 * A stacked segment carries its label centred inside, only when the label
	 * fits; a lone bar carries it just past its value end.
	 */
	barLabel(pack, rect, text, negative, inside) {
		const textWidth = (text.length * LABEL_CHAR) + 6;
		if (inside) {
			return {
				label: text,
				labelX: rect.x + (rect.width / 2),
				labelY: rect.y + (rect.height / 2) + TICK_CENTER,
				anchor: 'middle',
				inside: true,
				fits: rect.width >= textWidth && rect.height >= LABEL_LINE,
			};
		}
		if (pack.horizontal) {
			return {
				label: text,
				labelX: negative ? rect.x - 6 : rect.x + rect.width + 6,
				labelY: rect.y + (rect.height / 2) + TICK_CENTER,
				anchor: negative ? 'end' : 'start',
				inside: false,
				fits: rect.height >= LABEL_LINE - 2,
			};
		}
		return {
			label: text,
			labelX: rect.x + (rect.width / 2),
			labelY: negative ? rect.y + rect.height + LABEL_LINE : rect.y - 6,
			anchor: 'middle',
			inside: false,
			fits: rect.width >= textWidth - 6,
		};
	}
	/*
	 * Materialize plotModel geometry into list state for this.partial rows.
	 * Replaces ^html string SVG (wrong attr binding + no framework tooltips).
	 */
	syncPlotLayers() {
		const plot = this.plotModel();
		if (plot.empty) {
			this.assignState({
				barLayers: [],
				gridLayers: [],
				tickLayers: [],
				legendItems: [],
			});
			this.followCrosshair();
			return;
		}
		const viewBox = this.viewBox();
		const tipsOn = this.state.showTip !== false;
		const valuesOn = this.state.showValues === true;
		const barLayers = [];
		const barCount = plot.bars.length;
		for (let index = 0; index < barCount; index += 1) {
			const row = plot.bars[index];
			barLayers.push({
				id: row.key,
				key: row.key,
				selected: row.key === this.state.selectedId,
				cursor: this.markCursor(row.key),
				legendMuted: this.legendMuted(row.seriesId),
				seriesId: row.seriesId,
				seriesLabel: row.seriesLabel,
				groupId: row.groupId,
				groupIndex: row.groupIndex,
				category: row.category,
				value: row.value,
				multi: row.multi,
				color: row.color || '',
				x: row.x,
				y: row.y,
				width: row.width,
				height: row.height,
				style: `--bar-chart-series:${row.color || 'currentColor'};--bar-chart-ink:${SERIES_INK}`,
				summary: row.tip,
				tip: tipTextOrEmpty(tipsOn, row.tip),
				label: row.label,
				labelX: row.labelX,
				labelY: row.labelY,
				anchor: row.anchor,
				inside: row.inside,
				showLabel: valuesOn && row.fits,
				viewBox,
			});
		}
		/* Grid lines follow showGrid; the zero line is the category axis and follows showXAxis. */
		const showGrid = this.state.showGrid !== false;
		const showAxis = this.state.showXAxis !== false;
		const gridLayers = [];
		const gridCount = plot.grid.length;
		for (let index = 0; index < gridCount; index += 1) {
			const row = plot.grid[index];
			const axis = row.axis && showAxis;
			if (!axis && !showGrid) {
				continue;
			}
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
		const tickLayers = [];
		const showCatTicks = this.state.showXTicks !== false && this.state.showXAxis !== false;
		if (showCatTicks) {
			const labelCount = plot.labels.length;
			for (let index = 0; index < labelCount; index += 1) {
				const row = plot.labels[index];
				tickLayers.push({
					id: `c${index}`,
					x: row.x,
					y: row.y,
					anchor: row.anchor,
					label: row.label,
					viewBox,
				});
			}
		}
		const showValueTicks = this.state.showYTicks !== false && this.state.showYAxis !== false;
		if (showValueTicks) {
			for (let index = 0; index < gridCount; index += 1) {
				const row = plot.grid[index];
				tickLayers.push({
					id: `v${index}`,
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
			barLayers,
			gridLayers,
			tickLayers,
			legendItems,
			plotBox: plot.plotBox,
		});
		this.followCrosshair();
	}
	/*
	 * The value label stays a hidden attribute (keep:light, keep:svg): a row
	 * function takes no part, and an svg text rooted in a part would parse outside
	 * SVG. Its flag, showLabel, comes from the measured bar fit.
	 */
	barLayerRow(bar) {
		return this.partial`
			<svg class="bar-chart-layer chart-layer" viewBox=${bar.viewBox} preserveAspectRatio="xMidYMid meet" ?data-legend-muted=${bar.legendMuted} aria-hidden="true">
				<rect class="bar-chart-bar" style=${bar.style}
					data-mark="fill" ?data-selected=${bar.selected} ?data-cursor=${bar.cursor} @click=${this.handleBarClick}
					x=${bar.x} y=${bar.y}
					width=${bar.width} height=${bar.height}
					rx="3" tooltip=${bar.tip}></rect>
				<text class="bar-chart-value" ?data-inside=${bar.inside} style=${bar.style}
					x=${bar.labelX} y=${bar.labelY} text-anchor=${bar.anchor}
					?hidden=${!bar.showLabel}>${bar.label}</text>
			</svg>`;
	}
	/*
	 * In items mode a bar is the caller's item; in series mode it is one value of a
	 * series, so the payload carries that series and the category position.
	 */
	/* Horizontal bars run in rows, so the snap follows the category axis. */
	crosshairSnap() {
		if (this.state.orientation === 'horizontal') {
			return 'row';
		}
		return 'column';
	}
	markRows() {
		const bars = this.state.barLayers;
		const marks = [];
		const count = Array.isArray(bars) ? bars.length : 0;
		for (let index = 0; index < count; index += 1) {
			const bar = bars[index];
			marks.push({
				...bar,
				mark: 'bar',
				valueIndex: bar.groupIndex,
				cx: bar.x + (bar.width / 2),
				cy: bar.y + (bar.height / 2),
			});
		}
		return marks;
	}
	selectMark(domEvent, row) {
		this.handleBarClick(domEvent, row);
	}
	handleBarClick(domEvent, bar) {
		if (!bar?.key) {
			return;
		}
		toggleChartSelection(this, bar.key, {
			id: bar.multi ? `${bar.seriesId}:${bar.groupIndex}` : bar.groupId,
			item: bar.multi ? sourceRowById(this.state.series, bar.seriesId) : sourceRowById(this.state.items, bar.groupId),
			label: bar.category,
			value: bar.value,
			seriesId: bar.seriesId,
			series: bar.seriesLabel,
			index: bar.groupIndex,
			mark: 'bar',
		});
	}
	isEmpty() {
		return this.state.barLayers.length === 0;
	}
	hideEmpty() {
		return this.state.barLayers.length > 0;
	}
	emptyClass() {
		return 'bar-chart-empty';
	}
	/**
	 * The image name is the painted heading, or Bar chart.
	 * @returns {object} Normalized aria suffix map.
	 */
	ariaAttributes() {
		return composeAria({
			label: this.state.label || 'Bar chart',
		}, this.state.aria, null);
	}
	render() {
		this.html`
			<div class="bar-chart chart-shell" data-tone=${this.state.tone} data-orientation=${this.state.orientation}
				data-legend-position=${this.legendPosition}
				data-legend-orient=${this.legendOrientation}
				data-layout=${this.shellLayout}
				?data-compact=${this.shellCompact}>
				${this.emptyPart}
				<div class="chart-plot-area" data-grid data-gap="sm" role=${this.plotRole} tabindex=${this.plotTabIndex}
					aria-roledescription=${this.plotRoleDescription} aria-describedby=${this.plotKeyHint} aria=${this.ariaAttributes}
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
							${this.list('barLayers', this.barLayerRow)}
							${this.renderCrosshair()}
							${this.list('tickLayers', this.tickRow)}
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
customElements.define('ui-bar-chart', UIBarChart);
