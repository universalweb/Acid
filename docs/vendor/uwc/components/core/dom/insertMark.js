/*
	DESCRIPTION: Drop-slot preview. Opens a gap by translating existing keyed
	children (transform, not margin — grid tracks ignore sibling margin) and
	paints ONE insertion bar via CSS custom properties + an attribute on the
	active host. The host stylesheet draws an absolutely positioned pseudo-
	element; an in-flow ::before on flex/grid would become a layout item.
	Exactly one bar in the document: a second show() clears the previous host.
	Rest geometry is captured ONCE per host, in the scroller's content
	coordinates, before any transform is written, and the bar is computed
	from that cache. A transformed row is never re-measured
	(getBoundingClientRect includes transforms; stripping them to re-read
	starts a CSS transition and returns a mid-flight box).
	show() skips applyGap when host, axis, openAt, closeAt, and extent are
	unchanged, but still rewrites the bar when the scroller's offset moved
	or when lineStart moved. lineStart is the caller's live content
	coordinate (the pointer); it wins over the cached slot top so the bar
	can travel inside a tall row without an index change.
	shift:false paints the bar without translating rows — the caller already
	opened the hole (same-column live-splice). bar:false is the mirror: rows
	translate (a source closes its vacated slot) and no bar is painted, for a
	destination that takes a drop anywhere (a sorted pick-list pane). slotRow rest is recaptured
	whenever it is passed so a live-spliced origin is not frozen at first show.
	shifts replaces the one-block rule with a displacement per row, for rows that
	do not move together: a task board's free columns flow around the pinned and
	locked ones, and which rows hold still is the caller's policy. They must
	follow from openAt and closeAt, because a repeat show of the same pair is
	skipped.
	riders move with a row and are never a slot: { node, row } takes the
	displacement rows[row] takes, and neither the bar nor the rest geometry
	reads it, so a task board's group header rides its first lane while the bar
	still lands between lanes. Riders follow from openAt and closeAt as shifts
	do. A rider the next show no longer carries is reset, and clear() resets
	every rider.
	originStart/originExtent stamp a distinct vacated-slot mark (data-insert-origin)
	on the source host, or on the dest host when they are the same. On a source
	host the mark sits on that host's own list (source.list, captured into
	originRest), and --insert-origin-cross carries its cross size. The mark is
	placed once per gesture, relative to its host, before a show grows a lane;
	later shows repaint that place, so a lane growing above the source cannot
	move the mark off its slot.
	clear() is idempotent and removes every transform, property, and attribute
	this module wrote. Never inserts foreign nodes into a keyed list.
	── USAGE ────────────────────────────────────────────────────────────
	  const mark = InsertMark.create();
	  mark.show({
	    host, axis: 'block', openAt: 1, extent, rows, grow: true,
	    list, source: { host, rows, closeAt, list },
	  });
	  mark.clear();
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-09-19
*/
import {
	hasValue, isArray, isElement, isNumber,
} from '../utilities.js';
import { inlineIsRtl } from './direction.js';
import {
	fromContent,
	scrollBox,
	scrollRootOf,
	toContent,
} from './scrollRoot.js';
const INSERT_ATTR = 'data-insert';
const ORIGIN_ATTR = 'data-insert-origin';
const PROP_OFFSET_BLOCK = '--insert-offset-block';
const PROP_OFFSET_INLINE = '--insert-offset-inline';
const PROP_EXTENT = '--insert-extent';
const PROP_PAD_BLOCK = '--insert-pad-block';
const PROP_PAD_INLINE = '--insert-pad-inline';
const PROP_ORIGIN_OFFSET_BLOCK = '--insert-origin-offset-block';
const PROP_ORIGIN_OFFSET_INLINE = '--insert-origin-offset-inline';
const PROP_ORIGIN_EXTENT = '--insert-origin-extent';
const PROP_ORIGIN_CROSS = '--insert-origin-cross';
const BAR_PROPS = [
	PROP_OFFSET_BLOCK,
	PROP_OFFSET_INLINE,
	PROP_EXTENT,
];
const PAD_PROPS = [
	PROP_PAD_BLOCK,
	PROP_PAD_INLINE,
];
const ORIGIN_PROPS = [
	PROP_ORIGIN_OFFSET_BLOCK,
	PROP_ORIGIN_OFFSET_INLINE,
	PROP_ORIGIN_EXTENT,
	PROP_ORIGIN_CROSS,
];
let activeMark = null;
/**
 * Layout box of `element` with its inline transform stripped, then restored.
 * Transforms do not change layout; getBoundingClientRect includes them.
 * @param {Element|null|undefined} element - Node to measure.
 * @returns {DOMRect|null} Rest box, or null.
 */
