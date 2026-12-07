/**
 * <i0-component name="sankey-chart" tag="ui-sankey-chart" version="1.3.3">
 *
 * NAME: sankey-chart
 * TAG: ui-sankey-chart
 * VERSION: 1.3.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Sankey diagram: nodes in columns by longest path, flows as ribbons
 * sized by value. Every node name sits on a dark plate with light ink,
 * and each node bar is the flat, square head of its ribbons. Hovering a
 * node lights it, its flows, the nodes they reach and their labels;
 * layout changes tween geometry by id, so reordered nodes glide.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-sankey-chart
 *   .state.links=${this.state.links}
 *   @sankey-chart:select=${this.handleSelect}></ui-sankey-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // sankey-chart:select detail.data is { id, label, value, mark, selected, ... }.
 * static state = {
 *   picked: '',
 *   links: [
 *     {
 *       source: 'salary',
 *       target: 'budget',
 *       value: 4800,
 *     },
 *     {
 *       source: 'budget',
 *       target: 'housing',
 *       value: 1900,
 *     },
 *     {
 *       source: 'budget',
 *       target: 'savings',
 *       value: 1200,
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.label;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * sankey-chart:select { id:string, label:string, value:number, source:string (link), target:string (link), inValue:number (node), outValue:number (node), index:number, mark:'node'|'link', selected }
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
import {
	clamp,
	fitText,
	formatTick,
	GLYPH_ADVANCE,
} from 'uwc/charts/chartMath.js';
import { lerpRowsById } from 'uwc/charts/chartMotion.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
import {
	normalizeSankey,
	ribbonPath,
	sankeyLayout,
} from 'uwc/charts/sankeyLayout.js';
const VIEW_HEIGHT = 340;
const INSET = 8;
/* ViewBox units, the same size as .sankey-label. The weights match .sankey-label and .sankey-value. */
const LABEL_SIZE = 12;
const LABEL_WEIGHT = 600;
const VALUE_WEIGHT = 500;
const VALUE_GAP = 5;
/* The room inside a plate, across and above the text in about the golden ratio, and its distance from the bar. */
const LABEL_PAD_X = 8;
const LABEL_PAD_Y = 5;
const PLATE_GAP = 4;
const PLATE_HEIGHT = LABEL_SIZE + (LABEL_PAD_Y * 2);
/* A node bar shorter than this draws no label plate. */
const MIN_LABELED_HEIGHT = 6;
/* Gradient ids are looked up across the shadow root, so each chart takes its own prefix. */
let sankeySerial = 0;
function nextSankeyPrefix() {
	sankeySerial += 1;
	return `sk${sankeySerial}`;
}
/*
 * Text widths in the chart's own font, so every plate leaves the same room
 * round its text. A width is kept once its font has loaded. Until then, where
 * there is no canvas (a test DOM), and while the chart has no font family
 * yet, the average glyph advance stands in.
 */
