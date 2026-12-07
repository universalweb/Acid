/*
	fontFaces.js — the page's @font-face rules a drawing uses.
	A picture and the text worker both need the same faces: the family at
	the weight and style in use, and, when the caller names code points,
	only the unicode-range subsets that hold one of them. A null character
	set keeps every subset. The rule text is the absolute @font-face a
	picture writes. A worker has no CSSOM, so it receives the records.
	Author: Thomas Marchi
	Date: 2026-11-29
*/
import { loadResponse } from '../net/load.js';
import { noValue } from '../utilities.js';
const URL_IN_CSS = /url\(\s*(['"]?)(.*?)\1\s*\)/g;
const FAMILY_QUOTES = /^['"]|['"]$/g;
const FACE_FIELDS = [
	{
		css: 'font-weight',
		key: 'weight',
	},
	{
		css: 'font-style',
		key: 'style',
	},
	{
		css: 'font-stretch',
		key: 'stretch',
	},
	{
		css: 'unicode-range',
		key: 'unicodeRange',
	},
	{
		css: 'font-feature-settings',
		key: 'featureSettings',
	},
	{
		css: 'font-display',
		key: 'display',
	},
	{
		css: 'ascent-override',
		key: 'ascentOverride',
	},
	{
		css: 'descent-override',
		key: 'descentOverride',
	},
	{
		css: 'line-gap-override',
		key: 'lineGapOverride',
	},
	{
		css: 'size-adjust',
		key: 'sizeAdjust',
	},
];
// The text of each cross-origin sheet a walk read, once for the life of the page.
const sheetTexts = new Map();
/**
 * The families a drawing uses, and the weights and styles it uses them at.
 */
export class FontUses {
	constructor() {
		this.families = new Map();
		this.keys = new Set();
	}
	/**
	 * Note the font-family, font-weight and font-style of one computed style map.
	 * @param {Map<string, string>} values - The element's values.
	 * @returns {void}
	 */
	note(values) {
		const weight = values.get('font-weight') ?? '400';
		const fontStyle = values.get('font-style') ?? 'normal';
		const families = String(values.get('font-family') ?? '').split(',');
		this.noteList(families, weight, fontStyle);
	}
	/**
	 * Note a computed font-family list at one weight and style.
	 * @param {string} familyList - The computed font-family.
	 * @param {string} weight - The computed font-weight.
	 * @param {string} fontStyle - The computed font-style.
	 * @returns {void}
	 */
	noteStyle(familyList, weight, fontStyle) {
		this.noteList(String(familyList ?? '').split(','), weight || '400', fontStyle || 'normal');
	}
	noteList(families, weight, fontStyle) {
		const familyCount = families.length;
		for (let index = 0; index < familyCount; index += 1) {
			const family = familyKey(families[index]);
			if (family === '') {
				continue;
			}
			const useKey = `${family}|${weight}|${fontStyle}`;
			if (this.keys.has(useKey)) {
				continue;
			}
			this.keys.add(useKey);
			const uses = this.families.get(family) ?? [];
			uses.push({
				weight,
				fontStyle,
			});
			this.families.set(family, uses);
		}
	}
}
/**
 * A family name as a key: unquoted and lower case.
 * @param {string} family - One family from a font-family list.
 * @returns {string} The key.
 */
export function familyKey(family) {
	return family.trim().replace(FAMILY_QUOTES, '').toLowerCase();
}
function sheetRules(sheet) {
	try {
		return sheet.cssRules;
	} catch {
		// A cross-origin sheet's rules may not be read through the CSSOM; its text is fetched instead.
		return null;
	}
}
async function parsedSheet(href) {
	const response = await loadResponse(href);
	if (!response) {
		return null;
	}
	const parsed = new CSSStyleSheet();
	parsed.replaceSync(await response.text());
	return parsed;
}
/**
 * The rules of a sheet the CSSOM will not show, read from its text when the server allows it.
 * @param {string} href - The sheet's url.
 * @returns {Promise<CSSStyleSheet|null>} A parsed copy, or null.
 */
function crossOriginSheet(href) {
	let pending = sheetTexts.get(href);
	if (!pending) {
		pending = parsedSheet(href);
		sheetTexts.set(href, pending);
	}
	return pending;
}
function isFontFaceRule(rule) {
	return rule instanceof CSSFontFaceRule;
}
/**
 * The code point ranges a unicode-range descriptor names. An empty one names every character.
 * @param {string} descriptor - The descriptor's value, such as U+0-FF, U+131, U+4??.
 * @returns {Array<number[]>} [start, end] pairs.
 */
function unicodeRanges(descriptor) {
	const ranges = [];
	const parts = descriptor.split(',');
	const partCount = parts.length;
	for (let index = 0; index < partCount; index += 1) {
		const token = parts[index].trim().replace(/^u\+/i, '');
		if (token !== '') {
			const dashIndex = token.indexOf('-');
			if (dashIndex >= 0) {
				ranges.push([
					parseInt(token.slice(0, dashIndex), 16),
					parseInt(token.slice(dashIndex + 1), 16),
				]);
			} else {
				ranges.push([
					parseInt(token.replaceAll('?', '0'), 16),
					parseInt(token.replaceAll('?', 'F'), 16),
				]);
			}
		}
	}
	return ranges;
}
function coversAny(descriptor, characters) {
	if (noValue(characters) || descriptor === '') {
		return true;
	}
	const ranges = unicodeRanges(descriptor);
	const rangeCount = ranges.length;
	for (const codePoint of characters) {
		for (let index = 0; index < rangeCount; index += 1) {
			if (codePoint >= ranges[index][0] && codePoint <= ranges[index][1]) {
				return true;
			}
		}
	}
	return false;
}
function weightMatches(descriptor, weight) {
	const bounds = descriptor.trim().split(/\s+/);
	const asked = parseFloat(weight);
	const low = parseFloat(bounds[0]);
	const high = bounds.length > 1 ? parseFloat(bounds[1]) : low;
	if (Number.isNaN(low)) {
		return true;
	}
	return asked >= low && asked <= high;
}
function styleMatches(descriptor, fontStyle) {
	const faceStyle = descriptor.trim() || 'normal';
	if (fontStyle === 'normal') {
		return faceStyle === 'normal';
	}
	return faceStyle !== 'normal';
}
/**
 * Whether a drawing uses a face: its family at a weight and a style the face covers.
 * A null character set keeps every unicode-range subset.
 * @param {CSSFontFaceRule} rule - The face.
 * @param {Map<string, Array<{weight: string, fontStyle: string}>>} fontUses - Each family key's weights and styles.
 * @param {Set<number>|null} characters - The code points, or null for every subset.
 * @returns {boolean} Whether the drawing needs the face.
 */
function isFaceUsed(rule, fontUses, characters) {
	const uses = fontUses.get(familyKey(rule.style.getPropertyValue('font-family')));
	if (!uses) {
		return false;
	}
	const weightDescriptor = rule.style.getPropertyValue('font-weight');
	const styleDescriptor = rule.style.getPropertyValue('font-style');
	const useCount = uses.length;
	for (let index = 0; index < useCount; index += 1) {
		const use = uses[index];
		if (weightMatches(weightDescriptor, use.weight) && styleMatches(styleDescriptor, use.fontStyle)) {
			return coversAny(rule.style.getPropertyValue('unicode-range'), characters);
		}
	}
	return false;
}
/**
 * A CSS value with each url() made absolute from the sheet it was written in.
 * @param {string} value - The value as written.
 * @param {string} baseUrl - The sheet's url.
 * @returns {string} The value.
 */
function absoluteUrls(value, baseUrl) {
	const matches = Array.from(value.matchAll(URL_IN_CSS));
	const matchCount = matches.length;
	let text = '';
	let cursor = 0;
	for (let index = 0; index < matchCount; index += 1) {
		const match = matches[index];
		text += `${value.slice(cursor, match.index)}url("${new URL(match[2], baseUrl).href}")`;
		cursor = match.index + match[0].length;
	}
	return text + value.slice(cursor);
}
function faceDescriptors(style) {
	const descriptors = {};
	const fieldCount = FACE_FIELDS.length;
	for (let index = 0; index < fieldCount; index += 1) {
		const field = FACE_FIELDS[index];
		const value = style.getPropertyValue(field.css).trim();
		if (value !== '') {
			descriptors[field.key] = value;
		}
	}
	return descriptors;
}
function faceRecord(rule, baseUrl) {
	const style = rule.style;
	const written = style.getPropertyValue('font-family').trim().replace(FAMILY_QUOTES, '');
	return {
		family: written,
		source: absoluteUrls(style.getPropertyValue('src'), baseUrl),
		descriptors: faceDescriptors(style),
		cssText: `@font-face{${absoluteUrls(style.cssText, baseUrl)}}`,
	};
}
async function collectFontRules(rules, baseUrl, use, found) {
	const ruleCount = rules.length;
	for (let index = 0; index < ruleCount; index += 1) {
		const rule = rules[index];
		if (isFontFaceRule(rule)) {
			if (isFaceUsed(rule, use.fontUses, use.characters)) {
				found.push(faceRecord(rule, baseUrl));
			}
		} else if (rule.styleSheet) {
			await collectSheetFonts(rule.styleSheet, use, found);
		} else if (rule.cssRules) {
			await collectFontRules(rule.cssRules, baseUrl, use, found);
		}
	}
}
async function collectSheetFonts(sheet, use, found) {
	const baseUrl = sheet.href ?? globalThis.document.baseURI;
	const rules = sheetRules(sheet);
	if (rules) {
		await collectFontRules(rules, baseUrl, use, found);
		return;
	}
	if (sheet.href) {
		const parsed = await crossOriginSheet(sheet.href);
		if (parsed) {
			await collectFontRules(parsed.cssRules, baseUrl, use, found);
		}
	}
}
/**
 * The face records a drawing uses. characters null keeps every unicode-range subset.
 * @param {Map<string, Array<{weight: string, fontStyle: string}>>} fontUses - Each family key's weights and styles.
 * @param {Set<number>|null} characters - The code points the drawing uses, or null.
 * @returns {Promise<object[]>} One record each: family, source, descriptors, cssText.
 */
export async function fontFaceRecords(fontUses, characters) {
	const found = [];
	if (!fontUses || fontUses.size === 0) {
		return found;
	}
	if (characters && characters.size === 0) {
		return found;
	}
	const documentRef = globalThis.document;
	const sheets = [
		...documentRef.styleSheets,
		...documentRef.adoptedStyleSheets,
	];
	const use = {
		fontUses,
		characters,
	};
	const sheetCount = sheets.length;
	for (let index = 0; index < sheetCount; index += 1) {
		await collectSheetFonts(sheets[index], use, found);
	}
	return found;
}
/**
 * The page's @font-face rules a drawing uses, each url() made absolute.
 * A null character set keeps every unicode-range subset. The strings match
 * the rule text a picture writes.
 * @param {Map<string, Array<{weight: string, fontStyle: string}>>} fontUses - Each family key's weights and styles.
 * @param {Set<number>|null} characters - The code points the drawing uses, or null.
 * @returns {Promise<string[]>} One @font-face rule each.
 */
export async function fontFaceRules(fontUses, characters) {
	const records = await fontFaceRecords(fontUses, characters);
	const recordCount = records.length;
	const rules = new Array(recordCount);
	for (let index = 0; index < recordCount; index += 1) {
		rules[index] = records[index].cssText;
	}
	return rules;
}
