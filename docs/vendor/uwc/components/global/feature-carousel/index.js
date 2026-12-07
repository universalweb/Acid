/**
 * <i0-component name="feature-carousel" tag="ui-feature-carousel" version="1.0.3">
 *
 * NAME: feature-carousel
 * TAG: ui-feature-carousel
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A feature carousel. Slides cross-fade, dots show the place, and it
 * advances on its own.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-feature-carousel
 *   .state.items=${this.state.slides}
 *   .state.activeIndex=${this.state.index}
 *   @carousel:change=${this.handleChange}></ui-feature-carousel>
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
 *       eyebrow: 'New',
 *       heading: 'Fast',
 *       description: 'The quote settles in one step.',
 *       tone: 'accent',
 *     },
 *     {
 *       id: 'final',
 *       eyebrow: 'New',
 *       heading: 'Final',
 *       description: 'The day picker keeps its month.',
 *       tone: 'info',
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
export class UIFeatureCarousel extends UICarousel {
	static url = import.meta.url;
	static state = {
		transition: 'fade',
		indicators: 'dots',
		autoplay: true,
		interval: 3000,
		advanceOnClick: true,
	};
}
customElements.define('ui-feature-carousel', UIFeatureCarousel);
