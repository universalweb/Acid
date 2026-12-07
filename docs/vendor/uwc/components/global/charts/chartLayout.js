/*
	DESCRIPTION: Shared chart chrome layout — legend placement, axis labels,
	compact adaptation. Resize/orientation follow the house viewport bus
	(viewport:resize + viewport:change), same as sidebar/dock — NOT a private
	ResizeObserver. Visual fold also via CSS @container on the host. Compact
	bucket flips only when the shared viewport width bucket changes so charts
	never thrash SVG geometry during drag-resize.
	Plot charts (line, bar, scatter) lay out in a view box as wide as their
	measured plot, so the PLOT_* sizes and tick type below are CSS px.
*/
import { GLYPH_ADVANCE } from './chartMath.js';
/*
 * View widths for plot charts: a measured plot up to `max` draws 1:1, so tick
 * type stays at TICK_SIZE on a phone and on a wide screen. Unmeasured, the
 * viewport bucket picks `wide` or `compact`.
 */
export const PLOT_VIEW_WIDTHS = {
	wide: 720,
	compact: 440,
	min: 280,
	max: 1280,
};
/* The plot inset in a plot chart's view box; the left side widens to the value-axis gutter. */
export const PLOT_PAD = {
	top: 12,
	right: 16,
	bottom: 24,
	left: 40,
};
/* Tick type, in view box units (chart-marks.css .chart-tick-label). */
export const TICK_SIZE = 11;
/*
 * The smallest type a chart sets, in view box units: the tick size. measurePlot
 * rounds the plot width to the nearest viewStep, so a plot can draw up to half
 * a step narrower than its box. Type of this size still renders at 10px or more.
 */
export const MIN_LABEL_SIZE = TICK_SIZE;
/* Room between a tick label and the plot edge it labels. */
export const TICK_GAP = 8;
/* An x tick label's baseline below the plot, and the drop that centres a y tick label on its grid line. */
export const TICK_BELOW = 16;
export const TICK_CENTER = 4;
/* Estimated rendered width of a tick label (an average glyph advance, not a measurement). */
export function tickTextWidth(label) {
	return String(label ?? '').length * TICK_SIZE * GLYPH_ADVANCE;
}
function widestTick(labels) {
	let widest = 0;
	const count = labels.length;
	for (let index = 0; index < count; index += 1) {
		widest = Math.max(widest, tickTextWidth(labels[index]));
	}
	return widest;
}
/**
 * The gutter a value axis takes beside the plot: its widest label plus the gap.
 * @param {string[]} labels - The axis labels.
 * @param {number} [floor] - The narrowest gutter.
 * @returns {number} Gutter width.
 */
export function tickGutter(labels, floor = 24) {
	return Math.max(floor, Math.ceil(widestTick(labels) + TICK_GAP + 2));
}
/* Room a label centred on a plot edge needs outside it: half its width and a breath. */
export function edgeLabelRoom(label) {
	return Math.ceil(tickTextWidth(label) / 2) + 4;
}
/**
 * Every how-many category labels to draw so neighbours never collide: each
 * drawn label takes its own width plus a gap on both sides along `span`.
 * @param {string[]} labels - The category labels.
 * @param {number} span - Room along the axis.
 * @returns {number} Stride, 1 = every label.
 */