export function restRect(element) {
	if (!isElement(element) || typeof element.getBoundingClientRect !== 'function') {
		return null;
	}
	const previous = element.style.transform;
	element.style.transform = '';
	const box = element.getBoundingClientRect();
	element.style.transform = previous;
	return box;
}
/**
 * Rest box without mutating style when the inline transform is already empty.
 * @param {Element|null|undefined} element - Node to measure.
 * @returns {DOMRect|null} Rest box, or null.
 */
function restBox(element) {
	if (!isElement(element) || typeof element.getBoundingClientRect !== 'function') {
		return null;
	}
	if (element.style.transform) {
		return restRect(element);
	}
	return element.getBoundingClientRect();
}
function axisName(axis) {
	if (axis === 'inline') {
		return 'inline';
	}
	return 'block';
}
function finiteIndex(value) {
	if (!isNumber(value) || !Number.isFinite(value)) {
		return -1;
	}
	return value;
}
function rowList(rows) {
	if (!isArray(rows)) {
		return [];
	}
	return rows;
}
function finiteExtent(value) {
	if (!isNumber(value) || !Number.isFinite(value)) {
		return 0;
	}
	return value;
}
function sameShow(state, axis, openAt, closeAt, extent) {
	if (!state) {
		return false;
	}
	return state.axis === axis &&
		state.openAt === openAt &&
		state.closeAt === closeAt &&
		state.extent === extent;
}
function flowStart(box, blockAxis, rtl) {
	if (blockAxis) {
		return box.top;
	}
	if (rtl) {
		return box.right;
	}
	return box.left;
}
function flowEnd(box, blockAxis, rtl) {
	if (blockAxis) {
		return box.bottom;
	}
	if (rtl) {
		return box.left;
	}
	return box.right;
}
function contentFlow(value, blockAxis, space) {
	if (blockAxis) {
		return toContent(0, value, space).y;
	}
	return toContent(value, 0, space).x;
}
function viewportFlow(value, blockAxis, space) {
	if (blockAxis) {
		return fromContent(0, value, space).y;
	}
	return fromContent(value, 0, space).x;
}
function stampScroll(rest) {
	if (!rest) {
		return;
	}
	const space = scrollBox(rest.scroller);
	rest.scrollTop = space.scrollTop;
	rest.scrollLeft = space.scrollLeft;
}
function scrollUnchanged(rest) {
	if (!rest) {
		return true;
	}
	const space = scrollBox(rest.scroller);
	return space.scrollTop === rest.scrollTop && space.scrollLeft === rest.scrollLeft;
}
function slotStartFrom(slotRow, blockAxis, rtl, space) {
	const slotBox = restBox(slotRow);
	if (!slotBox) {
		return null;
	}
	return contentFlow(flowStart(slotBox, blockAxis, rtl), blockAxis, space);
}
/**
 * A list's start along the flow, and its start and size across it, in the
 * scroller's content coordinates.
 * @param {DOMRect|null} listBox - Rest box of the list.
 * @param {boolean} blockAxis - Whether the flow is the block axis.
 * @param {boolean} rtl - Whether an inline flow runs right to left.
 * @param {object} space - scrollBox of the scroller.
 * @returns {{listStart: number, listCross: number, listExtent: number}} Geometry.
 */
function listGeometry(listBox, blockAxis, rtl, space) {
	if (!listBox) {
		return {
			listStart: 0,
			listCross: 0,
			listExtent: 0,
		};
	}
	if (blockAxis) {
		return {
			listStart: contentFlow(listBox.top, true, space),
			listCross: contentFlow(listBox.left, false, space),
			listExtent: listBox.width,
		};
	}
	return {
		listStart: contentFlow(rtl ? listBox.right : listBox.left, false, space),
		listCross: contentFlow(listBox.top, true, space),
		listExtent: listBox.height,
	};
}
/**
 * Geometry for a vacated-slot mark on a source host that has no bar: its own
 * list across the flow. Rows are not measured, so a row the gap has already
 * transformed is never read.
 * @param {Element} host - Source host.
 * @param {'block'|'inline'} axis - Flow axis.
 * @param {Element|null|undefined} list - The source's list, or the host.
 * @returns {object} scroller, rtl, listCross, listExtent.
 */
