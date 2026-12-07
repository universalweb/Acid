/*
	DESCRIPTION: ui-dialog's card at an edge: the axis its side runs across,
	the grip on its inner edge, which way that edge grows it, its size as a
	CSS length, and the bounds its sheet holds it in.
	Placement edge lays the card along one side of the view, its size deep.
	The size key sets that depth: a number of px, a CSS length, or null for
	the placement's own. The inner edge, the one that faces the page, is the
	only edge a resize moves. Its grip is one of the window frame's physical
	grips (core/gestures/windowFrame.js), so the frame's one drag serves it,
	and in a right-to-left page the inner edge of a start or end card is the
	other physical side. The bounds are the card's min and max size along
	the axis, which the sheet resolves to px. A bound in anything but px
	reads as none.
	A drag at the edge moves the card along its axis: it opens toward the
	page, it reads where the inner edge stands on screen, and from closed it
	brings the card in from its closed pose, past its side by its own size
	and a gap. Those poses are physical too, so a right-to-left page turns
	an inline side's.
	── USAGE ────────────────────────────────────────────────────────────
	  const side = edgeSide(this.state.side);          // 'end' for an unknown word
	  const axis = edgeAxis(side);                    // 'x' or 'y'
	  const grip = innerGrip(side, inlineIsRtl(this)); // 'w', 'e', 'n' or 's'
	  const sign = growSign(side);                    // 1 or -1
	  const length = sizeLength(this.state.size);     // '30rem', '320px' or null
	  const bounds = sizeBounds(panel, axis, track);  // { min, max } in px
	  const way = openingWay(side, rtl);              // 'left', 'right', 'up' or 'down'
	  const at = innerEdgeOf(panel.getBoundingClientRect(), side, rtl); // px
	  panel.style.transform = closedPose(side, rtl, 120); // 120px in from closed
	─────────────────────────────────────────────────────────────────────
	Author: Thomas Marchi
	Date: 2026-11-18
*/
import { logicalSide } from 'uwc/core/dom/direction.js';
import { isFiniteNumber, isString } from 'uwc/core/utilities.js';
const SIDES = new Set([
	'start',
	'end',
	'block-start',
	'block-end',
]);
// Presses that stay with what they land on: controls, links, rows that pick, sliders, splitters, editable text and native drags.
export const DRAG_REFUSED = 'button, a, input, textarea, select, label, summary, [role="switch"], [role="checkbox"], [role="radio"], [role="tab"], [role="option"], [role="menuitem"], [role="slider"], [role="separator"], [contenteditable]:not([contenteditable="false"]), [draggable="true"]';
/**
 * A side as the edge reads it: start, end, block-start or block-end, with
 * left, right, top and bottom read as their aliases. Any other word is end.
 * @param {*} side - The side key.
 * @returns {string} A logical side.
 */
export function edgeSide(side) {
	const aliased = logicalSide(side);
	if (SIDES.has(aliased)) {
		return aliased;
	}
	return 'end';
}
/**
 * A length the engine resolved to px, or the fallback for anything else:
 * none, auto, a percent.
 * @param {*} value - A computed style value.
 * @param {number} fallback - What a value that is not px reads as.
 * @returns {number} The px.
 */
export function pxLength(value, fallback) {
	if (!isString(value) || !value.endsWith('px')) {
		return fallback;
	}
	const pixels = Number.parseFloat(value);
	if (isFiniteNumber(pixels)) {
		return pixels;
	}
	return fallback;
}
/**
 * The axis a card at this side runs across: x for start and end, y for
 * block-start and block-end.
 * @param {string} side - A logical side.
 * @returns {string} 'x' or 'y'.
 */
export function edgeAxis(side) {
	return side === 'block-start' || side === 'block-end' ? 'y' : 'x';
}
/**
 * The window frame's grip on the edge that faces the page. Grips are
 * physical, so an inline side reads the page's direction.
 * @param {string} side - A logical side.
 * @param {boolean} rtl - The page reads right to left.
 * @returns {string} 'w', 'e', 'n' or 's'.
 */
