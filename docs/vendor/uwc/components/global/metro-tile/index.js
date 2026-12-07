/**
 * <i0-component name="metro-tile" tag="ui-metro-tile" version="3.6.1">
 *
 * NAME: metro-tile
 * TAG: ui-metro-tile
 * CATEGORY: base>shell>navigation
 * TAGS: metro, tile, dashboard, live
 * VERSION: 3.6.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One tile of a Metro hub, in one of four sizes or a box of cells of
 * its own, from a plain fill to frosted glass or a picture. A face that
 * shows a picture lays a scrim under its words and reads them in white.
 * It is a ui-metro part that floats on its own fill, and its variants
 * are the panel fill, its hue in full, a tint of its hue, a picture, or
 * none for content that keeps a frame of its own; the glass style
 * frosts the ground of any of them. Its face shows an icon, a figure
 * and a caption, a picture under the art variant, or content its owner
 * forwards or names, which can scroll or cover the whole tile, with the
 * label at its foot, and a live tile turns between its faces. A trend,
 * or any component, can lie behind the face under a fade. A link tile
 * is an anchor and every other tile a button. A tile whose item names
 * expand opens on its press into a panel, and a tile whose content has
 * controls of its own can leave every press to it. Small actions in its
 * top corner sit beside the press. A flowing border can turn round it
 * all the time, run a busy tail while it works, or flow on the hub's
 * ring while it is lit. Leaving it closes what its content opened and
 * tells its content. The hub lays it out, lights it and customizes it,
 * so a page writes tiles as ui-metro items.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-metro .state.tiles=${this.state.tiles} @metro:select=${this.handleSelect}></ui-metro>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // metro:select detail.data is id, pivot, action, href and item. The hub draws one ui-metro-tile per item.
 * static state = {
 *   tiles: [
 *     { id: 'notes', label: 'Notes', icon: 'notebook-pen', size: 'small' },
 *     { id: 'deploys', label: 'Deploys', icon: 'rocket', variant: 'solid', hue: 'sky', figure: '3', caption: 'this week' },
 *     { id: 'rune', label: 'Rune', icon: 'waypoints', caption: ':8411', status: { tone: 'warning', label: 'Indexing' }, meter: 0.64 },
 *     { id: 'cats', label: 'Gallery', size: 'wide', variant: 'art', image: '/images/uwc-cats.jpg', caption: 'The picture covers the tile' },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.openTile(domEvent.detail.data.id);
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * metro-tile:select { id:string, action:string, href:string }
 * metro-tile:grab { id:string, clientX:number, clientY:number, pointerId:number }
 * metro-tile:resize { id:string }
 * metro-tile:resize-start { id:string, edge:string, originX:number, originY:number, clientX:number, clientY:number }
 * metro-tile:resize-move { id:string, clientX:number, clientY:number }
 * metro-tile:resize-end { id:string, clientX:number, clientY:number, cancel }
 * metro-tile:resize-step { id:string, columns:number, rows:number }
 * metro-tile:pin { id:string, pinned }
 * metro-tile:remove { id:string }
 * metro-tile:action { id:string, action:string }
 * metro-tile:enter { id:string }
 * metro-tile:leave { id:string }
 * metro-tile:close { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-metro
 * ui-tile-cell
 * ui-control-center
 * ui-launcher
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/icon/index.js';
import 'uwc/progress/index.js';
import 'uwc/scroll-area/index.js';
import 'uwc/window-title-bar/index.js';
import {
	claimPress,
	classList,
	createPointerDrag,
	inlineIsRtl,
	isSlotFilled,
	isWebComponentClass,
	panelSwitchFrames,
	playPanelIn,
	playPanelOut,
	settlePanelOut,
	WebComponent,
} from 'uwc';
import { appContentRows, mountAppContent } from 'uwc/core/board/appExtensions.js';
import { containsDeep } from 'uwc/core/dom/flatTree.js';
import { deepestActiveElement, FOCUS_IN_PLACE } from 'uwc/core/dom/focus.js';
import {
	isFullscreen,
	listenFullscreen,
	releaseFullscreen,
	toggleFullscreen,
} from 'uwc/core/dom/fullscreen.js';
import { collectFocusables } from 'uwc/core/dom/tabbable.js';
import { mergeWords } from 'uwc/core/format/text.js';
import { closeLayersWithin, topLayer } from 'uwc/core/layers/layerStack.js';
import {
	hexColor, METRO_HUES, metroHue, SERIES_INK, textSlot,
} from 'uwc/core/styles/palette.js';
import {
	hasOwn, isArray, isNode, isPlainObject, isString,
} from 'uwc/core/utilities.js';
import { IconButtonBase } from 'uwc/icon-button/index.js';
import {
	navAction,
	navLinkHref,
	navLinkRel,
} from 'uwc/launcher/navAction.js';
import { UISparkline } from 'uwc/sparkline/index.js';
// The tile sizes, in cells: small 1×1, medium 2×2, wide 4×2, large 4×4.
export const METRO_TILE_SIZES = [
	'small',
	'medium',
	'wide',
	'large',
];
/**
 * The size a tile names, or medium when it names none of the four.
 * @param {*} size - The tile's size.
 * @returns {string} small, medium, wide or large.
 */
export function tileSizeName(size) {
	return METRO_TILE_SIZES.includes(size) ? size : 'medium';
}
// The cells each size spans in its owner's grid, columns by rows.
export const METRO_TILE_CELLS = Object.freeze({
	small: Object.freeze({
		columns: 1,
		rows: 1,
	}),
	medium: Object.freeze({
		columns: 2,
		rows: 2,
	}),
	wide: Object.freeze({
		columns: 4,
		rows: 2,
	}),
	large: Object.freeze({
		columns: 4,
		rows: 4,
	}),
});
/**
 * The size whose face a box of cells has room for: the largest of the four
 * that fits inside it. A box five cells by two has a wide face, two by four a
 * medium one, and four by one a small one.
 * @param {number} columns - The box's width in cells.
 * @param {number} rows - Its height in cells.
 * @returns {string} small, medium, wide or large.
 */
export function sizeForCells(columns, rows) {
	for (let index = METRO_TILE_SIZES.length - 1; index > 0; index--) {
		const size = METRO_TILE_SIZES[index];
		const cells = METRO_TILE_CELLS[size];
		if (columns >= cells.columns && rows >= cells.rows) {
			return size;
		}
	}
	return METRO_TILE_SIZES[0];
}
const METRO_TILE_VARIANTS = new Set([
	'part',
	'solid',
	'tint',
	'art',
	'none',
]);
const NO_DECLARATION = Object.freeze({});
// How much the fade over a backdrop takes from it under the words.
const BACKDROP_FADES = new Set([
	'none',
	'soft',
	'strong',
]);
// What lies under the words of a face that shows a picture.
const SCRIMS = new Set([
	'gradient',
	'blur',
	'none',
]);
// The flowing border's words (effects.css) for each mode of a tile's own ring. lit is the owner's ring's to draw.
const FLOW_WORDS = new Map([
	[
		'always',
		'always',
	],
	[
		'busy',
		'always beam',
	],
	[
		'off',
		'off',
	],
]);
// An action that comes or goes pops in, or shrinks where it stood. The first paint never moves.
const ACTION_MOTION = Object.freeze({
	enter: 'pop-in',
	leave: 'zoom-out',
});
/**
 * What a tile class and a content class declare for the tiles that draw them,
 * as static metroTile: size or span, sizes, pressable, variant, style, scroll, bleed,
 * and contentState, the state the content takes on a tile under the item's
 * own. The content's declaration wins over the tile class's, and an item's
 * own fields win over both, so a page that names a component on a tile gets
 * the box, the press and the frame that component asks for.
 * @param {Function} [TileClass] - The tile's class.
 * @param {Function} [Content] - The content's class.
 * @returns {object} The declared fields; empty when neither declares any.
 */
export function declaredTile(TileClass, Content) {
	const fromTile = isPlainObject(TileClass?.metroTile) ? TileClass.metroTile : null;
	const fromContent = isPlainObject(Content?.metroTile) ? Content.metroTile : null;
	if (fromTile === null) {
		return fromContent ?? NO_DECLARATION;
	}
	if (fromContent === null) {
		return fromTile;
	}
	return {
		...fromTile,
		...fromContent,
	};
}
// The words a tile writes when the page gives none.
const TILE_WORDS = Object.freeze({
	resize: 'Resize',
	pin: 'Pin',
	unpin: 'Unpin',
	remove: 'Remove',
});
// The arrow keys on Resize, as the cells each adds: columns toward the inline end, rows toward the foot.
const RESIZE_KEYS = new Map([
	[
		'ArrowRight',
		Object.freeze({
			columns: 1,
			rows: 0,
		}),
	],
	[
		'ArrowLeft',
		Object.freeze({
			columns: -1,
			rows: 0,
		}),
	],
	[
		'ArrowDown',
		Object.freeze({
			columns: 0,
			rows: 1,
		}),
	],
	[
		'ArrowUp',
		Object.freeze({
			columns: 0,
			rows: -1,
		}),
	],
]);
// The keys that press the face of a tile with no press, as they press a button tile.
const FACE_PRESS_KEYS = new Set([
	'Enter',
	' ',
]);
// The key that steps from that face into its content.
const CONTENT_ENTRY_KEY = 'F2';
/**
 * The content class an item's expand names, or null while it names none, so
 * a tile and its owner read one answer to whether a press opens a panel.
 * @param {object|null} expand - The item's expand: { span, content, contentState }.
 * @returns {Function|null} The WebComponent class.
 */