function captureOriginRest(host, axis, list) {
	const blockAxis = axis === 'block';
	const rtl = blockAxis ? false : inlineIsRtl(host);
	const root = scrollRootOf(host);
	const geometry = listGeometry(restBox(list) || restBox(host), blockAxis, rtl, scrollBox(root));
	return {
		scroller: root,
		rtl,
		listCross: geometry.listCross,
		listExtent: geometry.listExtent,
	};
}
function captureRest(host, axis, rows, list, slotRow, scroller) {
	const hostBox = restBox(host);
	const listBox = restBox(list) || hostBox;
	const blockAxis = axis === 'block';
	const rtl = blockAxis ? false : inlineIsRtl(host);
	const root = scroller || scrollRootOf(host);
	const space = scrollBox(root);
	const items = rowList(rows);
	const starts = [];
	const ends = [];
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const box = restBox(items[index]);
		if (!box) {
			starts.push(0);
			ends.push(0);
			continue;
		}
		starts.push(contentFlow(flowStart(box, blockAxis, rtl), blockAxis, space));
		ends.push(contentFlow(flowEnd(box, blockAxis, rtl), blockAxis, space));
	}
	const slotStart = slotStartFrom(slotRow, blockAxis, rtl, space);
	const geometry = listGeometry(listBox, blockAxis, rtl, space);
	const rest = {
		scroller: root,
		hostTop: hostBox ? contentFlow(hostBox.top, true, space) : 0,
		hostLeft: hostBox ? contentFlow(hostBox.left, false, space) : 0,
		hostRight: hostBox ? contentFlow(hostBox.right, false, space) : 0,
		rtl,
		listStart: geometry.listStart,
		listCross: geometry.listCross,
		listExtent: geometry.listExtent,
		starts,
		ends,
		slotStart,
	};
	stampScroll(rest);
	return rest;
}
function clearBar(host) {
	if (!isElement(host)) {
		return;
	}
	host.removeAttribute(INSERT_ATTR);
	const hostStyle = host.style;
	const count = BAR_PROPS.length;
	for (let index = 0; index < count; index += 1) {
		hostStyle.removeProperty(BAR_PROPS[index]);
	}
}
function clearOrigin(host) {
	if (!isElement(host)) {
		return;
	}
	host.removeAttribute(ORIGIN_ATTR);
	const hostStyle = host.style;
	const count = ORIGIN_PROPS.length;
	for (let index = 0; index < count; index += 1) {
		hostStyle.removeProperty(ORIGIN_PROPS[index]);
	}
}
function clearPads(host) {
	if (!isElement(host)) {
		return;
	}
	const hostStyle = host.style;
	const count = PAD_PROPS.length;
	for (let index = 0; index < count; index += 1) {
		hostStyle.removeProperty(PAD_PROPS[index]);
	}
}
function clearRowTransforms(rows) {
	const list = rowList(rows);
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const row = list[index];
		if (isElement(row)) {
			row.style.transform = '';
		}
	}
}
/**
 * One row's displacement when the rows move as one block: back by `extent`
 * from the vacated slot on, forward by `extent` from the insertion slot on.
 * @param {number} index - Row index, the dragged child excluded.
 * @param {number} closeAt - Vacated index, or -1.
 * @param {number} openAt - Insertion index, or -1.
 * @param {number} extent - Dragged size + gap, in px.
 * @returns {number} Displacement along the flow, in px.
 */
function gapShift(index, closeAt, openAt, extent) {
	let shift = 0;
	if (closeAt >= 0 && index >= closeAt) {
		shift -= extent;
	}
	if (openAt >= 0 && index >= openAt) {
		shift += extent;
	}
	return shift;
}
/**
 * One row's displacement: the caller's own when `shifts` is given, else the
 * one-block rule.
 * @param {number} index - Row index, the dragged child excluded.
 * @param {Array<number>|null} shifts - Caller's displacement per row, or null.
 * @param {number} closeAt - Vacated index, or -1.
 * @param {number} openAt - Insertion index, or -1.
 * @param {number} extent - Dragged size + gap, in px.
 * @returns {number} Displacement along the flow, in px.
 */
