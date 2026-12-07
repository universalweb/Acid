/**
 * <i0-component name="metro" tag="ui-metro" version="3.7.1">
 *
 * NAME: metro
 * TAG: ui-metro
 * CATEGORY: base>shell>navigation
 * TAGS: metro, dashboard, hub, tiles, pivot, live-tiles, customize, drag
 * VERSION: 3.7.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A dashboard hub in the Metro look. A row of pivots runs across the
 * top and one pivot of tiles shows under it, packed by column into rows
 * of square cells that scroll sideways. Fill is on, so a tile grows
 * over the empty cells beside it and the grid closes its holes. One
 * ring glides to the tile under the pointer or the keys, and the arrows
 * walk by where the tiles sit. Live tiles turn their faces one a beat,
 * and a customize mode pins, removes, resizes and moves tiles, writing
 * each change into tiles and reporting it. A drag on a tile's edge
 * sizes it like a window and snaps to cells on release, and the box a
 * page gave a tile stays one of its steps. A pinned tile holds its
 * place while the others move around it. A tile can take any box of
 * cells, open on its press into a panel that pushes the others aside,
 * hold a component that takes its own presses at the size that
 * component declares, draw a live trend behind its face, and carry
 * small actions in its corner. The hub can fill a screen as a dashboard
 * or a game. Its options set the tiles' corners, a large gap or none,
 * the cell size, a press that tilts, pivots that mark the one on show
 * by its word, a mosaic of square tiles, rounded outer corners, the
 * scrim under the words on a picture, the turn live tiles play, a
 * wallpaper that drifts behind them, and a flowing border on the ring
 * or on a tile that is featured or busy.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-metro
 *   .state.heading=${'Installation0'}
 *   .state.subheading=${'Your projects, agents and services'}
 *   .state.pivots=${this.state.pivots}
 *   .state.tiles=${this.state.tiles}
 *   .state.current=${this.state.pivot}
 *   @metro:pivot=${this.handlePivot}
 *   @metro:select=${this.handleSelect}></ui-metro>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // metro:pivot detail.data is id and index. metro:select detail.data is id, pivot, action, href and item.
 * static state = {
 *   pivot: 'projects',
 *   pivots: [
 *     { id: 'projects', label: 'Projects' },
 *     { id: 'agents', label: 'Agents' },
 *   ],
 *   tiles: [
 *     { id: 'installation0', pivot: 'projects', label: 'installation0', size: 'large', variant: 'art', image: '/images/mino-wizard-uwc.png', href: '/projects/installation0' },
 *     { id: 'uwc', pivot: 'projects', label: 'uwc', icon: 'component', figure: '12', caption: 'open tasks', href: '/projects/uwc' },
 *     { id: 'new-project', pivot: 'projects', label: 'New project', icon: 'plus', variant: 'solid', hue: 'emerald', action: 'spawn' },
 *     { id: 'grok-coder', pivot: 'agents', label: 'Grok coder', size: 'wide', icon: 'bot', status: { tone: 'success', label: 'Working' } },
 *   ],
 * };
 * handlePivot(domEvent) {
 *   this.state.pivot = domEvent.detail.data.id;
 * }
 * handleSelect(domEvent) {
 *   const data = domEvent.detail.data;
 *   if (data.action === 'spawn') {
 *     this.openNewProject(data.id);
 *   }
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * metro:select { id:string, pivot:string, action:string, href:string, item:object }
 * metro:pivot { id:string, index:number }
 * metro:edit { editing }
 * metro:move { id:string, pivot:string, index:number, fromPivot:string, fromIndex:number, item:object }
 * metro:resize { id:string, size:string, span:object, prior:string, item:object }
 * metro:pin { id:string, pinned, item:object }
 * metro:remove { id:string, pivot:string, index:number, item:object }
 * metro:layout { tiles:array }
 * metro:action { id:string, pivot:string, item:object, action:string }
 * metro:enter { id:string, pivot:string, item:object }
 * metro:leave { id:string, pivot:string, item:object }
 * metro:expand { id:string, pivot:string, item:object, expanded }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-metro-tile
 * ui-control-center
 * ui-launcher
 * ui-tabs
 * ui-scroll-area
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/maximize-button/index.js';
import 'uwc/scroll-area/index.js';
import 'uwc/tabs/index.js';
import {
	ARROW_STEPS,
	captureRects,
	DragReorder,
	flipMorph,
	GlidePill,
	inlineIsRtl,
	isSlotFilled,
	nearestOnSide,
	playFlip,
	pointInBox,
	WebComponent,
	wheelTrackOn,
} from 'uwc';
import { clamp } from 'uwc/charts/chartMath.js';
import { freeSlotToward, nextFreeIndex, orderAroundHeld } from 'uwc/core/board/heldOrder.js';
import {
	copyRawItems,
	findItem,
	replaceItems,
	unwrapBoardItem,
} from 'uwc/core/board/items.js';
import { KeyboardGrab } from 'uwc/core/board/keyboardGrab.js';
import { MOVE_WORDS } from 'uwc/core/board/moves.js';
import { containsDeep } from 'uwc/core/dom/flatTree.js';
import { deepestActiveElement, FOCUS_IN_PLACE, hasFocusWithin } from 'uwc/core/dom/focus.js';
import {
	isFullscreen,
	listenFullscreen,
	releaseFullscreen,
	toggleFullscreen,
} from 'uwc/core/dom/fullscreen.js';
import { isPanelTransition } from 'uwc/core/dom/panelSwitch.js';
import { rafCoalesce, rafCoalesceCancel } from 'uwc/core/dom/rafCoalesce.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import { fillText, mergeWords } from 'uwc/core/format/text.js';
import { GlideFollow } from 'uwc/core/indicator/glideFollow.js';
import { layersWithin } from 'uwc/core/layers/layerStack.js';
import { growIntoHoles, outerCorners, placeByColumn } from 'uwc/core/layout/gridPack.js';
import { emptyPicture, PictureSwap } from 'uwc/core/media/pictureSwap.js';
import {
	playTileIntro,
	playTileOutro,
	stopTileMotion,
} from 'uwc/core/metro/tileMotion.js';
import { isArray, isPlainObject, isString } from 'uwc/core/utilities.js';
import {
	declaredTile,
	METRO_TILE_CELLS,
	METRO_TILE_SIZES,
	panelContent,
	sizeForCells,
	tileSizeName,
	UIMetroTile,
} from 'uwc/metro-tile/index.js';
// The rows of cells a pivot's grid stacks, and the most and fewest it takes.
const METRO_ROWS = 4;
const METRO_ROWS_MIN = 2;
const METRO_ROWS_MAX = 6;
// A large tile is four cells tall, so a shorter grid draws it wide.
const LARGE_ROWS = 4;
// The most columns a tile spans at its own size: a narrow hub's cell gives way so at least this many fit the view.
const WIDE_COLUMNS = 4;
// The most columns a span takes. A wider tile would shrink a narrow hub's cells past use, since its view fits the widest tile whole.
const SPAN_COLUMNS_MAX = 8;
// What a drag sizes a tile by: the inline edge across, the block edge down, and Resize, at the corner, both.
const RESIZE_EDGES = new Set([
	'inline',
	'block',
	'corner',
]);
// How far past its range a dragged edge still travels, in pixels at the most, and how hard it pulls back.
const RESIST_REACH = 32;
const RESIST_PULL = 0.55;
/*
 * The key walk reads where a tile sits in grid units: ten to a cell, with a
 * one-unit gap between neighbours as the page draws one, so a tile that only
 * borders a row or a column never shares it, and a walk measures nothing.
 */
const CELL_UNITS = 10;
// hub sits in a page; dashboard and game fill the box they are placed in, a screen or a frame.
const METRO_MODES = new Set([
	'hub',
	'dashboard',
	'game',
]);
// The steps cellSize takes. md is the default and writes nothing.
const METRO_STEPS = new Set([
	'sm',
	'md',
	'lg',
]);
// The steps gap takes: the three, and masonry, no gap at all. lg is the default and writes nothing.
const GAP_STEPS = new Set([
	'sm',
	'md',
	'lg',
	'masonry',
]);
const GAP_DEFAULT = 'lg';
// cellSize's one step past the scale: a dashboard or game grows its cells until the rows fill its height. A hub takes md.
const CELL_STRETCH = 'stretch';
// The strip's keys the hub sets itself: its pivots, the one on show, and the look tabsState can ask for through pivotVariant, pivotFrame and pivotMotion.
const HUB_TAB_KEYS = new Set([
	'items',
	'activeIndex',
	'contentMode',
	'wheel',
	'variant',
	'frame',
	'indicatorMotion',
]);
// How the pivots mark the one on show: its ink alone, a bar under it, or a pill or a tinted tile behind it. text is the default and writes nothing.
const PIVOT_STYLES = new Set([
	'line',
	'pill',
	'tile',
	'text',
]);
const PIVOT_STYLE_DEFAULT = 'text';
// The hub's looks past its own: mosaic is square tiles with no gap. Empty is the hub's own and writes nothing.
const METRO_VARIANTS = new Set(['mosaic']);
// What the ring's rim can take over the theme's weight. Empty follows the theme and writes nothing.
const RING_RIMS = new Set(['hue', 'accent']);
// A tile with none of the set's outer corners.
const NO_CORNERS = Object.freeze([]);
// The case the pivot words take. upper is the default and writes nothing.
const PIVOT_CASES = new Set([
	'upper',
	'first',
	'lower',
	'none',
]);
// The most a tilted press leans, in degrees, at the tile's edge.
const TILT_MAX = 6;
// How long the ring rests on a tile before the game backdrop takes its picture, so a sweep across the tiles does not flicker it.
const BACKDROP_REST_MS = 260;
// The game backdrop's change: the old picture dissolves into the new one.
const BACKDROP_SWAP = Object.freeze({
	mode: 'dissolve',
	direction: 1,
	axis: 'x',
});
// Milliseconds between two live turns, and the fewest, so a short interval never sets the tiles flickering.
const LIVE_INTERVAL = 3200;
const LIVE_INTERVAL_MIN = 1200;
// The words the hub writes when the page gives none. {0}, {1} and on are filled in order.
const METRO_WORDS = Object.freeze({
	customize: 'Customize',
	done: 'Done',
	grabbed: '{0} grabbed. The arrow keys move it, Space drops it and Escape cancels.',
	aimed: 'Position {0} of {1} in {2}.',
	dropped: '{0} dropped at position {1} of {2} in {3}.',
	cancelled: MOVE_WORDS.moveCancelled,
	resized: '{0} is now {1}.',
	pinned: '{0} is pinned in place.',
	released: '{0} can move again.',
	removed: '{0} removed.',
	// The grid's name when its pivot has no label and the hub no heading.
	tiles: 'Tiles',
	small: 'small',
	medium: 'medium',
	wide: 'wide',
	large: 'large',
	// A span's size: its columns, then its rows.
	span: '{0} by {1} cells',
	// The cells the outline of a drag that sizes a tile shows: its columns, then its rows.
	resizing: '{0} × {1}',
});
// A resized tile grows or shrinks from its old box on the house spring, opaque the whole way.
const RESIZE_MORPH = Object.freeze({
	fade: false,
});
// A swipe back opens the pivot before at the stage's end, so the strip reads on the way the swipe went.
const STAGE_END_LANDING = Object.freeze({
	edge: 1,
});
// A page key, or ArrowDown on the pivots while the tiles sweep out, lands on the first tile of the pivot on its way in.
const FIRST_TILE_LANDING = Object.freeze({
	band: null,
	stepX: 0,
});
/**
 * Whether a list holds the same items, in the same order, as a raw list.
 * @param {Array<object>} items - The tiles, possibly proxied.
 * @param {Array<object>} raw - Raw tiles.
 * @returns {boolean} True when nothing would move.
 */
function sameItems(items, raw) {
	const count = raw.length;
	if (items.length !== count) {
		return false;
	}
	for (let index = 0; index < count; index++) {
		if (unwrapBoardItem(items[index]) !== raw[index]) {
			return false;
		}
	}
	return true;
}
/**
 * A tile's span from the cells the pack gave it: the counts its grid cell
 * spans, which the tile writes on its host, the size its face has room for,
 * and the set's outer corners it holds (outerCorners in core/layout/gridPack).
 * @param {{columns:number, rows:number}} cells - The tile's box in cells.
 * @param {Array<string>} [corners] - Its outer corners; none when the pack did not place it.
 * @returns {{columns:number, rows:number, size:string, corners:Array<string>}} The span.
 */
function tileSpanFor(cells, corners = NO_CORNERS) {
	return {
		columns: cells.columns,
		rows: cells.rows,
		size: sizeForCells(cells.columns, cells.rows),
		corners,
	};
}
/**
 * One corner of the ring while the hub rounds its edges: the edge radius where
 * the lit tile holds that outer corner of the set, else none, so the ring keeps
 * the tiles' own corner there.
 * @param {Array<string>} corners - The lit tile's outer corners.
 * @param {string} corner - start-start, start-end, end-start or end-end.
 * @returns {string|null} The radius, or null to write nothing.
 */
function ringCorner(corners, corner) {
	return corners.includes(corner) ? 'var(--metro-edge-radius)' : null;
}
/**
 * A count of whole cells, one at the fewest.
 * @param {*} value - A count.
 * @param {number} most - The most it may be.
 * @returns {number} The count.
 */
function spanCount(value, most) {
	const count = Math.floor(Number(value));
	if (!Number.isFinite(count) || count < 1) {
		return 1;
	}
	return Math.min(count, most);
}
/**
 * The cells a Resize step spans: a size name's, or a span's own.
 * @param {string|{columns:number, rows:number}} step - A step of sizeCycle.
 * @returns {{columns:number, rows:number}} Its cells.
 */
function stepCells(step) {
	return isString(step) ? METRO_TILE_CELLS[step] : step;
}
/**
 * The size a box is, when it is one of the four the grid has room for.
 * @param {{columns:number, rows:number}} cells - The box.
 * @param {boolean} roomy - Whether the grid has the rows a large tile needs.
 * @returns {string|null} small, medium, wide or large, or null for any other box.
 */
function namedStep(cells, roomy) {
	const count = METRO_TILE_SIZES.length;
	for (let index = 0; index < count; index++) {
		const size = METRO_TILE_SIZES[index];
		const named = METRO_TILE_CELLS[size];
		if (named.columns === cells.columns && named.rows === cells.rows && (roomy || size !== 'large')) {
			return size;
		}
	}
	return null;
}
/**
 * The step of a cycle nearest a box. The corner counts the cells between them
 * across and down together. An edge counts the axis it moves first, then the
 * other against the tile's own cells, so a drag across picks a size by its
 * width and keeps the height it can. Of two as near, the smaller, since the
 * cycle runs smallest first.
 * @param {Array<string|{columns:number, rows:number}>} cycle - The steps.
 * @param {{columns:number, rows:number}} cells - The box asked for, in cells and parts of one.
 * @param {string} [edge] - inline, block, or corner (the default).
 * @param {{columns:number, rows:number}} [own] - The tile's own cells, which an edge keeps on the axis it leaves.
 * @returns {string|{columns:number, rows:number}} The nearest step.
 */
function nearestStep(cycle, cells, edge = 'corner', own = cells) {
	let nearest = cycle[0];
	let nearestLead = Number.POSITIVE_INFINITY;
	let nearestRest = Number.POSITIVE_INFINITY;
	const count = cycle.length;
	for (let index = 0; index < count; index++) {
		const step = stepCells(cycle[index]);
		const lead = leadDistance(step, cells, edge);
		const rest = restDistance(step, own, edge);
		if (lead < nearestLead || (lead === nearestLead && rest < nearestRest)) {
			nearest = cycle[index];
			nearestLead = lead;
			nearestRest = rest;
		}
	}
	return nearest;
}
// The cells between a step and a box on the axis a drag moves: across for the inline edge, down for the block edge, both for the corner.
function leadDistance(step, cells, edge) {
	const across = Math.abs(step.columns - cells.columns);
	const down = Math.abs(step.rows - cells.rows);
	switch (edge) {
		case 'inline': {
			return across;
		}
		case 'block': {
			return down;
		}
		default: {
			return across + down;
		}
	}
}
// The cells between a step and the tile's own on the axis an edge leaves. The corner leaves none.
function restDistance(step, own, edge) {
	switch (edge) {
		case 'inline': {
			return Math.abs(step.rows - own.rows);
		}
		case 'block': {
			return Math.abs(step.columns - own.columns);
		}
		default: {
			return 0;
		}
	}
}
// The length a run of cells takes: the cells and the gaps between them.
function lengthOfCells(count, cell, gap) {
	return (count * cell) + ((count - 1) * gap);
}
// The cells, and parts of one, a length covers: n cells and the n - 1 gaps between them make n.
function cellsAlong(extent, cell, gap) {
	return (extent + gap) / (cell + gap);
}
/**
 * A dragged edge's length, held to its range. Past either end it still
 * travels, ever less, toward RESIST_REACH beyond it, so the hold reads as a
 * limit and not a wall.
 * @param {number} extent - The length the pointer asks for.
 * @param {number} shortest - The shortest the edge settles at.
 * @param {number} longest - The longest.
 * @returns {number} The length to draw.
 */
function resistLength(extent, shortest, longest) {
	if (extent < shortest) {
		return shortest - resistance(shortest - extent);
	}
	if (extent > longest) {
		return longest + resistance(extent - longest);
	}
	return extent;
}
// How far an edge travels past its range for the pointer's excess: all of it at first, then ever less.
function resistance(excess) {
	return RESIST_REACH * (1 - (1 / (((excess * RESIST_PULL) / RESIST_REACH) + 1)));
}
/**
 * One axis of a dragged edge: the length to draw, held to the cells the drag
 * can give and a little past them, and the cells and parts of one the held
 * length covers.
 * @param {number} reach - The pointer's reach from the tile's start edge, and the press's distance in from the edge.
 * @param {number} cell - One cell's length.
 * @param {number} gap - The gap between two cells.
 * @param {number} least - The fewest cells the axis can take.
 * @param {number} most - The most.
 * @returns {{drawn:number, cells:number}} The edge.
 */
function edgeAlong(reach, cell, gap, least, most) {
	const shortest = lengthOfCells(least, cell, gap);
	const longest = lengthOfCells(most, cell, gap);
	return {
		drawn: resistLength(reach, shortest, longest),
		cells: cellsAlong(clamp(reach, shortest, longest), cell, gap),
	};
}
// Resize steps run from the smallest box to the largest, and of two as big, the narrower first.
function byCells(first, second) {
	const firstCells = stepCells(first);
	const secondCells = stepCells(second);
	return ((firstCells.columns * firstCells.rows) - (secondCells.columns * secondCells.rows)) || (firstCells.columns - secondCells.columns);
}
/**
 * Where a box sits in a Resize cycle.
 * @param {Array<string|object>} cycle - The steps.
 * @param {{columns:number, rows:number}} cells - The box.
 * @returns {number} The index of the step of the same cells, or -1.
 */