export function panelContent(expand) {
	const Content = expand?.content;
	return isWebComponentClass(Content) ? Content : null;
}
/**
 * Hand focus to content: to its own focus() when it overrides the element's,
 * else to the first control Tab reaches in its zone.
 * @param {HTMLElement|null} content - The content element.
 * @param {HTMLElement} zone - The box the content lies in.
 * @param {FocusOptions} [options] - Native focus options.
 * @returns {boolean} True when focus went somewhere.
 */
function focusInto(content, zone, options) {
	if (content && content.focus !== HTMLElement.prototype.focus) {
		content.focus(options);
		return true;
	}
	const first = collectFocusables(zone)[0];
	first?.focus(options);
	return Boolean(first);
}
/**
 * Whether an Escape belongs to the content: one already handled, one an open
 * popover on its path closes, or one the layer stack spends on a layer opened
 * inside the tile, such as a popover whose trigger holds focus. One press
 * never closes a menu and leaves the content as well.
 * @param {KeyboardEvent} domEvent - The keydown.
 * @param {HTMLElement} tile - The tile the key came through.
 * @returns {boolean} True when the content keeps the Escape.
 */
function escapeHandled(domEvent, tile) {
	if (domEvent.defaultPrevented) {
		return true;
	}
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index++) {
		if (path[index]?.matches?.(':popover-open') === true) {
			return true;
		}
	}
	const newest = topLayer();
	return isNode(newest) && newest !== tile && containsDeep(tile, newest);
}
/**
 * `<ui-metro-tile>` — one tile of ui-metro: a Metro part that floats on its own
 * fill, in one of four sizes. Its face shows an icon, a figure and a caption, a
 * picture under the art variant, or the content its owner forwards; the label
 * sits at its foot. A live tile turns between its faces when its owner calls
 * turn(). A link tile is an anchor and every other tile a button. A press
 * emits metro-tile:select; while its owner customizes, the press does
 * nothing, three tools ask to pin, remove or resize it, and a press that
 * travels asks to move it (metro-tile:grab), unless the tile is pinned.
 *
 * A tile that is not pressable draws no press, for content with controls of
 * its own: its face is a labelled group that holds its owner's Tab stop, and
 * the content takes every pointer press. Enter or Space on the face selects
 * the tile as on any tile; F2 or Tab steps into the content and Escape back
 * to the face.
 *
 * A tile's actions are small buttons in its top corner at the end, beside the
 * press: each press emits metro-tile:action, and the tile's own press stays
 * metro-tile:select.
 *
 * @example
 * <ui-metro-tile .state.itemId=${'tasks'} .state.label=${'Tasks'} .state.icon=${'list-checks'}
 *   .state.figure=${'12'} .state.caption=${'open'} @metro-tile:select=${this.handlePick}></ui-metro-tile>
 */