function rowShift(index, shifts, closeAt, openAt, extent) {
	if (shifts) {
		return finiteExtent(shifts[index]);
	}
	return gapShift(index, closeAt, openAt, extent);
}
/**
 * The sign an inline displacement takes on screen: a right-to-left host flows
 * toward negative X. The block axis never turns.
 * @param {Element} host - Host whose direction applies.
 * @param {boolean} blockAxis - Whether the flow is the block axis.
 * @returns {number} 1, or -1 for a right-to-left inline flow.
 */
function flowSign(host, blockAxis) {
	if (!blockAxis && inlineIsRtl(host)) {
		return -1;
	}
	return 1;
}
/**
 * Translate one node along the flow; no displacement removes the transform.
 * @param {Element} node - Row or rider.
 * @param {number} shift - Displacement along the flow, in px.
 * @param {boolean} blockAxis - Whether the flow is the block axis.
 * @param {number} dirSign - From flowSign.
 * @returns {void}
 */
function writeShift(node, shift, blockAxis, dirSign) {
	if (shift === 0) {
		node.style.transform = '';
	} else if (blockAxis) {
		node.style.transform = `translateY(${shift}px)`;
	} else {
		node.style.transform = `translateX(${shift * dirSign}px)`;
	}
}
/**
 * The elements of a show's riders, for the reset of the next show and clear().
 * @param {Array<{node: Element, row: number}>} riders - Riders as passed to show().
 * @returns {Element[]} Rider elements.
 */
function riderNodes(riders) {
	const nodes = [];
	const list = rowList(riders);
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const node = list[index]?.node;
		if (isElement(node)) {
			nodes.push(node);
		}
	}
	return nodes;
}
/**
 * Reset the riders the last show moved that this show no longer carries.
 * @param {Element[]|undefined} previous - The last show's rider elements.
 * @param {Element[]} nodes - This show's rider elements.
 * @returns {void}
 */
function dropRiders(previous, nodes) {
	const list = rowList(previous);
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		if (!nodes.includes(list[index])) {
			list[index].style.transform = '';
		}
	}
}
/**
 * Move each rider as the row it rides moves. A rider is never a slot, so
 * nothing here is measured, and a rider whose row is not in the show holds
 * still.
 * @param {Element} host - Host whose direction turns an inline shift.
 * @param {'block'|'inline'} axis - Flow axis.
 * @param {number} rowCount - How many rows the show moves.
 * @param {number} closeAt - Vacated index, or -1.
 * @param {number} openAt - Insertion index, or -1.
 * @param {number} extent - Dragged size + gap, in px.
 * @param {Array<number>|null} shifts - Caller's displacement per row, or null.
 * @param {Array<{node: Element, row: number}>} riders - Riders and the row each follows.
 * @returns {void}
 */
function applyRiders(host, axis, rowCount, closeAt, openAt, extent, shifts, riders) {
	const list = rowList(riders);
	const count = list.length;
	const blockAxis = axis === 'block';
	const dirSign = flowSign(host, blockAxis);
	for (let index = 0; index < count; index += 1) {
		const rider = list[index];
		const row = finiteIndex(rider?.row);
		if (isElement(rider?.node)) {
			const shift = row >= 0 && row < rowCount ? rowShift(row, shifts, closeAt, openAt, extent) : 0;
			writeShift(rider.node, shift, blockAxis, dirSign);
		}
	}
}
/**
 * Shift along `axis`: close the vacated slot, then open the insertion slot.
 * Remaining-row indices match placeCard (the dragged child is not in `rows`).
 * @param {Element} host - Container receiving pad custom properties.
 * @param {'block'|'inline'} axis - Flow axis.
 * @param {Element[]} rows - Keyed children excluding the dragged item.
 * @param {number} closeAt - Vacated index, or -1.
 * @param {number} openAt - Insertion index, or -1.
 * @param {number} extent - Dragged size + gap, in px.
 * @param {boolean} grow - Whether the dest list should pad by `extent`.
 * @param {Array<number>|null} shifts - Caller's displacement per row, in
 * place of the one-block rule, or null.
 * @returns {void}
 */
