/**
 * <i0-component name="hero-profile" tag="ui-hero-profile" version="1.0.2">
 *
 * NAME: hero-profile
 * TAG: ui-hero-profile
 * CATEGORY: base>media>titles
 * TAGS: hero, profile, person, portrait, avatar, bio, header, detail-page
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-hero-profile — ui-hero-section preset for a person's page: a
 * rounded portrait, or the initials when there is no photo, and no
 * play, favorite or watched buttons. The portrait is 4/5 at the lg
 * step, and the initials come from the heading, framed in the
 * portrait's place.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-hero-profile
 *   .state.eyebrow=${'@ada'}
 *   .state.heading=${'Ada Lovelace'}
 *   .state.text=${'Analyst of the Analytical Engine. Wrote the first program.'}
 *   .state.art=${this.state.portrait}
 *   .state.facts=${this.state.facts}>
 *   <ui-badge slot="badges" .state.label=${'Admin'} .state.tone=${'info'}></ui-badge>
 *   <div data-direction="row" data-gap="sm">
 *     <ui-button .state.text=${'Edit'} .state.variant=${'outline'}></ui-button>
 *   </div>
 * </ui-hero-profile>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   portrait: '/images/robot-frien.jpg',
 *   facts: [
 *     {
 *       id: 'joined',
 *       label: 'Joined March 2020',
 *     },
 *   ],
 * };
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
 * ui-avatar
 * ui-gallery
 * ui-credit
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
 * ui-hero-profile — ui-hero-section configured for a person. The art, the
 * galleries, the ground and the events are ui-hero-section's. This preset
 * only sets state.
 */
export class UIHeroProfile extends UIHeroSection {
	static url = import.meta.url;
	static state = {
		artRatio: '4/5',
		artSize: 'lg',
		// A person with no photo keeps the layout of one with a photo.
		artFallback: 'initials',
		// A person is not played, kept or watched. The page's own actions go in the default slot.
		playLabel: '',
		favoriteLabel: '',
		watchedLabel: '',
	};
}
customElements.define('ui-hero-profile', UIHeroProfile);
