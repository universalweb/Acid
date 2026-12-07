/**
 * <i0-component name="sidebar" tag="ui-sidebar" version="3.2.3">
 *
 * NAME: sidebar
 * TAG: ui-sidebar
 * VERSION: 3.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A navigation drawer beside or over the page, built on ui-drawer.
 * data-fit is docked, drawer or screen, resolved from the width ladder:
 * docked is the drawer's rail, and the other two float. The parent
 * binds the open attribute, and every open and close writes it back and
 * emits sidebar:change. The rail is a ui-nav-rail. closePlacement is
 * inside, edge, or outside, and only the drawer fit reads it.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <button type="button" @click=${this.handleOpen}>Open</button>
 * <ui-sidebar
 *   ?open=${this.state.open}
 *   .state.heading=${'Atlas'}
 *   .state.hotkey=${''}
 *   .state.showSearch=${false}
 *   @sidebar:change=${this.handleChange}>
 *   <p>Notes</p>
 * </ui-sidebar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // sidebar:change detail.data is open.
 * // open is the presence attribute. The button writes it. The event writes it back.
 * static state = {
 *   open: false,
 * };
 * handleOpen(domEvent) {
 *   this.state.open = true;
 * }
 * handleChange(domEvent) {
 *   this.state.open = domEvent.detail.data.open;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * sidebar:change { open }
 * sidebar:density { value:string }
 * drawer:open { open }
 * drawer:close { open }
 * drawer:after-close { open }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-drawer
 * ui-nav-rail
 * ui-app-layout
 * ui-nav-section
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/nav-rail/index.js';
import { logicalSide } from 'uwc/core/dom/direction.js';
import { widthBelow } from 'uwc/core/environment/breakpoints.js';
import { sizeLength } from 'uwc/dialog/edge.js';
import { canonicalPlacement } from 'uwc/dialog/page.js';
import { UIDrawer } from 'uwc/drawer/index.js';
/*
 * `<ui-sidebar>` — the drawer preset with its own policy. BUILT ON ui-drawer,
 * ui-dialog at the edge: the dialog owns the card, the scrim, Escape, the edge
 * strip, the dock and the one drag. The sidebar keeps what a drawer has no
 * idea of: the width ladder that resolves data-fit, the nav rail (a
 * ui-nav-rail that leads the drawer's body), density and its fold,
 * defaultOpen and closeOnSelect.
 *
 * The fit drives the drawer. docked is the drawer's docked rail, fixed to its
 * wall outside the top layer; drawer floats at its side; screen floats across
 * the whole width. side is the drawer's inline side, start or end, with left
 * and right as their aliases. The sidebar keeps its own words for the
 * drawer's other keys: variant plain (the drawer's flush sheet), float (the
 * drawer's panel, lifted off the wall by --sidebar-float) or attached (the
 * panel on its wall, held off the top and the bottom by
 * --sidebar-attached-gap and rounded on its open side), backdrop true or
 * false (dim or clear), and swipe, one flag for both drags: the edge strip
 * that opens and the panel drag that closes. The screen menu takes no edge
 * strip.
 *
 * The parent binds the open presence attribute. Every open and close, from a
 * method, the hotkey, sidebar:toggle, a drag, a pick, the scrim or the close,
 * writes that attribute back and emits sidebar:change { open }, and a write
 * to the attribute opens or closes the sidebar.
 *
 * Adaptivity is `this.reflectViewport()` (`data-viewport-width` on the host),
 * resolved once into `data-fit`: docked beside the content, a drawer over it,
 * or the screen menu across the whole width. The kind is declared
 * (`data-kind`, default `flyout`). The width ladder places a flyout, each step
 * a viewport bucket below which it applies: slimBelow ('' never) folds the
 * docked rail to icons, drawerBelow (md) floats it over the content, and
 * screenBelow (md) widens a labeled overlay to the screen. Every sheet and
 * every owner reads data-fit and the shown data-density, never the bucket:
 *
 *   flyout   from drawerBelow up        docked (folded below slimBelow)
 *   flyout   below drawerBelow          drawer
 *   flyout   below screenBelow          screen, or a drawer when slim
 *   full     from screenBelow up        drawer
 *   full     below screenBelow          screen, or a drawer when slim
 *   coverup  any width                  drawer
 *
 * A nav pick closes the screen menu, which covers the page it opened, and a
 * drawer unless closeOnSelect is false. A docked rail stays open.
 *
 * `defaultOpen` (opt-in) rests the sidebar open in every docked case and
 * closed in every overlaying one, re-evaluated on viewport change until the
 * reader opens or shuts that tier by hand: a toggle, sidebar:toggle or a swipe.
 */
