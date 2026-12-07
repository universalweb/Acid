/*
 * The effort ladder: the reasoning levels a model runs at, lowest first, with
 * the words, the glyph and the colour each one shows. ui-ai-worker's gauge,
 * ui-ai-effort-slider and ui-ai-prompt's effort control read it, so a level
 * looks the same wherever it appears. effortLevels() hands a host its own copy.
 *
 * Minimal to high are one wifi glyph filling up: wifi-level-1 to wifi-level-4,
 * ui-icon level names that draw the lit part over the whole wifi, faint
 * (icon/levels.js). Every host that hands ui-icon the name shows the whole.
 */
import { textOf } from 'uwc/core/format/text.js';
import { isArray, isPlainObject } from 'uwc/core/utilities.js';
const EFFORT_LADDER = [
	{
		key: 'none',
		label: 'None',
		icon: 'wifi-off',
		color: 'var(--text-muted)',
		description: 'No extended reasoning: the model answers straight away.',
	},
	{
		key: 'minimal',
		label: 'Minimal',
		icon: 'wifi-level-1',
		color: 'color-mix(in oklab, var(--text-main) 50%, var(--text-muted))',
		description: 'A brief think before answering. Suits quick, simple asks.',
	},
	{
		key: 'low',
		label: 'Low',
		icon: 'wifi-level-2',
		color: 'var(--text-main)',
		description: 'Light reasoning: the fastest, cheapest turns. Suits simple, well-scoped steps.',
	},
	{
		key: 'medium',
		label: 'Medium',
		icon: 'wifi-level-3',
		color: 'oklch(0.80 0.24 145)',
		description: 'Balanced reasoning for everyday work.',
	},
	{
		key: 'high',
		label: 'High',
		icon: 'wifi-level-4',
		color: 'oklch(0.76 0.19 55)',
		description: 'Deeper reasoning for multi-step or tricky work. Slower, and spends more tokens.',
	},
	{
		key: 'xhigh',
		label: 'Extra high',
		icon: 'radio',
		color: 'oklch(0.64 0.26 27)',
		description: 'Extended reasoning for hard problems: more thinking before each action.',
	},
	{
		key: 'max',
		label: 'Max',
		icon: 'flame',
		color: 'oklch(0.70 0.21 252)',
		description: 'The deepest reasoning the model offers. The slowest and most expensive level.',
	},
	{
		key: 'ultra',
		label: 'Ultra',
		icon: 'rocket',
		color: 'oklch(0.72 0.25 350)',
		description: 'A level above max.',
	},
	{
		key: 'ultra-code',
		label: 'Ultra code',
		icon: 'code-xml',
		color: 'oklch(0.62 0.27 300)',
		description: 'A level above ultra.',
	},
	{
		key: 'i0Ultra',
		label: 'i0 Ultra',
		icon: 'crown',
		color: 'oklch(0.62 0.26 27)',
		description: 'The top level.',
	},
];
// Every ladder key, lowest first. effortLevels(EFFORT_KEYS) is the whole ladder.
export const EFFORT_KEYS = Object.freeze(EFFORT_LADDER.map(ladderKey));
// The built-in glyph of each level, by ladder key.
export const EFFORT_ICONS = Object.freeze(Object.fromEntries(EFFORT_LADDER.map(ladderIcon)));
// The levels effortLevels() gives when it is handed none.
export const DEFAULT_EFFORTS = Object.freeze([
	'low',
	'medium',
	'high',
	'xhigh',
	'max',
]);
const RUNGS = new Map();
// Effort tokens with case, spaces, hyphens and underscores dropped, to a ladder key.
const EFFORT_TOKENS = new Map([
	['med', 'medium'],
	['maximum', 'max'],
]);
EFFORT_LADDER.forEach(addRung);
function ladderKey(rung) {
	return rung.key;
}
function ladderIcon(rung) {
	return [rung.key, rung.icon];
}
function addRung(rung, rank) {
	RUNGS.set(rung.key, {
		...rung,
		rank,
	});
	EFFORT_TOKENS.set(tokenOf(rung.key), rung.key);
	EFFORT_TOKENS.set(tokenOf(rung.label), rung.key);
}
function tokenOf(value) {
	return textOf(value).trim().toLowerCase()
		.replace(/[\s_-]+/g, '');
}
/**
 * The ladder key of an effort token, or '' when the ladder does not know it.
 * @param {*} value - The effort token, such as xhigh, Extra high or i0-ultra.
 * @returns {string} The ladder key.
 */
