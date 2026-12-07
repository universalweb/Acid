/**
 * <i0-component name="page-slide" tag="ui-page-slide" version="3.2.3">
 *
 * NAME: page-slide
 * TAG: ui-page-slide
 * CATEGORY: overlays>drawers
 * TAGS: page, slide, overlay, diagonal, drawer, entrance
 * VERSION: 3.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A full page that slides in over the current one and locks the page
 * behind it. It is the page preset of ui-drawer: variant page with
 * blockScroll on. The slot is the document. Every page option is the
 * drawer's: the entrances (edge, diagonal, swing, tilt, iris, rise),
 * size and the rail it leaves, the close tab, the page grab, resize,
 * and the floor plan. rise comes up from the bottom, covers the screen,
 * the tab sits inside it, and its content follows it up. floorPlan
 * opens the page with no fill, rail or tab: a compact glass bar and the
 * content over the dimmed, blurred page. A press on the open floor
 * closes a dismissable page.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-page-slide .state.heading=${'Design'} .state.side=${'end'}>
 *   <h1>Design</h1>
 * </ui-page-slide>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * import { UIPageSlide } from './index.js';
 * const host = new UIPageSlide({ heading: 'Design', side: 'end' });
 * document.body.append(host);
 * host.open();
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * drawer:open { open }
 * drawer:close { open }
 * drawer:after-close { open }
 * drawer:resize { size:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-drawer
 * ui-close-button
 * ui-backdrop
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIDrawer } from 'uwc/drawer/index.js';
/*
 * `<ui-page-slide>` — the page preset of ui-drawer: a full page that slides in
 * over the current one and locks the page behind it. The page, its entrances,
 * its size and rail, its tab and its drag come from ui-dialog through
 * ui-drawer, its edge preset. This class only keeps the variant at page.
 */
export class UIPageSlide extends UIDrawer {
	static url = import.meta.url;
	static state = {
		variant: 'page',
		blockScroll: true,
	};
	onConnect() {
		super.onConnect();
		this.observe('variant', this.keepPageVariant);
		this.keepPageVariant();
	}
	keepPageVariant() {
		if (this.state.variant !== 'page') {
			this.state.variant = 'page';
		}
	}
}
customElements.define('ui-page-slide', UIPageSlide);
