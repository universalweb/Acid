/*
 * happy-dom parses a constructed @font-face, so the walk's rule text and
 * the subset filter are pinned here. The expected string is the absolute
 * rule the picture writes.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register({
	url: 'http://localhost/',
});
const {
	fontFaceRecords, fontFaceRules, FontUses,
} = await import('../fontFaces.js');
const FACE_TEXT = '@font-face { font-family: "Geist"; font-weight: 400; font-style: normal; src: url(fonts/geist.woff2); unicode-range: U+0-FF; }';
const EXPECTED = '@font-face{font-family: Geist; font-weight: 400; font-style: normal; src: url("http://localhost/fonts/geist.woff2"); unicode-range: U+0-FF;}';
function install(cssText) {
	const sheet = new CSSStyleSheet();
	sheet.replaceSync(cssText);
	document.adoptedStyleSheets = [sheet];
}
function usesFor(familyList, weight, fontStyle) {
	const uses = new FontUses();
	uses.noteStyle(familyList, weight, fontStyle);
	return uses;
}
test('a used face becomes the absolute rule, and a null set keeps every subset', async () => {
	install(FACE_TEXT);
	const uses = usesFor('"Geist", sans-serif', '400', 'normal');
	uses.noteStyle('Geist', '400', 'normal');
	assert.equal(uses.families.get('geist').length, 1);
	const rules = await fontFaceRules(uses.families, null);
	assert.equal(rules.length, 1);
	assert.equal(rules[0], EXPECTED);
	const records = await fontFaceRecords(uses.families, null);
	assert.equal(records[0].family, 'Geist');
	assert.equal(records[0].source, 'url("http://localhost/fonts/geist.woff2")');
	assert.equal(records[0].descriptors.weight, '400');
	assert.equal(records[0].descriptors.unicodeRange, 'U+0-FF');
	assert.equal(records[0].cssText, EXPECTED);
});
test('unicode-range, weight and an empty character set filter the face', async () => {
	install(FACE_TEXT);
	const uses = usesFor('Geist', '400', 'normal');
	const inside = await fontFaceRules(uses.families, new Set([0x41]));
	const outside = await fontFaceRules(uses.families, new Set([0x4E00]));
	const empty = await fontFaceRules(uses.families, new Set());
	const heavy = usesFor('Geist', '700', 'normal');
	const missedWeight = await fontFaceRules(heavy.families, null);
	assert.equal(inside.length, 1);
	assert.equal(inside[0], EXPECTED);
	assert.equal(outside.length, 0);
	assert.equal(empty.length, 0);
	assert.equal(missedWeight.length, 0);
	assert.equal((await fontFaceRules(new Map(), null)).length, 0);
});
