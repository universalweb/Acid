/**
 * <i0-component name="app-bar" tag="ui-app-bar" version="1.4.5">
 *
 * NAME: app-bar
 * TAG: ui-app-bar
 * VERSION: 1.4.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The top bar. A fixed header with start, center, and end slots. The
 * brand sits at the start or in the center, and folds away while it
 * shows elsewhere. items draw icon buttons in the end, and the trailing
 * slot comes after them. float 'items' draws no bar: each region floats
 * as its own pill.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-app-bar .state.items=${this.state.actions}>
 *   <span slot="center">Atlas</span>
 * </ui-app-bar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   actions: [
 *     {
 *       icon: 'search',
 *       tooltip: 'Search',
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
import 'uwc/region-bar/index.js';
import 'uwc/section/index.js';
import {
	classList,
	isSlotFilled,
	ScrollDock,
	syncSlotPresence,
	WebComponent,
} from 'uwc';
import { ResizeWatch } from 'uwc/core/dom/resizeWatch.js';
import { resolveListFilter } from 'uwc/core/state/listFilter.js';
import { isCustomElementConstructor } from 'uwc/core/template/list.js';
import { isArray } from 'uwc/core/utilities.js';
import { IconButtonBase } from 'uwc/icon-button/index.js';
// The same keep-predicate the end region's filter('items', …, 'hidden') applies.
const keepShownItem = resolveListFilter('hidden');
const REST_GEOMETRY = {
	fromLeft: 0,
	fromRight: 0,
	left: 0,
	right: 0,
	start: 0,
	center: 0,
	end: 0,
};
// Rounded so a sub-pixel jitter in a measure never rewrites the geometry.
function toHundredths(value) {
	return Math.round(value * 100) / 100;
}
// A pill's box at rest: its drawn box less the merge shift it may be wearing.
function restBox(wrap, originLeft) {
	const box = wrap.getBoundingClientRect();
	const shift = Number.parseFloat(getComputedStyle(wrap).translate) || 0;
	return {
		left: box.left - originLeft - shift,
		width: box.width,
	};
}
function byLeft(first, second) {
	return first.left - second.left;
}
/*
 * `<ui-app-bar>` — the global top bar. Pure chrome: a fixed-top `<header>`
 * composing a `<ui-region-bar>` with `start` / `center` / `end` regions. The `end`
 * region also renders an `actions` config as `<ui-icon-button>`s, between the
 * `end` slot and the `trailing` slot, so an account menu can close the bar.
 * No pulldown, no gesture — that coupling is the Viat composition's concern.
 *
 * `float` (default true): inset from the edges at rest; `data-scrolled` docks
 * it flush. `float: 'items'` draws no bar: the start, center and end regions
 * each float as their own pill at the resting inset and never dock, so the
 * painted bottom stays --top-bar-offset. Once the page scrolls (`merge`,
 * default true) the pills slide together and mold into one compact bar,
 * centred and still floating, and part again at the top: `data-merged`.
 * `glass` (default true): `.glass` fill + blur on the surface that floats —
 * the bar, or each pill and the merged bar.
 * `contentWidth` (default 'full'): the regions sit in a `<ui-section>`, which
 * runs them the bar's width, or with 'measure' holds them to the page's
 * measured column (--section-measure), centred, while the bar still spans
 * the page.
 * The page bands in sections on the same measure line up with them.
 * Scroll ownership lives here via ScrollDock — callers pass a scroller
 * (`setScrollRoot`) instead of writing `data-scrolled` themselves.
 *
 * Usage:
 *   <ui-app-bar>
 *     <span slot="center">UWC</span>
 *   </ui-app-bar>
 *   appBar.setScrollRoot(stageElement); // or 'global' / 'nearest'
 */
