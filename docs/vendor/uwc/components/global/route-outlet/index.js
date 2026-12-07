/**
 * <i0-component name="route-outlet" tag="ui-route-outlet" version="1.0.3">
 *
 * NAME: route-outlet
 * TAG: ui-route-outlet
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Shows one view at a time, the one the current route names, and keeps
 * each view for when it comes back. It mounts exactly one cached view
 * instance from a key → class map. Explicit view wins; otherwise the
 * routerStore activeView mirror.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-route-outlet
 *   .state.views=${this.state.views}
 *   .state.fallback=${'home'}
 *   @route-outlet:change=${this.handleView}></ui-route-outlet>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // route-outlet:change detail.data is view, previous.
 * // app owns HomePage, ShopPage. Those are the app's own page classes.
 * // With no explicit view the outlet follows the router, then fallback.
 * static state = {
 *   views: {
 *     home: HomePage,
 *     shop: ShopPage,
 *   },
 *   shown: '',
 * };
 * handleView(domEvent) {
 *   this.state.shown = domEvent.detail.data.view;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * route-outlet:change { view:string, previous:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	routerStore,
	WebComponent,
} from 'uwc';
import { isString, isWebComponentClass } from 'uwc/core/utilities.js';
/**
 * Mounts exactly one cached view from a key → class map.
 * @tag ui-route-outlet
 */
export class UIRouteOutlet extends WebComponent {
	static url = import.meta.url;
	static styles = {
		routeOutlet: './index.css',
	};
	static stores = {
		router: routerStore,
	};
	static state = {
		views: null,
		view: '',
		fallback: '',
		routeView: '',
	};
	lastResolvedKey = null;
	onConnect() {
		this.observe([
			'view',
			'fallback',
			'views',
			'routeView',
		], this.announceViewChange);
		this.observeStore('router', 'activeView', this.mirrorRouteView, {
			immediate: true,
		});
		this.announceViewChange();
	}
	mirrorRouteView(next) {
		this.state.routeView = isString(next) ? next : '';
	}
	requestedViewKey() {
		return this.state.view || this.state.routeView || '';
	}
	/* A view is a component class. Any other entry is skipped for the fallback. */
	resolvedKey() {
		const views = this.state.views;
		const key = this.requestedViewKey();
		if (isWebComponentClass(views?.[key])) {
			return key;
		}
		const fallback = this.state.fallback;
		if (isWebComponentClass(views?.[fallback])) {
			return fallback;
		}
		return '';
	}
	resolvedViewClass() {
		const viewKey = this.resolvedKey();
		if (!viewKey) {
			return null;
		}
		return this.state.views[viewKey];
	}
	announceViewChange() {
		const viewKey = this.resolvedKey();
		if (viewKey === this.lastResolvedKey) {
			return;
		}
		const previous = this.lastResolvedKey ?? '';
		this.lastResolvedKey = viewKey;
		this.emit('route-outlet:change', {
			view: viewKey,
			previous,
		});
	}
	/*
	 * The template mounts the view class and keeps one instance per class, so a
	 * view that comes back keeps its state.
	 */
	render() {
		this.html`${this.resolvedViewClass}`;
	}
}
customElements.define('ui-route-outlet', UIRouteOutlet);
