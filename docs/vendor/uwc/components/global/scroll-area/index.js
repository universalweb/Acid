/**
 * <i0-component name="scroll-area" tag="ui-scroll-area" version="3.8.1">
 *
 * NAME: scroll-area
 * TAG: ui-scroll-area
 * VERSION: 3.8.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-scroll-area — the one scroll container: a themed overflow box,
 * vertical, horizontal or both, whose edges fade so clipped content
 * reads as continuing. The content sits flush: a fade is off at the
 * edge the box rests on, and padding gives room where it is wanted.
 * arrows adds buttons that scroll it without a wheel: over the
 * scrolling edges, beside them, or as a pair in a bar on any side. A
 * press scrolls one pane, landing so only new content comes in, or
 * steps by items. stickEnd keeps the end in view while content grows,
 * until the reader scrolls away. grabPan lets a mouse drag it, and
 * edgePan scrolls it while the pointer rests near an edge. A host sized
 * by its parent hands that size to the scrolling box.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-scroll-area .state.maxHeight=${this.state.maxHeight}>
 *   <p>A line inside the cap.</p>
 *   <p>Another line.</p>
 * </ui-scroll-area>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   maxHeight: '16rem',
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * scroll-area:edges
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-arrow-button
 * ui-scroll-to
 * ui-expandable-card
 * ui-tabs
 * ui-message-scroller
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/arrow-button/index.js';
import {
	classList,
	handFocus,
	isArray,
	isFunction,
	rafCoalesce,
	rafCoalesceCancel,
	ResizeWatch,
	scrollTimelines,
	StripScroller,
	visibleEdgeIndexes,
	WebComponent,
} from 'uwc';
import { edgePan } from 'uwc/core/behaviors/edgePan.js';
import { grabPan } from 'uwc/core/behaviors/grabPan.js';
import { StickToBottom } from 'uwc/core/dom/stickToBottom.js';
import { SyntheticScroll } from 'uwc/core/dom/syntheticScroll.js';
import { claimPress } from 'uwc/core/gestures/createPointerDrag.js';
import { TOOLBAR_POSITIONS, toolbarOrientation, toolbarTrails } from 'uwc/core/media/toolbarPosition.js';
import { GAP_VALUE_BY_TOKEN } from 'uwc/core/styles/layoutVocabulary.js';
import { isNumber, isUndefined } from 'uwc/core/utilities.js';
const ARROW_MODES = new Set([
	'auto',
	'always',
]);
// What an arrow does once its edge is reached. Empty keeps each placement's own way.
const ARROW_LIMITS = new Set([
	'show',
	'dull',
	'disable',
	'hide',
	'remove',
]);
// A bar placement is one of the four toolbar sides; these two sit on the scrolling edges.
const EDGE_PLACEMENTS = new Set([
	'overlay',
	'edges',
]);
const ALIGNMENTS = new Set([
	'start',
	'center',
	'end',
]);
// The shape of an arrow's disc. open is no disc: the chevron alone, with a shadow.
const ARROW_SHAPES = new Set([
	'circle',
	'rounded',
	'square',
	'open',
]);
/*
 * The edges each shadow option shades, on each axis: the ends it names. The
 * sheet shows the shade of each listed edge while that edge can still scroll.
 */
const SHADOW_EDGES = new Map([
	[
		'both',
		Object.freeze({
			inline: 'inline-start inline-end',
			block: 'block-start block-end',
		}),
	],
	[
		'start',
		Object.freeze({
			inline: 'inline-start',
			block: 'block-start',
		}),
	],
	[
		'end',
		Object.freeze({
			inline: 'inline-end',
			block: 'block-end',
		}),
	],
]);
const NO_ITEMS = Object.freeze([]);
const AXES = Object.freeze(['inline', 'block']);
// A synthetic box's rail stays this long after the box stops, then fades away.
const RAIL_REST_MS = 900;
const AT_REST = Object.freeze({
	canScrollStart: false,
	canScrollEnd: false,
});
const motionOwner = new WeakMap();
/*
 * A running finite motion. The area's own scroll-timeline animations never
 * finish, and a looping one never settles, so neither holds the edges.
 */
function motionRuns(animation) {
	if (!animation) {
		return false;
	}
	if (animation.playState !== 'running' && animation.playState !== 'pending') {
		return false;
	}
	const timeline = animation.timeline;
	if (timeline && timeline !== document.timeline) {
		return false;
	}
	const timing = animation.effect?.getTiming?.();
	if (timing && (timing.iterations === Infinity || timing.duration === Infinity)) {
		return false;
	}
	return true;
}
function onMotionDone(domEvent) {
	const owner = motionOwner.get(domEvent.currentTarget);
	owner?.releaseMotion(domEvent.currentTarget);
}
// The edges report is for the listeners on the area itself, as scroll and resize are.
const EDGES_REPORT = Object.freeze({
	bubbles: false,
});
/**
 * A CSS length from a state value. A number is pixels; null, undefined, false
 * and '' are none.
 * @param {*} value - A length, a number of pixels, or nothing.
 * @returns {string} The CSS length, or ''.
 */
function cssLength(value) {
	if (value === null || value === undefined || value === false || value === '') {
		return '';
	}
	return isNumber(value) ? `${value}px` : String(value);
}
/*
 * One padding value: a space token of the layout vocabulary becomes its step,
 * anything else is a CSS length as given.
 */
function paddingLength(token) {
	return GAP_VALUE_BY_TOKEN[token] ?? token;
}
// A zero length keeps no room.
function isZeroLength(size) {
	return size === '0' || size === '0px';
}
/**
 * The values of a padding shorthand, split on spaces outside parentheses, so
 * a calc() or a var() with a fallback stays one value.
 * @param {string} value - The shorthand.
 * @returns {string[]} The values in order.
 */
function shorthandValues(value) {
	const values = [];
	const characters = String(value).trim();
	const characterCount = characters.length;
	let depth = 0;
	let current = '';
	for (let index = 0; index < characterCount; index += 1) {
		const character = characters[index];
		if (character === '(') {
			depth += 1;
		} else if (character === ')') {
			depth -= 1;
		}
		if (depth === 0 && (character === ' ' || character === '\t' || character === '\n')) {
			if (current !== '') {
				values.push(current);
				current = '';
			}
		} else {
			current += character;
		}
	}
	if (current !== '') {
		values.push(current);
	}
	return values;
}
/**
 * The room each side of the content keeps, read like the CSS padding
 * shorthand: one value for every side; two for block and inline; three for
 * the block start, inline and the block end; four for top, right, bottom and
 * left (block start, inline end, block end, inline start). A value is a space
 * token (none, 2xs, xs, sm, md, base, lg, xl) or a CSS length, and a number is
 * pixels on every side.
 * @param {string|number} value - The padding state.
 * @returns {{blockStart: string, inlineEnd: string, blockEnd: string, inlineStart: string}|null} One length per side, or null when it keeps no room.
 */
export function paddingSides(value) {
	const values = isNumber(value) ? [`${value}px`] : shorthandValues(value ?? '');
	const valueCount = values.length;
	if (valueCount === 0 || valueCount > 4) {
		return null;
	}
	const lengths = values.map(paddingLength);
	if (lengths.every(isZeroLength)) {
		return null;
	}
	const blockStart = lengths[0];
	const inlineEnd = lengths[1] ?? blockStart;
	return {
		blockStart,
		inlineEnd,
		blockEnd: lengths[2] ?? blockStart,
		inlineStart: lengths[3] ?? inlineEnd,
	};
}
/**
 * The elements a list of nodes lays out. A slot draws no box of its own, so
 * what it holds takes its place.
 * @param {ArrayLike<Element>} nodes - Elements in order.
 * @param {Element[]} [found] - Collected so far.
 * @returns {Element[]} The same elements, each slot replaced by its content.
 */
function withoutSlots(nodes, found = []) {
	const nodeCount = nodes.length;
	for (let index = 0; index < nodeCount; index += 1) {
		const node = nodes[index];
		if (node.localName === 'slot') {
			withoutSlots(node.assignedElements({
				flatten: true,
			}), found);
		} else {
			found.push(node);
		}
	}
	return found;
}
/**
 * One item's start and size along an axis, in the scrolling box's own
 * coordinates: 0 is the start edge of everything it can scroll.
 *
 * An item whose offset parent is the track is read from its layout offsets,
 * which a transform (a lifted or scaled item) does not move. Any other item is
 * read from its drawn box. Right to left, both count from the right edge.
 * @param {Element} node - The item.
 * @param {object} frame - The scrolling box's origin and offset, and the track.
 * @returns {{start: number, size: number}} The span. A size of 0 draws no box.
 */
function itemSpan(node, frame) {
	const track = frame.track;
	if (track && node.offsetParent === track) {
		if (frame.block) {
			return {
				start: frame.trackStart + track.clientTop + node.offsetTop,
				size: node.offsetHeight,
			};
		}
		const inset = track.clientLeft + node.offsetLeft;
		return {
			start: frame.trackStart + (frame.rtl ? track.offsetWidth - inset - node.offsetWidth : inset),
			size: node.offsetWidth,
		};
	}
	const box = node.getBoundingClientRect();
	if (frame.block) {
		return {
			start: box.top - frame.origin + frame.scrolled,
			size: box.height,
		};
	}
	return {
		start: (frame.rtl ? frame.origin - box.right : box.left - frame.origin) + frame.scrolled,
		size: box.width,
	};
}
/**
 * Where the scrolling box starts on the page and how far it has scrolled,
 * along one axis, plus where its track starts inside it.
 * @param {Element} scrollBox - The scrolling box.
 * @param {Element|null} track - The one slotted element whose children are the items.
 * @param {boolean} block - True for the block axis.
 * @param {boolean} rtl - True when the inline axis runs right to left.
 * @returns {object} The frame itemSpan reads.
 */
