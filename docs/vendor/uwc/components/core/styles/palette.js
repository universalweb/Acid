/*
	DESCRIPTION: The categorical series palette, and Metro's own thirteen
	hues. A chart reads one of eight slots, a Metro part one of thirteen, by
	place or by name, and text on any fill takes the one dark ink. A colour a
	caller gives a part is a #rrggbb or nothing.
	Author: Universal Web
	Date: 2026-11-02
*/
import { isString } from '../utilities.js';
/*
 * Categorical series slots. Each reads its theme token (--chart-series-N in
 * styles/variables.css, re-stepped by themes/light.css); the fallback is the
 * dark step, so a chart still paints where no theme sheet loaded. Every value
 * lands in a style custom property, never a fill= attribute, so var() resolves.
 */
export const SERIES_PALETTE = [
	'var(--chart-series-1, oklch(0.655 0.19 293))',
	'var(--chart-series-2, oklch(0.655 0.139 162))',
	'var(--chart-series-3, oklch(0.655 0.143 64))',
	'var(--chart-series-4, oklch(0.655 0.129 232))',
	'var(--chart-series-5, oklch(0.655 0.19 358))',
	'var(--chart-series-6, oklch(0.655 0.177 262))',
	'var(--chart-series-7, oklch(0.655 0.166 128))',
	'var(--chart-series-8, oklch(0.655 0.19 328))',
];
/* The palette's slots by name, in SERIES_PALETTE order, for a part that picks its hue by name. */
export const SERIES_HUES = [
	'violet',
	'emerald',
	'amber',
	'sky',
	'rose',
	'blue',
	'lime',
	'magenta',
];
/*
 * Metro's hues: thirteen of its own, apart from the chart series, so a theme
 * can make a hub vivid without moving a chart. The first eight share the
 * series names, and five more sit in the gaps between them, in an order that
 * keeps neighbouring places far apart. A Metro part (a tile, a launcher or
 * control center tile, a toolbar tile) picks from all thirteen, so a hub
 * repeats a colour far less often; a chart keeps its eight. Each reads its
 * theme token (--metro-<name> in styles/variables.css, re-stepped by
 * themes/light.css), and the fallback is the dark step.
 */
export const METRO_PALETTE = [
	'var(--metro-violet, oklch(0.645 0.199 290))',
	'var(--metro-emerald, oklch(0.71 0.156 160))',
	'var(--metro-amber, oklch(0.79 0.148 62))',
	'var(--metro-sky, oklch(0.75 0.148 232))',
	'var(--metro-rose, oklch(0.67 0.218 10))',
	'var(--metro-blue, oklch(0.645 0.184 262))',
	'var(--metro-lime, oklch(0.85 0.216 128))',
	'var(--metro-magenta, oklch(0.68 0.25 335))',
	'var(--metro-coral, oklch(0.72 0.173 38))',
	'var(--metro-teal, oklch(0.8 0.133 192))',
	'var(--metro-gold, oklch(0.87 0.175 100))',
	'var(--metro-orchid, oklch(0.68 0.23 312))',
	'var(--metro-green, oklch(0.77 0.21 146))',
];
/* Metro's hues by name, in METRO_PALETTE order. */
export const METRO_HUES = [
	...SERIES_HUES,
	'coral',
	'teal',
	'gold',
	'orchid',
	'green',
];
export function seriesColor(index, explicit) {
	if (explicit) {
		return explicit;
	}
	const paletteCount = SERIES_PALETTE.length;
	return SERIES_PALETTE[index % paletteCount];
}
/*
 * A palette's colour for one of its names, else for a place: a negative, an
 * empty or a non-numeric place reads the first slot, and a place past the
 * end wraps.
 */
function namedHue(palette, names, hueName, index) {
	const named = names.indexOf(hueName);
	const slot = named >= 0 ? named : Math.max(0, Math.floor(Number(index) || 0));
	return palette[slot % palette.length];
}
/**
 * The palette colour for a SERIES_HUES name, or for a place when the name is not a palette hue.
 * @param {string} hueName - A SERIES_HUES name.
 * @param {number} index - The place, used when the name is not a palette hue.
 * @returns {string} A CSS colour.
 */
export function seriesHue(hueName, index) {
	return namedHue(SERIES_PALETTE, SERIES_HUES, hueName, index);
}
/**
 * The Metro colour for a METRO_HUES name, or for a place among all thirteen
 * when the name is not one of them.
 * @param {string} hueName - A METRO_HUES name.
 * @param {number} index - The place, used when the name is not a Metro hue.
 * @returns {string} A CSS colour.
 */
export function metroHue(hueName, index) {
	return namedHue(METRO_PALETTE, METRO_HUES, hueName, index);
}
/**
 * A stable slot for a text: a rolling hash of its characters, so the same id
 * or name lands on the same slot in every render and every session, and a
 * part that names no hue keeps its colour when its place changes.
 * @param {string} text - The text, such as an id or a person's name.
 * @param {number} count - How many slots there are.
 * @returns {number} The slot, from 0 to count - 1.
 */
export function textSlot(text, count) {
	const value = String(text ?? '');
	const slots = Math.max(1, Math.floor(Number(count) || 1));
	let hash = 0;
	for (let index = 0; index < value.length; index += 1) {
		hash = ((hash * 31) + value.charCodeAt(index)) % slots;
	}
	return hash;
}
/* A part's own colour: a #rrggbb and nothing else, so it can sit in a style. */
const HEX_COLOR = /^#[0-9a-f]{6}$/;
/**
 * A colour a caller gives a part, such as a tile's accent or a label's ink:
 * a `#rrggbb`, trimmed and lowercased, or '' for anything else, so the value
 * can sit in a style.
 * @param {*} value - The colour the caller passed.
 * @returns {string} The colour, or ''.
 */
export function hexColor(value) {
	if (!isString(value)) {
		return '';
	}
	const text = value.trim().toLowerCase();
	return HEX_COLOR.test(text) ? text : '';
}
/* The one dark ink drawn on any palette fill, in every theme: 4.7:1 or more on each series slot (oklch lightness 0.635 light, 0.655 dark) and each Metro hue. */
export const SERIES_INK = 'oklch(0.2 0.02 250)';
