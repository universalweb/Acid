/**
 * <i0-component name="pie-chart" tag="ui-pie-chart" version="1.3.4">
 *
 * NAME: pie-chart
 * TAG: ui-pie-chart
 * VERSION: 1.3.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Pie and donut chart: slices by value. The donut hole shows the total,
 * or the hovered slice's share and name; thickness sets the ring;
 * items[].children draw outer rings (a sunburst) with labels fitted to
 * each arc. Slice labels and the centre text never draw under the 11px
 * chart floor at the measured width, and a label shows only where its
 * box sits inside its ring.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-pie-chart .state.items=${[
 *     { label: 'Americas', children: [{ label: 'USA', value: 42 }, { label: 'Canada', value: 12 }] },
 *     { label: 'Europe', children: [{ label: 'Germany', value: 18 }] },
 *   ]} .state.showLabels=${true} .state.centerLabel=${'Revenue (M)'}></ui-pie-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIPieChart } from './index.js';
 *   const host = new UIPieChart({ items, variant: 'donut', centerLabel: 'Total' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * pie-chart:select { id:string, item:object|null, label:string, value:number, pct:number, depth:number, mark:'slice', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-treemap
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIChart } from 'uwc/charts/chartBase.js';
import { MIN_LABEL_SIZE } from 'uwc/charts/chartLayout.js';
import {
	clamp,
	donutArcPath,
	fitText,
	formatTick,
	GLYPH_ADVANCE,
	polarToCartesian,
	SERIES_INK,
} from 'uwc/charts/chartMath.js';
import { lerpRowsById } from 'uwc/charts/chartMotion.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
import {
	hierarchyDepth,
	normalizeHierarchy,
} from 'uwc/charts/hierarchy.js';
/* Every layer draws in one fixed box, VIEW_SIZE across (the viewBox of each svg in the template). */
const VIEW_SIZE = 200;
const CX = VIEW_SIZE / 2;
const CY = VIEW_SIZE / 2;
const OUTER = 78;
/* Ring width as a share of the radius: one ring, plus room for each deeper ring. */
const FLAT_THICKNESS = 0.41;
const RING_THICKNESS = 0.22;
const MAX_THICKNESS = 0.85;
const ARC_KEYS = [
	'start',
	'end',
];
/* Segment label type in viewBox units; a small pie raises it to the chart floor (sliceLabelSize). */
const LABEL_SIZE = 7;
/* Deeper rings lighten toward this tint, so dark SERIES_INK stays legible on every ring. */
const RING_TINT = 'oklch(0.97 0.01 250)';
const DEGREES = Math.PI / 180;
const FULL_TURN = 359.99;
function round2(value) {
	return Math.round(value * 100) / 100;
}
/* Bare numbers are pie input too; they keep the ids and labels a flat pie always gave them. */
function toItems(items) {
	const list = Array.isArray(items) ? items : [];
	const out = [];
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const row = list[index];
		if (typeof row === 'number') {
			out.push({
				id: String(index),
				label: String(index + 1),
				value: row,
			});
		} else if (row && typeof row === 'object') {
			out.push(row);
		}
	}
	return out;
}
/* A new arc opens from its own start angle. */
function enterArc(target) {
	return {
		id: target.id,
		start: target.start,
		end: target.start,
	};
}
function lerpArcs(from, to, progress) {
	return lerpRowsById(from, to, progress, ARC_KEYS, enterArc);
}
function ringFill(node) {
	if (node.depth === 1 || node.source?.color) {
		return node.color;
	}
	const strength = Math.max(30, 100 - ((node.depth - 1) * 22) - ((node.index % 2) * 8));
	return `color-mix(in oklab, ${node.color} ${strength}%, ${RING_TINT})`;
}
/*
 * Pre-order arcs in degrees (0 = 12 o'clock). A child splits its parent's
 * sweep by value, so every ring lines up under the arc it breaks down. Each
 * arc keeps the id of its top-level ancestor, the legend row it belongs to.
 */