function scrollFrame(scrollBox, track, block, rtl) {
	const view = scrollBox.getBoundingClientRect();
	const frame = {
		track,
		block,
		rtl,
		origin: view.left + scrollBox.clientLeft,
		scrolled: scrollBox.scrollLeft,
		trackStart: 0,
	};
	if (block) {
		frame.origin = view.top + scrollBox.clientTop;
		frame.scrolled = scrollBox.scrollTop;
	} else if (rtl) {
		frame.origin += scrollBox.clientWidth;
		frame.scrolled = -scrollBox.scrollLeft;
	}
	if (track) {
		const trackBox = track.getBoundingClientRect();
		if (block) {
			frame.trackStart = trackBox.top - frame.origin + frame.scrolled;
		} else {
			frame.trackStart = (rtl ? frame.origin - trackBox.right : trackBox.left - frame.origin) + frame.scrolled;
		}
	}
	return frame;
}
function byStart(first, second) {
	return first.start - second.start;
}
// A part of a whole as a share from 0 to 1, to four places. Nothing of nothing is none.
function railShare(part, whole) {
	if (!(whole > 0)) {
		return 0;
	}
	return Math.round(Math.min(1, Math.max(0, part / whole)) * 10000) / 10000;
}
/*
 * A box the platform scrolls, read and moved the way the synthetic engine
 * reads and moves its box, so one rail serves both (scrollbar rail).
 */
class NativeRailView {
	constructor(area) {
		this.area = area;
	}
	get box() {
		return this.area.refs.viewport;
	}
	viewSize(key) {
		return key === 'y' ? this.box.clientHeight : this.box.clientWidth;
	}
	scrollSize(key) {
		return key === 'y' ? this.box.scrollHeight : this.box.scrollWidth;
	}
	limit(key) {
		return Math.max(0, this.scrollSize(key) - this.viewSize(key));
	}
	// From the start edge: right to left, scrollLeft runs from 0 down.
	position(key) {
		return Math.min(Math.abs(key === 'y' ? this.box.scrollTop : this.box.scrollLeft), this.limit(key));
	}
	moveTo(key, target, behavior) {
		const move = {
			behavior: behavior === 'smooth' ? 'smooth' : 'instant',
		};
		if (key === 'y') {
			move.top = target;
		} else {
			move.left = this.area.rtl ? -target : target;
		}
		this.box.scrollTo(move);
	}
}
/**
 * A computed scroll-padding value in pixels. auto is none, and a percentage
 * is a share of the box's own size on that axis.
 * @param {string} value - The computed value.
 * @param {number} viewSize - The box's size on that axis.
 * @returns {number} Pixels, never negative.
 */
function paddingPixels(value, viewSize) {
	const amount = Number.parseFloat(value);
	if (!(amount > 0)) {
		return 0;
	}
	return String(value).endsWith('%') ? (amount * viewSize) / 100 : amount;
}
/**
 * The box the pager reads for one span: the span, and the room the scrolling
 * box keeps clear around it. The room never reaches past either end of what
 * can scroll, so the first item still starts at the start and the last still
 * ends at the end.
 * @param {{start: number, size: number}} span - The item's own span.
 * @param {{start: number, end: number, extent: number}} room - The room at each end, and how far the axis scrolls in all.
 * @param {boolean} block - True for the block axis.
 * @returns {object} offsetLeft and offsetWidth, or offsetTop and offsetHeight.
 */
function roomyBox(span, room, block) {
	const spanEnd = span.start + span.size;
	const start = Math.max(Math.min(0, span.start), span.start - room.start);
	const end = Math.min(Math.max(room.extent, spanEnd), spanEnd + room.end);
	if (block) {
		return {
			offsetTop: start,
			offsetHeight: end - start,
		};
	}
	return {
		offsetLeft: start,
		offsetWidth: end - start,
	};
}
/**
 * The boxes a step lands on: one per place an item starts. Items that start
 * together (a column of a grid, read along the inline axis) are one stop, as
 * long as the longest of them.
 * @param {object[]} boxes - Boxes in order of their start.
 * @param {boolean} block - True for the block axis.
 * @returns {object[]} One box per distinct start.
 */
function distinctStarts(boxes, block) {
	const startKey = block ? 'offsetTop' : 'offsetLeft';
	const sizeKey = block ? 'offsetHeight' : 'offsetWidth';
	const stops = [];
	const boxCount = boxes.length;
	for (let index = 0; index < boxCount; index += 1) {
		const box = boxes[index];
		const last = stops[stops.length - 1];
		if (last && Math.abs(box[startKey] - last[startKey]) <= 1) {
			if (box[sizeKey] > last[sizeKey]) {
				stops[stops.length - 1] = box;
			}
		} else {
			stops.push(box);
		}
	}
	return stops;
}
/*
 * `<ui-scroll-area>` — the one scroll container: a themed overflow box with
 * edge fades, and, when asked, arrows that scroll it without a wheel. An arrow
 * steps by one pane (only new content shows) or by items, on either axis, and
 * sits over the scrolling edges, beside them, or with its pair in a bar on any
 * side. With arrows off it draws no arrow and listens to nothing.
 */
