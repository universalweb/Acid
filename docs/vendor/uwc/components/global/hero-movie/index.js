/**
 * <i0-component name="hero-movie" tag="ui-hero-movie" version="1.0.0">
 *
 * NAME: hero-movie
 * TAG: ui-hero-movie
 * CATEGORY: base>media>titles
 * TAGS: hero, movie, film, poster, trailer, key-art, detail-page
 * VERSION: 1.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-hero-movie — ui-hero-section preset for a film's page: a 2/3
 * poster beside the title, and Play, Trailer, the heart and the watched
 * toggle.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-hero-movie
 *   .state.eyebrow=${'Film'}
 *   .state.heading=${'Orbit Nine'}
 *   .state.text=${'A house cat in a borrowed cape crosses nine orbits.'}
 *   .state.art=${this.state.poster}
 *   .state.facts=${this.state.facts}
 *   .state.favorite=${this.state.favorite}
 *   @hero-section:play=${this.handlePlay}
 *   @hero-section:trailer=${this.handleTrailer}
 *   @hero-section:favorite=${this.handleFavorite}>
 *   <ui-badge slot="badges" .state.label=${'4K'}></ui-badge>
 * </ui-hero-movie>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // hero-section:play and hero-section:trailer carry no fields. The parent starts playback.
 * // hero-section:favorite detail.data is favorite. The parent writes the flag.
 * static state = {
 *   poster: '/images/orbit-nine.jpg',
 *   favorite: false,
 *   playing: '',
 *   facts: [
 *     {
 *       id: 'year',
 *       label: '2026',
 *     },
 *     {
 *       id: 'time',
 *       label: '1h 48m',
 *     },
 *   ],
 * };
 * handlePlay() {
 *   this.state.playing = 'film';
 * }
 * handleTrailer() {
 *   this.state.playing = 'trailer';
 * }
 * handleFavorite(domEvent) {
 *   this.state.favorite = domEvent.detail.data.favorite;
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
 * ui-hero-show
 * ui-poster
 * ui-media-row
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
 * ui-hero-movie — ui-hero-section configured for a film. The art, the
 * galleries, the ground and the events are ui-hero-section's. This preset
 * only sets state.
 */
export class UIHeroMovie extends UIHeroSection {
	static url = import.meta.url;
	static state = {
		artRatio: '2/3',
		trailerLabel: 'Trailer',
	};
}
customElements.define('ui-hero-movie', UIHeroMovie);