function pushArcs(out, node, start, sweep, total, legendKey) {
	const childCount = node.children.length;
	let angle = start;
	for (let index = 0; index < childCount; index += 1) {
		const child = node.children[index];
		const childSweep = node.value > 0 ? (child.value / node.value) * sweep : 0;
		const key = legendKey ?? child.id;
		out.push({
			id: child.id,
			legendKey: key,
			label: child.label,
			value: child.value,
			pct: total > 0 ? Math.round((child.value / total) * 1000) / 10 : 0,
			depth: child.depth,
			source: child.source,
			fill: ringFill(child),
			start: angle,
			end: angle + childSweep,
		});
		pushArcs(out, child, angle, childSweep, total, key);
		angle += childSweep;
	}
}
function labelWidth(text, size) {
	return (text.length * size * GLYPH_ADVANCE) + 4;
}
/* Clockwise degrees from 12 o'clock, the angle polarToCartesian takes. */
function angleOf(x, y) {
	return ((Math.atan2(x - CX, CY - y) / DEGREES) + 360) % 360;
}
/* Text along the arc, flipped on the lower half so it never reads upside down. */
function tangentRotation(mid) {
	return mid > 90 && mid < 270 ? mid - 180 : mid;
}
/* Text along the radius, flipped on the left half for the same reason. */
function radialRotation(mid) {
	return mid <= 180 ? mid - 90 : mid - 270;
}
/* How close the segment from one corner to the next comes to the centre. */
function centreDistance(from, to) {
	const dx = to.x - from.x;
	const dy = to.y - from.y;
	const lengthSquared = (dx * dx) + (dy * dy);
	const along = lengthSquared > 0 ? clamp((((CX - from.x) * dx) + ((CY - from.y) * dy)) / lengthSquared, 0, 1) : 0;
	return Math.hypot(from.x + (along * dx) - CX, from.y + (along * dy) - CY);
}
/*
 * A label box (rotated about its centre) fits an arc when all four corners
 * sit inside the arc's annulus sector and no edge bows into the hole: a
 * straight edge between two corners passes closer to the centre than either.
 * Exact at every rotation for an arc up to half a turn.
 */
