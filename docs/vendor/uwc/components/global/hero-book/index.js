/**
 * <i0-component name="hero-book" tag="ui-hero-book" version="1.0.0">
 *
 * NAME: hero-book
 * TAG: ui-hero-book
 * CATEGORY: base>media>titles
 * TAGS: hero, book, cover, reading, author, library, detail-page
 * VERSION: 1.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-hero-book — ui-hero-section preset for a book's page: a 2/3 cover,
 * Read led by an open book, the heart, and a Finished toggle.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-hero-book
 *   .state.eyebrow=${'Novel'}
 *   .state.heading=${'The Long Orbit'}
 *   .state.text=${'A navigator counts the stars she has left.'}
 *   .state.art=${this.state.cover}
 *   .state.facts=${this.state.facts}
 *   .state.watched=${this.state.finished}
 *   @hero-section:play=${this.handleRead}
 *   @hero-section:watched=${this.handleFinished}></ui-hero-book>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // hero-section:play carries no fields. The parent opens the reader.
 * // hero-section:watched detail.data is watched, here finished. The parent writes the flag.
 * static state = {
 *   cover: '/images/long-orbit.jpg',
 *   finished: false,
 *   reading: false,
 *   facts: [
 *     {
 *       id: 'author',
 *       label: 'Katherine Johnson',
 *     },
 *     {
 *       id: 'pages',
 *       label: '312 pages',
 *     },
 *   ],
 * };
 * handleRead() {
 *   this.state.reading = true;
 * }
 * handleFinished(domEvent) {
 *   this.state.finished = domEvent.detail.data.watched;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * hero-section:play
 * hero-section:trailer
 * hero-section:favorite
 * hero-section:watched
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-hero-section
 * ui-poster
 * ui-rating
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-10-19
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIHeroSection } from 'uwc/hero-section/index.js';
/**
 * ui-hero-book — ui-hero-section configured for a book. The art, the
 * galleries, the ground and the events are ui-hero-section's. This preset
 * only sets state.
 */
export class UIHeroBook extends UIHeroSection {
	static url = import.meta.url;
	static state = {
		artRatio: '2/3',
		playLabel: 'Read',
		playIcon: 'book-open',
		watchedLabel: 'Finished',
	};
}
customElements.define('ui-hero-book', UIHeroBook);
