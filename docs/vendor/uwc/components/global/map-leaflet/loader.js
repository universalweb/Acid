/*
	Leaflet ESM loader. A static import would fetch the library for every
	page that loads this module. The map imports it when it boots.
	The stylesheet is one constructed sheet on the shadow root. Leaflet's
	image urls are relative to the CDN directory; a constructed sheet
	resolves url() against the document, so those three paths are rewritten
	to absolute 1.9.4 urls before the sheet is parsed.
*/
import { isFunction } from 'uwc/core/utilities.js';
import { applyEngineSheet } from 'uwc/map/map-engine-sheet.js';
const LEAFLET_VERSION = '1.9.4';
const LEAFLET_CSS = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.css`;
const LEAFLET_IMAGES = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/images/`;
/** @type {Promise<{ok:true, L:object}|{ok:false, errKind:string, message:string}>|null} */
let loadPromise = null;
/** @type {object|null} */
let leafletApi = null;
function failResult(errKind, message) {
	return {
		ok: false,
		errKind,
		message,
	};
}
function successResult(leaflet) {
	return {
		ok: true,
		L: leaflet,
	};
}
function rewriteLeafletCss(cssText) {
	return cssText
		.replaceAll('url(images/layers.png)', `url(${LEAFLET_IMAGES}layers.png)`)
		.replaceAll('url(images/layers-2x.png)', `url(${LEAFLET_IMAGES}layers-2x.png)`)
		.replaceAll('url(images/marker-icon.png)', `url(${LEAFLET_IMAGES}marker-icon.png)`);
}
/**
 * @param {ShadowRoot|null} [styleRoot]
 * @param {(() => void)|null} [onReady] - called when the sheet is adopted, or when the fetch fails
 */
export function ensureLeafletStyles(styleRoot, onReady) {
	applyEngineSheet(styleRoot, LEAFLET_CSS, rewriteLeafletCss, onReady);
}
async function importLeaflet() {
	let namespace = null;
	try {
		namespace = await import('leaflet');
	} catch (cause) {
		return failResult('script-error', cause?.message ?? 'Failed to load Leaflet');
	}
	if (!isFunction(namespace.map) || !isFunction(namespace.tileLayer)) {
		return failResult('load-incomplete', 'Leaflet module loaded but map is unavailable');
	}
	/*
		Icon.Default detects its directory from a probe it appends to
		document.body. The sheet lives in the shadow root, so that probe
		has no background-image and the URL resolves against the page.
		imagePath is the documented override, and it is the same directory
		the stylesheet rewrite uses.
	*/
	if (namespace.Icon?.Default) {
		namespace.Icon.Default.imagePath = LEAFLET_IMAGES;
	}
	leafletApi = namespace;
	return successResult(namespace);
}
/**
 * @returns {Promise<{ok:true, L:object}|{ok:false, errKind:string, message:string}>}
 */
export async function loadLeaflet() {
	if (leafletApi) {
		return successResult(leafletApi);
	}
	if (loadPromise) {
		return loadPromise;
	}
	loadPromise = importLeaflet();
	const result = await loadPromise;
	if (!result.ok) {
		loadPromise = null;
	}
	return result;
}
export function getLeaflet() {
	return leafletApi;
}
export function resetLeafletLoader() {
	loadPromise = null;
	leafletApi = null;
}
