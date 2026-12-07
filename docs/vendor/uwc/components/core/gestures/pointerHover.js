/*
	gestures/pointerHover.js — whether a pointer event is a hover.
	A touch has no hover. Its pointerenter and pointerover fire where the
	finger lands, before pointerdown, so they are the start of a press and
	not a pointer resting over the element. Its pointerleave fires as the
	finger lifts, before the click. A mouse and a pen hover.
	Author: TM-UWC-i0
	Date: 2026-10-11
*/
/**
 * The gate for a hover-open handler. An event that names no pointer, and a
 * call with no event, count as a hover, so a scripted enter still opens.
 * @param {PointerEvent} [domEvent] - pointerenter, pointerover, pointermove or pointerleave.
 * @returns {boolean} False when the event came from a touch.
 */
export function pointerHovers(domEvent) {
	return domEvent?.pointerType !== 'touch';
}
