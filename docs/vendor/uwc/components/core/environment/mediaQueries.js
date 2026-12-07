/*
	NAME: mediaQueries
	Side-effect free media-query table and the one reduced-motion read.
	media.js is the subscriber. A one-shot check calls prefersReducedMotion().
	Author: TM-UWC-i0
	Date: 2026-10-07
*/
export const mediaQueries = {
	reducedMotion: '(prefers-reduced-motion: reduce)',
	reducedTransparency: '(prefers-reduced-transparency: reduce)',
	reducedData: '(prefers-reduced-data: reduce)',
	contrast: '(prefers-contrast: more)',
	colorScheme: '(prefers-color-scheme: dark)',
	hover: '(hover: hover)',
	pointerFine: '(pointer: fine)',
	forcedColors: '(forced-colors: active)',
};
/**
 * Whether one query of the table matches now. A one-shot read: nothing is
 * subscribed.
 * @param {string} key - A key of mediaQueries.
 * @returns {boolean} Whether that query matches.
 */
export function mediaMatches(key) {
	return globalThis.matchMedia(mediaQueries[key]).matches;
}
/**
 * True when the user has asked the UA to minimize non-essential motion.
 * @returns {boolean} Whether reduced-motion is on.
 */
export function prefersReducedMotion() {
	return mediaMatches('reducedMotion');
}
