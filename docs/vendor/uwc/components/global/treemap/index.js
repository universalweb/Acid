/**
 * <i0-component name="treemap" tag="ui-treemap" version="1.4.2">
 *
 * NAME: treemap
 * TAG: ui-treemap
 * VERSION: 1.4.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A treemap: nested items sized by value, grouped under headers and
 * coloured by category or by change. It is squarified, the headers are
 * strips, and a signed change colours on a diverging scale, as in a
 * market-overview map. A tile's name and its second line show only at
 * 11px or more. Live updates tween every tile to its new place. A
 * header selects its whole group. With detailOnSelect, that group docks
 * at the top left and the rest of the map is its summary. showExpand
 * adds an expand button that fills the map with that group.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-treemap .state.items=${[
 *     { label: 'Technology', children: [
 *       { id: 'MSFT', label: 'MSFT', value: 3930, delta: 1.9 },
 *       { id: 'AAPL', label: 'AAPL', value: 3420, delta: -0.4 },
 *     ] },
 *     { id: 'XOM', label: 'XOM', value: 480, delta: 2.1 },
 *   ]} .state.colorMode=${'diverging'} .state.deltaRange=${3}></ui-treemap>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UITreemap } from './index.js';
 *   const host = new UITreemap({ items, colorMode: 'diverging', deltaRange: 3 });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * treemap:select { id:string, item:object, label:string, value:number, delta:number|null, mark:'tile'|'section', selected }
 * treemap:hover { id:string, item:object, label:string, value:number, delta:number|null }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-metric
 * ui-pie-chart
 * ui-sankey-chart
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { clamp, componentHTML } from 'uwc';
import { UIChart } from 'uwc/charts/chartBase.js';
import { MIN_LABEL_SIZE } from 'uwc/charts/chartLayout.js';
import {
	divergingFill,
	divergingStrength,
	fitText,
	formatSigned,
	formatTick,
	sequentialFill,
	SERIES_INK,
} from 'uwc/charts/chartMath.js';
import { lerpRowsById } from 'uwc/charts/chartMotion.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
import {
	hierarchyLeaves,
	normalizeHierarchy,
} from 'uwc/charts/hierarchy.js';
import { treemapLayout } from 'uwc/charts/treemapLayout.js';
const TILE_KEYS = [
	'x',
	'y',
	'w',
	'h',
	'strength',
];
const SCALE_STEPS = [
	-1,
	-0.75,
	-0.5,
	-0.25,
	0,
	0.25,
	0.5,
	0.75,
	1,
];
const STRONG_FILL = 55;
/* Share of the map the focused group keeps. Matches --treemap-dock on .treemap-plot. */
const DOCK_SHARE = 0.36;
const EXPAND_ICON = 'M3 6V3h3M8 3h3v3M11 8v3H8M6 11H3V8';
const COLLAPSE_ICON = 'M6 3v3H3M8 6h3V3M8 11V8h3M6 8H3v3';
function findNode(node, id) {
	if (!node || id === '') {
		return null;
	}
	if (node.id === id) {
		return node;
	}
	const children = node.children;
	const count = children ? children.length : 0;
	for (let index = 0; index < count; index += 1) {
		const found = findNode(children[index], id);
		if (found) {
			return found;
		}
	}
	return null;
}
function memberIds(node, into) {
	into.add(node.id);
	const children = node.children;
	const count = children.length;
	for (let index = 0; index < count; index += 1) {
		memberIds(children[index], into);
	}
}
/*
 * The focused group is laid out again, in the top-left dock or across the
 * whole map. Every other cell stays in the tween target at zero size, so it
 * shrinks away instead of popping.
 */
