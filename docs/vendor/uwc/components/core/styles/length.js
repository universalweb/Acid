/*
	CSS lengths in px, for code that lays out from the theme's tokens. A
	custom property computes to the text it was given, so a token reads as a
	plain rem or px length. Any other text, such as calc(), max() or a
	percentage, gives the caller's fallback.
*/
const DEFAULT_ROOT_PX = 16;
/**
 * The root element's font size: the px in one rem.
 * @returns {number} Pixels, 16 when the root's size cannot be read.
 */
export function rootFontSize() {
	const size = Number.parseFloat(globalThis.getComputedStyle(globalThis.document.documentElement).fontSize);
	if (Number.isFinite(size) && size > 0) {
		return size;
	}
	return DEFAULT_ROOT_PX;
}
/**
 * One plain rem or px length in px.
 * @param {*} raw - A computed length, such as a token read with getPropertyValue.
 * @param {number} rootPx - The px in one rem.
 * @param {number} fallback - Returned for any other text.
 * @returns {number} Pixels.
 */
export function lengthPx(raw, rootPx, fallback) {
	const text = String(raw ?? '').trim();
	const amount = Number.parseFloat(text);
	if (Number.isFinite(amount) === false) {
		return fallback;
	}
	if (text.endsWith('rem')) {
		return amount * rootPx;
	}
	if (text.endsWith('px')) {
		return amount;
	}
	return fallback;
}