const KINDS = new Set([
	'flyout', 'coverup', 'full',
]);
const VARIANTS = new Set([
	'plain', 'float', 'attached',
]);
export class UISidebar extends UIDrawer {
	static url = import.meta.url;
	static styles = {
		sidebar: './index.css',
	};
	static attrs = {
		open: false,
	};
	// sidebar:toggle { target } on the bus: every sidebar when it names none, else the one whose id it names.
	static toggleEvent = 'sidebar:toggle';
	static toggleTarget = 'optional';
	/*
	 * A swipe closes the open sidebar from anywhere on it but its close and
	 * the presses with a gesture of their own. The rail is mostly links, and a
	 * link keeps its tap: a press that moves past the drag's threshold
	 * swallows the click.
	 */
	static dragRefused = 'ui-close-button, input, textarea, select, [role="slider"], [role="separator"], [contenteditable]:not([contenteditable="false"]), [draggable="true"]';
	static state = {
		side: 'end',
		// One flag for both drags: the edge strip that opens and the panel drag that closes.
		swipe: true,
		closeButton: true,
		/*
		 * Where a drawer's close sits: inside (its top corner on its wall), edge
		 * (mostly past the drawer's open edge) or outside (past that edge, over
		 * the page). Off the drawer, it no longer holds the top, so the content
		 * moves up. Only the drawer fit reads it: the screen menu keeps its close
		 * inside, and a docked rail has none.
		 */
		closePlacement: 'inside',
		closeLabel: 'Close sidebar',
		// What sort of sidebar: flyout, coverup or full, placed by the width ladder. mode stays the dialog's, modal or floating.
		kind: 'flyout',
		/*
		 * The width ladder: viewport buckets (xs, sm, md, lg, xl). Below
		 * slimBelow a docked rail folds to icons, below drawerBelow it floats
		 * over the content, and below screenBelow a labeled overlay covers the
		 * screen. '' never takes that step.
		 */
		slimBelow: '',
		drawerBelow: 'md',
		screenBelow: 'md',
		// A nav pick closes a drawer so its page shows. The screen menu always closes.
		closeOnSelect: true,
		/*
		 * plain sits flush. float lifts the rail off the page, docked or as a
		 * drawer. attached keeps it on its wall, off the top and the bottom.
		 */
		variant: 'plain',
		// Rest open wherever the sidebar sits beside the content instead of over it (see applyDefaultOpen).
		defaultOpen: false,
		// A document key that toggles the sidebar. '' opts out.
		hotkey: '\\',
		density: 'full',
		heading: '',
		caption: '',
		// Top-level links for the inner ui-nav-rail, above its groups.
		items: [],
		groups: [],
		query: '',
		searchPlaceholder: 'filter…',
		showSearch: true,
		showBrand: true,
		// true draws a guide down each open group of the rail, under its icon.
		guides: false,
		showDensityToggle: true,
		showProfile: false,
		profileName: '',
		profileCaption: '',
		profileSrc: '',
		profileVariant: 'row',
		showSettings: true,
		// Internal: docked, drawer or screen, resolved by resolveFit and stamped as data-fit.
		fit: '',
		// Internal: the ladder holds a docked rail folded. A hand toggle lets go until the width crosses slimBelow again.
		folded: false,
	};
	// Which side of slimBelow the width was on, so only a crossing moves the fold.
	foldBelow = null;
	/*
	 * The tiers, docked and overlay, the reader has opened or shut by hand.
	 * defaultOpen stops steering a tier once it is here, so a resize never
	 * re-opens a rail the reader shut, and opening the drawer on a narrow page
	 * never hides the docked rail on a wide one.
	 */
	handHeld = new Set();
	// The declared kind. Any other word is flyout.
	sidebarKind() {
		const kind = this.state.kind;
		if (KINDS.has(kind)) {
			return kind;
		}
		return 'flyout';
	}
	isOverlay() {
		return (this.state.fit || this.resolveFit()) !== 'docked';
	}
	/*
	 * Where the sidebar sits, from the kind, the viewport bucket and the
	 * ladder: docked beside the content, a drawer over it, or the screen menu.
	 * A slim rail never widens to the screen: it overlays as an icon drawer.
	 */
	resolveFit() {
		const width = this.getAttribute('data-viewport-width');
		const kind = this.sidebarKind();
		if (kind === 'flyout' && !widthBelow(width, this.state.drawerBelow)) {
			return 'docked';
		}
		if (kind !== 'coverup' && this.state.density !== 'slim' && widthBelow(width, this.state.screenBelow)) {
			return 'screen';
		}
		return 'drawer';
	}
	/*
	 * The density the rail shows: the ladder's fold while it holds a docked
	 * rail, else the reader's own. state.density stays the reader's choice.
	 */
	shownDensity() {
		if (this.state.folded === true && this.state.fit === 'docked') {
			return 'slim';
		}
		return this.state.density === 'slim' ? 'slim' : 'full';
	}
	/*
	 * Only a crossing of slimBelow moves the fold, so a reader who expanded the
	 * folded rail by hand keeps it expanded until the width crosses again.
	 */
	applyFold() {
		const below = widthBelow(this.getAttribute('data-viewport-width'), this.state.slimBelow);
		if (below === this.foldBelow) {
			return;
		}
		this.foldBelow = below;
		if (this.state.folded !== below) {
			this.state.folded = below;
		}
	}
	/*
	 * Resolve the fit and stamp it with the shown density on the host, where
	 * this sheet, ui-app-layout and a page read them, and hand it to the drawer.
	 */
	applyFit() {
		const fit = this.resolveFit();
		if (this.state.fit !== fit) {
			this.state.fit = fit;
		}
		this.dataset.fit = fit;
		this.dataset.density = this.shownDensity();
		this.syncFitDrawer();
	}
	/*
	 * The fit drives the drawer: docked is its rail, and the drawer and the
	 * screen fits float. swipe is both drags, and the screen menu, which
	 * covers the screen, takes no edge strip.
	 */
	syncFitDrawer() {
		const fit = this.state.fit || this.resolveFit();
		const docked = fit === 'docked';
		if (this.state.docked !== docked) {
			this.state.docked = docked;
		}
		const swipe = this.state.swipe === true;
		const swipeToOpen = swipe && fit !== 'screen';
		if (this.state.swipeToOpen !== swipeToOpen) {
			this.state.swipeToOpen = swipeToOpen;
		}
		if (this.state.dragToClose !== swipe) {
			this.state.dragToClose = swipe;
		}
	}
	// closeButton is the drawer's showClose: the disc on the panel.
	syncCloseButton() {
		const shown = this.state.closeButton !== false;
		if (this.state.showClose !== shown) {
			this.state.showClose = shown;
		}
	}
	holdByHand() {
		this.handHeld.add(this.isOverlay() ? 'overlay' : 'docked');
	}
	// The reader's toggle: a call, the hotkey or a top-bar button.
	toggle() {
		this.holdByHand();
		super.toggle();
	}
	openSidebar() {
		this.open();
	}
	// sidebar:toggle is the reader's hand too, when it names this sidebar.
	handleToggleMessage(domEvent) {
		if (this.messageNamesThis(domEvent.detail?.data?.target)) {
			this.holdByHand();
		}
		super.handleToggleMessage(domEvent);
	}
	// A swipe the reader lets go opens or shuts the sidebar by hand.
	settlePanelDrag(shouldOpen) {
		this.holdByHand();
		super.settlePanelDrag(shouldOpen);
	}
	/*
	 * `defaultOpen`: rest OPEN wherever the drawer docks beside the content rather
	 * than covering it, which is exactly `!isOverlay()` (data-fit docked).
	 * Re-evaluated from applyViewportBucket, so shrinking into an overlay tier
	 * retracts the rail instead of stranding a drawer over the page, until the
	 * reader opens or shuts that tier by hand.
	 */
	applyDefaultOpen() {
		if (this.state.defaultOpen !== true) {
			return;
		}
		const overlay = this.isOverlay();
		if (this.handHeld.has(overlay ? 'overlay' : 'docked')) {
			return;
		}
		if (overlay) {
			this.close();
			return;
		}
		this.open();
	}
	/*
	 * Every open and close, whoever made it, writes the open attribute the
	 * parent binds and reports it as sidebar:change.
	 */
	reportOpen() {
		const isOpen = this.state.open === true;
		this.attrs.open = isOpen;
		this.emit('sidebar:change', {
			open: isOpen,
		});
	}
	// The parent wrote the open attribute: the sidebar opens or closes to match.
	followOpenAttribute() {
		const asked = this.attrs.open === true;
		if (asked === (this.state.open === true)) {
			return;
		}
		if (asked) {
			this.open();
			return;
		}
		this.close();
	}
	/*
	 * The connect may have opened the rail by default before these observers
	 * listened, and an attribute a parent set before the connect notifies
	 * nothing. Either way the two settle here.
	 */
	settleOpenAtConnect() {
		if (this.attrs.open === true && this.state.open !== true) {
			this.open();
			return;
		}
		if (this.state.open === true && this.attrs.open !== true) {
			this.reportOpen();
		}
	}
	/*
	 * reflectViewport's first run lands before these observers listen;
	 * settleOpenAtConnect catches what it opened.
	 */
	onConnect() {
		super.onConnect();
		this.reflectViewport();
		this.observe('closePlacement', this.coerceClose);
		this.coerceClose();
		this.observe([
			'kind',
			'density',
			'drawerBelow',
			'screenBelow',
			'folded',
		], this.applyKind);
		this.observe('slimBelow', this.handleSlimBelowChange);
		this.observe('swipe', this.syncFitDrawer);
		this.observe('closeButton', this.syncCloseButton);
		this.observe('open', this.reportOpen);
		this.observeAttr('open', this.followOpenAttribute);
		this.observe([
			'showBrand',
			'heading',
		], this.syncBrandAttr);
		this.syncCloseButton();
		this.syncBrandAttr();
		this.applyKind();
		this.settleOpenAtConnect();
	}
	/*
	 * data-brand marks a rail that shows its brand row: the rail draws one only
	 * with showBrand and a heading. ui-app-layout mirrors it, so the bar beside
	 * a docked rail hands its own brand over to the rail.
	 */
	syncBrandAttr() {
		this.toggleAttribute('data-brand', this.state.showBrand === true && Boolean(this.state.heading));
	}
	/*
	 * Ride the ONE viewport:change subscription reflectViewport owns rather
	 * than registering a second listener for the same signal.
	 * data-viewport-width is written by super first, so isOverlay() reads the
	 * new bucket.
	 */
	applyViewportBucket() {
		super.applyViewportBucket();
		this.applyFold();
		this.applyFit();
		this.applyDefaultOpen();
	}
	// A new slimBelow re-reads the side of it the width is on.
	handleSlimBelowChange() {
		this.foldBelow = null;
		this.applyFold();
		this.applyKind();
	}
	/*
	 * A pick shows its page. The screen menu covers that page, so it always
	 * closes. A drawer closes unless closeOnSelect is false. A docked rail stays.
	 */
	handleNavSelect() {
		const fit = this.state.fit;
		if (fit === 'screen' || (fit === 'drawer' && this.state.closeOnSelect !== false)) {
			this.close();
		}
	}
	// The declared kind on the host, where CSS and ui-app-layout read it, then the fit it resolves.
	applyKind() {
		this.dataset.kind = this.sidebarKind();
		this.applyFit();
	}
	/*
	 * The host keeps the sidebar's side, start or end, which ui-app-layout
	 * mirrors. left and right read as start and end, so right to left flips
	 * them with the script. Any other word is end: a sidebar hangs from an
	 * inline edge.
	 */
	syncSideAttr(side) {
		const next = logicalSide(side) === 'start' ? 'start' : 'end';
		this.dataset.side = next;
		if (next !== this.state.side) {
			this.state.side = next;
		}
	}
	/*
	 * The host keeps the sidebar's own look, plain, float or attached. plain is
	 * the dialog's flush sheet. float and attached are none of the dialog's edge
	 * looks, so the card wears its panel, and the dialog's style fills every
	 * look (glass by default). This sheet keeps only what no dialog token
	 * carries: the gaps, which follow the fit and the side and which
	 * ui-app-layout reads through --sidebar-float, attached's corners, one per
	 * logical corner, and the lift.
	 */
	syncVariantAttr(variant) {
		const next = VARIANTS.has(variant) ? variant : 'plain';
		this.dataset.variant = next;
		if (next !== this.state.variant) {
			this.state.variant = next;
		}
	}
	// An unknown placement reads inside, the sidebar's own. The dialog reads it outside, a page tab's.
	coerceClose() {
		if (canonicalPlacement(this.state.closePlacement) !== this.state.closePlacement) {
			this.state.closePlacement = 'inside';
		}
	}
	// The rail is the sidebar's head, so the drawer draws no head of its own, and the close is its disc.
	hideHead() {
		return true;
	}
	/*
	 * A docked rail at its own width tells the page nothing: ui-app-layout reads
	 * --sidebar-rail-width and --sidebar-rail-slim and moves its inset on the
	 * fold's clock, where a size measured every frame of the fold would chase
	 * it. A rail the reader resized publishes its size.
	 */
	dockedSize() {
		if (sizeLength(this.state.size) === null) {
			return 0;
		}
		return super.dockedSize();
	}
	/*
	 * The screen menu reaches across the whole width, whatever size the reader
	 * gave the rail or the drawer, and that size comes back with the next fit.
	 */
	edgeSize() {
		const size = super.edgeSize();
		return this.state.fit === 'screen' ? '100%' : size;
	}
	hideNav() {
		return !(this.state.groups?.length) && !(this.state.items?.length) && !this.state.heading;
	}
	// A hand toggle is the reader's choice, so it also lets go of the ladder's fold.
	handleNavDensity(domEvent) {
		const value = domEvent.detail?.data?.value;
		if (value !== 'slim' && value !== 'full') {
			return;
		}
		if (this.state.folded === true) {
			this.state.folded = false;
		}
		if (this.state.density !== value) {
			this.state.density = value;
		}
		this.applyFit();
		this.emit('sidebar:density', {
			value,
		});
	}
	/*
	 * The rail leads the drawer's body, above the default slot. An element
	 * slotted as brand on the sidebar reaches the rail's brand slot.
	 */
	bodyContent() {
		return this.htmlElement`<ui-nav-rail ?hidden=${this.hideNav}
			.state.heading=${this.state.heading}
			.state.caption=${this.state.caption}
			.state.items=${this.state.items}
			.state.groups=${this.state.groups}
			.state.query=${this.state.query}
			.state.searchPlaceholder=${this.state.searchPlaceholder}
			.state.showSearch=${this.state.showSearch}
			.state.showBrand=${this.state.showBrand}
			.state.guides=${this.state.guides}
			.state.density=${this.shownDensity}
			.state.showDensityToggle=${this.state.showDensityToggle}
			.state.showProfile=${this.state.showProfile}
			.state.profileName=${this.state.profileName}
			.state.profileCaption=${this.state.profileCaption}
			.state.profileSrc=${this.state.profileSrc}
			.state.profileVariant=${this.state.profileVariant}
			.state.showSettings=${this.state.showSettings}
			@nav-rail:select=${this.handleNavSelect}
			@nav-rail:density=${this.handleNavDensity}>
			<slot name="brand" slot="brand"></slot>
		</ui-nav-rail>`;
	}
}
customElements.define('ui-sidebar', UISidebar);
