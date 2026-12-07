/**
 * <i0-component name="app-layout" tag="ui-app-layout" version="1.2.2">
 *
 * NAME: app-layout
 * TAG: ui-app-layout
 * VERSION: 1.2.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * App-tier frame on one canvas. variant is standard, sidebar or
 * floating, and an unknown value is standard. The layout sets each
 * region's edges, so no region covers another. Content is the one
 * scroll root and publishes where the page starts. An aside docks in
 * its own column at the end from asideBelow up. Sidebar, dock and bar
 * attributes are mirrored onto the host.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-app-layout .state.variant=${'sidebar'}>
 *     <ui-app-bar slot="bar">
 *       <span slot="center">App</span>
 *     </ui-app-bar>
 *     <ui-sidebar slot="sidebar" .state.kind=${'flyout'} .state.hotkey=${''}></ui-sidebar>
 *     <p>Main</p>
 *     <ui-dock slot="dock" .state.orientation=${'horizontal'}></ui-dock>
 *     <ui-status-bar slot="status"></ui-status-bar>
 *   </ui-app-layout>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * app-layout:aside-change { docked }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	isFiniteNumber, isFunction, isSlotFilled, MutationWatch, WebComponent,
} from 'uwc';
import { widthBelow } from 'uwc/core/environment/breakpoints.js';
const SIDEBAR_MIRRORED_ATTRIBUTES = [
	'open', 'data-kind', 'data-fit', 'data-density', 'data-side', 'data-variant', 'data-docked-size', 'data-brand',
];
const DOCK_MIRRORED_ATTRIBUTES = ['data-orientation', 'data-stretch'];
// The bar docks on the content's scroll; sticky chrome in the page follows its foot.
const BAR_MIRRORED_ATTRIBUTES = ['data-scrolled'];
/* Who owns the corners. The first is the default. */
const VARIANTS = [
	'standard', 'sidebar', 'floating',
];
/**
 * App-tier frame with floating chrome and a dock track.
 * @tag ui-app-layout
 */
