/**
 *	NAME: Level icon registry
 *
 *	── DESCRIPTION ──────────────────────────────────────────────────────
 *	Level glyphs, keyed by NAME, so every consumer that hands ui-icon a
 *	name (a menu row, a popover trigger, a slider stop) shows them. A
 *	level glyph is one part of a whole glyph, such as the inner arcs of
 *	the wifi. Drawn alone, a low level sits off the box's centre:
 *	wifi-zero is a lone dot at the bottom. So ui-icon draws the whole,
 *	faint, under the part. The base is that whole, and the part keeps
 *	the whole's centre. Keys read <glyph>-level-<n>, so they never take
 *	a Lucide sprite id.
 *	REJECTED: a second ui-icon stacked under the first in each consumer
 *	(every consumer builds its own stack, and the icon menu and the
 *	popover trigger only pass a name).
 *	─────────────────────────────────────────────────────────────────────
 *
 *	── META ─────────────────────────────────────────────────────────────
 *	Author: Universal Web
 *	Date: 2026-10-24
 *	─────────────────────────────────────────────────────────────────────
 */
/*
 * The wifi filling up, from its dot to its outer arc. Level 4 is the whole
 * glyph lit, over its own base.
 */
export const LEVEL_ICONS = new Map([
	[
		'wifi-level-1',
		Object.freeze({
			glyph: 'wifi-zero',
			base: 'wifi',
		}),
	],
	[
		'wifi-level-2',
		Object.freeze({
			glyph: 'wifi-low',
			base: 'wifi',
		}),
	],
	[
		'wifi-level-3',
		Object.freeze({
			glyph: 'wifi-high',
			base: 'wifi',
		}),
	],
	[
		'wifi-level-4',
		Object.freeze({
			glyph: 'wifi',
			base: 'wifi',
		}),
	],
]);
/**
 * The part glyph and the base glyph a level name draws.
 * @param {string} iconName - A level name, such as wifi-level-2.
 * @returns {object|null} { glyph, base }, or null for any other name.
 */
export function resolveLevelIcon(iconName) {
	if (!iconName) {
		return null;
	}
	return LEVEL_ICONS.get(iconName) ?? null;
}
