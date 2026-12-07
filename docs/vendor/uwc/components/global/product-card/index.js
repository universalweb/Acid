/**
 * <i0-component name="product-card" tag="ui-product-card" version="1.1.2">
 *
 * NAME: product-card
 * TAG: ui-product-card
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-product-card — product tile: media, heading, price, qty, add.
 * Composes ui-price, ui-number-stepper, ui-button, ui-badge, ui-rating,
 * ui-toggle-group (size chips), ui-swatch-group (colour).
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-product-card>
 *     <img slot="media" src="/cover.jpg" alt="Atlas Tee">
 *   </ui-product-card>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIProductCard } from './index.js';
 *   const host = new UIProductCard();
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/hover-gallery/index.js';
import { componentHTML, isSlotFilled } from 'uwc';
import { stableAria } from 'uwc/core/dom/aria.js';
import { ProductBase } from './productBase.js';
const VARIANTS = new Set([
	'tile',
	'compact',
	'overlay',
	'game',
	'split',
]);
/* Variants that hand the buyer a quantity before they add. A compact list row
   and a cover-art game card both commit a single unit instead. */
const STEPPER_VARIANTS = new Set([
	'tile',
	'overlay',
	'split',
]);
/* The shots the media child not in use is handed, so a hidden one fetches
   nothing. Nothing writes into it. */
