/*
	DESCRIPTION: Where ui-dialog's window is: the place its placement rests it,
	plus the offset the user moved it by, and the size the user gave it.
	The core window frame (core/gestures/windowFrame.js) moves and resizes a
	box on screen. The dialog lays its card out by its placement and keeps
	offsetX, offsetY, width and height: boxOf turns that geometry into the box
	the frame drags, and geometryOf turns the frame's box back into it,
	rounded to whole pixels so text never sits between two. A move keeps the
	size the window had, null for a window nobody resized. An alignment says
	how the resting place moves as the size changes, per axis: CENTRED keeps
	the centre, HUNG keeps the top and the centre across, PINNED keeps the
	top-left corner.
	── USAGE ────────────────────────────────────────────────────────────
	  const saved = geometryFrom(this.state);
	  const rest = restOf(layoutBox, viewport, HUNG);
	  const box = boxOf(saved, rest);
	  const geometry = geometryOf(box, kind, start, HUNG);
	  const width = pixels(this.state.width);
	─────────────────────────────────────────────────────────────────────
*/
// A card the layout centres: a size change keeps its centre on both axes.
export const CENTRED = Object.freeze({
	x: 0.5,
	y: 0.5,
});
// A card hung from the top: a size change keeps its top, and its centre across.
export const HUNG = Object.freeze({
	x: 0.5,
	y: 0,
});
// A card placed at a point: a size change keeps its top-left corner.
export const PINNED = Object.freeze({
	x: 0,
	y: 0,
});
// A geometry value from state: a finite number of px, or the fallback.
function finiteOr(value, fallback) {
	return Number.isFinite(value) ? value : fallback;
}
/**
 * The dialog's geometry from its state. A value that is not a finite number
 * reads as unset: 0 for an offset, null for a size.
 * @param {{offsetX: *, offsetY: *, width: *, height: *}} dialogState - The dialog's state.
 * @returns {{offsetX: number, offsetY: number, width: number|null, height: number|null}} The geometry.
 */
export function geometryFrom(dialogState) {
	return {
		offsetX: finiteOr(dialogState.offsetX, 0),
		offsetY: finiteOr(dialogState.offsetY, 0),
		width: finiteOr(dialogState.width, null),
		height: finiteOr(dialogState.height, null),
	};
}
/**
 * Whether the user placed the window: moved it from its resting place, or
 * gave it a size. The sheet places any other window itself.
 * @param {{offsetX: number, offsetY: number, width: number|null, height: number|null}} geometry - From geometryFrom.
 * @returns {boolean} True when the window is where the user put it.
 */
export function isPlaced(geometry) {
	return geometry.offsetX !== 0 || geometry.offsetY !== 0 || geometry.width !== null || geometry.height !== null;
}
/**
 * Where the layout rests a card, without the user's move. An axis the layout
 * centres is measured from the viewport, so a centre on a half pixel stays
 * exact; any other axis is the card's own layout place, which a whole-pixel
 * read keeps.
 * @param {{left: number, top: number, width: number, height: number}} layoutBox - The card's layout box: its place without the translate, and its size without the open's scale.
 * @param {{width: number, height: number}} viewportSize - The viewport size.
 * @param {{x: number, y: number}} [align] - CENTRED, HUNG or PINNED.
 * @returns {{left: number, top: number, width: number, height: number}} The resting box.
 */
export function restOf(layoutBox, viewportSize, align = CENTRED) {
	return {
		left: align.x === CENTRED.x ? (viewportSize.width - layoutBox.width) / 2 : layoutBox.left,
		top: align.y === CENTRED.y ? (viewportSize.height - layoutBox.height) / 2 : layoutBox.top,
		width: layoutBox.width,
		height: layoutBox.height,
	};
}
/**
 * The offset that puts a window of this box where the box is: its distance
 * from where the layout rests a card that size. The start box less the offset
 * it had is the resting place at the start size, and a size change moves that
 * place by the alignment's share of the change.
 * @param {{left: number, top: number, width: number, height: number}} box - The window on screen.
 * @param {{box: object, saved: {offsetX: number, offsetY: number}}} start - What the frame measured as it started.
 * @param {{x: number, y: number}} [align] - CENTRED, HUNG or PINNED.
 * @returns {{x: number, y: number}} The offset in px.
 */
export function offsetOf(box, start, align = CENTRED) {
	const rest = start.box;
	return {
		x: box.left - (rest.left - start.saved.offsetX + (align.x * (rest.width - box.width))),
		y: box.top - (rest.top - start.saved.offsetY + (align.y * (rest.height - box.height))),
	};
}
/**
 * The window's box on screen: its resting place plus the offset. The card's
 * size comes from its layout box, so an open's scale never enters it.
 * @param {{offsetX: number, offsetY: number}} geometry - The offset, from geometryFrom.
 * @param {{left: number, top: number, width: number, height: number}} rest - The resting box, from restOf.
 * @returns {{left: number, top: number, width: number, height: number}} The box.
 */
export function boxOf(geometry, rest) {
	return {
		left: rest.left + geometry.offsetX,
		top: rest.top + geometry.offsetY,
		width: rest.width,
		height: rest.height,
	};
}
/**
 * The dialog's geometry for a box the frame placed. The offsets are whole
 * pixels. A move keeps the size the window had when it started, null for
 * one nobody resized; a grip sets both sizes, so a resized window keeps
 * its width and its height.
 * @param {{left: number, top: number, width: number, height: number}} box - The frame's box.
 * @param {string} kind - 'move' or a grip name.
 * @param {{box: object, saved: object}} start - What the frame measured as it started.
 * @param {{x: number, y: number}} [align] - CENTRED, HUNG or PINNED: how the resting place follows a size change.
 * @returns {{offsetX: number, offsetY: number, width: number|null, height: number|null}} The new geometry.
 */
export function geometryOf(box, kind, start, align = CENTRED) {
	const offset = offsetOf(box, start, align);
	if (kind === 'move') {
		return {
			offsetX: Math.round(offset.x),
			offsetY: Math.round(offset.y),
			width: start.saved.width,
			height: start.saved.height,
		};
	}
	return {
		offsetX: Math.round(offset.x),
		offsetY: Math.round(offset.y),
		width: Math.round(box.width),
		height: Math.round(box.height),
	};
}
/**
 * A geometry value as a CSS length, for the card's custom properties.
 * @param {*} value - A state value: px, or unset.
 * @returns {string|null} The length, or null to drop the property: unset, not finite, or 0.
 */
export function pixels(value) {
	return Number.isFinite(value) && value !== 0 ? `${value}px` : null;
}
