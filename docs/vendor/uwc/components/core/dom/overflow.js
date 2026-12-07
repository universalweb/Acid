/*
	overflow — whether a box shows all of its content. A box whose content
	runs past its own inline size cuts it: an ellipsis, a clip, a rail folded
	to its icons, a strip wider than its view. The caller keeps the policy.
	Callers are the tooltip service (tooltipCut) and ui-toggle-group.
	scrollWidth and clientWidth are whole pixels, so a caller that must not
	flicker at a fractional fit passes a tolerance.
	Author: Thomas Marchi
	Date: 2026-11-02
*/
/**
 * Whether a box cuts its content on the inline axis.
 * @param {Element} element - The box that holds the content.
 * @param {number} [tolerance=0] - Pixels the content may run past the box first.
 * @returns {boolean} True while the content is wider than the box.
 */
export function clipsInline(element, tolerance = 0) {
	return element.scrollWidth > element.clientWidth + tolerance;
}
