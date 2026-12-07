/*
	One constructed stylesheet per engine URL, adopted onto each map shadow
	root after the framework sheets. A failed fetch stays a returned result.
	The phase overlay treats errorMessage as a failed mount and covers the
	canvas, so a missing stylesheet is reported with console.warn and the
	map still mounts.
*/
import { adoptSheet } from 'uwc/core/styles/adoptSheet.js';
import { sheetFromText } from 'uwc/core/styles/sheetText.js';
import { isFunction } from 'uwc/core/utilities.js';
/** @type {Map<string, Promise<{ok:true, sheet:CSSStyleSheet}|{ok:false, errKind:string, message:string}>>} */
const sheetByUrl = new Map();
function failSheet(errKind, message) {
	return {
		ok: false,
		errKind,
		message,
	};
}
function reportMissingSheet(message) {
	console.warn(message);
}
/**
 * Fetch failure and a bad status are both a missing sheet. The promise
 * resolves either way so a map boot never sees an unhandled rejection.
 * @param {string} url
 * @param {((cssText: string) => string)|null} rewrite
 * @returns {Promise<{ok:true, sheet:CSSStyleSheet}|{ok:false, errKind:string, message:string}>}
 */
async function fetchEngineSheet(url, rewrite) {
	let response = null;
	try {
		response = await globalThis.fetch(url);
	} catch (cause) {
		sheetByUrl.delete(url);
		return failSheet('css-error', cause?.message ?? `Map stylesheet failed: ${url}`);
	}
	if (!response?.ok) {
		sheetByUrl.delete(url);
		const detail = response ? `status ${response.status}` : 'no response';
		return failSheet('css-error', `Map stylesheet failed (${detail}): ${url}`);
	}
	let cssText = '';
	try {
		cssText = await response.text();
	} catch (cause) {
		sheetByUrl.delete(url);
		return failSheet('css-error', cause?.message ?? `Map stylesheet text failed: ${url}`);
	}
	let authored = cssText;
	if (isFunction(rewrite)) {
		try {
			authored = rewrite(cssText);
		} catch (cause) {
			sheetByUrl.delete(url);
			return failSheet('css-error', cause?.message ?? `Map stylesheet rewrite failed: ${url}`);
		}
	}
	try {
		return {
			ok: true,
			sheet: sheetFromText(authored),
		};
	} catch (cause) {
		sheetByUrl.delete(url);
		return failSheet('css-error', cause?.message ?? `Map stylesheet parse failed: ${url}`);
	}
}
/**
 * In-flight calls share one fetch. A failure evicts the key so the next
 * boot tries again. A success stays cached for every map of that engine.
 * @param {string} url
 * @param {((cssText: string) => string)|null} rewrite
 * @returns {Promise<{ok:true, sheet:CSSStyleSheet}|{ok:false, errKind:string, message:string}>}
 */
function loadEngineSheet(url, rewrite) {
	const key = String(url);
	const cached = sheetByUrl.get(key);
	if (cached) {
		return cached;
	}
	const request = fetchEngineSheet(key, rewrite);
	sheetByUrl.set(key, request);
	return request;
}
function reportUnhandledSheet(cause) {
	console.warn(cause?.message ?? 'Map stylesheet failed');
}
/**
 * Adopt the engine sheet onto this shadow root, after the sheets the
 * framework already installed. Never rejects.
 * @param {ShadowRoot|null} styleRoot
 * @param {string} url
 * @param {((cssText: string) => string)|null} rewrite
 * @param {(() => void)|null} onReady
 */
export function applyEngineSheet(styleRoot, url, rewrite, onReady) {
	runEngineSheet(styleRoot, url, rewrite, onReady).catch(reportUnhandledSheet);
}
/**
 * @param {ShadowRoot|null} styleRoot
 * @param {string} url
 * @param {((cssText: string) => string)|null} rewrite
 * @param {(() => void)|null} onReady
 */
async function runEngineSheet(styleRoot, url, rewrite, onReady) {
	const result = await loadEngineSheet(url, rewrite);
	if (result.ok) {
		try {
			adoptSheet(styleRoot, result.sheet);
		} catch (cause) {
			reportMissingSheet(cause?.message ?? `Map stylesheet adopt failed: ${url}`);
		}
	} else {
		reportMissingSheet(result.message);
	}
	if (isFunction(onReady)) {
		onReady();
	}
}