export class UIAppBar extends WebComponent {
	static url = import.meta.url;
	static styles = {
		appBar: './index.css',
	};
	/*
	 * data-brand-away: the brand shows elsewhere, so the bar folds its own
	 * away. ui-app-layout sets it while a docked rail beside the bar holds the
	 * brand, and clears it when the rail leaves.
	 */
	static attrs = {
		'data-brand-away': false,
	};
	static state = {
		items: [],
		/*
		 * Row component for `items` — the same escape ui-toolbar carries, for
		 * the same reason: the end region is a bar of ACTIONS, and hard-coding
		 * ui-icon-button locked out any chrome built from text actions.
		 * Default unchanged, so existing callers are untouched.
		 */
		renderItem: null,
		// true floats the bar · false docks it flush · 'items' floats each region as a pill.
		float: true,
		glass: true,
		// float 'items' only: the pills mold into one compact bar, centred, while the page is scrolled. false keeps them apart.
		merge: true,
		// full runs the regions the bar's width. measure holds them to the page's measured column, centred, as a ui-section does.
		contentWidth: 'full',
		/*
		 * start or center: the region the brand slot sits in. In start it follows
		 * what start holds, so a menu button leads it; in center it leads the
		 * center slot. Anything else is start.
		 */
		brandPosition: 'start',
		// Slot assignment is not reactive state, so slotchange copies it here. Never set by hand.
		hasBrand: false,
		/*
		 * Measured, never set by hand: where the merged bar and its bridge sit
		 * (from* is the bridge at rest, spanning the pills; left and right are the
		 * merged bar's insets) and how far each pill slides to meet the others.
		 */
		mergeGeometry: REST_GEOMETRY,
	};
	scrollRoot = null;
	dock = null;
	pillWatch = null;
	onConnect() {
		super.onConnect();
		this.observe([
			'float',
			'merge',
		], this.syncChrome);
		this.observe('contentWidth', this.syncContentWidth, {
			immediate: true,
		});
		this.observe('brandPosition', this.syncBrandPosition, {
			immediate: true,
		});
		this.observe([
			'items',
			'brandPosition',
			'hasBrand',
		], this.syncRegions);
		this.observeAttr('data-brand-away', this.syncRegions);
		this.syncChrome();
	}
	// The host mirrors the regions' width, so the sheet publishes the measure they keep to.
	syncContentWidth() {
		this.dataset.contentWidth = this.sectionWidth();
	}
	// The host mirrors where the brand sits, so a center brand centres on the whole bar.
	syncBrandPosition() {
		this.dataset.brandPosition = this.brandRegion();
	}
	onRendered() {
		this.syncRegions();
		this.watchPills();
	}
	/*
	 * The nearest scroller is found again once mounted, and whenever the bar
	 * changes size: at connect, a sheet that makes an ancestor scroll may not
	 * have landed yet, and the walk would pass it for an outer scroller.
	 */
	onMount() {
		this.dock?.refresh();
	}
	onDisconnect() {
		this.detachDock();
		this.pillWatch?.disconnect();
	}
	/*
	 * The merge is measured from the pills at rest. A pill that changes size, or
	 * a bar that changes width, moves the merged layout, so both are watched.
	 */
	watchPills() {
		if (!this.refs.header) {
			return;
		}
		this.pillWatch ??= new ResizeWatch(this, 'onPillResize');
		this.pillWatch.observe(this.refs.header);
		this.pillWatch.observe(this.refs.startwrap);
		this.pillWatch.observe(this.refs.centerwrap);
		this.pillWatch.observe(this.refs.endwrap);
		this.measureMerge();
	}
	onPillResize() {
		this.dock?.refresh();
		this.measureMerge();
	}
	mergesItems() {
		return this.floatsItems() && this.state.merge !== false;
	}
	/*
	 * The shown pills, in screen order, close ranks and centre as one bar. Each
	 * slides from its place at rest to its place in that bar, and the bridge
	 * spans the pills at rest and the merged bar once they meet. Screen order
	 * makes this hold in either writing direction.
	 */
	measureMerge() {
		const header = this.refs.header;
		if (!header || !this.mergesItems()) {
			return;
		}
		const headerBox = header.getBoundingClientRect();
		const pills = [];
		const wraps = {
			start: this.refs.startwrap,
			center: this.refs.centerwrap,
			end: this.refs.endwrap,
		};
		for (const region of Object.keys(wraps)) {
			const wrap = wraps[region];
			if (wrap && !wrap.hidden) {
				pills.push({
					region,
					...restBox(wrap, headerBox.left),
				});
			}
		}
		if (pills.length === 0) {
			return;
		}
		pills.sort(byLeft);
		const lastPill = pills[pills.length - 1];
		const fromLeft = toHundredths(pills[0].left);
		const fromRight = toHundredths(headerBox.width - lastPill.left - lastPill.width);
		const mergedWidth = pills.reduce((total, pill) => {
			return total + pill.width;
		}, 0);
		/*
		 * A bar too narrow for the parts side by side has no room to close
		 * ranks: they hold their places and the bridge joins them where they are.
		 */
		const geometry = {
			...REST_GEOMETRY,
			fromLeft,
			fromRight,
			left: fromLeft,
			right: fromRight,
		};
		if (mergedWidth < headerBox.width) {
			const mergedLeft = (headerBox.width - mergedWidth) / 2;
			geometry.left = toHundredths(mergedLeft);
			geometry.right = toHundredths(headerBox.width - mergedLeft - mergedWidth);
			let cursor = mergedLeft;
			for (const pill of pills) {
				geometry[pill.region] = toHundredths(cursor - pill.left);
				cursor += pill.width;
			}
		}
		const current = this.state.mergeGeometry;
		const changed = Object.keys(geometry).some((key) => {
			return current[key] !== geometry[key];
		});
		if (changed) {
			this.state.mergeGeometry = geometry;
		}
	}
	// The measured merge, as the custom properties the sheet places the pills and the bridge with.
	mergeStyle() {
		const geometry = this.state.mergeGeometry;
		return `--app-bar-merge-from-left:${geometry.fromLeft}px;--app-bar-merge-from-right:${geometry.fromRight}px;--app-bar-merge-left:${geometry.left}px;--app-bar-merge-right:${geometry.right}px;--app-bar-merge-start-x:${geometry.start}px;--app-bar-merge-center-x:${geometry.center}px;--app-bar-merge-end-x:${geometry.end}px;`;
	}
	hideBridge() {
		return !this.mergesItems();
	}
	hidePillFaces() {
		return !this.floatsItems();
	}
	/*
	 * A region with nothing in it is hidden, so floating items never show an
	 * empty pill. The end region holds the end slot, the shown items and the
	 * trailing slot. In the bar the wrappers draw nothing, so this changes no layout.
	 */
	syncRegions() {
		if (!this.refs.endwrap) {
			return;
		}
		syncSlotPresence(this, null, this.refs.startwrap, null, isSlotFilled(this.refs.start_slot) || this.startBrandOpen());
		syncSlotPresence(this, null, this.refs.centerwrap, null, isSlotFilled(this.refs.center_slot) || this.centerBrandOpen());
		const endFilled = isSlotFilled(this.refs.end_slot) || isSlotFilled(this.refs.trailing_slot) || this.hasShownItem();
		syncSlotPresence(this, null, this.refs.endwrap, null, endFilled);
	}
	hasShownItem() {
		return isArray(this.state.items) && this.state.items.some(keepShownItem);
	}
	brandRegion() {
		return this.state.brandPosition === 'center' ? 'center' : 'start';
	}
	/*
	 * The brand fold sits in both the start and the center region. Only the one
	 * brandPosition picks names its slot brand, so the slotted brand lands there
	 * and the other fold stays empty and hidden.
	 */
	startBrandSlot() {
		return this.brandRegion() === 'start' ? 'brand' : 'brand-start';
	}
	centerBrandSlot() {
		return this.brandRegion() === 'center' ? 'brand' : 'brand-center';
	}
	syncBrandSlot() {
		const hasBrand = isSlotFilled(this.refs.brand_start_slot) || isSlotFilled(this.refs.brand_center_slot);
		if (this.state.hasBrand !== hasBrand) {
			this.state.hasBrand = hasBrand;
		}
	}
	brandShown() {
		return this.state.hasBrand === true && this.attrs['data-brand-away'] !== true;
	}
	startBrandOpen() {
		return this.brandRegion() === 'start' && this.brandShown();
	}
	centerBrandOpen() {
		return this.brandRegion() === 'center' && this.brandShown();
	}
	// A folded brand takes no focus.
	startBrandInert() {
		return !this.startBrandOpen();
	}
	centerBrandInert() {
		return !this.centerBrandOpen();
	}
	hideStartBrand() {
		return this.state.hasBrand !== true || this.brandRegion() !== 'start';
	}
	hideCenterBrand() {
		return this.state.hasBrand !== true || this.brandRegion() !== 'center';
	}
	floatsItems() {
		return this.state.float === 'items';
	}
	// The `.glass` util lands on the surface that floats: the bar, or each pill.
	barGlass() {
		return this.state.glass !== false && !this.floatsItems();
	}
	pillGlass() {
		return this.state.glass !== false && this.floatsItems();
	}
	setScrollRoot(scrollRoot) {
		this.scrollRoot = scrollRoot;
		if (this.isConnected) {
			this.attachDock();
		}
	}
	applyScrolled(scrolled) {
		this.toggleAttribute('data-scrolled', scrolled === true);
	}
	syncChrome() {
		this.dataset.float = this.floatValue();
		this.attachDock();
	}
	floatValue() {
		if (this.floatsItems()) {
			return 'items';
		}
		return this.state.float === false ? 'false' : 'true';
	}
	detachDock() {
		this.dock?.detach();
		this.dock = null;
		// A merge belongs to the dock that set it.
		this.toggleAttribute('data-merged', false);
	}
	attachDock() {
		this.detachDock();
		if (this.state.float === false) {
			this.applyScrolled(true);
			return;
		}
		/*
		 * Pills never dock. A stale data-scrolled would pull them to the edges and
		 * drop a scroll root's live offset under them. They merge instead, on an
		 * attribute of their own that nothing outside the bar reads.
		 */
		if (this.floatsItems()) {
			this.applyScrolled(false);
			if (this.mergesItems()) {
				this.dock = ScrollDock.attach(this, {
					scroller: this.scrollRoot ?? 'nearest',
					scrolledAttr: 'merged',
				});
				this.measureMerge();
			}
			return;
		}
		const scrollRoot = this.scrollRoot ?? 'nearest';
		this.dock = ScrollDock.attach(this, {
			scroller: scrollRoot,
		});
	}
	/**
	 * Row component for `items`, falling back to the icon-button default.
	 * @returns {Function} A custom element constructor.
	 */
	itemComponent() {
		if (isCustomElementConstructor(this.state.renderItem)) {
			return this.state.renderItem;
		}
		return IconButtonBase;
	}
	// The section's width for the regions. Only measure holds them to the column; anything else runs them the bar's width.
	sectionWidth() {
		return this.state.contentWidth === 'measure' ? 'measure' : 'full';
	}
	/*
	 * The bridge and the pill faces are in the DOM only under float items. The
	 * three faces stand in three regions at once, so each spot has its own
	 * literal: one literal is one cached node.
	 */
	bridgePart() {
		if (this.hideBridge()) {
			return '';
		}
		return this.htmlElement`<span class=${classList('app-bar-bridge', {
			glass: this.pillGlass,
		})} aria-hidden="true"></span>`;
	}
	startFacePart() {
		if (this.hidePillFaces()) {
			return '';
		}
		return this.htmlElement`<span class=${classList('app-bar-face', {
			glass: this.pillGlass,
		})} aria-hidden="true"></span>`;
	}
	centerFacePart() {
		if (this.hidePillFaces()) {
			return '';
		}
		return this.htmlElement`<span class=${classList('app-bar-face', {
			glass: this.pillGlass,
		})} aria-hidden="true"></span>`;
	}
	endFacePart() {
		if (this.hidePillFaces()) {
			return '';
		}
		return this.htmlElement`<span class=${classList('app-bar-face', {
			glass: this.pillGlass,
		})} aria-hidden="true"></span>`;
	}
	/*
	 * The start and center brand spans stay hidden attributes (keep:slot): each
	 * wraps the brand slot whose slotchange (syncBrandSlot) writes hasBrand, which
	 * its condition reads, and each is also a data-collapse fold.
	 */
	render() {
		this.html`
			<header #header class=${classList('app-bar', {
				glass: this.barGlass,
			})} data-direction="row" data-align="center" style=${this.mergeStyle}>
				${this.bridgePart}
				<ui-section class="app-bar-section" .state.contentWidth=${this.sectionWidth} .state.padding=${'none'}>
					<ui-region-bar class="app-bar-bar">
						<div slot="start" class="app-bar-region" #startwrap>
							${this.startFacePart}
							<slot name="start" #start_slot @slotchange=${this.syncRegions}></slot>
							<span class="app-bar-brand app-bar-brand-follows" data-collapse="inline" ?data-open=${this.startBrandOpen} ?inert=${this.startBrandInert} ?hidden=${this.hideStartBrand}>
								<span data-collapse-inner>
									<span class="app-bar-brand-body" data-direction="row" data-align="center">
										<slot name=${this.startBrandSlot} #brand_start_slot @slotchange=${this.syncBrandSlot}></slot>
									</span>
								</span>
							</span>
						</div>
						<div slot="center" class="app-bar-region" #centerwrap>
							${this.centerFacePart}
							<span class="app-bar-brand" data-collapse="inline" ?data-open=${this.centerBrandOpen} ?inert=${this.centerBrandInert} ?hidden=${this.hideCenterBrand}>
								<span data-collapse-inner>
									<span class="app-bar-brand-body" data-direction="row" data-align="center">
										<slot name=${this.centerBrandSlot} #brand_center_slot @slotchange=${this.syncBrandSlot}></slot>
									</span>
								</span>
							</span>
							<slot name="center" #center_slot @slotchange=${this.syncRegions}></slot>
						</div>
						<div slot="end" class="app-bar-end app-bar-region" data-direction="row" data-align="center" data-gap="sm" #endwrap>
							${this.endFacePart}
							<slot name="end" #end_slot @slotchange=${this.syncRegions}></slot>
							${this.filter('items', this.itemComponent(), 'hidden')}
							<slot name="trailing" #trailing_slot @slotchange=${this.syncRegions}></slot>
						</div>
					</ui-region-bar>
				</ui-section>
			</header>
		`;
	}
}
customElements.define('ui-app-bar', UIAppBar);
