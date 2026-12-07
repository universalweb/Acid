/*
	OpenLayers ESM loader. A static import would fetch the library for
	every page that loads this module. The map imports the modules it
	uses when it boots and builds the namespace those call sites already
	expect. `circular` is a named export beside Polygon, so it is its own
	member here. The stylesheet is one constructed sheet on the shadow
	root. OpenLayers 10.4 ol.css has no url().
*/
import { isFunction } from 'uwc/core/utilities.js';
import { applyEngineSheet } from 'uwc/map/map-engine-sheet.js';
const OL_CSS = 'https://cdn.jsdelivr.net/npm/ol@10.4.0/ol.css';
/** @type {Promise<{ok:true, ol:object}|{ok:false, errKind:string, message:string}>|null} */
let loadPromise = null;
/** @type {object|null} */
let olApi = null;
function failResult(errKind, message) {
	return {
		ok: false,
		errKind,
		message,
	};
}
function successResult(olNs) {
	return {
		ok: true,
		ol: olNs,
	};
}
/**
 * @param {ShadowRoot|null} [styleRoot]
 * @param {(() => void)|null} [onReady] - called when the sheet is adopted, or when the fetch fails
 */
export function ensureOpenLayersStyles(styleRoot, onReady) {
	applyEngineSheet(styleRoot, OL_CSS, null, onReady);
}
async function importOpenLayers() {
	let mapModule = null;
	let viewModule = null;
	let featureModule = null;
	let projModule = null;
	let tileLayerModule = null;
	let vectorLayerModule = null;
	let vectorSourceModule = null;
	let osmSourceModule = null;
	let xyzSourceModule = null;
	let pointModule = null;
	let lineModule = null;
	let polygonModule = null;
	let styleModule = null;
	let circleStyleModule = null;
	let fillModule = null;
	let strokeModule = null;
	try {
		[
			mapModule,
			viewModule,
			featureModule,
			projModule,
			tileLayerModule,
			vectorLayerModule,
			vectorSourceModule,
			osmSourceModule,
			xyzSourceModule,
			pointModule,
			lineModule,
			polygonModule,
			styleModule,
			circleStyleModule,
			fillModule,
			strokeModule,
		] = await Promise.all([
			import('ol/Map.js'),
			import('ol/View.js'),
			import('ol/Feature.js'),
			import('ol/proj.js'),
			import('ol/layer/Tile.js'),
			import('ol/layer/Vector.js'),
			import('ol/source/Vector.js'),
			import('ol/source/OSM.js'),
			import('ol/source/XYZ.js'),
			import('ol/geom/Point.js'),
			import('ol/geom/LineString.js'),
			import('ol/geom/Polygon.js'),
			import('ol/style/Style.js'),
			import('ol/style/Circle.js'),
			import('ol/style/Fill.js'),
			import('ol/style/Stroke.js'),
		]);
	} catch (cause) {
		return failResult('script-error', cause?.message ?? 'Failed to load OpenLayers');
	}
	const olNs = {
		Map: mapModule.default,
		View: viewModule.default,
		Feature: featureModule.default,
		proj: {
			fromLonLat: projModule.fromLonLat,
			toLonLat: projModule.toLonLat,
		},
		layer: {
			Tile: tileLayerModule.default,
			Vector: vectorLayerModule.default,
		},
		source: {
			Vector: vectorSourceModule.default,
			OSM: osmSourceModule.default,
			XYZ: xyzSourceModule.default,
		},
		geom: {
			Point: pointModule.default,
			LineString: lineModule.default,
			Polygon: polygonModule.default,
		},
		style: {
			Style: styleModule.default,
			Circle: circleStyleModule.default,
			Fill: fillModule.default,
			Stroke: strokeModule.default,
		},
		circular: polygonModule.circular,
	};
	if (!isFunction(olNs.Map) || !isFunction(olNs.proj.fromLonLat) || !isFunction(olNs.circular)) {
		return failResult('load-incomplete', 'OpenLayers module loaded but Map is unavailable');
	}
	olApi = olNs;
	return successResult(olNs);
}
/**
 * @returns {Promise<{ok:true, ol:object}|{ok:false, errKind:string, message:string}>}
 */
export async function loadOpenLayers() {
	if (olApi) {
		return successResult(olApi);
	}
	if (loadPromise) {
		return loadPromise;
	}
	loadPromise = importOpenLayers();
	const result = await loadPromise;
	if (!result.ok) {
		loadPromise = null;
	}
	return result;
}
export function getOpenLayers() {
	return olApi;
}
export function resetOpenLayersLoader() {
	loadPromise = null;
	olApi = null;
}
