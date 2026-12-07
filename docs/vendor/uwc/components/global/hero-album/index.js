/**
 * <i0-component name="hero-album" tag="ui-hero-album" version="1.0.2">
 *
 * NAME: hero-album
 * TAG: ui-hero-album
 * CATEGORY: base>media>titles
 * TAGS: hero, album, music, cover, artist, tracks, detail-page
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-hero-album — ui-hero-section preset for an album's page: a square
 * cover, Play and the heart, and no watched toggle. The cover is 1/1 at
 * the lg step.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-hero-album
 *   .state.eyebrow=${'Album'}
 *   .state.heading=${'Low Gravity'}
 *   .state.art=${this.state.cover}
 *   .state.facts=${this.state.facts}
 *   .state.favorite=${this.state.favorite}
 *   @hero-section:play=${this.handlePlay}
 *   @hero-section:favorite=${this.handleFavorite}>
 *   <ui-badge slot="badges" .state.label=${'Lossless'}></ui-badge>
 * </ui-hero-album>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // hero-section:play carries no fields. The parent starts the first track.
 * // hero-section:favorite detail.data is favorite. The parent writes the flag.
 * static state = {
 *   cover: '/images/low-gravity.jpg',
 *   favorite: false,
 *   playing: false,
 *   facts: [
 *     {
 *       id: 'artist',
 *       label: 'The Helmets',
 *     },
 *     {
 *       id: 'tracks',
 *       label: '11 tracks',
 *     },
 *   ],
 * };
 * handlePlay() {
 *   this.state.playing = true;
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
 * ui-audio-player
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
 * ui-hero-album — ui-hero-section configured for an album. The art, the
 * galleries, the ground and the events are ui-hero-section's. This preset
 * only sets state.
 */
export class UIHeroAlbum extends UIHeroSection {
	static url = import.meta.url;
	static state = {
		artRatio: '1/1',
		artSize: 'lg',
		// An album is played and kept, not watched.
		watchedLabel: '',
	};
}
customElements.define('ui-hero-album', UIHeroAlbum);