export function innerGrip(side, rtl) {
	switch (side) {
		case 'block-start': {
			return 's';
		}
		case 'block-end': {
			return 'n';
		}
		case 'start': {
			return rtl ? 'w' : 'e';
		}
		default: {
			return rtl ? 'e' : 'w';
		}
	}
}
/**
 * Which way the inner edge grows the card as it travels toward the end: 1 for
 * a start or block-start card, whose inner edge is its end, and -1 otherwise.
 * @param {string} side - A logical side.
 * @returns {number} 1 or -1.
 */
export function growSign(side) {
	return side === 'start' || side === 'block-start' ? 1 : -1;
}
/**
 * The size key as a CSS length: a number is px, and a string is a length of
 * its own. null, a blank string and anything else are the placement's own.
 * @param {*} size - The size key.
 * @returns {string|null} The length, or null.
 */
export function sizeLength(size) {
	if (isFiniteNumber(size)) {
		return `${size}px`;
	}
	if (isString(size) && size.trim() !== '') {
		return size.trim();
	}
	return null;
}
/**
 * The least and the most the card may reach along its axis, in px: its min
 * and max size there, as the sheet resolves them. A bound in anything but
 * px reads as none: 0, and the track.
 * @param {Element|null} panel - The card.
 * @param {string} axis - 'x' or 'y'.
 * @param {number} track - The view's length along the axis.
 * @returns {{min: number, max: number}} The bounds.
 */
export function sizeBounds(panel, axis, track) {
	if (!panel) {
		return {
			min: 0,
			max: track,
		};
	}
	const dimension = axis === 'y' ? 'block' : 'inline';
	const style = globalThis.getComputedStyle(panel);
	const min = pxLength(style.getPropertyValue(`min-${dimension}-size`), 0);
	const max = pxLength(style.getPropertyValue(`max-${dimension}-size`), track);
	return {
		min,
		max: Math.max(min, max),
	};
}
/**
 * Which way a drag opens a card at this side, as the drag engine names it:
 * toward the page.
 * @param {string} side - A logical side.
 * @param {boolean} rtl - The page reads right to left.
 * @returns {string} 'left', 'right', 'up' or 'down'.
 */
export function openingWay(side, rtl) {
	switch (side) {
		case 'start': {
			return rtl ? 'left' : 'right';
		}
		case 'block-start': {
			return 'down';
		}
		case 'block-end': {
			return 'up';
		}
		default: {
			return rtl ? 'right' : 'left';
		}
	}
}
/**
 * Where the card's edge that faces the page stands on screen.
 * @param {{top: number, right: number, bottom: number, left: number}} box - The card's box in viewport px.
 * @param {string} side - A logical side.
 * @param {boolean} rtl - The page reads right to left.
 * @returns {number} The edge in viewport px.
 */
export function innerEdgeOf(box, side, rtl) {
	switch (side) {
		case 'block-start': {
			return box.bottom;
		}
		case 'block-end': {
			return box.top;
		}
		case 'start': {
			return rtl ? box.left : box.right;
		}
		default: {
			return rtl ? box.right : box.left;
		}
	}
}
/**
 * The card moved along its axis from where it rests.
 * @param {string} axis - 'x' or 'y'.
 * @param {number} shift - The move in px.
 * @returns {string} A transform.
 */
export function shiftPose(axis, shift) {
	if (axis === 'y') {
		return `translateY(${shift}px)`;
	}
	return `translateX(${shift}px)`;
}
/**
 * The closed pose of a card at this side: past its side by its own size and
 * the gap, which is the sheet's closed travel. A shift brings it that many px
 * in toward the page.
 * @param {string} side - A logical side.
 * @param {boolean} rtl - The page reads right to left.
 * @param {number} [shift] - px in from the closed pose, signed along the axis.
 * @param {string} [gap] - The CSS length past the side.
 * @returns {string} A transform.
 */
export function closedPose(side, rtl, shift = 0, gap = 'var(--space-6)') {
	const axis = edgeAxis(side) === 'y' ? 'Y' : 'X';
	const ahead = side === 'block-end' || (side === 'end' && !rtl) || (side === 'start' && rtl);
	const reach = ahead ? `100% + ${gap}` : `-100% - ${gap}`;
	if (shift === 0) {
		return `translate${axis}(calc(${reach}))`;
	}
	return `translate${axis}(calc(${reach} + ${shift}px))`;
}