export function tickStride(labels, span) {
	const count = labels.length;
	if (count < 2 || span <= 0) {
		return 1;
	}
	const fit = Math.max(1, Math.floor(span / (widestTick(labels) + (TICK_GAP * 2))));
	return Math.max(1, Math.ceil(count / fit));
}
export const CHART_LEGEND_POSITIONS = new Set([
	'top',
	'bottom',
	'left',
	'right',
]);
export const CHART_LEGEND_ORIENTATIONS = new Set([
	'auto',
	'horizontal',
	'vertical',
]);
// Viewport width buckets that collapse side legends (matches dock mobile edge).
export const CHART_COMPACT_WIDTH_BUCKETS = new Set([
	'xs',
	'sm',
]);
export function normalizeLegendPosition(value, fallback = 'bottom') {
	const key = String(value || '').toLowerCase();
	if (CHART_LEGEND_POSITIONS.has(key)) {
		return key;
	}
	return fallback;
}
export function normalizeLegendOrientation(value, fallback = 'auto') {
	const key = String(value || '').toLowerCase();
	if (CHART_LEGEND_ORIENTATIONS.has(key)) {
		return key;
	}
	return fallback;
}
// Resolve legend position + orientation. layout:auto + compact folds sides → bottom.
export function resolveLegendLayout(state) {
	const layout = state?.layout === 'fixed' ? 'fixed' : 'auto';
	const compact = state?.compact === true;
	let position = normalizeLegendPosition(state?.legendPosition, 'bottom');
	if (layout === 'auto' && compact && (position === 'left' || position === 'right')) {
		position = 'bottom';
	}
	let orientation = normalizeLegendOrientation(state?.legendOrientation, 'auto');
	if (orientation === 'auto') {
		orientation = (position === 'left' || position === 'right') ? 'vertical' : 'horizontal';
	}
	return {
		position,
		orientation,
		layout,
		compact,
	};
}
// Shared static-state defaults for charts that host a legend.
export function chartLegendStateDefaults(overrides = {}) {
	return {
		showLegend: true,
		legendPosition: 'bottom',
		legendOrientation: 'auto',
		// auto = adapt on narrow viewport; fixed = honor legendPosition always
		layout: 'auto',
		// Reactive: set from shared viewport bus (not for callers to set).
		compact: false,
		...overrides,
	};
}
// Shared static-state defaults for cartesian axis chrome.
export function chartAxisStateDefaults(overrides = {}) {
	return {
		showGrid: true,
		showXAxis: true,
		showYAxis: true,
		showXTicks: true,
		showYTicks: true,
		xLabel: '',
		yLabel: '',
		...overrides,
	};
}
export function hideAxisLabel(label) {
	return !String(label || '').trim();
}
function axisSideOpen(flag) {
	return flag !== false;
}
/**
 * Cartesian plot inset. Left/bottom gutters exist for axis ticks and labels.
 * Collapse them only when that chrome is explicitly off — missing flags keep
 * the standalone default.
 * @param {object} [state] - Chart state with showX/Y Axis/Ticks.
 * @param {{top:number,right:number,bottom:number,left:number}} base - Per-chart pad.
 * @returns {{top:number,right:number,bottom:number,left:number}} Resolved pad.
 */
export function chartPlotPad(state, base) {
	const padTop = base?.top ?? 16;
	const padRight = base?.right ?? 16;
	const leftBase = base?.left ?? 44;
	const bottomBase = base?.bottom ?? 36;
	const padLeft = (axisSideOpen(state?.showYAxis) || axisSideOpen(state?.showYTicks)) ? leftBase : 8;
	const padBottom = (axisSideOpen(state?.showXAxis) || axisSideOpen(state?.showXTicks)) ? bottomBase : 8;
	/* An explicit state.plotPad wins side by side, so two overlaid charts can share one plot rectangle. */
	const override = state?.plotPad;
	if (override && typeof override === 'object') {
		return {
			top: override.top ?? padTop,
			right: override.right ?? padRight,
			bottom: override.bottom ?? padBottom,
			left: override.left ?? padLeft,
		};
	}
	return {
		top: padTop,
		right: padRight,
		bottom: padBottom,
		left: padLeft,
	};
}
/**
 * The plot rectangle in a view box: chartPlotPad's inset taken off each edge.
 * @param {object} state - Chart state (axis flags, plotPad).
 * @param {{top:number,right:number,bottom:number,left:number}} base - The chart's pad.
 * @param {number} width - View box width.
 * @param {number} height - View box height.
 * @returns {{left:number,right:number,top:number,bottom:number}} Plot edges.
 */
export function plotFrame(state, base, width, height) {
	const pad = chartPlotPad(state, base);
	return {
		left: pad.left,
		right: width - pad.right,
		top: pad.top,
		bottom: height - pad.bottom,
	};
}
// Bind viewport bus → compact measure. Call from chart onConnect.
// Charts implement: handleChartViewportChange() { applyChartLayoutFromViewport(this); }
export function attachChartLayout(host) {
	if (host._chartLayoutAttached) {
		return;
	}
	host._chartLayoutAttached = true;
	// Same channels as sidebar/dock — rAF-coalesced in core/environment/viewport.js
	host.delegate('viewport:resize', host.handleChartViewportChange);
	host.delegate('viewport:change', host.handleChartViewportChange);
	applyChartLayoutFromViewport(host);
}
export function detachChartLayout(host) {
	// delegate auto-cleans on disconnect; flag only
	host._chartLayoutAttached = false;
}
// Read shared viewport snapshot; flip state.compact only on real bucket change.
export function applyChartLayoutFromViewport(host) {
	if (!host?.state || host.isDisconnected) {
		return;
	}
	const bucket = host.global?.environment?.viewport?.w ?? 'lg';
	const nextCompact = CHART_COMPACT_WIDTH_BUCKETS.has(bucket);
	if (host.state.compact !== nextCompact) {
		host.state.compact = nextCompact;
	}
	if (typeof host.onChartLayoutSettled === 'function') {
		host.onChartLayoutSettled();
	}
}
// data-* bag for chart shell templates.
export function chartShellDataAttrs(state) {
	const resolved = resolveLegendLayout(state);
	return {
		legendPos: resolved.position,
		legendOrient: resolved.orientation,
		compact: resolved.compact,
		layout: resolved.layout,
	};
}