// What a slice says: its name, its value and its share. The tooltip and the live region read it.
function sliceText(slice) {
	return joinTip([
		slice.label,
		formatTick(slice.value),
		`${slice.pct}%`,
	]);
}
function boxFits(centre, width, size, rotation, arc, inner, outer) {
	const sweep = arc.end - arc.start;
	const cos = Math.cos(rotation * DEGREES);
	const sin = Math.sin(rotation * DEGREES);
	const halfWidth = width / 2;
	const halfHeight = (size / 2) + 0.5;
	const corners = [];
	/* Perimeter order: top left, top right, bottom right, bottom left. */
	for (let corner = 0; corner < 4; corner += 1) {
		const along = corner === 0 || corner === 3 ? -halfWidth : halfWidth;
		const across = corner < 2 ? -halfHeight : halfHeight;
		const x = centre.x + (along * cos) - (across * sin);
		const y = centre.y + (along * sin) + (across * cos);
		const radius = Math.hypot(x - CX, y - CY);
		if (radius > outer - 1 || (inner > 0 && radius < inner + 1)) {
			return false;
		}
		if (sweep < FULL_TURN && ((angleOf(x, y) - arc.start + 360) % 360) > sweep) {
			return false;
		}
		corners.push({
			x,
			y,
		});
	}
	if (inner > 0) {
		for (let edge = 0; edge < 4; edge += 1) {
			if (centreDistance(corners[edge], corners[(edge + 1) % 4]) < inner + 1) {
				return false;
			}
		}
	}
	return true;
}
export class UIPieChart extends UIChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartSelect: '../charts/chart-select.css',
		pieChart: './index.css',
	};
	static selectEvent = 'pie-chart:select';
	static bodyKeys = ['sliceLayers'];
	/* The keys go round the slices in the order they are drawn. */
	static keyWalk = 'order';
	/* Measured in finer steps than a wide plot: the pie sets its type from its measured width. */
	static viewStep = 20;
	static state = {
		/* [{ id?, label, value, color?, children? }] — children draw outer rings (a sunburst). */
		items: [],
		// Partial mini-SVG slice rows for list()
		sliceLayers: [],
		totalLabel: '',
		hoverId: '',
		/* donut | pie */
		variant: 'donut',
		/* Ring width as a share of the radius (0.1–1); null sizes it to the ring count. */
		thickness: null,
		/* Label every arc that has room: its name, else its share. */
		showLabels: false,
		/* Centre text in the donut hole: the total, or the hovered arc's share. */
		showTotal: true,
		/* Replaces the total in the centre. */
		centerValue: '',
		/* Caption under the centre value. */
		centerLabel: '',
		centerText: '',
		centerCaption: '',
		centerValueY: 0,
		centerCaptionY: 0,
		centerValueSize: 14,
		centerCaptionSize: 7,
		hasHole: false,
		ringCount: 1,
		showTip: true,
		legendPosition: 'left',
	};
	static legendMinimum = 1;
	/* Painted arcs (tween snapshot), the target id → arc index, and the target total. */
	paintArcs = [];
	arcs = new Map();
	total = 0;
	onConnect() {
		super.onConnect();
		this.paintArcs = this.targetArcs();
		this.observe(['items'], this.onItemsTarget);
		this.observe([
			...this.constructor.viewKeys,
			'variant',
			'thickness',
			'showLabels',
			'showTotal',
			'showTip',
			'centerValue',
			'centerLabel',
			'hoverId',
			'selectedId',
			'cursorKey',
			'legendSelection',
		], this.syncPaintLayers);
		this.syncPaintLayers();
	}
	onItemsTarget() {
		this.tweenPaint(this.paintArcs, this.targetArcs(), lerpArcs, this.applyArcs);
	}
	applyArcs(mid) {
		this.paintArcs = mid;
		this.syncPaintLayers();
	}
	/* The tween end state, plus the legend (top level) and the id index. */
	targetArcs() {
		const root = normalizeHierarchy(toItems(this.state.items));
		const arcs = [];
		pushArcs(arcs, root, 0, 360, root.value);
		const index = new Map();
		const arcCount = arcs.length;
		for (let arcIndex = 0; arcIndex < arcCount; arcIndex += 1) {
			index.set(arcs[arcIndex].id, arcs[arcIndex]);
		}
		this.arcs = index;
		this.total = root.value;
		const legendItems = [];
		const topCount = root.children.length;
		for (let topIndex = 0; topIndex < topCount; topIndex += 1) {
			const node = root.children[topIndex];
			const pct = index.get(node.id)?.pct ?? 0;
			legendItems.push({
				id: node.id,
				label: node.label,
				color: node.color,
				tip: joinTip([
					node.label,
					formatTick(node.value),
					`${pct}%`,
				]),
				detail: `${pct}%`,
			});
		}
		this.assignState({
			legendItems,
			totalLabel: formatTick(root.value),
			ringCount: Math.max(1, hierarchyDepth(root)),
		});
		return arcs;
	}
	/*
	 * The chart floor, MIN_LABEL_SIZE px, in view units: the pie draws its
	 * VIEW_SIZE box at the measured width (state.plotWidth). 0 until measured,
	 * so an unmeasured pie keeps its authored sizes.
	 */
	floorSize() {
		const drawn = this.state.plotWidth;
		return drawn > 0 ? (MIN_LABEL_SIZE * VIEW_SIZE) / drawn : 0;
	}
	/* A slice label grows with a large pie and never draws under the floor on a small one. */
	sliceLabelSize() {
		return round2(Math.max(LABEL_SIZE, this.floorSize()));
	}
	/* Hole radius and the width of each ring between it and the outer edge. */
	ringGeometry() {
		const rings = Math.max(1, this.state.ringCount);
		const custom = Number(this.state.thickness);
		const thickness = custom > 0 && custom <= 1 ? custom : Math.min(MAX_THICKNESS, FLAT_THICKNESS + (RING_THICKNESS * (rings - 1)));
		const hole = this.state.variant === 'donut' ? OUTER * (1 - thickness) : 0;
		return {
			hole,
			band: (OUTER - hole) / rings,
		};
	}
	syncPaintLayers() {
		const arcs = this.paintArcs;
		const arcCount = arcs.length;
		if (arcCount === 0 || this.total <= 0) {
			this.assignState({
				sliceLayers: [],
				hasHole: false,
				centerText: '',
				centerCaption: '',
			});
			return;
		}
		const rings = this.ringGeometry();
		const hoverId = this.state.hoverId;
		const tipsOn = this.state.showTip !== false;
		const labelSize = this.sliceLabelSize();
		const slices = [];
		for (let index = 0; index < arcCount; index += 1) {
			const arc = arcs[index];
			const inner = rings.hole + ((arc.depth - 1) * rings.band);
			const outer = inner + rings.band;
			const whole = arc.end - arc.start >= FULL_TURN;
			const summary = sliceText(arc);
			slices.push({
				id: arc.id,
				key: arc.id,
				label: arc.label,
				value: arc.value,
				pct: arc.pct,
				d: donutArcPath(CX, CY, inner, outer, whole ? 0 : arc.start, whole ? FULL_TURN : arc.end),
				summary,
				tip: tipsOn ? summary : '',
				isHover: arc.id === hoverId,
				selected: arc.id === this.state.selectedId,
				cursor: this.markCursor(arc.id),
				legendMuted: this.legendMuted(arc.legendKey),
				// Plain fields for partial row (no CE / no runtime style build).
				style: `--pie-chart-series:${arc.fill || 'currentColor'};--pie-chart-ink:${SERIES_INK}`,
				labelSize,
				...this.arcLabel(arc, inner, outer, labelSize),
			});
		}
		this.assignState({
			sliceLayers: slices,
			...this.centerContent(rings.hole),
		});
	}
	/*
	 * Label at the arc's middle: the name, else the share; each tried level,
	 * then along the arc, then along the radius. The first that fits wins.
	 * `size` is the label type in view units (sliceLabelSize).
	 */
	arcLabel(arc, inner, outer, size) {
		const hidden = {
			labelText: '',
			labelX: 0,
			labelY: 0,
			labelTransform: '',
			showLabel: false,
		};
		if (this.state.showLabels !== true || arc.end - arc.start <= 0) {
			return hidden;
		}
		const mid = (arc.start + arc.end) / 2;
		const radius = inner > 0 ? (inner + outer) / 2 : outer * 0.6;
		const centre = polarToCartesian(CX, CY, radius, mid);
		const texts = [
			arc.label,
			`${Math.round(arc.pct)}%`,
		];
		const rotations = [
			0,
			tangentRotation(mid),
			radialRotation(mid),
		];
		for (let textIndex = 0; textIndex < 2; textIndex += 1) {
			const width = labelWidth(texts[textIndex], size);
			for (let turn = 0; turn < 3; turn += 1) {
				if (boxFits(centre, width, size, rotations[turn], arc, inner, outer)) {
					const x = round2(centre.x);
					const y = round2(centre.y);
					return {
						labelText: texts[textIndex],
						labelX: x,
						labelY: y,
						labelTransform: rotations[turn] === 0 ? '' : `rotate(${round2(rotations[turn])} ${x} ${y})`,
						showLabel: true,
					};
				}
			}
		}
		return hidden;
	}
	/* The donut hole reads the total, or the hovered (else the keyboard cursor's, else the selected) arc's share and name. */
	centerContent(hole) {
		const focused = this.arcs.get(this.state.hoverId || this.state.cursorKey || this.state.selectedId);
		let value = this.state.centerValue ? String(this.state.centerValue) : formatTick(this.total);
		let caption = String(this.state.centerLabel || '');
		if (focused) {
			value = `${formatTick(focused.pct)}%`;
			caption = focused.label;
		}
		const floor = this.floorSize();
		const valueSize = round2(Math.max(floor, Math.min(20, Math.max(8, hole * 0.36))));
		const captionSize = round2(Math.max(floor, Math.min(9, Math.max(5.5, hole * 0.19))));
		caption = fitText(caption, hole * 1.6, captionSize);
		const valueY = caption ? CY + (((valueSize * 0.72) - captionSize - 3) / 2) : CY + (valueSize * 0.36);
		return {
			hasHole: hole >= 16 && this.state.showTotal !== false,
			centerText: value,
			centerCaption: caption,
			centerValueSize: valueSize,
			centerCaptionSize: captionSize,
			centerValueY: round2(valueY),
			centerCaptionY: round2(valueY + captionSize + 3),
		};
	}
	/*
	 * Feature-light partial row — framework tooltip= + correct SVG namespace. The
	 * slice label stays a hidden attribute (keep:light, keep:svg): a row function
	 * takes no part, and an svg text rooted in a part would parse outside SVG.
	 */
	sliceLayerRow(layer) {
		return this.partial`
			<svg class="pie-chart-slice-svg" viewBox="0 0 200 200" ?data-legend-muted=${layer.legendMuted} aria-hidden="true">
				<path class=${layer.isHover ? 'pie-chart-slice is-hover' : 'pie-chart-slice'}
					data-mark="fill" ?data-selected=${layer.selected} ?data-cursor=${layer.cursor}
					style=${layer.style}
					d=${layer.d}
					data-id=${layer.id}
					data-label=${layer.label}
					data-value=${layer.value}
					data-pct=${layer.pct}
					tooltip=${layer.tip}></path>
				<text class="pie-chart-slice-label" style=${layer.style}
					font-size=${layer.labelSize}
					x=${layer.labelX} y=${layer.labelY} transform=${layer.labelTransform}
					text-anchor="middle" dominant-baseline="central"
					?hidden=${!layer.showLabel}>${layer.labelText}</text>
			</svg>`;
	}
	isEmpty() {
		return this.state.sliceLayers.length === 0;
	}
	hideEmpty() {
		return this.state.sliceLayers.length > 0;
	}
	emptyClass() {
		return 'pie-chart-empty';
	}
	hideBody() {
		return this.state.sliceLayers.length === 0;
	}
	hideCenter() {
		return this.state.hasHole !== true || !this.state.centerText;
	}
	hideCaption() {
		return !this.state.centerCaption;
	}
	/* The caption stays a hidden attribute: a part rooted at a text would parse outside SVG. */
	centerPart() {
		if (this.hideCenter()) {
			return '';
		}
		return this.htmlElement`
			<svg class="pie-chart-total-svg" viewBox="0 0 200 200" aria-hidden="true">
				<text class="pie-chart-center-value" x="100" y=${this.state.centerValueY}
					font-size=${this.state.centerValueSize} text-anchor="middle">${this.state.centerText}</text>
				<text class="pie-chart-center-caption" x="100" y=${this.state.centerCaptionY}
					font-size=${this.state.centerCaptionSize} text-anchor="middle"
					?hidden=${this.hideCaption}>${this.state.centerCaption}</text>
			</svg>`;
	}
	isLayered() {
		return this.state.ringCount > 1;
	}
	handleSliceClick(domEvent) {
		const path = domEvent?.target;
		if (!path || path.tagName !== 'path' || !path.hasAttribute('data-id')) {
			return;
		}
		const row = this.markRowFor(path.getAttribute('data-id') || '');
		if (row) {
			this.selectMark(domEvent, row);
		}
	}
	markRows() {
		return this.state.sliceLayers;
	}
	/* A press on a slice and Enter on the keyboard cursor report the same payload. */
	selectMark(domEvent, row) {
		const arc = this.arcs.get(row.id);
		toggleChartSelection(this, row.id, {
			id: row.id,
			item: arc?.source ?? null,
			label: row.label || '',
			value: Number(row.value),
			pct: Number(row.pct),
			depth: arc?.depth ?? 1,
			mark: 'slice',
		});
	}
	/* hoverId drives is-hover paint and the centre text; tips are framework tooltip= on each slice. */
	handlePointerMove(domEvent) {
		const target = domEvent.target;
		if (!(target instanceof Element)) {
			return;
		}
		const id = target.hasAttribute('data-id') ? (target.getAttribute('data-id') || '') : '';
		if (this.state.hoverId !== id) {
			this.state.hoverId = id;
		}
	}
	handlePointerLeave() {
		if (this.state.hoverId) {
			this.state.hoverId = '';
		}
	}
	chartAriaLabel() {
		return this.state.label || (this.isLayered() ? 'Sunburst chart' : 'Pie chart');
	}
	// The plot area leaves with the last slice; chartBase.plotBox answers null then.
	plotAreaPart() {
		if (this.hideBody()) {
			return '';
		}
		return this.htmlElement`
			<div class="chart-plot-area" data-grid data-gap="sm" role=${this.plotRole} tabindex=${this.plotTabIndex}
				aria-roledescription=${this.plotRoleDescription} aria-describedby=${this.plotKeyHint} aria-label=${this.chartAriaLabel}
				@keydown=${this.handlePlotKeydown} @focusout=${this.handlePlotFocusOut}>
				${this.headingPart}
				<div #plot class="chart-plot pie-chart-chart" ?data-motion=${this.state.motion}
					@click=${this.handleSliceClick}
					@pointermove=${this.handlePointerMove} @pointerleave=${this.handlePointerLeave}>
					<div class="pie-chart-svg-stack">
						${this.list('sliceLayers', this.sliceLayerRow)}
						${this.centerPart}
					</div>
				</div>
			</div>`;
	}
	render() {
		this.html`
			<div class="pie-chart chart-shell" data-tone=${this.state.tone} data-variant=${this.state.variant}
				?data-layered=${this.isLayered}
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
customElements.define('ui-pie-chart', UIPieChart);
