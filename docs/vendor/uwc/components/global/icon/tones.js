/**
 *	NAME: Tone glyphs
 *
 *	── DESCRIPTION ──────────────────────────────────────────────────────
 *	The glyph a message leads with for its tone: a ui-alert, a
 *	ui-validity-note. One map, so a warning reads the same wherever it
 *	shows. An unknown tone reads as info.
 *	─────────────────────────────────────────────────────────────────────
 *
 *	── META ─────────────────────────────────────────────────────────────
 *	Author: Thomas Marchi
 *	Date: 2026-10-25
 *	─────────────────────────────────────────────────────────────────────
 */
const TONE_ICONS = new Map([
	[
		'info',
		'info',
	],
	[
		'success',
		'circle-check',
	],
	[
		'warning',
		'triangle-alert',
	],
	[
		'danger',
		'octagon-alert',
	],
	[
		'neutral',
		'lightbulb',
	],
]);
/**
 * The glyph for a tone.
 * @param {string} tone - info, success, warning, danger or neutral.
 * @returns {string} A ui-icon name; info's for any other tone.
 */
export function toneIcon(tone) {
	return TONE_ICONS.get(tone) ?? TONE_ICONS.get('info');
}
