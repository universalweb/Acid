/**
 * <i0-component name="card" tag="ui-card" version="1.4.7">
 *
 * NAME: card
 * TAG: ui-card
 * VERSION: 1.4.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-card — A content card: a media banner, a header with an avatar and
 * a heading, a body, and a row of actions. The header also carries a
 * subheading and a trailing action, and the card is composed on
 * ui-surface for tone, elevation, border and radius.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-card .state.heading=${'North'} .state.subheading=${'Ridge'}>
 *   <p>A quiet trail.</p>
 * </ui-card>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/gallery/index.js';
import 'uwc/surface/index.js';
import {
	isSlotFilled,
	syncSlotPresence,
	WebComponent,
} from 'uwc';
import { linkHref } from 'uwc/core/net/url.js';
import { isArray, isString } from 'uwc/core/utilities.js';
export class UICard extends WebComponent {
	static url = import.meta.url;
	static styles = {
		card: './index.css',
	};
	static state = {
		heading: '',
		subheading: '',
		// The whole card's link. The heading is the anchor and its cover fills the card.
		href: '',
		interactive: false,
		// The border takes the theme's hover colour while the pointer is over the card or focus is inside it.
		// A linked card always has it, in the link colour.
		hoverBorder: false,
		// row: avatar, titles and action on one line. stacked: avatar and action
		// on the first line, the titles full width below them.
		headerLayout: 'row',
		// True while the avatar, header-action or header slot holds content.
		// Written by syncSlotFlags so the header's one visibility spot sees slots.
		headerSlotted: false,
		// True while the header slot holds content, which replaces the text heading
		// and the link it carries. Written by syncSlotFlags.
		headingReplaced: false,
		// Child-state for the composed <ui-surface>; consumers can override any key.
		// Padding is `none` — each card region owns its own padding so media bleeds
		// edge-to-edge while text regions stay inset.
		// { src, alt? }. When set, the media region is a ui-gallery with the shared lightbox.
		images: [],
		/*
		 * One picture over the card. It covers the media region at its own
		 * shape, cropped from the centre, and takes --card-image-aspect where the
		 * region has no height of its own. imageAlt names it; '' is decorative.
		 */
		image: '',
		imageAlt: '',
		slideshow: false,
		surfaceState: {
			tone: 'panel',
			padding: 'none',
			radius: 'lg',
			border: true,
			elevation: '1',
		},
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'image',
			'images',
		], this.syncSlotFlags);
	}
	onRendered() {
		this.syncSlotFlags();
	}
	/*
	 * Optional regions collapse when the named slot is empty. Presence is the
	 * flattened assignment, so a composite that forwards its own slot into one
	 * of these counts only what reaches it, not the forwarding <slot>.
	 */
	syncSlotFlags() {
		syncSlotPresence(this, this.refs.media_slot, this.refs.mediawrap, null, isSlotFilled(this.refs.media_slot) || this.ownsMedia());
		const avatar = syncSlotPresence(this, this.refs.avatar_slot, this.refs.avatarwrap, null);
		const action = syncSlotPresence(this, this.refs.header_action_slot, this.refs.headeractionwrap, null);
		syncSlotPresence(this, this.refs.body_slot, this.refs.bodywrap, null);
		syncSlotPresence(this, this.refs.actions_slot, this.refs.actionswrap, null);
		const replaced = this.headerSlotFilled();
		const slotted = avatar || action || replaced;
		if (this.state.headerSlotted !== slotted) {
			this.state.headerSlotted = slotted;
		}
		if (this.state.headingReplaced !== replaced) {
			this.state.headingReplaced = replaced;
		}
	}
	// The card's own picture or gallery fills the media region with nothing slotted.
	ownsMedia() {
		return this.coverSource() !== '' || (isArray(this.state.images) && this.state.images.length > 0);
	}
	coverSource() {
		return isString(this.state.image) ? this.state.image : '';
	}
	coverImage() {
		if (this.coverSource() === '') {
			return '';
		}
		return this.htmlElement`<img class="card-image" part="image" src=${this.state.image} alt=${this.state.imageAlt} loading="lazy" decoding="async">`;
	}
	// The header slot's fallback is the text titles, which never count as filled.
	headerSlotFilled() {
		return isSlotFilled(this.refs.header_slot);
	}
	/*
	 * The header stays a hidden attribute (keep:slot): it wraps the avatar,
	 * header and header-action slots, and their slotchange writes the flags this
	 * condition reads, so an absent header could never return.
	 */
	headerHidden() {
		return !this.state.heading && !this.state.subheading && !this.state.headerSlotted;
	}
	/*
	 * The card's link target. The text heading is the card's only anchor, so this
	 * is the safe href only while that heading shows; a blank or unsafe href, no
	 * heading, or a header slot that replaces it gives '' and a plain card.
	 */
	cardHref() {
		if (!this.state.heading || this.state.headingReplaced) {
			return '';
		}
		return linkHref(this.state.href);
	}
	// A linked card wears the surface's interactive look: the pointer and the hover lift.
	surfaceInteractive() {
		return this.state.interactive === true || this.cardHref() !== '';
	}
	surfaceHoverBorder() {
		return this.state.hoverBorder === true || this.cardHref() !== '';
	}
	imageGallery() {
		const images = this.state.images;
		if (!isArray(images) || images.length === 0) {
			return '';
		}
		return this.htmlElement`<ui-gallery class="card-gallery" .state.items=${images} .state.lightbox=${true} .state.slideshow=${this.state.slideshow === true}></ui-gallery>`;
	}
	// The text heading is in the DOM only while there is one; it is the fallback of the header slot.
	headingPart() {
		if (!this.state.heading) {
			return '';
		}
		return this.htmlElement`<h3 class="card-heading"><a class="card-link stretched-link" data-interactive href=${this.cardHref}>${this.state.heading}</a></h3>`;
	}
	render() {
		this.html`
			<ui-surface .state=${this.state.surfaceState} .state.interactive=${this.surfaceInteractive} .state.hoverBorder=${this.surfaceHoverBorder}>
				<article class="card" data-direction="column" ?data-interactive=${this.state.interactive}>
					<div class="card-media" part="media" #mediawrap>${this.coverImage}${this.imageGallery}<slot name="media" #media_slot @slotchange=${this.syncSlotFlags}></slot></div>
					<header class="card-header" part="header" data-direction="row" data-align="start" data-column-gap="md" data-row-gap="sm" data-layout=${this.state.headerLayout === 'stacked' ? 'stacked' : 'row'} ?hidden=${this.headerHidden}>
						<div class="card-avatar" #avatarwrap><slot name="avatar" #avatar_slot @slotchange=${this.syncSlotFlags}></slot></div>
						<div class="card-heads" part="heads">
							<slot name="header" #header_slot @slotchange=${this.syncSlotFlags}>
								${this.headingPart}
								<p class="card-subheading">${this.state.subheading}</p>
							</slot>
						</div>
						<div class="card-header-action" #headeractionwrap><slot name="header-action" #header_action_slot @slotchange=${this.syncSlotFlags}></slot></div>
					</header>
					<div class="card-body" part="body" #bodywrap><slot #body_slot @slotchange=${this.syncSlotFlags}></slot></div>
					<div class="card-actions" part="actions" data-direction="row" data-align="center" data-gap="sm" #actionswrap><slot name="actions" #actions_slot @slotchange=${this.syncSlotFlags}></slot></div>
				</article>
			</ui-surface>
		`;
	}
}
customElements.define('ui-card', UICard);