function focusLayout(full, sectionNode, width, height, share) {
	const dockWidth = share >= 1 ? width : Math.max(148, Math.round(width * share));
	const docked = treemapLayout({
		children: [sectionNode],
	}, {
		width: dockWidth,
		height,
		gap: 2,
		padding: 1,
		headerSize: 18,
	});
	const kept = new Set();
	const dockCount = docked.length;
	for (let index = 0; index < dockCount; index += 1) {
		kept.add(docked[index].id);
	}
	const merged = [];
	const fullCount = full.length;
	for (let index = 0; index < fullCount; index += 1) {
		const cell = full[index];
		if (kept.has(cell.id)) {
			continue;
		}
		merged.push({
			...cell,
			x: 0,
			y: 0,
			w: 0,
			h: 0,
		});
	}
	for (let index = 0; index < dockCount; index += 1) {
		merged.push(docked[index]);
	}
	return merged;
}
/* A corner control on a group. Null when the group cannot hold one. */
function expandButton(tile, width, height, headerSize, expandedId) {
	if (width < 24 || height < 16) {
		return null;
	}
	const band = headerSize > 0 ? headerSize : Math.min(16, height);
	const size = Math.min(14, band - 2);
	if (size < 10) {
		return null;
	}
	const expanded = tile.id === expandedId;
	return {
		id: `expand:${tile.id}`,
		kind: 'expand',
		sectionId: tile.id,
		x: round2((tile.x + width) - size - 3),
		y: round2(tile.y + Math.max(1, (band - size) / 2)),
		w: round2(size),
		h: round2(size),
		expanded,
		icon: expanded ? COLLAPSE_ICON : EXPAND_ICON,
		tip: expanded ? 'Back to the full map' : `Expand ${tile.label}`,
	};
}
function round2(value) {
	return Math.round(value * 100) / 100;
}
/* A new tile grows out of its own centre; its colour starts neutral. */
function enterFromCentre(target) {
	return {
		id: target.id,
		x: target.x + (target.w / 2),
		y: target.y + (target.h / 2),
		w: 0,
		h: 0,
		strength: 0,
	};
}
function lerpTiles(from, to, progress) {
	return lerpRowsById(from, to, progress, TILE_KEYS, enterFromCentre);
}
function deltaExtent(leaves) {
	let min = Infinity;
	let max = -Infinity;
	const count = leaves.length;
	for (let index = 0; index < count; index += 1) {
		const delta = leaves[index].delta;
		if (delta === null) {
			continue;
		}
		min = Math.min(min, delta);
		max = Math.max(max, delta);
	}
	if (!Number.isFinite(min)) {
		return {
			min: 0,
			max: 0,
		};
	}
	return {
		min,
		max,
	};
}
/**
 * Label geometry for a tile: the name scales with the tile, the second line
 * rides under it only when both fit. Sizes are viewBox units, and neither line
 * shows under MIN_LABEL_SIZE.
 * @param {number} width - Tile width.
 * @param {number} height - Tile height.
 * @param {string} label - First line.
 * @param {string} sub - Second line ('' for none).
 * @returns {object} { labelSize, subSize, labelY, subY, showLabel, showSub }.
 */
