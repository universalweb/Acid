/**
 * <i0-component name="hero-game" tag="ui-hero-game" version="1.0.0">
 *
 * NAME: hero-game
 * TAG: ui-hero-game
 * CATEGORY: base>media>titles
 * TAGS: hero, game, video-game, box-art, trailer, key-art, detail-page
 * VERSION: 1.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-hero-game — ui-hero-section preset for a game's page: 3/4 box art,
 * Play led by a gamepad, Trailer, the heart, and a Completed toggle.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-hero-game
 *   .state.eyebrow=${'Game'}
 *   .state.heading=${'Toll Road'}
 *   .state.art=${this.state.box}
 *   .state.backdrops=${this.state.screens}
 *   .state.facts=${this.state.facts}
 *   .state.watched=${this.state.completed}
 *   @hero-section:play=${this.handlePlay}
 *   @hero-section:watched=${this.handleCompleted}>
 *   <ui-badge slot="badges" .state.label=${'Co-op'}></ui-badge>
 * </ui-hero-game>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // hero-section:play carries no fields. The parent starts the game.
 * // hero-section:watched detail.data is watched, here completed. The parent writes the flag.
 * static state = {
 *   box: '/images/toll-road.jpg',
 *   screens: [
 *     '/images/toll-road-1.jpg',
 *     '/images/toll-road-2.jpg',
 *   ],
 *   completed: false,
 *   playing: false,
 *   facts: [
 *     {
 *       id: 'year',
 *       label: '2025',
 *     },
 *     {
 *       id: 'players',
 *       label: '1–4 players',
 *     },
 *   ],
 * };
 * handlePlay() {
 *   this.state.playing = true;
 * }
 * handleCompleted(domEvent) {
 *   this.state.completed = domEvent.detail.data.watched;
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
 * ui-gallery
 * ui-carousel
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
 * ui-hero-game — ui-hero-section configured for a game. The art, the
 * galleries, the ground and the events are ui-hero-section's. This preset
 * only sets state.
 */
export class UIHeroGame extends UIHeroSection {
	static url = import.meta.url;
	static state = {
		// Box art.
		artRatio: '3/4',
		playIcon: 'gamepad-2',
		trailerLabel: 'Trailer',
		watchedLabel: 'Completed',
	};
}
customElements.define('ui-hero-game', UIHeroGame);
