/*
 * The CSS text behind a constructed sheet.
 *
 * Re-layering, framework-run merging, light-DOM scoping and head <style>
 * emission all re-parse a sheet's CSS. They must read the AUTHORED text, never
 * `rule.cssText`, because CSSOM serialization is lossy: a var()-bearing
 * shorthand followed by one of its own longhands
 *   padding-block: var(--space-2); padding-block-end: calc(...);
 * serializes each untouched longhand as an empty value
 * (`padding-block-start: ;`), and the re-parse drops it. The side then falls
 * back to the reset's 0. ui-pick-list lost its list padding this way, and
 * ui-alert, ui-metric and both notification rows lost three of four borders.
 *
 * A sheet built outside the framework (an author CSSStyleSheet placed in
 * `static styles`) has no recorded text, so it falls back to serialization —
 * the only text there is.
 */
import { isUndefined } from '../utilities.js';
const textBySheet = new WeakMap();
/**
 * Build a constructed sheet and remember the exact text it was parsed from.
 * @param {string} cssText - Authored CSS.
 * @returns {CSSStyleSheet} The parsed sheet.
 */
export function sheetFromText(cssText) {
	const sheet = new CSSStyleSheet();
	sheet.replaceSync(cssText);
	textBySheet.set(sheet, cssText);
	return sheet;
}
/**
 * The text to re-parse a sheet from: the recorded source when the framework
 * built it, else the CSSOM serialization.
 * @param {CSSStyleSheet} sheet - A constructed sheet.
 * @returns {string} CSS text.
 */
export function sheetText(sheet) {
	const recorded = textBySheet.get(sheet);
	if (!isUndefined(recorded)) {
		return recorded;
	}
	const rules = sheet.cssRules;
	let cssText = '';
	const ruleCount = rules.length;
	for (let ruleIndex = 0; ruleIndex < ruleCount; ruleIndex++) {
		cssText += `${rules[ruleIndex].cssText}\n`;
	}
	return cssText;
}