export class UIMetroTile extends WebComponent {
	static url = import.meta.url;
	static styles = {
		metro: '../../core/metro/metro.css',
		metroTile: './index.css',
	};
	static state = {
		// The tile's id. A list item keys by id; a component takes it as itemId.
		itemId: '',
		label: '',
		// small, medium, wide or large. Anything else is medium.
		size: 'medium',
		/*
		 * part: the panel fill. solid: the tile fills with its hue. tint: the face
		 * takes a tint of its hue and the rim the hue, lit or not. art: the picture
		 * covers it. none: no fill, rim or drop, for content that keeps a frame of
		 * its own. Empty takes the variant the content declares (static
		 * metroTile), else part.
		 */
		variant: '',
		/*
		 * A treatment over the variant. glass: the ground turns a thin veil that
		 * frosts what lies behind the hub, such as its wallpaper; a solid tile's
		 * hue turns see-through over the frost. art and none have no ground to
		 * frost. Empty takes the style the content declares, else none. A state
		 * key: .state.style, never a bare .style=.
		 */
		style: '',
		/*
		 * A Metro hue by name: violet, emerald, amber, sky, rose, blue, lime,
		 * magenta, coral, teal, gold, orchid or green. Empty takes a slot from the id.
		 */
		hue: '',
		/*
		 * A #rrggbb for the label alone. The face and its other words keep
		 * their ink, and so does the label on a solid face. Empty leaves the
		 * label as the face's text.
		 */
		labelColor: '',
		icon: '',
		// The picture of the art variant, or of any face that names one.
		image: '',
		/*
		 * What lies under the words of a face that shows a picture, so they read on
		 * any picture. gradient: dark at the foot, fading out just past the words
		 * above the label. blur: a dark band with the slight glass blur, from the
		 * top of those words to the foot. none: the bare picture. Anything else is
		 * gradient. A face without a picture is its own ground, so it takes none,
		 * and so do a small tile, which shows no words, and content that bleeds,
		 * which leaves no foot.
		 */
		scrim: 'gradient',
		description: '',
		// A big figure on the face, its unit, and the line under it.
		figure: '',
		unit: '',
		caption: '',
		// A short count or word in the corner.
		badge: '',
		// { tone, label }: a dot, a word and its colour.
		status: null,
		// 0 to 1 draws a meter on the foot. Below 0 draws none.
		meter: -1,
		// More faces to turn to, each { icon, figure, unit, caption, description, image }.
		faces: [],
		// The swap a turn plays: a ui-tabs transition name, slide by default.
		turnTransition: 'slide',
		/*
		 * True: content the owner forwards that is taller than the face scrolls
		 * down the face's room, in a ui-scroll-area whose top and bottom edges
		 * fade while there is more that way. A wheel or a finger scrolls it. Null
		 * takes what the content declares, else false.
		 */
		scroll: null,
		/*
		 * True: scrolling content shades its top and bottom while there is more
		 * that way, in place of the fade (ui-scroll-area shadow). The shade is a
		 * layer, not a mask. The hub writes its own unless the item names one.
		 */
		scrollShadow: false,
		/*
		 * True: the content covers the whole tile, edge to edge, for a component
		 * with a frame and bars of its own, and the foot leaves the face; the label
		 * stays the tile's name. Null takes what the content declares, else false.
		 */
		bleed: null,
		href: '',
		target: '',
		// navigate or spawn. Empty navigates with a safe href and spawns without one.
		action: '',
		disabled: false,
		/*
		 * The tile is at work: its own press waits, and aria-disabled says so while
		 * the face keeps its focus. Its owner's keys, ring and Tab stop still reach
		 * it, so its actions stay in reach, and a busy tail runs round it whatever
		 * its flowBorder. When the work is done the tile takes its flowBorder
		 * back: off fades the tail out. A disabled tile is never busy.
		 */
		busy: false,
		/*
		 * False: the tile draws no button or link. Its face is a labelled group
		 * that holds its owner's Tab stop, and its content takes every pointer
		 * press, for a component with controls of its own. Enter or Space on the
		 * face emits metro-tile:select as a press on any tile does; the face is no
		 * link, so href and action only ride the report. F2 or Tab steps into the
		 * content and Escape steps back. Null takes what the content declares,
		 * else true.
		 */
		pressable: null,
		/*
		 * Small buttons in the top corner at the end, beside the press and never in
		 * it, each { id, icon, label, disabled, hidden }: the label is its tooltip
		 * and its name, and any other ui-icon-button state rides along. A press
		 * emits metro-tile:action with the tile's id and the action's. They follow
		 * the tile in the Tab order and give their corner to the tools while the
		 * owner customizes. A small tile, or content that bleeds, has no room for
		 * them. A disabled tile keeps its actions, since each has its own disabled.
		 */
		actions: [],
		/*
		 * A flowing border (effects.css) round the tile. lit: the ring that marks
		 * the tile under the pointer or the keys flows while it sits on this
		 * tile; a tile with no owner's ring flows while the pointer is over it or
		 * focus is in it. always: it turns all the time. busy: one bright tail
		 * runs round the tile while it works. off: drawn but hidden, so a tile that
		 * trades busy or always for off fades out the ring it showed. Empty draws none. An
		 * art tile's ring takes the place of its crisp rim.
		 */
		flowBorder: '',
		// Set by the owner: the ring sits on the tile, so it lifts.
		lit: false,
		// Set by the owner: the tile is the one Tab stop of its hub.
		tabStop: false,
		// Set by the owner: the hub is customizing, so a press does nothing and the tools show.
		editing: false,
		// Set by the owner: the keys or the pointer hold the tile to move it.
		grabbed: false,
		// Set by the owner: the tile holds its place while the others move, so a press never lifts it and Pin shows pressed.
		pinned: false,
		// Set by the owner: false hides Resize, for a tile with one size to take.
		resizable: true,
		/*
		 * Set by the owner: a drag on Resize, or on one of the grips along the
		 * tile's edge at the end and its foot, asks to size the tile by the point
		 * it reaches (metro-tile:resize-start, -move and -end, the start naming the
		 * edge: corner, inline or block), and the arrow keys on Resize ask for a
		 * cell more or less (metro-tile:resize-step). Its press still asks for the
		 * next size. False keeps Resize to its press and draws no grips.
		 */
		dragResize: true,
		// Set by the owner: the axes a grip sizes the tile on, both, inline, block or none, for a tile whose sizes differ on fewer.
		resizeAxes: 'both',
		/*
		 * Set by the owner while a drag sizes the tile: the box its edges follow,
		 * { inline, block } in pixels, null on an axis the drag leaves. The host
		 * lays out at that box over its neighbours, so the face reflows as a
		 * window does, and the owner snaps it to cells on the release. Null keeps
		 * the host to its cells.
		 */
		stretch: null,
		// Set by the owner: its ring draws the hover, so the rim stays at rest under the pointer.
		glideHover: false,
		// The owner's words over the tile's own.
		words: {},
		// The face on show: 0 is the tile's own, and 1 on are its faces in order.
		face: 0,
		// Set by the tile: its content slot holds content, which takes the face's place.
		hasContent: false,
		/*
		 * A WebComponent class for the face. The tile mounts one with contentState
		 * and its own id as the element's state, and it takes the face's place as
		 * forwarded content does. It wins over forwarded content.
		 */
		content: null,
		// The state the content mounts with. The tile's id joins it as id. A new object reaches a mounted content.
		contentState: null,
		// The one row the content zone lists. syncContentRows writes it; a page does not.
		contentRows: [],
		/*
		 * A press that opens the tile as a panel, for a form or a component too
		 * big for a face: { span, content, contentState, bar }. content is a
		 * WebComponent class the panel mounts with contentState and the tile's id
		 * while the tile is open, and span the box the open tile takes, { columns,
		 * rows }. bar is the title bar over the content, { heading, place, side,
		 * fullscreen, close }, and false leaves it out. The owner opens it on the
		 * press, which draws a button whatever the href.
		 */
		expand: null,
		// Set by the owner: the tile is open. Its face steps aside for the panel: the title bar over the content, which scrolls under it.
		expanded: false,
		// The one row the panel lists while the tile is open. syncPanelRows writes it; a page does not.
		panelRows: [],
		// Read only: the open panel is on the whole screen. The tile writes it as the screen changes.
		panelScreen: false,
		/*
		 * A WebComponent class drawn behind the face, such as a chart of what the
		 * tile reports over time. It mounts with backdropState and the tile's id,
		 * lies under the words in a fade, takes no pointer and no focus, and is
		 * hidden from readers: the face says what matters. A new backdropState
		 * object reaches the mounted backdrop.
		 */
		backdrop: null,
		backdropState: null,
		/*
		 * A series of numbers drawn behind the face as an area in the tile's hue,
		 * the newest at the end: a ui-sparkline backdrop. A new array redraws the
		 * same chart in place. backdrop wins over it.
		 */
		trend: null,
		// How much the fade takes from the backdrop under the words: none, soft or strong. Anything else is soft.
		backdropFade: 'soft',
		// The one row the backdrop lists. syncBackdropRows writes it; a page does not.
		backdropRows: [],
		// Set by the owner: the cells the tile's grid cell spans. 0 leaves the grid its own span.
		spanColumns: 0,
		spanRows: 0,
		/*
		 * Set by the owner while it rounds its edges: the tile's corners that are
		 * outer corners of its set, space-separated: start-start, start-end,
		 * end-start and end-end. Each takes --metro-edge-radius, never less than
		 * the tile's own corner. Empty keeps every corner the tile's own.
		 */
		outerCorners: '',
	};
	// True for a tile: the hub's own, or one of a class that extends it.
	static is(value) {
		return value instanceof UIMetroTile;
	}
	/*
	 * The registered tag of a class that extends UIMetroTile, which an item names
	 * to draw a tile of its own. '' for anything else, UIMetroTile itself and a
	 * class not yet defined included.
	 */
	static extensionTag(value) {
		if (!isWebComponentClass(value) || !(value.prototype instanceof UIMetroTile)) {
			return '';
		}
		return customElements.getName(value) ?? '';
	}
	// The turn in flight, so a turn asked for meanwhile waits for it.
	turning = false;
	// The look of the flowing border the tile last showed: beam after busy, else the two-tone ring.
	flowLook = '';
	// The press that asks to move the tile, and the drag on Resize or a grip that asks to size it, built the first time its owner customizes.
	movePress = null;
	resizePress = null;
	// What the press in hand sizes the tile by: corner (Resize), inline or block (a grip).
	resizeEdge = 'corner';
	// True while a panel that closed on the whole screen, holding focus, waits to hand it back to the face.
	refocusOnScreenExit = false;
	// The action rows take their words, size and Tab stop from the tile, never written onto the page's items.
	actionRows = {
		rowState: this.actionFlags,
		motion: ACTION_MOTION,
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'size',
			'variant',
			'style',
			'lit',
			'scroll',
			'bleed',
			'pressable',
			'content',
			'spanColumns',
			'spanRows',
			'outerCorners',
			'busy',
			'disabled',
			'expanded',
		], this.syncHostFlags, {
			immediate: true,
		});
		this.observe([
			'expand',
			'expanded',
			'itemId',
		], this.syncPanelRows, {
			immediate: true,
		});
		this.observe([
			'content',
			'contentState',
			'itemId',
			'pressable',
			'tabStop',
		], this.syncContentRows, {
			immediate: true,
		});
		this.observe([
			'backdrop',
			'backdropState',
			'trend',
			'itemId',
		], this.syncBackdropRows, {
			immediate: true,
		});
		this.observe(['faces'], this.settleFace);
		this.observe(['editing'], this.syncMovePress, {
			immediate: true,
		});
		this.observe(['stretch'], this.writeStretch);
		this.observe(['tabStop'], this.syncActionRows);
		this.observe([
			'flowBorder',
			'busy',
			'disabled',
		], this.noteFlowLook, {
			immediate: true,
		});
		listenFullscreen(this, this.syncPanelScreen);
	}
	/*
	 * A ring that shows keeps its look for the fade that hides it: the look is
	 * its background, which never transitions, so a busy tail that dropped beam
	 * on off would flash the two-tone ring as it faded.
	 */
	noteFlowLook() {
		const mode = this.flowMode();
		if (mode === 'busy') {
			this.flowLook = 'beam';
		} else if (mode === 'always' || mode === 'lit') {
			this.flowLook = '';
		}
	}
	// The presses were filed in gestureUnsubs, which the disconnect has torn down. A panel on the page's own whole screen gives it back.
	onDisconnect() {
		this.movePress = null;
		this.resizePress = null;
		releaseFullscreen(this.refs.panel);
	}
	/*
	 * The host is the cell of the owner's grid, so it carries the size its face
	 * draws at, the cells it spans as the properties the grid reads, the outer
	 * corners of its set it rounds (data-outer-corners), the variant
	 * and style the owner reads, the lift that stacks a lit tile over its neighbours,
	 * whether its content scrolls, which lets the owner's forwarded content take
	 * its own height, and a tile with no press or a busy one, which its owner's
	 * ring never sinks with.
	 */
	syncHostFlags() {
		this.setAttribute('data-size', this.sizeName());
		this.setAttribute('data-variant', this.variantName());
		if (this.isGlass()) {
			this.setAttribute('data-style', 'glass');
		} else {
			this.removeAttribute('data-style');
		}
		this.toggleAttribute('data-lifted', this.state.lit === true);
		this.toggleAttribute('data-expanded', this.state.expanded === true);
		this.toggleAttribute('data-busy', this.isBusy());
		this.toggleAttribute('data-scroll', this.scrolls());
		this.toggleAttribute('data-bleed', this.bleeds());
		if (this.isPressable()) {
			this.removeAttribute('data-press');
		} else {
			this.setAttribute('data-press', 'none');
		}
		this.writeMeasure('--metro-span-columns', this.state.spanColumns);
		this.writeMeasure('--metro-span-rows', this.state.spanRows);
		const corners = String(this.state.outerCorners ?? '').trim();
		if (corners === '') {
			this.removeAttribute('data-outer-corners');
		} else {
			this.setAttribute('data-outer-corners', corners);
		}
	}
	// A positive amount is written on the host in its unit, and anything else takes the property off.
	writeMeasure(property, amount, unit = '') {
		if (amount > 0) {
			this.style.setProperty(property, `${amount}${unit}`);
			return;
		}
		this.style.removeProperty(property);
	}
	// The box a drag holds the tile at, as the properties its owner's grid sizes the host by. None leaves the host to its cells.
	writeStretch() {
		const stretch = this.state.stretch;
		this.writeMeasure('--metro-stretch-inline', stretch?.inline, 'px');
		this.writeMeasure('--metro-stretch-block', stretch?.block, 'px');
	}
	/*
	 * The content zone lists one row while content names a registered element
	 * class. Content whose state declares tabStop takes the tile's in it.
	 */
	syncContentRows() {
		const contentState = isPlainObject(this.state.contentState) ? this.state.contentState : {};
		const declaredState = this.declared().contentState;
		const row = {
			...(isPlainObject(declaredState) ? declaredState : NO_DECLARATION),
			...contentState,
			id: this.state.itemId,
		};
		if (this.contentTakesTabStop()) {
			row.tabStop = this.contentTabStop();
		}
		this.state.contentRows = appContentRows(this.state.content, row);
	}
	contentTakesTabStop() {
		const Content = this.state.content;
		return isWebComponentClass(Content) && hasOwn(Content.ensureMergedState(), 'tabStop');
	}
	/*
	 * The content's controls join the Tab order on the tile that holds its
	 * owner's one Tab stop, as the tools do, so Tab walks the face, its content
	 * and its tools, then leaves the hub. Inside a press nothing takes a stop.
	 */
	contentTabStop() {
		return !this.isPressable() && this.state.tabStop === true;
	}
	contentRow(row) {
		return mountAppContent(this.state.content, row);
	}
	// The backdrop's class: the tile's own, else a sparkline while it has a trend, else none.
	backdropClass() {
		if (isWebComponentClass(this.state.backdrop)) {
			return this.state.backdrop;
		}
		return isArray(this.state.trend) && this.state.trend.length > 0 ? UISparkline : null;
	}
	/*
	 * The backdrop lists one row while it names a registered element class. A
	 * trend is a sparkline's values, drawn as an area with no tips and no
	 * guides, since nothing behind the face takes a pointer.
	 */
	syncBackdropRows() {
		if (isWebComponentClass(this.state.backdrop)) {
			const backdropState = isPlainObject(this.state.backdropState) ? this.state.backdropState : {};
			this.state.backdropRows = appContentRows(this.state.backdrop, {
				...backdropState,
				id: this.state.itemId,
			});
			return;
		}
		this.state.backdropRows = appContentRows(this.backdropClass(), {
			id: this.state.itemId,
			values: this.state.trend,
			variant: 'area',
			showTips: false,
			crosshair: 'none',
		});
	}
	backdropRow(row) {
		return mountAppContent(this.backdropClass(), row);
	}
	// A small tile has room for its icon alone, so it draws no backdrop.
	hideBackdrop() {
		return this.isSmall() || this.state.backdropRows.length === 0;
	}
	backdropFadeName() {
		const fade = this.state.backdropFade;
		return BACKDROP_FADES.has(fade) ? fade : 'soft';
	}
	hasItemContent() {
		return this.state.contentRows.length > 0;
	}
	sizeName() {
		return tileSizeName(this.state.size);
	}
	// What this tile's class and its content's class declare for it (static metroTile).
	declared() {
		return declaredTile(this.constructor, this.state.content);
	}
	isPressable() {
		return (this.state.pressable ?? this.declared().pressable) !== false;
	}
	// At work, so its press waits. Disabled wins.
	isBusy() {
		return this.state.busy === true && this.state.disabled !== true;
	}
	scrolls() {
		return (this.state.scroll ?? this.declared().scroll) === true;
	}
	bleeds() {
		return (this.state.bleed ?? this.declared().bleed) === true;
	}
	variantName() {
		const variant = this.state.variant || this.declared().variant;
		return METRO_TILE_VARIANTS.has(variant) ? variant : 'part';
	}
	// glass is the one style. Anything else is none.
	isGlass() {
		return (this.state.style || this.declared().style) === 'glass';
	}
	isSmall() {
		return this.sizeName() === 'small';
	}
	// A face count that changed under the face on show leaves it on the tile's own.
	settleFace() {
		if (this.state.face >= this.faceCount()) {
			this.state.face = 0;
		}
	}
	/**
	 * How many faces the tile turns through: its own, then each of its faces.
	 * A small tile has room for its icon alone, so it never turns.
	 * @returns {number} The count, at least 1.
	 */
	faceCount() {
		if (this.isSmall() || !isArray(this.state.faces)) {
			return 1;
		}
		return 1 + this.state.faces.length;
	}
	// The fields the face on show reads: the tile's own, or one of its faces.
	shownFace() {
		const face = this.state.face;
		if (face > 0 && face < this.faceCount()) {
			const extra = this.state.faces[face - 1];
			return isPlainObject(extra) ? extra : {};
		}
		return this.state;
	}
	faceIcon() {
		return this.shownFace().icon || (this.state.face === 0 ? '' : this.state.icon);
	}
	faceFigure() {
		return String(this.shownFace().figure ?? '');
	}
	faceUnit() {
		return String(this.shownFace().unit ?? '');
	}
	faceCaption() {
		return String(this.shownFace().caption ?? '');
	}
	faceDescription() {
		return String(this.shownFace().description ?? '');
	}
	faceImage() {
		return String(this.shownFace().image ?? '');
	}
	hideFigure() {
		return this.isSmall() || this.faceFigure() === '';
	}
	hideIcon() {
		return this.faceIcon() === '';
	}
	// Beside a figure the icon steps back to the corner, so the figure leads.
	iconBeside() {
		return !this.hideFigure();
	}
	// A small tile centres its icon; every other face runs from its top to its foot.
	faceJustify() {
		return this.isSmall() ? 'center' : 'between';
	}
	faceAlign() {
		return this.isSmall() ? 'center' : undefined;
	}
	topJustify() {
		return this.isSmall() ? 'center' : 'between';
	}
	hideCaption() {
		return this.isSmall() || this.faceCaption() === '';
	}
	// A description needs the width of a wide or a large tile.
	hideDescription() {
		const size = this.sizeName();
		return (size !== 'wide' && size !== 'large') || this.faceDescription() === '';
	}
	hideImage() {
		return this.faceImage() === '';
	}
	// The picture is in the face only while the face names one; a face without one holds no image element.
	artPart() {
		if (this.hideImage()) {
			return '';
		}
		return this.htmlElement`<img #art class="metro-tile-art" src=${this.faceImage} alt="" loading="lazy" decoding="async" draggable="false">`;
	}
	// The picture the face shows, or null while it shows none.
	artElement() {
		return this.hideImage() ? null : this.refs.art ?? null;
	}
	/*
	 * A picture covers the face, whatever the variant, so the face is a picture
	 * ground: its words take the light ink, in every theme, over the scrim. The
	 * art variant is one even before its picture loads.
	 */
	isPictureGround() {
		return this.isArt() || !this.hideImage();
	}
	/*
	 * The scrim under the words of a face that shows a picture: the tile's own,
	 * else the gradient. A face without a picture is its own ground, a fill its
	 * words already read on, so a dark band there would only shadow it. A small
	 * tile shows no words and content that bleeds leaves no foot, so neither
	 * takes one either.
	 */
	scrimName() {
		if (this.isSmall() || this.bleeds() || this.hideImage()) {
			return 'none';
		}
		return SCRIMS.has(this.state.scrim) ? this.state.scrim : 'gradient';
	}
	hideScrim() {
		return this.scrimName() === 'none';
	}
	// The scrim is in the face only while the face takes one.
	scrimPart() {
		if (this.hideScrim()) {
			return '';
		}
		return this.htmlElement`<span class="metro-tile-scrim" aria-hidden="true" data-scrim=${this.scrimName}></span>`;
	}
	hideUnit() {
		return this.faceUnit() === '';
	}
	/**
	 * Turn to the next face: the copy on show slides away in its lane and the
	 * picture with it, the tile takes the next face's fields, and both slide
	 * in. A tile with one face, or one already turning, does not turn.
	 * @returns {Promise<boolean>} Whether the tile turned.
	 */
	async turn() {
		const count = this.faceCount();
		const copy = this.refs.copy;
		if (count < 2 || this.turning || !copy) {
			return false;
		}
		this.turning = true;
		const motion = panelSwitchFrames({
			mode: this.state.turnTransition,
			direction: 1,
			axis: 'y',
		});
		const leavingCopy = playPanelOut(copy, motion);
		const leavingArt = playPanelOut(this.artElement(), motion);
		const left = await settlePanelOut(leavingCopy);
		await settlePanelOut(leavingArt);
		if (left && this.isConnected) {
			this.state.face = (this.state.face + 1) % count;
			playPanelIn(copy, motion);
			playPanelIn(this.artElement(), motion);
		}
		leavingCopy?.cancel();
		leavingArt?.cancel();
		this.turning = false;
		return left;
	}
	/**
	 * The tile's bold colour: its named hue, or the palette slot its id hashes
	 * to, so a tile keeps its colour wherever it moves.
	 * @returns {string} A CSS colour.
	 */
	hueColor() {
		return metroHue(this.state.hue, textSlot(this.state.itemId || this.state.label, METRO_HUES.length));
	}
	hueStyle() {
		return `--metro-hue:${this.hueColor()};--metro-ink:${SERIES_INK}`;
	}
	/*
	 * The face's lit mark. A solid tile always fills with its hue and a tint
	 * tile always wears its tint. A part takes the tint while the owner's ring
	 * is on it, glass or not, an art tile keeps its picture, and a none tile
	 * leaves the frame to its content.
	 */
	litMark() {
		const variant = this.variantName();
		if (variant === 'solid') {
			return 'solid';
		}
		if (variant === 'tint' || (variant !== 'art' && variant !== 'none' && this.state.lit === true)) {
			return 'tint';
		}
		return undefined;
	}
	// The art variant covers the tile with its picture, and its ground stays dark in every theme.
	isArt() {
		return this.variantName() === 'art';
	}
	// The ring's mode: a busy tile runs the busy tail, else the tile's own flowBorder.
	flowMode() {
		return this.isBusy() ? 'busy' : this.state.flowBorder;
	}
	// The words of the tile's own flowing border, or none: a lit tile leaves the flow to the owner's ring that draws its hover.
	flowWords() {
		const mode = this.flowMode();
		if (mode === 'lit') {
			return this.state.glideHover === true ? undefined : 'hover';
		}
		if (mode === 'off' && this.flowLook !== '') {
			return `off ${this.flowLook}`;
		}
		return FLOW_WORDS.get(mode);
	}
	// The art variant's crisp rim over its picture, inside the border every tile shares. A box draws it or a flowing border, so the tile's own ring takes its place.
	artEdge() {
		return this.isArt() && this.flowWords() === undefined ? 'inside' : undefined;
	}
	tileWord(key) {
		return mergeWords(TILE_WORDS, this.state.words)[key];
	}
	resizeWord() {
		return this.tileWord('resize');
	}
	// Pin names what a press does: Unpin while the tile holds its place.
	pinWord() {
		return this.tileWord(this.isPinned() ? 'unpin' : 'pin');
	}
	removeWord() {
		return this.tileWord('remove');
	}
	isPinned() {
		return this.state.pinned === true;
	}
	// A small tile shows no label, so its words leave the view and stay the control's name, and the label is its tooltip.
	labelClass() {
		return classList('metro-tile-label', this.isSmall() && 'visually-hidden');
	}
	smallTip() {
		return this.isSmall() ? this.state.label : '';
	}
	/*
	 * The press's name: the label first, then what the face says, so a figure
	 * and its unit read as words (48 commits, not 48commits). Forwarded content
	 * names itself where it is read.
	 */
	controlName() {
		const parts = [String(this.state.label ?? '')];
		if (!this.hideFaceCopy() && !this.isSmall()) {
			const figure = [this.faceFigure(), this.faceUnit()].filter(Boolean).join(' ');
			parts.push([figure, this.faceCaption()].filter(Boolean).join(' '));
			parts.push(this.statusLabel());
		}
		if (!this.hideBadge()) {
			parts.push(String(this.state.badge));
		}
		return parts.filter(Boolean).join(', ') || undefined;
	}
	// The one Tab stop of the hub is 0 and every other tile -1 (roving tabindex).
	controlTabIndex() {
		return this.state.tabStop === true ? '0' : '-1';
	}
	statusLabel() {
		return String(this.state.status?.label ?? '');
	}
	statusTone() {
		return String(this.state.status?.tone ?? 'neutral');
	}
	hideStatus() {
		return this.isSmall() || this.statusLabel() === '';
	}
	hideBadge() {
		return this.state.badge === '' || this.state.badge == null;
	}
	hideMarks() {
		return this.hideStatus() && this.hideBadge();
	}
	meterValue() {
		const meter = Number(this.state.meter);
		if (!Number.isFinite(meter) || meter < 0) {
			return -1;
		}
		return Math.min(1, meter) * 100;
	}
	hideMeter() {
		return this.meterValue() < 0;
	}
	// The meter takes the status tone, and the text ink when the tile names none: never the theme accent.
	meterTone() {
		const tone = this.state.status?.tone;
		return tone && tone !== 'neutral' ? tone : 'primary';
	}
	// The item's content, or the owner's forwarded content, takes the face's place.
	hideFaceCopy() {
		return this.state.hasContent === true || this.hasItemContent();
	}
	hideContent() {
		return !this.hideFaceCopy();
	}
	// A forwarding slot with nothing behind it is empty (isSlotFilled flattens).
	handleContentSlot() {
		this.state.hasContent = isSlotFilled(this.refs.content_slot);
	}
	/*
	 * The content of a tile with no press takes no press while its owner
	 * customizes or the tile is disabled, so a press there reaches the face and
	 * moves the tile, and Tab passes it.
	 */
	contentInert() {
		return !this.isPressable() && (this.state.editing === true || this.state.disabled === true);
	}
	groupDisabled() {
		return this.state.disabled === true ? 'true' : undefined;
	}
	/*
	 * A busy press waits: aria-disabled says so and the face keeps its focus,
	 * where disabled would take it out of reach. A face with no press leaves it
	 * off, since on a group it would reach the content's controls too.
	 */
	pressWaits() {
		return this.isBusy() ? 'true' : undefined;
	}
	/*
	 * F2 on the face of a tile with no press hands focus to its content: to
	 * the content's own focus() when it has one, else to the first control Tab
	 * reaches in it. Content with nothing to focus leaves focus on the face.
	 */
	enterContent() {
		focusInto(this.contentElement(), this.refs.content);
	}
	// The element of the content class the tile draws, or null while it names none.
	contentElement() {
		return this.mountedOf(this.state.content);
	}
	// The element of a content class the tile mounted, or null.
	mountedOf(Content) {
		return isWebComponentClass(Content) ? this.findChild((child) => {
			return child instanceof Content;
		}) : null;
	}
	// ── Panel ────────────────────────────────────────────────────────────
	panelClass() {
		return panelContent(this.state.expand);
	}
	/*
	 * The panel lists one row while the tile is open, so its content is built as
	 * it opens and leaves as it closes, and nothing in a closed tile takes focus.
	 * A panel on the whole screen leaves it, and every overlay the content opened
	 * closes with it.
	 */
	syncPanelRows() {
		const Panel = this.panelClass();
		if (this.state.expanded !== true || Panel === null) {
			if (this.state.panelRows.length > 0) {
				this.leavePanelScreen();
				closeLayersWithin(this, 'leave');
				this.state.panelRows = [];
			}
			return;
		}
		const contentState = this.state.expand.contentState;
		this.state.panelRows = appContentRows(Panel, {
			...(isPlainObject(contentState) ? contentState : NO_DECLARATION),
			id: this.state.itemId,
		});
	}
	panelRow(row) {
		return mountAppContent(this.panelClass(), row);
	}
	hidePanel() {
		return this.state.expanded !== true || this.panelClass() === null;
	}
	// The title bar's settings: expand.bar, else every default.
	panelBar() {
		const bar = this.state.expand?.bar;
		return isPlainObject(bar) ? bar : NO_DECLARATION;
	}
	// bar false leaves the title bar out, so the content starts at the panel's top.
	hidePanelBar() {
		return this.state.expand?.bar === false;
	}
	// The bar's heading: its own, else the tile's label. It names the panel too.
	panelHeading() {
		const heading = this.panelBar().heading;
		return isString(heading) && heading !== '' ? heading : this.state.label;
	}
	// The side the controls keep: end, or start.
	panelBarSide() {
		return this.panelBar().side === 'start' ? 'start' : 'end';
	}
	// The heading sits opposite the controls, or in the bar's centre.
	panelBarPlace() {
		return this.panelBar().place === 'center' ? 'center' : 'opposite';
	}
	// The bar's two controls show unless the tile's expand.bar turns one off.
	showPanelScreen() {
		return this.panelBar().fullscreen !== false;
	}
	showPanelCloser() {
		return this.panelBar().close !== false;
	}
	// The fullscreen control puts the panel on the whole screen, or brings it back to the tile.
	handlePanelScreen(domEvent) {
		domEvent.stopPropagation();
		toggleFullscreen(this.refs.panel);
	}
	/*
	 * The whole screen changed. Focus cannot reach the face while the panel
	 * holds the screen, so a panel that closed there holding focus hands it to
	 * the face once the screen is left, a frame on.
	 */
	async syncPanelScreen() {
		this.state.panelScreen = isFullscreen(this.refs.panel);
		if (this.state.panelScreen || this.refocusOnScreenExit !== true) {
			return;
		}
		this.refocusOnScreenExit = false;
		await this.nextFrame();
		if (this.isConnected && this.state.expanded !== true) {
			this.focus(FOCUS_IN_PLACE);
		}
	}
	// A panel that closes leaves the whole screen first, noting whether it held focus.
	leavePanelScreen() {
		const panel = this.refs.panel;
		if (!isFullscreen(panel)) {
			return;
		}
		this.refocusOnScreenExit = containsDeep(panel, deepestActiveElement());
		releaseFullscreen(panel);
	}
	// The press of a tile that opens says whether it is open.
	pressExpanded() {
		return this.panelClass() === null ? undefined : String(this.state.expanded === true);
	}
	/**
	 * The open panel takes focus: its content's own focus(), else the first
	 * control in it, else the bar's close, else its fullscreen control, else the
	 * panel. It waits for the content to mount, and leaves the scroll to its
	 * owner, which keeps the panel in view.
	 * @returns {Promise<void>} Settles once focus has moved.
	 */
	async enterPanel() {
		await this.panelElement()?.lifecycle?.whenMounted;
		if (this.state.expanded !== true) {
			return;
		}
		if (!focusInto(this.panelElement(), this.refs.panel_body, FOCUS_IN_PLACE)) {
			this.focusPanelFallback();
		}
	}
	// Where focus lands when the content takes none: the bar's outermost control that shows, else the panel itself.
	focusPanelFallback() {
		if (this.panelBarBox()?.focusControl(FOCUS_IN_PLACE)) {
			return;
		}
		this.refs.panel?.focus(FOCUS_IN_PLACE);
	}
	panelElement() {
		return this.mountedOf(this.panelClass());
	}
	// The tile asks its owner to close it; the owner writes expanded.
	askClose() {
		this.emit('metro-tile:close', {
			id: this.state.itemId,
		});
	}
	handlePanelClose(domEvent) {
		domEvent.stopPropagation();
		this.askClose();
	}
	/*
	 * Escape anywhere in the panel closes it, unless the content keeps it (a
	 * popover or a menu inside closes first) or the panel is on the whole
	 * screen, which that Escape leaves first.
	 */
	handlePanelKey(domEvent) {
		if (domEvent.key !== 'Escape' || domEvent.altKey || domEvent.ctrlKey || domEvent.metaKey) {
			return;
		}
		if (isFullscreen(this.refs.panel) || escapeHandled(domEvent, this)) {
			return;
		}
		domEvent.preventDefault();
		this.askClose();
	}
	// A press in the open panel is the panel's: the stage's grab pan leaves it, so a drag selects words and moves a slider.
	claimPanelPress(domEvent) {
		claimPress(domEvent);
	}
	/**
	 * The reader reached this tile: the keys, a press or the pointer. Its
	 * content hears onTileEnter(), and the tile emits metro-tile:enter. The
	 * owner calls it once the tile it left has had leave().
	 * @returns {void}
	 */
	enter() {
		this.contentElement()?.onTileEnter?.();
		this.emit('metro-tile:enter', {
			id: this.state.itemId,
		});
	}
	/**
	 * The reader moved on to another tile. Every overlay the tile's content
	 * opened closes, as a layer of the layer stack (reason 'leave'): a popover,
	 * a floating panel, a hover card, a dialog. Its content hears
	 * onTileLeave(), and the tile emits metro-tile:leave. The owner calls it
	 * before the next tile takes focus, so a surface that hands focus back as it
	 * closes never pulls the keys back.
	 * @returns {void}
	 */
	leave() {
		closeLayersWithin(this, 'leave');
		this.contentElement()?.onTileLeave?.();
		this.emit('metro-tile:leave', {
			id: this.state.itemId,
		});
	}
	/*
	 * On the face, Enter or Space selects the tile, once per press however long
	 * the key is held, and F2 steps into the content; the arrows go on to the
	 * owner, which walks the tiles. While the owner customizes, Space and Enter
	 * are its grab. Escape inside the content steps back to the face, unless
	 * the content keeps it.
	 */
	handleGroupKey(domEvent) {
		if (domEvent.defaultPrevented || domEvent.altKey || domEvent.ctrlKey || domEvent.metaKey) {
			return;
		}
		if (domEvent.composedPath()[0] === this.refs.control) {
			if (this.state.editing === true || this.state.disabled === true) {
				return;
			}
			if (FACE_PRESS_KEYS.has(domEvent.key)) {
				domEvent.preventDefault();
				if (domEvent.repeat !== true) {
					this.handleActivate(domEvent);
				}
			} else if (domEvent.key === CONTENT_ENTRY_KEY) {
				domEvent.preventDefault();
				this.enterContent();
			}
			return;
		}
		if (domEvent.key === 'Escape' && !escapeHandled(domEvent, this)) {
			domEvent.preventDefault();
			this.focus();
		}
	}
	tileAction() {
		return navAction(this.state);
	}
	// While the owner customizes a press moves nothing and goes nowhere, and a tile that opens as a panel opens on its press, so either draws a button.
	linkHref() {
		if (this.state.editing === true || this.panelClass() !== null) {
			return '';
		}
		return navLinkHref(this.state);
	}
	linkRel() {
		return navLinkRel(this.state);
	}
	/**
	 * The press an owner lights, measures and moves focus to.
	 * @returns {HTMLElement|null} The control.
	 */
	controlElement() {
		return this.refs.control ?? null;
	}
	focus(options) {
		this.refs.control?.focus(options);
	}
	handleActivate(domEvent) {
		if (this.state.disabled === true || this.state.editing === true || this.isBusy()) {
			domEvent?.preventDefault?.();
			return;
		}
		this.emit('metro-tile:select', {
			id: this.state.itemId,
			action: navAction(this.state),
			href: navLinkHref(this.state),
		});
	}
	/*
	 * While its owner customizes, a press on the face that travels past the
	 * drag threshold asks to move the tile; a click never lifts it. The owner
	 * takes the pointer from there (DragReorder), so this press captures none.
	 */
	syncMovePress() {
		if (this.state.editing !== true || this.movePress) {
			return;
		}
		this.movePress = createPointerDrag(this, {
			receiver: this,
			pointerCapture: false,
			enabled: this.acceptMovePress,
			onPress: this.claimMovePress,
			onStart: this.emitMoveGrab,
		});
		this.resizePress = createPointerDrag(this, {
			receiver: this,
			enabled: this.acceptResizePress,
			onPress: this.noteResizeEdge,
			onStart: this.emitResizeStart,
			onMove: this.emitResizeMove,
			onEnd: this.emitResizeEnd,
		});
		const unsubs = this.gestureUnsubs ??= new Set();
		unsubs.add(this.movePress);
		unsubs.add(this.resizePress);
	}
	/*
	 * A press on Resize or a grip that travels sizes the tile while its owner
	 * customizes and lets a drag do it. The drag takes the pointer, so the
	 * stage's grab pan leaves it, and a press on Resize that never travels
	 * stays Resize's own click.
	 */
	acceptResizePress(domEvent) {
		const state = this.state;
		if (state.editing !== true || state.dragResize === false || state.resizable === false || state.disabled === true) {
			return false;
		}
		return this.resizeEdgeOf(domEvent) !== '';
	}
	// What a press sizes the tile by: inline or block on a grip, corner on Resize, '' anywhere else.
	resizeEdgeOf(domEvent) {
		const path = domEvent.composedPath();
		if (path.includes(this.gripInlineBox())) {
			return 'inline';
		}
		if (path.includes(this.gripBlockBox())) {
			return 'block';
		}
		return path.includes(this.resizeBox()) ? 'corner' : '';
	}
	/*
	 * The press notes what it sizes the tile by. A grip takes no focus of its
	 * own, so a press there is the tile's, as a move press is: no text
	 * selection and no native drag, and the tile takes focus, so Escape reaches
	 * its owner while the edge is in hand. Resize is a button and keeps its own.
	 */
	noteResizeEdge(session, domEvent) {
		this.resizeEdge = this.resizeEdgeOf(domEvent);
		if (this.resizeEdge !== 'corner') {
			this.claimMovePress(session, domEvent);
		}
	}
	/*
	 * Past the threshold the press is a drag: the tile marks the edge in hand,
	 * and the owner takes the edge, where the press went down and the point it
	 * reached.
	 */
	emitResizeStart(session) {
		this.setAttribute('data-resizing', this.resizeEdge);
		this.emit('metro-tile:resize-start', {
			id: this.state.itemId,
			edge: this.resizeEdge,
			originX: session.originX,
			originY: session.originY,
			clientX: session.clientX,
			clientY: session.clientY,
		});
	}
	emitResizeMove(session) {
		if (session.moved) {
			this.emitResizePoint('metro-tile:resize-move', session);
		}
	}
	/*
	 * The drag ends: a release asks for the box it reached, and anything else
	 * (a cancelled pointer, a window that lost focus) asks for nothing. A press
	 * that never travelled ends here too, and its click steps the size.
	 */
	emitResizeEnd(session, domEvent) {
		if (!session.moved) {
			return;
		}
		this.removeAttribute('data-resizing');
		this.emit('metro-tile:resize-end', {
			id: this.state.itemId,
			clientX: session.clientX,
			clientY: session.clientY,
			cancel: domEvent?.type !== 'pointerup',
		});
	}
	emitResizePoint(eventName, session) {
		this.emit(eventName, {
			id: this.state.itemId,
			clientX: session.clientX,
			clientY: session.clientY,
		});
	}
	/*
	 * The arrow keys on Resize ask for a cell more or less, toward the inline
	 * end and the foot, so the keys size a tile as a drag does. The walk among
	 * the tiles leaves them to Resize.
	 */
	handleResizeKey(domEvent) {
		const step = RESIZE_KEYS.get(domEvent.key);
		if (!step || domEvent.altKey || domEvent.ctrlKey || domEvent.metaKey || this.state.editing !== true || this.state.dragResize === false) {
			return;
		}
		domEvent.preventDefault();
		domEvent.stopPropagation();
		const inline = inlineIsRtl(this) ? -1 : 1;
		this.emit('metro-tile:resize-step', {
			id: this.state.itemId,
			columns: step.columns * inline,
			rows: step.rows,
		});
	}
	/*
	 * A press moves the tile while its owner customizes, from anywhere on the
	 * face but its tools, which keep their own presses. A pinned tile leaves
	 * the press unclaimed, so a drag from it pans its owner's stage.
	 */
	acceptMovePress(domEvent) {
		return this.state.editing === true && this.state.disabled !== true && !this.isPinned() && !domEvent.composedPath().includes(this.toolsBox());
	}
	/*
	 * The press is the tile's: no text selection and no native drag. Claimed,
	 * it focuses nothing, so the tile takes focus here and the keys work
	 * straight after a click.
	 */
	claimMovePress(session, domEvent) {
		domEvent.preventDefault();
		this.focus(FOCUS_IN_PLACE);
	}
	// Past the threshold the press is a drag. The owner lifts the tile from where the press began.
	emitMoveGrab(session) {
		this.emit('metro-tile:grab', {
			id: this.state.itemId,
			clientX: session.originX,
			clientY: session.originY,
			pointerId: session.pointerId,
		});
	}
	handleResize() {
		this.emit('metro-tile:resize', {
			id: this.state.itemId,
		});
	}
	// Pin asks for the state a press turns it to; the owner writes pinned.
	handlePin() {
		this.emit('metro-tile:pin', {
			id: this.state.itemId,
			pinned: !this.isPinned(),
		});
	}
	handleRemove() {
		this.emit('metro-tile:remove', {
			id: this.state.itemId,
		});
	}
	backdropPart() {
		if (this.hideBackdrop()) {
			return '';
		}
		return this.htmlElement`<span class="metro-tile-backdrop" aria-hidden="true" inert data-fade=${this.backdropFadeName}>${this.list('backdropRows', this.backdropRow)}</span>`;
	}
	unitPart() {
		if (this.hideUnit()) {
			return '';
		}
		return this.htmlElement`<span class="metro-tile-unit">${this.faceUnit}</span>`;
	}
	figurePart() {
		if (this.hideFigure()) {
			return '';
		}
		return this.htmlElement`<span class="metro-tile-figure" data-direction="row" data-wrap data-align="baseline">
			<span class="metro-tile-number">${this.faceFigure}</span>
			${this.unitPart}
		</span>`;
	}
	captionPart() {
		if (this.hideCaption()) {
			return '';
		}
		return this.htmlElement`<span class="metro-tile-caption">${this.faceCaption}</span>`;
	}
	descriptionPart() {
		if (this.hideDescription()) {
			return '';
		}
		return this.htmlElement`<span class="metro-tile-description">${this.faceDescription}</span>`;
	}
	statusPart() {
		if (this.hideStatus()) {
			return '';
		}
		return this.htmlElement`<ui-badge .state.label=${this.statusLabel} .state.tone=${this.statusTone} .state.size=${'sm'} .state.dot=${true}></ui-badge>`;
	}
	badgePart() {
		if (this.hideBadge()) {
			return '';
		}
		return this.htmlElement`<ui-badge .state.label=${this.state.badge} .state.size=${'sm'} .state.surface=${'bold'}></ui-badge>`;
	}
	marksPart() {
		if (this.hideMarks()) {
			return '';
		}
		return this.htmlElement`<span class="metro-tile-marks" data-direction="row" data-align="center" data-gap="xs" data-flex="none">
			${this.statusPart}
			${this.badgePart}
		</span>`;
	}
	meterPart() {
		if (this.hideMeter()) {
			return '';
		}
		return this.htmlElement`<ui-progress-bar class="metro-tile-meter" aria-hidden="true" .state.value=${this.meterValue} .state.size=${'xs'} .state.showValue=${false} .state.tone=${this.meterTone}></ui-progress-bar>`;
	}
	/*
	 * The face: the picture, the backdrop over it, and the copy (the icon or the
	 * figure, and the lines under it) in a lane that stops above the foot. A turn
	 * moves the picture and the copy; the lane clips the copy, so turning words
	 * never cross the label. The backdrop is the tile's, not a face's, so it
	 * holds still, and so does the scrim, which lies over both and under the
	 * words. The scrim follows the lane, since its top edge is anchored to the
	 * lines inside it. The lane keeps ?hidden (ref): turn() slides the copy
	 * inside it out and back in, and a tile whose content covers the copy
	 * still turns its picture. The glyph keeps ?hidden (motion): its ui-icon swaps
	 * as a turn changes the face's icon, which needs it mounted and shown.
	 */
	faceView() {
		return this.htmlElement`
			<span class="metro-tile-face">
				${this.artPart}
				${this.backdropPart}
				<span class="metro-tile-lane" ?hidden=${this.hideFaceCopy}>
					<span #copy class="metro-tile-copy" data-direction="column" data-justify=${this.faceJustify} data-align=${this.faceAlign} data-gap="xs">
						<span class="metro-tile-top" data-direction="row" data-align="start" data-justify=${this.topJustify} data-gap="sm">
							${this.figurePart}
							<ui-icon class="metro-tile-glyph" .state.name=${this.faceIcon} ?hidden=${this.hideIcon} ?data-beside=${this.iconBeside} aria-hidden="true"></ui-icon>
						</span>
						<span class="metro-tile-lines" data-direction="column" data-gap="2xs">
							${this.captionPart}
							${this.descriptionPart}
						</span>
					</span>
				</span>
				${this.scrimPart}
			</span>
		`;
	}
	/**
	 * The label's own colour (labelColor), as the custom property its rule
	 * reads, or none. A solid face keeps the ink that reads on its hue.
	 * @returns {string} A custom property declaration, or ''.
	 */
	labelStyle() {
		const color = hexColor(this.state.labelColor);
		return color === '' ? '' : `--metro-tile-label-color:${color}`;
	}
	// The label at the foot, and the marks beside it: the status and the badge. Content that bleeds covers the foot's place, so the foot leaves.
	footView() {
		if (this.bleeds()) {
			return '';
		}
		return this.htmlElement`
			<span class="metro-tile-foot" data-direction="row" data-align="center" data-justify="between" data-gap="sm">
				<span class=${this.labelClass} style=${this.labelStyle}>${this.state.label}</span>
				${this.marksPart}
			</span>
		`;
	}
	// The scrolling content's edge treatment: a shade at both ends with scrollShadow, else the fade.
	contentShadow() {
		return this.state.scrollShadow === true ? 'both' : 'none';
	}
	/*
	 * The item's content, or the owner's forwarded content, takes the face's
	 * room. While the item names content the slot steps aside, so one fills the
	 * room. With scroll on, it runs down that room in a ui-scroll-area, so a
	 * long list or a feed reads in one tile. The content box and its slot keep
	 * ?hidden (slot): hideContent reads hasContent, which the slot's slotchange
	 * writes, and the slot must stay to hear it.
	 */
	contentView() {
		if (this.scrolls()) {
			return this.htmlElement`
				<span #content class="metro-tile-content" ?hidden=${this.hideContent} ?inert=${this.contentInert}>
					<ui-scroll-area class="metro-tile-scroll" .state.maxHeight=${''} .state.scrollbar=${'none'} .state.tabStop=${false} .state.scrollChain=${true} .state.shadow=${this.contentShadow}>
						${this.list('contentRows', this.contentRow)}
						<slot #content_slot name="content" ?hidden=${this.hasItemContent} @slotchange=${this.handleContentSlot}></slot>
					</ui-scroll-area>
				</span>
			`;
		}
		return this.htmlElement`<span #content class="metro-tile-content" ?hidden=${this.hideContent} ?inert=${this.contentInert}>${this.list('contentRows', this.contentRow)}<slot #content_slot name="content" ?hidden=${this.hasItemContent} @slotchange=${this.handleContentSlot}></slot></span>`;
	}
	faceParts() {
		return this.htmlElement`
			<span class="metro-tile-body" data-grid>
				${this.faceView()}
				${this.contentView}
				${this.footView}
				${this.meterPart}
			</span>
		`;
	}
	linkFace() {
		return this.htmlElement`
			<a
				#control
				class="metro-tile metro-part"
				data-interactive
				?inert=${this.state.expanded}
				href=${this.linkHref}
				target=${this.state.target || undefined}
				rel=${this.linkRel}
				tabindex=${this.controlTabIndex}
				style=${this.hueStyle}
				tooltip=${this.smallTip}
				aria-label=${this.controlName}
				aria-disabled=${this.pressWaits}
				data-action=${this.tileAction}
				data-lit=${this.litMark}
				data-flow-border=${this.flowWords}
				data-art-edge=${this.artEdge}
				?data-picture-ground=${this.isPictureGround}
				?data-glide-hover=${this.state.glideHover}
				?data-lifted=${this.state.lit}
				?data-grabbed=${this.state.grabbed}
				draggable="false"
				@click=${this.handleActivate}>
				${this.faceParts()}
			</a>
		`;
	}
	buttonFace() {
		return this.htmlElement`
			<button
				#control
				type="button"
				class="metro-tile metro-part"
				?inert=${this.state.expanded}
				tabindex=${this.controlTabIndex}
				style=${this.hueStyle}
				tooltip=${this.smallTip}
				aria-label=${this.controlName}
				aria-disabled=${this.pressWaits}
				aria-expanded=${this.pressExpanded}
				data-action=${this.tileAction}
				data-lit=${this.litMark}
				data-flow-border=${this.flowWords}
				data-art-edge=${this.artEdge}
				?data-picture-ground=${this.isPictureGround}
				?data-glide-hover=${this.state.glideHover}
				?data-lifted=${this.state.lit}
				?data-grabbed=${this.state.grabbed}
				?data-editing=${this.state.editing}
				?data-pinned=${this.state.pinned}
				?disabled=${this.state.disabled}
				@click=${this.handleActivate}>
				${this.faceParts()}
			</button>
		`;
	}
	/*
	 * A tile with no press: the face is a group named as the press would be,
	 * and the content inside it takes the pointer's presses. It never sinks;
	 * the keys select it (handleGroupKey).
	 */
	groupFace() {
		return this.htmlElement`
			<div
				#control
				class="metro-tile metro-part"
				role="group"
				?inert=${this.state.expanded}
				tabindex=${this.controlTabIndex}
				style=${this.hueStyle}
				tooltip=${this.smallTip}
				aria-label=${this.controlName}
				aria-disabled=${this.groupDisabled}
				data-lit=${this.litMark}
				data-flow-border=${this.flowWords}
				data-art-edge=${this.artEdge}
				?data-picture-ground=${this.isPictureGround}
				?data-glide-hover=${this.state.glideHover}
				?data-lifted=${this.state.lit}
				?data-grabbed=${this.state.grabbed}
				?data-editing=${this.state.editing}
				?data-pinned=${this.state.pinned}
				@keydown=${this.handleGroupKey}>
				${this.faceParts()}
			</div>
		`;
	}
	// A link and a button cannot be one element, so only the face swaps.
	controlFace() {
		if (!this.isPressable()) {
			return this.groupFace();
		}
		if (this.linkHref() === '') {
			return this.buttonFace();
		}
		return this.linkFace();
	}
	// The tools sit beside the press, never in it: a button holds no button.
	hideTools() {
		return this.state.editing !== true;
	}
	hideResize() {
		return this.state.resizable === false;
	}
	// The tools follow their tile in the Tab order, so only the tab stop's tools are reached.
	toolTabIndex() {
		return this.state.tabStop === true ? 0 : -1;
	}
	/*
	 * What every action takes from the tile: its label as the tooltip that names
	 * it, the tools' disc size, and the tile's place in the Tab order.
	 */
	// The face is the disc the sheet draws round it, so its hover wash and glass are round too.
	actionFlags(item) {
		return {
			tooltip: item?.tooltip || item?.label || '',
			size: 'xs',
			radius: 'circle',
			tabIndex: this.toolTabIndex(),
		};
	}
	// The Tab stop moved, so the actions repaint their tabIndex in place.
	syncActionRows() {
		this.list('actions')?.reapplyRowState();
	}
	/*
	 * The actions hold the top corner at the end at rest. While the owner
	 * customizes the tools take it, an open tile's panel covers it, and a small
	 * tile or content that bleeds leaves no room.
	 */
	hideActions() {
		if (this.state.editing === true || this.state.expanded === true || this.isSmall() || this.bleeds()) {
			return true;
		}
		return !isArray(this.state.actions) || this.state.actions.length === 0;
	}
	// An action's press, reported as the tile's: its id and the action's, beside the tile's own select.
	handleAction(domEvent) {
		domEvent.stopPropagation();
		const action = domEvent.detail?.data?.id;
		if (action == null || action === '') {
			return;
		}
		this.emit('metro-tile:action', {
			id: this.state.itemId,
			action,
		});
	}
	/*
	 * A press that begins beside the face, on an action or a tool, presses that
	 * control alone, so the face and its owner's ring hold still under it. The
	 * mark only counts while the host is :active, and the next press rewrites it.
	 */
	notePress(domEvent) {
		this.toggleAttribute('data-press-aside', !domEvent.composedPath().includes(this.refs.control));
	}
	// A grip shows for each axis the owner lets a drag size the tile on, while Resize shows and a drag may size it.
	hideGrips() {
		return this.state.resizable === false || this.state.dragResize === false || this.state.disabled === true;
	}
	hideInlineGrip() {
		return this.hideGrips() || (this.state.resizeAxes !== 'both' && this.state.resizeAxes !== 'inline');
	}
	hideBlockGrip() {
		return this.hideGrips() || (this.state.resizeAxes !== 'both' && this.state.resizeAxes !== 'block');
	}
	// The resize glyph points out of the corner it sits in: the bottom one at the end.
	resizeIcon() {
		return inlineIsRtl(this) ? 'move-diagonal' : 'move-diagonal-2';
	}
	/**
	 * The tools box, or null while it is out of the DOM (not editing): a part
	 * that is out keeps its cached root, so the ref alone would answer a stale one.
	 * @returns {HTMLElement|null} The tools, or null.
	 */
	toolsBox() {
		return this.hideTools() ? null : this.refs.tools ?? null;
	}
	// The inline grip, or null while it is out of the DOM.
	gripInlineBox() {
		return this.hideTools() || this.hideInlineGrip() ? null : this.refs.grip_inline ?? null;
	}
	// The block grip, or null while it is out of the DOM.
	gripBlockBox() {
		return this.hideTools() || this.hideBlockGrip() ? null : this.refs.grip_block ?? null;
	}
	// The Resize button, or null while it is out of the DOM.
	resizeBox() {
		return this.hideTools() || this.hideResize() ? null : this.refs.resize ?? null;
	}
	gripInlinePart() {
		if (this.hideInlineGrip()) {
			return '';
		}
		return this.htmlElement`<span #grip_inline class="metro-tile-grip" data-edge="inline" aria-hidden="true"></span>`;
	}
	gripBlockPart() {
		if (this.hideBlockGrip()) {
			return '';
		}
		return this.htmlElement`<span #grip_block class="metro-tile-grip" data-edge="block" aria-hidden="true"></span>`;
	}
	resizePart() {
		if (this.hideResize()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button #resize class="metro-tile-tool metro-tile-resize" .state.icon=${this.resizeIcon} .state.tooltip=${this.resizeWord} .state.size=${'xs'} .state.radius=${'circle'} .state.tabIndex=${this.toolTabIndex} @icon-button:click=${this.handleResize} @keydown=${this.handleResizeKey}></ui-icon-button>`;
	}
	/*
	 * Pin and Remove sit at the top corner at the end, Remove outermost, and
	 * Resize in the bottom one, each on a disc of its own. The top start holds
	 * the face's figure or icon, so the face between them, a small tile's icon
	 * included, stays in view. Pin's name and tooltip say what a press does,
	 * Pin or Unpin, and its glyph fills while the tile holds its place. A name
	 * that changes with the state carries no pressed state beside it, or a
	 * reader would hear Unpin, pressed. Under them lie the grips, a band along
	 * the edge at the end and one along the foot: a drag on either sizes the
	 * tile across or down, as a window's edge does. They are for the pointer
	 * alone, since the arrow keys on Resize size the tile both ways.
	 */
	toolsView() {
		if (this.hideTools()) {
			return '';
		}
		return this.htmlElement`
			<span #tools class="metro-tile-tools" data-direction="column" data-justify="between" data-align="end" style=${this.hueStyle}>
				${this.gripInlinePart}
				${this.gripBlockPart}
				<span class="metro-tile-tools-top" data-direction="row" data-gap="xs">
					<ui-icon-button class="metro-tile-tool metro-tile-pin" .state.icon=${'pin'} .state.iconFilled=${this.isPinned} .state.tooltip=${this.pinWord} .state.size=${'xs'} .state.radius=${'circle'} .state.tabIndex=${this.toolTabIndex} @icon-button:click=${this.handlePin}></ui-icon-button>
					<ui-icon-button class="metro-tile-tool metro-tile-remove" .state.icon=${'x'} .state.tooltip=${this.removeWord} .state.size=${'xs'} .state.radius=${'circle'} .state.tabIndex=${this.toolTabIndex} @icon-button:click=${this.handleRemove}></ui-icon-button>
				</span>
				${this.resizePart}
			</span>
		`;
	}
	/*
	 * The actions lie over the top corner at the end, beside the press, since a
	 * button holds no button. Each is an icon button on a disc of the tools'
	 * kind, and one the page hides leaves the row.
	 */
	actionsView() {
		if (this.hideActions()) {
			return '';
		}
		return this.htmlElement`
			<span #actions class="metro-tile-actions" data-direction="row" data-gap="xs" @icon-button:click=${this.handleAction}>
				${this.filter('actions', IconButtonBase, 'hidden', this.actionRows)}
			</span>
		`;
	}
	// The panel's title bar, or null while it is out of the DOM (expand.bar false).
	panelBarBox() {
		return this.hidePanelBar() ? null : this.refs.panel_bar ?? null;
	}
	panelBarPart() {
		if (this.hidePanelBar()) {
			return '';
		}
		return this.htmlElement`<ui-window-title-bar #panel_bar class="metro-tile-panel-bar"
			.state.heading=${this.panelHeading}
			.state.side=${this.panelBarSide}
			.state.place=${this.panelBarPlace}
			.state.showFullscreen=${this.showPanelScreen}
			.state.showClose=${this.showPanelCloser}
			.state.fullscreen=${this.state.panelScreen === true}
			@window-title-bar:fullscreen=${this.handlePanelScreen}
			@window-title-bar:close=${this.handlePanelClose}></ui-window-title-bar>`;
	}
	/*
	 * The open tile's panel covers the frame, beside the press, since a button
	 * holds no form. It is a lit part with the window bar ui-modal wears across
	 * its top: the heading, then fullscreen and close, close the last. The
	 * content scrolls in the body under the bar's glass. The panel keeps
	 * ?hidden (ref): as expanded turns false, syncPanelRows reads it to leave
	 * the whole screen and to see whether it held focus, which a panel already
	 * out of the DOM could no longer answer.
	 */
	panelView() {
		return this.htmlElement`
			<section #panel class="metro-tile-panel metro-part" data-lit tabindex="-1" aria-label=${this.panelHeading} ?hidden=${this.hidePanel} style=${this.hueStyle} @keydown=${this.handlePanelKey} @pointerdown=${this.claimPanelPress}>
				${this.panelBarPart}
				<div #panel_body class="metro-tile-panel-body">${this.list('panelRows', this.panelRow)}</div>
			</section>
		`;
	}
	// The frame carries the hub's rest scale, so the actions and the tools keep to the face's corners when it steps back.
	render() {
		this.html`<span class="metro-tile-frame" @pointerdown=${this.notePress} @keydown=${this.notePress}>${this.controlFace}${this.actionsView}${this.toolsView}${this.panelView}</span>`;
	}
}
customElements.define('ui-metro-tile', UIMetroTile);