function stepIndex(cycle, cells) {
	const count = cycle.length;
	for (let index = 0; index < count; index++) {
		const step = stepCells(cycle[index]);
		if (step.columns === cells.columns && step.rows === cells.rows) {
			return index;
		}
	}
	return -1;
}
/*
 * A tile keys by its id. A tile of an item's own class keys by its id and its
 * tag, so naming another class makes a new tile rather than patching the old.
 */
function tileKey(item, index) {
	const key = item?.key ?? item?.id ?? index;
	const tag = UIMetroTile.extensionTag(item?.tile);
	return tag === '' ? key : `${key}:${tag}`;
}
/**
 * The columns a pack takes: one past the last column any tile reaches.
 * @param {Array<{column:number, columns:number}>} cells - Each tile's first cell and its span.
 * @returns {number} The column count, 0 with no tiles.
 */
function columnsTaken(cells) {
	let columns = 0;
	const count = cells.length;
	for (let index = 0; index < count; index++) {
		columns = Math.max(columns, cells[index].column + cells[index].columns);
	}
	return columns;
}
/**
 * Whether two packs give every tile the same span.
 * @param {Array<object|null>|null} before - The pack the rows were drawn from.
 * @param {Array<object|null>} after - The new pack.
 * @returns {boolean} True when no row needs a new span.
 */
function samePack(before, after) {
	if (before?.length !== after.length) {
		return false;
	}
	const count = after.length;
	for (let index = 0; index < count; index++) {
		if (before[index]?.columns !== after[index]?.columns || before[index]?.rows !== after[index]?.rows) {
			return false;
		}
	}
	return true;
}
/**
 * Whether a box changed size between two measures, past a rounding.
 * @param {DOMRect} from - The box before.
 * @param {DOMRect} to - The box after.
 * @returns {boolean} True when its width or its height changed.
 */
function boxResized(from, to) {
	return Math.abs(from.width - to.width) > 0.5 || Math.abs(from.height - to.height) > 0.5;
}
/**
 * Whether a tile holds its place in its pivot: a pinned tile never moves, and
 * the others move around it, by the board's one landing rule.
 * @param {object} item - The tile item.
 * @returns {boolean} True for a pinned tile.
 */
function tileHoldsPlace(item) {
	return item?.pinned === true;
}
/**
 * `<ui-metro>` — a dashboard hub in the Metro look. A row of pivots runs across
 * the top and one pivot of tiles shows under it, packed by column in a grid of
 * square cells that scrolls sideways. One ring glides to the tile under the
 * pointer or the keys and lifts it. The arrows walk by where the tiles sit and
 * cross into the next pivot at an edge.
 *
 * The tiles are one flat list; each names its pivot. A tile forwards the page's
 * `tile-<id>` slot into its face, so a page can draw its own content on a tile.
 *
 * While it customizes (`editable` shows the Customize button, `editing` is the
 * mode) a press goes nowhere and each tile shows Pin, Remove and Resize. A drag
 * moves a tile among its pivot's tiles, and the keys move it too: Space or
 * Enter grabs and drops it, the arrows move it a place, past the pivot's first
 * or last place into the pivot beside, and Escape puts it back. A pinned tile
 * holds its place in its pivot: it is never the tile that moves, and a tile
 * aimed at its place lands in the next free one. Every change is written into
 * `tiles` in place and reported (metro:move, metro:resize, metro:pin,
 * metro:remove, then metro:layout), and the tiles that make room glide.
 *
 * @example
 * <ui-metro .state.heading=${'Installation0'} .state.pivots=${this.state.pivots}
 *   .state.tiles=${this.state.tiles} @metro:select=${this.handlePick}></ui-metro>
 */
