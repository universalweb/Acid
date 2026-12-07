/**
 * <i0-component name="map-openlayers" tag="ui-map-openlayers" version="1.0.10">
 *
 * NAME: map-openlayers
 * TAG: ui-map-openlayers
 * VERSION: 1.0.10
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-map-openlayers — A map drawn with OpenLayers, with markers and
 * shapes, on OpenStreetMap tiles that need no key. It is a blank-slate
 * map host that loads OpenLayers from a CDN. Same app-facing surface as
 * ui-map-leaflet / ui-map-google: markers as `items`,
 * polylines/polygons/circles, two-way `activeIndex`, fit/pan/fly,
 * escape hatch `getMap()` / `getOpenLayers()`.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-map-openlayers
 *   .state.center=${this.state.center}
 *   .state.zoom=${8}
 *   .state.items=${this.state.places}
 *   .state.activeIndex=${this.state.picked}
 *   @map-openlayers:select=${this.handleSelect}></ui-map-openlayers>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // map-openlayers:select detail.data is id, item, index.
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
 *     {
 *       id: 'bea',
 *       label: 'Bea',
 *       lat: 51.5,
 *       lng: -0.12,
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
 * map-openlayers:select { id:string, item:object, index:number }
 * map-openlayers:click { lat:number, lng:number }
 * map-openlayers:view { center:object, zoom:number, width:number, height:number, bounds:object }
 * map-openlayers:idle { center:object, zoom:number, width:number, height:number, bounds:object }
 * map-openlayers:ready { center:object, zoom:number }
 * map-openlayers:error { message:string, errKind:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	armLazy, isFiniteNumber, onLazyVisible, ResizeWatch, syncLazy,
} from 'uwc';
import {
	latLngPath, recordId, recordPosition, reuseLatLng, toLatLng,
} from 'uwc/map/map-geo.js';
import { MapPhase } from 'uwc/map/map-phase.js';
import { ensureOpenLayersStyles, loadOpenLayers } from './loader.js';
const DEFAULT_CENTER = {
	lat: 20,
	lng: 0,
};
export class UIMapOpenLayers extends MapPhase {
	static url = import.meta.url;
	static styles = {
		openlayers: './index.css',
	};
	static state = {
		center: {
			lat: DEFAULT_CENTER.lat,
			lng: DEFAULT_CENTER.lng,
		},
		zoom: 2,
		minZoom: 0,
		maxZoom: 22,
		// Optional XYZ tile URL template; empty → OSM
		tileUrl: '',
		tileAttribution: '',
		items: [],
		polylines: [],
		polygons: [],
		circles: [],
		fitItems: false,
		activeIndex: '',
		// When true (default), activeIndex change pans the map. ui-map sets false
		// and uses goTo/flyTo so selection does not fight the parent camera.
		panOnActive: true,
		loading: false,
		errorMessage: '',
		ready: false,
		emptyLabel: 'Map',
		lazy: true,
		loaded: false,
	};
	mapInstance = null;
	olApi = null;
	view = null;
	vectorSource = null;
	vectorLayer = null;
	tileLayer = null;
	featureById = new Map();
	bootGeneration = 0;
	resizeForwarder = null;
	mapClickForwarder = null;
	mapMoveForwarder = null;
	mapViewForwarder = null;
	viewEmitScheduled = false;
	/** After user pan/zoom, ignore parent center/zoom re-binds until setCenter/flyTo. */
	cameraUserOwned = false;
	/** True while goTo/flyTo/panTo owns the camera (suppress fitItems re-fit). */
	programmaticCamera = false;
	onConnect() {
		super.onConnect();
		this.resizeForwarder = () => {
			this.onHostResize();
		};
		this.mapClickForwarder = (domEvent) => {
			this.onMapClick(domEvent);
		};
		this.mapMoveForwarder = () => {
			this.onMapMove();
		};
		this.mapViewForwarder = () => {
			this.scheduleViewEmit();
		};
		this.observe([
			'center',
			'zoom',
			'minZoom',
			'maxZoom',
		], this.applyMapOptions);
		this.observe([
			'tileUrl',
			'tileAttribution',
		], this.syncTileLayer);
		this.observe([
			'items',
			'polylines',
			'polygons',
			'circles',
			'fitItems',
		], this.scheduleOverlaySync);
		// Selection alone must not clear/rebuild vectors or re-fit bounds (that
		// fights ui-map goTo / flyTo when a list item is clicked).
		this.observe(['activeIndex'], this.onActiveIndexChange);
		this.observe('lazy', this.onLazyFlag);
		armLazy(this);
	}
	onVisible() {
		onLazyVisible(this);
	}
	onLazyFlag() {
		syncLazy(this);
	}
	getMap() {
		return this.mapInstance;
	}
	getOpenLayers() {
		return this.olApi;
	}
	/** Live camera + container size + bounds for geo overlays / ui-map listInView. */
	getMapView() {
		const map = this.mapInstance;
		const view = map?.getView?.();
		if (!map || !view) {
			return null;
		}
		const size = map.getSize?.();
		const center = this.fromMapCoord(view.getCenter());
		if (!size || !center) {
			return null;
		}
		let bounds = null;
		const extent = view.calculateExtent?.(size);
		if (extent && extent.length >= 4) {
			const sw = this.fromMapCoord([
				extent[0],
				extent[1],
			]);
			const ne = this.fromMapCoord([
				extent[2],
				extent[3],
			]);
			if (sw && ne) {
				bounds = {
					north: ne.lat,
					south: sw.lat,
					east: ne.lng,
					west: sw.lng,
				};
			}
		}
		return {
			center: reuseLatLng(this.state.center, center),
			zoom: view.getZoom(),
			width: size[0],
			height: size[1],
			bounds,
		};
	}
	/** Project WGS84 → map container CSS pixels. */
	projectToContainer(lat, lng) {
		const map = this.mapInstance;
		if (!map?.getPixelFromCoordinate || !isFiniteNumber(lat) || !isFiniteNumber(lng)) {
			return null;
		}
		const coord = this.toMapCoord({
			lat,
			lng,
		});
		if (!coord) {
			return null;
		}
		const pixel = map.getPixelFromCoordinate(coord);
		if (!pixel) {
			return null;
		}
		return {
			x: pixel[0],
			y: pixel[1],
		};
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
				this.emit('map-openlayers:view', view);
			}
		});
	}
	toMapCoord(point) {
		const olNs = this.getOpenLayers();
		if (!olNs || !point) {
			return null;
		}
		return olNs.proj.fromLonLat([
			point.lng,
			point.lat,
		]);
	}
	fromMapCoord(coord) {
		const olNs = this.getOpenLayers();
		if (!olNs || !coord) {
			return null;
		}
		const lonLat = olNs.proj.toLonLat(coord);
		return {
			lat: lonLat[1],
			lng: lonLat[0],
		};
	}
	panTo(target) {
		const map = this.mapInstance;
		const view = map?.getView?.();
		const point = toLatLng(target);
		const coord = this.toMapCoord(point);
		if (!map || !view || !coord) {
			return false;
		}
		// Programmatic camera — cancel in-flight fit/animate so goTo wins.
		this.cameraUserOwned = false;
		this.programmaticCamera = true;
		view.cancelAnimations?.();
		view.animate({
			center: coord,
			duration: 250,
		});
		return true;
	}
	flyTo(target, zoom) {
		const map = this.mapInstance;
		const view = map?.getView?.();
		const point = toLatLng(target);
		const coord = this.toMapCoord(point);
		if (!map || !view || !coord) {
			return false;
		}
		this.cameraUserOwned = false;
		this.programmaticCamera = true;
		view.cancelAnimations?.();
		const nextZoom = isFiniteNumber(zoom) ? zoom : view.getZoom();
		view.animate({
			center: coord,
			zoom: nextZoom,
			duration: 450,
		});
		return true;
	}
	setCenter(target) {
		const point = toLatLng(target);
		if (!point) {
			return false;
		}
		this.cameraUserOwned = false;
		this.programmaticCamera = true;
		const stable = reuseLatLng(this.state.center, point);
		if (stable !== this.state.center) {
			this.state.center = stable;
		}
		const coord = this.toMapCoord(stable);
		const view = this.mapInstance?.getView?.();
		if (coord && view) {
			view.cancelAnimations?.();
			view.setCenter(coord);
		}
		return true;
	}
	setZoom(zoom) {
		if (!isFiniteNumber(zoom)) {
			return false;
		}
		this.state.zoom = zoom;
		this.mapInstance?.getView()?.setZoom(zoom);
		return true;
	}
	async bootMap() {
		const generation = (this.bootGeneration += 1);
		this.assignState({
			loading: true,
			errorMessage: '',
		});
		const result = await loadOpenLayers();
		if (generation !== this.bootGeneration) {
			return;
		}
		if (!result.ok) {
			this.assignState({
				loading: false,
				ready: false,
				errorMessage: result.message,
			});
			this.emit('map-openlayers:error', {
				message: result.message,
				errKind: result.errKind,
			});
			return;
		}
		this.olApi = result.ol;
		this.mountMapInstance(result.ol, generation);
	}
	mountMapInstance(olNs, generation) {
		const canvas = this.refs.map;
		if (!canvas) {
			this.assignState({
				loading: false,
				errorMessage: 'Map canvas ref is missing.',
			});
			return;
		}
		// A document stylesheet does not pierce this shadow root. The loader
		// adopts one constructed sheet here, after the framework sheets, and
		// invalidates once that sheet is in place.
		ensureOpenLayersStyles(this.shadowRoot, this.resizeForwarder);
		try {
			this.destroyMapInstance();
			const center = toLatLng(this.state.center) || DEFAULT_CENTER;
			const view = new olNs.View({
				center: olNs.proj.fromLonLat([
					center.lng,
					center.lat,
				]),
				zoom: Number(this.state.zoom) || 2,
				minZoom: this.state.minZoom,
				maxZoom: this.state.maxZoom,
			});
			this.view = view;
			this.vectorSource = new olNs.source.Vector();
			this.vectorLayer = new olNs.layer.Vector({
				source: this.vectorSource,
				style: this.makeDefaultStyle(olNs),
			});
			this.tileLayer = this.createTileLayer(olNs);
			const map = new olNs.Map({
				target: canvas,
				layers: [
					this.tileLayer,
					this.vectorLayer,
				],
				view,
			});
			if (generation !== this.bootGeneration) {
				map.setTarget(null);
				return;
			}
			this.mapInstance = map;
			map.on('singleclick', this.mapClickForwarder);
			map.on('moveend', this.mapMoveForwarder);
			view.on('change:center', this.mapViewForwarder);
			view.on('change:resolution', this.mapViewForwarder);
			this.assignState({
				loading: false,
				ready: true,
				errorMessage: '',
			});
			requestAnimationFrame(this.resizeForwarder);
			this.syncAllOverlays();
			this.emit('map-openlayers:ready', {
				center,
				zoom: view.getZoom(),
			});
			this.scheduleViewEmit();
		} catch (cause) {
			const message = cause?.message || String(cause);
			this.assignState({
				loading: false,
				ready: false,
				errorMessage: message,
			});
			this.emit('map-openlayers:error', {
				message,
				errKind: 'mount-error',
			});
		}
	}
	createTileLayer(olNs) {
		const url = String(this.state.tileUrl || '').trim();
		if (url) {
			return new olNs.layer.Tile({
				source: new olNs.source.XYZ({
					url,
					attributions: this.state.tileAttribution || undefined,
				}),
			});
		}
		return new olNs.layer.Tile({
			source: new olNs.source.OSM({
				attributions: this.state.tileAttribution || undefined,
			}),
		});
	}
	makeDefaultStyle(olNs) {
		return new olNs.style.Style({
			image: new olNs.style.Circle({
				radius: 7,
				fill: new olNs.style.Fill({
					color: '#3b82f6',
				}),
				stroke: new olNs.style.Stroke({
					color: '#ffffff',
					width: 2,
				}),
			}),
			stroke: new olNs.style.Stroke({
				color: '#3b82f6',
				width: 3,
			}),
			fill: new olNs.style.Fill({
				color: 'rgb(99 102 241 / 0.25)',
			}),
		});
	}
	makeActiveStyle(olNs) {
		return new olNs.style.Style({
			image: new olNs.style.Circle({
				radius: 9,
				fill: new olNs.style.Fill({
					color: '#f59e0b',
				}),
				stroke: new olNs.style.Stroke({
					color: '#ffffff',
					width: 2,
				}),
			}),
			stroke: new olNs.style.Stroke({
				color: '#f59e0b',
				width: 3,
			}),
			fill: new olNs.style.Fill({
				color: 'rgb(245 158 11 / 0.28)',
			}),
		});
	}
	onMapClick(domEvent) {
		const olNs = this.getOpenLayers();
		const map = this.mapInstance;
		if (!olNs || !map) {
			return;
		}
		const pixel = domEvent.pixel;
		let picked = null;
		map.forEachFeatureAtPixel(pixel, (feature) => {
			picked = feature;
			return true;
		});
		if (picked) {
			const id = String(picked.get('uwcId') || '');
			const item = picked.get('uwcItem');
			const index = picked.get('uwcIndex');
			if (id) {
				this.handleFeatureSelect(id, item, index);
			}
			return;
		}
		const coord = domEvent.coordinate;
		const point = this.fromMapCoord(coord);
		if (point) {
			this.emit('map-openlayers:click', point);
		}
	}
	onMapMove() {
		const map = this.mapInstance;
		const view = map?.getView();
		if (!view) {
			return;
		}
		// User drag vs programmatic goTo/flyTo — only mark user-owned for real gestures.
		if (this.programmaticCamera) {
			this.programmaticCamera = false;
		} else {
			this.cameraUserOwned = true;
		}
		const live = this.fromMapCoord(view.getCenter());
		let center = null;
		if (live) {
			center = reuseLatLng(this.state.center, live);
			if (center !== this.state.center) {
				this.state.center = center;
			}
		}
		const zoom = view.getZoom();
		if (isFiniteNumber(zoom) && zoom !== this.state.zoom) {
			this.state.zoom = zoom;
		}
		const mapView = this.getMapView();
		this.emit('map-openlayers:idle', {
			center,
			zoom,
			width: mapView?.width,
			height: mapView?.height,
			bounds: mapView?.bounds,
		});
		this.scheduleViewEmit();
	}
	handleFeatureSelect(id, item, index) {
		this.state.activeIndex = id;
		this.emit('map-openlayers:select', {
			id,
			item,
			index,
		});
		this.syncFeatureStyles();
	}
	onActiveIndexChange() {
		if (!this.mapInstance) {
			return;
		}
		this.syncFeatureStyles();
		// Standalone host: pan to selection. ui-map owns goTo and sets panOnActive=false.
		if (this.state.panOnActive === false) {
			return;
		}
		this.syncActiveSelection();
	}
	applyMapOptions() {
		const view = this.mapInstance?.getView();
		if (!view) {
			return;
		}
		view.setMinZoom(this.state.minZoom);
		view.setMaxZoom(this.state.maxZoom);
		if (this.cameraUserOwned) {
			return;
		}
		const center = toLatLng(this.state.center) || DEFAULT_CENTER;
		const coord = this.toMapCoord(center);
		const nextZoom = Number(this.state.zoom) || view.getZoom() || 2;
		const current = this.fromMapCoord(view.getCenter());
		const currentZoom = view.getZoom();
		const latDrift = current ? Math.abs(current.lat - center.lat) : 1;
		const lngDrift = current ? Math.abs(current.lng - center.lng) : 1;
		if (coord && (latDrift > 1e-9 || lngDrift > 1e-9)) {
			view.setCenter(coord);
		}
		if (nextZoom !== currentZoom) {
			view.setZoom(nextZoom);
		}
	}
	syncTileLayer() {
		const map = this.mapInstance;
		const olNs = this.getOpenLayers();
		if (!map || !olNs) {
			return;
		}
		const layers = map.getLayers();
		if (this.tileLayer) {
			layers.remove(this.tileLayer);
		}
		this.tileLayer = this.createTileLayer(olNs);
		layers.insertAt(0, this.tileLayer);
	}
	syncAllOverlays() {
		if (!this.vectorSource || !this.getOpenLayers()) {
			return;
		}
		this.vectorSource.clear(true);
		this.featureById.clear();
		this.syncMarkers();
		this.syncPolylines();
		this.syncPolygons();
		this.syncCircles();
		this.syncFeatureStyles();
		// Never re-fit while a goTo/flyTo animation is in flight.
		if (this.state.fitItems && !this.programmaticCamera) {
			this.fitItemBounds();
		}
	}
	syncMarkers() {
		const olNs = this.getOpenLayers();
		const items = Array.isArray(this.state.items) ? this.state.items : [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const position = recordPosition(item);
			if (!position) {
				continue;
			}
			const id = recordId(item, index);
			const feature = new olNs.Feature({
				geometry: new olNs.geom.Point(this.toMapCoord(position)),
			});
			feature.set('uwcId', id);
			feature.set('uwcItem', item);
			feature.set('uwcIndex', index);
			feature.set('uwcKind', 'marker');
			this.vectorSource.addFeature(feature);
			this.featureById.set(id, feature);
		}
	}
	syncPolylines() {
		const olNs = this.getOpenLayers();
		const items = Array.isArray(this.state.polylines) ? this.state.polylines : [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const id = recordId(item, index);
			const path = latLngPath(item.path || item.points);
			if (path.length < 2) {
				continue;
			}
			const coords = [];
			const pathCount = path.length;
			for (let pathIndex = 0; pathIndex < pathCount; pathIndex += 1) {
				coords.push(this.toMapCoord(path[pathIndex]));
			}
			const feature = new olNs.Feature({
				geometry: new olNs.geom.LineString(coords),
			});
			feature.set('uwcId', id);
			feature.set('uwcItem', item);
			feature.set('uwcIndex', index);
			feature.set('uwcKind', 'polyline');
			feature.setStyle(new olNs.style.Style({
				stroke: new olNs.style.Stroke({
					color: item.strokeColor || '#3b82f6',
					width: item.strokeWeight ?? 3,
				}),
			}));
			this.vectorSource.addFeature(feature);
			this.featureById.set(`line:${id}`, feature);
		}
	}
	syncPolygons() {
		const olNs = this.getOpenLayers();
		const items = Array.isArray(this.state.polygons) ? this.state.polygons : [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const id = recordId(item, index);
			const path = latLngPath(item.path || item.points || (Array.isArray(item.paths) ? item.paths[0] : null));
			if (path.length < 3) {
				continue;
			}
			const coords = [];
			const pathCount = path.length;
			for (let pathIndex = 0; pathIndex < pathCount; pathIndex += 1) {
				coords.push(this.toMapCoord(path[pathIndex]));
			}
			coords.push(coords[0]);
			const feature = new olNs.Feature({
				geometry: new olNs.geom.Polygon([coords]),
			});
			feature.set('uwcId', id);
			feature.set('uwcItem', item);
			feature.set('uwcIndex', index);
			feature.set('uwcKind', 'polygon');
			feature.setStyle(new olNs.style.Style({
				stroke: new olNs.style.Stroke({
					color: item.strokeColor || '#6366f1',
					width: item.strokeWeight ?? 2,
				}),
				fill: new olNs.style.Fill({
					color: item.fillColor ? item.fillColor : 'rgb(99 102 241 / 0.25)',
				}),
			}));
			this.vectorSource.addFeature(feature);
			this.featureById.set(`poly:${id}`, feature);
		}
	}
	syncCircles() {
		const olNs = this.getOpenLayers();
		const items = Array.isArray(this.state.circles) ? this.state.circles : [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const id = recordId(item, index);
			const center = toLatLng(item) || toLatLng(item.center);
			if (!center) {
				continue;
			}
			const radius = Number(item.radius) || 1000;
			const geometry = olNs.circular(
				olNs.proj.fromLonLat([
					center.lng,
					center.lat,
				]),
				radius,
				64
			);
			const feature = new olNs.Feature({
				geometry,
			});
			feature.set('uwcId', id);
			feature.set('uwcItem', item);
			feature.set('uwcIndex', index);
			feature.set('uwcKind', 'circle');
			feature.setStyle(new olNs.style.Style({
				stroke: new olNs.style.Stroke({
					color: item.strokeColor || '#0ea5e9',
					width: item.strokeWeight ?? 2,
				}),
				fill: new olNs.style.Fill({
					color: 'rgb(14 165 233 / 0.18)',
				}),
			}));
			this.vectorSource.addFeature(feature);
			this.featureById.set(`circle:${id}`, feature);
		}
	}
	syncFeatureStyles() {
		const olNs = this.getOpenLayers();
		if (!olNs) {
			return;
		}
		const activeId = String(this.state.activeIndex || '');
		const defaultStyle = this.makeDefaultStyle(olNs);
		const activeStyle = this.makeActiveStyle(olNs);
		for (const [
			id,
			feature,
		] of this.featureById) {
			if (feature.get('uwcKind') !== 'marker') {
				continue;
			}
			feature.setStyle(id === activeId ? activeStyle : defaultStyle);
		}
	}
	syncActiveSelection() {
		const id = String(this.state.activeIndex || '');
		if (!id) {
			return;
		}
		const feature = this.featureById.get(id);
		if (feature) {
			const geometry = feature.getGeometry();
			const coord = geometry?.getCoordinates?.();
			const point = this.fromMapCoord(coord);
			if (point) {
				this.panTo(point);
			}
			return;
		}
		const items = Array.isArray(this.state.items) ? this.state.items : [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (recordId(items[index], index) === id) {
				const position = recordPosition(items[index]);
				if (position) {
					this.panTo(position);
				}
				return;
			}
		}
	}
	fitItemBounds(padding) {
		const map = this.mapInstance;
		const source = this.vectorSource;
		const view = map?.getView?.();
		if (!map || !source || !view) {
			return false;
		}
		if (this.programmaticCamera) {
			return false;
		}
		const extent = source.getExtent();
		if (!extent || !isFiniteNumber(extent[0])) {
			return false;
		}
		const pad = isFiniteNumber(padding) ? padding : 48;
		this.programmaticCamera = true;
		view.cancelAnimations?.();
		view.fit(extent, {
			padding: [
				pad,
				pad,
				pad,
				pad,
			],
			maxZoom: 16,
			duration: 300,
		});
		return true;
	}
	onHostResize() {
		this.mapInstance?.updateSize?.();
	}
	destroyMapInstance() {
		if (this.view && this.mapViewForwarder) {
			this.view.un('change:center', this.mapViewForwarder);
			this.view.un('change:resolution', this.mapViewForwarder);
		}
		if (this.mapInstance) {
			this.mapInstance.un('singleclick', this.mapClickForwarder);
			this.mapInstance.un('moveend', this.mapMoveForwarder);
			this.mapInstance.setTarget(null);
			this.mapInstance = null;
		}
		this.view = null;
		this.vectorSource = null;
		this.vectorLayer = null;
		this.tileLayer = null;
		this.featureById.clear();
		this.syncScheduled = false;
	}
	teardownMap() {
		this.bootGeneration += 1;
		this.resizeObserver?.disconnect();
		this.resizeObserver = null;
		this.destroyMapInstance();
	}
	loadingLabel() {
		return 'Loading OpenLayers…';
	}
}
customElements.define('ui-map-openlayers', UIMapOpenLayers);
