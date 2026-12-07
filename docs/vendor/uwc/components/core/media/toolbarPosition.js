/*
	Media toolbar placement — shared by ui-gallery (inline viewer) and
	ui-media-lightbox (fullscreen). The toolbar always owns its own area beside the
	media, never over it: above, below, or at the inline start / end.
*/
export const TOOLBAR_POSITIONS = new Set([
	'top',
	'bottom',
	'start',
	'end',
]);
/**
 * A valid toolbar position, defaulting to 'top'.
 * @param {string} value - A requested position.
 * @returns {string} 'top' | 'bottom' | 'start' | 'end'.
 */
export function toolbarPositionToken(value) {
	if (TOOLBAR_POSITIONS.has(value)) {
		return value;
	}
	return 'top';
}
/**
 * Beside the media (start / end) the toolbar stacks into a column.
 * @param {string} position - A toolbar position token.
 * @returns {string} 'vertical' | 'horizontal'.
 */
export function toolbarOrientation(position) {
	if (position === 'start' || position === 'end') {
		return 'vertical';
	}
	return 'horizontal';
}
/**
 * Whether the toolbar follows the media in reading order (below it, or at the end).
 * @param {string} position - A toolbar position token.
 * @returns {boolean} True for 'bottom' and 'end'.
 */
export function toolbarTrails(position) {
	return position === 'bottom' || position === 'end';
}
