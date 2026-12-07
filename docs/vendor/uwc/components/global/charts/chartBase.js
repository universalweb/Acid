/*
	DESCRIPTION: UIChart — the shell every chart repeats. Legend placement and
	the legend block itself (renderLegend), the legend selection, heading and
	axis-title visibility, the viewport compact bus, the view box, and the data
	tween live here once. A subclass owns its geometry (its paint pass), its
	`static url`, and its `static styles`.
	View box: every layer of a chart draws in one box, viewBox() = viewWidth() ×
	viewHeight(). viewWidth() is the measured plot width (snapped to viewStep,
	clamped by viewWidths); viewHeight() follows it between the viewHeights floor
	and ceiling unless the chart overrides it. A paint pass that reads either
	observes viewKeys. Type set in view units renders near its size down to the
	min box; no chart sets type under MIN_LABEL_SIZE (chartLayout.js). tickRow
	and gridRow are the shared light rows for tick labels and grid lines
	(chart-marks.css).
	Legend selection: a press on a legend row selects that series, and further
	presses add or remove series. state.legendSelection holds the selected legend
	ids ([] = none). A subclass observes it in its paint pass and binds
	data-legend-muted on every mark of a series outside the selection
	(legendMuted(id)); chart-select.css steps those marks back. legend:change
	bubbles out of the chart unchanged.
	Paint contract: a subclass keeps the tween snapshot on a plain field, bumps
	`state.paintGen` through `applyPaint`-style methods (see chartMotion.js
	bumpPaint), and rebuilds its layer arrays in one observer over paintGen plus
	its own display keys.
	Crosshair and keys: UIChart extends UICrosshairChart (chartCrosshairBase.js),
	which holds the X and Y guides and the keyboard walk a sparkline shares.
	UIChart gives it the view box and lands both on the lit legend series only.
*/
import 'uwc/legend/index.js';
import { UICrosshairChart } from './chartCrosshairBase.js';
import {
	applyChartLayoutFromViewport,
	attachChartLayout,
	chartLegendStateDefaults,
	detachChartLayout,
	hideAxisLabel,
	PLOT_VIEW_WIDTHS,
	resolveLegendLayout,
} from './chartLayout.js';
import {
	clamp,
	SERIES_INK,
	sourceRowById,
} from './chartMath.js';
import {
	cancelChartMotion,
	DEFAULT_MOTION_MS,
	goChartMotion,
} from './chartMotion.js';
import { toggleChartSelection } from './chartSelect.js';
function isLitMark(row) {
	return row?.legendMuted !== true;
}
export class UIChart extends UICrosshairChart {
	static state = {
		legendItems: [],
		...chartLegendStateDefaults(),
		animate: true,
		motionMs: DEFAULT_MOTION_MS,
		paintGen: 0,
		motion: false,
		tone: 'accent',
		label: '',
		emptyLabel: 'No data',
		/* Plot inline size in CSS px, snapped to viewStep; 0 until measured. */
		plotWidth: 0,
		/* The selected mark's selection key, '' when none (see chartSelect.js). */
		selectedId: '',
		/* Legend rows select series: a press lights that series and steps the rest back. */
		legendSelect: true,
		/* The legend's selected ids (legend item ids). [] = none, every series reads normally. */
		legendSelection: [],
	};
	/* One series is named by the heading, so a legend needs two rows by default. */
	static legendMinimum = 2;
	/*
	 * viewBox widths for charts that set text in viewBox units. A plot narrower
	 * than `max` (default `wide`) lays out at its measured width (floored at
	 * `min`), so type stays near 1:1 in a narrow card and on a phone; a wider
	 * plot keeps the `max` box and scales up. `min` is the plot charts' floor, so
	 * every chart draws 1:1 down to the same plot width. Before a measurement
	 * exists (no layout yet, a hidden container) the viewport bucket picks wide
	 * or compact.
	 */
	static viewWidths = {
		wide: 720,
		compact: 440,
		min: PLOT_VIEW_WIDTHS.min,
	};
	/*
	 * The default view height follows the width between a floor and a ceiling,
	 * so a wide plot is not a tall one. A chart whose height is its own (a fixed
	 * band, one row per item, a treemap ratio, a square) overrides viewHeight().
	 */
	static viewHeights = {
		ratio: 0.42,
		min: 200,
		max: 340,
	};
	/* Drag-resizing re-lays a chart out once per step, not once per pixel. */
	static viewStep = 40;
	/* The state keys viewWidth() reads; a layout that calls it observes these. */
	static viewKeys = [
		'compact',
		'plotWidth',
	];
	/* The state keys hideBody() reads. A chart whose plot area leaves with its data lists them, so its plot is measured when the area enters. */
	static bodyKeys = [];
	/* WebComponent defines no onConnect; every UIChart subclass calls super.onConnect() first. */
	onConnect() {
		attachChartLayout(this);
		const bodyKeys = this.constructor.bodyKeys;
		if (bodyKeys.length > 0) {
			this.observe(bodyKeys, this.handleBodyChange);
		}
	}
	onMount() {
		this.measurePlot();
	}
	onDisconnect() {
		cancelChartMotion(this);
		detachChartLayout(this);
	}
	handleChartViewportChange() {
		applyChartLayoutFromViewport(this);
	}
	/* applyChartLayoutFromViewport calls this on connect and after every viewport tick. */
	onChartLayoutSettled() {
		this.measurePlot();
	}
	/* A tab or disclosure that opens resizes the plot without a viewport event. */
	onIntersect(isIntersecting) {
		if (isIntersecting) {
			this.measurePlot();
		}
	}
	/* True while the plot area is out of the tree. A chart whose plot area leaves with its data overrides this; state only. */
	hideBody() {
		return false;
	}
	/* The plot element, or null while its area is out of the tree: refs.plot would answer the stale, detached element. */
	plotBox() {
		return this.hideBody() ? null : this.refs?.plot ?? null;
	}
	/*
	 * The host stands in for the plot until the first render creates it, and
	 * while the plot area is out before any width was measured, so a chart that
	 * mounts empty lays out near its own width when its data arrives. A width
	 * measured earlier stays while the area is out: beside a legend or an axis
	 * label the host is wider than the plot.
	 */
	measurePlot() {
		if (this.hideBody() && this.state.plotWidth > 0) {
			return;
		}
		const inline = (this.plotBox() ?? this).getBoundingClientRect().width;
		if (inline <= 0) {
			return;
		}
		const step = this.constructor.viewStep;
		const snapped = Math.round(inline / step) * step;
		if (this.state.plotWidth !== snapped) {
			this.state.plotWidth = snapped;
		}
	}
	/*
	 * A plot area that enters with data was laid out at the width the host
	 * stood in for, so the plot is measured a frame later, once the patch has
	 * put it in the tree. Observers run before the patch, so a plot that is not
	 * connected yet is one entering. A body key that changes on a tween frame
	 * while the area is in measures nothing.
	 */
	async handleBodyChange() {
		if (this.hideBody() || this.refs?.plot?.isConnected === true) {
			return;
		}
		await this.nextFrame();
		this.measurePlot();
	}
	/**
	 * Tween the paint snapshot from `from` to `to`. `apply` is a prototype method
	 * that stores the mid-frame snapshot and bumps paintGen.
	 * @param {*} from - Current paint snapshot.
	 * @param {*} to - Target snapshot.
	 * @param {Function} lerp - (from, to, progress) → mid snapshot.
	 * @param {Function} apply - Method called with each mid snapshot.
	 */
	tweenPaint(from, to, lerp, apply) {
		goChartMotion(this, {
			from,
			to,
			lerp,
			apply,
			duration: this.state.motionMs,
			animate: this.state.animate !== false,
		});
	}
	/*
	 * Paint `to` at once and stop any running tween. A chart whose snapshot is in
	 * layout space snaps on a width change: a tween toward the old box would draw
	 * outside the new one.
	 */
	snapPaint(to, apply) {
		goChartMotion(this, {
			to,
			apply,
			animate: false,
		});
	}
	hideLegend() {
		return this.state.showLegend !== true || this.state.legendItems.length < this.constructor.legendMinimum;
	}
	hideHeading() {
		return !String(this.state.label || '').trim();
	}
	hideXLabel() {
		return hideAxisLabel(this.state.xLabel);
	}
	hideYLabel() {
		return hideAxisLabel(this.state.yLabel);
	}
	/*
	 * Each is in the DOM only while it shows, and a chart places each once.
	 * hideEmpty stays per chart; a chart whose empty div has its own class
	 * overrides emptyClass.
	 */
	headingPart() {
		if (this.hideHeading()) {
			return '';
		}
		return this.htmlElement`<div class="chart-heading">${this.state.label}</div>`;
	}
	yLabelPart() {
		if (this.hideYLabel()) {
			return '';
		}
		return this.htmlElement`<div class="chart-axis-label chart-axis-label-y">${this.state.yLabel}</div>`;
	}
	xLabelPart() {
		if (this.hideXLabel()) {
			return '';
		}
		return this.htmlElement`<div class="chart-axis-label chart-axis-label-x">${this.state.xLabel}</div>`;
	}
	emptyClass() {
		return 'chart-empty';
	}
	emptyPart() {
		if (this.hideEmpty()) {
			return '';
		}
		return this.htmlElement`<div class=${this.emptyClass}>${this.state.emptyLabel}</div>`;
	}
	legendLayout() {
		return resolveLegendLayout(this.state);
	}
	legendPosition() {
		return this.legendLayout().position;
	}
	legendOrientation() {
		return this.legendLayout().orientation;
	}
	legendAlign() {
		const position = this.legendPosition();
		if (position === 'left' || position === 'right') {
			return 'start';
		}
		return 'center';
	}
	shellLayout() {
		return this.legendLayout().layout;
	}
	shellCompact() {
		return this.state.compact === true;
	}
	hasLegendSelection() {
		const selection = this.state.legendSelection;
		return Array.isArray(selection) && selection.length > 0;
	}
	/**
	 * Whether the marks of legend entry `id` step back: a selection exists and leaves it out.
	 * @param {string} id - The legend item id the mark belongs to.
	 * @returns {boolean} True when the mark is muted.
	 */
	legendMuted(id) {
		return this.hasLegendSelection() && !this.state.legendSelection.includes(String(id));
	}
	/* The legend owns the presses; the chart keeps the ids so every repaint keeps them. */
	handleLegendChange(domEvent) {
		const selected = domEvent.detail?.data?.selected;
		this.state.legendSelection = Array.isArray(selected) ? [...selected] : [];
	}
	/* The legend block every chart places in its shell. Children slotted into legend-actions join its toolbar. */
	renderLegend() {
		return this.htmlElement`
			<div class="chart-legend-slot" ?hidden=${this.hideLegend}>
				<ui-legend
					.state.items=${this.state.legendItems}
					.state.orientation=${this.legendOrientation}
					.state.align=${this.legendAlign}
					.state.interactive=${this.state.legendSelect}
					.state.selected=${this.state.legendSelection}
					@legend:change=${this.handleLegendChange}>
					<slot name="legend-actions" slot="actions"></slot>
				</ui-legend>
			</div>`;
	}
	/*
	 * A point hit target on a value series (line, area, radar): the payload is the
	 * value at that position, with the caller's series as the item.
	 */
	handlePointClick(domEvent, hit) {
		if (!hit?.key) {
			return;
		}
		toggleChartSelection(this, hit.key, {
			id: hit.key,
			item: sourceRowById(this.state.series, hit.seriesId),
			label: hit.category,
			value: hit.value,
			seriesId: hit.seriesId,
			series: hit.seriesLabel,
			index: hit.valueIndex,
			mark: 'point',
		});
	}
	/*
	 * The point hit row of a value series (line, area, radar): framework tooltip=
	 * without an element per mark. Paint precomputes every field as a plain value.
	 * A chart with another hit mark (sparkline) draws its own row.
	 */
	hitLayerRow(hit) {
		return this.partial`
			<svg class="chart-hit-svg" viewBox=${hit.viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
				<circle class="chart-hit-target"
					data-marker=${hit.marker}
					data-mark="point" ?data-selected=${hit.selected} ?data-cursor=${hit.cursor} ?data-legend-muted=${hit.legendMuted} @click=${this.handlePointClick}
					style=${hit.style}
					cx=${hit.cx}
					cy=${hit.cy}
					r=${hit.r}
					tooltip=${hit.tip}></circle>
			</svg>`;
	}
	/* --chart-ink for text drawn on palette fills (chart-marks.css reads it). */
	inkStyle() {
		return `--chart-ink:${SERIES_INK}`;
	}
	/* A layout that reads this observes `viewKeys` beside its data keys. */
	viewWidth() {
		const widths = this.constructor.viewWidths;
		if (this.state.plotWidth > 0) {
			return clamp(this.state.plotWidth, widths.min, widths.max ?? widths.wide);
		}
		return this.state.compact === true ? widths.compact : widths.wide;
	}
	viewHeight() {
		const heights = this.constructor.viewHeights;
		return Math.round(clamp(this.viewWidth() * heights.ratio, heights.min, heights.max));
	}
	/* The one view box every layer of the chart draws in. */
	viewBox() {
		return `0 0 ${this.viewWidth()} ${this.viewHeight()}`;
	}
	/*
	 * The plot stack's aspect (read through --chart-view-aspect), so the box the
	 * chart lays out in is the box it draws in and nothing letterboxes.
	 */
	viewAspectStyle() {
		return `--chart-view-aspect:${this.viewWidth()} / ${this.viewHeight()}`;
	}
	/* One tick label on its own nested svg: a bare <text> row root would parse as HTML. */
	tickRow(tick) {
		return this.partial`
			<svg class="chart-layer" viewBox=${tick.viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
				<text class="chart-tick-label" x=${tick.x} y=${tick.y} text-anchor=${tick.anchor}>${tick.label}</text>
			</svg>`;
	}
	/* One grid or axis line on its own nested svg. */
	gridRow(line) {
		return this.partial`
			<svg class="chart-layer" viewBox=${line.viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
				<line class=${line.lineClass} x1=${line.x1} y1=${line.y1} x2=${line.x2} y2=${line.y2}></line>
			</svg>`;
	}
	/*
	 * One series on its own nested svg: an area (hidden unless showArea) under a
	 * stroke, both from path data the paint pass built (chart-layer-light.css).
	 * The line, radar and connected scatter layers share it.
	 */
	seriesLayerRow(layer) {
		return this.partial`
			<svg class="chart-series-svg" viewBox=${layer.viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
				<path class="chart-series-area" data-variant=${layer.variant}
					?data-stacked=${layer.stacked}
					?data-selected=${layer.selected}
					?data-legend-muted=${layer.legendMuted}
					style=${layer.style}
					d=${layer.areaD}
					?hidden=${!layer.showArea}></path>
				<path class="chart-series-stroke" data-variant=${layer.variant}
					?data-selected=${layer.selected}
					?data-legend-muted=${layer.legendMuted}
					style=${layer.style}
					fill="none"
					d=${layer.d}
					tooltip=${layer.tip}></path>
			</svg>`;
	}
	/* The crosshair layer shares the chart's view box, so a pointer maps into the marks' units. */
	crosshairViewSize() {
		return {
			width: this.viewWidth(),
			height: this.viewHeight(),
		};
	}
	/* While the legend holds a selection the pointer and the keys land on the lit series only. */
	markCandidates() {
		const marks = this.markRows();
		if (!this.hasLegendSelection()) {
			return marks;
		}
		return marks.filter(isLitMark);
	}
}
