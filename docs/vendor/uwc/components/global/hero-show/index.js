/**
 * <i0-component name="hero-show" tag="ui-hero-show" version="1.0.0">
 *
 * NAME: hero-show
 * TAG: ui-hero-show
 * CATEGORY: base>media>titles
 * TAGS: hero, show, series, tv, poster, trailer, key-art, detail-page
 * VERSION: 1.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-hero-show — ui-hero-section preset for a series' page: a 2/3
 * poster beside the title, and Play, Trailer, the heart and the watched
 * toggle.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-hero-show
 *   .state.eyebrow=${'Series'}
 *   .state.heading=${'Coin Runners'}
 *   .state.art=${this.state.poster}
 *   .state.backgroundImage=${this.state.keyArt}
 *   .state.facts=${this.state.facts}
 *   .state.playLabel=${'Resume S2 E4'}
 *   .state.watched=${this.state.watched}
 *   @hero-section:watched=${this.handleWatched}>
 *   <ui-credit .state.name=${'Ada Lovelace'} .state.secondary=${'Created by'}></ui-credit>
 * </ui-hero-show>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // hero-section:watched detail.data is watched. The parent writes the flag.
 * static state = {
 *   poster: '/images/coin-runners.jpg',
 *   keyArt: '/images/coin-runners-wide.jpg',
 *   watched: false,
 *   facts: [
 *     {
 *       id: 'seasons',
 *       label: '2 seasons',
 *     },
 *     {
 *       id: 'episodes',
 *       label: '16 episodes',
 *     },
 *   ],
 * };
 * handleWatched(domEvent) {
 *   this.state.watched = domEvent.detail.data.watched;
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
 * ui-hero-episode
 * ui-hero-movie
 * ui-media-row
 * ui-tabs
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
 * ui-hero-show — ui-hero-section configured for a series. The art, the
 * galleries, the ground and the events are ui-hero-section's. This preset
 * only sets state.
 */
export class UIHeroShow extends UIHeroSection {
	static url = import.meta.url;
	// The same keys as ui-hero-movie today. The tag names the work, so each can change alone.
	static state = {
		artRatio: '2/3',
		trailerLabel: 'Trailer',
	};
}
customElements.define('ui-hero-show', UIHeroShow);
