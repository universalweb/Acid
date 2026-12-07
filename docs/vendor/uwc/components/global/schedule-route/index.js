/**
 * <i0-component name="schedule-route" tag="ui-schedule-route" version="1.0.3">
 *
 * NAME: schedule-route
 * TAG: ui-schedule-route
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One resource's assignments for a day, on a map, with the gap between
 * consecutive jobs. The page supplies travelTime when it has drive
 * minutes. This component asks for no key.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-schedule-route
 *   .state.resourceId=${'ada'}
 *   .state.value=${'2026-10-13'}
 *   .state.items=${this.state.stops}></ui-schedule-route>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // travelTime is the app's own lookup. Empty leaves the legs without drive minutes.
 * static state = {
 *   stops: [
 *     {
 *       id: 'a',
 *       label: 'North',
 *       resourceId: 'ada',
 *       date: '2026-10-13',
 *       start: '09:00',
 *       end: '10:00',
 *       lat: 40.7,
 *       lng: -74,
 *     },
 *     {
 *       id: 'b',
 *       label: 'South',
 *       resourceId: 'ada',
 *       date: '2026-10-13',
 *       start: '11:00',
 *       end: '12:00',
 *       lat: 40.71,
 *       lng: -74.01,
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/map-leaflet/index.js';
import {
	componentHTML,
	WebComponent,
} from 'uwc';
import { isFunction, isNumber } from 'uwc/core/utilities.js';
import {
	coordsOf,
	gapMinutes,
	markerItems,
	markTravelConflicts,
	routePolylines,
	routeStops,
} from './route.js';
/**
 * Coord-pair cache key. Distinct endpoints must not collide.
 * @param {{lat: number, lng: number}} fromPoint - Origin.
 * @param {{lat: number, lng: number}} toPoint - Destination.
 * @returns {string} Cache key.
 */
function travelCacheKey(fromPoint, toPoint) {
	return `${fromPoint.lat},${fromPoint.lng}>${toPoint.lat},${toPoint.lng}`;
}
/**
 * Settled provider answer. Non-finite → null (cacheable). Rejection throws
 * so the cache layer can retry later.
 * @param {Function} lookup - travelTime(from, to) -> Promise<minutes>.
 * @param {{lat: number, lng: number}} fromPoint - Origin.
 * @param {{lat: number, lng: number}} toPoint - Destination.
 * @returns {Promise<number|null>} Minutes, or null when the provider answered with no duration.
 */