const NO_MEDIA = [];
export class UIProductCard extends ProductBase {
	static url = import.meta.url;
	static styles = {
		productCard: './index.css',
	};
	static state = {
		// tile | compact | overlay | game | split
		variant: 'tile',
		// game: genre/feature chips. Plain strings.
		tags: [],
		showThumbs: false,
		// stage | hover: the shots on the stage with dots and thumbs, or in a hover gallery.
		mediaMode: 'stage',
	};
	galleryAriaCache = null;
	resolvedVariant() {
		return VARIANTS.has(this.state.variant) ? this.state.variant : 'tile';
	}
	showStepper() {
		return STEPPER_VARIANTS.has(this.resolvedVariant());
	}
	stepperHidden() {
		return !this.showStepper();
	}
	eventPrefix() {
		return 'product-card';
	}
	/* A variant with no stepper always commits one unit, whatever a previous
	   variant left behind in `quantity`. */
	addQuantity() {
		return this.showStepper() ? this.state.quantity : 1;
	}
	metaHidden() {
		if (this.resolvedVariant() !== 'game') {
			return true;
		}
		return super.metaHidden();
	}
	ratingHidden() {
		if (this.resolvedVariant() === 'compact') {
			return true;
		}
		return super.ratingHidden();
	}
	optionsHidden() {
		if (this.resolvedVariant() === 'compact') {
			return true;
		}
		return super.optionsHidden();
	}
	tagsHidden() {
		if (this.resolvedVariant() !== 'game') {
			return true;
		}
		return !this.state.tags?.length;
	}
	// The pointer's place across the picture picks the shot: no stage, dots or thumbs.
	hoverMode() {
		return this.state.mediaMode === 'hover';
	}
	stageGalleryHidden() {
		return this.stageHidden() || this.hoverMode();
	}
	hoverGalleryHidden() {
		return this.stageHidden() || !this.hoverMode();
	}
	stageMedia() {
		return this.hoverMode() ? NO_MEDIA : this.state.media;
	}
	hoverMedia() {
		return this.hoverMode() ? this.state.media : NO_MEDIA;
	}
	/**
	 * Names the hover gallery after the product. The same object comes back
	 * while the heading holds, so the gallery's aria does not change on every patch.
	 * @returns {{label: string}} Screen-reader name.
	 */
	galleryAria() {
		this.galleryAriaCache = stableAria(this.galleryAriaCache, this.state.heading || 'Product images');
		return this.galleryAriaCache;
	}
	thumbsHidden() {
		if (!this.state.showThumbs || this.mediaCount() < 2 || this.hoverMode()) {
			return true;
		}
		const variant = this.resolvedVariant();
		return variant === 'compact' || variant === 'overlay';
	}
	showGalleryThumbs() {
		return !this.thumbsHidden();
	}
	mediaNavShown() {
		return super.mediaNavShown() && this.resolvedVariant() !== 'compact' && !this.hoverMode();
	}
	favouriteHidden() {
		if (this.resolvedVariant() === 'compact') {
			return true;
		}
		return super.favouriteHidden();
	}
	/*
	 * The media wrap and its slot box stay hidden attributes (keep:slot): the
	 * condition reads isSlotFilled(refs.media_slot), and syncMediaHidden writes
	 * wrap.hidden on that slot's slotchange, so an absent box could never return.
	 */
	mediaHidden() {
		return this.stageHidden() && this.favouriteHidden() && this.badgeHidden() && !isSlotFilled(this.refs.media_slot);
	}
	onRendered() {
		this.syncMediaHidden();
	}
	/* Slot assignment is not reactive state, so slotchange writes wrap.hidden. */
	syncMediaHidden() {
		const wrap = this.refs.media_wrap;
		if (wrap) {
			wrap.hidden = this.mediaHidden();
		}
	}
	cardDirection() {
		const variant = this.resolvedVariant();
		if (variant === 'compact') {
			return 'row';
		}
		if (variant === 'split') {
			return '';
		}
		return 'column';
	}
	cardGap() {
		const variant = this.resolvedVariant();
		if (variant === 'split') {
			return 'none';
		}
		if (variant === 'game') {
			return 'base';
		}
		return 'md';
	}
	cardRowGap() {
		if (this.resolvedVariant() === 'split') {
			return 'md';
		}
		return '';
	}
	cardAlign() {
		if (this.resolvedVariant() === 'compact') {
			return 'center';
		}
		return '';
	}
	cardJustify() {
		if (this.resolvedVariant() === 'overlay') {
			return 'end';
		}
		return '';
	}
	bodyGap() {
		const variant = this.resolvedVariant();
		if (variant === 'compact') {
			return 'xs';
		}
		if (variant === 'game' || variant === 'split') {
			return 'md';
		}
		return 'sm';
	}
	bodyJustify() {
		if (this.resolvedVariant() === 'split') {
			return 'center';
		}
		return '';
	}
	actionsWrap() {
		return this.resolvedVariant() !== 'compact';
	}
	/* Light row — plain values only, no behaviours. */
	tagChip(tag) {
		return componentHTML`<li class="product-card-tag">${tag}</li>`;
	}
	stageGalleryPart() {
		if (this.stageGalleryHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-product-gallery
				class="product-card-stage"
				.state.items=${this.stageMedia}
				.state.activeIndex=${this.state.mediaIndex}
				.state.showThumbs=${this.showGalleryThumbs}
				.state.showNav=${this.mediaNavShown}
				.state.showDots=${this.mediaNavShown}
				@gallery:select=${this.handleGallerySelect}></ui-product-gallery>`;
	}
	hoverGalleryPart() {
		if (this.hoverGalleryHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-hover-gallery
				class="product-card-stage"
				.state.items=${this.hoverMedia}
				.state.aria=${this.galleryAria}></ui-hover-gallery>`;
	}
	favouritePart() {
		if (this.favouriteHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-heart-button
				class="product-card-favourite"
				.state.pressed=${this.state.favourite === true}
				.state.size=${'sm'}
				.state.circle=${true}
				@heart-button:toggle=${this.handleFavourite}></ui-heart-button>`;
	}
	badgePart() {
		if (this.badgeHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-badge
				class="product-card-badge"
				.state.label=${this.state.badge}
				.state.tone=${this.state.badgeTone}
				.state.size=${'sm'}
				.state.surface=${'glass'}></ui-badge>`;
	}
	subheadingPart() {
		if (this.subheadingHidden()) {
			return '';
		}
		return this.htmlElement`<p class="product-card-subheading">${this.state.subheading}</p>`;
	}
	metaPart() {
		if (this.metaHidden()) {
			return '';
		}
		return this.htmlElement`<p class="product-card-meta">${this.state.meta}</p>`;
	}
	tagsPart() {
		if (this.tagsHidden()) {
			return '';
		}
		return this.htmlElement`<ul class="product-card-tags" data-direction="row" data-gap="sm" ?data-wrap=${true}>${this.list('tags', this.tagChip)}</ul>`;
	}
	sizesPart() {
		if (this.sizesHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-toggle-group
				class="product-card-sizes"
				.state.items=${this.state.sizes}
				.state.value=${this.state.sizeValue}
				.state.size=${'sm'}
				.state.overflow=${'wrap'}
				@toggle-group:change=${this.handleSize}></ui-toggle-group>`;
	}
	swatchesPart() {
		if (this.swatchesHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-swatch-group
				class="product-card-swatches"
				.state.items=${this.state.swatches}
				.state.value=${this.state.swatchValue}
				.state.size=${'sm'}
				@swatch-group:change=${this.handleColor}></ui-swatch-group>`;
	}
	// A variant that leaves the options out takes both rows with it.
	optionsPart() {
		if (this.optionsHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="product-card-options" data-direction="column" data-align="start" data-gap="sm">
				${this.sizesPart}
				${this.swatchesPart}
			</div>`;
	}
	ratingPart() {
		if (this.ratingHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-rating
				class="product-card-rating"
				.state.value=${this.state.rating}
				.state.count=${this.state.ratingCount}
				.state.size=${'sm'}></ui-rating>`;
	}
	stepperPart() {
		if (this.stepperHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-number-stepper
				.state.value=${this.state.quantity}
				.state.min=${1}
				.state.max=${this.state.maximumQuantity}
				.state.aria=${this.quantityAria}
				@number-stepper:change=${this.handleQuantity}></ui-number-stepper>`;
	}
	actionPart() {
		if (this.actionHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button
				class="product-card-action"
				.state.icon=${this.state.actionIcon}
				.state.tooltip=${this.state.actionTooltip}
				.state.size=${'sm'}
				.state.variant=${'solid'}
				.state.tone=${'primary'}
				@icon-button:click=${this.handleAction}></ui-icon-button>`;
	}
	render() {
		this.html`
			<article
				class="product-card"
				data-variant=${this.resolvedVariant()}
				data-direction=${this.cardDirection}
				data-gap=${this.cardGap}
				data-row-gap=${this.cardRowGap}
				data-align=${this.cardAlign}
				data-justify=${this.cardJustify}>
				<div class="product-card-media" data-direction="column" ?hidden=${this.mediaHidden} #media_wrap>
					<div class="product-card-slot" ?hidden=${this.slotMediaHidden}>
						<slot name="media" #media_slot @slotchange=${this.syncMediaHidden}></slot>
					</div>
					${this.stageGalleryPart}
					${this.hoverGalleryPart}
					${this.favouritePart}
					${this.badgePart}
				</div>
				<div class="product-card-body" data-direction="column" data-gap=${this.bodyGap} data-justify=${this.bodyJustify}>
					<hgroup class="product-card-heading-group" data-direction="column" data-gap="xs">
						<h3 class="product-card-heading">${this.state.heading}</h3>
						${this.subheadingPart}
						${this.metaPart}
					</hgroup>
					${this.tagsPart}
					${this.optionsPart}
					<div class="product-card-price-row" data-direction="row" data-align="baseline" data-justify="between" data-gap="sm">
						<ui-price .state.amount=${this.state.amount} .state.original=${this.state.original} .state.currency=${this.state.currency} .state.size=${'md'}></ui-price>
						${this.ratingPart}
					</div>
				</div>
				<div class="product-card-actions" data-direction="row" data-align="stretch" data-gap="md" ?data-wrap=${this.actionsWrap}>
					${this.stepperPart}
					<div class="product-card-purchase" data-direction="row" data-gap="md">
						<ui-button
							class="product-card-add"
							.state.text=${this.state.addLabel}
							.state.tone=${'primary'}
							.state.size=${'sm'}
							@button:click=${this.handleAdd}></ui-button>
						${this.actionPart}
					</div>
				</div>
			</article>
		`;
	}
}
customElements.define('ui-product-card', UIProductCard);
