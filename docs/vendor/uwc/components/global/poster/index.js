/**
 * <i0-component name="poster" tag="ui-poster" version="1.5.2">
 *
 * NAME: poster
 * TAG: ui-poster
 * VERSION: 1.5.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-poster — one captioned poster for a library shelf or a gallery. It
 * renders ui-card. A src is the art, a still that crops itself to
 * ratio. With no src the preview slot is the stage. The caption is a
 * heading, a subheading and a ui-heart-button: in the card, or with
 * layout detached, on the page under the art. Watch progress is a thin
 * rail on the foot of the stage. selected draws the accent ring.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-poster
 *   .state.heading=${'Orbit Nine'}
 *   .state.subheading=${'2026'}
 *   .state.src=${this.state.art}
 *   .state.ratio=${'2/3'}
 *   .state.progress=${this.state.progress}
 *   .state.favorite=${this.state.favorite}
 *   @poster:favorite=${this.handleFavorite}>
 *   <ui-badge slot="badges" .state.label=${'4K'}></ui-badge>
 * </ui-poster>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // poster:favorite detail.data is favorite. The poster asks; the parent writes the flag.
 * static state = {
 *   art: '/images/orbit-nine.jpg',
 *   progress: 40,
 *   favorite: false,
 * };
 * handleFavorite(domEvent) {
 *   this.state.favorite = domEvent.detail.data.favorite;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * poster:favorite
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-media-shelf
 * ui-card
 * ui-image
 * ui-aspect-ratio
 * ui-heart-button
 * ui-progress-bar
 * ui-badge
 * ui-hero-section
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/aspect-ratio/index.js';
import 'uwc/card/index.js';
import 'uwc/heart-button/index.js';
import 'uwc/image/index.js';
import 'uwc/progress/index.js';
import 'uwc/text/index.js';
import { WebComponent } from 'uwc';
import { blank } from 'uwc/core/format/text.js';
import { watchProgress } from 'uwc/core/media/watchProgress.js';
import { linkHref } from 'uwc/core/net/url.js';
import { isPlainObject } from 'uwc/core/utilities.js';
// The stage of a poster with no still and no ratio of its own.
const PREVIEW_RATIO = '4/3';
// The caption under the art, on the page, in place of the card header.
const DETACHED = 'detached';
export class UIPoster extends WebComponent {
	static url = import.meta.url;
	static styles = {
		poster: './index.css',
	};
	static state = {
		heading: '',
		subheading: '',
		src: '',
		ratio: '',
		layout: 'card',
		progress: 0,
		favorite: false,
		heart: true,
		// The heart's own options, any ui-heart-button state: variant, tone, size, circle, tooltip, icon. Its size is sm unless this names one; pressed is always favorite, and the event stays heart-button:toggle.
		heartButton: {},
		selected: false,
		// Draws the art edge around the preview slot as if it were a still.
		framed: false,
		// The poster's link. The heading is the anchor and its cover fills the poster.
		href: '',
		// The card's border takes the theme's hover colour while the pointer is over the poster or focus is inside it. A poster with art has no border; its art edge brightens instead.
		hoverBorder: false,
	};
	previewRatio() {
		if (blank(this.state.ratio)) {
			return PREVIEW_RATIO;
		}
		return this.state.ratio;
	}
	progressHidden() {
		return watchProgress(this.state.progress) === 0;
	}
	hideSubheading() {
		return blank(this.state.subheading);
	}
	// The edge and the drop belong to art: a still, or a preview the caller frames as one.
	framedArt() {
		return !blank(this.state.src) || this.state.framed === true;
	}
	// The safe href, or '' for a blank or unsafe one: then the heading is plain words.
	posterHref() {
		return linkHref(this.state.href);
	}
	// The state both hearts take: heartButton over the poster's small default, with pressed from favorite last.
	heartState() {
		return {
			size: 'sm',
			...(isPlainObject(this.state.heartButton) ? this.state.heartButton : {}),
			pressed: this.state.favorite === true,
			emitName: 'heart-button:toggle',
		};
	}
	handleFavorite(domEvent) {
		this.emit('poster:favorite', {
			favorite: domEvent.detail.data.pressed === true,
		});
	}
	/*
	 * A still crops itself to the ratio through ui-image. With no still the
	 * stage is the caller's preview, held at the ratio by ui-aspect-ratio.
	 */
	art() {
		if (blank(this.state.src)) {
			return this.htmlElement`
				<ui-aspect-ratio class="poster-preview" .state.ratio=${this.previewRatio()}>
					<slot name="preview"></slot>
				</ui-aspect-ratio>
			`;
		}
		return this.htmlElement`
			<ui-image class="poster-image" .state.src=${this.state.src} .state.alt=${''} .state.aspect=${this.state.ratio} .state.radius=${'none'}></ui-image>
		`;
	}
	/*
	 * No heading means art only: no caption and no heart in either layout. A
	 * hero uses the poster that way.
	 */
	hasCaption() {
		return !blank(this.state.heading);
	}
	hasHeart() {
		return this.state.heart !== false && this.hasCaption();
	}
	detached() {
		return this.state.layout === DETACHED;
	}
	/*
	 * The card header and the row under the art are different parents, and a
	 * literal makes one node, so each layout has its own caption and its own
	 * heart. Only one layout's pair is in the DOM at a time.
	 */
	caption() {
		if (this.detached() || !this.hasCaption()) {
			return '';
		}
		return this.htmlElement`
			<div class="poster-caption" slot="header" part="caption" data-direction="column" data-gap="2xs">
				<a class="poster-link stretched-link" data-interactive part="link" href=${this.posterHref}><ui-text class="poster-line" part="heading" .state.text=${this.state.heading} .state.weight=${'semibold'} .state.truncate=${true}></ui-text></a>
				${this.subheading}
			</div>
		`;
	}
	// The caption's line and the foot's line are different parents, and a literal makes one node: one method each.
	subheading() {
		if (this.hideSubheading()) {
			return '';
		}
		return this.htmlElement`<ui-text class="poster-line" part="subheading" .state.text=${this.state.subheading} .state.variant=${'caption'} .state.tone=${'muted'} .state.truncate=${true}></ui-text>`;
	}
	footSubheading() {
		if (this.hideSubheading()) {
			return '';
		}
		return this.htmlElement`<ui-text class="poster-line" part="subheading" .state.text=${this.state.subheading} .state.variant=${'caption'} .state.tone=${'muted'} .state.truncate=${true}></ui-text>`;
	}
	favorite() {
		if (this.detached() || !this.hasHeart()) {
			return '';
		}
		return this.htmlElement`
			<ui-heart-button slot="header-action" part="favorite" .state=${this.heartState} @heart-button:toggle=${this.handleFavorite}></ui-heart-button>
		`;
	}
	/*
	 * Detached: the card is the art alone, and the caption is plain copy on the
	 * page under it, with the heart at the end of that row.
	 */
	foot() {
		if (!this.detached() || !this.hasCaption()) {
			return '';
		}
		return this.htmlElement`
			<div class="poster-foot" data-direction="row" data-align="center" data-gap="sm">
				<div class="poster-caption" part="caption" data-direction="column" data-gap="2xs" data-flex="1">
					<a class="poster-link stretched-link" data-interactive part="link" href=${this.posterHref}><ui-text class="poster-line" part="heading" .state.text=${this.state.heading} .state.weight=${'semibold'} .state.truncate=${true}></ui-text></a>
					${this.footSubheading}
				</div>
				${this.footFavorite}
			</div>
		`;
	}
	footFavorite() {
		if (!this.hasHeart()) {
			return '';
		}
		return this.htmlElement`
			<ui-heart-button part="favorite" .state=${this.heartState} @heart-button:toggle=${this.handleFavorite}></ui-heart-button>
		`;
	}
	progressBar() {
		if (this.progressHidden()) {
			return '';
		}
		return this.htmlElement`<ui-progress-bar class="poster-progress" part="progress" .state.value=${watchProgress(this.state.progress)} .state.size=${'xs'} .state.showValue=${false}></ui-progress-bar>`;
	}
	render() {
		this.html`
			<ui-card class="poster" ?data-art=${this.framedArt} ?data-art-edge=${this.framedArt} ?data-selected=${this.state.selected === true} .state.surfaceState.border=${!this.framedArt()} .state.hoverBorder=${this.state.hoverBorder}>
				<div class="poster-stage" slot="media">
					${this.art}
					<div class="poster-badges" ?data-art-marks=${this.framedArt} data-direction="row" data-align="center" data-gap="xs" data-wrap>
						<slot name="badges"></slot>
					</div>
					${this.progressBar}
				</div>
				${this.caption}
				${this.favorite}
			</ui-card>
			${this.foot}
		`;
	}
}
customElements.define('ui-poster', UIPoster);
