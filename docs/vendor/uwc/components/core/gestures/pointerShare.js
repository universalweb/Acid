/*
	gestures/pointerShare.js — how far along a box a pointer sits.
	inlineShareAt reads the box's drawn rect and counts the point from the box's
	inline start: 0 on the start edge, 1 on the end edge, held to that range.
	Under a right-to-left direction the start is the right edge, so a share
	follows the reading order of what the box holds. A box with no width has no
	share. A drag that measured the box at its press passes that rect, so a move
	reads no layout. Members: ui-rating (a press on the track picks the value),
	ui-hover-gallery (the pointer's column picks the picture) and ui-slider (a
	press or a drag on the track picks the value).
	Author: Thomas Marchi
	Date: 2026-11-16
*/
import { inlineIsRtl } from '../dom/direction.js';
/**
 * The share of a box's inline size that a point sits at, counted from the
 * box's inline start and held to 0..1.
 * @param {Element|null|undefined} element - The box.
 * @param {number} clientX - The point's x in the viewport.
 * @param {DOMRect} [rect] - The box's rect, measured earlier. Read from the box when absent.
 * @returns {number|null} 0 to 1, or null when the box has no width.
 */
export function inlineShareAt(element, clientX, rect) {
	const box = rect ?? element?.getBoundingClientRect?.();
	const width = box?.width ?? 0;
	if (!(width > 0)) {
		return null;
	}
	let share = (clientX - box.left) / width;
	if (inlineIsRtl(element)) {
		share = 1 - share;
	}
	return Math.min(1, Math.max(0, share));
}