export class UIScrollArea extends WebComponent {
	static url = import.meta.url;
	static styles = {
		scrollArea: './index.css',
	};
	static state = {
		// CSS length, e.g. '16rem' | 320 (px)
		maxHeight: '16rem',
		// vertical | horizontal | both
		orientation: 'vertical',
		/*
		 * Soft-mask the scrolling edges so clipped content reads as CONTINUING
		 * rather than ending. Themed scrollbars are thin and, on a trackpad,
		 * usually hidden until you move — without this the box gives no sign it
		 * scrolls at all, which is the complaint this answers.
		 *
		 *   'none'  no mask
		 *   'both'  (default) fade the leading AND trailing edge
		 *   'start' | 'end'   fade one edge only
		 *
		 * Painted by the shared `.scroll-fade` utility (uwc.util-scroll-fade), not
		 * a private mask here — one recipe, so a page-level scroller and this
		 * component fade identically.
		 *
		 * The content sits flush. The adaptive fade below is off at the edge the
		 * box rests on, so nothing covers the first or the last item there, and
		 * the area keeps no room of its own. padding gives room where it is wanted.
		 */
		fade: 'both',
		/*
		 * Each faded edge follows the distance to that edge: no fade at the edge
		 * you sit on, fading in as you scroll away and out as you near the other
		 * end, and none on a box with nothing to scroll. Combines with any fade;
		 * fade none draws nothing. false keeps the fade on at rest, over the first
		 * and the last item unless padding gives them room.
		 */
		adaptiveFade: true,
		/*
		 * Edge shadows: both, start, end or none. A soft shade lies over each end
		 * of the axis the box scrolls that it names, while there is more to
		 * scroll that way, and eases away once that end is reached. It is a layer
		 * over the box, never a mask, so glass inside the box still frosts what
		 * lies behind it, and a synthetic box keeps what reaches past it. It takes
		 * no pointer. A box with shadows draws no edge fade.
		 */
		shadow: 'none',
		/*
		 * Room inside the scrolling box around the content, read like the CSS
		 * padding shorthand: 'md' every side, 'sm md' block and inline, 'sm md lg'
		 * block start, inline and block end, 'sm md lg xl' top, right, bottom and
		 * left. A value is a space token (none, 2xs, xs, sm, md, base, lg, xl) or
		 * a CSS length; a number is pixels. The room scrolls with the content, and
		 * a step or a focused item lands clear of it. Empty keeps none.
		 */
		padding: '',
		/*
		 * Room kept clear at the start when an element scrolls into view, such
		 * as a header laid over the content, so a focused row does not land
		 * under it. A CSS length or a number of pixels; empty keeps none.
		 */
		scrollPaddingStart: '',
		/*
		 * thin: the platform's thin scrollbar. rail: no platform bar; the box
		 * draws the rail a synthetic box draws, which shows while the box
		 * scrolls and while the pointer is on it, and --scroll-area-rail-lift
		 * stands it off the box's edge. none: no bar and no room for one (a strip
		 * its arrows scroll).
		 */
		scrollbar: 'thin',
		/*
		 * Arrows that scroll the box. none draws no arrow. auto shows an axis'
		 * arrows only while that axis overflows. always keeps them, disabled at
		 * an end. The axis follows orientation: both draws all four.
		 */
		arrows: 'none',
		/*
		 * What an arrow does once its edge is reached. show: stays as it is, and a
		 * press does nothing, so nothing around it moves. dull: the arrow's own
		 * disabled face. disable: keeps its face and takes no press (inert). hide:
		 * fades out to display none. remove: leaves the DOM. Empty keeps each
		 * placement's own way: over an edge an auto arrow fades out, beside an edge
		 * it leaves its track, and in a bar, or with always, it is disabled.
		 */
		arrowLimit: '',
		/*
		 * Where the arrows sit. overlay: over each scrolling edge. edges: beside
		 * each scrolling edge, in flow. top, bottom, start or end: both arrows
		 * together as a bar on that side.
		 */
		arrowPlacement: 'overlay',
		/*
		 * start, center or end. Over or beside an edge it is where the arrow
		 * sits along that edge (center when empty). In a bar it is where the
		 * pair sits along the bar (end when empty).
		 */
		arrowAlign: '',
		/*
		 * The ui-arrow-button size and variant, and the shape of its disc:
		 * circle, rounded, square, or open (no disc, a chevron with a shadow).
		 * Anything else is circle.
		 */
		arrowSize: 'sm',
		arrowVariant: 'ghost',
		arrowShape: 'circle',
		// The arrows' names: { up, down, start, end }. A missing one keeps its default.
		arrowLabels: {},
		/*
		 * What one press scrolls. pane: one view of the box, landing so that
		 * only content that was not fully shown comes in. item: stepItems items.
		 */
		step: 'pane',
		stepItems: 1,
		/*
		 * Which elements are the items a step lands on. Empty takes every
		 * slotted element, or the children of a lone slotted element (a track).
		 * A selector keeps only the ones that match it.
		 */
		itemSelector: '',
		/*
		 * An owner method that answers the items, for items a selector cannot
		 * reach: the cells of rows that each hold their own shadow root. It runs
		 * as the owner, the component whose shadow root holds the area. Its
		 * answer takes the place of the slotted items, so itemSelector does not
		 * apply to it. Items that start together are one stop.
		 */
		itemSource: null,
		/*
		 * Report which edges can still scroll with no arrows drawn, for an owner
		 * that places its own: data-can-scroll on the host and scroll-area:edges.
		 */
		reportEdges: false,
		/*
		 * The owner's own arrows sit beside the box and come and go with its
		 * edges, so each one changes the box's size (ui-tabs fixed). A box
		 * resting at its end stays there through that change, as it does beside
		 * its own arrows. A scroll aimed from code reports its edges where it
		 * lands, not where it passes, so an arrow arriving never resizes the
		 * box under the move.
		 */
		arrowsBeside: false,
		/*
		 * Keep the block end in view while the reader is there. Content that
		 * grows (a new row, a longer last one) is followed. Scrolling away lets
		 * go, and coming back within 48px of the end takes it again. Block axis
		 * only: a horizontal area ignores it.
		 */
		stickEnd: false,
		/*
		 * Mark the outermost items drawn whole: data-edge-start on the first
		 * and data-edge-end on the last, for a strip of joined items that rounds
		 * only its outer corners. An edge where an item is cut has no mark.
		 */
		edgeMarks: false,
		/*
		 * Drag the content to scroll it, with the left or the middle mouse
		 * button. A press that starts on a control inside is left to that
		 * control. Only the axis the box scrolls moves. Dragging over text
		 * inside pans, so that text is no longer selected by a drag.
		 */
		grabPan: false,
		/*
		 * Scroll while the pointer rests near a scrolling edge, faster the
		 * nearer it is. true reads a band 40px deep at each end; a number is
		 * the band in pixels. Only the axis the box scrolls moves.
		 */
		edgePan: false,
		/*
		 * Hand the wheel on: at either end of the block axis the wheel goes on to
		 * the scroller around the box, the page, as it does over a box with
		 * nothing to scroll. False keeps it while the box overflows.
		 */
		scrollChain: false,
		/*
		 * true leaves the scrolling box to the browser, which makes a box with
		 * nothing focusable inside a Tab stop, so the keys can scroll it. false
		 * keeps it out of the Tab order, for a box inside a control that is the
		 * Tab stop itself (a tile of ui-metro); a wheel, a finger and script
		 * still scroll it.
		 */
		tabStop: true,
		/*
		 * Scroll in script (core/dom/syntheticScroll.js): the axis the box scrolls
		 * clips and the content moves by translate on its own layer. The other
		 * axis stays visible, so what reaches past the box (a lift, a shadow, a
		 * ring) is never cut, and no platform scrollbar shows. The box draws a
		 * thin rail of its own, which shows while it scrolls and while the pointer
		 * is on it; scrollbar none draws none. No edge fade: a mask would cut what
		 * reaches past the box. The wheel, a finger, the keys while the box has
		 * focus, the arrows and the pans move it, and focus the keys move inside
		 * is brought into view. With tabStop, a box that overflows is a Tab stop.
		 */
		synthetic: false,
		// Derived: the edges that can still scroll. Written from the scrolling box.
		canScrollInlineStart: false,
		canScrollInlineEnd: false,
		canScrollBlockStart: false,
		canScrollBlockEnd: false,
		// Derived: each rail's thumb as shares of its rail, its length and how far along it sits.
		thumbInlineSize: 1,
		thumbInlineOffset: 0,
		thumbBlockSize: 1,
		thumbBlockOffset: 0,
		// Derived: the box scrolled a moment ago, so its rail shows.
		railAwake: false,
		// Derived: the rail a pointer holds, inline or block, or none.
		railHeld: '',
	};
	/*
	 * Whether the engine runs scroll timelines. The adaptive fade rides one;
	 * where there is none the area reads its edges instead (fadesByEdge).
	 */
	static scrollTimelines = scrollTimelines;
	inlineScroller = null;
	blockScroller = null;
	sizeWatch = null;
	// Whether the end is being followed. Null unless stickEnd is on.
	stick = null;
	// The items that carry the edge marks now.
	edgeStart = null;
	edgeEnd = null;
	// The inline axis of the scrolling box runs right to left.
	rtl = false;
	// The last edge read found the box at the end of the axis it scrolls, beside arrows that come and go.
	restsAtEnd = false;
	// The reader was at the end. A later shrink keeps them there, so the forward arrow does not return.
	pinnedToEnd = false;
	// A scroll event came in since the edges were last read.
	scrolledSinceRead = false;
	// Finite motions on the content whose overflow must not be read until they finish.
	motionList = null;
	// The engine that scrolls a synthetic box. Null while the platform scrolls it.
	syntheticScroll = null;
	// The rail's view of a box the platform scrolls (scrollbar rail), made when first asked for.
	nativeRail = null;
	// A rail's thumb the pointer drags: the axis, the pointer, where it started, and how far the box scrolls per pixel.
	railDrag = null;
	// The timer that lets the rail fade once the box rests.
	railRest = null;
	// The rail's timer fired: the box has rested, so the rail fades.
	static onRailRest(area) {
		area.state.railAwake = false;
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'arrows',
			'reportEdges',
			'orientation',
			'adaptiveFade',
			'fade',
			'shadow',
			'stickEnd',
			'edgeMarks',
			'itemSelector',
			'itemSource',
			'synthetic',
			'scrollbar',
		], this.syncTracking);
		this.observe([
			'grabPan',
			'edgePan',
			'orientation',
		], this.syncPan);
		this.observe([
			'synthetic',
			'orientation',
			'scrollChain',
		], this.syncSynthetic);
		this.observe('arrowSize', this.syncArrowSize, {
			immediate: true,
		});
	}
	// The host names the arrows' size, so --scroll-area-arrow-room is the room the arrows it draws cover.
	syncArrowSize(size) {
		this.dataset.arrowSize = size || 'sm';
	}
	onMount() {
		this.syncSynthetic();
		this.syncTracking();
		this.syncPan();
	}
	// A box that leaves the page loses its offset, so it comes back following the end.
	onDisconnect() {
		rafCoalesceCancel(this);
		this.inlineScroller?.detach();
		this.blockScroller?.detach();
		this.sizeWatch?.disconnect();
		this.stick = null;
		this.dropPan();
		this.dropMotions();
		this.dropSynthetic();
	}
	/*
	 * Put the engine on the scrolling box, or take it off. The box is the
	 * template's own and lives as long as the area, so the engine is keyed to it.
	 */
	syncSynthetic() {
		const scrollBox = this.refs.viewport;
		if (!scrollBox || this.isDisconnected === true) {
			return;
		}
		if (this.state.synthetic !== true) {
			this.dropSynthetic();
			return;
		}
		this.syntheticScroll = SyntheticScroll.install(scrollBox, this.refs.content, {
			axis: this.panAxis(),
			scrollChain: this.state.scrollChain === true,
		});
		this.syncThumbs();
	}
	dropSynthetic() {
		this.syntheticScroll?.uninstall();
		this.syntheticScroll = null;
		this.railDrag = null;
	}
	/*
	 * A synthetic box draws its own rail unless scrollbar is none, and a box
	 * the platform scrolls draws it with scrollbar rail. Its rails sit in the
	 * viewport either way: a box the platform scrolls is not positioned, so
	 * their box is the frame's, and the scroll neither moves nor clips them.
	 */
	railsOn() {
		return this.state.scrollbar === 'rail' || (this.state.synthetic === true && this.state.scrollbar !== 'none');
	}
	// What the rail reads and moves: the synthetic engine, or its view of the box the platform scrolls.
	railEngine() {
		if (!this.railsOn()) {
			return null;
		}
		if (this.syntheticScroll) {
			return this.syntheticScroll;
		}
		if (this.state.synthetic === true || !this.refs.viewport) {
			return null;
		}
		this.nativeRail ??= new NativeRailView(this);
		return this.nativeRail;
	}
	// Each rail's thumb follows the box: its length is the share in view, and it sits as far along as the box has scrolled.
	syncThumbs() {
		const engine = this.railEngine();
		if (!engine) {
			return;
		}
		this.assignState({
			thumbInlineSize: railShare(engine.viewSize('x'), engine.scrollSize('x')),
			thumbInlineOffset: railShare(engine.position('x'), engine.limit('x')),
			thumbBlockSize: railShare(engine.viewSize('y'), engine.scrollSize('y')),
			thumbBlockOffset: railShare(engine.position('y'), engine.limit('y')),
		});
	}
	// The rail shows while the box scrolls, and fades once it has rested a moment.
	wakeRail() {
		if (!this.railsOn()) {
			return;
		}
		if (this.state.railAwake !== true) {
			this.state.railAwake = true;
		}
		this.railRest ??= this.createTimeout(UIScrollArea.onRailRest, RAIL_REST_MS);
		this.railRest.run();
	}
	arrowsMode() {
		return ARROW_MODES.has(this.state.arrows) ? this.state.arrows : 'none';
	}
	arrowsOn() {
		return this.arrowsMode() !== 'none';
	}
	arrowLimitMode() {
		return ARROW_LIMITS.has(this.state.arrowLimit) ? this.state.arrowLimit : '';
	}
	// An arrow whose edge is reached is disabled, unless it stays as it is or keeps its face while inert.
	arrowDisabled(canScroll) {
		if (canScroll) {
			return false;
		}
		const limit = this.arrowLimitMode();
		return limit !== 'show' && limit !== 'disable';
	}
	arrowInert(canScroll) {
		return !canScroll && this.arrowLimitMode() === 'disable';
	}
	arrowRemoved(canScroll) {
		return !canScroll && this.arrowLimitMode() === 'remove';
	}
	// The scrolling box is listened to only for arrows, an owner that asked, a fade or a shadow that needs its edges, an end to follow, items to mark, or a synthetic box's rail and Tab stop.
	tracksEdges() {
		if (this.state.synthetic === true || this.railsOn()) {
			return true;
		}
		return this.arrowsOn() || this.state.reportEdges === true || this.fadesByEdge() || this.shadowOn() ||
			this.sticksEnd() || this.state.edgeMarks === true;
	}
	// The end that is followed is the block end.
	sticksEnd() {
		return this.state.stickEnd === true && this.scrollsBlock();
	}
	/*
	 * An adaptive fade with no scroll timeline to ride. The utility would keep
	 * both edges faded, even on a box with nothing to scroll, so the edges that
	 * can still scroll are read and the sheet drops the fade on the others.
	 */
	fadesByEdge() {
		return UIScrollArea.scrollTimelines !== true && this.adaptiveClass() !== '';
	}
	scrollsInline() {
		return this.state.orientation === 'horizontal' || this.state.orientation === 'both';
	}
	scrollsBlock() {
		return this.state.orientation !== 'horizontal';
	}
	placement() {
		const placement = this.state.arrowPlacement;
		return EDGE_PLACEMENTS.has(placement) || TOOLBAR_POSITIONS.has(placement) ? placement : 'overlay';
	}
	barPlacement() {
		return TOOLBAR_POSITIONS.has(this.placement());
	}
	alignment() {
		if (ALIGNMENTS.has(this.state.arrowAlign)) {
			return this.state.arrowAlign;
		}
		return this.barPlacement() ? 'end' : 'center';
	}
	/*
	 * The frame is a column while it holds only the scrolling box, and a grid
	 * once it also places arrows. An attribute that is not written is absent,
	 * so a box with no arrows carries none of the arrow marks.
	 */
	frameDirection() {
		return this.arrowsOn() ? undefined : 'column';
	}
	arrowsAttr() {
		return this.arrowsOn() ? this.arrowsMode() : undefined;
	}
	placementAttr() {
		return this.arrowsOn() ? this.placement() : undefined;
	}
	alignAttr() {
		return this.arrowsOn() ? this.alignment() : undefined;
	}
	limitAttr() {
		return this.arrowsOn() && this.arrowLimitMode() !== '' ? this.arrowLimitMode() : undefined;
	}
	arrowShapeName() {
		return ARROW_SHAPES.has(this.state.arrowShape) ? this.state.arrowShape : 'circle';
	}
	shapeAttr() {
		return this.arrowsOn() ? this.arrowShapeName() : undefined;
	}
	// A round arrow takes the round button face, so its hover wash and its ring are round too.
	arrowCircle() {
		const shape = this.arrowShapeName();
		return shape === 'circle' || shape === 'open';
	}
	scrollbarAttr() {
		const bar = this.state.scrollbar;
		return bar === 'none' || bar === 'rail' ? bar : undefined;
	}
	// Over or beside an edge the arrows are the frame's own items; in a bar they are the bar's.
	looseArrows() {
		return this.arrowsOn() && !this.barPlacement();
	}
	barArrows() {
		return this.arrowsOn() && this.barPlacement();
	}
	// A bar beside the box stacks its arrows.
	barDirection() {
		return toolbarOrientation(this.placement()) === 'vertical' ? 'column' : 'row';
	}
	// In a bar, auto hides the whole bar while nothing overflows.
	barIdle() {
		if (!this.barPlacement() || this.arrowsMode() !== 'auto') {
			return false;
		}
		const state = this.state;
		return !(state.canScrollInlineStart || state.canScrollInlineEnd || state.canScrollBlockStart || state.canScrollBlockEnd);
	}
	/**
	 * The scroller of one axis, listening to the scrolling box.
	 * @param {string} [axis] - 'inline' or 'block'. Empty is the axis that scrolls, block when both do.
	 * @returns {StripScroller|null} Null before the first render.
	 */
	scrollerFor(axis) {
		const scrollBox = this.refs.viewport;
		if (!scrollBox) {
			return null;
		}
		let block = this.scrollsBlock();
		if (axis === 'inline' || axis === 'block') {
			block = axis === 'block';
		}
		let scroller = block ? this.blockScroller : this.inlineScroller;
		if (!scroller) {
			scroller = new StripScroller(this);
			scroller.setAxis(block ? 'block' : 'inline');
			if (block) {
				this.blockScroller = scroller;
			} else {
				this.inlineScroller = scroller;
			}
		}
		if (scroller.node !== scrollBox) {
			scroller.attach(scrollBox);
		}
		this.readDirection();
		return scroller;
	}
	/*
	 * Which way the inline axis runs. Read each time the box is read or moved,
	 * not once: a page can change direction with no box changing size. It is
	 * the computed direction, not the nearest dir attribute, because scrollLeft
	 * counts the way the box is laid out.
	 */
	readDirection() {
		const scrollBox = this.refs.viewport;
		if (!scrollBox) {
			return;
		}
		this.rtl = globalThis.getComputedStyle(scrollBox).direction === 'rtl';
		this.inlineScroller?.setRtl(this.rtl);
		this.syntheticScroll?.syncDirection();
	}
	/*
	 * Start or stop listening to the scrolling box. With no arrows and no
	 * owner asking, nothing is attached and every edge reads as at rest.
	 */
	syncTracking() {
		if (!this.refs.viewport || this.isDisconnected === true) {
			return;
		}
		if (!this.tracksEdges()) {
			rafCoalesceCancel(this);
			this.inlineScroller?.detach();
			this.blockScroller?.detach();
			this.sizeWatch?.disconnect();
			this.stick = null;
			this.writeEdges(AT_REST, AT_REST);
			this.writeEdgeMarks(null, null);
			return;
		}
		if (this.scrollsInline()) {
			this.scrollerFor('inline');
		} else {
			this.inlineScroller?.detach();
		}
		if (this.scrollsBlock()) {
			this.scrollerFor('block');
		} else {
			this.blockScroller?.detach();
		}
		this.syncStick();
		this.armSizeWatch();
		this.syncStripEdges();
	}
	/*
	 * The follow state lives only while stickEnd is on. A new one holds the
	 * end, so mounting with it, or turning it on, lands there at once.
	 */
	syncStick() {
		if (!this.sticksEnd()) {
			this.stick = null;
			return;
		}
		this.stick ??= new StickToBottom();
		this.followEnd();
	}
	// Go to the end, while the reader is still there.
	followEnd() {
		this.stick?.follow(this.refs.viewport);
	}
	/**
	 * Whether the box follows its end: stickEnd is on and the reader has not
	 * scrolled up off it. Content that grew before the follow reads short of
	 * the end for a frame, and the box still follows it.
	 * @returns {boolean} True while the end is followed.
	 */
	followsEnd() {
		return this.stick?.pinned === true;
	}
	/*
	 * The axis a pan may move: the one the box scrolls. The other one is
	 * hidden, and script would still scroll it.
	 */
	panAxis() {
		if (this.state.orientation === 'both') {
			return 'both';
		}
		return this.scrollsInline() ? 'x' : 'y';
	}
	edgePanOn() {
		const band = this.state.edgePan;
		return band === true || (isNumber(band) && band > 0);
	}
	/*
	 * No attribute leaves the box to the browser; -1 takes it out of the Tab
	 * order. A synthetic box is no scroller to the browser, so while it
	 * overflows it is a Tab stop of its own, and the keys scroll it.
	 */
	viewportTabIndex() {
		if (this.state.tabStop === false) {
			return '-1';
		}
		if (this.state.synthetic === true && this.overflows()) {
			return '0';
		}
		return undefined;
	}
	overflows() {
		const state = this.state;
		return state.canScrollInlineStart || state.canScrollInlineEnd || state.canScrollBlockStart || state.canScrollBlockEnd;
	}
	/*
	 * Hand the two pans their value on the scrolling box: the axis, or off.
	 * They are the core grab-pan and edge-pan behaviors, which arm on a value
	 * and take themselves off on false. Both leave with the area (dropPan).
	 */
	syncPan() {
		const scrollBox = this.refs.viewport;
		if (!scrollBox || this.isDisconnected === true) {
			return;
		}
		const axis = this.panAxis();
		grabPan.applyValue(scrollBox, this.state.grabPan === true ? axis : false);
		edgePan.applyValue(scrollBox, this.edgePanOn() ? {
			threshold: this.state.edgePan,
			axes: axis,
		} : false);
	}
	dropPan() {
		const scrollBox = this.refs.viewport;
		grabPan.uninstall(scrollBox);
		edgePan.uninstall(scrollBox);
	}
	// The box and what is slotted into it: either one changing size moves an edge.
	armSizeWatch() {
		if (this.sizeWatch) {
			this.sizeWatch.disconnect();
		} else {
			this.sizeWatch = new ResizeWatch(this, 'onContentResize');
		}
		this.sizeWatch.observe(this.refs.viewport);
		const slotted = this.slottedElements();
		const slottedCount = slotted.length;
		for (let index = 0; index < slottedCount; index += 1) {
			this.sizeWatch.observe(slotted[index]);
		}
	}
	// Growth is followed first, so the edges are read where the box ends up.
	onContentResize() {
		this.followEnd();
		this.holdEnd();
		this.syncStripEdges();
	}
	/*
	 * Beside the edges, auto arrows come and go, and each one changes the size
	 * of the box: an arrow arriving at the start of a box resting at its end
	 * leaves the end short of the view by the arrow's track. A box that rested
	 * at its end goes back to it, so its own arrows never move what it shows.
	 */
	// @engram i0://engram/atom/4peqr44hkkxl43apbpaijbei4r — a scroll aimed short of the end drops the pin so a settling motion cannot pull back
	/**
	 * Drop the end pin. A scroll aimed short of the end has left, so a later
	 * resize or a motion settling must not pull the box back there.
	 * @returns {void}
	 */
	releaseEndPin() {
		this.restsAtEnd = false;
		this.pinnedToEnd = false;
	}
	holdEnd() {
		if (this.restsAtEnd) {
			this.scrollerFor()?.scrollToEdge(1, 'instant');
		}
	}
	// Only arrows beside the edges take room, and only auto ones, or ones hidden or removed at their edge, come and go. An owner's arrows beside the box do too.
	arrowsTakeRoom() {
		if (this.state.arrowsBeside === true) {
			return true;
		}
		if (this.placement() !== 'edges') {
			return false;
		}
		const limit = this.arrowLimitMode();
		return this.arrowsMode() === 'auto' || limit === 'hide' || limit === 'remove';
	}
	handleSlotChange() {
		if (!this.tracksEdges() || this.isDisconnected === true) {
			return;
		}
		this.armSizeWatch();
		this.followEnd();
		this.syncStripEdges();
	}
	/*
	 * The scrollers call this on every scroll and scrollend, with the event;
	 * the edge read waits for the frame. Only a scroll event lets go of a
	 * followed end or takes it back. A resize is not the reader moving, and
	 * read as one it would let go of the end the moment content grew.
	 */
	syncStripEdges(domEvent) {
		if (!this.tracksEdges()) {
			return;
		}
		if (domEvent?.type === 'scroll') {
			this.stick?.noteScroll(this.refs.viewport);
			this.scrolledSinceRead = true;
			this.wakeRail();
		}
		// The thumb moves in the frame the content does, before the edges are read.
		this.syncThumbs();
		rafCoalesce(this, this.readEdges);
	}
	/*
	 * Motions on the slotted content, not the area's own timeline animations.
	 * A fold translates lanes and sticks a frame out; that overflow is gone
	 * when the motion finishes, and an edge read in the middle would leave
	 * the arrows up.
	 */
	finiteMotions() {
		const running = [];
		const children = this.children;
		const childCount = children?.length || 0;
		for (let index = 0; index < childCount; index += 1) {
			const node = children[index];
			if (typeof node.getAnimations !== 'function') {
				continue;
			}
			const found = node.getAnimations({
				subtree: true,
			});
			const foundCount = found.length;
			for (let foundIndex = 0; foundIndex < foundCount; foundIndex += 1) {
				if (motionRuns(found[foundIndex]) === true) {
					running.push(found[foundIndex]);
				}
			}
		}
		return running;
	}
	watchMotions(animations) {
		if (!isArray(animations)) {
			return;
		}
		const count = animations.length;
		for (let index = 0; index < count; index += 1) {
			const animation = animations[index];
			if (motionRuns(animation) !== true || motionOwner.get(animation) === this) {
				continue;
			}
			motionOwner.set(animation, this);
			animation.addEventListener('finish', onMotionDone);
			animation.addEventListener('cancel', onMotionDone);
			this.motionList ??= [];
			this.motionList.push(animation);
		}
	}
	/**
	 * Hold the next edge read until these motions finish. A fold passes the
	 * animations it just started, including ones inside a lane's shadow.
	 * @param {Array<Animation>|null|undefined} animations - Motions to wait on.
	 * @returns {void}
	 */
	noteMotion(animations) {
		this.watchMotions(animations);
	}
	motionPending() {
		const list = this.motionList;
		if (!list) {
			return false;
		}
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			if (list[index].playState === 'running') {
				return true;
			}
		}
		return false;
	}
	holdForMotion() {
		this.watchMotions(this.finiteMotions());
		return this.motionPending();
	}
	unwatchMotion(animation) {
		animation.removeEventListener('finish', onMotionDone);
		animation.removeEventListener('cancel', onMotionDone);
		motionOwner.delete(animation);
	}
	dropMotions() {
		const list = this.motionList;
		if (!list) {
			return;
		}
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			this.unwatchMotion(list[index]);
		}
		this.motionList = null;
	}
	releaseMotion(animation) {
		this.unwatchMotion(animation);
		const list = this.motionList;
		if (list) {
			const next = [];
			const count = list.length;
			for (let index = 0; index < count; index += 1) {
				if (list[index] !== animation && list[index].playState === 'running') {
					next.push(list[index]);
				}
			}
			this.motionList = next.length > 0 ? next : null;
		}
		if (this.motionPending() === true || this.isDisconnected === true) {
			return;
		}
		rafCoalesce(this, this.settleAfterMotion);
	}
	/*
	 * One read after the motion is gone. A fold sticks a frame past the end
	 * for its whole flight; the edge read in that flight would leave the
	 * forward arrow up. A reader who was already at the end stays there.
	 */
	settleAfterMotion() {
		if (this.isDisconnected === true || !this.tracksEdges()) {
			return;
		}
		if (this.motionPending() === true || this.holdForFlight() === true) {
			return;
		}
		if (this.pinnedToEnd === true) {
			this.scrollerFor()?.scrollToEdge(1, 'instant');
		}
		this.commitEdges();
	}
	readEdges() {
		if (this.isDisconnected === true || !this.tracksEdges()) {
			return;
		}
		this.dropLeftPin();
		if (this.holdForMotion() === true || this.holdForFlight() === true) {
			return;
		}
		this.commitEdges();
	}
	/*
	 * A scroll that leaves the box short of its end lets go of the end pin, even
	 * while a motion holds the edge read itself. A drag that started at the end
	 * was otherwise thrown back there when a tile's transition settled. A
	 * resize is no scroll, so a fold that grows the content under a reader at
	 * the end keeps them there.
	 */
	dropLeftPin() {
		if (this.scrolledSinceRead !== true) {
			return;
		}
		this.scrolledSinceRead = false;
		if (this.pinnedToEnd !== true && this.restsAtEnd !== true) {
			return;
		}
		const scroller = this.scrollsBlock() ? this.blockScroller : this.inlineScroller;
		if (scroller?.node && scroller.edges().canScrollEnd === true) {
			this.releaseEndPin();
		}
	}
	/*
	 * An owner whose arrows beside the box take room hears a scroll aimed from
	 * code where it lands. The scroll event that ends the flight, or its
	 * scrollend, reads the edges again.
	 */
	holdForFlight() {
		if (this.state.arrowsBeside !== true) {
			return false;
		}
		const scroller = this.scrollsBlock() ? this.blockScroller : this.inlineScroller;
		return scroller?.inFlight() === true;
	}
	commitEdges() {
		if (this.isDisconnected === true || !this.tracksEdges()) {
			return;
		}
		this.readDirection();
		const inline = this.scrollsInline() && this.inlineScroller?.node ? this.inlineScroller.edges() : AT_REST;
		const block = this.scrollsBlock() && this.blockScroller?.node ? this.blockScroller.edges() : AT_REST;
		// Read before the write: the write is what brings or takes an arrow.
		const resting = this.scrollsBlock() ? block : inline;
		/*
		 * A smooth scroll already aimed short of the end still sits on the
		 * end for its first frames. Pinning from that live read would put
		 * the end back when the scroll, or the motion around it, settles.
		 */
		const aimedAway = (this.scrollsBlock() ? this.blockScroller : this.inlineScroller)?.aimedShortOfEnd() === true;
		if (aimedAway !== true) {
			/*
			 * At the end of a box that overflows. A box with nothing to scroll
			 * is at no end: pinned there, content that grew in later (a strip
			 * whose tabs laid out after the first read) was thrown to its end
			 * once a motion on it settled.
			 */
			this.pinnedToEnd = resting.canScrollStart === true && resting.canScrollEnd !== true;
			this.restsAtEnd = this.arrowsTakeRoom() && this.pinnedToEnd;
		}
		this.writeEdges(inline, block);
		this.syncEdgeMarks();
	}
	/*
	 * The outermost items drawn whole, on the axis that scrolls (block when
	 * both do). The first item fully shown is the start edge unless the one
	 * before it is cut by that edge, and the last the same way. They are read
	 * at the place a scroll in flight will rest, as the edges are.
	 */
	syncEdgeMarks() {
		if (this.state.edgeMarks !== true) {
			this.writeEdgeMarks(null, null);
			return;
		}
		const scroller = this.scrollerFor();
		if (!scroller) {
			return;
		}
		const measured = this.measureItems(scroller.axis);
		const shown = visibleEdgeIndexes(measured.boxes, scroller.metrics().viewSize, scroller.restingPos(), scroller.axis);
		this.writeEdgeMarks(
			shown.clipStart ? null : measured.elements[shown.start] ?? null,
			shown.clipEnd ? null : measured.elements[shown.end] ?? null
		);
	}
	// Only an item that gains or loses a mark is written.
	writeEdgeMarks(start, end) {
		if (this.edgeStart !== start) {
			this.edgeStart?.removeAttribute('data-edge-start');
			start?.setAttribute('data-edge-start', '');
			this.edgeStart = start;
		}
		if (this.edgeEnd !== end) {
			this.edgeEnd?.removeAttribute('data-edge-end');
			end?.setAttribute('data-edge-end', '');
			this.edgeEnd = end;
		}
	}
	/**
	 * Take the edges that can still scroll: state for the arrows, a host
	 * attribute for the sheet and an owner, and one event. An arrow whose edge
	 * was just reached hands its focus to the arrow that scrolls back.
	 * @param {{canScrollStart: boolean, canScrollEnd: boolean}} inline - The inline axis.
	 * @param {{canScrollStart: boolean, canScrollEnd: boolean}} block - The block axis.
	 * @returns {void}
	 */
	writeEdges(inline, block) {
		const state = this.state;
		const edges = {
			canScrollInlineStart: inline.canScrollStart,
			canScrollInlineEnd: inline.canScrollEnd,
			canScrollBlockStart: block.canScrollStart,
			canScrollBlockEnd: block.canScrollEnd,
		};
		if (
			state.canScrollInlineStart === edges.canScrollInlineStart && state.canScrollInlineEnd === edges.canScrollInlineEnd &&
			state.canScrollBlockStart === edges.canScrollBlockStart && state.canScrollBlockEnd === edges.canScrollBlockEnd
		) {
			return;
		}
		const refs = this.refs;
		// An arrow that stays as it is at its edge keeps its focus.
		const handsFocus = this.arrowLimitMode() !== 'show';
		if (handsFocus && state.canScrollInlineStart && !edges.canScrollInlineStart) {
			handFocus(refs.arrow_inline_start, refs.arrow_inline_end);
		}
		if (handsFocus && state.canScrollInlineEnd && !edges.canScrollInlineEnd) {
			handFocus(refs.arrow_inline_end, refs.arrow_inline_start);
		}
		if (handsFocus && state.canScrollBlockStart && !edges.canScrollBlockStart) {
			handFocus(refs.arrow_block_start, refs.arrow_block_end);
		}
		if (handsFocus && state.canScrollBlockEnd && !edges.canScrollBlockEnd) {
			handFocus(refs.arrow_block_end, refs.arrow_block_start);
		}
		this.assignState(edges);
		const tokens = [];
		if (edges.canScrollInlineStart) {
			tokens.push('inline-start');
		}
		if (edges.canScrollInlineEnd) {
			tokens.push('inline-end');
		}
		if (edges.canScrollBlockStart) {
			tokens.push('block-start');
		}
		if (edges.canScrollBlockEnd) {
			tokens.push('block-end');
		}
		if (tokens.length > 0) {
			this.dataset.canScroll = tokens.join(' ');
		} else {
			this.removeAttribute('data-can-scroll');
		}
		this.emit('scroll-area:edges', edges, EDGES_REPORT);
	}
	slottedElements() {
		const slot = this.refs.slot;
		if (!slot) {
			return NO_ITEMS;
		}
		return withoutSlots(slot.assignedElements({
			flatten: true,
		}));
	}
	/**
	 * The room the scrolling box keeps clear at each end of one axis: its
	 * scroll-padding. The platform's scrollTo does not apply scroll-padding,
	 * so a step and scrollToItem add it themselves.
	 * @param {boolean} block - True for the block axis.
	 * @returns {{start: number, end: number, extent: number}} Pixels at each end, and how far the axis scrolls in all.
	 */
	edgeRoom(block) {
		const scrollBox = this.refs.viewport;
		const style = globalThis.getComputedStyle(scrollBox);
		if (block) {
			return {
				start: paddingPixels(style.scrollPaddingBlockStart, scrollBox.clientHeight),
				end: paddingPixels(style.scrollPaddingBlockEnd, scrollBox.clientHeight),
				extent: scrollBox.scrollHeight,
			};
		}
		return {
			start: paddingPixels(style.scrollPaddingInlineStart, scrollBox.clientWidth),
			end: paddingPixels(style.scrollPaddingInlineEnd, scrollBox.clientWidth),
			extent: scrollBox.scrollWidth,
		};
	}
	/**
	 * The items, with their spans along one axis, in the order they start on
	 * it (items laid out in rows and columns are not in that order in the
	 * page). A lone slotted element is the track and its children are the
	 * items. An itemSource answers the items in their place, and the track
	 * stays the frame they are read in. An element that draws no box is left
	 * out. Each box includes the room the scrolling box keeps clear, so an
	 * item lands inside that room and one that sits in it does not count as
	 * shown.
	 * @param {string} axis - 'inline' or 'block'.
	 * @returns {{elements: Element[], boxes: object[]}} Each element and the box the pager reads.
	 */
	measureItems(axis) {
		const entries = [];
		const scrollBox = this.refs.viewport;
		let nodes = this.slottedElements();
		let track = null;
		if (nodes.length === 1) {
			const inner = withoutSlots(nodes[0].children);
			if (inner.length > 0) {
				track = nodes[0];
				nodes = inner;
			}
		}
		let selector = this.state.itemSelector;
		const source = this.state.itemSource;
		if (isFunction(source)) {
			nodes = source.call(this.parentComponent) ?? NO_ITEMS;
			selector = '';
		}
		const block = axis === 'block';
		const frame = scrollFrame(scrollBox, track, block, this.rtl && !block);
		const room = this.edgeRoom(block);
		const nodeCount = nodes.length;
		for (let index = 0; index < nodeCount; index += 1) {
			const node = nodes[index];
			if (selector && !node.matches(selector)) {
				continue;
			}
			const span = itemSpan(node, frame);
			if (!(span.size > 0)) {
				continue;
			}
			entries.push({
				node,
				start: span.start,
				box: roomyBox(span, room, block),
			});
		}
		entries.sort(byStart);
		const measured = {
			elements: [],
			boxes: [],
		};
		const entryCount = entries.length;
		for (let index = 0; index < entryCount; index += 1) {
			measured.elements.push(entries[index].node);
			measured.boxes.push(entries[index].box);
		}
		return measured;
	}
	// The arrow that scrolls one way on one axis, when it is drawn. An idle bar leaves its arrows out.
	arrowFor(block, direction) {
		if (this.barIdle()) {
			return null;
		}
		const refs = this.refs;
		if (block) {
			return direction > 0 ? refs.arrow_block_end : refs.arrow_block_start;
		}
		return direction > 0 ? refs.arrow_inline_end : refs.arrow_inline_start;
	}
	/**
	 * Scroll one step, as an arrow press does: a pane, or stepItems items.
	 * The arrow that points that way answers a step no press made.
	 * @param {number} direction - Positive toward the end.
	 * @param {string} [axis] - 'inline' or 'block'. Empty is the axis that scrolls.
	 * @param {boolean} [pressed] - True when an arrow made the step and has answered it.
	 * @returns {void}
	 */
	stepBy(direction, axis, pressed) {
		const scroller = this.scrollerFor(axis);
		if (!scroller) {
			return;
		}
		const block = scroller.axis === 'block';
		const boxes = distinctStarts(this.measureItems(scroller.axis).boxes, block);
		if (this.state.step === 'item') {
			scroller.step(direction, boxes, this.state.stepItems);
		} else {
			scroller.page(direction, boxes, true);
		}
		if (pressed !== true) {
			this.arrowFor(block, direction)?.launch?.();
		}
	}
	/**
	 * Scroll to one end.
	 * @param {number} direction - Positive is the end, otherwise the start.
	 * @param {string} [axis] - 'inline' or 'block'. Empty is the axis that scrolls.
	 * @param {string} [behavior] - 'smooth' or 'instant'.
	 * @returns {void}
	 */
	scrollToEdge(direction, axis, behavior) {
		this.scrollerFor(axis)?.scrollToEdge(direction, behavior);
	}
	/**
	 * Jump to the end of the axis that scrolls. With stickEnd it also takes
	 * the end back, so what arrives next is followed. The jump is never eased:
	 * the first frames of an eased one would read as the reader scrolling away.
	 * @returns {void}
	 */
	scrollToEnd() {
		const stick = this.stick;
		if (!stick) {
			this.scrollToEdge(1, '', 'instant');
			return;
		}
		stick.pin();
		this.followEnd();
		this.syncStripEdges();
	}
	/**
	 * Whether the box still rests where scrollToItem last put it. An owner
	 * that keeps one item in view realigns after a resize only while this
	 * holds, so a reader who scrolled away is left where they are.
	 * @param {string} [axis] - 'inline' or 'block'. Empty is the axis that scrolls.
	 * @returns {boolean} True while it does.
	 */
	stillAligned(axis) {
		return this.scrollerFor(axis)?.stillAligned() === true;
	}
	/**
	 * The box that scrolls, inside the area. Content slotted into the area is
	 * not its descendant, so a walk up from that content never meets it: an
	 * owner whose drag edge-scrolls the area, or whose pan moves it, takes the
	 * box from here.
	 * @returns {HTMLElement|null} The scrolling box, or null before the first render.
	 */
	scrollingElement() {
		return this.refs.viewport ?? null;
	}
	/**
	 * Bring one element into view. The first item rests at the start and the
	 * last at the end, so neither leaves a sliver of the edge it sits on.
	 * @param {Element} element - An item, or anything inside the box.
	 * @param {string} [align] - 'nearest' (move only when clipped) or 'center'.
	 * @param {string} [behavior] - 'smooth' or 'instant'.
	 * @param {string} [axis] - 'inline' or 'block'. Empty is the axis that scrolls.
	 * @returns {void}
	 */
	scrollToItem(element, align, behavior, axis) {
		const scroller = this.scrollerFor(axis);
		if (!scroller || !element) {
			return;
		}
		const block = scroller.axis === 'block';
		const measured = this.measureItems(scroller.axis);
		const index = measured.elements.indexOf(element);
		if (index >= 0) {
			scroller.alignChild(measured.boxes[index], align, measured.boxes, behavior);
			return;
		}
		const span = itemSpan(element, scrollFrame(this.refs.viewport, null, block, this.rtl && !block));
		this.scrollToSpan(span.start, span.size, align, behavior, scroller.axis);
	}
	/**
	 * Bring a stretch of the content into view by where its owner laid it out.
	 * An item that moves by its transform measures where it is in its glide,
	 * not where it will rest, so its owner passes the place it rests at.
	 * @param {number} start - Offset from the start of the content, in pixels.
	 * @param {number} size - Length along the axis, in pixels.
	 * @param {string} [align] - 'nearest' (move only when clipped) or 'center'.
	 * @param {string} [behavior] - 'smooth' or 'instant'.
	 * @param {string} [axis] - 'inline' or 'block'. Empty is the axis that scrolls.
	 * @returns {void}
	 */
	scrollToSpan(start, size, align, behavior, axis) {
		const scroller = this.scrollerFor(axis);
		if (!scroller) {
			return;
		}
		this.scrollToBox({
			[scroller.axis]: {
				start,
				size,
			},
		}, align, behavior);
	}
	/**
	 * Bring a box of the content into view on both axes at once, by where its
	 * owner laid it out. It is one platform scroll: a smooth scroll ends the one
	 * in flight on the same box, so two scrollToSpan calls in a row would stop
	 * the first axis where it was. An axis the box leaves out does not move.
	 * @param {{inline?: {start: number, size: number}, block?: {start: number, size: number}}} box - The stretch on each axis, in pixels from the start of the content.
	 * @param {string} [align] - 'nearest' (move only when clipped) or 'center'.
	 * @param {string} [behavior] - 'smooth' or 'instant'.
	 * @returns {void}
	 */
	scrollToBox(box, align, behavior) {
		let scroller = null;
		let spec = null;
		const axisCount = AXES.length;
		for (let index = 0; index < axisCount; index += 1) {
			const axis = AXES[index];
			const span = box?.[axis];
			if (!span) {
				continue;
			}
			scroller = this.scrollerFor(axis);
			if (!scroller) {
				return;
			}
			const block = axis === 'block';
			const part = scroller.alignSpec(roomyBox(span, this.edgeRoom(block), block), align, NO_ITEMS, behavior);
			if (part) {
				spec = Object.assign(spec ?? {}, part);
			}
		}
		scroller?.applyScroll(spec);
	}
	// An arrow's own event stops here: the area answers with the scroll.
	handleArrowStep(domEvent) {
		domEvent.stopPropagation();
		const direction = domEvent.detail?.data?.direction;
		const block = direction === 'up' || direction === 'down';
		this.stepBy(direction === 'down' || direction === 'end' ? 1 : -1, block ? 'block' : 'inline', true);
	}
	/*
	 * The arrows are in the page in the order they are reached. Over or beside
	 * an edge, the two that scroll back come before the scrolling box and the
	 * two that scroll on come after it, so Tab meets back, the content, then
	 * forward. A bar keeps its arrows together as one named group, before the
	 * box when it leads (top, start) and after it when it trails (bottom, end).
	 *
	 * One arrow is one node and the bar is one node, and a node sits in one
	 * place. Each has two places in the template, and exactly one of the two
	 * returns it.
	 */
	arrowBar() {
		if (this.barIdle()) {
			return '';
		}
		return this.htmlElement`
			<div class="scroll-area-arrows" role="group" aria-label="Scroll"
				data-direction=${this.barDirection} data-gap="xs" data-justify=${this.alignment} data-align="center">
				${this.barInlineStart}
				${this.barInlineEnd}
				${this.barBlockStart}
				${this.barBlockEnd}
			</div>
		`;
	}
	leadBar() {
		return this.barArrows() && !toolbarTrails(this.placement()) ? this.arrowBar() : '';
	}
	trailBar() {
		return this.barArrows() && toolbarTrails(this.placement()) ? this.arrowBar() : '';
	}
	looseInlineStart() {
		return this.looseArrows() ? this.arrowInlineStart() : '';
	}
	looseInlineEnd() {
		return this.looseArrows() ? this.arrowInlineEnd() : '';
	}
	looseBlockStart() {
		return this.looseArrows() ? this.arrowBlockStart() : '';
	}
	looseBlockEnd() {
		return this.looseArrows() ? this.arrowBlockEnd() : '';
	}
	barInlineStart() {
		return this.barArrows() ? this.arrowInlineStart() : '';
	}
	barInlineEnd() {
		return this.barArrows() ? this.arrowInlineEnd() : '';
	}
	barBlockStart() {
		return this.barArrows() ? this.arrowBlockStart() : '';
	}
	barBlockEnd() {
		return this.barArrows() ? this.arrowBlockEnd() : '';
	}
	/*
	 * Each arrow is built the first time it is asked for, one root, so a box
	 * with no arrows holds none. It sits in a cell of its own: the cell is
	 * placed and concealed, and the arrow keeps its own motion.
	 */
	arrowInlineStart() {
		if (!this.scrollsInline() || this.arrowRemoved(this.state.canScrollInlineStart)) {
			return '';
		}
		return this.htmlElement`
			<span class="scroll-area-arrow" data-edge="inline-start" ?inert=${this.arrowInert(this.state.canScrollInlineStart)}>
				<ui-arrow-button #arrow_inline_start .state.direction=${'start'} .state.size=${this.state.arrowSize || 'sm'} .state.variant=${this.state.arrowVariant || 'ghost'}
					.state.circle=${this.arrowCircle} .state.disabled=${this.arrowDisabled(this.state.canScrollInlineStart)} .state.tooltip=${this.state.arrowLabels?.start || 'Scroll back'}
					@arrow-button:step=${this.handleArrowStep}></ui-arrow-button>
			</span>
		`;
	}
	arrowInlineEnd() {
		if (!this.scrollsInline() || this.arrowRemoved(this.state.canScrollInlineEnd)) {
			return '';
		}
		return this.htmlElement`
			<span class="scroll-area-arrow" data-edge="inline-end" ?inert=${this.arrowInert(this.state.canScrollInlineEnd)}>
				<ui-arrow-button #arrow_inline_end .state.direction=${'end'} .state.size=${this.state.arrowSize || 'sm'} .state.variant=${this.state.arrowVariant || 'ghost'}
					.state.circle=${this.arrowCircle} .state.disabled=${this.arrowDisabled(this.state.canScrollInlineEnd)} .state.tooltip=${this.state.arrowLabels?.end || 'Scroll forward'}
					@arrow-button:step=${this.handleArrowStep}></ui-arrow-button>
			</span>
		`;
	}
	arrowBlockStart() {
		if (!this.scrollsBlock() || this.arrowRemoved(this.state.canScrollBlockStart)) {
			return '';
		}
		return this.htmlElement`
			<span class="scroll-area-arrow" data-edge="block-start" ?inert=${this.arrowInert(this.state.canScrollBlockStart)}>
				<ui-arrow-button #arrow_block_start .state.direction=${'up'} .state.size=${this.state.arrowSize || 'sm'} .state.variant=${this.state.arrowVariant || 'ghost'}
					.state.circle=${this.arrowCircle} .state.disabled=${this.arrowDisabled(this.state.canScrollBlockStart)} .state.tooltip=${this.state.arrowLabels?.up || 'Scroll up'}
					@arrow-button:step=${this.handleArrowStep}></ui-arrow-button>
			</span>
		`;
	}
	arrowBlockEnd() {
		if (!this.scrollsBlock() || this.arrowRemoved(this.state.canScrollBlockEnd)) {
			return '';
		}
		return this.htmlElement`
			<span class="scroll-area-arrow" data-edge="block-end" ?inert=${this.arrowInert(this.state.canScrollBlockEnd)}>
				<ui-arrow-button #arrow_block_end .state.direction=${'down'} .state.size=${this.state.arrowSize || 'sm'} .state.variant=${this.state.arrowVariant || 'ghost'}
					.state.circle=${this.arrowCircle} .state.disabled=${this.arrowDisabled(this.state.canScrollBlockEnd)} .state.tooltip=${this.state.arrowLabels?.down || 'Scroll down'}
					@arrow-button:step=${this.handleArrowStep}></ui-arrow-button>
			</span>
		`;
	}
	/*
	 * The bound goes on the element that actually SCROLLS. It used to sit on the
	 * outer `.scroll-area` with the viewport picking it up via
	 * `max-block-size: inherit` — but max-block-size is not an inherited
	 * property, so that only ever worked by copying the parent's used value and
	 * broke the moment the outer box was sized by anything else.
	 *
	 * An object, so each property is written on its own. A string would replace
	 * the whole attribute, and with it whatever else sits inline on the box:
	 * the grab cursor.
	 */
	viewportStyle() {
		const sides = paddingSides(this.state.padding);
		return {
			'max-block-size': cssLength(this.state.maxHeight) || null,
			'scroll-padding-block-start': cssLength(this.state.scrollPaddingStart) || null,
			'--scroll-area-padding-block-start': sides?.blockStart ?? null,
			'--scroll-area-padding-inline-end': sides?.inlineEnd ?? null,
			'--scroll-area-padding-block-end': sides?.blockEnd ?? null,
			'--scroll-area-padding-inline-start': sides?.inlineStart ?? null,
		};
	}
	// The content box draws a box of its own only while it keeps room.
	padded() {
		return paddingSides(this.state.padding) !== null;
	}
	/*
	 * Which shared fade class the viewport wears. The utility's plain
	 * `.scroll-fade` masks both block edges and `.scroll-fade-inline` does the inline
	 * axis. Single-edge inline fades are `.scroll-fade-inline-start/end`. A box
	 * with edge shadows wears none, so each edge is marked once.
	 */
	fadeClass() {
		const fade = this.state.fade;
		if (fade === 'none' || fade === false || this.state.synthetic === true || this.shadowOn()) {
			return '';
		}
		const inline = this.state.orientation === 'horizontal';
		if (fade === 'start' || fade === 'end') {
			return inline ? `scroll-fade-inline-${fade}` : `scroll-fade-${fade}`;
		}
		return inline ? 'scroll-fade-inline' : 'scroll-fade';
	}
	// The adaptive modifier rides whichever fade class is on.
	adaptiveClass() {
		return this.state.adaptiveFade === true && this.fadeClass() !== '' ? 'scroll-fade-adaptive' : '';
	}
	/*
	 * The edges the shadow option shades, as a list the sheet reads: the ends it
	 * names on each axis the box scrolls. Empty while it names none.
	 */
	shadowEdges() {
		const sides = SHADOW_EDGES.get(this.state.shadow);
		if (isUndefined(sides)) {
			return '';
		}
		switch (this.state.orientation) {
			case 'horizontal': {
				return sides.inline;
			}
			case 'both': {
				return `${sides.inline} ${sides.block}`;
			}
			default: {
				return sides.block;
			}
		}
	}
	shadowOn() {
		return this.shadowEdges() !== '';
	}
	/*
	 * The edge shadows: one layer over the scrolling box, a shade for each edge
	 * it lists. The host's data-can-scroll shows a shade while its edge can still
	 * scroll. It is first in the frame, so the arrows and a synthetic rail lie
	 * over it, and it takes no pointer and no reader.
	 */
	edgeShadows() {
		if (!this.shadowOn()) {
			return '';
		}
		return this.htmlElement`
			<span class="scroll-area-shadows" data-edges=${this.shadowEdges} aria-hidden="true">
				<span class="scroll-area-shadow" data-shadow="inline-start"></span>
				<span class="scroll-area-shadow" data-shadow="inline-end"></span>
				<span class="scroll-area-shadow" data-shadow="block-start"></span>
				<span class="scroll-area-shadow" data-shadow="block-end"></span>
			</span>
		`;
	}
	/*
	 * The rails sit in the viewport, over its scrolling edges, and do not move
	 * with the content (railsOn). Each is built the first time it is asked for.
	 * A rail is a mark for the pointer: a screen reader and the keys scroll the box.
	 */
	inlineRail() {
		if (!this.railsOn() || !this.scrollsInline()) {
			return '';
		}
		return this.htmlElement`
			<div #rail_inline class="scroll-area-rail" data-axis="inline" aria-hidden="true" ?data-idle=${this.inlineRailIdle} ?data-held=${this.inlineRailHeld} style=${this.inlineThumbStyle}
				@pointerdown=${this.handleInlineRailPress} @pointermove=${this.handleRailMove} @pointerup=${this.handleRailRelease} @pointercancel=${this.handleRailRelease} @lostpointercapture=${this.handleRailRelease}>
				<div #thumb_inline class="scroll-area-thumb"></div>
			</div>
		`;
	}
	blockRail() {
		if (!this.railsOn() || !this.scrollsBlock()) {
			return '';
		}
		return this.htmlElement`
			<div #rail_block class="scroll-area-rail" data-axis="block" aria-hidden="true" ?data-idle=${this.blockRailIdle} ?data-held=${this.blockRailHeld} style=${this.blockThumbStyle}
				@pointerdown=${this.handleBlockRailPress} @pointermove=${this.handleRailMove} @pointerup=${this.handleRailRelease} @pointercancel=${this.handleRailRelease} @lostpointercapture=${this.handleRailRelease}>
				<div #thumb_block class="scroll-area-thumb"></div>
			</div>
		`;
	}
	// A rail whose axis has nothing to scroll draws nothing.
	inlineRailIdle() {
		return !(this.state.canScrollInlineStart || this.state.canScrollInlineEnd);
	}
	blockRailIdle() {
		return !(this.state.canScrollBlockStart || this.state.canScrollBlockEnd);
	}
	inlineRailHeld() {
		return this.state.railHeld === 'inline';
	}
	blockRailHeld() {
		return this.state.railHeld === 'block';
	}
	// The thumb's length and place ride the rail as two shares, so a scroll moves it by translate alone.
	inlineThumbStyle() {
		return {
			'--scroll-area-thumb-size': this.state.thumbInlineSize,
			'--scroll-area-thumb-offset': this.state.thumbInlineOffset,
		};
	}
	blockThumbStyle() {
		return {
			'--scroll-area-thumb-size': this.state.thumbBlockSize,
			'--scroll-area-thumb-offset': this.state.thumbBlockOffset,
		};
	}
	handleInlineRailPress(domEvent) {
		this.pressRail(domEvent, 'x');
	}
	handleBlockRailPress(domEvent) {
		this.pressRail(domEvent, 'y');
	}
	/*
	 * A press on the thumb drags it, and the box follows the thumb. A press on
	 * the rail beside the thumb steps one pane toward the press, as an arrow
	 * does. Either way the press is the rail's, so no pan of the box takes it.
	 */
	pressRail(domEvent, key) {
		const engine = this.railEngine();
		const block = key === 'y';
		const rail = block ? this.refs.rail_block : this.refs.rail_inline;
		const thumb = block ? this.refs.thumb_block : this.refs.thumb_inline;
		if (!engine || !rail || !thumb || domEvent.button !== 0) {
			return;
		}
		claimPress(domEvent);
		domEvent.preventDefault();
		const thumbBox = thumb.getBoundingClientRect();
		if (domEvent.composedPath().includes(thumb)) {
			this.holdThumb(domEvent, key, rail, thumbBox);
			return;
		}
		this.stepBy(this.pressSide(domEvent, block, thumbBox), block ? 'block' : 'inline');
	}
	// Which way from the thumb a press on its rail lies: -1 toward the start, 1 toward the end.
	pressSide(domEvent, block, thumbBox) {
		if (block) {
			return domEvent.clientY < thumbBox.top ? -1 : 1;
		}
		if (this.rtl) {
			return domEvent.clientX > thumbBox.right ? -1 : 1;
		}
		return domEvent.clientX < thumbBox.left ? -1 : 1;
	}
	/*
	 * The rail takes the pointer, so the thumb follows it off the rail. A
	 * pixel the thumb travels scrolls the box by the share of its range that
	 * pixel is of the rail's room.
	 */
	holdThumb(domEvent, key, rail, thumbBox) {
		const engine = this.railEngine();
		const block = key === 'y';
		const railBox = rail.getBoundingClientRect();
		const room = block ? railBox.height - thumbBox.height : railBox.width - thumbBox.width;
		if (domEvent.isTrusted === true) {
			rail.setPointerCapture(domEvent.pointerId);
		}
		this.railDrag = {
			key,
			pointerId: domEvent.pointerId,
			from: block ? domEvent.clientY : domEvent.clientX,
			start: engine.position(key),
			ratio: engine.limit(key) / Math.max(1, room),
		};
		this.state.railHeld = block ? 'block' : 'inline';
	}
	handleRailMove(domEvent) {
		const drag = this.railDrag;
		if (!drag || domEvent.pointerId !== drag.pointerId) {
			return;
		}
		const block = drag.key === 'y';
		const travel = (block ? domEvent.clientY : domEvent.clientX) - drag.from;
		const along = !block && this.rtl ? -travel : travel;
		this.railEngine()?.moveTo(drag.key, drag.start + (along * drag.ratio), 'instant');
	}
	handleRailRelease(domEvent) {
		if (!this.railDrag || domEvent.pointerId !== this.railDrag.pointerId) {
			return;
		}
		this.railDrag = null;
		this.state.railHeld = '';
	}
	/*
	 * A synthetic box is no scroller to the browser, so focus the keys move
	 * onto something it has scrolled away is brought into view here. A press
	 * that focuses something leaves the box where it is: nothing moves under a
	 * resting pointer.
	 */
	handleViewportFocus(domEvent) {
		if (!this.syntheticScroll) {
			return;
		}
		const target = domEvent.composedPath()[0];
		if (target === this.refs.viewport || target?.matches?.(':focus-visible') !== true) {
			return;
		}
		this.scrollToItem(target, 'nearest');
	}
	render() {
		this.html`
			<div class="scroll-area" data-direction=${this.frameDirection} ?data-grid=${this.arrowsOn} data-orientation=${this.state.orientation}
				data-arrows=${this.arrowsAttr} data-arrow-limit=${this.limitAttr} data-arrow-placement=${this.placementAttr} data-arrow-align=${this.alignAttr} data-arrow-shape=${this.shapeAttr} data-scrollbar=${this.scrollbarAttr}
				?data-synthetic=${this.state.synthetic} ?data-rail-awake=${this.state.railAwake}>
				${this.edgeShadows}
				${this.leadBar}
				${this.looseInlineStart}
				${this.looseBlockStart}
				<div #viewport class=${classList('scroll-area-viewport', this.fadeClass, this.adaptiveClass)} ?data-padded=${this.padded} ?data-scroll-chain=${this.state.scrollChain} tabindex=${this.viewportTabIndex} style=${this.viewportStyle}
					@focusin=${this.handleViewportFocus}>
					<div #content class="scroll-area-content">
						<slot #slot @slotchange=${this.handleSlotChange}></slot>
					</div>
					${this.inlineRail}
					${this.blockRail}
				</div>
				${this.looseInlineEnd}
				${this.looseBlockEnd}
				${this.trailBar}
			</div>
		`;
	}
}
customElements.define('ui-scroll-area', UIScrollArea);