function tileText(width, height, label, sub) {
	const labelSize = clamp(Math.min(width / ((label.length * 0.62) + 1), height * 0.42), 0, 46);
	/* Sized from its own text, so a one-letter name cannot push the change line off a narrow tile. */
	const subSize = Math.max(MIN_LABEL_SIZE, Math.min(labelSize * 0.6, width / ((sub.length * 0.62) + 1)));
	const showLabel = labelSize >= MIN_LABEL_SIZE && width >= 22 && height >= 13;
	const showSub = showLabel && sub !== '' && height >= labelSize + (subSize * 1.5) + 6 && width >= (sub.length * subSize * 0.62) + 4;
	if (showSub) {
		const block = labelSize + (subSize * 1.2);
		const blockTop = (height - block) / 2;
		return {
			labelSize: round2(labelSize),
			subSize: round2(subSize),
			labelY: round2(blockTop + (labelSize * 0.82)),
			subY: round2(blockTop + labelSize + (subSize * 1.02)),
			showLabel,
			showSub,
		};
	}
	return {
		labelSize: round2(labelSize),
		subSize: round2(subSize),
		labelY: round2((height / 2) + (labelSize * 0.34)),
		subY: 0,
		showLabel,
		showSub,
	};
}
export class UITreemap extends UIChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartSelect: '../charts/chart-select.css',
		treemap: './index.css',
	};
	static selectEvent = 'treemap:select';
	/*
	 * Sections hold their tiles, so the nearest box on a side is always the section
	 * around them: the keys walk in outline order instead, each section and then its tiles.
	 */
	static keyWalk = 'order';
	static state = {
		items: [],
		/* category (palette by top-level group) | diverging (signed delta) | sequential (delta low→high) */
		colorMode: 'category',
		/* |delta| that saturates a diverging fill. */
		deltaRange: 3,
		deltaSuffix: '%',
		showValues: true,
		showTip: true,
		showScale: true,
		aspectRatio: 16 / 9,
		/* A selected group docks at the top left and the rest of the map opens its summary. */
		detailOnSelect: false,
		/* An expand button on each group. The button fills the map with that group. */
		showExpand: false,
		expandedId: '',
		detailOpen: false,
		detailLabel: '',
		detailValue: '',
		detailRows: [],
		cells: [],
		scaleSteps: [],
	};
	/* Unmeasured, a map lays out on a wider box than the axis charts. */
	static viewWidths = {
		...UIChart.viewWidths,
		wide: 960,
	};
	/* Painted geometry (tween snapshot) and the id → node index for events. */
	paintTiles = [];
	nodes = new Map();
	hoverId = '';
	paintedDetail = '';
	detailShown = '';
	onConnect() {
		super.onConnect();
		this.paintTiles = this.targetTiles();
		this.paintedDetail = this.layoutKey();
		this.observe([
			'items',
			'colorMode',
			'deltaRange',
			'aspectRatio',
		], this.onItemsTarget);
		this.observe(this.constructor.viewKeys, this.onViewResize);
		this.observe([
			'selectedId',
			'detailOnSelect',
			'showExpand',
			'expandedId',
		], this.onDetailTarget);
		this.observe([
			'showValues',
			'showTip',
			'deltaSuffix',
			'selectedId',
			'cursorKey',
			'legendSelection',
			'showLegend',
			'showScale',
		], this.syncCells);
		this.syncCells();
	}
	detailKey() {
		if (this.state.detailOnSelect !== true) {
			return '';
		}
		const node = this.nodes.get(this.state.selectedId);
		if (!node || node.children.length === 0) {
			return '';
		}
		return node.id;
	}
	/* Full-map expand wins over the dock, so one tween covers both options. */
	layoutKey() {
		if (this.state.showExpand === true) {
			const node = this.nodes.get(this.state.expandedId);
			if (node && node.children.length > 0) {
				return `full:${node.id}`;
			}
		}
		const docked = this.detailKey();
		return docked ? `dock:${docked}` : '';
	}
	onDetailTarget() {
		const key = this.layoutKey();
		if (key === this.paintedDetail) {
			return;
		}
		this.paintedDetail = key;
		this.tweenPaint(this.paintTiles, this.targetTiles(), lerpTiles, this.applyTiles);
	}
	onItemsTarget() {
		this.tweenPaint(this.paintTiles, this.targetTiles(), lerpTiles, this.applyTiles);
	}
	onViewResize() {
		this.snapPaint(this.targetTiles(), this.applyTiles);
	}
	applyTiles(mid) {
		this.paintTiles = mid;
		this.syncCells();
	}
	viewHeight() {
		const ratio = Number(this.state.aspectRatio);
		return Math.round(this.viewWidth() / (ratio > 0 ? ratio : 16 / 9));
	}
	colorStrength(node, extent) {
		if (node.delta === null) {
			return 0;
		}
		if (this.state.colorMode === 'diverging') {
			return divergingStrength(node.delta, this.state.deltaRange);
		}
		if (this.state.colorMode === 'sequential') {
			const span = extent.max - extent.min;
			return span > 0 ? ((node.delta - extent.min) / span) * 100 : 100;
		}
		return 0;
	}
	/* Target layout in viewBox units — the tween end state. */
	targetTiles() {
		const root = normalizeHierarchy(this.state.items);
		const extent = deltaExtent(hierarchyLeaves(root));
		const width = this.viewWidth();
		const height = this.viewHeight();
		let layout = treemapLayout(root, {
			width,
			height,
			gap: 2,
			padding: 1,
			headerSize: 18,
		});
		let sectionNode = null;
		let share = 0;
		if (this.state.showExpand === true) {
			sectionNode = findNode(root, this.state.expandedId);
			share = 1;
		}
		if ((!sectionNode || sectionNode.children.length === 0) && this.state.detailOnSelect === true) {
			sectionNode = findNode(root, this.state.selectedId);
			share = DOCK_SHARE;
		}
		if (sectionNode && sectionNode.children.length > 0) {
			layout = focusLayout(layout, sectionNode, width, height, share);
		}
		const nodes = new Map();
		/* id → the top-level category it sits in, which is its legend row. Parents come before their children. */
		const legendKeys = new Map();
		const tiles = [];
		const cellCount = layout.length;
		for (let index = 0; index < cellCount; index += 1) {
			const cell = layout[index];
			const node = cell.node;
			nodes.set(cell.id, node);
			const owner = nodes.get(node.parentId);
			const legendKey = node.depth === 1 ? cell.id : (legendKeys.get(node.parentId) ?? cell.id);
			legendKeys.set(cell.id, legendKey);
			tiles.push({
				id: cell.id,
				legendKey,
				isGroup: cell.isGroup,
				header: cell.header,
				depth: cell.depth,
				label: node.label,
				groupLabel: owner ? owner.label : '',
				value: node.value,
				delta: node.delta,
				color: node.color,
				x: cell.x,
				y: cell.y,
				w: cell.w,
				h: cell.h,
				strength: this.colorStrength(node, extent),
			});
		}
		this.nodes = nodes;
		this.syncLegend(root, extent);
		return tiles;
	}
	syncLegend(root, extent) {
		const legendItems = [];
		const topCount = root.children.length;
		for (let index = 0; index < topCount; index += 1) {
			const node = root.children[index];
			legendItems.push({
				id: node.id,
				label: node.label,
				color: node.color,
				tip: joinTip([
					node.label,
					formatTick(node.value),
				]),
			});
		}
		const scaleSteps = [];
		const stepCount = SCALE_STEPS.length;
		const diverging = this.state.colorMode === 'diverging';
		for (let index = 0; index < stepCount; index += 1) {
			const step = SCALE_STEPS[index];
			const value = diverging ? step * this.state.deltaRange : extent.min + (((step + 1) / 2) * (extent.max - extent.min));
			const strength = diverging ? step * 100 : ((step + 1) / 2) * 100;
			const fill = diverging ? divergingFill(strength) : sequentialFill(strength);
			scaleSteps.push({
				id: `s${index}`,
				label: diverging ? formatSigned(value, this.state.deltaSuffix) : formatTick(value),
				strong: Math.abs(strength) >= STRONG_FILL,
				style: `--step-fill:${fill}`,
			});
		}
		this.assignState({
			legendItems: this.state.colorMode === 'category' ? legendItems : [],
			scaleSteps: this.state.colorMode === 'category' ? [] : scaleSteps,
		});
	}
	fillFor(tile) {
		if (this.state.colorMode === 'diverging') {
			return divergingFill(tile.strength);
		}
		if (this.state.colorMode === 'sequential') {
			return sequentialFill(tile.strength);
		}
		if (tile.isGroup) {
			return `color-mix(in oklab, ${tile.color} 38%, var(--background-panel))`;
		}
		return tile.color;
	}
	inkFor(tile) {
		if (this.state.colorMode === 'category') {
			return tile.isGroup ? 'var(--text-main)' : SERIES_INK;
		}
		if (!tile.isGroup && Math.abs(tile.strength) >= STRONG_FILL) {
			return 'var(--background-body)';
		}
		return 'var(--text-main)';
	}
	subText(tile) {
		if (this.state.showValues === false) {
			return '';
		}
		if (this.state.colorMode !== 'category' && tile.delta !== null) {
			return formatSigned(tile.delta, this.state.deltaSuffix);
		}
		return formatTick(tile.value);
	}
	/* What a block says: its name, its section, its value and its change. The tooltip and the live region read it. */
	summaryFor(tile) {
		const deltaText = tile.delta === null ? '' : formatSigned(tile.delta, this.state.deltaSuffix);
		return joinTip([
			tile.label,
			tile.groupLabel,
			formatTick(tile.value),
			deltaText,
		]);
	}
	/* Paint rows from the current (possibly mid-tween) geometry. */
	syncCells() {
		const cells = [];
		const tiles = this.paintTiles;
		const tileCount = tiles.length;
		const selectedId = this.state.selectedId;
		const tipsOn = this.state.showTip !== false;
		const selectedNode = this.nodes.get(selectedId);
		const keep = new Set();
		if (selectedNode && selectedNode.children.length > 0) {
			memberIds(selectedNode, keep);
		}
		let raisedIndex = -1;
		const expands = [];
		const expandOn = this.state.showExpand === true;
		const expandedId = this.state.expandedId;
		for (let index = 0; index < tileCount; index += 1) {
			const tile = tiles[index];
			const width = Math.max(0, tile.w);
			const height = Math.max(0, tile.h);
			if (width === 0 && height === 0) {
				continue;
			}
			const style = `--tile-fill:${this.fillFor(tile)};--tile-ink:${this.inkFor(tile)}`;
			const summary = this.summaryFor(tile);
			const tip = tipsOn ? summary : '';
			const cursor = this.markCursor(tile.id);
			if (tile.isGroup) {
				const headerSize = Math.min(tile.header, height);
				const button = expandOn ? expandButton(tile, width, height, headerSize, expandedId) : null;
				const labelRoom = button ? width - button.w - 12 : width;
				if (button) {
					expands.push(button);
				}
				cells.push({
					id: tile.id,
					kind: 'group',
					order: index,
					selected: tile.id === selectedId,
					cursor,
					keep: keep.has(tile.id),
					legendMuted: this.legendMuted(tile.legendKey),
					x: round2(tile.x),
					y: round2(tile.y),
					w: round2(width),
					h: round2(height),
					headerH: round2(headerSize),
					style,
					summary,
					tip,
					label: button ? fitText(tile.label, labelRoom, 11) : tile.label,
					labelSize: 11,
					labelY: round2(headerSize * 0.7),
					showLabel: headerSize >= 12 && labelRoom >= 28,
				});
				continue;
			}
			const sub = this.subText(tile);
			const text = tileText(width, height, tile.label, sub);
			const selected = tile.id === selectedId;
			cells.push({
				id: tile.id,
				kind: 'tile',
				order: index,
				x: round2(tile.x),
				y: round2(tile.y),
				w: round2(width),
				h: round2(height),
				style,
				summary,
				tip,
				label: tile.label,
				sub,
				selected,
				cursor,
				keep: keep.has(tile.id),
				legendMuted: this.legendMuted(tile.legendKey),
				...text,
			});
			if (selected) {
				raisedIndex = cells.length - 1;
			}
		}
		if (raisedIndex > -1 && raisedIndex < cells.length - 1) {
			const raised = cells.splice(raisedIndex, 1)[0];
			cells.push(raised);
		}
		const expandCount = expands.length;
		for (let index = 0; index < expandCount; index += 1) {
			cells.push(expands[index]);
		}
		this.state.cells = cells;
		this.syncDetail();
	}
	syncDetail() {
		const node = this.state.detailOnSelect === true ? this.nodes.get(this.state.selectedId) : null;
		const section = node && node.children.length > 0 ? node : null;
		const openId = section ? section.id : '';
		if (openId === this.detailShown) {
			return;
		}
		this.detailShown = openId;
		if (!section) {
			this.assignState({
				detailOpen: false,
				detailLabel: '',
				detailValue: '',
				detailRows: [],
			});
			return;
		}
		const rows = [];
		const children = section.children;
		const count = children.length;
		for (let index = 0; index < count; index += 1) {
			const child = children[index];
			rows.push({
				id: child.id,
				label: child.label,
				value: formatTick(child.value),
			});
		}
		this.assignState({
			detailOpen: true,
			detailLabel: section.label,
			detailValue: formatTick(section.value),
			detailRows: rows,
		});
	}
	/* The header and the labels stay hidden attributes (keep:light, keep:svg): a row function takes no part, and an svg element rooted in a part would parse outside SVG. */
	cellRow(cell) {
		if (cell.kind === 'expand') {
			return this.partial`
				<svg class="treemap-expand" viewBox="0 0 14 14" x=${cell.x} y=${cell.y} width=${cell.w} height=${cell.h} aria-hidden="true">
					<rect class="treemap-expand-face" width="14" height="14" rx="3" tooltip=${cell.tip} @click=${this.handleExpandClick}></rect>
					<path class="treemap-expand-icon" d=${cell.icon}></path>
				</svg>`;
		}
		if (cell.kind === 'group') {
			return this.partial`
				<svg class="treemap-cell" data-kind="group" data-mark="group" ?data-selected=${cell.selected} ?data-cursor=${cell.cursor} ?data-keep=${cell.keep} ?data-legend-muted=${cell.legendMuted} x=${cell.x} y=${cell.y} width=${cell.w} height=${cell.h} style=${cell.style} aria-hidden="true">
					<rect class="treemap-group" width="100%" height="100%" tooltip=${cell.tip}></rect>
					<rect class="treemap-header" width="100%" height=${cell.headerH} ?hidden=${cell.headerH <= 0} @click=${this.handleSectionClick}></rect>
					<text class="treemap-group-label" x="6" y=${cell.labelY} font-size=${cell.labelSize} ?hidden=${!cell.showLabel}>${cell.label}</text>
				</svg>`;
		}
		return this.partial`
			<svg class="treemap-cell" data-kind="tile" data-mark="group" ?data-selected=${cell.selected} ?data-cursor=${cell.cursor} ?data-keep=${cell.keep} ?data-legend-muted=${cell.legendMuted} x=${cell.x} y=${cell.y} width=${cell.w} height=${cell.h} overflow=${cell.selected ? 'visible' : 'hidden'} style=${cell.style} aria-hidden="true">
				<rect class="treemap-tile" width="100%" height="100%" tooltip=${cell.tip}
					@click=${this.handleTileClick} @pointerenter=${this.handleTileEnter}></rect>
				<text class="treemap-label" x="50%" y=${cell.labelY} font-size=${cell.labelSize} text-anchor="middle" ?hidden=${!cell.showLabel}>${cell.label}</text>
				<text class="treemap-sub" x="50%" y=${cell.subY} font-size=${cell.subSize} text-anchor="middle" ?hidden=${!cell.showSub}>${cell.sub}</text>
			</svg>`;
	}
	scaleStepRow(step) {
		return componentHTML`<span class="treemap-scale-step" ?data-strong=${step.strong} style=${step.style}>${step.label}</span>`;
	}
	payloadFor(id) {
		const node = this.nodes.get(id);
		return {
			id,
			item: node?.source ?? null,
			label: node?.label ?? '',
			value: node?.value ?? 0,
			delta: node?.delta ?? null,
		};
	}
	/*
	 * The sections and tiles in layout order, parents before children. The
	 * selected tile paints last, so each row goes back to its own place.
	 */
	markRows() {
		const cells = this.state.cells;
		const slots = [];
		const count = cells.length;
		for (let index = 0; index < count; index += 1) {
			const cell = cells[index];
			if (cell.kind === 'group' || cell.kind === 'tile') {
				slots[cell.order] = {
					...cell,
					key: cell.id,
				};
			}
		}
		return slots.filter(Boolean);
	}
	/* A section takes its header's press and a tile its own, so a key reports what the pointer does. */
	selectMark(domEvent, row) {
		if (row.kind === 'group') {
			this.handleSectionClick(domEvent, row);
			return;
		}
		this.handleTileClick(domEvent, row);
	}
	handleTileClick(domEvent, cell) {
		if (!cell) {
			return;
		}
		toggleChartSelection(this, cell.id, {
			...this.payloadFor(cell.id),
			mark: 'tile',
		});
	}
	handleSectionClick(domEvent, cell) {
		if (!cell) {
			return;
		}
		toggleChartSelection(this, cell.id, {
			...this.payloadFor(cell.id),
			mark: 'section',
		});
	}
	handleExpandClick(domEvent, cell) {
		if (!cell) {
			return;
		}
		const next = this.state.expandedId === cell.sectionId ? '' : cell.sectionId;
		if (this.state.expandedId !== next) {
			this.state.expandedId = next;
		}
	}
	detailRow(row) {
		return componentHTML`<div data-direction="row" data-align="baseline" data-justify="between" data-gap="sm"><span>${row.label}</span><span class="treemap-detail-figure">${row.value}</span></div>`;
	}
	handleTileEnter(domEvent, cell) {
		if (!cell || this.hoverId === cell.id) {
			return;
		}
		this.hoverId = cell.id;
		this.emit('treemap:hover', this.payloadFor(cell.id));
	}
	hideEmpty() {
		return this.state.cells.length > 0;
	}
	emptyClass() {
		return 'treemap-empty';
	}
	hideScale() {
		return this.state.showScale !== true || this.state.scaleSteps.length === 0;
	}
	chartAriaLabel() {
		return this.state.label || 'Treemap';
	}
	hideDetail() {
		return this.state.detailOnSelect !== true;
	}
	// The open fade runs on data-open while the panel stays in the DOM, so only the detailOnSelect switch leaves it out.
	detailPart() {
		if (this.hideDetail()) {
			return '';
		}
		return this.htmlElement`<div class="treemap-detail" data-direction="column" data-gap="sm" ?data-open=${this.state.detailOpen}>
			<div data-direction="row" data-align="baseline" data-justify="between" data-gap="sm">
				<span class="treemap-detail-label">${this.state.detailLabel}</span>
				<span class="treemap-detail-figure">${this.state.detailValue}</span>
			</div>
			<div data-direction="column" data-gap="2xs">${this.list('detailRows', this.detailRow)}</div>
			<slot name="detail"></slot>
		</div>`;
	}
	scalePart() {
		if (this.hideScale()) {
			return '';
		}
		return this.htmlElement`<div class="chart-legend-slot treemap-scale" data-direction="row" data-wrap data-justify="end" data-gap="2xs">${this.list('scaleSteps', this.scaleStepRow)}</div>`;
	}
	render() {
		this.html`
			<div class="treemap chart-shell" data-color-mode=${this.state.colorMode}
				data-legend-position=${this.legendPosition}
				data-legend-orient=${this.legendOrientation}
				data-layout=${this.shellLayout}
				?data-compact=${this.shellCompact}>
				${this.emptyPart}
				<div class="chart-plot-area" data-grid data-gap="sm" role=${this.plotRole} tabindex=${this.plotTabIndex}
					aria-roledescription=${this.plotRoleDescription} aria-describedby=${this.plotKeyHint} aria-label=${this.chartAriaLabel}
					@keydown=${this.handlePlotKeydown} @focusout=${this.handlePlotFocusOut}>
					${this.headingPart}
					<div #plot class="chart-plot treemap-plot" ?data-motion=${this.state.motion}>
						<svg class="treemap-svg" viewBox=${this.viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true">${this.list('cells', this.cellRow)}</svg>
						${this.detailPart}
					</div>
				</div>
				${this.renderLegend()}
				${this.scalePart}
				${this.renderKeyStatus()}
			</div>
		`;
	}
}
customElements.define('ui-treemap', UITreemap);
