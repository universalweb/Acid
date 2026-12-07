/**
 * <i0-component name="media-row" tag="ui-media-row" version="1.0.4">
 *
 * NAME: media-row
 * TAG: ui-media-row
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-media-row — one episode or one track. It renders ui-item, so the
 * hover, the selected fill and the link are the house row. A track
 * leads with its number, which gives way to play under a pointer. An
 * episode leads with a 16/9 still that carries the watch progress. The
 * badge and the duration trail.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-media-row
 *   .state.index=${'01'}
 *   .state.heading=${'Launch Window'}
 *   .state.subheading=${'The Helmets'}
 *   .state.duration=${'3:12'}
 *   @media-row:select=${this.handleSelect}></ui-media-row>
 * <ui-media-row
 *   .state.src=${this.state.still}
 *   .state.heading=${'The Borrowed Cape'}
 *   .state.subheading=${'Season 2 · Episode 4'}
 *   .state.duration=${'42m'}
 *   .state.badge=${'4K'}
 *   .state.progress=${60}
 *   .state.active=${true}></ui-media-row>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // media-row:select detail.data is index.
 * static state = {
 *   still: '/images/cape.jpg',
 *   picked: '',
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.index;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * media-row:select
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-item
 * ui-image
 * ui-progress-bar
 * ui-badge
 * ui-hero-section
 * ui-tabs
 * ui-audio-player
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/icon/index.js';
import 'uwc/image/index.js';
import 'uwc/item/index.js';
import 'uwc/progress/index.js';
import 'uwc/text/index.js';
import { WebComponent } from 'uwc';
import { blank } from 'uwc/core/format/text.js';
import { watchProgress } from 'uwc/core/media/watchProgress.js';
import { linkHref } from 'uwc/core/net/url.js';
export class UIMediaRow extends WebComponent {
	static url = import.meta.url;
	static styles = {
		'media-row': './index.css',
	};
	static state = {
		heading: '',
		subheading: '',
		duration: '',
		index: '',
		src: '',
		progress: 0,
		active: false,
		badge: '',
		href: '',
	};
	hrefValue() {
		return linkHref(this.state.href);
	}
	progressHidden() {
		return watchProgress(this.state.progress) === 0;
	}
	// The row that is playing shows that in place of its number.
	glyphName() {
		if (this.state.active === true) {
			return 'audio-lines';
		}
		return 'play';
	}
	// A link navigates. Only a row with no href asks its owner to play it.
	handleSelect() {
		if (this.hrefValue() !== '') {
			return;
		}
		this.emit('media-row:select', {
			index: this.state.index,
		});
	}
	/*
	 * An episode leads with its still, and the watch progress runs along the
	 * foot of that still. A track leads with its number, which gives way to
	 * the play glyph under a pointer.
	 */
	lead() {
		if (!blank(this.state.src)) {
			return this.htmlElement`
				<span class="media-row-still" slot="media" part="lead">
					<ui-image .state.src=${this.state.src} .state.alt=${''} .state.aspect=${'16/9'} .state.radius=${'sm'}></ui-image>
					<span class="media-row-play" aria-hidden="true">
						<ui-icon .state.name=${'play'} .state.filled=${true} .state.size=${'sm'}></ui-icon>
					</span>
					${this.progressPart}
				</span>
			`;
		}
		if (blank(this.state.index)) {
			return '';
		}
		return this.htmlElement`
			<span class="media-row-number" slot="media" part="lead" ?data-active=${this.state.active === true}>
				<ui-text class="media-row-digits" .state.text=${this.state.index} .state.variant=${'caption'} .state.tone=${'muted'}></ui-text>
				<ui-icon class="media-row-glyph" aria-hidden="true" .state.name=${this.glyphName()} .state.filled=${this.state.active !== true} .state.size=${'sm'}></ui-icon>
			</span>
		`;
	}
	// The rail along the foot of the still is in the DOM only once the episode has started.
	progressPart() {
		if (this.progressHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-progress-bar class="media-row-progress" part="progress" .state.value=${watchProgress(this.state.progress)} .state.size=${'xs'} .state.showValue=${false}></ui-progress-bar>
		`;
	}
	// A track has no still to carry the rail, so it runs under the copy.
	rail() {
		if (!blank(this.state.src) || this.progressHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-progress-bar class="media-row-rail" part="progress" .state.value=${watchProgress(this.state.progress)} .state.size=${'xs'} .state.showValue=${false}></ui-progress-bar>
		`;
	}
	trail() {
		if (blank(this.state.badge) && blank(this.state.duration)) {
			return '';
		}
		return this.htmlElement`
			<span class="media-row-trail" slot="actions" data-direction="row" data-align="center" data-gap="sm">
				${this.badgePart}
				${this.durationPart}
			</span>
		`;
	}
	badgePart() {
		if (blank(this.state.badge)) {
			return '';
		}
		return this.htmlElement`
			<ui-badge .state.label=${this.state.badge} .state.size=${'sm'}></ui-badge>
		`;
	}
	durationPart() {
		if (blank(this.state.duration)) {
			return '';
		}
		return this.htmlElement`
			<ui-text class="media-row-duration" part="duration" .state.text=${this.state.duration} .state.variant=${'caption'} .state.tone=${'muted'}></ui-text>
		`;
	}
	render() {
		this.html`
			<ui-item class="media-row" part="row" .state.heading=${this.state.heading} .state.description=${this.state.subheading} .state.href=${this.hrefValue()} .state.interactive=${true} .state.current=${this.state.active === true} .state.size=${'sm'} @item:select=${this.handleSelect}>
				${this.lead}
				${this.rail}
				${this.trail}
			</ui-item>
		`;
	}
}
customElements.define('ui-media-row', UIMediaRow);