export class UIAppLayout extends WebComponent {
	static url = import.meta.url;
	static styles = {
		appLayout: './index.css',
	};
	static state = {
		// standard · sidebar · floating (see the module header).
		variant: 'standard',
		/*
		 * The viewport bucket below which the aside leaves the frame. From it up the
		 * aside docks in its own column at the end edge; '' docks it at every width.
		 */
		asideBelow: 'xxl',
	};
	chromeObserver = null;
	get scrollRoot() {
		return this.refs.content ?? null;
	}
	onConnect() {
		this.reflectViewport();
		this.observe('variant', this.syncVariant);
		this.observe('asideBelow', this.syncAside);
		this.syncVariant();
	}
	// Ride the one viewport:change subscription reflectViewport owns: a new bucket can dock or drop the aside.
	applyViewportBucket() {
		super.applyViewportBucket();
		this.syncAside();
	}
	syncVariant() {
		this.dataset.variant = this.variantName();
		this.syncBrandHome();
	}
	variantName() {
		const variant = this.state.variant;
		return VARIANTS.includes(variant) ? variant : VARIANTS[0];
	}
	onRendered() {
		this.syncChromeRegions();
	}
	onDisconnect() {
		this.chromeObserver?.disconnect();
	}
	syncChromeRegions() {
		this.toggleAttribute('data-has-bar', isSlotFilled(this.refs.bar_slot));
		this.toggleAttribute('data-has-sidebar', isSlotFilled(this.refs.sidebar_slot));
		this.toggleAttribute('data-has-dock', isSlotFilled(this.refs.dock_slot));
		this.toggleAttribute('data-has-status', isSlotFilled(this.refs.status_slot));
		this.toggleAttribute('data-has-aside', isSlotFilled(this.refs.aside_slot));
		this.wireBarScrollRoot();
		this.armChromeObserver();
		this.mirrorChromeState();
		this.syncAside();
	}
	/*
	 * A filled aside docks from asideBelow up and leaves the frame below it. The
	 * host says which (data-aside-docked), and a change tells the page, which may
	 * show elsewhere what the aside holds while it is out.
	 */
	syncAside() {
		const docked = this.hasAttribute('data-has-aside') && !widthBelow(this.getAttribute('data-viewport-width'), this.state.asideBelow);
		if (docked === this.hasAttribute('data-aside-docked')) {
			return;
		}
		this.toggleAttribute('data-aside-docked', docked);
		this.emit('app-layout:aside-change', {
			docked,
		});
	}
	wireBarScrollRoot() {
		const slot = this.refs.bar_slot;
		if (!slot) {
			return;
		}
		const assigned = slot.assignedElements({
			flatten: true,
		});
		const count = assigned.length;
		const scrollRoot = this.scrollRoot;
		for (let index = 0; index < count; index += 1) {
			const element = assigned[index];
			if (!isFunction(element.setScrollRoot)) {
				continue;
			}
			if (element.scrollRoot === scrollRoot) {
				continue;
			}
			element.setScrollRoot(scrollRoot);
		}
	}
	armChromeObserver() {
		this.chromeObserver ??= new MutationWatch(this, 'mirrorChromeState');
		this.chromeObserver.disconnect();
		this.observeAssigned(this.refs.sidebar_slot, SIDEBAR_MIRRORED_ATTRIBUTES);
		this.observeAssigned(this.refs.dock_slot, DOCK_MIRRORED_ATTRIBUTES);
		this.observeAssigned(this.refs.bar_slot, BAR_MIRRORED_ATTRIBUTES);
	}
	observeAssigned(slot, attributeFilter) {
		if (!slot) {
			return;
		}
		const assigned = slot.assignedElements({
			flatten: true,
		});
		const count = assigned.length;
		for (let index = 0; index < count; index += 1) {
			this.chromeObserver.observe(assigned[index], {
				attributes: true,
				attributeFilter,
			});
		}
	}
	mirrorChromeState() {
		const sidebar = this.firstAssigned(this.refs.sidebar_slot);
		if (sidebar) {
			this.toggleAttribute('data-sidebar-open', sidebar.hasAttribute('open'));
			this.mirrorHostToken('data-sidebar-kind', sidebar.getAttribute('data-kind'));
			this.mirrorHostToken('data-sidebar-fit', sidebar.getAttribute('data-fit'));
			this.mirrorHostToken('data-sidebar-density', sidebar.getAttribute('data-density'));
			this.mirrorHostToken('data-sidebar-side', sidebar.getAttribute('data-side'));
			this.mirrorHostToken('data-sidebar-variant', sidebar.getAttribute('data-variant'));
			this.toggleAttribute('data-sidebar-brand', sidebar.hasAttribute('data-brand'));
			this.mirrorDockedSize(sidebar.getAttribute('data-docked-size'));
		} else {
			this.removeAttribute('data-sidebar-open');
			this.removeAttribute('data-sidebar-kind');
			this.removeAttribute('data-sidebar-fit');
			this.removeAttribute('data-sidebar-density');
			this.removeAttribute('data-sidebar-side');
			this.removeAttribute('data-sidebar-variant');
			this.removeAttribute('data-sidebar-brand');
			this.mirrorDockedSize(null);
		}
		const dock = this.firstAssigned(this.refs.dock_slot);
		if (dock) {
			this.mirrorHostToken('data-dock-orientation', dock.getAttribute('data-orientation'));
			this.toggleAttribute('data-dock-stretch', dock.hasAttribute('data-stretch'));
		} else {
			this.removeAttribute('data-dock-orientation');
			this.removeAttribute('data-dock-stretch');
		}
		this.toggleAttribute('data-bar-scrolled', this.firstAssigned(this.refs.bar_slot)?.hasAttribute('data-scrolled') === true);
		this.syncBrandHome();
	}
	/*
	 * Beside the bar (variant sidebar) a docked, open rail that shows its brand
	 * and its words holds the brand, so the bar folds its own away. When the rail
	 * closes, folds to icons or floats over the page, the bar's brand comes back
	 * where the bar's brandPosition puts it. A bar that is not a ui-app-bar
	 * ignores the attribute.
	 */
	syncBrandHome() {
		const railHoldsBrand = this.dataset.variant === 'sidebar' &&
			this.hasAttribute('data-sidebar-open') &&
			this.hasAttribute('data-sidebar-brand') &&
			this.getAttribute('data-sidebar-fit') === 'docked' &&
			this.getAttribute('data-sidebar-density') !== 'slim';
		const assigned = this.refs.bar_slot?.assignedElements({
			flatten: true,
		}) ?? [];
		const count = assigned.length;
		for (let index = 0; index < count; index += 1) {
			assigned[index].toggleAttribute('data-brand-away', railHoldsBrand);
		}
	}
	firstAssigned(slot) {
		const assigned = slot?.assignedElements({
			flatten: true,
		});
		if (!assigned || assigned.length === 0) {
			return null;
		}
		return assigned[0];
	}
	mirrorHostToken(attributeName, value) {
		if (value) {
			this.setAttribute(attributeName, value);
			return;
		}
		this.removeAttribute(attributeName);
	}
	// The room a docked rail publishes, in px, sizes the rail. Without it the rail reads the sidebar's width.
	mirrorDockedSize(value) {
		const size = Number.parseFloat(value);
		if (isFiniteNumber(size) && size > 0) {
			this.style.setProperty('--app-layout-docked-size', `${size}px`);
			return;
		}
		this.style.removeProperty('--app-layout-docked-size');
	}
	render() {
		this.html`
			<div part="frame" class="app-layout-frame" #frame data-grid>
				<div part="dock" class="app-layout-dock">
					<slot name="dock" #dock_slot @slotchange=${this.syncChromeRegions}></slot>
				</div>
				<div part="stage" class="app-layout-stage" #stage data-grid>
					<slot name="bar" #bar_slot @slotchange=${this.syncChromeRegions}></slot>
					<slot name="sidebar" #sidebar_slot @slotchange=${this.syncChromeRegions}></slot>
					<main part="content" class="app-layout-content" #content><slot></slot></main>
					<aside part="aside" class="app-layout-aside"><slot name="aside" #aside_slot @slotchange=${this.syncChromeRegions}></slot></aside>
					<slot name="status" #status_slot @slotchange=${this.syncChromeRegions}></slot>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-app-layout', UIAppLayout);
