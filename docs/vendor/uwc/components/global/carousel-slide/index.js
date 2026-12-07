/**
 * <i0-component name="carousel-slide" tag="ui-carousel-slide" version="1.0.4">
 *
 * NAME: carousel-slide
 * TAG: ui-carousel-slide
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One slide of a carousel: an eyebrow, a heading, a description, and an
 * optional image. The carousel holds it and marks the visible slide.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-carousel
 *   .state.items=${this.state.slides}
 *   .state.activeIndex=${this.state.index}
 *   @carousel:change=${this.handleChange}></ui-carousel>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // carousel:change detail.data is index.
 * // The carousel holds each slide and stamps active.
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
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-01
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
export class UICarouselSlide extends WebComponent {
	static url = import.meta.url;
	static styles = {
		carouselSlide: './index.css',
	};
	static state = {
		id: '',
		eyebrow: '',
		heading: '',
		description: '',
		image: '',
		tone: 'accent',
		active: false,
	};
	onConnect() {
		// Reflect active to the host so the parent's transition CSS can target it
		// (the parent owns slide-vs-fade layout; the host is the positioned item).
		this.observe('active', () => {
			this.toggleAttribute('data-active', Boolean(this.state.active));
		}, {
			immediate: true,
		});
	}
	/* The picture, or the tone wash when there is none; the two never stand together, so each is its own literal at the one spot. */
	mediaPart() {
		if (this.state.image) {
			return this.htmlElement`<img class="slide-image" src=${this.state.image} alt="" loading="lazy" draggable="false">`;
		}
		return this.htmlElement`<span class="slide-media" aria-hidden="true"></span>`;
	}
	// Each text line is in the DOM only while it has words (?detached).
	render() {
		this.html`
			<article class="slide" data-direction="column" data-justify="end" data-tone=${this.state.tone}>
				${this.mediaPart}
				<span class="slide-body" data-direction="column" data-gap="2xs">
					<span class="slide-eyebrow" ?detached=${!this.state.eyebrow}>${this.state.eyebrow}</span>
					<span class="slide-heading" ?detached=${!this.state.heading}>${this.state.heading}</span>
					<span class="slide-description" ?detached=${!this.state.description}>${this.state.description}</span>
				</span>
			</article>
		`;
	}
}
customElements.define('ui-carousel-slide', UICarouselSlide);