function applyGap(host, axis, rows, closeAt, openAt, extent, grow, shifts) {
	const list = rowList(rows);
	const count = list.length;
	const blockAxis = axis === 'block';
	const dirSign = flowSign(host, blockAxis);
	for (let index = 0; index < count; index += 1) {
		const row = list[index];
		if (isElement(row)) {
			writeShift(row, rowShift(index, shifts, closeAt, openAt, extent), blockAxis, dirSign);
		}
	}
	if (!isElement(host)) {
		return;
	}
	if (grow === true && extent > 0) {
		const padProp = blockAxis ? PROP_PAD_BLOCK : PROP_PAD_INLINE;
		const otherProp = blockAxis ? PROP_PAD_INLINE : PROP_PAD_BLOCK;
		host.style.setProperty(padProp, `${extent}px`);
		host.style.removeProperty(otherProp);
	} else {
		clearPads(host);
	}
}
function writeBar(host, axis, openAt, rest) {
	if (!isElement(host) || !rest) {
		return;
	}
	const blockAxis = axis === 'block';
	let lineStart = rest.listStart;
	const lineCross = rest.listCross;
	const barExtent = rest.listExtent;
	const starts = rest.starts;
	const ends = rest.ends;
	if (hasValue(rest.slotStart)) {
		lineStart = rest.slotStart;
	} else if (openAt >= 0 && openAt < starts.length) {
		lineStart = starts[openAt];
	} else if (ends.length > 0) {
		lineStart = ends[ends.length - 1];
	}
	const space = scrollBox(rest.scroller);
	const hostBox = restBox(host);
	const lineVp = viewportFlow(lineStart, blockAxis, space);
	const crossVp = viewportFlow(lineCross, !blockAxis, space);
	const hostTop = hostBox ? hostBox.top : viewportFlow(rest.hostTop, true, space);
	const hostLeft = hostBox ? hostBox.left : viewportFlow(rest.hostLeft, false, space);
	const hostRight = hostBox ? hostBox.right : viewportFlow(rest.hostRight, false, space);
	const offsetBlock = blockAxis ? lineVp - hostTop : crossVp - hostTop;
	let offsetInline = crossVp - hostLeft;
	if (!blockAxis) {
		offsetInline = rest.rtl === true ? hostRight - lineVp : lineVp - hostLeft;
	}
	host.setAttribute(INSERT_ATTR, axis);
	host.style.setProperty(PROP_OFFSET_BLOCK, `${offsetBlock}px`);
	host.style.setProperty(PROP_OFFSET_INLINE, `${offsetInline}px`);
	host.style.setProperty(PROP_EXTENT, `${barExtent}px`);
	stampScroll(rest);
}
/**
 * Place the vacated-slot mark relative to its host. rest is the geometry of
 * that host: the bar host's captured rest, or a source host's originRest.
 * Without it the mark keeps the host's own cross edge; a list edge from
 * another host, or from 0, lands it a whole host's offset away.
 * @param {Element} host - Host the mark is painted on.
 * @param {'block'|'inline'} axis - Flow axis.
 * @param {number} originStart - Slot start, in rest.scroller content coordinates.
 * @param {number} originExtent - Slot size along the flow.
 * @param {object|null|undefined} rest - That host's geometry.
 * @returns {object|null} Host-relative mark, or null without a start.
 */