async function minutesFromLookup(lookup, fromPoint, toPoint) {
	const minutes = await lookup(fromPoint, toPoint);
	if (isNumber(minutes) && Number.isFinite(minutes)) {
		return minutes;
	}
	return null;
}
function onTravelMiss() {
	/*
	 * loadTravel degrades per-leg. This is the fire-and-forget rejection
	 * path so an unexpected throw cannot become unhandled.
	 */
	return null;
}
export class UIScheduleRoute extends WebComponent {
	static url = import.meta.url;
	static styles = {
		scheduleRoute: './index.css',
	};
	static state = {
		items: [],
		resourceId: '',
		value: '',
		travelTime: null,
		mapItems: [],
		polylines: [],
		legs: [],
	};
	onInit() {
		this.travelGeneration = 0;
		this.travelResults = new Map();
		this.travelPending = new Map();
		this.travelLookupRef = null;
	}
	onConnect() {
		this.observe([
			'items',
			'resourceId',
			'value',
			'travelTime',
		], this.syncRoute);
		this.syncRoute();
	}
	travelLookup() {
		let lookup = null;
		if (isFunction(this.state.travelTime)) {
			lookup = this.state.travelTime;
		} else if (isFunction(this.travelTime)) {
			lookup = this.travelTime;
		}
		if (lookup !== this.travelLookupRef) {
			this.travelResults.clear();
			this.travelPending.clear();
			this.travelLookupRef = lookup;
		}
		return lookup;
	}
	/**
	 * Memoised per coord pair. In-flight lookups for the same key share one
	 * promise. Resolved number|null is cached; rejection is not.
	 * @param {Function} lookup - Injected travelTime.
	 * @param {{lat: number, lng: number}} fromPoint - Origin.
	 * @param {{lat: number, lng: number}} toPoint - Destination.
	 * @returns {Promise<number|null>|number|null} Minutes, or null when unavailable.
	 */
	minutesForLeg(lookup, fromPoint, toPoint) {
		const key = travelCacheKey(fromPoint, toPoint);
		if (this.travelResults.has(key)) {
			return this.travelResults.get(key);
		}
		const pending = this.travelPending.get(key);
		if (pending) {
			return pending;
		}
		const request = this.fetchTravel(key, lookup, fromPoint, toPoint);
		this.travelPending.set(key, request);
		return request;
	}
	/**
	 * Injected travelTime is uncheckable. A rejection degrades to null and is
	 * not cached — a transient miss must retry on the next genuine sync. A
	 * resolved non-finite value is cached: the provider answered.
	 * @param {string} key - travelCacheKey.
	 * @param {Function} lookup - Injected travelTime.
	 * @param {{lat: number, lng: number}} fromPoint - Origin.
	 * @param {{lat: number, lng: number}} toPoint - Destination.
	 * @returns {Promise<number|null>} Minutes, or null when unavailable.
	 */
	async fetchTravel(key, lookup, fromPoint, toPoint) {
		try {
			const minutes = await minutesFromLookup(lookup, fromPoint, toPoint);
			this.travelResults.set(key, minutes);
			return minutes;
		} catch {
			return null;
		} finally {
			this.travelPending.delete(key);
		}
	}
	syncRoute() {
		const stops = routeStops(this.state.items, this.state.resourceId, this.state.value);
		this.state.mapItems = markerItems(stops);
		this.state.polylines = routePolylines(stops);
		this.paintLegs(stops, []);
		this.loadTravel(stops).catch(onTravelMiss);
	}
	paintLegs(stops, travelMinutes) {
		const legs = [];
		const count = stops.length;
		for (let index = 0; index < count - 1; index += 1) {
			const fromStop = stops[index];
			const toStop = stops[index + 1];
			const travel = travelMinutes[index];
			const gap = gapMinutes(fromStop, toStop);
			let tight = false;
			if (isNumber(travel) && Number.isFinite(travel) && isNumber(gap) && travel > gap) {
				tight = true;
			}
			legs.push({
				id: `${fromStop.id || index}->${toStop.id || index + 1}`,
				label: `${fromStop.label || fromStop.id} → ${toStop.label || toStop.id}`,
				minutes: isNumber(travel) && Number.isFinite(travel) ? travel : null,
				gap,
				conflict: tight,
			});
		}
		this.state.legs = legs;
	}
	async loadTravel(stops) {
		const lookup = this.travelLookup();
		const count = stops.length;
		if (!lookup || count < 2) {
			return;
		}
		this.travelGeneration += 1;
		const generation = this.travelGeneration;
		const travelMinutes = [];
		const legCount = count - 1;
		for (let index = 0; index < legCount; index += 1) {
			travelMinutes.push(null);
		}
		for (let index = 0; index < legCount; index += 1) {
			const fromPoint = coordsOf(stops[index]);
			const toPoint = coordsOf(stops[index + 1]);
			if (!fromPoint || !toPoint) {
				continue;
			}
			travelMinutes[index] = await this.minutesForLeg(lookup, fromPoint, toPoint);
			if (generation !== this.travelGeneration || this.isDisconnected) {
				return;
			}
		}
		markTravelConflicts(stops, travelMinutes);
		this.paintLegs(stops, travelMinutes);
	}
	legRow(leg) {
		const minutesLabel = isNumber(leg.minutes) ? `${leg.minutes} min` : '—';
		return componentHTML`<div class="schedule-route-leg" data-direction="row" data-align="baseline" data-justify="between" data-gap="md" ?data-conflict=${leg.conflict}>
			<span class="schedule-route-leg-label">${leg.label}</span>
			<span class="schedule-route-leg-time">${minutesLabel}</span>
		</div>`;
	}
	hideLegs() {
		return this.state.legs.length === 0;
	}
	legsPart() {
		if (this.hideLegs()) {
			return '';
		}
		return this.htmlElement`
			<div class="schedule-route-legs" data-grid data-gap="sm">
				${this.list('legs', this.legRow)}
			</div>`;
	}
	render() {
		this.html`
			<div class="schedule-route" data-grid data-gap="md">
				<div class="schedule-route-map">
					<ui-map-leaflet
						.state.items=${this.state.mapItems}
						.state.polylines=${this.state.polylines}
						.state.fitItems=${true}
						.state.zoom=${12}></ui-map-leaflet>
				</div>
				${this.legsPart}
			</div>
		`;
	}
}
customElements.define('ui-schedule-route', UIScheduleRoute);