export function effortKey(value) {
	return EFFORT_TOKENS.get(tokenOf(value)) ?? '';
}
/**
 * Where an effort token sits on the ladder.
 * @param {*} value - The effort token.
 * @returns {number} Its rank, 0 for none, or -1 when the ladder does not know it.
 */
export function effortRank(value) {
	return RUNGS.get(effortKey(value))?.rank ?? -1;
}
/**
 * One effort level as a fresh plain object. A token keeps the host's own word
 * as the value and takes its words, glyph and colour from the ladder. An object
 * names its value and overrides any of the ladder's fields, so a model's level
 * can carry its own name and icon. A token the ladder does not know is its own
 * label. iconBase is the host's own faint base for its own icon: the ladder's
 * wifi levels bring theirs by name.
 * @param {string|object} entry - A token, or { value, label?, icon?, iconBase?, color?, description? }.
 * @returns {object|null} { value, label, icon, iconBase, color, description }, or null when the entry names no value.
 */
export function effortLevel(entry) {
	const own = isPlainObject(entry) ? entry : null;
	const value = textOf(own ? own.value : entry).trim();
	if (value === '') {
		return null;
	}
	const rung = RUNGS.get(effortKey(value));
	return {
		value,
		label: textOf(own?.label) || rung?.label || value,
		icon: textOf(own?.icon ?? rung?.icon),
		iconBase: textOf(own?.iconBase),
		color: textOf(own?.color ?? rung?.color),
		description: textOf(own?.description ?? rung?.description),
	};
}
/**
 * A model's effort levels, lowest first, as fresh plain objects that are not
 * frozen: assign them to a state key, edit them, or spread one to rename it.
 * Each call returns new objects. An entry that names no value is dropped.
 * @param {Array<string|object>} [entries] - Tokens or level objects. Low, medium, high, extra high and max by default.
 * @returns {object[]} [{ value, label, icon, iconBase, color, description }].
 */
export function effortLevels(entries = DEFAULT_EFFORTS) {
	const levels = [];
	if (!isArray(entries)) {
		return levels;
	}
	const count = entries.length;
	for (let index = 0; index < count; index += 1) {
		const level = effortLevel(entries[index]);
		if (level) {
			levels.push(level);
		}
	}
	return levels;
}
/**
 * The level nearest an effort among a model's levels: the one with the same
 * value, else the one with the same ladder key, else the closest rank. A tie
 * goes to the higher level, so a model without the asked level never thinks
 * less than asked when it can think more.
 * @param {*} value - The effort token asked for.
 * @param {object[]} levels - Rows with a value: effortLevels() output or slider stops.
 * @returns {number} An index into levels, or -1 when no level can stand in.
 */
export function nearestEffort(value, levels) {
	if (!isArray(levels)) {
		return -1;
	}
	const wanted = textOf(value).trim();
	const rank = effortRank(wanted);
	const count = levels.length;
	let nearest = -1;
	let nearestGap = Infinity;
	let nearestRank = -1;
	for (let index = 0; index < count; index += 1) {
		const token = textOf(levels[index]?.value).trim();
		if (wanted !== '' && token === wanted) {
			return index;
		}
		const levelRank = effortRank(token);
		if (rank < 0 || levelRank < 0) {
			continue;
		}
		const gap = Math.abs(levelRank - rank);
		if (gap < nearestGap || (gap === nearestGap && levelRank > nearestRank)) {
			nearest = index;
			nearestGap = gap;
			nearestRank = levelRank;
		}
	}
	return nearest;
}
