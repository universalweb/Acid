/**
 * <i0-component name="app-shell" tag="app-shell" version="1.1.1">
 *
 * NAME: app-shell
 * TAG: app-shell
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The frame of an app page: it routes, follows the viewport, and keeps
 * one failing part from breaking the page. URL routing is opt-in, and
 * it holds the two page-global notice hosts.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <app-shell>
 *   <main>
 *     <button type="button" @click=${this.handleSave}>Save</button>
 *   </main>
 * </app-shell>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // notify detail.data is the notice: heading, message. The shell's inbox shows it.
 * // One shell per page, at its root. A root view that extends AppShell is that shell; a second one doubles every toast.
 * handleSave() {
 *   this.emit('notify', {
 *     heading: 'Saved',
 *     message: 'The note is saved.',
 *   });
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-18
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	defaultLogger, Router, routerStore, WebComponent,
} from 'uwc';
import { UINotification } from 'uwc/notification/index.js';
import { UIToast } from 'uwc/toast/index.js';
/*
 * `<app-shell>` — the standard primary component shell. Every page mounts one
 * (the wallet app's <app-view> extends it; preview slots its gallery into a
 * bare instance) so page-global services live in ONE place:
 *
 *   - Notice hosts: <ui-notification> is the inbox with history, fed by
 *     `notify`; the listening <ui-toast> is brief feedback, fed by
 *     `toast:notify`. A second listening ui-toast doubles every toast.
 *   - Framework error isolation: descendant `renderError` / `lifecycleError`
 *     events are preventDefault'd so emitError does not rethrow and freeze
 *     the page. The failing component still records lastFrameworkError.
 *   - Viewport reflection into globalState.
 *   - URL routing (OPT-IN): a subclass that declares `static routes` (or a
 *     `static routerConfig`) turns the shell into the app's routing host — it
 *     creates the engine, makes it Router.primary and primes the route store
 *     before first paint, starts it on mount, stops it on disconnect (which
 *     releases primary), and reflects the active view onto the
 *     host as `data-route-view` (subclass CSS keys off
 *     `:host([data-route-view='x'])`). A bare AppShell declares neither and
 *     stays fully routeless. PreviewView is the preview subclass (routes under
 *     `/`); AppView is the wallet subclass.
 *
 * The base render is a bare <slot> — blank-slate per the defaults-tier rule;
 * subclasses replace render() with their own chrome.
 */
export class AppShell extends WebComponent {
	static url = import.meta.url;
	static styles = {
		appShell: './index.css',
	};
	static routes = null;
	static routerConfig = null;
	static stores = {
		router: routerStore,
	};
	notificationPanel = null;
	toastHost = null;
	router = null;
	/*
	 * Lazily build the router from the subclass's declarative config the first
	 * time the shell connects. `static routes` is the canonical route source;
	 * `static routerConfig` carries the rest (root, interceptLinks, fallback).
	 * Neither declared → null, and the shell runs routeless.
	 */
	ensureRouter() {
		if (this.router) {
			return this.router;
		}
		const routes = this.constructor.routes;
		const routerConfig = this.constructor.routerConfig;
		if (!routes && !routerConfig) {
			return null;
		}
		const config = {
			...routerConfig,
		};
		if (routes) {
			config.routes = routes;
		}
		this.router = Router.create(config);
		return this.router;
	}
	onConnect() {
		this.reflectViewport();
		this.on('renderError', this.handleFrameworkError);
		this.on('lifecycleError', this.handleFrameworkError);
		const router = this.ensureRouter();
		if (router) {
			// The shell's router is the app's engine from the first paint, so a
			// link painted before start() builds its address through
			// Router.primary.urlFor. start() claims it too, for a router no shell owns.
			Router.primary ??= router;
			// Prime BEFORE first render so a deep link paints its target page on
			// the first paint (not after a late start). `immediate` seeds the
			// reflection from the already-published route, so start-order is moot.
			router.prime();
			this.observeStore('router', 'activeView', this.reflectRouteView, {
				immediate: true,
			});
		}
	}
	/*
	 * Reflect the active view onto the host as a `data-route-view` attribute —
	 * the enumerated-dimension decoration doctrine (a `data-*` attr, not a class
	 * token that would collide with util classes). Subclass CSS shows/hides pages
	 * via `:host([data-route-view='x'])`.
	 */
	reflectRouteView(view) {
		if (view) {
			this.dataset.routeView = view;
			return;
		}
		this.removeAttribute('data-route-view');
	}
	/*
	 * Errors bubble+composed from any descendant. preventDefault marks them
	 * handled so emitError does not rethrow raw on a microtask and take the
	 * page down. The failing component still records lastFrameworkError.
	 */
	handleFrameworkError(domEvent) {
		domEvent.preventDefault();
		defaultLogger.error('frameworkError', domEvent.detail?.data);
	}
	onMount() {
		this.delegate('notify', this.handleNotify);
		/*
		 * Pre-warm the singleton notification host so it connects and adopts its
		 * styles well ahead of any user-driven notify. The host owns its OWN popover
		 * lifecycle (see UINotification.onConnect): it sets `popover="manual"` and
		 * shows itself AFTER its styles adopt, because handleConnect awaits
		 * applyStyles before onConnect. Showing the popover here synchronously
		 * (the old code did) opened it before adoption — that one-frame UA-default
		 * centered white box was the FOUC. Mounting only, ahead of time, removes it.
		 */
		this.ensureNotificationPanel();
		this.ensureToastHost();
		// Start routing once self + all descendants have mounted (onMount gates on
		// whenMounted), so the route publishes into a tree that already exists —
		// this replaces the old hand-rolled "await both dashboards, then start".
		this.router?.start();
	}
	/*
	 * One body-appended singleton per host class. The caller writes the field
	 * so each host stays a named property, not a string-keyed slot.
	 */
	ensureBodyHost(currentHost, HostClass, initialState) {
		if (currentHost?.isConnected) {
			return currentHost;
		}
		const host = new HostClass(initialState);
		document.body.appendChild(host);
		return host;
	}
	ensureNotificationPanel() {
		this.notificationPanel = this.ensureBodyHost(this.notificationPanel, UINotification);
		return this.notificationPanel;
	}
	ensureToastHost() {
		this.toastHost = this.ensureBodyHost(this.toastHost, UIToast, {
			listen: true,
		});
		return this.toastHost;
	}
	handleNotify(domEvent) {
		this.ensureNotificationPanel().show(domEvent.detail?.data ?? {});
	}
	// Generic navigation passthrough for subclasses / composition roots.
	navigate(target, params, query) {
		return this.router ? this.router.navigate(target, params, query) : null;
	}
	onDisconnect() {
		this.notificationPanel?.remove();
		this.notificationPanel = null;
		this.toastHost?.remove();
		this.toastHost = null;
		this.router?.stop();
	}
	render() {
		this.html`<slot></slot>`;
	}
}
customElements.define('app-shell', AppShell);
