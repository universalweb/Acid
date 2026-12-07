/**
 * <i0-component name="hero-episode" tag="ui-hero-episode" version="1.0.2">
 *
 * NAME: hero-episode
 * TAG: ui-hero-episode
 * CATEGORY: base>media>titles
 * TAGS: hero, episode, still, series, tv, resume, detail-page
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-hero-episode — ui-hero-section preset for an episode's page: a
 * wide 16/9 still, Play and the watched toggle, and no heart (the
 * series keeps the favorite). The still is at the xl step.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-hero-episode
 *   .state.eyebrow=${'Coin Runners · S2 E4'}
 *   .state.heading=${'The Borrowed Cape'}
 *   .state.art=${this.state.still}
 *   .state.playLabel=${'Resume'}
 *   .state.watched=${this.state.watched}
 *   @hero-section:play=${this.handlePlay}
 *   @hero-section:watched=${this.handleWatched}></ui-hero-episode>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // hero-section:play carries no fields. The parent starts playback.
 * // hero-section:watched detail.data is watched. The parent writes the flag.
 * static state = {
 *   still: '/images/borrowed-cape.jpg',
 *   watched: false,
 *   playing: false,
 * };
 * handlePlay() {
 *   this.state.playing = true;
 * }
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
 * ui-hero-show
 * ui-media-row
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIHeroSection } from 'uwc/hero-section/index.js';
/**
 * ui-hero-episode — ui-hero-section configured for an episode. The art, the
 * galleries, the ground and the events are ui-hero-section's. This preset
 * only sets state.
 */
export class UIHeroEpisode extends UIHeroSection {
	static url = import.meta.url;
	static state = {
		artRatio: '16/9',
		artSize: 'xl',
		// The series keeps the favorite. An episode is played and watched.
		favoriteLabel: '',
	};
}
customElements.define('ui-hero-episode', UIHeroEpisode);