class LabelMeter {
	context = null;
	loaded = new Set();
	widths = new Map();
	isReady(font) {
		if (!font) {
			return false;
		}
		this.context ??= globalThis.OffscreenCanvas ? new OffscreenCanvas(1, 1).getContext('2d') : null;
		if (!this.context) {
			return false;
		}
		if (this.loaded.has(font)) {
			return true;
		}
		if (globalThis.document?.fonts?.check(font) === false) {
			return false;
		}
		this.loaded.add(font);
		return true;
	}
	advance(text, font) {
		const value = String(text ?? '');
		if (!this.isReady(font)) {
			return value.length * LABEL_SIZE * GLYPH_ADVANCE;
		}
		const key = `${font}|${value}`;
		if (!this.widths.has(key)) {
			this.context.font = font;
			this.widths.set(key, this.context.measureText(value).width);
		}
		return this.widths.get(key);
	}
}
const labelMeter = new LabelMeter();
function labelSpan(label, value, faces) {
	const labelWidth = labelMeter.advance(label, faces.label);
	const valueText = String(value ?? '');
	if (!valueText) {
		return labelWidth;
	}
	return labelWidth + VALUE_GAP + labelMeter.advance(valueText, faces.value);
}
function round2(value) {
	return Math.round(value * 100) / 100;
}
/* The near edge of the closest bar beside the plate's line in the columns it faces, or the plot edge. */
function columnBound(nodes, node, lineTop, lineBottom, viewWidth) {
	const count = nodes.length;
	let edgeBound = node.facesLeft ? 0 : viewWidth;
	for (let index = 0; index < count; index += 1) {
		const other = nodes[index];
		const beside = other.y1 > lineTop && other.y0 < lineBottom;
		const edge = node.facesLeft ? other.x1 : other.x0;
		let closer = edge > node.x1 + 0.5 && edge < edgeBound;
		if (node.facesLeft) {
			closer = edge < node.x0 - 0.5 && edge > edgeBound;
		}
		if (beside && closer) {
			edgeBound = edge;
		}
	}
	return edgeBound;
}
/* The value a node's plate shows beside its name: '' when values are off. */
function plateValue(node, view) {
	return view.showValues ? formatTick(node.value) : '';
}
/* Where a plate starts: PLATE_GAP off the bar, on the side the node faces. */
function plateStart(node) {
	return node.facesLeft ? node.x0 - PLATE_GAP : node.x1 + PLATE_GAP;
}
/* The middle of a plate's line, kept inside the view. */
function plateLine(node) {
	return clamp((node.y0 + node.y1) / 2, PLATE_HEIGHT / 2, VIEW_HEIGHT - (PLATE_HEIGHT / 2));
}
function plateWidth(label, value, view) {
	return labelSpan(label, value, view.faces) + (LABEL_PAD_X * 2);
}
/*
 * How two plates that face each other share `room`: [left, right], where the
 * left plate faces right. Both whole when they fit; else the right plate drops
 * its value, then the left, then both; when even the two names do not fit, a
 * name that fits in half stays whole and the other takes the rest, else each
 * takes half. Both nodes call it with the pair in the same order, so the two
 * shares never add up to more than the room.
 */
function shareGap(left, right, room, view) {
	const leftWhole = plateWidth(left.label, plateValue(left, view), view);
	const rightWhole = plateWidth(right.label, plateValue(right, view), view);
	const leftName = plateWidth(left.label, '', view);
	const rightName = plateWidth(right.label, '', view);
	const choices = [
		[leftWhole, rightWhole],
		[leftWhole, rightName],
		[leftName, rightWhole],
		[leftName, rightName],
	];
	const choiceCount = choices.length;
	for (let index = 0; index < choiceCount; index += 1) {
		const choice = choices[index];
		if (choice[0] + choice[1] <= room) {
			return choice;
		}
	}
	const half = room / 2;
	if (leftName <= half) {
		return [
			leftName,
			room - leftName,
		];
	}
	if (rightName <= half) {
		return [
			room - rightName,
			rightName,
		];
	}
	return [
		half,
		half,
	];
}
/*
 * Right-half nodes face left, so two plates can face each other across the
 * middle gap. A pair on overlapping lines shares that gap (shareGap). Returns
 * the farthest edge this node's plate may reach. A share is rounded up to the
 * next unit, so a plate given its exact width is never shortened; the
 * PLATE_GAP left between the two plates absorbs that unit.
 */
function rivalBound(node, start, edgeBound, view) {
	let bound = edgeBound;
	const line = plateLine(node);
	const count = view.nodes.length;
	for (let index = 0; index < count; index += 1) {
		const rival = view.nodes[index];
		const facing = rival.facesLeft !== node.facesLeft;
		if (!facing || rival.y1 - rival.y0 < MIN_LABELED_HEIGHT || Math.abs(plateLine(rival) - line) >= PLATE_HEIGHT) {
			continue;
		}
		const gap = node.facesLeft ? start - plateStart(rival) : plateStart(rival) - start;
		if (gap <= 0 || gap >= Math.abs(edgeBound - start)) {
			continue;
		}
		const room = gap - PLATE_GAP;
		const shares = node.facesLeft ? shareGap(rival, node, room, view) : shareGap(node, rival, room, view);
		const reach = Math.ceil(node.facesLeft ? shares[1] : shares[0]) + PLATE_GAP;
		bound = node.facesLeft ? Math.max(bound, start - reach) : Math.min(bound, start + reach);
	}
	return bound;
}
/*
 * The name and its value sit on one dark plate beside the bar, kept inside the
 * view. A plate that would reach a bar in the next column, or its share of a
 * gap it faces another plate across (rivalBound), drops the value first (the
 * tooltip still carries it), then shortens the name. The text is centred on
 * the plate, so even an estimated width leaves the same room at both ends.
 */
