/**
 * <i0-component name="loading-carousel" tag="ui-loading-carousel" version="1.0.3">
 *
 * NAME: loading-carousel
 * TAG: ui-loading-carousel
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Tips that slide on their own. Bars fill across each wait, and arrows
 * step between them.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-loading-carousel
 *   .state.items=${this.state.slides}
 *   .state.activeIndex=${this.state.index}
 *   @carousel:change=${this.handleChange}></ui-loading-carousel>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // carousel:change detail.data is index.
 * static state = {
 *   index: 0,
 *   slides: [
 *     {
 *       id: 'fast',
 *       eyebrow: 'While you wait',
 *       heading: 'Fast',
 *       description: 'The quote settles in one step.',
 *     },
 *     {
 *       id: 'final',
 *       eyebrow: 'While you wait',
 *       heading: 'Final',
 *       description: 'The day picker keeps its month.',
 *     },
 *   ],
 * };
 * handleChange(domEvent) {
 *   this.state.index = domEvent.detail.data.index;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * carousel:change { index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UICarousel } from 'uwc/carousel/index.js';
export class UILoadingCarousel extends UICarousel {
	static url = import.meta.url;
	static state = {
		transition: 'slide',
		indicators: 'progress',
		autoplay: true,
		interval: 4500,
		arrows: true,
		loop: true,
	};
}
customElements.define('ui-loading-carousel', UILoadingCarousel);
