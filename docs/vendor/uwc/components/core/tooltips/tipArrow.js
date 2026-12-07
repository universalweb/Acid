/*
	tipArrow.js — where a floating label's tip sits along the edge that faces
	its anchor. ui-tooltip's follow arrow and ui-validity-note's tip share it;
	tip-arrow.css beside it draws the tip.
	Author: Thomas Marchi
	Date: 2026-10-25
*/
// How close the tip's centre comes to a corner: past the radius, with half the tip's width.
export const TIP_EDGE_INSET = 16;
/**
 * The tip's centre along the edge of a placed box that faces its anchor, kept
 * off the corners. A box too short for both insets centres it.
 * @param {string} placement - The side of the anchor the box sits on: top, bottom, left or right.
 * @param {{x: number, y: number, width: number, height: number}} box - The box in viewport px.
 * @param {number} clientX - Viewport x the tip aims at.
 * @param {number} clientY - Viewport y the tip aims at.
 * @returns {number} Px from the box's left edge (top, bottom) or its top edge (left, right).
 */
export function tipOffset(placement, box, clientX, clientY) {
	const vertical = placement === 'left' || placement === 'right';
	const size = vertical ? box.height : box.width;
	if (size <= TIP_EDGE_INSET * 2) {
		return size / 2;
	}
	const along = vertical ? clientY - box.y : clientX - box.x;
	return Math.min(Math.max(along, TIP_EDGE_INSET), size - TIP_EDGE_INSET);
}