export class UIMetro extends WebComponent {
	static url = import.meta.url;
	static styles = {
		glidePill: '../../core/indicator/glide-pill.css',
		metroParts: '../../core/metro/metro.css',
		metro: './index.css',
	};
	static state = {
		heading: '',
		subheading: '',
		// The pivots in order, each { id, label, icon? }.
		pivots: [],
		/*
		 * How the pivots mark the one on show. text: no mark, the word on show in
		 * the full text ink and the rest muted; the bar comes in under it only
		 * while the keys are on the pivots. line: a bar under its word. pill: a
		 * soft pill behind it. tile: a tile tinted with --metro-pivot-hue.
		 * Anything else is text.
		 */
		pivotStyle: PIVOT_STYLE_DEFAULT,
		// The case the pivot words take: upper, first (each word capitalized), lower, or none to keep them as written.
		pivotCase: 'upper',
		/*
		 * Any ui-tabs state the pivot strip takes: size, bar, navStyle,
		 * navigators, scrollAlign and the rest. Its variant, frame and
		 * indicatorMotion win over the look pivotStyle picks, so a pill strip
		 * of pivots that show display: 'icon' draws round icon tabs. The hub
		 * keeps items, activeIndex, contentMode and wheel.
		 */
		tabsState: {},
		// False keeps the pivot strip out of the hub with any number of pivots. Swipes, PageUp and PageDown and a crossing still change the pivot.
		showPivots: true,
		/*
		 * Set by the hub: its own copy of tabsState, the bag the pivot strip is
		 * bound to. A strip that binds a bag and keys of its own writes those keys
		 * into the bag before it upgrades, so the strip never binds the page's
		 * object: the hub's keys land in this copy, and the look tabsState asks
		 * for is read from the page's.
		 */
		pivotTabs: {},
		// Every tile, flat. Each names its pivot; a tile with none shows in the first.
		tiles: [],
		/*
		 * hub sits in a page. dashboard and game fill the box they are placed in,
		 * a screen or a frame, and centre the head and the tiles in it. game also
		 * wears the lit tile's picture behind the tiles, tints the ground with
		 * its hue, and keeps a tile the keys reach in the middle of the stage.
		 * Anything else is hub.
		 */
		mode: 'hub',
		// The pivot the reader picked. Empty is the first.
		current: '',
		// The pivot whose tiles show. It follows current once the tiles on show have left.
		shown: '',
		// Rows of cells, from 2 to 6.
		rows: METRO_ROWS,
		// rounded or square: the corners of the tiles and the ring.
		shape: 'rounded',
		// mosaic: square tiles with no gap, so the set reads as one sheet. It wins over shape and gap. Empty is the hub's own look.
		variant: '',
		/*
		 * True rounds the set's outer corners (--metro-edge-radius): a tile rounds
		 * only the corners it shares with the set's edge, where the cells beside
		 * that corner on both sides are empty, so a set that ends short of its
		 * last row steps down on soft corners. The ring takes the lit tile's.
		 */
		roundEdges: false,
		// sm, md or lg: the room between two tiles. masonry: none, so the tiles meet edge to edge and cast no drop on each other. Anything else is lg.
		gap: GAP_DEFAULT,
		/*
		 * sm, md or lg: how big a cell grows. A dashboard or game keeps its cells
		 * at that size, smaller when the pivot's columns or its rows would run past
		 * the box, down to the size's floor. stretch: a dashboard or game grows its
		 * cells until the rows fill its height, and the tiles run on from the head's
		 * edge; a hub takes md.
		 */
		cellSize: 'md',
		// sink: the pressed tile sinks. tilt: it also leans toward the point the pointer went down on, and the ring leans with it.
		press: 'sink',
		// The swap a live tile plays when it turns: a ui-tabs transition name (slide, flip, push, zoom and more). A tile's own turnTransition wins.
		turnTransition: 'slide',
		/*
		 * The flowing border every tile takes (ui-metro-tile flowBorder). lit: the
		 * ring that marks the tile under the pointer or the keys flows. always,
		 * busy or off: each tile's own ring. A tile's own flowBorder wins, and an
		 * empty one keeps a tile out of it.
		 */
		flowBorder: '',
		// What the ring's rim takes: hue, the lit tile's hue; accent, the theme's accent. Empty follows the theme (the light theme takes the hue). Game draws its own.
		ringRim: '',
		/*
		 * What lies under the words of every tile whose face shows a picture
		 * (ui-metro-tile scrim): gradient, a dark fade from the foot to just past
		 * the words; blur, a dark band with the slight glass blur; or none. A
		 * tile's own scrim wins.
		 */
		scrim: 'gradient',
		/*
		 * True shades each end of the stage its tiles run past, while there is
		 * more that way (ui-scroll-area shadow), and each tile whose content
		 * scrolls shades its top and bottom the same way (ui-metro-tile
		 * scrollShadow). A shade is a layer, not a mask, so glass tiles keep
		 * their frost. A tile's own scrollShadow wins.
		 */
		scrollShadow: false,
		// A picture under the whole hub, behind a scrim, that drifts a step behind the stage as it scrolls. Empty draws none.
		wallpaper: '',
		/*
		 * True when the page paints a picture under the hub: the hub reads as it
		 * does over a wallpaper of its own, but draws no picture and no frame.
		 */
		pictureGround: false,
		// True grows a tile over the empty cells beside it, so the grid closes the holes its sizes leave. Customizing shows each tile's own size. False keeps every tile at its own size.
		fill: true,
		// How the tiles arrive the first time the hub shows: rise, expand or none.
		intro: 'rise',
		// Tiles with faces turn, one a beat. False holds every tile on its own face.
		live: true,
		// Milliseconds between two turns, 1200 at the fewest.
		liveInterval: LIVE_INTERVAL,
		/*
		 * True: a horizontal wheel or a trackpad swipe that starts at the stage's
		 * end steps to the next pivot, and one at its start to the pivot before.
		 * The stage scrolls first, and a fling that reaches an end stops there.
		 * The pivot words take the same swipe.
		 */
		wheel: false,
		/*
		 * True: a mouse drag across the stage scrolls it, from a tile or from
		 * the room around the tiles. A press that does not travel stays the
		 * tile's press, and the drag a tile takes while the hub customizes
		 * stays the tile's.
		 */
		grabPan: true,
		/*
		 * True: the stage scrolls while the pointer rests near its start or its
		 * end, faster the nearer it is, in a band 40px deep; a number is the band
		 * in pixels. It answers a pointer at rest only, never one that drags.
		 * False, the default, leaves the stage still under a resting pointer.
		 */
		edgePan: false,
		/*
		 * native: the browser scrolls the stage. synthetic: the stage scrolls in
		 * script (ui-scroll-area synthetic). Its tiles still clip at the stage's
		 * ends, but nothing above or below the tiles is cut, so a lift, a glow and
		 * a ring's drop reach past the stage; no platform scrollbar shows, only a
		 * thin rail of the hub's own that shows while the tiles move or the
		 * pointer is on it, in every mode. The wheel, a finger, the keys, the
		 * arrows and the pans move it as before.
		 */
		scroll: 'native',
		/*
		 * rail: the stage's own thin rail just under the tiles, over the room
		 * their drops paint in; it shows while the tiles move or the pointer is on
		 * it, in every mode. thin: the platform's bar at the stage's foot, in a
		 * page; a full screen draws none, since a bar would take a share of its
		 * height. none: no bar; the arrows, the keys, the wheel and a finger still
		 * move it. A synthetic stage draws its rail unless none.
		 */
		scrollbar: 'rail',
		// True shows the Customize button, which turns editing on and off.
		editable: false,
		// True shows a full screen button in the head: the hub takes the whole screen and gives it back. A request the browser refuses changes nothing.
		fullscreen: false,
		// While the reader arranges the tiles: a press goes nowhere, each tile shows its tools, and a drag or the keys move a tile.
		editing: false,
		/*
		 * True: while the hub customizes, a drag on a tile's Resize, or on the
		 * grip along its edge at the end or its foot, sizes it as a window is
		 * sized: the edges follow the pointer, an outline marks the cells it will
		 * take, and the release snaps it to them. The arrow keys on Resize add or
		 * take a cell. A tile that names its sizes keeps to them, and its grips
		 * show only on an axis its sizes differ on. The press on Resize still
		 * steps through them.
		 */
		dragResize: true,
		// Set by the hub while a drag sizes a tile: the outline's box in the plane, its hue and its cells, else null.
		resizeGhost: null,
		// The words the hub writes, over METRO_WORDS, and its tiles' words.
		words: {},
		// The live region's sentence: what a move, a resize, a pin or a remove did.
		announcement: '',
		// Set by the hub: the tile under the ring, the tile that holds the Tab stop, and whether the page fills the actions slot.
		litTile: '',
		keyTile: '',
		hasActions: false,
		/*
		 * Set by the hub: the id of the tile open as a panel, else ''. A press on a
		 * tile whose item names expand opens it; openTile and closeTile do it from
		 * a script.
		 */
		expanded: '',
		// Set by the hub: true while the keys are on the pivots.
		pivotKeys: false,
		// Set by the hub: the most columns a tile on show spans, four at the fewest.
		widest: WIDE_COLUMNS,
		// Set by the hub: the columns the shown tiles take, which a dashboard or game centres. It holds while the reader arranges the tiles.
		columns: WIDE_COLUMNS,
		// Set by the hub: whether it is on the whole screen.
		onScreen: false,
		// Set by the hub: true while a grab pan carries the stage.
		panning: false,
		// Set by the hub while press is tilt: the pressed tile's lean, in degrees.
		tiltX: 0,
		tiltY: 0,
		// Set by the hub: how far the stage has scrolled, from 0 at its start to 1 at its end, which the wallpaper drifts by.
		wallpaperShift: 0,
		// Set by the hub in game mode: the lit tile's hue, and the two backdrop layers PictureSwap paints.
		litHue: '',
		layerA: emptyPicture(),
		layerB: emptyPicture(),
		frontLayer: 'a',
		swapping: false,
	};
	// The ring takes a tile's layout box, which a transform does not move, so a lifted or arriving tile keeps it on its mark.
	ringGlide = new GlidePill({
		fit: 'box',
	});
	glideFollow = new GlideFollow(this);
	// Counts the hub's tile motions, so a sweep or an entrance a newer one replaced stops where it is.
	motionToken = 0;
	// The pivot a sweep heads for while one is in flight, else ''.
	sweepTarget = '';
	// True while the tiles on show sweep out. A pick made then swaps at once.
	sweepingOut = false;
	// Where the keys land once the next pivot's tiles swap in, when ArrowDown on the pivots asked while the tiles on show swept out; else null.
	keysLanding = null;
	// True while the tiles move. The ring waits, and lands where the pointer or the keys are once they settle.
	ringHeld = false;
	// Where focus rests among the tiles: face (a tile's face), content (inside a tile's content) or '' (not on a tile).
	keysAt = '';
	// The live clock's interval, and the tile it turned last.
	liveTimer = 0;
	liveLast = '';
	// The pointer drag and the keyboard grab that move a tile, and the forwarder of the microtask after a move.
	tileDrag = null;
	keyGrab = null;
	flipTick = null;
	// Where the tiles stood before a write, so the ones that moved glide from there.
	firstRects = null;
	// Once a write lands: the tile that takes focus, and whether the ring comes back.
	focusAfter = '';
	relightAfter = false;
	// The pointer drag: the tile it carries, the tile it last traded places with, where that tile started, and the tiles as they were.
	dragTileId = '';
	dragPassed = '';
	dragFrom = null;
	dragOrigin = null;
	// The tiles as they were when the keys grabbed one.
	grabOrigin = null;
	// While a drag on Resize sizes a tile: its id, the cells it reaches, and the measures its cells take, else null.
	resizeSession = null;
	// Tiles playing their way out after a remove.
	leaving = new Set();
	// The shown tiles' spans, their cells by id, the columns they take, and the pivot, rows and fill they were packed for. A write to the tiles drops them.
	packed = null;
	// The box each raw item asked for when the hub first packed it, so Resize can always bring it back.
	homeBoxes = new WeakMap();
	// The open tile the grid was last laid out around, so a relayout knows which tile opened or closed.
	laidOpen = '';
	// The tiles by id. A read checks the tile is still connected and still carries the id, else the hub indexes its tiles again.
	tilesById = new Map();
	// The pivot the column count was taken for. While the reader arranges the tiles, the count holds for that pivot.
	columnsPivot = '';
	// The stage's wheel track while wheel is on, else null.
	wheelStepper = null;
	// Game mode: the swap of the backdrop's two pictures, and the rest that waits for the ring to settle.
	pictureSwap = null;
	backdropRest = null;
	// While a wallpaper drifts: the box that scrolls the stage, and the subscription to its scroll.
	wallpaperScroller = null;
	wallpaperScroll = null;
	onConnect() {
		super.onConnect();
		this.tileDrag ??= new DragReorder({
			owner: this,
			resolveIndex: 'resolveDragIndex',
			onMove: 'moveDraggedTile',
			onCommit: 'commitDrag',
			onEnd: 'handleDragEnd',
			edgeScrollOptions: {
				axes: 'x',
			},
		});
		this.keyGrab ??= new KeyboardGrab({
			owner: this,
			begin: 'beginKeyGrab',
			paint: 'paintKeyGrab',
			place: 'placeKeyGrab',
			announce: 'announce',
			cancelText: 'cancelWords',
		});
		this.flipTick ??= () => {
			this.applyTileFlip();
		};
		this.observe([
			'live',
			'liveInterval',
		], this.syncLiveClock, {
			immediate: true,
		});
		this.observe([
			'litTile',
			'keyTile',
			'turnTransition',
			'flowBorder',
			'scrim',
			'scrollShadow',
			'roundEdges',
		], this.reapplyTiles);
		this.observe(['editing'], this.syncEditing);
		this.observe([
			'rows',
			'editing',
			'fill',
			'expanded',
		], this.relayoutTiles);
		this.observe(['tiles'], this.repackTiles);
		// After repackTiles, so a write to the tiles is read from the new pack.
		this.observe([
			'tiles',
			'shown',
			'rows',
			'fill',
			'editing',
			'expanded',
		], this.syncGridSize, {
			immediate: true,
		});
		// After relayoutTiles, so its frame lays the open tile out before the panel takes focus.
		this.observe('expanded', this.syncExpanded);
		this.observe(['current'], this.showCurrent);
		this.observe([
			'pivots',
			'tiles',
		], this.settleShown, {
			immediate: true,
		});
		this.observe(['wheel'], this.syncWheel);
		this.observe(['tabsState'], this.syncPivotTabs, {
			immediate: true,
		});
		this.observe(['wallpaper'], this.syncWallpaper, {
			immediate: true,
		});
		this.observe(['mode'], this.syncMode, {
			immediate: true,
		});
		this.observe(['litTile'], this.followLitTile);
		listenFullscreen(this, this.syncScreen);
	}
	// The button only asks; the change it hears writes onScreen back, so a refused request leaves the glyph as it was.
	handleFullscreenToggle(domEvent) {
		domEvent.stopPropagation();
		toggleFullscreen(this);
	}
	syncScreen() {
		this.state.onScreen = isFullscreen(this);
	}
	hideFullscreen() {
		return this.state.fullscreen !== true;
	}
	// The mode on show. Anything the hub does not know is hub.
	modeName() {
		return METRO_MODES.has(this.state.mode) ? this.state.mode : 'hub';
	}
	isGame() {
		return this.modeName() === 'game';
	}
	// The host carries the mode, so the sheet can size the host itself: the full modes fill their box.
	syncMode() {
		this.dataset.mode = this.modeName();
		if (!this.isGame()) {
			this.backdropRest?.clear();
		}
	}
	/*
	 * The lit tile's hue reaches the ring, whose rim wears it on a light ground.
	 * Game: the same hue tints the ground at once, and once the ring has rested
	 * on the tile its picture dissolves in behind the tiles. The ring leaving
	 * the hub, or a tile with no picture, keeps what is there.
	 */
	followLitTile() {
		const tile = this.tileFor(this.state.litTile);
		if (!tile) {
			return;
		}
		this.state.litHue = tile.hueColor();
		if (!this.isGame()) {
			return;
		}
		this.backdropRest ??= this.createTimeout(UIMetro.onBackdropRest, BACKDROP_REST_MS);
		this.backdropRest.run();
	}
	/*
	 * The ring's flowing border: it turns while it marks a tile that flows when
	 * lit, and stays drawn but hidden elsewhere, so the flow fades as the ring
	 * glides off instead of cutting. A ring that marks no tile never turns.
	 */
	ringFlow() {
		const item = findItem(this.state.tiles, this.state.litTile);
		return item !== null && this.flowFor(item) === 'lit' ? 'always' : 'off';
	}
	// The rest's timer calls this with the hub as its argument.
	static onBackdropRest(hub) {
		hub.showLitPicture();
	}
	showLitPicture() {
		const src = this.isGame() ? this.tileFor(this.state.litTile)?.faceImage() ?? '' : '';
		if (src === '') {
			return;
		}
		this.pictureSwap ??= PictureSwap.create(this);
		this.pictureSwap.show({
			src,
			alt: '',
		});
	}
	// PictureSwap asks how the backdrop changes.
	pictureSwapOptions() {
		return BACKDROP_SWAP;
	}
	hideBackdrop() {
		return !this.isGame();
	}
	// A layer shows its picture while it is in front, and the one behind it too while a swap runs.
	hideLayerA() {
		return this.state.layerA.src === '' || (this.state.frontLayer !== 'a' && !this.state.swapping);
	}
	hideLayerB() {
		return this.state.layerB.src === '' || (this.state.frontLayer !== 'b' && !this.state.swapping);
	}
	/*
	 * The section carries what its sheet reads: the lit tile's hue (the ring's
	 * rim, and the game's ground) and a tilted press's lean.
	 */
	sectionStyle() {
		const tilts = this.pressName() === 'tilt';
		const corners = this.litCorners();
		return {
			'--metro-lit-hue': this.state.litHue === '' ? null : this.state.litHue,
			'--metro-tilt-x': tilts ? `${this.state.tiltX}deg` : null,
			'--metro-tilt-y': tilts ? `${this.state.tiltY}deg` : null,
			'--metro-lit-edge-ss': ringCorner(corners, 'start-start'),
			'--metro-lit-edge-se': ringCorner(corners, 'start-end'),
			'--metro-lit-edge-es': ringCorner(corners, 'end-start'),
			'--metro-lit-edge-ee': ringCorner(corners, 'end-end'),
		};
	}
	// The lit tile's outer corners while the hub rounds its edges, so the ring keeps its edge; else none.
	litCorners() {
		if (this.state.roundEdges !== true) {
			return NO_CORNERS;
		}
		this.packedSpans();
		return this.packed?.corners.get(this.state.litTile) ?? NO_CORNERS;
	}
	/*
	 * The wallpaper carries its picture and how far it has drifted. The drift
	 * changes on every frame the stage scrolls, so it is written on the
	 * wallpaper alone: on the section it would be inherited by every tile, and
	 * each frame would restyle the whole hub.
	 */
	wallpaperStyle() {
		const wallpaper = this.wallpaperImage();
		return {
			'--metro-wallpaper': wallpaper || null,
			'--metro-wallpaper-shift': wallpaper ? this.state.wallpaperShift : null,
		};
	}
	// The option a step key names, or null for md and anything the hub does not know, so the default writes nothing.
	stepAttr(step) {
		return METRO_STEPS.has(step) && step !== 'md' ? step : undefined;
	}
	// The gap a step names, or null for lg and anything the hub does not know, so the default writes nothing.
	gapAttr() {
		const gap = this.state.gap;
		return GAP_STEPS.has(gap) && gap !== GAP_DEFAULT ? gap : undefined;
	}
	cellSizeAttr() {
		return this.state.cellSize === CELL_STRETCH ? CELL_STRETCH : this.stepAttr(this.state.cellSize);
	}
	shapeAttr() {
		return this.state.shape === 'square' ? 'square' : undefined;
	}
	variantAttr() {
		return METRO_VARIANTS.has(this.state.variant) ? this.state.variant : undefined;
	}
	pressName() {
		return this.state.press === 'tilt' ? 'tilt' : 'sink';
	}
	pressAttr() {
		return this.pressName() === 'tilt' ? 'tilt' : undefined;
	}
	ringRimAttr() {
		return RING_RIMS.has(this.state.ringRim) ? this.state.ringRim : undefined;
	}
	// The swap a tile turns with: its own when it names one the panel switch knows, else the hub's, else slide.
	turnFor(item) {
		if (isPanelTransition(item?.turnTransition)) {
			return item.turnTransition;
		}
		return isPanelTransition(this.state.turnTransition) ? this.state.turnTransition : 'slide';
	}
	/**
	 * The wallpaper as a CSS image: the url quoted, with its quotes and
	 * backslashes escaped and its line breaks dropped, so no address can end the
	 * value early.
	 * @returns {string} url("…"), or '' with no wallpaper.
	 */
	wallpaperImage() {
		const src = String(this.state.wallpaper ?? '').replace(/[\n\r\f]/g, '').trim();
		if (src === '') {
			return '';
		}
		return `url("${src.replace(/["\\]/g, '\\$&')}")`;
	}
	hasWallpaper() {
		return this.wallpaperImage() !== '';
	}
	hideWallpaper() {
		return !this.hasWallpaper();
	}
	// A wallpaper, game's backdrop or the page's own picture (pictureGround): a picture under the hub, so its ground stays dark in every theme.
	onPicture() {
		return this.hasWallpaper() || this.isGame() || this.state.pictureGround === true;
	}
	/*
	 * A wallpaper drifts with the stage, so the hub hears the stage's scroll
	 * while it has one. Its box is the scroll area's own (scrollingElement),
	 * which exists once the area has rendered: the hub asks again when it
	 * mounts and when the area first reports its edges. Under reduced motion
	 * the wallpaper holds still.
	 */
	syncWallpaper() {
		const scroller = this.hasWallpaper() && !prefersReducedMotion() ? this.refs.stage?.scrollingElement?.() ?? null : null;
		if (scroller === this.wallpaperScroller) {
			return;
		}
		this.wallpaperScroll?.unsubscribe();
		this.wallpaperScroll = null;
		this.wallpaperScroller = scroller;
		if (scroller) {
			this.wallpaperScroll = this.addEvent('scroll', this.handleStageScroll, scroller, {
				passive: true,
			});
		}
		this.readWallpaperShift();
	}
	handleStageScroll() {
		rafCoalesce(this, this.readWallpaperShift);
	}
	// How far the stage has scrolled toward its end, 0 to 1. A right-to-left stage counts its scroll from the right.
	readWallpaperShift() {
		const scroller = this.wallpaperScroller;
		const room = scroller ? scroller.scrollWidth - scroller.clientWidth : 0;
		const shift = room > 0 ? Math.round(Math.min(1, Math.abs(scroller.scrollLeft) / room) * 1000) / 1000 : 0;
		if (shift !== this.state.wallpaperShift) {
			this.state.wallpaperShift = shift;
		}
	}
	// The stage reports its edges once it has laid out, so a wallpaper set before the area rendered finds its box here.
	handleStageEdges() {
		this.syncWallpaper();
	}
	/*
	 * press tilt: a pointer that goes down on a tile leans the tile toward that
	 * point, up to TILT_MAX degrees at its edge: a press near the right edge
	 * pushes that edge in. The ring reads the same lean. A disabled tile, a hub
	 * that customizes and reduced motion keep the plain sink.
	 */
	// A tile with no press does not lean: the press is its content's. A busy tile's press waits, so it holds still.
	handlePlanePress(domEvent) {
		if (this.pressName() !== 'tilt' || domEvent.button !== 0 || this.state.editing === true || prefersReducedMotion()) {
			return;
		}
		const tile = this.glideFollow.itemFromEvent(domEvent, this.tileHolders());
		const control = tile?.state?.disabled === true || tile?.isBusy?.() === true || tile?.isPressable?.() === false ? null : tile?.controlElement?.();
		const box = control?.getBoundingClientRect();
		if (!box || box.width === 0 || box.height === 0) {
			return;
		}
		const across = clamp((((domEvent.clientX - box.left) / box.width) * 2) - 1, -1, 1);
		const down = clamp((((domEvent.clientY - box.top) / box.height) * 2) - 1, -1, 1);
		this.state.tiltY = Math.round(across * TILT_MAX * 10) / 10;
		this.state.tiltX = Math.round(-down * TILT_MAX * 10) / 10;
	}
	// The press let go, or the pointer left the tiles: the lean springs back.
	releaseTilt() {
		if (this.state.tiltX !== 0 || this.state.tiltY !== 0) {
			this.state.tiltX = 0;
			this.state.tiltY = 0;
		}
	}
	// The stage scrolls in script, under a rail of its own.
	syntheticStage() {
		return this.state.scroll === 'synthetic';
	}
	/*
	 * The rail lies over the stage and fades when the tiles rest, so every mode
	 * keeps it, and a synthetic stage draws it for anything but none. The
	 * platform's bar takes a share of a full screen's height, so only a page
	 * draws it.
	 */
	stageScrollbar() {
		const bar = this.state.scrollbar;
		if (bar === 'none') {
			return 'none';
		}
		if (bar !== 'thin' || this.syntheticStage()) {
			return 'rail';
		}
		return this.modeName() === 'hub' ? 'thin' : 'none';
	}
	// The hub is its own Tab stop, so a synthetic stage, which would be one while it overflows, stays out of the order.
	stageTabStop() {
		return !this.syntheticStage();
	}
	/*
	 * Over a picture (a wallpaper, or game's backdrop) the stage draws no edge
	 * fade. A fade is a mask, and a masked box keeps the glass in the tiles from
	 * frosting anything painted behind it, so the picture would show through
	 * sharp. The picture's frame clips the stage there instead. A synthetic
	 * stage draws none either: a mask would cut the lift and the glow it lets
	 * reach past the stage.
	 */
	stageFade() {
		return this.onPicture() || this.syntheticStage() ? 'none' : 'both';
	}
	/*
	 * scrollShadow shades both ends of the stage while tiles lie past them. A
	 * shade is a layer over the stage, not a mask, so it suits every stage the
	 * fade cannot: over a picture and in a synthetic stage. A shaded stage
	 * draws no fade.
	 */
	stageShadow() {
		return this.state.scrollShadow === true ? 'both' : 'none';
	}
	// Game keeps a tile the keys reach in the middle of the stage, the way a console's dashboard does.
	focusAlign() {
		return this.isGame() ? 'center' : 'nearest';
	}
	// The stage exists once the hub has rendered, and a full render builds a new one.
	onMount() {
		this.syncWheel();
		this.syncWallpaper();
	}
	// The stage's wheel track lives only while wheel is on.
	syncWheel() {
		this.wheelStepper = wheelTrackOn(this, this.wheelStepper, this.state.wheel === true ? this.refs.stage : null, {
			axis: 'x',
			follow: false,
			yieldWheel: true,
			enabled: this.wheelSteps,
			canStep: this.canWheelStep,
			onSettle: this.handleWheelStep,
		});
	}
	// While the reader arranges the tiles, a swipe only scrolls the stage.
	wheelSteps() {
		return this.state.editing !== true;
	}
	// The pivot a swipe reaches: one to the right goes on in reading order, so on a right-to-left hub it goes back.
	wheelDelta(step) {
		return inlineIsRtl(this) ? -step : step;
	}
	canWheelStep(step) {
		return this.pivotBeside(this.wheelDelta(step)) !== '';
	}
	handleWheelStep(step) {
		const delta = this.wheelDelta(step);
		const pivot = step === 0 ? '' : this.pivotBeside(delta);
		if (pivot !== '') {
			this.pickPivot(pivot, delta < 0 ? STAGE_END_LANDING : null);
		}
	}
	/*
	 * A motion in flight stops where it is, and a tile in hand goes back where
	 * it was, so the next pick, entrance or move starts clean.
	 */
	onDisconnect() {
		this.tileDrag?.cancel();
		this.keyGrab?.cancel();
		this.motionToken += 1;
		this.sweepTarget = '';
		this.sweepingOut = false;
		this.keysLanding = null;
		this.ringHeld = false;
		// The lifecycle clears the hub's intervals; the next connect starts the clock again.
		this.liveTimer = 0;
		// The lifecycle drops the hub's listeners, the stage's scroll with them; the next connect hears it again.
		rafCoalesceCancel(this);
		this.wallpaperScroll = null;
		this.wallpaperScroller = null;
		this.hidePill();
		this.ringGlide.destroy();
		// A hub that leaves the page while it holds the page's own whole screen gives it back, and the page scrolls again.
		releaseFullscreen(this);
	}
	// The tiles arrive the first time the hub is in view.
	onVisible() {
		this.enterTiles();
	}
	reapplyTiles() {
		this.list('tiles')?.reapplyRowState();
	}
	/*
	 * One clock turns the live tiles, one tile a beat, while live is on. Each
	 * beat asks whether the hub may move at all.
	 */
	syncLiveClock() {
		if (this.liveTimer) {
			this.stopInterval(this.liveTimer);
			this.liveTimer = 0;
		}
		if (this.state.live !== true) {
			return;
		}
		const interval = Number(this.state.liveInterval);
		this.liveTimer = this.addInterval(UIMetro.onLiveBeat, Math.max(LIVE_INTERVAL_MIN, Number.isFinite(interval) ? interval : LIVE_INTERVAL));
	}
	// setInterval calls this unbound, with the hub as its argument.
	static onLiveBeat(hub) {
		hub.liveBeat();
	}
	/*
	 * The tiles hold still while the reader is in the hub, with the pointer
	 * over it or focus inside it, so nothing turns under them; while the hub is
	 * off screen or the page is hidden; under reduced motion; while the tiles
	 * sweep; while the reader arranges them; and while a tile is open.
	 */
	liveHeld() {
		return this.isIntersecting !== true ||
			globalThis.document?.visibilityState === 'hidden' ||
			this.sweepTarget !== '' ||
			this.state.editing === true ||
			this.hasExpanded() ||
			prefersReducedMotion() ||
			this.matches(':hover') ||
			hasFocusWithin(this);
	}
	liveBeat() {
		if (this.liveHeld()) {
			return;
		}
		this.nextLiveTile()?.turn();
	}
	/**
	 * The tile the next beat turns: the first with faces after the one that
	 * turned last, in grid order and round again. The lit tile sits a beat out.
	 * @returns {UIMetroTile|null} The tile, or null when none can turn.
	 */
	nextLiveTile() {
		const tiles = this.shownTiles();
		const count = tiles.length;
		let last = -1;
		for (let index = 0; index < count; index++) {
			if (tiles[index].state.itemId === this.liveLast) {
				last = index;
				break;
			}
		}
		for (let step = 1; step <= count; step++) {
			const tile = tiles[(last + step) % count];
			if (tile.faceCount() > 1 && tile.turning !== true && tile.state.itemId !== this.state.litTile) {
				this.liveLast = tile.state.itemId;
				return tile;
			}
		}
		return null;
	}
	pivotIds() {
		const pivots = isArray(this.state.pivots) ? this.state.pivots : [];
		const ids = [];
		const count = pivots.length;
		for (let index = 0; index < count; index++) {
			const id = pivots[index]?.id;
			if (id != null && id !== '') {
				ids.push(String(id));
			}
		}
		return ids;
	}
	firstPivot() {
		return this.pivotIds()[0] ?? '';
	}
	// A pivot id the hub knows, or the first pivot.
	knownPivot(id) {
		const ids = this.pivotIds();
		const value = String(id ?? '');
		return ids.includes(value) ? value : ids[0] ?? '';
	}
	// The pivot a tile shows in: the one it names, or the first.
	pivotOf(item) {
		return this.knownPivot(item?.pivot);
	}
	// The pivot whose tiles are on show.
	shownPivot() {
		return this.knownPivot(this.state.shown);
	}
	// The pivot the reader picked, which the tabs mark at once while its tiles sweep in.
	currentPivot() {
		return this.knownPivot(this.state.current || this.state.shown);
	}
	/*
	 * The tiles on show follow the picked pivot, except while a sweep carries
	 * them over, and a pivot list that no longer holds the shown pivot falls
	 * back to the first at once. A hub put back in the page after a sweep was
	 * cut short shows the pivot that was picked.
	 */
	settleShown() {
		const shown = this.sweepTarget === '' ? this.currentPivot() : this.knownPivot(this.state.shown);
		if (shown !== this.state.shown) {
			this.state.shown = shown;
			this.list('tiles')?.refreshView();
		}
	}
	/*
	 * The keep-test of the tile list. It runs as the hub, and the hub calls
	 * refreshView when the pivot on show changes.
	 */
	inShownPivot(item) {
		return this.pivotOf(item) === this.shownPivot();
	}
	// The shown pivot's tiles, in the order the grid lays them out.
	shownItems() {
		const tiles = isArray(this.state.tiles) ? this.state.tiles : [];
		const shown = [];
		const count = tiles.length;
		for (let index = 0; index < count; index++) {
			if (this.inShownPivot(tiles[index])) {
				shown.push(tiles[index]);
			}
		}
		return shown;
	}
	rowCount() {
		const rows = Math.round(Number(this.state.rows));
		if (!Number.isFinite(rows)) {
			return METRO_ROWS;
		}
		return Math.min(METRO_ROWS_MAX, Math.max(METRO_ROWS_MIN, rows));
	}
	/**
	 * The size a tile draws at: its own, medium when it names none, and wide for
	 * a large tile on a grid shorter than four rows.
	 * @param {string} size - The tile's size.
	 * @returns {string} small, medium, wide or large.
	 */
	fitSize(size) {
		const own = tileSizeName(size);
		if (own === 'large' && this.rowCount() < LARGE_ROWS) {
			return 'wide';
		}
		return own;
	}
	/**
	 * The cells a tile asks for: its own span or size, else the span or size its
	 * tile class or its content declares (static metroTile), else medium. A span
	 * is whole cells, as tall as the grid and SPAN_COLUMNS_MAX wide at the most;
	 * a size is fitted to the grid (fitSize). The hub never measures content for
	 * it: inside a tile, content can only read the tile's own box.
	 * @param {object} item - The tile item.
	 * @returns {{columns:number, rows:number}} The cells.
	 */
	ownCells(item) {
		if (isPlainObject(item?.span)) {
			return this.spanCells(item.span);
		}
		if (METRO_TILE_SIZES.includes(item?.size)) {
			return METRO_TILE_CELLS[this.fitSize(item.size)];
		}
		const declared = declaredTile(item?.tile, item?.content);
		if (isPlainObject(declared.span)) {
			return this.spanCells(declared.span);
		}
		return METRO_TILE_CELLS[this.fitSize(declared.size)];
	}
	spanCells(span) {
		return {
			columns: spanCount(span.columns, SPAN_COLUMNS_MAX),
			rows: spanCount(span.rows, this.rowCount()),
		};
	}
	/**
	 * The box the page gave a tile when the hub first packed it. A tile not
	 * packed yet answers with the cells it asks for now.
	 * @param {object} item - The tile item.
	 * @returns {{columns:number, rows:number}} The cells.
	 */
	homeCells(item) {
		const raw = unwrapBoardItem(item);
		if (isPlainObject(raw) && this.homeBoxes.has(raw)) {
			return this.homeBoxes.get(raw);
		}
		return this.ownCells(item);
	}
	/**
	 * The steps Resize walks, smallest first: the tile's own sizes, else the
	 * sizes its tile class or its content declares, else all four. The home
	 * box is always a step: its size name when the cells are that size, else
	 * the span. A step is a size name or a span ({columns, rows}). A large
	 * tile needs four rows, so a shorter grid leaves it out; a span is cut to
	 * the grid, and of two steps of one box the first listed stays.
	 * @param {object} item - The tile item.
	 * @returns {Array<string|{columns:number, rows:number}>} The steps, in order.
	 */
	sizeCycle(item) {
		const own = this.ownSizes(item);
		const roomy = this.rowCount() >= LARGE_ROWS;
		const cycle = [];
		const count = own.length;
		for (let index = 0; index < count; index++) {
			const step = this.cycleStep(own[index], roomy);
			if (step !== null && stepIndex(cycle, stepCells(step)) < 0) {
				cycle.push(step);
			}
		}
		const home = this.homeCells(item);
		let homeStep = this.spanCells(home);
		const sizeCount = METRO_TILE_SIZES.length;
		for (let sizeIndex = 0; sizeIndex < sizeCount; sizeIndex++) {
			const size = METRO_TILE_SIZES[sizeIndex];
			const named = METRO_TILE_CELLS[size];
			if ((roomy || size !== 'large') && named.columns === home.columns && named.rows === home.rows) {
				homeStep = size;
				break;
			}
		}
		if (stepIndex(cycle, stepCells(homeStep)) < 0) {
			cycle.push(homeStep);
		}
		return cycle.sort(byCells);
	}
	ownSizes(item) {
		if (isArray(item?.sizes) && item.sizes.length > 0) {
			return item.sizes;
		}
		const declared = declaredTile(item?.tile, item?.content).sizes;
		return isArray(declared) && declared.length > 0 ? declared : METRO_TILE_SIZES;
	}
	// One step of a cycle: a size name the grid has room for, or a span cut to the grid. Anything else is none.
	cycleStep(entry, roomy) {
		if (isPlainObject(entry)) {
			return this.spanCells(entry);
		}
		if (METRO_TILE_SIZES.includes(entry) && (roomy || entry !== 'large')) {
			return entry;
		}
		return null;
	}
	gridStyle() {
		return `--metro-rows:${this.rowCount()};--metro-widest:${this.state.widest};--metro-columns:${this.state.columns}`;
	}
	/*
	 * The grid's size on show. A narrow hub's cell gives way so the widest tile
	 * fits the stage's view whole: a wide or a large tile, or one that fill grew
	 * wider. A dashboard or game centres the columns the tiles take and fits
	 * its cells to them. While the reader arranges the tiles that count holds
	 * for its pivot, so the set keeps its place under a drag; Done lets it go,
	 * and the relayout glides the tiles to the new centre.
	 */
	syncGridSize() {
		const spans = this.packedSpans();
		let widest = WIDE_COLUMNS;
		const count = spans.length;
		for (let index = 0; index < count; index++) {
			widest = Math.max(widest, spans[index]?.columns ?? 0);
		}
		if (widest !== this.state.widest) {
			this.state.widest = widest;
		}
		const pivot = this.shownPivot();
		if (this.state.editing === true && pivot === this.columnsPivot) {
			return;
		}
		this.columnsPivot = pivot;
		const columns = Math.max(1, this.packed?.columns ?? WIDE_COLUMNS);
		if (columns !== this.state.columns) {
			this.state.columns = columns;
		}
	}
	/*
	 * Whether the tiles grow over the empty cells beside them: while fill is
	 * on, and not while the reader arranges them, so Resize steps a tile's own
	 * size and a carried tile keeps its box.
	 */
	growsTiles() {
		return this.state.fill === true && this.state.editing !== true;
	}
	/**
	 * Every tile's span, by its index in tiles. The shown pivot's tiles are
	 * placed by column the way the grid places them, from their own sizes, and
	 * grow over the empty cells beside them while the hub fills. The pack holds
	 * for its pivot, its rows and its fill, so a pivot that shows anew packs
	 * before its first row draws, and a write to the tiles drops it.
	 * @returns {Array<object|null>} Each tile's span, or null for a tile of another pivot.
	 */
	packedSpans() {
		const pivot = this.shownPivot();
		const rows = this.rowCount();
		const grow = this.growsTiles();
		const expanded = this.state.expanded;
		const packed = this.packed;
		if (packed?.pivot === pivot && packed.rows === rows && packed.grow === grow && packed.expanded === expanded) {
			return packed.spans;
		}
		const tiles = isArray(this.state.tiles) ? this.state.tiles : [];
		const tileCount = tiles.length;
		const indexes = [];
		const asked = [];
		for (let index = 0; index < tileCount; index++) {
			if (this.inShownPivot(tiles[index])) {
				indexes.push(index);
				const askedCells = this.ownCells(tiles[index]);
				const raw = unwrapBoardItem(tiles[index]);
				// The first box a raw item asks for stays; a resize of that same object does not replace it.
				if (isPlainObject(raw) && this.homeBoxes.has(raw) === false) {
					this.homeBoxes.set(raw, askedCells);
				}
				// The open tile takes its panel's box for as long as it is open; its own cells stay its own.
				asked.push(expanded !== '' && this.itemId(tiles[index]) === expanded ? this.expandCells(tiles[index]) : askedCells);
			}
		}
		const placed = placeByColumn(asked, rows);
		const cells = grow ? growIntoHoles(placed, rows) : placed;
		const edges = outerCorners(cells, rows);
		const spans = new Array(tileCount).fill(null);
		const places = new Map();
		const corners = new Map();
		const shownCount = indexes.length;
		for (let shownIndex = 0; shownIndex < shownCount; shownIndex++) {
			const index = indexes[shownIndex];
			const id = this.itemId(tiles[index]);
			spans[index] = tileSpanFor(cells[shownIndex], edges[shownIndex]);
			places.set(id, cells[shownIndex]);
			corners.set(id, edges[shownIndex]);
		}
		this.packed = {
			pivot,
			rows,
			grow,
			expanded,
			spans,
			places,
			corners,
			columns: columnsTaken(cells),
		};
		return spans;
	}
	// A write to the tiles packs them again, and the rows take their new spans when any changed.
	repackTiles() {
		const before = this.packed?.spans ?? null;
		this.packed = null;
		this.tilesById.clear();
		// An open tile the write took away, or moved to another pivot, closes.
		const openId = this.state.expanded;
		if (openId !== '' && !this.canExpand(findItem(this.state.tiles, openId), openId)) {
			this.closeTile();
		}
		if (!samePack(before, this.packedSpans())) {
			this.reapplyTiles();
		}
	}
	/*
	 * The rows, fill and the customize mode change the boxes the tiles pack
	 * into. The tiles are measured before their rows take the new spans, and
	 * once the grid lays them out on the next frame, a tile whose box changed
	 * size grows or shrinks from its old one and the rest glide to their
	 * places. A tile that opened or closed keeps its middle where it stood
	 * (holdInPlace). Tiles already moving (an entrance or a sweep) take the new
	 * spans where they are.
	 */
	async relayoutTiles() {
		const first = this.ringHeld ? null : captureRects(this.flipTiles());
		const turned = this.turnedOpen();
		this.reapplyTiles();
		if (!first) {
			return;
		}
		await this.nextFrame();
		if (this.isConnected) {
			this.holdInPlace(turned, first);
			this.flipLayout(first);
		}
	}
	// The tile that opened or closed since the grid was last laid out, else ''. It records the open tile the grid is laid out around now.
	turnedOpen() {
		const openId = this.state.expanded;
		const turned = openId === this.laidOpen ? '' : openId || this.laidOpen;
		this.laidOpen = openId;
		return turned;
	}
	/*
	 * A tile that opens or closes keeps its middle where it stood: the stage
	 * moves under it by as much as its middle moved, before the FLIP reads where
	 * the tiles land, so the tiles before it glide back and the tiles after it
	 * glide on in one motion. The stage moves only as far as it can scroll, and
	 * the tile stays in view. A tile with no box on screen moves nothing.
	 */
	holdInPlace(id, first) {
		const tile = id === '' ? null : this.tileFor(id);
		const from = tile ? first.get(tile) : null;
		const box = this.refs.stage?.scrollingElement?.();
		if (!from || !box || from.width <= 0) {
			return;
		}
		const to = tile.getBoundingClientRect();
		const shift = (to.left + (to.width / 2)) - (from.left + (from.width / 2));
		if (to.width <= 0 || Math.abs(shift) < 1) {
			return;
		}
		box.scrollBy({
			left: shift,
			behavior: 'instant',
		});
		this.refs.stage.scrollToItem(tile, 'nearest', 'instant');
	}
	itemId(item) {
		return String(item?.id ?? '');
	}
	isWalkable(item) {
		return Boolean(item) && item.disabled !== true;
	}
	/*
	 * The tile that holds the Tab stop: the one the keys or a press last
	 * reached, while it shows and can be pressed, else the first that can.
	 */
	tabStopId() {
		const items = this.shownItems();
		const keyTile = this.state.keyTile;
		let first = '';
		const count = items.length;
		for (let index = 0; index < count; index++) {
			const item = items[index];
			if (!this.isWalkable(item)) {
				continue;
			}
			const id = this.itemId(item);
			if (id === keyTile) {
				return id;
			}
			if (first === '') {
				first = id;
			}
		}
		return first;
	}
	/*
	 * The hub's flags over each tile, by its index in tiles. The list merges
	 * them into the row and never writes them onto the item. They are every
	 * tile key the hub works out rather than passes through, so the hub's own
	 * tile and a tile of an item's class read one mapping: the id as itemId, and
	 * the pack's span, the cells the tile spans and the size its face draws at.
	 */
	tileFlags(item, index) {
		const id = this.itemId(item);
		const span = this.packedSpans()[index] ?? tileSpanFor(this.ownCells(item));
		const cycle = this.sizeCycle(item);
		return {
			itemId: id,
			size: span.size,
			spanColumns: span.columns,
			spanRows: span.rows,
			pinned: item?.pinned === true,
			expanded: id !== '' && id === this.state.expanded,
			lit: id !== '' && id === this.state.litTile,
			tabStop: id !== '' && id === this.tabStopId(),
			editing: this.state.editing === true,
			grabbed: id !== '' && (id === this.dragTileId || this.keyGrab?.holds(id) === true),
			resizable: cycle.length > 1,
			resizeAxes: this.resizeAxes(item, cycle),
			dragResize: this.state.dragResize !== false,
			glideHover: true,
			words: this.state.words,
			turnTransition: this.turnFor(item),
			flowBorder: this.flowFor(item),
			scrim: this.scrimFor(item),
			scrollShadow: this.scrollShadowFor(item),
			outerCorners: this.state.roundEdges === true ? span.corners.join(' ') : '',
		};
	}
	// A tile's flowing border: its own, else the hub's.
	flowFor(item) {
		return item?.flowBorder ?? this.state.flowBorder;
	}
	// A tile's scrim: its own, else the hub's. The tile reads a name it does not know as gradient.
	scrimFor(item) {
		return item?.scrim || this.state.scrim;
	}
	// Whether a tile's scrolling content shades its ends: its own scrollShadow, else the hub's.
	scrollShadowFor(item) {
		return item?.scrollShadow ?? this.state.scrollShadow;
	}
	/**
	 * One tile: the hub's own, which forwards the page's tile-<id> slot into its
	 * face, or one of the class the item names, which extends it and takes the
	 * row as its state. An element made here cannot hold the hub's slot, so a
	 * tile of an item's class takes its content from the item.
	 * @param {object} row - The tile item with the hub's flags.
	 * @returns {object} The row partial, or the tile element.
	 */
	tileRow(row) {
		const TileClass = row.tile;
		if (UIMetroTile.extensionTag(TileClass) !== '') {
			return new TileClass(row);
		}
		return this.partial`<ui-metro-tile
			.state.itemId=${row.itemId} .state.label=${row.label} .state.size=${row.size} .state.variant=${row.variant} .state.style=${row.style}
			.state.hue=${row.hue} .state.labelColor=${row.labelColor} .state.icon=${row.icon} .state.image=${row.image} .state.scrim=${row.scrim} .state.description=${row.description}
			.state.figure=${row.figure} .state.unit=${row.unit} .state.caption=${row.caption} .state.badge=${row.badge}
			.state.status=${row.status} .state.meter=${row.meter} .state.faces=${row.faces} .state.turnTransition=${row.turnTransition} .state.scroll=${row.scroll} .state.scrollShadow=${row.scrollShadow} .state.bleed=${row.bleed}
			.state.href=${row.href} .state.target=${row.target} .state.action=${row.action} .state.disabled=${row.disabled} .state.busy=${row.busy} .state.pressable=${row.pressable}
			.state.content=${row.content} .state.contentState=${row.contentState} .state.spanColumns=${row.spanColumns} .state.spanRows=${row.spanRows}
			.state.expand=${row.expand} .state.expanded=${row.expanded}
			.state.backdrop=${row.backdrop} .state.backdropState=${row.backdropState} .state.trend=${row.trend} .state.backdropFade=${row.backdropFade} .state.actions=${row.actions}
			.state.lit=${row.lit} .state.tabStop=${row.tabStop} .state.editing=${row.editing} .state.grabbed=${row.grabbed} .state.pinned=${row.pinned}
			.state.resizable=${row.resizable} .state.resizeAxes=${row.resizeAxes} .state.dragResize=${row.dragResize} .state.glideHover=${row.glideHover} .state.words=${row.words} .state.flowBorder=${row.flowBorder} .state.outerCorners=${row.outerCorners}>
			<slot name=${`tile-${row.id ?? ''}`} slot="content"></slot>
		</ui-metro-tile>`;
	}
	/*
	 * The tile for an id, of the hub's class or an item's own, or null. A tile
	 * the hub knows answers at once while it is connected and keeps its id; any
	 * other read indexes the hub's tiles, its direct children, once.
	 */
	tileFor(id) {
		if (id === '' || id == null) {
			return null;
		}
		const known = this.tilesById.get(id);
		if (known?.isConnected && known.state.itemId === id) {
			return known;
		}
		this.indexTiles();
		return this.tilesById.get(id) ?? null;
	}
	indexTiles() {
		this.tilesById.clear();
		const children = this.getChildren();
		const count = children.length;
		for (let index = 0; index < count; index++) {
			const child = children[index];
			if (UIMetroTile.is(child) && child.state.itemId !== '') {
				this.tilesById.set(child.state.itemId, child);
			}
		}
	}
	// The shown tiles' components, in grid order.
	shownTiles() {
		const items = this.shownItems();
		const tiles = [];
		const count = items.length;
		for (let index = 0; index < count; index++) {
			const tile = this.tileFor(this.itemId(items[index]));
			if (tile) {
				tiles.push(tile);
			}
		}
		return tiles;
	}
	// The sides a sweep reads: the start edge is on the right under rtl.
	sweepOptions() {
		return {
			rtl: inlineIsRtl(this),
		};
	}
	// The tiles play their entrance: the hub's first showing. A sweep already under way plays its own.
	enterTiles() {
		if (this.sweepTarget !== '') {
			return Promise.resolve();
		}
		const token = this.motionToken + 1;
		this.motionToken = token;
		this.holdRing();
		return this.arriveTiles(token, this.state.intro);
	}
	/*
	 * The shown tiles play in, and the ring lands once they settle, unless a
	 * newer motion took over meanwhile.
	 */
	async arriveTiles(token, kind) {
		const tiles = this.shownTiles();
		if (kind === 'none' || tiles.length === 0 || !this.refs.stage) {
			stopTileMotion(tiles);
		} else {
			await playTileIntro(tiles, this.refs.stage, kind, this.sweepOptions());
		}
		if (token !== this.motionToken) {
			return;
		}
		this.sweepTarget = '';
		this.releaseRing();
	}
	// The observer of current: the page, or a pick, moved it.
	showCurrent() {
		return this.sweepTo(this.knownPivot(this.state.current), null);
	}
	/*
	 * Which way the tiles travel to show a pivot: toward the start (-1) for a
	 * pivot further along than the one on its way in, toward the end (1) for
	 * one before it.
	 */
	sweepToward(next) {
		const ids = this.pivotIds();
		return ids.indexOf(next) < ids.indexOf(this.sweepTarget || this.shownPivot()) ? 1 : -1;
	}
	/*
	 * Another pivot's tiles take the stage. The tiles on show sweep out toward
	 * the side the pivots move to, the new pivot's tiles swap in and sweep in
	 * from the other side, the leading column first. A pick made while the
	 * tiles leave swaps at once; one made while they arrive sweeps them out
	 * from where they are. The keys land right after the swap, before the new
	 * tiles are measured, so the entry tile is focused and scrolled to first.
	 * A tile in hand goes back where it was before its pivot leaves.
	 */
	async sweepTo(next, landing) {
		if (next === '' || next === (this.sweepTarget || this.shownPivot())) {
			return;
		}
		this.tileDrag?.cancel();
		this.keyGrab?.cancel();
		const token = this.motionToken + 1;
		this.motionToken = token;
		const toward = this.sweepToward(next);
		this.sweepTarget = next;
		this.holdRing();
		if (!this.sweepingOut) {
			this.sweepingOut = true;
			await playTileOutro(this.shownTiles(), this.refs.stage ?? this, toward < 0 ? 'sweep-to-start' : 'sweep-to-end', this.sweepOptions());
			if (token !== this.motionToken) {
				return;
			}
		}
		this.sweepingOut = false;
		this.swapShown(next);
		this.landKeys(landing ?? this.keysLanding);
		this.keysLanding = null;
		await this.arriveTiles(token, toward < 0 ? 'sweep-from-end' : 'sweep-from-start');
	}
	/*
	 * Where the keys land once a pivot's tiles have swapped in: after a
	 * crossing, the tile nearest the edge it entered from, in the row it left;
	 * after a page key, the first tile. A pick by pointer lands nowhere, and a
	 * swipe back opens the stage at its end with no tile focused.
	 */
	landKeys(landing) {
		if (!landing) {
			return;
		}
		if (landing.edge) {
			this.refs.stage?.scrollToEdge?.(landing.edge, 'inline', 'instant');
			return;
		}
		if (landing.band) {
			this.focusEntry(landing.band, landing.stepX);
			return;
		}
		this.focusTile(this.edgeTile(false), 'instant');
	}
	/*
	 * The tiles on show give way to the next pivot's, a held outro with them.
	 * The new pivot opens at its start, and its first tile takes the Tab stop.
	 */
	swapShown(next) {
		stopTileMotion(this.shownTiles());
		// An open tile left with its pivot's tiles, so it closes as they go.
		this.closeTile();
		this.moveKeys('');
		this.state.shown = next;
		this.list('tiles')?.refreshView();
		this.reapplyTiles();
		this.refs.stage?.scrollToEdge?.(-1, 'inline', 'instant');
	}
	/**
	 * Show a pivot, as a pick does: the hub writes current, sweeps to it and
	 * reports it at once.
	 * @param {string} id - The pivot id.
	 * @param {object|null} [landing] - Where the keys land once the pivot's tiles are in: { band, stepX } after a crossing, { band: null } for the first tile, { edge: 1 } for the stage's end after a swipe back.
	 * @returns {boolean} Whether the pivot changed.
	 */
	pickPivot(id, landing) {
		const next = this.knownPivot(id);
		if (next === '' || next === this.currentPivot()) {
			return false;
		}
		this.state.current = next;
		this.sweepTo(next, landing ?? null);
		this.emit('metro:pivot', {
			id: next,
			index: this.pivotIds().indexOf(next),
		});
		return true;
	}
	handlePivotChange(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (id) {
			this.pickPivot(id);
		}
	}
	// The pivot one step from the one picked last, so quick presses keep going; '' at either end.
	pivotBeside(delta) {
		const ids = this.pivotIds();
		const index = ids.indexOf(this.currentPivot());
		return ids[index + delta] ?? '';
	}
	/**
	 * Glide the ring onto a tile and lift it. A disabled tile is never lit, and
	 * while the tiles move the ring waits: the follower keeps the tile, and the
	 * ring lands on it once they settle. While a tile is open it stays off.
	 * @param {UIMetroTile} item - The tile.
	 * @returns {void}
	 */
	lightItem(item) {
		if (this.ringHeld || this.hasExpanded() || !item?.controlElement?.() || item.state.disabled === true) {
			return;
		}
		this.ringGlide.light(this.refs.ring, item, [this.refs.grid]);
		this.state.litTile = item.state.itemId;
	}
	hidePill() {
		this.ringGlide.hide();
		this.glideFollow.reset();
		this.state.litTile = '';
	}
	// The ring leaves with the tiles it sat on and waits while they move.
	holdRing() {
		this.ringHeld = true;
		this.ringGlide.hide();
		this.state.litTile = '';
	}
	// The ring stays off a tile in hand: the tile's own lift marks it until it is let go.
	releaseRing() {
		if (this.tileDrag?.active || this.keyGrab?.active()) {
			return;
		}
		this.ringHeld = false;
		this.glideFollow.relight();
	}
	tileHolders() {
		return [this.refs.grid];
	}
	/*
	 * The stage's grab pan takes the pointer once a press becomes a drag and
	 * gives it back when the drag ends. That capture is inside the scroll
	 * area's own tree, so it reaches the hub retargeted to the stage; one that
	 * a tile's content takes keeps its own target.
	 */
	handleStageCapture(domEvent) {
		if (domEvent.target === this.refs.stage) {
			this.state.panning = domEvent.type === 'gotpointercapture';
			// The pan holds the pointer, so its release never reaches the plane: a tilted press lets go of its lean here.
			this.releaseTilt();
		}
	}
	handlePointerOver(domEvent) {
		this.followPointer(this.glideFollow.pointerOver(domEvent, this.tileHolders()));
	}
	handlePointerMove(domEvent) {
		this.followPointer(this.glideFollow.pointerMove(domEvent, this.tileHolders()));
	}
	/*
	 * One history for the keys and the pointer: a tile the pointer takes, by
	 * moving onto it, takes the keys and the Tab stop too, so the ring stays on
	 * it when the pointer leaves the hub and the next key acts from there. Focus
	 * on a tile's face moves with them, with no scroll, since the tile is under
	 * the pointer; focus off the tiles stays where it is. Keys inside a tile's
	 * content keep their place, as do a tile in hand, a drag, and a surface
	 * open in the tile the keys hold, so the way to a popover never closes it.
	 * While a tile is open as a panel the pointer takes nothing, so it never
	 * draws focus out of the panel.
	 */
	followPointer(tile) {
		const id = tile?.state?.itemId;
		if (!id || id === this.state.keyTile || tile.state.disabled === true || this.keysAt === 'content' || this.hasExpanded()) {
			return;
		}
		if (this.tileDrag?.active || this.keyGrab?.active() || this.holdsSurface(this.state.keyTile)) {
			return;
		}
		this.moveKeys(id);
		if (this.keysAt === 'face') {
			tile.focus(FOCUS_IN_PLACE);
		}
	}
	// Whether a surface opened inside a tile is still open: a popover, a floating panel, a hover card.
	holdsSurface(id) {
		const tile = this.tileFor(id);
		return tile !== null && layersWithin(tile).length > 0;
	}
	handlePointerLeave() {
		this.glideFollow.pointerLeave();
		this.releaseTilt();
	}
	// A tile that takes focus, by the keys or a press, holds the Tab stop from then on.
	handleFocusIn(domEvent) {
		const item = this.glideFollow.itemFromEvent(domEvent, this.tileHolders());
		this.keysAt = '';
		if (item?.state?.itemId) {
			this.keysAt = domEvent.composedPath()[0] === item.controlElement?.() ? 'face' : 'content';
			this.moveKeys(item.state.itemId);
		}
		this.glideFollow.focusIn(domEvent, this.tileHolders());
	}
	/*
	 * The one way the tile the keys hold changes: the arrows, a press, Tab, the
	 * pointer or a pivot that swaps in. The tile they leave goes first: its
	 * overlays close and it emits metro-tile:leave before the next tile takes
	 * focus, so a surface that hands focus back as it closes never pulls the
	 * keys back. '' leaves the tile and holds none.
	 */
	moveKeys(id) {
		const previous = this.state.keyTile;
		if (id === previous) {
			return;
		}
		this.tileFor(previous)?.leave();
		this.state.keyTile = id;
		this.tileFor(id)?.enter();
	}
	// The reader reached a tile, or left one: reported with the raw tile item, as a press is.
	handleTileEnter(domEvent) {
		this.reportTile(domEvent, 'metro:enter');
	}
	handleTileLeave(domEvent) {
		this.reportTile(domEvent, 'metro:leave');
	}
	reportTile(domEvent, eventName) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return;
		}
		domEvent.stopPropagation();
		this.emit(eventName, this.tileReport(id));
	}
	/*
	 * Focus that leaves the tiles for somewhere else lets go of a tile in hand,
	 * as Escape would. A tile the list moves loses focus with no event, so a
	 * move never lets go of it.
	 */
	handleFocusOut(domEvent) {
		this.glideFollow.focusOut(domEvent, this.refs.plane);
		const next = domEvent.relatedTarget;
		if (!next || !this.refs.plane?.contains(next)) {
			this.keysAt = '';
		}
		if (next && this.keyGrab?.active() && !this.refs.plane?.contains(next)) {
			this.keyGrab.cancel();
		}
	}
	/*
	 * Where a tile is laid out in the grid, free of any transform: its offsets,
	 * which a lift, a press, an entrance, a glide or a drag does not move.
	 */
	tileBox(tile) {
		const width = tile.offsetWidth;
		const height = tile.offsetHeight;
		return {
			left: tile.offsetLeft,
			top: tile.offsetTop,
			right: tile.offsetLeft + width,
			bottom: tile.offsetTop + height,
			width,
			height,
		};
	}
	/**
	 * Move focus to a tile, give it the Tab stop, and bring it into view along
	 * the strip.
	 * @param {UIMetroTile} tile - The tile.
	 * @param {string} [behavior] - 'smooth' or 'instant'. A landing after a swap is instant, so the new tiles are measured where they rest.
	 * @returns {void}
	 */
	focusTile(tile, behavior) {
		if (!tile) {
			return;
		}
		this.moveKeys(tile.state.itemId);
		tile.focus(FOCUS_IN_PLACE);
		this.refs.stage?.scrollToItem?.(tile, this.focusAlign(), behavior);
	}
	// The first or the last tile a press can reach, read from the tiles in grid order.
	edgeTile(fromEnd) {
		const items = this.shownItems();
		const count = items.length;
		for (let step = 0; step < count; step++) {
			const item = items[fromEnd ? count - 1 - step : step];
			if (this.isWalkable(item)) {
				return this.tileFor(this.itemId(item));
			}
		}
		return null;
	}
	/**
	 * Where a tile sits in the pack, in grid units (CELL_UNITS). The key walk
	 * reads these boxes, never the page. Right to left, the columns run from
	 * the right, so the box is mirrored and an arrow keeps its side on screen.
	 * @param {string} id - The tile's id.
	 * @param {boolean} rtl - Whether the hub runs right to left.
	 * @returns {{left:number,right:number,top:number,bottom:number}|null} The box, or null for a tile the pack does not show.
	 */
	tilePlace(id, rtl) {
		this.packedSpans();
		const cell = this.packed?.places.get(id);
		if (!cell) {
			return null;
		}
		const column = rtl ? this.packed.columns - cell.column - cell.columns : cell.column;
		const leftEdge = column * CELL_UNITS;
		const topEdge = cell.row * CELL_UNITS;
		return {
			left: leftEdge,
			right: leftEdge + (cell.columns * CELL_UNITS) - 1,
			top: topEdge,
			bottom: topEdge + (cell.rows * CELL_UNITS) - 1,
		};
	}
	/*
	 * The shown tiles in grid order and the box of each a key can reach: the
	 * tile the walk leaves and a disabled tile take no part.
	 */
	walkBoxes(leaving, rtl) {
		const items = this.shownItems();
		const boxes = [];
		const count = items.length;
		for (let index = 0; index < count; index++) {
			const item = items[index];
			const id = this.itemId(item);
			boxes.push(id === leaving || !this.isWalkable(item) ? null : this.tilePlace(id, rtl));
		}
		return {
			items,
			boxes,
		};
	}
	/**
	 * The tile an arrow reaches from another: the nearest on that side
	 * (spatialStep), among the tiles a press can reach. Of two that lie as
	 * near, the earlier in grid order wins.
	 * @param {UIMetroTile} from - The tile the key came from.
	 * @param {number} stepX - 1, -1 or 0.
	 * @param {number} stepY - 1, -1 or 0.
	 * @returns {UIMetroTile|null} The tile, or null with nothing on that side.
	 */
	tileOnSide(from, stepX, stepY) {
		const rtl = inlineIsRtl(this);
		const id = from.state.itemId;
		const fromBox = this.tilePlace(id, rtl);
		if (!fromBox) {
			return null;
		}
		const walk = this.walkBoxes(id, rtl);
		const nearest = nearestOnSide(fromBox, walk.boxes, stepX, stepY);
		return nearest < 0 ? null : this.tileFor(this.itemId(walk.items[nearest]));
	}
	/*
	 * Left or Right with nothing on that side crosses into the pivot beside, at
	 * the tile nearest the edge it enters from, in the rows the key left.
	 */
	crossPivot(from, stepX) {
		const pivot = this.pivotBeside(stepX);
		if (pivot === '') {
			return false;
		}
		return this.pickPivot(pivot, {
			band: this.tilePlace(from.state.itemId, inlineIsRtl(this)),
			stepX,
		});
	}
	/*
	 * The landing of a crossing: the new pivot has packed, so the entry is
	 * found from a box at its edge, in the rows the key left: the start edge
	 * going right, the end going left.
	 */
	focusEntry(band, stepX) {
		const walk = this.walkBoxes('', inlineIsRtl(this));
		if (walk.items.length === 0) {
			return;
		}
		const edge = stepX > 0 ? 0 : (this.packed?.columns ?? 0) * CELL_UNITS;
		const from = {
			left: edge,
			right: edge,
			top: band.top,
			bottom: band.bottom,
		};
		const nearest = nearestOnSide(from, walk.boxes, stepX, 0);
		this.focusTile(nearest < 0 ? this.edgeTile(stepX < 0) : this.tileFor(this.itemId(walk.items[nearest])), 'instant');
	}
	/*
	 * PageUp and PageDown change the pivot and land on its first tile; Home and
	 * End reach the first and last tile of the pivot on show.
	 */
	pageKey(key) {
		const pivot = this.pivotBeside(key === 'PageDown' ? 1 : -1);
		if (pivot === '') {
			return false;
		}
		return this.pickPivot(pivot, FIRST_TILE_LANDING);
	}
	/*
	 * ArrowDown on the pivots reaches the tiles, at the tile that holds the Tab
	 * stop. While the tiles on show sweep out they are about to leave, so the
	 * keys land on the first tile of the pivot on its way in once it swaps in.
	 * Any other key on the pivots takes that landing back.
	 */
	handlePivotKey(domEvent) {
		this.keysLanding = null;
		if (domEvent.key !== 'ArrowDown' || domEvent.defaultPrevented || domEvent.altKey || domEvent.ctrlKey || domEvent.metaKey || domEvent.shiftKey) {
			return;
		}
		if (this.sweepingOut) {
			this.keysLanding = FIRST_TILE_LANDING;
			domEvent.preventDefault();
			return;
		}
		const tile = this.tileFor(this.tabStopId());
		if (tile) {
			domEvent.preventDefault();
			this.focusTile(tile);
		}
	}
	// ArrowUp past the top row reaches the pivots, on the pivot on show. A hub of one pivot shows none, and the key stays where it is.
	focusPivots() {
		if (this.hidePivots()) {
			return false;
		}
		this.refs.pivots?.focus();
		return true;
	}
	/*
	 * While the keys are on the pivots the words they can move to brighten, and
	 * a text strip brings its bar in under the word on show, the way the ring
	 * marks a tile the keys reach. A pointer press focuses a pivot without it,
	 * and an arrow of the strip's own is not a pivot.
	 */
	handlePivotFocus(domEvent) {
		const keys = domEvent.type === 'focusin' && domEvent.composedPath()[0]?.matches?.('[role="tab"]:focus-visible') === true;
		if (keys !== this.state.pivotKeys) {
			this.state.pivotKeys = keys;
		}
	}
	handleKey(domEvent) {
		if (domEvent.defaultPrevented || domEvent.altKey || domEvent.ctrlKey || domEvent.metaKey) {
			return;
		}
		if (this.resizeSession && domEvent.key === 'Escape') {
			domEvent.preventDefault();
			this.settleResize(this.resizeSession, null);
			return;
		}
		const from = this.glideFollow.itemFromEvent(domEvent, this.tileHolders());
		if (!from || domEvent.composedPath()[0] !== from.controlElement()) {
			return;
		}
		if (this.state.editing === true && this.grabKey(domEvent, from)) {
			domEvent.preventDefault();
			return;
		}
		const key = domEvent.key;
		const step = ARROW_STEPS.get(key);
		let handled = false;
		if (this.sweepingOut && key !== 'PageUp' && key !== 'PageDown') {
			// The tiles on show are leaving, so a walk among them is dropped; a page key still picks again.
			handled = Boolean(step) || key === 'Home' || key === 'End';
		} else if (step) {
			/*
			 * An arrow on a tile is the hub's walk. With nothing that way the focus
			 * stays where it is, and the key never scrolls the page around the hub.
			 */
			handled = true;
			const target = this.tileOnSide(from, step[0], step[1]);
			if (target) {
				this.focusTile(target);
			} else if (step[0] !== 0) {
				this.crossPivot(from, step[0]);
			} else if (step[1] < 0) {
				this.focusPivots();
			}
		} else if (key === 'Home' || key === 'End') {
			this.focusTile(this.edgeTile(key === 'End'));
			handled = true;
		} else if (key === 'PageUp' || key === 'PageDown') {
			handled = this.pageKey(key);
		}
		if (handled) {
			domEvent.preventDefault();
		}
	}
	/*
	 * A tile's press, reported with the raw tile item, so the page reads every
	 * field it set, its pivot and its size included.
	 */
	handleTileSelect(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		domEvent.stopPropagation();
		// A press on another tile closes the open one, then goes on as that press; a tile that opens as a panel opens.
		this.closeTile();
		if (this.openTile(data.id)) {
			return;
		}
		this.emit('metro:select', {
			...this.tileReport(data.id),
			action: data.action,
			href: data.href,
		});
	}
	// A press on one of a tile's actions, reported with the action's id and the raw tile item.
	handleTileAction(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		domEvent.stopPropagation();
		this.emit('metro:action', {
			...this.tileReport(data.id),
			action: data.action,
		});
	}
	// What a tile's report tells the page of its tile: the id, its pivot and the raw item.
	tileReport(id) {
		const item = unwrapBoardItem(findItem(this.state.tiles, id));
		return {
			id,
			pivot: this.pivotOf(item),
			item,
		};
	}
	// ── Expand ───────────────────────────────────────────────────────────
	/**
	 * Open a tile whose item names expand into its panel, closing the one open.
	 * The tile grows to its panel's box (expand.span, four columns by every row
	 * when it names none) around its own middle, the tiles on both sides glide
	 * aside (those before it as far as the stage can scroll), and the panel's
	 * content takes focus. Reported as metro:expand. Nothing opens while the hub
	 * customizes, nor a tile that is disabled, leaving or off the pivot on show.
	 * @param {string} id - The tile id.
	 * @returns {boolean} Whether the tile opened.
	 */
	openTile(id) {
		const key = String(id ?? '');
		if (key === this.state.expanded || !this.canExpand(findItem(this.state.tiles, key), key)) {
			return false;
		}
		this.closeTile();
		this.state.expanded = key;
		this.emit('metro:expand', {
			...this.tileReport(key),
			expanded: true,
		});
		return true;
	}
	/**
	 * Close the open tile: it shrinks back to its own box, the tiles glide back,
	 * and focus inside its panel returns to its face. Reported as metro:expand.
	 * @returns {boolean} Whether a tile was open.
	 */
	closeTile() {
		const id = this.state.expanded;
		if (id === '') {
			return false;
		}
		this.state.expanded = '';
		this.emit('metro:expand', {
			...this.tileReport(id),
			expanded: false,
		});
		return true;
	}
	canExpand(item, id) {
		if (panelContent(item?.expand) === null || this.state.editing === true) {
			return false;
		}
		return item.disabled !== true && !this.leaving.has(id) && this.inShownPivot(item);
	}
	// The box an open tile takes: its expand's span, else four columns by every row, cut to the grid.
	expandCells(item) {
		const span = item?.expand?.span;
		return this.spanCells({
			columns: span?.columns ?? WIDE_COLUMNS,
			rows: span?.rows ?? this.rowCount(),
		});
	}
	hasExpanded() {
		return this.state.expanded !== '';
	}
	// The open tile's close disc or Escape asks; a tile that is not the open one asks nothing.
	handleTileClose(domEvent) {
		domEvent.stopPropagation();
		if (domEvent.detail?.data?.id === this.state.expanded) {
			this.closeTile();
		}
	}
	/*
	 * Once the relayout's frame has laid the tiles out after expanded changed:
	 * an open tile takes the keys and its panel takes focus, then, once its
	 * growth settles, the stage keeps it in view. A tile that closes with focus
	 * in it gives focus back to its face, which the stage keeps in view too.
	 * The ring stays off while a tile is open.
	 */
	async syncExpanded(next, previous) {
		const before = previous ? this.tileFor(previous) : null;
		const refocus = before !== null && this.holdsFocus(before);
		if (next !== '') {
			this.hidePill();
		}
		await this.nextFrame();
		if (!this.isConnected || this.state.expanded !== next) {
			return;
		}
		const tile = next === '' ? before : this.tileFor(next);
		if (!tile?.isConnected || (next === '' && !refocus)) {
			return;
		}
		this.moveKeys(tile.state.itemId);
		if (next === '') {
			tile.focus(FOCUS_IN_PLACE);
		} else {
			tile.enterPanel();
		}
		await this.settleAnimations(tile);
		if (this.state.expanded === next) {
			this.refs.stage?.scrollToItem?.(tile, 'nearest', 'smooth');
		}
	}
	/*
	 * Focus is in the tile, or nowhere: a press on the panel's ground or a close
	 * from a script leaves the page holding none. The focused node is walked up
	 * the flat tree, because :focus-within stops at a panel on the whole screen:
	 * the tile around it never matches.
	 */
	holdsFocus(tile) {
		const active = deepestActiveElement();
		return !active || active === globalThis.document?.body || containsDeep(tile, active);
	}
	// ── Customize ────────────────────────────────────────────────────────
	words() {
		return mergeWords(METRO_WORDS, this.state.words);
	}
	announce(text) {
		this.state.announcement = text;
	}
	cancelWords() {
		return this.words().cancelled;
	}
	// The name a sentence gives a tile: its label, or its id.
	tileName(item) {
		return String(item?.label || this.itemId(item));
	}
	pivotEntry(id) {
		const pivots = isArray(this.state.pivots) ? this.state.pivots : [];
		const count = pivots.length;
		for (let index = 0; index < count; index++) {
			if (String(pivots[index]?.id) === id) {
				return pivots[index];
			}
		}
		return null;
	}
	// The name a sentence gives a pivot: its label, its id, or the hub's name when it has no pivots.
	pivotName(id) {
		return String(this.pivotEntry(id)?.label || id || this.state.heading || this.words().tiles);
	}
	// A tile's index among all the tiles, or -1.
	sourceIndex(id) {
		const tiles = isArray(this.state.tiles) ? this.state.tiles : [];
		const count = tiles.length;
		for (let index = 0; index < count; index++) {
			if (this.itemId(tiles[index]) === id) {
				return index;
			}
		}
		return -1;
	}
	/**
	 * Where a tile sits among its pivot's tiles.
	 * @param {string} id - The tile id.
	 * @returns {number} Its place from 0, or -1 when no tile has the id.
	 */
	placeOf(id) {
		const tiles = isArray(this.state.tiles) ? this.state.tiles : [];
		const at = this.sourceIndex(id);
		if (at < 0) {
			return -1;
		}
		const pivot = this.pivotOf(tiles[at]);
		let place = 0;
		for (let index = 0; index < at; index++) {
			if (this.pivotOf(tiles[index]) === pivot) {
				place++;
			}
		}
		return place;
	}
	// How many tiles a pivot holds besides one.
	othersIn(pivot, id) {
		const tiles = isArray(this.state.tiles) ? this.state.tiles : [];
		let others = 0;
		const count = tiles.length;
		for (let index = 0; index < count; index++) {
			if (this.pivotOf(tiles[index]) === pivot && this.itemId(tiles[index]) !== id) {
				others++;
			}
		}
		return others;
	}
	// The tiles as a move finds them, and the pivot its tile names, to put back if the move is let go.
	takeOrigin(id) {
		const tiles = this.state.tiles;
		return {
			list: unwrapBoardItem(tiles),
			items: copyRawItems(tiles),
			id,
			pivot: unwrapBoardItem(findItem(tiles, id))?.pivot,
		};
	}
	/*
	 * Put the tiles back the way a move found them: their order, and the pivot
	 * the moved tile named. Tiles the page has handed over since are left alone.
	 */
	putOrigin(before) {
		const tiles = this.state.tiles;
		if (!before || unwrapBoardItem(tiles) !== before.list) {
			return false;
		}
		const item = findItem(tiles, before.id);
		const repivot = Boolean(item) && item.pivot !== before.pivot;
		if (!repivot && sameItems(tiles, before.items)) {
			return false;
		}
		this.firstRects ??= captureRects(this.flipTiles());
		replaceItems(tiles, before.items);
		if (repivot) {
			findItem(tiles, before.id).pivot = before.pivot;
		}
		this.stateBus?.notify('tiles');
		queueMicrotask(this.flipTick);
		return true;
	}
	/**
	 * A pivot's raw tiles in order, with the tile `id` among them: at its place
	 * when it shows there, else after the last, where a tile carried in from
	 * another pivot starts.
	 * @param {string} pivot - The pivot.
	 * @param {string} id - The tile id.
	 * @returns {{items: Array<object>, from: number}} The tiles, and the tile's index among them, -1 when no tile has the id.
	 */
	pivotOrder(pivot, id) {
		const tiles = isArray(this.state.tiles) ? this.state.tiles : [];
		const items = [];
		let from = -1;
		let carried = null;
		const count = tiles.length;
		for (let index = 0; index < count; index++) {
			const item = unwrapBoardItem(tiles[index]);
			const inPivot = this.pivotOf(item) === pivot;
			if (this.itemId(item) === id) {
				if (!inPivot) {
					carried = item;
					continue;
				}
				from = items.length;
			}
			if (inPivot) {
				items.push(item);
			}
		}
		if (carried) {
			from = items.length;
			items.push(carried);
		}
		return {
			items,
			from,
		};
	}
	/**
	 * The tiles with a pivot's slots filled from its tiles in a new order.
	 * Every other pivot's tiles keep their slots, so a tile the pointer carries
	 * lands on the slot of the tile it was aimed at. A tile carried in from
	 * another pivot leaves its old slot and takes one after the pivot's last.
	 * @param {string} pivot - The pivot.
	 * @param {string} id - The tile that moves.
	 * @param {Array<object>} placed - The pivot's raw tiles in their new order, that tile among them.
	 * @returns {Array<object>} The raw tiles.
	 */
	tilesWithPivotOrder(pivot, id, placed) {
		const tiles = isArray(this.state.tiles) ? this.state.tiles : [];
		const next = [];
		let cursor = 0;
		let end = -1;
		const count = tiles.length;
		for (let index = 0; index < count; index++) {
			const item = unwrapBoardItem(tiles[index]);
			if (this.pivotOf(item) === pivot) {
				next.push(placed[cursor]);
				cursor++;
				end = next.length;
			} else if (this.itemId(item) !== id) {
				next.push(item);
			}
		}
		if (cursor < placed.length) {
			next.splice(end < 0 ? next.length : end, 0, placed[cursor]);
		}
		return next;
	}
	/**
	 * Write a tile's aim into the tiles, in place: it takes the index-th place
	 * of the pivot it is aimed at, and that pivot. A pinned tile there holds
	 * its place, the free tiles flowing around it, and an aim at a pinned
	 * place lands in the next free one. The tiles that make room glide there
	 * once the list has moved them.
	 * @param {string} id - The tile id.
	 * @param {string} pivot - The pivot it is aimed at.
	 * @param {number} index - Its place in that pivot, from 0.
	 * @returns {boolean} Whether anything moved.
	 */
	aimTile(id, pivot, index) {
		const tiles = this.state.tiles;
		const order = this.pivotOrder(pivot, id);
		if (order.from < 0) {
			return false;
		}
		const item = order.items[order.from];
		const moved = orderAroundHeld(order.items, order.from, clamp(index, 0, order.items.length - 1), tileHoldsPlace);
		const next = this.tilesWithPivotOrder(pivot, id, moved ? moved.order : order.items);
		const repivot = this.pivotOf(item) !== pivot;
		if (!repivot && sameItems(tiles, next)) {
			return false;
		}
		this.firstRects ??= captureRects(this.flipTiles());
		replaceItems(tiles, next);
		if (repivot) {
			findItem(tiles, id).pivot = pivot;
		}
		this.stateBus?.notify('tiles');
		queueMicrotask(this.flipTick);
		return true;
	}
	/**
	 * Report a finished move, when the tile landed somewhere new: metro:move,
	 * then metro:layout.
	 * @param {object} item - The raw tile item.
	 * @param {string} fromPivot - The pivot it started in.
	 * @param {number} fromIndex - Its place there.
	 * @returns {boolean} Whether it moved.
	 */
	reportMove(item, fromPivot, fromIndex) {
		const id = this.itemId(item);
		const pivot = this.pivotOf(item);
		const index = this.placeOf(id);
		if (pivot === fromPivot && index === fromIndex) {
			return false;
		}
		this.emit('metro:move', {
			id,
			pivot,
			index,
			fromPivot,
			fromIndex,
			item,
		});
		this.emitLayout();
		return true;
	}
	// The layout a page keeps: every tile in order, with the pivot it shows in, its size, its span (null without one) and whether it is pinned.
	emitLayout() {
		const tiles = isArray(this.state.tiles) ? this.state.tiles : [];
		const layout = [];
		const count = tiles.length;
		for (let index = 0; index < count; index++) {
			const item = tiles[index];
			layout.push({
				id: this.itemId(item),
				pivot: this.pivotOf(item),
				size: tileSizeName(item?.size),
				span: isPlainObject(item?.span) ? this.spanCells(item.span) : null,
				pinned: tileHoldsPlace(item),
			});
		}
		this.emit('metro:layout', {
			tiles: layout,
		});
	}
	// The tiles a move glides: every shown tile but the one the pointer carries, which follows the pointer.
	flipTiles() {
		const tiles = this.shownTiles();
		if (this.dragTileId === '') {
			return tiles;
		}
		const moving = [];
		const count = tiles.length;
		for (let index = 0; index < count; index++) {
			if (tiles[index].state.itemId !== this.dragTileId) {
				moving.push(tiles[index]);
			}
		}
		return moving;
	}
	/*
	 * The microtask after a write, once the list has laid the tiles out anew:
	 * the tiles that moved glide from where they stood, the tile the keys hold
	 * takes focus, its pivot coming with it when a cancel took it home, and the
	 * ring comes back once a move is over.
	 */
	applyTileFlip() {
		const first = this.firstRects;
		const focusId = this.focusAfter;
		const relight = this.relightAfter;
		this.firstRects = null;
		this.focusAfter = '';
		this.relightAfter = false;
		if (!this.isConnected) {
			return;
		}
		const item = focusId === '' ? null : findItem(this.state.tiles, focusId);
		if (item && this.pivotOf(item) !== this.shownPivot()) {
			this.showPivotNow(this.pivotOf(item));
		}
		if (first) {
			playFlip(this.flipTiles(), first);
		}
		if (item) {
			this.focusTile(this.tileFor(focusId));
		}
		if (relight) {
			this.releaseRing();
		}
	}
	// Done lets go of a tile in hand, as Escape would. Customize closes an open tile.
	syncEditing() {
		if (this.state.editing !== true) {
			this.tileDrag?.cancel();
			this.keyGrab?.cancel();
			this.cancelResizeDrag();
			return;
		}
		this.closeTile();
	}
	// The open tile closes in the same write as Customize, so one relayout carries both.
	handleCustomize(domEvent) {
		domEvent.stopPropagation();
		if (this.state.editing !== true) {
			this.closeTile();
		}
		this.state.editing = this.state.editing !== true;
		this.emit('metro:edit', {
			editing: this.state.editing,
		});
	}
	hideCustomize() {
		return this.state.editable !== true;
	}
	customizeText() {
		const words = this.words();
		return this.state.editing === true ? words.done : words.customize;
	}
	customizeIcon() {
		return this.state.editing === true ? 'check' : 'layout-grid';
	}
	customizeVariant() {
		return this.state.editing === true ? 'solid' : 'outline';
	}
	// ── Resize ───────────────────────────────────────────────────────────
	handleTileResize(domEvent) {
		domEvent.stopPropagation();
		this.resizeTile(String(domEvent.detail?.data?.id ?? ''));
	}
	/**
	 * Step a tile to its next size. The tiles around it glide to their new
	 * places and the tile grows or shrinks from its old box.
	 * @param {string} id - The tile id.
	 * @returns {Promise<boolean>} Whether the tile changed size.
	 */
	async resizeTile(id) {
		const item = findItem(this.state.tiles, id);
		if (!this.canResize(item, id)) {
			return false;
		}
		const cycle = this.sizeCycle(item);
		return this.applyResize(item, cycle[(stepIndex(cycle, this.ownCells(item)) + 1) % cycle.length]);
	}
	/**
	 * Size a tile to a box of cells, as a drag on Resize or its keys ask: a tile
	 * that names its sizes takes the nearest of them, and any other the box,
	 * cut to the grid. A box it already has changes nothing.
	 * @param {string} id - The tile id.
	 * @param {number} columns - The columns asked for.
	 * @param {number} rows - The rows asked for.
	 * @returns {Promise<boolean>} Whether the tile changed size.
	 */
	async resizeTileTo(id, columns, rows) {
		const item = findItem(this.state.tiles, id);
		if (!this.canResize(item, id)) {
			return false;
		}
		const step = this.stepFor(item, columns, rows);
		const cells = stepCells(step);
		const own = this.ownCells(item);
		if (cells.columns === own.columns && cells.rows === own.rows) {
			return false;
		}
		return this.applyResize(item, step);
	}
	/**
	 * Size a tile a cell more or less across and down, as the arrow keys on its
	 * Resize ask.
	 * @param {string} id - The tile id.
	 * @param {number} columns - Columns to add, or take with a negative count.
	 * @param {number} rows - Rows to add, or take.
	 * @returns {Promise<boolean>} Whether the tile changed size.
	 */
	async resizeTileBy(id, columns, rows) {
		const item = findItem(this.state.tiles, id);
		if (!item) {
			return false;
		}
		const own = this.ownCells(item);
		return this.resizeTileTo(id, own.columns + columns, own.rows + rows);
	}
	// A tile can change size while the hub customizes, it is not leaving, and it has more than one size to take.
	canResize(item, id) {
		return this.state.editing === true && Boolean(item) && !this.leaving.has(id) && this.sizeCycle(item).length > 1;
	}
	// A tile keeps to the sizes it names, its own or its class's or its content's, so its content always has the box it is made for.
	keepsOwnSizes(item) {
		return this.ownSizes(item) !== METRO_TILE_SIZES;
	}
	/*
	 * The axes a drag on a tile's edges can change: both for a tile that takes
	 * any box, else each axis its sizes differ on, so an edge that could give
	 * nothing takes no grip. Resize, at the corner, still sizes it both ways.
	 */
	resizeAxes(item, cycle) {
		if (!this.keepsOwnSizes(item)) {
			return 'both';
		}
		const first = stepCells(cycle[0]);
		let across = false;
		let down = false;
		const count = cycle.length;
		for (let index = 1; index < count; index++) {
			const cells = stepCells(cycle[index]);
			across ||= cells.columns !== first.columns;
			down ||= cells.rows !== first.rows;
		}
		if (across) {
			return down ? 'both' : 'inline';
		}
		return down ? 'block' : 'none';
	}
	/**
	 * The step a box comes to: the nearest of a tile's own sizes, by the axis an
	 * edge drags or by both at the corner, else the box rounded to whole cells
	 * and cut to the grid, named when it is one of the four sizes.
	 * @param {object} item - The tile item.
	 * @param {number} columns - The columns asked for, in cells and parts of one.
	 * @param {number} rows - The rows asked for.
	 * @param {string} [edge] - inline, block, or corner (the default).
	 * @returns {string|{columns:number, rows:number}} A size name or a span.
	 */
	stepFor(item, columns, rows, edge = 'corner') {
		if (this.keepsOwnSizes(item)) {
			return nearestStep(this.sizeCycle(item), {
				columns: clamp(columns, 1, SPAN_COLUMNS_MAX),
				rows: clamp(rows, 1, this.rowCount()),
			}, edge, this.ownCells(item));
		}
		const asked = this.spanCells({
			columns: Math.round(columns),
			rows: Math.round(rows),
		});
		return namedStep(asked, this.rowCount() >= LARGE_ROWS) ?? asked;
	}
	/*
	 * Write a step as the tile's box. A size name is written as the tile's size,
	 * and a span it had steps aside; a span is written as the tile's span, which
	 * wins over its size. The report names the size the face draws at and the
	 * cells it spans.
	 */
	async applyResize(item, step) {
		this.keyGrab.cancel();
		const id = this.itemId(item);
		const own = this.ownCells(item);
		const prior = sizeForCells(own.columns, own.rows);
		const cells = stepCells(step);
		const size = sizeForCells(cells.columns, cells.rows);
		const first = captureRects(this.shownTiles());
		if (isString(step)) {
			item.size = step;
			if (item.span != null) {
				item.span = null;
			}
		} else {
			item.span = {
				columns: cells.columns,
				rows: cells.rows,
			};
		}
		const raw = unwrapBoardItem(item);
		this.emit('metro:resize', {
			id,
			size,
			span: {
				columns: cells.columns,
				rows: cells.rows,
			},
			prior,
			item: raw,
		});
		this.emitLayout();
		const words = this.words();
		const named = isString(step) ? words[step] : fillText(words.span, cells.columns, cells.rows);
		this.announce(fillText(words.resized, this.tileName(raw), named));
		// The size reaches the tile's host on the tile's own flush, so the tiles are measured on the next frame, before it paints.
		await this.nextFrame();
		if (this.isConnected) {
			this.flipLayout(first);
		}
		return true;
	}
	/*
	 * After a write lays the tiles out anew: a tile whose box changed size grows
	 * or shrinks from its old box, and the rest glide from where they stood.
	 */
	flipLayout(first) {
		const tiles = this.flipTiles();
		const gliding = [];
		const count = tiles.length;
		for (let index = 0; index < count; index++) {
			const tile = tiles[index];
			const from = first.get(tile);
			if (from && boxResized(from, tile.getBoundingClientRect())) {
				this.morphTile(tile, from);
			} else {
				gliding.push(tile);
			}
		}
		playFlip(gliding, first);
	}
	/*
	 * The resized tile grows or shrinks from its old box (flipMorph). Its held
	 * end frame is the tile at rest, with the origin the morph carries, so it is
	 * dropped once it lands.
	 */
	async morphTile(tile, from) {
		const morph = flipMorph(tile, from, RESIZE_MORPH);
		await this.settleAnimations(tile);
		morph.cancel();
	}
	// ── Drag resize ──────────────────────────────────────────────────────
	/*
	 * A drag on a tile's Resize, at its corner, or on one of its edges, as a
	 * window is sized. The hub reads the tile's cells once: the gap and one
	 * cell's width and height, from the box the tile spans now, and how far the
	 * press lies in from each edge it drags, so that edge keeps its distance from
	 * the pointer. The tile's edges then follow the pointer (stretch), held to
	 * the cells the drag can give, an outline of the cells it will take follows
	 * a whole cell at a time, and the release sizes the tile to them. An edge
	 * sizes one axis and leaves the other to the tile's own cells. The tile's
	 * host is measured, not its face, which steps back while the hub customizes.
	 */
	handleTileResizeStart(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		const id = String(data?.id ?? '');
		const item = findItem(this.state.tiles, id);
		const tile = this.tileFor(id);
		const box = tile?.getBoundingClientRect();
		// A tile with no box on screen has no cells to read, so its drag sizes nothing.
		if (this.state.dragResize === false || !box || box.width <= 0 || box.height <= 0 || !this.canResize(item, id)) {
			this.cancelResizeDrag();
			return;
		}
		this.keyGrab.cancel();
		const columns = Math.max(1, tile.state.spanColumns);
		const rows = Math.max(1, tile.state.spanRows);
		const gap = Number.parseFloat(globalThis.getComputedStyle(this.refs.grid).columnGap) || 0;
		const rtl = inlineIsRtl(this);
		const cellHeight = (box.height - ((rows - 1) * gap)) / rows;
		const own = this.ownCells(item);
		const range = this.resizeRange(item, own, this.rowsBelow(box, cellHeight, gap));
		this.resizeSession = {
			id,
			gap,
			rtl,
			cellWidth: (box.width - ((columns - 1) * gap)) / columns,
			cellHeight,
			hue: tile.hueColor(),
			edge: RESIZE_EDGES.has(data.edge) ? data.edge : 'corner',
			own,
			cells: own,
			grabInline: Number.isFinite(data.originX) ? Math.max(0, rtl ? data.originX - box.left : box.right - data.originX) : 0,
			grabBlock: Number.isFinite(data.originY) ? Math.max(0, box.bottom - data.originY) : 0,
			...range,
		};
		this.paintResizeGhost();
	}
	handleTileResizeMove(domEvent) {
		domEvent.stopPropagation();
		const session = this.resizeSession;
		const data = domEvent.detail?.data;
		if (!session || data?.id !== session.id) {
			return;
		}
		const reach = this.resizeReachAt(session, data.clientX, data.clientY);
		this.stretchTile(session.id, reach);
		const cells = this.cellsForReach(session, reach);
		if (cells.columns !== session.cells.columns || cells.rows !== session.cells.rows) {
			session.cells = cells;
			this.paintResizeGhost();
		}
	}
	// The release sizes the tile to the cells it reached. A cancelled pointer, or Escape before it, keeps its cells.
	handleTileResizeEnd(domEvent) {
		domEvent.stopPropagation();
		const session = this.resizeSession;
		if (!session) {
			return;
		}
		const data = domEvent.detail?.data;
		const released = data?.id === session.id && data.cancel !== true;
		this.settleResize(session, released ? this.resizeCellsAt(session, data.clientX, data.clientY) : null);
	}
	/**
	 * The drag lets go. The release writes the cells it reached, and the tile
	 * grows or shrinks to them from where its edges were, since the write takes
	 * every tile's box before the edges let go and the tiles lay out anew. A
	 * release on the cells the tile has, a cancelled pointer and Escape bring it
	 * back to its own cells the same way.
	 * @param {object} session - The drag (resizeSession).
	 * @param {{columns:number, rows:number}|null} cells - The cells to write, or null to keep the tile's own.
	 * @returns {Promise<void>} Settles once the tile is on its way.
	 */
	async settleResize(session, cells) {
		const tile = this.tileFor(session.id);
		const from = tile?.getBoundingClientRect();
		const resizing = cells ? this.resizeTileTo(session.id, cells.columns, cells.rows) : false;
		this.cancelResizeDrag();
		const resized = await resizing;
		if (resized || !from) {
			return;
		}
		await this.nextFrame();
		if (tile.isConnected && boxResized(from, tile.getBoundingClientRect())) {
			this.morphTile(tile, from);
		}
	}
	handleTileResizeStep(domEvent) {
		domEvent.stopPropagation();
		if (this.state.dragResize === false) {
			return;
		}
		const data = domEvent.detail?.data;
		this.resizeTileBy(String(data?.id ?? ''), Number(data?.columns) || 0, Number(data?.rows) || 0);
	}
	// The drag ends: the hub lets the tile's edges go back to its cells and takes the outline away.
	cancelResizeDrag() {
		const session = this.resizeSession;
		this.resizeSession = null;
		if (session) {
			this.stretchTile(session.id, null);
		}
		if (this.state.resizeGhost !== null) {
			this.state.resizeGhost = null;
		}
	}
	// The tile's edges follow the drag: its box in pixels on each axis the drag moves, or its own cells again with no reach.
	stretchTile(id, reach) {
		const tile = this.tileFor(id);
		if (!UIMetroTile.is(tile)) {
			return;
		}
		tile.state.stretch = reach ? {
			inline: reach.inline,
			block: reach.block,
		} : null;
	}
	/**
	 * The cells a drag can give a tile on each axis: the fewest and the most of
	 * its own sizes, or any box for a tile that names none. Down, no more than
	 * the rows below the tile's top, so its foot stops at the grid's last row.
	 * @param {object} item - The tile item.
	 * @param {{columns:number, rows:number}} own - Its own cells.
	 * @param {number} below - The rows from its top to the grid's foot.
	 * @returns {{leastColumns:number, mostColumns:number, leastRows:number, mostRows:number}} The range.
	 */
	resizeRange(item, own, below) {
		const range = {
			leastColumns: 1,
			mostColumns: SPAN_COLUMNS_MAX,
			leastRows: 1,
			mostRows: below,
		};
		if (this.keepsOwnSizes(item)) {
			const cycle = this.sizeCycle(item);
			const count = cycle.length;
			range.leastColumns = Number.POSITIVE_INFINITY;
			range.mostColumns = 0;
			range.leastRows = Number.POSITIVE_INFINITY;
			let tallest = 0;
			for (let index = 0; index < count; index++) {
				const cells = stepCells(cycle[index]);
				range.leastColumns = Math.min(range.leastColumns, cells.columns);
				range.mostColumns = Math.max(range.mostColumns, cells.columns);
				range.leastRows = Math.min(range.leastRows, cells.rows);
				tallest = Math.max(tallest, cells.rows);
			}
			range.mostRows = Math.min(tallest, below);
		}
		range.mostRows = Math.max(range.mostRows, own.rows, range.leastRows);
		return range;
	}
	// The rows from a tile's top to the grid's foot, read from where the tile sits in the grid.
	rowsBelow(box, cellHeight, gap) {
		const grid = this.refs.grid?.getBoundingClientRect();
		const row = grid ? Math.max(0, Math.round((box.top - grid.top) / (cellHeight + gap))) : 0;
		return Math.max(1, this.rowCount() - row);
	}
	/**
	 * Where a drag has the tile's edges: the pointer's reach from the tile's
	 * start corner, and the distance the press lay in from each edge it drags,
	 * held to the cells the drag can give and drawn a little past them. An edge
	 * leaves the other axis to the tile's own cells and draws no length on it.
	 * The tile is measured again each time, so a stage that scrolls under the
	 * drag keeps the edges true.
	 * @param {object} session - The drag (resizeSession).
	 * @param {number} clientX - The point across.
	 * @param {number} clientY - The point down.
	 * @returns {{inline:number|null, block:number|null, columns:number, rows:number}|null} The edges' lengths in pixels, null on an axis the drag leaves, and the cells and parts of one they reach; null with no tile on screen.
	 */
	resizeReachAt(session, clientX, clientY) {
		const box = this.tileFor(session.id)?.getBoundingClientRect();
		if (!box) {
			return null;
		}
		const own = session.own ?? session.cells;
		const across = session.edge === 'block' ? null : edgeAlong((session.rtl ? box.right - clientX : clientX - box.left) + (session.grabInline ?? 0), session.cellWidth, session.gap, session.leastColumns ?? 1, session.mostColumns ?? SPAN_COLUMNS_MAX);
		const down = session.edge === 'inline' ? null : edgeAlong(clientY - box.top + (session.grabBlock ?? 0), session.cellHeight, session.gap, session.leastRows ?? 1, session.mostRows ?? this.rowCount());
		return {
			inline: across?.drawn ?? null,
			block: down?.drawn ?? null,
			columns: across?.cells ?? own.columns,
			rows: down?.cells ?? own.rows,
		};
	}
	/**
	 * The cells a drag reaches: a whole cell once its edge is past half of one,
	 * then kept to the tile's own sizes, nearest by the axis the drag moves, or
	 * cut to the grid.
	 * @param {object} session - The drag (resizeSession).
	 * @param {number} clientX - The point across.
	 * @param {number} clientY - The point down.
	 * @returns {{columns:number, rows:number}} The cells.
	 */
	resizeCellsAt(session, clientX, clientY) {
		return this.cellsForReach(session, this.resizeReachAt(session, clientX, clientY));
	}
	cellsForReach(session, reach) {
		const item = findItem(this.state.tiles, session.id);
		if (!reach || !item) {
			return session.cells;
		}
		return stepCells(this.stepFor(item, reach.columns, reach.rows, session.edge));
	}
	// The outline sits over the cells the tile will take, from its start corner, in the plane's own space.
	paintResizeGhost() {
		const session = this.resizeSession;
		const box = session ? this.tileFor(session.id)?.getBoundingClientRect() : null;
		const plane = this.refs.plane?.getBoundingClientRect();
		if (!box || !plane) {
			this.cancelResizeDrag();
			return;
		}
		const cells = session.cells;
		const width = lengthOfCells(cells.columns, session.cellWidth, session.gap);
		const height = lengthOfCells(cells.rows, session.cellHeight, session.gap);
		this.state.resizeGhost = {
			left: (session.rtl ? box.right - width : box.left) - plane.left,
			top: box.top - plane.top,
			width,
			height,
			columns: cells.columns,
			rows: cells.rows,
			hue: session.hue,
		};
	}
	hideResizeGhost() {
		return this.state.resizeGhost === null;
	}
	resizeGhostStyle() {
		const ghost = this.state.resizeGhost;
		return {
			left: ghost ? `${ghost.left}px` : null,
			top: ghost ? `${ghost.top}px` : null,
			width: ghost ? `${ghost.width}px` : null,
			height: ghost ? `${ghost.height}px` : null,
			'--metro-ghost-hue': ghost ? ghost.hue : null,
		};
	}
	resizeGhostLabel() {
		const ghost = this.state.resizeGhost;
		return ghost ? fillText(this.words().resizing, ghost.columns, ghost.rows) : '';
	}
	// ── Pin ──────────────────────────────────────────────────────────────
	handleTilePin(domEvent) {
		domEvent.stopPropagation();
		this.pinTile(String(domEvent.detail?.data?.id ?? ''), domEvent.detail?.data?.pinned === true);
	}
	/**
	 * Pin a tile in its place, or let it move again. A pinned tile is never
	 * the one that moves; the others move around it. It still resizes and
	 * leaves.
	 * @param {string} id - The tile id.
	 * @param {boolean} pinned - Whether it holds its place.
	 * @returns {boolean} Whether the tile changed.
	 */
	pinTile(id, pinned) {
		const item = findItem(this.state.tiles, id);
		if (this.state.editing !== true || !item || this.leaving.has(id) || tileHoldsPlace(item) === pinned) {
			return false;
		}
		this.keyGrab.cancel();
		item.pinned = pinned;
		const raw = unwrapBoardItem(item);
		this.emit('metro:pin', {
			id,
			pinned,
			item: raw,
		});
		this.emitLayout();
		const words = this.words();
		this.announce(fillText(pinned ? words.pinned : words.released, this.tileName(raw)));
		return true;
	}
	// ── Remove ───────────────────────────────────────────────────────────
	handleTileRemove(domEvent) {
		domEvent.stopPropagation();
		this.removeTile(String(domEvent.detail?.data?.id ?? ''));
	}
	// The tile focus moves to when one leaves: the next in the grid a press can reach, else the nearest before it.
	neighbourOf(id) {
		const tiles = this.shownTiles();
		const count = tiles.length;
		let at = -1;
		for (let index = 0; index < count; index++) {
			if (tiles[index].state.itemId === id) {
				at = index;
				break;
			}
		}
		for (let index = at + 1; index < count; index++) {
			if (tiles[index].state.disabled !== true) {
				return tiles[index].state.itemId;
			}
		}
		for (let index = at - 1; index >= 0; index--) {
			if (tiles[index].state.disabled !== true) {
				return tiles[index].state.itemId;
			}
		}
		return '';
	}
	/**
	 * Remove a tile: it shrinks away, then leaves the tiles, and the tiles after
	 * it glide into its room, a pinned one among them. Focus moves to the tile
	 * beside it, or to Done when it was the last.
	 * @param {string} id - The tile id.
	 * @returns {Promise<boolean>} Whether the tile left.
	 */
	async removeTile(id) {
		if (this.state.editing !== true || this.leaving.has(id) || this.sourceIndex(id) < 0) {
			return false;
		}
		this.keyGrab.cancel();
		this.leaving.add(id);
		const tile = this.tileFor(id);
		if (tile) {
			await playTileOutro([tile], tile, 'shrink');
		}
		this.leaving.delete(id);
		const index = this.sourceIndex(id);
		if (!this.isConnected || index < 0) {
			// The tile stays, so it comes back from its held outro.
			stopTileMotion(tile ? [tile] : []);
			return false;
		}
		const tiles = this.state.tiles;
		const item = unwrapBoardItem(tiles[index]);
		const pivot = this.pivotOf(item);
		const place = this.placeOf(id);
		const neighbour = this.neighbourOf(id);
		this.firstRects ??= captureRects(this.flipTiles());
		tiles.splice(index, 1);
		this.stateBus?.notify('tiles');
		this.focusAfter = neighbour;
		queueMicrotask(this.flipTick);
		this.emit('metro:remove', {
			id,
			pivot,
			index: place,
			item,
		});
		this.emitLayout();
		this.announce(fillText(this.words().removed, this.tileName(item)));
		if (neighbour === '') {
			this.customizeBox()?.focus();
		}
		return true;
	}
	// ── Pointer ──────────────────────────────────────────────────────────
	/*
	 * A tile asks to move once a press on it has travelled. The hub carries it
	 * (DragReorder): the pointer is captured, the tile follows it, the stage
	 * scrolls at its edges, and the others make room as it passes them.
	 */
	handleTileGrab(domEvent) {
		domEvent.stopPropagation();
		const tile = domEvent.detail?.source;
		const id = String(domEvent.detail?.data?.id ?? '');
		if (this.state.editing !== true || this.tileDrag.active || this.sweepTarget !== '' || !tile || this.leaving.has(id) || tileHoldsPlace(findItem(this.state.tiles, id))) {
			return;
		}
		this.keyGrab.cancel();
		const fromIndex = this.sourceIndex(id);
		if (fromIndex < 0) {
			return;
		}
		this.dragOrigin = this.takeOrigin(id);
		this.dragFrom = {
			pivot: this.pivotOf(this.state.tiles[fromIndex]),
			index: this.placeOf(id),
		};
		this.dragTileId = id;
		this.dragPassed = '';
		this.holdRing();
		this.tileDrag.host = this.refs.grid;
		this.tileDrag.edgeScroll = this.refs.stage?.scrollingElement?.() ?? false;
		this.tileDrag.start(domEvent, fromIndex, tile);
		if (!this.tileDrag.active) {
			this.dragTileId = '';
			this.dragOrigin = null;
			this.dragFrom = null;
			this.releaseRing();
			return;
		}
		this.reapplyTiles();
	}
	/*
	 * The slot the carried tile lands on, as an index among all the tiles: the
	 * tile under the pointer's, read from where the tiles rest in the grid
	 * (their offsets, which neither a glide nor the carried tile's follow
	 * moves), or past it to the next free place when it is pinned. The tile the
	 * carried one last traded places with is passed over until the pointer
	 * leaves it, so a tile of another size that still lies under the pointer
	 * does not trade back.
	 */
	resolveDragIndex(point) {
		const grid = this.refs.grid;
		if (!grid) {
			return -1;
		}
		const box = grid.getBoundingClientRect();
		const pointX = point.clientX - box.left;
		const pointY = point.clientY - box.top;
		const tiles = this.shownTiles();
		const count = tiles.length;
		for (let index = 0; index < count; index++) {
			const id = tiles[index].state.itemId;
			if (id === this.dragTileId || !pointInBox(pointX, pointY, this.tileBox(tiles[index]))) {
				continue;
			}
			if (id === this.dragPassed) {
				return -1;
			}
			this.dragPassed = id;
			return this.landingIndex(id);
		}
		this.dragPassed = '';
		return -1;
	}
	/**
	 * Where the carried tile lands when it is aimed at another tile of its
	 * pivot: that tile's slot, or the next free one past a pinned tile. The
	 * write keeps the pivot's slots, so the carried tile ends on the slot
	 * returned here, which is where the drag reads it from next.
	 * @param {string} overId - The tile under the pointer.
	 * @returns {number} An index among all the tiles, or -1.
	 */
	landingIndex(overId) {
		const order = this.pivotOrder(this.shownPivot(), this.dragTileId);
		const count = order.items.length;
		let over = -1;
		for (let index = 0; index < count; index++) {
			if (this.itemId(order.items[index]) === overId) {
				over = index;
				break;
			}
		}
		if (order.from < 0 || over < 0) {
			return -1;
		}
		const place = freeSlotToward(order.items, order.from, over, tileHoldsPlace);
		return place < 0 ? -1 : this.sourceIndex(this.itemId(order.items[place]));
	}
	// The carried tile takes the place it landed on, in place, and the others glide.
	moveDraggedTile(fromIndex, toIndex) {
		const tiles = this.state.tiles;
		const count = isArray(tiles) ? tiles.length : 0;
		if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= count || toIndex >= count) {
			return false;
		}
		const over = this.itemId(tiles[toIndex]);
		return this.aimTile(this.itemId(tiles[fromIndex]), this.pivotOf(tiles[toIndex]), this.placeOf(over));
	}
	// A cancel puts the tiles back. A drop that moved reports itself in commitDrag, which runs next.
	handleDragEnd(info) {
		const before = this.dragOrigin;
		this.dragOrigin = null;
		this.dragTileId = '';
		this.dragPassed = '';
		if (info.cancelled === true || info.dirty !== true) {
			this.dragFrom = null;
		}
		if (info.cancelled === true) {
			// Measured while the tile is still at the pointer, so it glides home from there.
			this.putOrigin(before);
		}
		this.relightAfter = true;
		queueMicrotask(this.flipTick);
		this.reapplyTiles();
	}
	commitDrag(fromIndex, toIndex) {
		const from = this.dragFrom;
		this.dragFrom = null;
		const item = unwrapBoardItem(this.state.tiles?.[toIndex]);
		if (from && item) {
			this.reportMove(item, from.pivot, from.index);
		}
	}
	// ── Keyboard ─────────────────────────────────────────────────────────
	/*
	 * While customizing, Space or Enter on a tile grabs it and drops it, and
	 * the keys aim the tile in hand. Every other key keeps the walk.
	 */
	grabKey(domEvent, from) {
		const key = domEvent.key;
		const id = from.state.itemId;
		if (key === ' ' || key === 'Enter') {
			if (domEvent.repeat !== true) {
				this.keyGrab.toggle(id);
			}
			return true;
		}
		return this.keyGrab.holds(id) && this.aimKeyGrab(key);
	}
	// A pinned tile is never grabbed; the live region says why the keys did not lift it.
	beginKeyGrab(id) {
		const item = findItem(this.state.tiles, id);
		if (this.state.editing !== true || this.sweepTarget !== '' || this.tileDrag.active || !item || item.disabled === true || this.leaving.has(id)) {
			return null;
		}
		if (tileHoldsPlace(item)) {
			this.announce(fillText(this.words().pinned, this.tileName(item)));
			return null;
		}
		const pivot = this.pivotOf(item);
		const index = this.placeOf(id);
		this.grabOrigin = this.takeOrigin(id);
		this.holdRing();
		this.announce(fillText(this.words().grabbed, this.tileName(item)));
		return {
			id,
			fromPivot: pivot,
			fromIndex: index,
			pivot,
			index,
		};
	}
	/*
	 * Show the grab. A session writes its aim into the tiles; null puts them
	 * back the way the grab found them, and a drop then writes the aim again.
	 */
	paintKeyGrab(session) {
		if (session === null) {
			const before = this.grabOrigin;
			this.grabOrigin = null;
			this.putOrigin(before);
			this.endGrab(before?.id ?? '');
			return;
		}
		this.aimTile(session.id, session.pivot, session.index);
		if (session.pivot !== this.shownPivot()) {
			this.showPivotNow(session.pivot);
		}
		this.focusAfter = session.id;
		queueMicrotask(this.flipTick);
		this.reapplyTiles();
	}
	placeKeyGrab(session) {
		this.aimTile(session.id, session.pivot, session.index);
		const item = unwrapBoardItem(findItem(this.state.tiles, session.id));
		const words = this.words();
		if (item && this.reportMove(item, session.fromPivot, session.fromIndex)) {
			const count = this.othersIn(session.pivot, session.id) + 1;
			this.announce(fillText(words.dropped, this.tileName(item), session.index + 1, count, this.pivotName(session.pivot)));
		} else {
			this.announce(words.cancelled);
		}
		return true;
	}
	// The tile is let go: it keeps focus once the tiles settle, and the ring comes back.
	endGrab(id) {
		this.focusAfter = id;
		this.relightAfter = true;
		queueMicrotask(this.flipTick);
		this.reapplyTiles();
	}
	/**
	 * Aim the tile in hand one step. The arrows move it a place in tile order,
	 * passing over pinned places. With no free place left that way the inline
	 * arrows carry it into the pivot beside, as PageUp and PageDown do from
	 * anywhere, and Home and End take it to the first and the last free place.
	 * @param {string} key - The key.
	 * @returns {boolean} Whether the key was the grab's.
	 */
	aimKeyGrab(key) {
		const session = this.keyGrab.session;
		const inline = inlineIsRtl(this) ? -1 : 1;
		let step = 0;
		let crosses = false;
		switch (key) {
			case 'ArrowUp': {
				step = -1;
				break;
			}
			case 'ArrowDown': {
				step = 1;
				break;
			}
			case 'ArrowLeft': {
				step = -inline;
				crosses = true;
				break;
			}
			case 'ArrowRight': {
				step = inline;
				crosses = true;
				break;
			}
			case 'Home': {
				return this.aimGrabAt(session.pivot, 0);
			}
			case 'End': {
				return this.aimGrabAt(session.pivot, Number.MAX_SAFE_INTEGER);
			}
			case 'PageUp': {
				return this.aimGrabAcross(-1);
			}
			case 'PageDown': {
				return this.aimGrabAcross(1);
			}
			default: {
				return false;
			}
		}
		const order = this.pivotOrder(session.pivot, session.id);
		const place = nextFreeIndex(order.items, order.from, step, tileHoldsPlace);
		if (crosses && place === order.from) {
			return this.aimGrabAcross(step);
		}
		return this.aimGrabAt(session.pivot, place);
	}
	// Into the pivot beside: at its start going on, at its end going back. With no pivot that way the tile stays.
	aimGrabAcross(delta) {
		const session = this.keyGrab.session;
		const ids = this.pivotIds();
		const pivot = ids[ids.indexOf(session.pivot) + delta] ?? '';
		if (pivot === '') {
			return this.aimGrabAt(session.pivot, session.index);
		}
		return this.aimGrabAt(pivot, delta > 0 ? 0 : Number.MAX_SAFE_INTEGER);
	}
	// The aim lands on the place asked for, or on the next free one past a pinned tile; the session keeps where it landed.
	aimGrabAt(pivot, index) {
		const session = this.keyGrab.session;
		const order = this.pivotOrder(pivot, session.id);
		const place = freeSlotToward(order.items, order.from, clamp(index, 0, order.items.length - 1), tileHoldsPlace);
		session.pivot = pivot;
		session.index = place < 0 ? order.from : place;
		this.paintKeyGrab(session);
		this.announce(fillText(this.words().aimed, session.index + 1, order.items.length, this.pivotName(pivot)));
		return true;
	}
	/*
	 * Show a pivot at once, with no sweep out, for a tile the keys carry into
	 * it: the tile keeps its element and its focus, and the pivot's tiles
	 * sweep in round it.
	 */
	showPivotNow(pivot) {
		const toward = this.sweepToward(pivot);
		this.swapShown(pivot);
		this.state.current = pivot;
		this.emit('metro:pivot', {
			id: pivot,
			index: this.pivotIds().indexOf(pivot),
		});
		const token = this.motionToken + 1;
		this.motionToken = token;
		this.arriveTiles(token, toward < 0 ? 'sweep-from-end' : 'sweep-from-start');
	}
	/*
	 * The head and the actions box stay hidden attributes (keep:slot): the head
	 * holds the actions slot, whose slotchange (syncActions) writes hasActions,
	 * which hideActions reads, so an absent head could never return for a
	 * slotted action.
	 */
	hideHead() {
		return this.hideTitles() && this.hidePivots() && this.hideActions();
	}
	// With no heading and no subheading, the pivots take the titles' row.
	hideTitles() {
		return this.state.heading === '' && this.state.subheading === '';
	}
	// The actions are the Customize button while editable, whatever the page slots, and the full screen button.
	hideActions() {
		return this.state.editable !== true && this.state.hasActions !== true && this.state.fullscreen !== true;
	}
	syncActions() {
		this.state.hasActions = isSlotFilled(this.refs.actions_slot);
	}
	hideHeading() {
		return this.state.heading === '';
	}
	sectionLabel() {
		return this.state.heading || undefined;
	}
	hideSubheading() {
		return this.state.subheading === '';
	}
	hidePivots() {
		return this.state.showPivots === false || this.pivotIds().length < 2;
	}
	// The pivot look on show. Anything the hub does not know is text.
	pivotStyleName() {
		return PIVOT_STYLES.has(this.state.pivotStyle) ? this.state.pivotStyle : PIVOT_STYLE_DEFAULT;
	}
	pivotStyleAttr() {
		const style = this.pivotStyleName();
		return style === PIVOT_STYLE_DEFAULT ? undefined : style;
	}
	// pill and tile ride the strip's pill, line and text its line. text keeps the bar clear until the keys come (index.css). A variant in tabsState wins.
	pivotVariant() {
		const style = this.pivotStyleName();
		return this.state.tabsState?.variant ?? (style === 'pill' || style === 'tile' ? 'pill' : 'line');
	}
	// The pivots draw no frame round the strip, unless tabsState asks for one.
	pivotFrame() {
		return this.state.tabsState?.frame ?? false;
	}
	pivotMotion() {
		return this.state.tabsState?.indicatorMotion ?? 'stretch';
	}
	/*
	 * The head's parts are in the hub only while they show: a hub with no
	 * heading, no subheading or no pivot strip holds none of their nodes. The
	 * header and its actions stay, since a page can slot actions at any time.
	 */
	titlesPart() {
		if (this.hideTitles()) {
			return '';
		}
		return this.htmlElement`<span class="metro-titles" data-direction="column" data-gap="2xs">${this.headingPart}${this.subheadingPart}</span>`;
	}
	headingPart() {
		return this.hideHeading() ? '' : this.htmlElement`<h2 class="metro-heading">${this.state.heading}</h2>`;
	}
	subheadingPart() {
		return this.hideSubheading() ? '' : this.htmlElement`<p class="metro-subheading">${this.state.subheading}</p>`;
	}
	/*
	 * A fresh copy of the page's tabsState for the strip, raw so no proxy of the
	 * page's lands in the hub's state, and without the keys the hub sets itself,
	 * so a new copy merged into the strip never overrides them.
	 */
	syncPivotTabs() {
		const bag = unwrapBoardItem(this.state.tabsState);
		const copy = {};
		if (isPlainObject(bag)) {
			const keys = Object.keys(bag);
			const keyCount = keys.length;
			for (let index = 0; index < keyCount; index++) {
				if (!HUB_TAB_KEYS.has(keys[index])) {
					copy[keys[index]] = bag[keys[index]];
				}
			}
		}
		this.state.pivotTabs = copy;
	}
	// The strip takes the hub's copy of tabsState first, then the hub's own keys, so the hub keeps its pivots and the one on show.
	pivotsPart() {
		if (this.hidePivots()) {
			return '';
		}
		return this.htmlElement`<ui-tabs
			#pivots
			class="metro-pivots"
			.state=${this.state.pivotTabs}
			.state.items=${this.state.pivots}
			.state.activeIndex=${this.currentPivot}
			.state.variant=${this.pivotVariant}
			.state.frame=${this.pivotFrame}
			.state.indicatorMotion=${this.pivotMotion}
			.state.contentMode=${'remote'}
			.state.wheel=${this.state.wheel}
			@tabs:change=${this.handlePivotChange}
			@keydown=${this.handlePivotKey}
			@focusin=${this.handlePivotFocus}
			@focusout=${this.handlePivotFocus}></ui-tabs>`;
	}
	// The picture under the hub: in the DOM only with a wallpaper. Its drift is written on its own style binding, so a frame of scroll patches that and not this part.
	wallpaperPart() {
		if (this.hideWallpaper()) {
			return '';
		}
		return this.htmlElement`<span class="metro-wallpaper" aria-hidden="true" style=${this.wallpaperStyle}></span>`;
	}
	/*
	 * Game's ground: in the DOM only in game. The two layers stay inside it
	 * with their refs, since PictureSwap starts the enter on the back layer in
	 * the same tick it writes the picture, before any patch could bring it.
	 */
	backdropPart() {
		if (this.hideBackdrop()) {
			return '';
		}
		return this.htmlElement`<div class="metro-backdrop" aria-hidden="true">
			<span class="metro-backdrop-layer" #layer_a ?hidden=${this.hideLayerA}>
				<img class="metro-backdrop-image" #image_a src=${this.state.layerA.src} alt="" decoding="async" draggable="false">
			</span>
			<span class="metro-backdrop-layer" #layer_b ?hidden=${this.hideLayerB}>
				<img class="metro-backdrop-image" #image_b src=${this.state.layerB.src} alt="" decoding="async" draggable="false">
			</span>
		</div>`;
	}
	customizePart() {
		if (this.hideCustomize()) {
			return '';
		}
		return this.htmlElement`<ui-button
			#customize
			class="metro-customize"
			.state.text=${this.customizeText}
			.state.leadicon=${this.customizeIcon}
			.state.variant=${this.customizeVariant}
			.state.size=${'sm'}
			@button:click=${this.handleCustomize}></ui-button>`;
	}
	// The Customize button, or null while it is out of the DOM.
	customizeBox() {
		return this.hideCustomize() ? null : this.refs.customize ?? null;
	}
	fullscreenPart() {
		if (this.hideFullscreen()) {
			return '';
		}
		return this.htmlElement`<ui-maximize-button
			class="metro-fullscreen"
			.state.kind=${'fullscreen'}
			.state.maximized=${this.state.onScreen}
			@maximize-button:toggle=${this.handleFullscreenToggle}></ui-maximize-button>`;
	}
	// The outline of the cells a resize drag will give: in the DOM only while the drag runs.
	resizeGhostPart() {
		if (this.hideResizeGhost()) {
			return '';
		}
		return this.htmlElement`<span class="metro-resize-ghost" aria-hidden="true" data-direction="row" data-align="center" data-justify="center" style=${this.resizeGhostStyle}>
			<span class="metro-resize-ghost-size">${this.resizeGhostLabel}</span>
		</span>`;
	}
	pivotCaseAttr() {
		return PIVOT_CASES.has(this.state.pivotCase) && this.state.pivotCase !== 'upper' ? this.state.pivotCase : undefined;
	}
	pivotLabel() {
		return String(this.pivotEntry(this.shownPivot())?.label || this.state.heading || this.words().tiles);
	}
	render() {
		this.html`
			<section
				class="metro"
				data-direction="column"
				data-gap="md"
				aria-label=${this.sectionLabel}
				data-variant=${this.variantAttr}
				data-shape=${this.shapeAttr}
				data-tile-gap=${this.gapAttr}
				data-cell-size=${this.cellSizeAttr}
				?data-synthetic=${this.syntheticStage}
				data-press=${this.pressAttr}
				data-ring-rim=${this.ringRimAttr}
				data-pivot-style=${this.pivotStyleAttr}
				data-pivot-case=${this.pivotCaseAttr}
				?data-pivot-keys=${this.state.pivotKeys}
				?data-wallpaper=${this.hasWallpaper}
				?data-picture-ground=${this.onPicture}
				?data-editing=${this.state.editing}
				?data-expanded=${this.hasExpanded}
				?data-panning=${this.state.panning}
				style=${this.sectionStyle}>
				${this.wallpaperPart}
				${this.backdropPart}
				<header class="metro-head" data-grid data-gap="md" ?hidden=${this.hideHead}>
					${this.titlesPart}
					${this.pivotsPart}
					<span class="metro-actions" data-direction="row" data-align="center" data-gap="sm" ?hidden=${this.hideActions}>
						${this.customizePart}
						<slot name="actions" #actions_slot @slotchange=${this.syncActions}></slot>
						${this.fullscreenPart}
					</span>
				</header>
				<ui-scroll-area
					#stage
					class="metro-stage"
					.state.orientation=${'horizontal'}
					.state.maxHeight=${''}
					.state.arrows=${'auto'}
					.state.scrollbar=${this.stageScrollbar}
					.state.fade=${this.stageFade}
					.state.shadow=${this.stageShadow}
					.state.synthetic=${this.syntheticStage}
					.state.tabStop=${this.stageTabStop}
					.state.grabPan=${this.state.grabPan}
					.state.edgePan=${this.state.edgePan}
					.state.padding=${'var(--metro-stage-pad-start) var(--metro-pad-inline-end) var(--metro-stage-pad-end) var(--metro-pad-inline-start)'}
					@gotpointercapture=${this.handleStageCapture}
					@lostpointercapture=${this.handleStageCapture}
					@scroll-area:edges=${this.handleStageEdges}>
					<div
						#plane
						class="metro-plane"
						@pointerover=${this.handlePointerOver}
						@pointermove=${this.handlePointerMove}
						@pointerleave=${this.handlePointerLeave}
						@pointerdown=${this.handlePlanePress}
						@pointerup=${this.releaseTilt}
						@pointercancel=${this.releaseTilt}
						@focusin=${this.handleFocusIn}
						@focusout=${this.handleFocusOut}
						@keydown=${this.handleKey}
						@metro-tile:select=${this.handleTileSelect}
						@metro-tile:enter=${this.handleTileEnter}
						@metro-tile:leave=${this.handleTileLeave}
						@metro-tile:action=${this.handleTileAction}
						@metro-tile:grab=${this.handleTileGrab}
						@metro-tile:resize=${this.handleTileResize}
						@metro-tile:resize-start=${this.handleTileResizeStart}
						@metro-tile:resize-move=${this.handleTileResizeMove}
						@metro-tile:resize-end=${this.handleTileResizeEnd}
						@metro-tile:resize-step=${this.handleTileResizeStep}
						@metro-tile:pin=${this.handleTilePin}
						@metro-tile:remove=${this.handleTileRemove}
						@metro-tile:close=${this.handleTileClose}>
						<span #ring class="metro-hub-ring glide-pill metro-ring" data-pace="fast" data-flow-border=${this.ringFlow} aria-hidden="true"></span>
						<div #grid class="metro-grid" role="group" aria-label=${this.pivotLabel} style=${this.gridStyle} data-pan-through>
							${this.filter('tiles', this.tileRow, this.inShownPivot, {
								rowState: this.tileFlags,
								keyFn: tileKey,
							})}
						</div>
						${this.resizeGhostPart}
					</div>
				</ui-scroll-area>
				<div class="visually-hidden" role="status" aria-live="polite" aria-atomic="true">${this.state.announcement}</div>
			</section>
		`;
	}
}
customElements.define('ui-metro', UIMetro);