function labelPlate(node, view) {
	const y = plateLine(node);
	const start = plateStart(node);
	const edgeBound = columnBound(view.nodes, node, y - (PLATE_HEIGHT / 2), y + (PLATE_HEIGHT / 2), view.width);
	const bound = rivalBound(node, start, edgeBound, view);
	const room = Math.abs(bound - start) - PLATE_GAP - (LABEL_PAD_X * 2);
	let label = node.label;
	let shown = plateValue(node, view);
	if (labelSpan(label, shown, view.faces) > room) {
		shown = '';
	}
	if (labelSpan(label, shown, view.faces) > room) {
		label = fitText(label, room, LABEL_SIZE);
	}
	const plateW = plateWidth(label, shown, view);
	const middle = node.facesLeft ? start - (plateW / 2) : start + (plateW / 2);
	return {
		label,
		value: shown,
		x: round2(clamp(middle, plateW / 2, view.width - (plateW / 2))),
		y: round2(y),
		plateX: round2(-(plateW / 2)),
		plateY: round2(-(PLATE_HEIGHT / 2)),
		plateW: round2(plateW),
		plateH: round2(PLATE_HEIGHT),
	};
}
/* The hovered node and every node it shares a flow with light together. */
function litNodeIds(links, hoverId) {
	const lit = new Set();
	if (hoverId === '') {
		return lit;
	}
	lit.add(hoverId);
	const count = links.length;
	for (let index = 0; index < count; index += 1) {
		const link = links[index];
		if (link.source === hoverId) {
			lit.add(link.target);
		} else if (link.target === hoverId) {
			lit.add(link.source);
		}
	}
	return lit;
}
const NODE_KEYS = [
	'x0',
	'x1',
	'y0',
	'y1',
];
const LINK_KEYS = [
	'x0',
	'x1',
	'sy',
	'ty',
	'width',
];
/* A new node opens from its own middle; a new flow swells from a hairline. */
function enterNode(target) {
	const middle = (target.y0 + target.y1) / 2;
	return {
		id: target.id,
		x0: target.x0,
		x1: target.x1,
		y0: middle,
		y1: middle,
	};
}
function enterLink(target) {
	return {
		id: target.id,
		x0: target.x0,
		x1: target.x1,
		sy: target.sy + (target.width / 2),
		ty: target.ty + (target.width / 2),
		width: 0,
	};
}
/* Relaxation reorders nodes, so the tween lerps laid-out geometry by id, never the values. */
function lerpFlow(from, to, progress) {
	return {
		nodes: lerpRowsById(from.nodes, to.nodes, progress, NODE_KEYS, enterNode),
		links: lerpRowsById(from.links, to.links, progress, LINK_KEYS, enterLink),
	};
}
function sumValues(links) {
	let sum = 0;
	const count = links.length;
	for (let index = 0; index < count; index += 1) {
		sum += links[index].value;
	}
	return sum;
}
export class UISankeyChart extends UIChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartMarks: '../charts/chart-marks.css',
		chartSelect: '../charts/chart-select.css',
		sankeyChart: './index.css',
	};
	static selectEvent = 'sankey-chart:select';
	static bodyKeys = ['cells'];
	static state = {
		/* [{ id, label?, color? }] — optional; a node named only by a link is created from it. */
		nodes: [],
		/* [{ source, target, value }] — parallel links merge, self and non-positive links drop. */
		links: [],
		nodeWidth: 14,
		nodePadding: 14,
		showValues: true,
		showTip: true,
		/* Node whose flows are lit; the rest dim. */
		hoverId: '',
		cells: [],
	};
	paintFlow = {
		nodes: [],
		links: [],
	};
	sankeyPrefix = nextSankeyPrefix();
	onConnect() {
		super.onConnect();
		this.paintFlow = this.targetFlow();
		this.observe([
			'nodes',
			'links',
			'nodeWidth',
			'nodePadding',
		], this.onFlowTarget);
		this.observe(this.constructor.viewKeys, this.onViewResize);
		this.observe([
			'showValues',
			'showTip',
			'hoverId',
			'selectedId',
			'cursorKey',
		], this.syncCells);
		this.syncCells();
		/* A plate sized while its font was still loading fits its text again once the fonts land. */
		globalThis.document?.fonts?.ready.then(() => {
			return this.syncCells();
		});
	}
	onFlowTarget() {
		this.tweenPaint(this.paintFlow, this.targetFlow(), lerpFlow, this.applyFlow);
	}
	onViewResize() {
		this.snapPaint(this.targetFlow(), this.applyFlow);
	}
	applyFlow(mid) {
		this.paintFlow = mid;
		this.syncCells();
	}
	/* Laid-out flat rows in viewBox units, the tween end state. */
	targetFlow() {
		const width = this.viewWidth();
		const layout = sankeyLayout(normalizeSankey(this.state.nodes, this.state.links), {
			width: width - (INSET * 2),
			height: VIEW_HEIGHT - (INSET * 2),
			nodeWidth: Number(this.state.nodeWidth) || 14,
			nodePadding: Number(this.state.nodePadding) || 14,
		});
		const layoutNodes = layout.nodes;
		const nodeCount = layoutNodes.length;
		const nodes = [];
		for (let index = 0; index < nodeCount; index += 1) {
			const node = layoutNodes[index];
			nodes.push({
				id: node.id,
				label: node.label,
				color: node.color,
				value: node.value,
				inValue: sumValues(node.targetLinks),
				outValue: sumValues(node.sourceLinks),
				/* Right-half nodes label to their left, into the chart (d3-sankey's rule), so only the middle gap carries labels from both sides. */
				facesLeft: node.x0 >= (width - (INSET * 2)) / 2,
				x0: node.x0 + INSET,
				x1: node.x1 + INSET,
				y0: node.y0 + INSET,
				y1: node.y1 + INSET,
			});
		}
		const links = [];
		const linkCount = layout.links.length;
		for (let index = 0; index < linkCount; index += 1) {
			const link = layout.links[index];
			links.push({
				id: link.id,
				source: link.source,
				target: link.target,
				sourceLabel: link.sourceNode.label,
				targetLabel: link.targetNode.label,
				color: link.sourceNode.color,
				targetColor: link.targetNode.color,
				value: link.value,
				x0: link.x0 + INSET,
				x1: link.x1 + INSET,
				sy: link.sy + INSET,
				ty: link.ty + INSET,
				width: link.width,
			});
		}
		return {
			nodes,
			links,
		};
	}
	markId(kind, id) {
		const safe = String(id).replace(/[^a-zA-Z0-9_-]/g, '-');
		return `${this.sankeyPrefix}-${kind}-${safe}`;
	}
	/*
	 * The label and value faces as canvas fonts, in the family the chart
	 * inherits. A chart slotted into a host that has not drawn its slot yet is
	 * outside the flat tree and has no computed style, so no family: the faces
	 * stay empty, and the next sync (a resize, the fonts landing) measures in
	 * the real font.
	 */
	labelFaces() {
		const family = getComputedStyle(this).fontFamily;
		if (!family) {
			return {
				label: '',
				value: '',
			};
		}
		return {
			label: `${LABEL_WEIGHT} ${LABEL_SIZE}px ${family}`,
			value: `${VALUE_WEIGHT} ${LABEL_SIZE}px ${family}`,
		};
	}
	syncCells() {
		const hoverId = this.state.hoverId;
		const tipsOn = this.state.showTip !== false;
		const showValues = this.state.showValues !== false;
		const cells = [];
		const links = this.paintFlow.links;
		const litNodes = litNodeIds(links, hoverId);
		const linkCount = links.length;
		for (let index = 0; index < linkCount; index += 1) {
			const link = links[index];
			const gradId = this.markId('flow', link.id);
			const summary = joinTip([
				`${link.sourceLabel} → ${link.targetLabel}`,
				formatTick(link.value),
			]);
			cells.push({
				id: `link:${link.id}`,
				kind: 'link',
				linkId: link.id,
				selected: this.state.selectedId === `link:${link.id}`,
				cursor: this.markCursor(`link:${link.id}`),
				d: ribbonPath(link),
				gradId,
				x0: link.x0,
				x1: link.x1,
				/* The middle of the ribbon, where the keys find the flow between two columns. */
				cx: (link.x0 + link.x1) / 2,
				cy: (link.sy + link.ty) / 2,
				paint: `url(#${gradId})`,
				style: `--flow-fill:${link.color};--flow-target:${link.targetColor}`,
				lit: hoverId !== '' && (link.source === hoverId || link.target === hoverId),
				dim: hoverId !== '' && link.source !== hoverId && link.target !== hoverId,
				summary,
				tip: tipsOn ? summary : '',
			});
		}
		const nodes = this.paintFlow.nodes;
		const nodeCount = nodes.length;
		const labels = [];
		const view = {
			nodes,
			width: this.viewWidth(),
			faces: this.labelFaces(),
			showValues,
		};
		for (let index = 0; index < nodeCount; index += 1) {
			const node = nodes[index];
			const height = Math.max(1, node.y1 - node.y0);
			const lit = litNodes.has(node.id);
			const dim = hoverId !== '' && !lit;
			const summary = joinTip([
				node.label,
				node.inValue > 0 ? `in ${formatTick(node.inValue)}` : '',
				node.outValue > 0 ? `out ${formatTick(node.outValue)}` : '',
			]);
			cells.push({
				id: `node:${node.id}`,
				kind: 'node',
				nodeId: node.id,
				selected: this.state.selectedId === `node:${node.id}`,
				cursor: this.markCursor(`node:${node.id}`),
				lit,
				dim,
				x: node.x0,
				y: node.y0,
				w: Math.max(1, node.x1 - node.x0),
				h: height,
				style: `--flow-fill:${node.color}`,
				summary,
				tip: tipsOn ? summary : '',
			});
			const plate = labelPlate(node, view);
			labels.push({
				id: `label:${node.id}`,
				kind: 'label',
				showLabel: height >= MIN_LABELED_HEIGHT && plate.label !== '',
				dim,
				lit,
				...plate,
			});
		}
		const labelCount = labels.length;
		for (let index = 0; index < labelCount; index += 1) {
			cells.push(labels[index]);
		}
		this.state.cells = cells;
	}
	/* The label row stays a hidden attribute (keep:light, keep:svg): a row function takes no part, and a g rooted in a part would parse outside SVG. */
	cellRow(cell) {
		if (cell.kind === 'link') {
			return this.partial`
				<svg class="sankey-cell" width="100%" height="100%" overflow="visible" style=${cell.style}>
					<defs>
						<linearGradient id=${cell.gradId} gradientUnits="userSpaceOnUse" x1=${cell.x0} y1="0" x2=${cell.x1} y2="0">
							<stop offset="0" style="stop-color:var(--flow-fill)"></stop>
							<stop offset="1" style="stop-color:var(--flow-target)"></stop>
						</linearGradient>
					</defs>
					<path class="sankey-link" data-mark="fill" fill=${cell.paint} ?data-selected=${cell.selected} ?data-cursor=${cell.cursor} ?data-lit=${cell.lit} ?data-dim=${cell.dim} d=${cell.d} tooltip=${cell.tip} @click=${this.handleLinkClick}></path>
				</svg>`;
		}
		if (cell.kind === 'label') {
			return this.partial`
				<svg class="sankey-cell" x=${cell.x} y=${cell.y} width="1" height="1" overflow="visible">
					<g class="sankey-label-row" ?data-dim=${cell.dim} ?data-lit=${cell.lit} ?hidden=${!cell.showLabel}>
						<rect class="sankey-label-plate" x=${cell.plateX} y=${cell.plateY} width=${cell.plateW} height=${cell.plateH}></rect>
						<text class="sankey-label" text-anchor="middle" dominant-baseline="central">${cell.label}<tspan class="sankey-value" dx=${String(VALUE_GAP)}>${cell.value}</tspan></text>
					</g>
				</svg>`;
		}
		return this.partial`
			<svg class="sankey-cell" x=${cell.x} y=${cell.y} width=${cell.w} height=${cell.h} overflow="visible" style=${cell.style}>
				<rect class="sankey-node chart-mark" data-mark="fill" ?data-selected=${cell.selected} ?data-cursor=${cell.cursor} ?data-lit=${cell.lit} ?data-dim=${cell.dim} width="100%" height="100%" tooltip=${cell.tip}
					@click=${this.handleNodeClick} @pointerenter=${this.handleNodeEnter} @pointerleave=${this.handleNodeLeave}></rect>
			</svg>`;
	}
	/*
	 * The nodes, then the flows: a node is its box and a flow the middle of its
	 * ribbon, so the arrows cross from a column to the flows beside it and on.
	 */
	markRows() {
		const cells = this.state.cells;
		const nodes = [];
		const links = [];
		const count = cells.length;
		for (let index = 0; index < count; index += 1) {
			const cell = cells[index];
			if (cell.kind === 'node') {
				nodes.push({
					...cell,
					key: cell.id,
				});
			} else if (cell.kind === 'link') {
				links.push({
					...cell,
					key: cell.id,
				});
			}
		}
		return nodes.concat(links);
	}
	selectMark(domEvent, row) {
		if (row.kind === 'link') {
			this.handleLinkClick(domEvent, row);
			return;
		}
		this.handleNodeClick(domEvent, row);
	}
	handleNodeEnter(domEvent, cell) {
		if (cell?.nodeId && this.state.hoverId !== cell.nodeId) {
			this.state.hoverId = cell.nodeId;
		}
	}
	handleNodeLeave() {
		if (this.state.hoverId) {
			this.state.hoverId = '';
		}
	}
	handleNodeClick(domEvent, cell) {
		const nodes = this.paintFlow.nodes;
		const count = nodes.length;
		for (let index = 0; index < count; index += 1) {
			const node = nodes[index];
			if (node.id === cell?.nodeId) {
				toggleChartSelection(this, cell.id, {
					id: node.id,
					label: node.label,
					value: node.value,
					inValue: node.inValue,
					outValue: node.outValue,
					index,
					mark: 'node',
				});
				return;
			}
		}
	}
	handleLinkClick(domEvent, cell) {
		const links = this.paintFlow.links;
		const count = links.length;
		for (let index = 0; index < count; index += 1) {
			const link = links[index];
			if (link.id === cell?.linkId) {
				toggleChartSelection(this, cell.id, {
					id: link.id,
					label: `${link.sourceLabel} → ${link.targetLabel}`,
					source: link.source,
					target: link.target,
					value: link.value,
					index,
					mark: 'link',
				});
				return;
			}
		}
	}
	/* A fixed band: the width follows the plot, the height stays. */
	viewHeight() {
		return VIEW_HEIGHT;
	}
	hideEmpty() {
		return this.state.cells.length > 0;
	}
	hideBody() {
		return this.state.cells.length === 0;
	}
	chartAriaLabel() {
		return this.state.label || 'Sankey diagram';
	}
	// The plot area leaves with the last cell; chartBase.plotBox answers null then.
	plotAreaPart() {
		if (this.hideBody()) {
			return '';
		}
		return this.htmlElement`
			<div class="chart-plot-area" data-grid data-gap="sm" role=${this.plotRole} tabindex=${this.plotTabIndex}
				aria-roledescription=${this.plotRoleDescription} aria-describedby=${this.plotKeyHint} aria-label=${this.chartAriaLabel}
				@keydown=${this.handlePlotKeydown} @focusout=${this.handlePlotFocusOut}>
				${this.headingPart}
				<div #plot class="chart-plot" ?data-motion=${this.state.motion}>
					<svg class="chart-svg" viewBox=${this.viewBox} aria-hidden="true">${this.list('cells', this.cellRow)}</svg>
				</div>
			</div>`;
	}
	render() {
		this.html`
			<div class="sankey-chart chart-shell">
				${this.emptyPart}
				${this.plotAreaPart}
				${this.renderKeyStatus()}
			</div>
		`;
	}
}
customElements.define('ui-sankey-chart', UISankeyChart);
