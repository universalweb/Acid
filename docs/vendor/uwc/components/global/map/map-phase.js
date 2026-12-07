/*
	Shared map host: the overlay phase and the lifecycle every engine runs.
	Leaflet, Google, and OpenLayers extend this; OpenStreetMap / OpenSky
	inherit via Leaflet. Not a custom element — each host registers its own tag.
	The host boots when the lazy flag lands or at mount, tears down on
	disconnect, watches its own size, and syncs overlays at most once a frame.
	An engine supplies the work: bootMap, teardownMap, onHostResize,
	syncAllOverlays and fitItemBounds(padding).
	Template spots bind METHOD REFERENCES (hostPhase / isReady /
	isError / phaseTone / phaseLabel). A render-local `const phase =
	this.hostPhase()` bakes a string and never updates. map-phase.css is the
	chrome every host shares; an engine sheet adds its own controls and markers.
*/
import 'uwc/backdrop/index.js';
import { ResizeWatch, WebComponent } from 'uwc';
export class MapPhase extends WebComponent {
	static url = import.meta.url;
	static styles = {
		mapPhase: './map-phase.css',
	};
	resizeObserver = null;
	syncFrameTick = null;
	syncScheduled = false;
	onConnect() {
		super.onConnect();
		this.observe('loaded', this.onLoadedChange);
		this.syncFrameTick = () => {
			this.flushOverlaySync();
		};
	}
	onLoadedChange() {
		if (this.state.loaded === true && !this.mapInstance) {
			this.bootMap();
		}
	}
	onMount() {
		if (this.state.loaded === true) {
			this.bootMap();
		}
		this.attachResizeObserver();
	}
	onDisconnect() {
		this.teardownMap();
	}
	/**
	 * Fit the camera to every marker and shape.
	 * @param {number} [padding] - Pixels kept clear at each edge.
	 * @returns {boolean} False when there is no map or nothing to fit.
	 */
	fitToItems(padding) {
		return this.fitItemBounds(padding);
	}
	attachResizeObserver() {
		this.resizeObserver?.disconnect();
		this.resizeObserver = new ResizeWatch(this, 'onHostResize');
		this.resizeObserver.observe(this);
	}
	// Many state writes in one tick sync the overlays once, on the next frame.
	scheduleOverlaySync() {
		if (this.syncScheduled || !this.mapInstance) {
			return;
		}
		this.syncScheduled = true;
		requestAnimationFrame(this.syncFrameTick);
	}
	flushOverlaySync() {
		this.syncScheduled = false;
		this.syncAllOverlays();
	}
	/*
	 * Engine hooks. Each provider overrides them; a host with no engine (a phase-only
	 * subclass) keeps these, so the shared lifecycle never calls a missing method.
	 */
	bootMap() {}
	teardownMap() {}
	onHostResize() {}
	syncAllOverlays() {}
	/**
	 * Fit the camera to the items. The engine owns the math.
	 * @returns {boolean} False: there is no engine to fit.
	 */
	fitItemBounds() {
		return false;
	}
	loadingLabel() {
		return 'Loading map…';
	}
	emptyFallback() {
		return 'Map';
	}
	canvasLabel() {
		return this.state.emptyLabel || this.emptyFallback();
	}
	hostPhase() {
		if (this.state.loading) {
			return 'loading';
		}
		if (this.state.errorMessage) {
			return 'error';
		}
		if (this.state.ready) {
			return 'ready';
		}
		return 'idle';
	}
	isReady() {
		return this.hostPhase() === 'ready';
	}
	isError() {
		return this.hostPhase() === 'error';
	}
	isLoading() {
		return this.hostPhase() === 'loading';
	}
	phaseTone() {
		return this.isError() ? 'danger' : 'neutral';
	}
	phaseLabel() {
		const phase = this.hostPhase();
		if (phase === 'loading') {
			return this.loadingLabel();
		}
		if (phase === 'error') {
			return 'Map unavailable';
		}
		return this.state.emptyLabel || this.emptyFallback();
	}
	mapChrome() {
		return '';
	}
	render() {
		this.html`
			<div class="map-root" data-phase=${this.hostPhase}>
				<div #map class="map-canvas" role="application" aria-label=${this.canvasLabel}></div>
				${this.mapChrome}
				<div class="map-overlay" ?hidden=${this.isReady} ?data-interactive=${this.isError}>
					<ui-backdrop class="map-overlay-scrim" .state.open=${true} .state.contained=${true} .state.dismissable=${false}></ui-backdrop>
					<div class="map-status" data-grid data-inline data-justify-items="center" data-gap="xs" data-tone=${this.phaseTone}>
						<span class="map-status-label">${this.phaseLabel}</span>
						<span class="map-status-msg" ?hidden=${!this.state.errorMessage}>${this.state.errorMessage}</span>
					</div>
				</div>
			</div>
		`;
	}
}
