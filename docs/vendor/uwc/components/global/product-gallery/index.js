/**
 * <i0-component name="product-gallery" tag="ui-product-gallery" version="1.0.4">
 *
 * NAME: product-gallery
 * TAG: ui-product-gallery
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-product-gallery — A product's pictures on a stage, with a rail of
 * thumbnails. It is a UIGallery preset. Cover fit, dots, no lightbox /
 * toolbar / copy.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-product-gallery
 *   .state.items=${this.state.shots}
 *   .state.showThumbs=${true}
 *   @gallery:select=${this.handleSelect}></ui-product-gallery>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // gallery:select detail.data is index, item.
 * // gallery:open detail.data is index, item, and gallery:close detail.data is index.
 * // Both belong to the lightbox, which this preset leaves off.
 * // gallery:download forwards what a download produced.
 * static state = {
 *   picked: 0,
 *   shots: [
 *     {
 *       id: 'front',
 *       src: '/images/front.jpg',
 *       alt: 'Front of the case',
 *     },
 *     {
 *       id: 'side',
 *       src: '/images/side.jpg',
 *       alt: 'Side of the case',
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.index;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * gallery:select
 * gallery:open
 * gallery:close
 * gallery:download
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIGallery } from 'uwc/gallery/index.js';
export class UIProductGallery extends UIGallery {
	static url = import.meta.url;
	static styles = {
		productGallery: './index.css',
	};
	static state = {
		fit: 'cover',
		showDots: true,
		showNav: true,
		interactive: false,
		lightbox: false,
		showToolbar: false,
		showFlip: false,
		showZoom: false,
		showRotate: false,
		showDownload: false,
		showHeading: false,
		showCaption: false,
		showSubtitle: false,
		showDescription: false,
		showThumbs: true,
		layout: 'viewer',
	};
}
customElements.define('ui-product-gallery', UIProductGallery);
