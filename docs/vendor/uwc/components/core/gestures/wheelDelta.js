/*
	wheelDelta — a wheel's travel in pixels, and the quiet that ends a wheel
	gesture. A wheel reports pixels, lines or pages (deltaMode): a line is
	WHEEL_LINE_PX, and a page is the length its reader passes (one detent of a
	track, one view of a scroller). Wheel events are one gesture until the
	wheel has been quiet for WHEEL_QUIET_MS, so a trackpad's glide belongs to
	the swipe that threw it.
	Readers: wheelTrack (a wheel that steps), syntheticScroll (a box that
	scrolls in script).
	Author: TM-UWC-i0
	Date: 2026-11-06
*/
// A wheel that reports lines moves this far per line.
export const WHEEL_LINE_PX = 16;
// The wheel is one gesture until it has been quiet this long.
export const WHEEL_QUIET_MS = 220;
// WheelEvent.DOM_DELTA_LINE and WheelEvent.DOM_DELTA_PAGE.
const DELTA_LINE = 1;
const DELTA_PAGE = 2;
/**
 * One axis of a wheel's travel, in pixels.
 * @param {number} delta - deltaX or deltaY.
 * @param {number} deltaMode - The event's deltaMode.
 * @param {number} pageSize - Pixels one page moves. None (0 or less) moves a line.
 * @returns {number} Signed pixels: above 0 is right or down.
 */
export function wheelPixels(delta, deltaMode, pageSize) {
	if (deltaMode === DELTA_LINE) {
		return delta * WHEEL_LINE_PX;
	}
	if (deltaMode === DELTA_PAGE) {
		return delta * (pageSize > 0 ? pageSize : WHEEL_LINE_PX);
	}
	return delta;
}
