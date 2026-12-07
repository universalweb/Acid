/**
 * <i0-component name="map-google" tag="ui-map-google" version="1.0.13">
 *
 * NAME: map-google
 * TAG: ui-map-google
 * VERSION: 1.0.13
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A map host for markers, shapes, and routes. The page supplies apiKey.
 * Empty leaves the host unloaded.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-map-google
 *   .state.center=${this.state.center}
 *   .state.zoom=${8}
 *   .state.items=${this.state.places}
 *   .state.activeIndex=${this.state.picked}
 *   @map-google:select=${this.handleSelect}></ui-map-google>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // map-google:select detail.data is id, item, index.
 * // The page supplies apiKey. This example leaves it empty.
 * static state = {
 *   picked: '',
 *   center: {
 *     lat: 51.47,
 *     lng: -0.46,
 *   },
 *   places: [
 *     {
 *       id: 'ada',
 *       label: 'Ada',
 *       lat: 51.47,
 *       lng: -0.45,
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * map-google:view { center:object, zoom:number, width:number, height:number, bounds:object }
 * map-google:error { message:string, errKind:string }
 * map-google:ready { center:object, zoom:number }
 * map-google:click { lat:number, lng:number }
 * map-google:idle { center:object, zoom:number, bounds:object, width:number, height:number }
 * map-google:bounds-change { bounds:object }
 * map-google:select { id:string, item:object, index:number }
 * map-google:marker-drag { id:string, item:object, lat:number, lng:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	armLazy, onLazyVisible, ResizeWatch, syncLazy,
} from 'uwc';
import { isFiniteNumber, isString } from 'uwc/core/utilities.js';
import {
	latLngPath, recordId, recordPosition, reuseLatLng, toLatLng,
} from 'uwc/map/map-geo.js';
import { MapPhase } from 'uwc/map/map-phase.js';
import { markerInfoContent } from 'uwc/map/map-popup.js';
import { loadGoogleMapsApi } from './loader.js';
const MAP_TYPE_IDS = new Set([
	'roadmap',
	'satellite',
	'hybrid',
	'terrain',
]);
const DEFAULT_CENTER = {
	lat: 20,
	lng: 0,
};
const CLUSTER_CELL = 48;
const SVG_NS = 'http://www.w3.org/2000/svg';
const HEADING_ARROW_PATH = 'M 8 1.5 L 14 13.5 L 8 10.5 L 2 13.5 Z';
const DEFAULT_MAP_ID = 'DEMO_MAP_ID';
function boundsLiteral(bounds) {
	if (!bounds || typeof bounds.toJSON !== 'function') {
		return null;
	}
	return bounds.toJSON();
}
/*
	Icon image, then a heading arrow, then the default pin.
	A string, or an object with url, is the image.
*/
function markerIconUrl(icon) {
	if (isString(icon) && icon) {
		return icon;
	}
	const iconUrl = icon?.url;
	if (isString(iconUrl) && iconUrl) {
		return iconUrl;
	}
	return '';
}
/*
	One listener object per pin. AdvancedMarkerElement is an element, so
	addEventListener takes the entry and handleEvent sees the event type.
	The host decides what the event means.
*/
class GoogleMarkerEntry {
	constructor(host, spec) {
		this.host = host;
		this.id = spec.id;
		this.item = spec.item;
		this.index = spec.index;
		this.marker = spec.marker;
		this.bounds = spec.bounds ?? null;
		this.draggable = Boolean(spec.draggable);
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'gmp-click': {
				this.host.onMarkerClick(this);
				break;
			}
			case 'gmp-dragend': {
				this.host.onMarkerDragEnd(this);
				break;
			}
			default: {
				break;
			}
		}
	}
	attach() {
		this.marker.addEventListener('gmp-click', this);
		if (this.draggable) {
			this.marker.addEventListener('gmp-dragend', this);
		}
	}
	dispose() {
		const marker = this.marker;
		if (marker) {
			marker.removeEventListener('gmp-click', this);
			marker.removeEventListener('gmp-dragend', this);
			marker.map = null;
		}
	}
}
export class UIMapGoogle extends MapPhase {
	static url = import.meta.url;
	static styles = {
		googleMap: './index.css',
	};
	static state = {
		apiKey: '',
		mapId: DEFAULT_MAP_ID,
		version: 'weekly',
		language: '',
		region: '',
		libraries: [
			'maps',
			'marker',
			'geometry',
		],
		center: {
			lat: DEFAULT_CENTER.lat,
			lng: DEFAULT_CENTER.lng,
		},
		zoom: 2,
		minZoom: 0,
		maxZoom: 22,
		heading: 0,
		tilt: 0,
		mapTypeId: 'roadmap',
		gestureHandling: 'auto',
		disableDefaultUi: false,
		zoomControl: true,
		mapTypeControl: true,
		streetViewControl: true,
		fullscreenControl: true,
		scaleControl: false,
		rotateControl: false,
		clickableIcons: true,
		draggable: true,
		keyboardShortcuts: true,
		scrollwheel: true,
		colorScheme: '',
		// markers — primary collection (component standard: `items`)
		items: [],
		polylines: [],
		polygons: [],
		circles: [],
		rectangles: [],
		routes: [],
		layers: {
			traffic: false,
			transit: false,
			bicycling: false,
		},
		fitItems: false,
		cluster: false,
		clusterMaxZoom: 14,
		activeIndex: '',
		showInfo: true,
		loading: false,
		errorMessage: '',
		ready: false,
		emptyLabel: 'Map',
		lazy: true,
		loaded: false,
	};
	// Imperative Google objects — plain fields (identity), not reactive state.
	mapInstance = null;
	mapsApi = null;
	loadedApiKey = '';
	infoWindow = null;
	resizeKick = null;
	markerById = new Map();
	clusterMarkers = [];
	polylineById = new Map();
	polygonById = new Map();
	circleById = new Map();
	rectangleById = new Map();
	routeRenderers = new Map();
	trafficLayer = null;
	transitLayer = null;
	bicyclingLayer = null;
	mapListeners = [];
	bootGeneration = 0;
	// Cached forwarders — Maps call handlers with a foreign `this`.
	mapClickForwarder = null;
	mapIdleForwarder = null;
	mapBoundsForwarder = null;
	mapZoomForwarder = null;
	mapCenterForwarder = null;
	mapViewForwarder = null;
	viewEmitScheduled = false;
	/** Dummy OverlayView used only for fromLatLngToContainerPixel. */
	projectionHelper = null;
	/** After user pan/zoom, ignore parent center/zoom re-binds until setCenter/panTo. */
	cameraUserOwned = false;
	onConnect() {
		super.onConnect();
		this.mapClickForwarder = (domEvent) => {
			this.onMapClick(domEvent);
		};
		this.mapIdleForwarder = () => {
			this.onMapIdle();
		};
		this.mapBoundsForwarder = () => {
			this.onBoundsChanged();
		};
		this.mapZoomForwarder = () => {
			this.onZoomChanged();
		};
		this.mapCenterForwarder = () => {
			this.onCenterChanged();
		};
		this.mapViewForwarder = () => {
			this.scheduleViewEmit();
		};
		this.observe([
			'apiKey',
			'mapId',
			'version',
			'language',
			'region',
			'libraries',
		], this.bootMap);
		this.observe([
			'center',
			'zoom',
			'heading',
			'tilt',
			'mapTypeId',
			'gestureHandling',
			'disableDefaultUi',
			'zoomControl',
			'mapTypeControl',
			'streetViewControl',
			'fullscreenControl',
			'scaleControl',
			'rotateControl',
			'clickableIcons',
			'draggable',
			'keyboardShortcuts',
			'scrollwheel',
			'colorScheme',
			'minZoom',
			'maxZoom',
		], this.applyMapOptions);
		this.observe([
			'items',
			'cluster',
			'clusterMaxZoom',
			'activeIndex',
			'fitItems',
		], this.scheduleOverlaySync);
		this.observe([
			'polylines',
			'polygons',
			'circles',
			'rectangles',
			'routes',
			'layers',
		], this.scheduleOverlaySync);
		this.observe('lazy', this.onLazyFlag);
		armLazy(this);
	}
	onVisible() {
		onLazyVisible(this);
	}
	onLazyFlag() {
		syncLazy(this);
	}
	/* ── Public imperative surface (also usable as .method= commands) ── */
	getMap() {
		return this.mapInstance;
	}
	/** Live camera + container size for geo overlays. */
	getMapView() {
		const map = this.mapInstance;
		if (!map?.getDiv) {
			return null;
		}
		const center = map.getCenter?.();
		const div = map.getDiv();
		if (!center || !div) {
			return null;
		}
		const live = {
			lat: center.lat(),
			lng: center.lng(),
		};
		return {
			center: reuseLatLng(this.state.center, live),
			zoom: map.getZoom(),
			width: div.clientWidth,
			height: div.clientHeight,
			bounds: boundsLiteral(map.getBounds?.()),
		};
	}
	/** Project WGS84 → map container CSS pixels (OverlayView projection). */
	projectToContainer(lat, lng) {
		const maps = this.getGoogle();
		const helper = this.ensureProjectionHelper();
		if (!maps || !helper || !isFiniteNumber(lat) || !isFiniteNumber(lng)) {
			return null;
		}
		const projection = helper.getProjection?.();
		if (!projection?.fromLatLngToContainerPixel) {
			return null;
		}
		const latLng = new maps.LatLng(lat, lng);
		const pixel = projection.fromLatLngToContainerPixel(latLng);
		if (!pixel) {
			return null;
		}
		return {
			x: pixel.x,
			y: pixel.y,
		};
	}
	ensureProjectionHelper() {
		const map = this.mapInstance;
		const maps = this.getGoogle();
		if (!map || !maps?.OverlayView) {
			return null;
		}
		if (this.projectionHelper) {
			return this.projectionHelper;
		}
		const helper = new maps.OverlayView();
		helper.onAdd = function onAdd() {};
		helper.draw = function draw() {};
		helper.onRemove = function onRemove() {};
		helper.setMap(map);
		this.projectionHelper = helper;
		return helper;
	}
	scheduleViewEmit() {
		if (this.viewEmitScheduled) {
			return;
		}
		this.viewEmitScheduled = true;
		requestAnimationFrame(() => {
			this.viewEmitScheduled = false;
			const view = this.getMapView();
			if (view) {
				this.emit('map-google:view', view);
			}
		});
	}
	getGoogle() {
		return this.mapsApi || globalThis.google?.maps || null;
	}
	panTo(target) {
		const map = this.mapInstance;
		const point = toLatLng(target);
		if (!map || !point) {
			return false;
		}
		map.panTo(point);
		return true;
	}
	flyTo(target, zoom) {
		const map = this.mapInstance;
		const point = toLatLng(target);
		if (!map || !point) {
			return false;
		}
		map.panTo(point);
		if (isFiniteNumber(zoom)) {
			map.setZoom(zoom);
		}
		return true;
	}
	setCenter(target) {
		const point = toLatLng(target);
		if (!point) {
			return false;
		}
		const stable = reuseLatLng(this.state.center, point);
		if (stable !== this.state.center) {
			this.state.center = stable;
		}
		if (this.mapInstance) {
			this.mapInstance.setCenter(stable);
		}
		return true;
	}
	setZoom(zoom) {
		if (!isFiniteNumber(zoom)) {
			return false;
		}
		this.state.zoom = zoom;
		if (this.mapInstance) {
			this.mapInstance.setZoom(zoom);
		}
		return true;
	}
	fitBounds(boundsLike, padding) {
		const map = this.mapInstance;
		const maps = this.getGoogle();
		if (!map || !maps) {
			return false;
		}
		const bounds = this.toLatLngBounds(boundsLike, maps);
		if (!bounds) {
			return false;
		}
		const pad = isFiniteNumber(padding) ? padding : 48;
		map.fitBounds(bounds, pad);
		return true;
	}
	async geocode(address) {
		const maps = this.getGoogle();
		if (!maps || !address) {
			return {
				ok: false,
				errKind: 'unavailable',
				message: 'Geocoder unavailable',
			};
		}
		try {
			const { Geocoder } = await maps.importLibrary('geocoding');
			const geocoder = new Geocoder();
			const response = await geocoder.geocode({
				address: String(address),
			});
			return {
				ok: true,
				results: response.results || [],
			};
		} catch (cause) {
			return {
				ok: false,
				errKind: 'geocode-error',
				message: cause?.message || String(cause),
			};
		}
	}
	async reverseGeocode(target) {
		const maps = this.getGoogle();
		const point = toLatLng(target);
		if (!maps || !point) {
			return {
				ok: false,
				errKind: 'unavailable',
				message: 'Reverse geocoder unavailable',
			};
		}
		try {
			const { Geocoder } = await maps.importLibrary('geocoding');
			const geocoder = new Geocoder();
			const response = await geocoder.geocode({
				location: point,
			});
			return {
				ok: true,
				results: response.results || [],
			};
		} catch (cause) {
			return {
				ok: false,
				errKind: 'geocode-error',
				message: cause?.message || String(cause),
			};
		}
	}
	/* ── Boot / teardown ─────────────────────────────────────────────── */
	async bootMap() {
		const generation = (this.bootGeneration += 1);
		const apiKey = String(this.state.apiKey || '').trim();
		if (!apiKey) {
			this.assignState({
				loading: false,
				ready: false,
				errorMessage: 'Set state.apiKey to a Google Maps JavaScript API key.',
			});
			return;
		}
		// Already live with this key — skip rebuild. Empty→key and key change always boot.
		if (this.mapInstance && this.loadedApiKey === apiKey && this.state.ready) {
			return;
		}
		// Tear a prior map only when the key itself changes (not first boot).
		if (this.mapInstance && this.loadedApiKey && this.loadedApiKey !== apiKey) {
			this.clearMapListeners();
			this.clearOverlays();
			this.mapInstance = null;
			this.infoWindow = null;
		}
		this.loadedApiKey = apiKey;
		this.assignState({
			loading: true,
			errorMessage: '',
		});
		const result = await loadGoogleMapsApi({
			apiKey,
			version: this.state.version,
			language: this.state.language,
			region: this.state.region,
			libraries: this.state.libraries,
		});
		if (generation !== this.bootGeneration) {
			return;
		}
		if (!result.ok) {
			this.loadedApiKey = '';
			this.assignState({
				loading: false,
				ready: false,
				errorMessage: result.message,
			});
			this.emit('map-google:error', {
				message: result.message,
				errKind: result.errKind,
			});
			return;
		}
		this.mapsApi = result.maps;
		await this.mountMapInstance(result.maps, generation);
	}
	async mountMapInstance(maps, generation) {
		const canvas = this.refs.map;
		if (!canvas) {
			this.assignState({
				loading: false,
				errorMessage: 'Map canvas ref is missing.',
			});
			return;
		}
		try {
			const mapLibrary = await maps.importLibrary('maps');
			if (generation !== this.bootGeneration) {
				return;
			}
			const MapCtor = mapLibrary?.Map;
			if (!MapCtor) {
				this.assignState({
					loading: false,
					ready: false,
					errorMessage: 'Google Maps Map constructor is unavailable after load.',
				});
				this.emit('map-google:error', {
					message: 'Map constructor unavailable',
					errKind: 'mount-error',
				});
				return;
			}
			this.clearMapListeners();
			this.clearOverlays();
			const options = this.buildMapOptions(maps);
			this.mapInstance = new MapCtor(canvas, options);
			this.bindMapEvents(maps);
			const InfoWindowCtor = maps.InfoWindow || mapLibrary?.InfoWindow;
			this.infoWindow = InfoWindowCtor ? new InfoWindowCtor() : null;
			this.assignState({
				loading: false,
				ready: true,
				errorMessage: '',
			});
			// Shadow-DOM / deferred layout: force a resize after paint so tiles fill the box.
			if (!this.resizeKick) {
				this.resizeKick = () => {
					this.onHostResize();
				};
			}
			requestAnimationFrame(this.resizeKick);
			this.syncAllOverlays();
			this.emit('map-google:ready', {
				center: toLatLng(this.mapInstance.getCenter()?.toJSON?.() || this.state.center),
				zoom: this.mapInstance.getZoom(),
			});
			this.ensureProjectionHelper();
			this.scheduleViewEmit();
		} catch (cause) {
			const message = cause?.message || String(cause);
			this.assignState({
				loading: false,
				ready: false,
				errorMessage: message,
			});
			this.emit('map-google:error', {
				message,
				errKind: 'mount-error',
			});
		}
	}
	buildMapOptions(maps) {
		const center = toLatLng(this.state.center) || DEFAULT_CENTER;
		const mapTypeId = MAP_TYPE_IDS.has(this.state.mapTypeId) ? this.state.mapTypeId : 'roadmap';
		const options = {
			center,
			zoom: Number(this.state.zoom) || 2,
			minZoom: this.state.minZoom,
			maxZoom: this.state.maxZoom,
			heading: Number(this.state.heading) || 0,
			tilt: Number(this.state.tilt) || 0,
			mapTypeId,
			gestureHandling: this.state.gestureHandling || 'auto',
			disableDefaultUI: Boolean(this.state.disableDefaultUi),
			zoomControl: Boolean(this.state.zoomControl),
			mapTypeControl: Boolean(this.state.mapTypeControl),
			streetViewControl: Boolean(this.state.streetViewControl),
			fullscreenControl: Boolean(this.state.fullscreenControl),
			scaleControl: Boolean(this.state.scaleControl),
			rotateControl: Boolean(this.state.rotateControl),
			clickableIcons: Boolean(this.state.clickableIcons),
			draggable: Boolean(this.state.draggable),
			keyboardShortcuts: Boolean(this.state.keyboardShortcuts),
			scrollwheel: Boolean(this.state.scrollwheel),
		};
		options.mapId = String(this.state.mapId || DEFAULT_MAP_ID);
		if (this.state.colorScheme && maps.ColorScheme) {
			const scheme = String(this.state.colorScheme).toUpperCase();
			if (maps.ColorScheme[scheme]) {
				options.colorScheme = maps.ColorScheme[scheme];
			}
		}
		return options;
	}
	applyMapOptions() {
		const map = this.mapInstance;
		const maps = this.getGoogle();
		if (!map || !maps) {
			return;
		}
		const options = this.buildMapOptions(maps);
		// Avoid fighting user gestures — drop camera keys after the user has panned.
		if (this.cameraUserOwned) {
			delete options.center;
			delete options.zoom;
			delete options.heading;
			delete options.tilt;
		}
		map.setOptions(options);
	}
	bindMapEvents(maps) {
		const map = this.mapInstance;
		if (!map || !maps?.event) {
			return;
		}
		this.mapListeners.push(
			maps.event.addListener(map, 'click', this.mapClickForwarder),
			maps.event.addListener(map, 'idle', this.mapIdleForwarder),
			maps.event.addListener(map, 'bounds_changed', this.mapBoundsForwarder),
			maps.event.addListener(map, 'zoom_changed', this.mapZoomForwarder),
			maps.event.addListener(map, 'center_changed', this.mapCenterForwarder),
			maps.event.addListener(map, 'bounds_changed', this.mapViewForwarder)
		);
	}
	onMapClick(domEvent) {
		const latLng = domEvent?.latLng;
		if (!latLng) {
			return;
		}
		const point = {
			lat: latLng.lat(),
			lng: latLng.lng(),
		};
		this.emit('map-google:click', point);
	}
	onMapIdle() {
		const map = this.mapInstance;
		if (!map) {
			return;
		}
		this.cameraUserOwned = true;
		const center = map.getCenter();
		const view = this.getMapView();
		this.emit('map-google:idle', {
			center: center ? {
				lat: center.lat(),
				lng: center.lng(),
			} : null,
			zoom: map.getZoom(),
			bounds: boundsLiteral(map.getBounds()),
			width: view?.width,
			height: view?.height,
		});
		this.scheduleViewEmit();
	}
	onBoundsChanged() {
		const map = this.mapInstance;
		if (!map) {
			return;
		}
		this.emit('map-google:bounds-change', {
			bounds: boundsLiteral(map.getBounds()),
		});
	}
	onZoomChanged() {
		const map = this.mapInstance;
		if (!map) {
			return;
		}
		const zoom = map.getZoom();
		if (isFiniteNumber(zoom) && zoom !== this.state.zoom) {
			// Write through STATE raw? No — use state so consumers can observe, but
			// suppress feedback loops: applyMapOptions is fine with same values.
			this.state.zoom = zoom;
		}
	}
	onCenterChanged() {
		const map = this.mapInstance;
		if (!map) {
			return;
		}
		const center = map.getCenter();
		if (!center) {
			return;
		}
		const live = {
			lat: center.lat(),
			lng: center.lng(),
		};
		const next = reuseLatLng(this.state.center, live);
		if (next !== this.state.center) {
			this.state.center = next;
		}
	}
	onHostResize() {
		const map = this.mapInstance;
		const maps = this.getGoogle();
		if (!map || !maps?.event) {
			return;
		}
		maps.event.trigger(map, 'resize');
	}
	clearMapListeners() {
		const maps = this.getGoogle();
		const listeners = this.mapListeners;
		const count = listeners.length;
		for (let index = 0; index < count; index += 1) {
			if (maps?.event?.removeListener) {
				maps.event.removeListener(listeners[index]);
			} else if (listeners[index]?.remove) {
				listeners[index].remove();
			}
		}
		this.mapListeners = [];
	}
	clearOverlays() {
		this.clearMarkers();
		this.clearCollection(this.polylineById);
		this.clearCollection(this.polygonById);
		this.clearCollection(this.circleById);
		this.clearCollection(this.rectangleById);
		this.clearRoutes();
		this.setLayer('traffic', false);
		this.setLayer('transit', false);
		this.setLayer('bicycling', false);
	}
	clearCollection(bucket) {
		for (const entry of bucket.values()) {
			entry.setMap?.(null);
		}
		bucket.clear();
	}
	clearMarkers() {
		for (const entry of this.markerById.values()) {
			entry.dispose();
		}
		this.markerById.clear();
		const clusters = this.clusterMarkers;
		const count = clusters.length;
		for (let index = 0; index < count; index += 1) {
			clusters[index].dispose();
		}
		this.clusterMarkers = [];
		this.infoWindow?.close();
	}
	clearRoutes() {
		for (const renderer of this.routeRenderers.values()) {
			renderer.setMap(null);
		}
		this.routeRenderers.clear();
	}
	teardownMap() {
		this.bootGeneration += 1;
		this.resizeObserver?.disconnect();
		this.resizeObserver = null;
		this.clearMapListeners();
		this.clearOverlays();
		if (this.projectionHelper) {
			this.projectionHelper.setMap(null);
			this.projectionHelper = null;
		}
		this.infoWindow = null;
		this.mapInstance = null;
		this.syncScheduled = false;
	}
	syncAllOverlays() {
		if (!this.mapInstance || !this.getGoogle()) {
			return;
		}
		this.syncMarkers();
		this.syncPolylines();
		this.syncPolygons();
		this.syncCircles();
		this.syncRectangles();
		this.syncRoutes();
		this.syncLayers();
		if (this.state.fitItems) {
			this.fitItemBounds();
		}
		this.syncActiveSelection();
	}
	syncMarkers() {
		const maps = this.getGoogle();
		const map = this.mapInstance;
		const items = Array.isArray(this.state.items) ? this.state.items : [];
		const useCluster = Boolean(this.state.cluster) &&
			items.length > 1 &&
			(map.getZoom() ?? 0) <= (Number(this.state.clusterMaxZoom) || 14);
		this.clearMarkers();
		if (useCluster) {
			this.renderClusters(items, maps, map);
			return;
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const position = recordPosition(item);
			if (!position) {
				continue;
			}
			const id = recordId(item, index);
			const entry = this.createMarkerEntry(item, id, index, position, maps, map);
			if (entry) {
				this.markerById.set(id, entry);
			}
		}
	}
	createMarkerEntry(item, id, index, position, maps, map) {
		const active = String(this.state.activeIndex) === id || Boolean(item.active);
		const marker = new maps.marker.AdvancedMarkerElement({
			map,
			position,
			title: item.label || item.description || id,
			content: this.buildMarkerContent(item, active),
			gmpClickable: true,
			gmpDraggable: Boolean(item.draggable),
			zIndex: item.zIndex,
		});
		const entry = new GoogleMarkerEntry(this, {
			id,
			item,
			index,
			marker,
			draggable: item.draggable,
		});
		entry.attach();
		return entry;
	}
	buildMarkerContent(item, active) {
		const iconUrl = markerIconUrl(item?.icon);
		let content = null;
		if (iconUrl) {
			content = this.buildMarkerImage(iconUrl);
		} else if (isFiniteNumber(item.heading)) {
			content = this.buildHeadingArrow(item);
		} else {
			content = this.buildAdvancedContent(item, active);
		}
		if (isFiniteNumber(item.opacity)) {
			content.style.opacity = String(item.opacity);
		}
		return content;
	}
	buildMarkerImage(iconUrl) {
		const image = document.createElement('img');
		image.className = 'map-google-marker-image';
		image.alt = '';
		image.src = iconUrl;
		return image;
	}
	buildAdvancedContent(item, active) {
		const root = document.createElement('div');
		root.className = 'map-google-marker-pin';
		if (active) {
			root.dataset.active = '';
		}
		if (item.tone) {
			root.dataset.tone = String(item.tone);
		}
		const label = document.createElement('span');
		label.textContent = item.pinText || item.markerLabel || (item.label ? String(item.label).slice(0, 2) : '•');
		root.appendChild(label);
		return root;
	}
	buildHeadingArrow(item) {
		const root = document.createElement('div');
		root.className = 'map-google-marker-arrow';
		const heading = Number(item.heading) || 0;
		root.style.setProperty('--marker-heading', `${heading}deg`);
		const scale = isFiniteNumber(item.iconScale) ? Number(item.iconScale) : 4;
		if (scale !== 4) {
			root.style.setProperty('--marker-scale', String(scale / 4));
		}
		if (item.iconColor) {
			root.style.setProperty('--marker-fill', String(item.iconColor));
		}
		if (item.iconStroke) {
			root.style.setProperty('--marker-stroke', String(item.iconStroke));
		}
		const svg = document.createElementNS(SVG_NS, 'svg');
		svg.setAttribute('viewBox', '0 0 16 16');
		svg.setAttribute('class', 'map-google-marker-arrow-shape');
		svg.setAttribute('aria-hidden', 'true');
		const path = document.createElementNS(SVG_NS, 'path');
		path.setAttribute('d', HEADING_ARROW_PATH);
		svg.append(path);
		root.append(svg);
		return root;
	}
	buildClusterContent(count) {
		const root = document.createElement('div');
		root.className = 'map-google-cluster';
		root.textContent = String(count);
		return root;
	}
	renderClusters(items, maps, map) {
		const projection = this.projectItems(items, map);
		const cells = new Map();
		const count = projection.length;
		for (let index = 0; index < count; index += 1) {
			const entry = projection[index];
			const key = `${Math.floor(entry.x / CLUSTER_CELL)}:${Math.floor(entry.y / CLUSTER_CELL)}`;
			let bucket = cells.get(key);
			if (!bucket) {
				bucket = [];
				cells.set(key, bucket);
			}
			bucket.push(entry);
		}
		for (const bucket of cells.values()) {
			if (bucket.length === 1) {
				const only = bucket[0];
				const markerEntry = this.createMarkerEntry(
					only.item,
					only.id,
					only.index,
					only.position,
					maps,
					map
				);
				if (markerEntry) {
					this.markerById.set(only.id, markerEntry);
				}
				continue;
			}
			const clusterPos = this.averagePosition(bucket);
			const clusterMarker = new maps.marker.AdvancedMarkerElement({
				map,
				position: clusterPos,
				content: this.buildClusterContent(bucket.length),
				gmpClickable: true,
				zIndex: 1000 + bucket.length,
			});
			const clusterEntry = new GoogleMarkerEntry(this, {
				marker: clusterMarker,
				bounds: this.bucketBounds(bucket),
			});
			clusterEntry.attach();
			this.clusterMarkers.push(clusterEntry);
		}
	}
	bucketBounds(bucket) {
		let north = -Infinity;
		let south = Infinity;
		let east = -Infinity;
		let west = Infinity;
		const count = bucket.length;
		for (let index = 0; index < count; index += 1) {
			const position = bucket[index].position;
			if (position.lat > north) {
				north = position.lat;
			}
			if (position.lat < south) {
				south = position.lat;
			}
			if (position.lng > east) {
				east = position.lng;
			}
			if (position.lng < west) {
				west = position.lng;
			}
		}
		return {
			north,
			south,
			east,
			west,
		};
	}
	projectItems(items, map) {
		const scale = 2 ** (map.getZoom() || 0);
		const out = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const position = recordPosition(item);
			if (!position) {
				continue;
			}
			const siny = Math.sin((position.lat * Math.PI) / 180);
			const y = 0.5 - (Math.log((1 + siny) / (1 - siny)) / (4 * Math.PI));
			const x = ((position.lng + 180) / 360) * scale;
			out.push({
				id: recordId(item, index),
				item,
				index,
				position,
				x: x * 256,
				y: y * scale * 256,
			});
		}
		return out;
	}
	averagePosition(bucket) {
		let lat = 0;
		let lng = 0;
		const count = bucket.length;
		for (let index = 0; index < count; index += 1) {
			lat += bucket[index].position.lat;
			lng += bucket[index].position.lng;
		}
		return {
			lat: lat / count,
			lng: lng / count,
		};
	}
	onMarkerClick(entry) {
		if (entry.bounds) {
			this.fitBounds(entry.bounds, 64);
			return;
		}
		this.handleMarkerSelect(entry.id, entry.item, entry.index);
	}
	onMarkerDragEnd(entry) {
		this.handleMarkerDrag(entry.id, entry.item, entry.marker.position);
	}
	handleMarkerSelect(id, item, index) {
		this.state.activeIndex = id;
		this.emit('map-google:select', {
			id,
			item,
			index,
		});
		if (this.state.showInfo && (item.info || item.description || item.label)) {
			this.openInfo(id, item);
		}
	}
	handleMarkerDrag(id, item, latLngLike) {
		let point = null;
		if (latLngLike && typeof latLngLike.lat === 'function') {
			point = {
				lat: latLngLike.lat(),
				lng: latLngLike.lng(),
			};
		} else {
			point = toLatLng(latLngLike);
		}
		if (!point) {
			return;
		}
		this.emit('map-google:marker-drag', {
			id,
			item,
			lat: point.lat,
			lng: point.lng,
		});
	}
	openInfo(id, item) {
		const entry = this.markerById.get(String(id));
		const maps = this.getGoogle();
		if (!entry || !this.infoWindow || !maps) {
			return;
		}
		this.infoWindow.setContent(markerInfoContent(item, id));
		const position = recordPosition(item);
		if (entry.marker.position) {
			this.infoWindow.open({
				map: this.mapInstance,
				anchor: entry.marker,
			});
		} else if (position) {
			this.infoWindow.setPosition(position);
			this.infoWindow.open(this.mapInstance);
		}
	}
	syncActiveSelection() {
		const id = String(this.state.activeIndex || '');
		if (!id) {
			return;
		}
		const entry = this.markerById.get(id);
		if (!entry) {
			const items = Array.isArray(this.state.items) ? this.state.items : [];
			const count = items.length;
			for (let index = 0; index < count; index += 1) {
				if (recordId(items[index], index) === id) {
					const listedPosition = recordPosition(items[index]);
					if (listedPosition) {
						this.panTo(listedPosition);
					}
					return;
				}
			}
			return;
		}
		const position = recordPosition(entry.item);
		if (position) {
			this.panTo(position);
		}
		if (this.state.showInfo && (entry.item.info || entry.item.description || entry.item.label)) {
			this.openInfo(id, entry.item);
		}
	}
	syncPolylines() {
		const maps = this.getGoogle();
		const map = this.mapInstance;
		const items = Array.isArray(this.state.polylines) ? this.state.polylines : [];
		const seen = new Set();
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const id = recordId(item, index);
			seen.add(id);
			const path = latLngPath(item.path || item.points);
			let shape = this.polylineById.get(id);
			if (shape) {
				shape.setOptions({
					path,
					strokeColor: item.strokeColor || '#3b82f6',
					strokeOpacity: item.strokeOpacity ?? 0.9,
					strokeWeight: item.strokeWeight ?? 3,
					geodesic: item.geodesic !== false,
					icons: item.icons,
					zIndex: item.zIndex,
				});
				shape.setMap(map);
			} else {
				shape = new maps.Polyline({
					map,
					path,
					strokeColor: item.strokeColor || '#3b82f6',
					strokeOpacity: item.strokeOpacity ?? 0.9,
					strokeWeight: item.strokeWeight ?? 3,
					geodesic: item.geodesic !== false,
					icons: item.icons,
					clickable: item.clickable !== false,
					zIndex: item.zIndex,
				});
				this.polylineById.set(id, shape);
			}
		}
		this.pruneBucket(this.polylineById, seen);
	}
	syncPolygons() {
		const maps = this.getGoogle();
		const map = this.mapInstance;
		const items = Array.isArray(this.state.polygons) ? this.state.polygons : [];
		const seen = new Set();
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const id = recordId(item, index);
			seen.add(id);
			const paths = Array.isArray(item.paths) ? item.paths.map(latLngPath) : latLngPath(item.path || item.points);
			let shape = this.polygonById.get(id);
			const options = {
				paths,
				strokeColor: item.strokeColor || '#6366f1',
				strokeOpacity: item.strokeOpacity ?? 0.85,
				strokeWeight: item.strokeWeight ?? 2,
				fillColor: item.fillColor || '#6366f1',
				fillOpacity: item.fillOpacity ?? 0.25,
				geodesic: item.geodesic !== false,
				clickable: item.clickable !== false,
				zIndex: item.zIndex,
			};
			if (shape) {
				shape.setOptions(options);
				shape.setMap(map);
			} else {
				shape = new maps.Polygon({
					map,
					...options,
				});
				this.polygonById.set(id, shape);
			}
		}
		this.pruneBucket(this.polygonById, seen);
	}
	syncCircles() {
		const maps = this.getGoogle();
		const map = this.mapInstance;
		const items = Array.isArray(this.state.circles) ? this.state.circles : [];
		const seen = new Set();
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const id = recordId(item, index);
			const center = toLatLng(item) || toLatLng(item.center);
			if (!center) {
				continue;
			}
			seen.add(id);
			const options = {
				center,
				radius: Number(item.radius) || 1000,
				strokeColor: item.strokeColor || '#0ea5e9',
				strokeOpacity: item.strokeOpacity ?? 0.85,
				strokeWeight: item.strokeWeight ?? 2,
				fillColor: item.fillColor || '#0ea5e9',
				fillOpacity: item.fillOpacity ?? 0.18,
				clickable: item.clickable !== false,
				zIndex: item.zIndex,
			};
			let shape = this.circleById.get(id);
			if (shape) {
				shape.setOptions(options);
				shape.setMap(map);
			} else {
				shape = new maps.Circle({
					map,
					...options,
				});
				this.circleById.set(id, shape);
			}
		}
		this.pruneBucket(this.circleById, seen);
	}
	syncRectangles() {
		const maps = this.getGoogle();
		const map = this.mapInstance;
		const items = Array.isArray(this.state.rectangles) ? this.state.rectangles : [];
		const seen = new Set();
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const id = recordId(item, index);
			const bounds = item.bounds || item;
			if (!isFiniteNumber(bounds.north) || !isFiniteNumber(bounds.south) ||
				!isFiniteNumber(bounds.east) || !isFiniteNumber(bounds.west)) {
				continue;
			}
			seen.add(id);
			const options = {
				bounds: {
					north: bounds.north,
					south: bounds.south,
					east: bounds.east,
					west: bounds.west,
				},
				strokeColor: item.strokeColor || '#f59e0b',
				strokeOpacity: item.strokeOpacity ?? 0.85,
				strokeWeight: item.strokeWeight ?? 2,
				fillColor: item.fillColor || '#f59e0b',
				fillOpacity: item.fillOpacity ?? 0.16,
				clickable: item.clickable !== false,
				zIndex: item.zIndex,
			};
			let shape = this.rectangleById.get(id);
			if (shape) {
				shape.setOptions(options);
				shape.setMap(map);
			} else {
				shape = new maps.Rectangle({
					map,
					...options,
				});
				this.rectangleById.set(id, shape);
			}
		}
		this.pruneBucket(this.rectangleById, seen);
	}
	async syncRoutes() {
		const maps = this.getGoogle();
		const map = this.mapInstance;
		if (!maps || !map) {
			return;
		}
		const items = Array.isArray(this.state.routes) ? this.state.routes : [];
		const seen = new Set();
		if (items.length === 0) {
			this.clearRoutes();
			return;
		}
		let DirectionsService;
		let DirectionsRenderer;
		try {
			const lib = await maps.importLibrary('routes');
			DirectionsService = lib.DirectionsService;
			DirectionsRenderer = lib.DirectionsRenderer;
		} catch {
			// Older bootstraps expose constructors on maps root.
			DirectionsService = maps.DirectionsService;
			DirectionsRenderer = maps.DirectionsRenderer;
		}
		if (!DirectionsService || !DirectionsRenderer) {
			return;
		}
		const service = new DirectionsService();
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const id = recordId(item, index);
			seen.add(id);
			let renderer = this.routeRenderers.get(id);
			if (renderer) {
				renderer.setMap(map);
			} else {
				renderer = new DirectionsRenderer({
					map,
					suppressMarkers: Boolean(item.suppressMarkers),
					polylineOptions: item.polylineOptions,
					preserveViewport: Boolean(item.preserveViewport),
				});
				this.routeRenderers.set(id, renderer);
			}
			const request = {
				origin: item.origin,
				destination: item.destination,
				travelMode: item.travelMode || maps.TravelMode?.DRIVING || 'DRIVING',
				waypoints: item.waypoints,
				optimizeWaypoints: item.optimizeWaypoints,
				provideRouteAlternatives: item.provideRouteAlternatives,
				avoidFerries: item.avoidFerries,
				avoidHighways: item.avoidHighways,
				avoidTolls: item.avoidTolls,
			};
			try {
				const response = await service.route(request);
				renderer.setDirections(response);
			} catch (cause) {
				this.emit('map-google:error', {
					message: cause?.message || String(cause),
					errKind: 'route-error',
					id,
				});
			}
		}
		for (const [
			id,
			renderer,
		] of this.routeRenderers) {
			if (!seen.has(id)) {
				renderer.setMap(null);
				this.routeRenderers.delete(id);
			}
		}
	}
	syncLayers() {
		const layers = this.state.layers || {};
		this.setLayer('traffic', Boolean(layers.traffic));
		this.setLayer('transit', Boolean(layers.transit));
		this.setLayer('bicycling', Boolean(layers.bicycling));
	}
	setLayer(kind, enabled) {
		const maps = this.getGoogle();
		const map = this.mapInstance;
		if (!maps || !map) {
			return;
		}
		let prop = 'bicyclingLayer';
		let Ctor = maps.BicyclingLayer;
		if (kind === 'traffic') {
			prop = 'trafficLayer';
			Ctor = maps.TrafficLayer;
		} else if (kind === 'transit') {
			prop = 'transitLayer';
			Ctor = maps.TransitLayer;
		}
		if (!enabled) {
			this[prop]?.setMap(null);
			return;
		}
		if (!Ctor) {
			return;
		}
		if (!this[prop]) {
			this[prop] = new Ctor();
		}
		this[prop].setMap(map);
	}
	pruneBucket(bucket, seen) {
		for (const [
			id,
			shape,
		] of bucket) {
			if (!seen.has(id)) {
				shape.setMap(null);
				bucket.delete(id);
			}
		}
	}
	fitItemBounds(padding) {
		const maps = this.getGoogle();
		const map = this.mapInstance;
		if (!maps || !map) {
			return false;
		}
		const items = Array.isArray(this.state.items) ? this.state.items : [];
		const bounds = new maps.LatLngBounds();
		let count = 0;
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			const position = recordPosition(items[index]);
			if (position) {
				bounds.extend(position);
				count += 1;
			}
		}
		if (count === 0) {
			return false;
		}
		if (count === 1) {
			map.setCenter(bounds.getCenter());
			if ((map.getZoom() || 0) < 12) {
				map.setZoom(12);
			}
			return true;
		}
		map.fitBounds(bounds, isFiniteNumber(padding) ? padding : 48);
		return true;
	}
	toLatLngBounds(boundsLike, maps) {
		if (!boundsLike) {
			return null;
		}
		if (boundsLike instanceof maps.LatLngBounds) {
			return boundsLike;
		}
		if (isFiniteNumber(boundsLike.north) && isFiniteNumber(boundsLike.south) &&
			isFiniteNumber(boundsLike.east) && isFiniteNumber(boundsLike.west)) {
			return new maps.LatLngBounds(
				{
					lat: boundsLike.south,
					lng: boundsLike.west,
				},
				{
					lat: boundsLike.north,
					lng: boundsLike.east,
				}
			);
		}
		if (Array.isArray(boundsLike)) {
			const bounds = new maps.LatLngBounds();
			const count = boundsLike.length;
			for (let index = 0; index < count; index += 1) {
				const point = toLatLng(boundsLike[index]) || recordPosition(boundsLike[index]);
				if (point) {
					bounds.extend(point);
				}
			}
			return bounds;
		}
		return null;
	}
}
customElements.define('ui-map-google', UIMapGoogle);
