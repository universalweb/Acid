/*
 * Preview passes for a code block. A demo section, a guide fence, and a
 * reference fence share one load of the linter and the speller. JavaScript
 * is linted. JavaScript, HTML, CSS, and JSON are coloured by the in-house
 * tokens. Comments and strings are spelled. The well stays on the theme.
 */
import { highlightTokens } from 'uwc/core/format/highlightTokens.js';
import {
	isArray,
	isFunction,
} from 'uwc/core/utilities.js';
import { sharedJsLint } from './lint.js';
const SCRIPT = new Set([
	'js',
	'javascript',
	'mjs',
	'cjs',
	'jsx',
]);
function languageOf(context) {
	return String(context?.language || '').trim().toLowerCase();
}
function emptyIssues() {
	return {
		issues: [],
	};
}
/**
 * A bundle import that rejected.
 * @returns {null} Always null.
 */
function failedLoad() {
	return null;
}
function scriptLanguage(language) {
	return SCRIPT.has(language);
}
let spellLoad = null;
/**
 * The bundled spelling pass, loaded once.
 * @returns {Promise<Function|null>} spellSource, or null when the bundle did not load.
 */
function sharedSpell() {
	if (spellLoad == null) {
		spellLoad = loadSpell();
	}
	return spellLoad;
}
/**
 * Load the spelling bundle.
 * @returns {Promise<Function|null>} spellSource, or null when the bundle did not load.
 */
async function loadSpell() {
	const loaded = await import('../../../scripts/code-block/spell.js').catch(failedLoad);
	if (loaded == null || !isFunction(loaded.spellSource)) {
		return null;
	}
	return loaded.spellSource;
}
/**
 * ESLint for a JavaScript fence. Any other language has nothing to lint.
 * @param {string} source - Dedented source.
 * @param {object} context - Pass context. language selects the pass.
 * @returns {Promise<{ issues: object[] }>} Lint issues.
 */
export async function previewLint(source, context) {
	if (!scriptLanguage(languageOf(context))) {
		return emptyIssues();
	}
	const lintSource = await sharedJsLint();
	if (!isFunction(lintSource)) {
		return emptyIssues();
	}
	return lintSource(source, context);
}
/**
 * Spelling for comments and strings. Identifiers stay out of the scan.
 * @param {string} source - Dedented source.
 * @returns {Promise<{ issues: object[] }>} Spelling issues.
 */
export async function previewSpell(source) {
	const spellSource = await sharedSpell();
	if (!isFunction(spellSource)) {
		return emptyIssues();
	}
	return spellSource(source);
}
/**
 * The template calls a bound function. These return the passes, so the block
 * receives the pass rather than its result.
 * @returns {Function} The lint pass.
 */
export function lintPass() {
	return previewLint;
}
/**
 * The spelling pass, for a template binding.
 * @returns {Function} The spelling pass.
 */
export function spellPass() {
	return previewSpell;
}
/**
 * The style pass, for a template binding.
 * @returns {Function} The style pass.
 */
export function stylePass() {
	return previewStyle;
}
/**
 * Colour one source with the in-house tokens. JavaScript uses the same
 * painter as a block whose highlight is on and whose styler is unset.
 * @param {string} source - Dedented source.
 * @param {object} context - Pass context. language selects the painter.
 * @returns {Promise<object|null>} A style result, or null when nothing paints this language.
 */
export async function previewStyle(source, context) {
	const tokens = highlightTokens(languageOf(context), source);
	if (isArray(tokens)) {
		return {
			codeTokens: tokens,
		};
	}
	return null;
}