function measureOrigin(host, axis, originStart, originExtent, rest) {
	if (!isElement(host) || !isNumber(originStart) || !Number.isFinite(originStart)) {
		return null;
	}
	const blockAxis = axis === 'block';
	const space = rest?.scroller ? scrollBox(rest.scroller) : scrollBox(scrollRootOf(host));
	const hostBox = restBox(host);
	const lineVp = viewportFlow(originStart, blockAxis, space);
	const hostTop = hostBox ? hostBox.top : 0;
	const hostLeft = hostBox ? hostBox.left : 0;
	const hostRight = hostBox ? hostBox.right : 0;
	const crossVp = rest ? viewportFlow(rest.listCross, !blockAxis, space) : null;
	let offsetBlock = lineVp - hostTop;
	let offsetInline = 0;
	if (blockAxis) {
		offsetInline = hasValue(crossVp) ? crossVp - hostLeft : 0;
	} else {
		offsetBlock = hasValue(crossVp) ? crossVp - hostTop : 0;
		offsetInline = rest?.rtl === true ? hostRight - lineVp : lineVp - hostLeft;
	}
	return {
		axis,
		offsetBlock,
		offsetInline,
		extent: finiteExtent(originExtent),
		cross: finiteExtent(rest?.listExtent),
	};
}
function writeOrigin(host, mark) {
	host.setAttribute(ORIGIN_ATTR, mark.axis);
	host.style.setProperty(PROP_ORIGIN_OFFSET_BLOCK, `${mark.offsetBlock}px`);
	host.style.setProperty(PROP_ORIGIN_OFFSET_INLINE, `${mark.offsetInline}px`);
	host.style.setProperty(PROP_ORIGIN_EXTENT, `${mark.extent}px`);
	if (mark.cross > 0) {
		host.style.setProperty(PROP_ORIGIN_CROSS, `${mark.cross}px`);
	} else {
		host.style.removeProperty(PROP_ORIGIN_CROSS);
	}
}
function clearHostState(state) {
	if (!state) {
		return;
	}
	clearRowTransforms(state.rows);
	clearRowTransforms(state.riderNodes);
	clearBar(state.host);
	clearOrigin(state.host);
	clearPads(state.host);
}
export class InsertMark {
	constructor() {
		this.hosts = new Map();
		// Vacated-slot marks by host, measured once per gesture, host-relative.
		this.origins = new Map();
	}
	static is(value) {
		return value instanceof InsertMark;
	}
	static create() {
		return new InsertMark();
	}
	/**
	 * Measure the vacated-slot mark the first time a gesture paints it, before
	 * this show grows a lane. A lane that grows above the source in a stacked
	 * board moves the whole source host, so a page position read again after
	 * that lands the mark rows away from its slot.
	 * @param {Element} originHost - Host the mark is painted on.
	 * @param {'block'|'inline'} axis - Flow axis.
	 * @param {object} options - show() options (originStart, originExtent).
	 * @param {object|null|undefined} rest - That host's geometry.
	 * @returns {void}
	 */
	holdOrigin(originHost, axis, options, rest) {
		if (this.origins.has(originHost)) {
			return;
		}
		const mark = measureOrigin(originHost, axis, options?.originStart, options?.originExtent, rest);
		if (mark) {
			this.origins.set(originHost, mark);
		}
	}
	paintOrigin(originHost) {
		const mark = this.origins.get(originHost);
		if (mark) {
			writeOrigin(originHost, mark);
		}
	}
	/**
	 * Paint the bar on `host` and shift `rows` to open (and optionally close) a slot.
	 * A second source host may close its vacated hole without getting a bar.
	 * @param {object} options - host, axis, openAt/index, closeAt, extent, rows, riders, list, grow, shift, shifts, bar, slotRow, source.
	 * @returns {void}
	 */
	show(options) {
		const host = options?.host;
		if (!isElement(host)) {
			this.clear();
			return;
		}
		if (activeMark && activeMark !== this) {
			activeMark.clear();
		}
		activeMark = this;
		const axis = axisName(options.axis);
		const extent = finiteExtent(options.extent);
		const rows = rowList(options.rows);
		const openAt = finiteIndex(options.openAt ?? options.index);
		const closeAt = finiteIndex(options.closeAt);
		const grow = options.grow === true;
		const shift = options.shift !== false;
		const shifts = isArray(options.shifts) ? options.shifts : null;
		const bar = options.bar !== false;
		const source = options.source;
		const sourceHost = isElement(source?.host) && source.host !== host ? source.host : null;
		const prev = this.hosts.get(host);
		if (sameShow(prev, axis, openAt, closeAt, extent) && prev.bar === bar) {
			if (!bar) {
				return;
			}
			const held = prev.rest;
			if (held && isNumber(options.lineStart) && Number.isFinite(options.lineStart)) {
				if (options.lineStart !== held.slotStart || scrollUnchanged(held) !== true) {
					held.slotStart = options.lineStart;
					writeBar(host, axis, openAt, held);
					this.paintOrigin(sourceHost || host);
				}
				return;
			}
			if (options.slotRow && prev.rest) {
				const blockAxis = axis === 'block';
				const nextSlot = slotStartFrom(
					options.slotRow,
					blockAxis,
					prev.rest.rtl === true,
					scrollBox(prev.rest.scroller)
				);
				if (hasValue(nextSlot) && nextSlot !== prev.rest.slotStart) {
					prev.rest.slotStart = nextSlot;
					if (shift) {
						applyGap(host, axis, rows, closeAt, openAt, extent, grow, shifts);
					}
					writeBar(host, axis, openAt, prev.rest);
					this.paintOrigin(sourceHost || host);
					return;
				}
			}
			if (scrollUnchanged(prev.rest)) {
				return;
			}
			writeBar(host, axis, openAt, prev.rest);
			this.paintOrigin(sourceHost || host);
			return;
		}
		const nextHosts = new Set([host]);
		if (sourceHost) {
			nextHosts.add(sourceHost);
		}
		const stale = [];
		for (const prevHost of this.hosts.keys()) {
			if (!nextHosts.has(prevHost)) {
				stale.push(prevHost);
			}
		}
		const staleCount = stale.length;
		for (let staleIndex = 0; staleIndex < staleCount; staleIndex += 1) {
			const prevHost = stale[staleIndex];
			clearHostState(this.hosts.get(prevHost));
			this.hosts.delete(prevHost);
			this.origins.delete(prevHost);
		}
		if (sourceHost) {
			const sourceRows = rowList(source.rows);
			const sourceClose = finiteIndex(source.closeAt);
			/*
			 * Measured once per gesture, before the gap moves the source rows.
			 * Kept apart from rest: a drag back into this host recaptures rest.
			 */
			const originRest = this.hosts.get(sourceHost)?.originRest ?? captureOriginRest(sourceHost, axis, source.list);
			applyGap(sourceHost, axis, sourceRows, sourceClose, -1, extent, false, null);
			this.hosts.set(sourceHost, {
				host: sourceHost,
				rows: sourceRows,
				axis,
				openAt: -1,
				closeAt: sourceClose,
				extent,
				originRest,
			});
			clearBar(sourceHost);
		}
		let rest = prev?.rest;
		const scroller = options.scroller || scrollRootOf(host);
		if (!rest || rest.starts.length !== rows.length) {
			rest = captureRest(host, axis, rows, options.list, options.slotRow, scroller);
		} else if (options.slotRow) {
			const nextSlot = slotStartFrom(
				options.slotRow,
				axis === 'block',
				rest.rtl === true,
				scrollBox(rest.scroller)
			);
			if (hasValue(nextSlot)) {
				rest.slotStart = nextSlot;
			}
		}
		if (isNumber(options.lineStart) && Number.isFinite(options.lineStart)) {
			rest.slotStart = options.lineStart;
		}
		// Before the gap below can grow this host and push the source down.
		this.holdOrigin(sourceHost || host, axis, options, sourceHost ? this.hosts.get(sourceHost).originRest : rest);
		const riders = rowList(options.riders);
		const nodes = riderNodes(riders);
		dropRiders(prev?.riderNodes, nodes);
		if (shift) {
			applyGap(host, axis, rows, closeAt, openAt, extent, grow, shifts);
			applyRiders(host, axis, rows.length, closeAt, openAt, extent, shifts, riders);
		}
		if (bar) {
			writeBar(host, axis, openAt, rest);
		} else {
			clearBar(host);
		}
		this.hosts.set(host, {
			host,
			rows,
			riderNodes: nodes,
			axis,
			openAt,
			closeAt,
			extent,
			rest,
			bar,
		});
		this.paintOrigin(sourceHost || host);
	}
	/**
	 * Remove every transform, custom property, and attribute this instance wrote.
	 * Passing a host clears only that host. Idempotent.
	 * @param {Element} [host] - Optional single host.
	 * @returns {void}
	 */
	clear(host) {
		if (isElement(host)) {
			const state = this.hosts.get(host);
			clearHostState(state || {
				host,
				rows: [],
			});
			this.hosts.delete(host);
			this.origins.delete(host);
			if (this.hosts.size === 0 && activeMark === this) {
				activeMark = null;
			}
			return;
		}
		for (const state of this.hosts.values()) {
			clearHostState(state);
		}
		this.hosts.clear();
		this.origins.clear();
		if (activeMark === this) {
			activeMark = null;
		}
	}
}
