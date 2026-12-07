/**
 * <i0-component name="product-detail" tag="ui-product-detail" version="1.0.8">
 *
 * NAME: product-detail
 * TAG: ui-product-detail
 * VERSION: 1.0.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-product-detail — A full product page: a media stage, a buy column
 * with price, options and quantity, and tabs with the specifications.
 * The stage has a screenshot rail, the buy column also holds a rating,
 * edition / size / colour options and purchase, and an optional key-art
 * backdrop is an image or a muted video loop.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-product-detail>
 *     <img slot="media" src="/cover.jpg" alt="Hunt">
 *   </ui-product-detail>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIProductDetail } from './index.js';
 *   const host = new UIProductDetail();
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
import 'uwc/tabs/index.js';
import { componentHTML } from 'uwc';
import { keyArtBackdrop } from 'uwc/core/media/keyArt.js';
import { indexOfMedia, thumbRowFlags } from 'uwc/core/media/mediaItems.js';
import { UIGalleryThumb } from 'uwc/gallery-thumb/index.js';
import { ProductBase } from 'uwc/product-card/productBase.js';
const OVERVIEW_TAB = 'overview';
const SPECIFICATIONS_TAB = 'specifications';
export class UIProductDetail extends ProductBase {
	static url = import.meta.url;
	static styles = {
		keyArt: '../../core/media/key-art.css',
		productDetail: './index.css',
	};
	static state = {
		description: '',
		ratingVariant: 'stars',
		showThumbs: true,
		covers: [],
		coverIndex: 0,
		coversLabel: '',
		// Key art behind the hero: an image, a looping muted video, or both (the
		// image is then the video's poster and its reduced-motion stand-in).
		backgroundImage: '',
		backgroundVideo: '',
		tabs: [],
		tab: '',
		tabVariant: 'pill',
		specifications: [],
	};
	onConnect() {
		this.observe([
			'covers',
			'coverIndex',
		], this.reapplyCovers);
		this.observe([
			'tabs',
			'tab',
		], this.syncTabSeed, {
			immediate: true,
		});
	}
	/**
	 * Merges edition-strip paint into mounted thumbs.
	 * @returns {void} Nothing.
	 */
	reapplyCovers() {
		this.list('covers')?.reapplyRowState();
	}
	/**
	 * Active edition and its stagger index. Only the covers list uses this.
	 * @param {object} item - Source cover. Not written.
	 * @param {number} index - Source index.
	 * @returns {{active: boolean, thumbIndex: number}} Row flags.
	 */
	coverRowState(item, index) {
		return thumbRowFlags(this.state.coverIndex, index);
	}
	syncTabSeed() {
		if (this.state.tab) {
			return;
		}
		const items = this.state.tabs;
		if (!items?.length) {
			return;
		}
		this.state.tab = items[0].id;
	}
	eventPrefix() {
		return 'product-detail';
	}
	// Editions are a purchase choice like size and colour, so they share the
	// buy column's options block.
	optionsHidden() {
		return this.coversHidden() && super.optionsHidden();
	}
	coverCount() {
		return this.state.covers?.length || 0;
	}
	railHidden() {
		return !this.state.showThumbs || this.mediaCount() < 2;
	}
	showGalleryThumbs() {
		return !this.railHidden();
	}
	coversHidden() {
		return this.coverCount() === 0;
	}
	coversLabelHidden() {
		return this.coversHidden() || !this.state.coversLabel;
	}
	hasBackdrop() {
		return Boolean(this.state.backgroundImage || this.state.backgroundVideo);
	}
	keyArt() {
		return keyArtBackdrop(this, this.state.backgroundImage, this.state.backgroundVideo);
	}
	coverKey(item, index) {
		return item.id ?? item.src ?? index;
	}
	specificationKey(item, index) {
		return item.id ?? item.label ?? index;
	}
	tabsHidden() {
		return !this.state.tabs?.length;
	}
	overviewHidden() {
		if (this.tabsHidden()) {
			return !this.state.description;
		}
		return this.state.tab !== OVERVIEW_TAB || !this.state.description;
	}
	specificationsHidden() {
		if (this.tabsHidden()) {
			return !this.state.specifications?.length;
		}
		return this.state.tab !== SPECIFICATIONS_TAB || !this.state.specifications?.length;
	}
	specificationRow(item) {
		return componentHTML`<div class="product-detail-specification" data-gap="md"><dt>${item.label}</dt><dd>${item.value}</dd></div>`;
	}
	handleCoverSelect(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		const index = indexOfMedia(this.state.covers, data.src, data.id);
		if (index < 0) {
			return;
		}
		this.state.coverIndex = index;
		this.emit('product-detail:cover', {
			index,
			item: this.state.covers[index],
		});
	}
	handleTab(domEvent) {
		const tabId = domEvent.detail?.data?.id;
		if (!tabId) {
			return;
		}
		this.state.tab = tabId;
		this.emit('product-detail:tab', {
			id: tabId,
		});
	}
	slotPart() {
		if (this.slotMediaHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="product-detail-slot">
				<slot name="media"></slot>
			</div>`;
	}
	stagePart() {
		if (this.stageHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-product-gallery
				class="product-detail-stage"
				.state.items=${this.state.media}
				.state.activeIndex=${this.state.mediaIndex}
				.state.showThumbs=${this.showGalleryThumbs}
				.state.showNav=${this.mediaNavShown}
				.state.showDots=${this.mediaNavShown}
				@gallery:select=${this.handleGallerySelect}></ui-product-gallery>`;
	}
	favouritePart() {
		if (this.favouriteHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-heart-button
				class="product-detail-favourite"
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
				class="product-detail-badge"
				.state.label=${this.state.badge}
				.state.tone=${this.state.badgeTone}
				.state.size=${'sm'}
				.state.surface=${'glass'}></ui-badge>`;
	}
	subheadingPart() {
		if (this.subheadingHidden()) {
			return '';
		}
		return this.htmlElement`<p class="product-detail-subheading">${this.state.subheading}</p>`;
	}
	metaPart() {
		if (this.metaHidden()) {
			return '';
		}
		return this.htmlElement`<p class="product-detail-meta">${this.state.meta}</p>`;
	}
	ratingPart() {
		if (this.ratingHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-rating
				class="product-detail-rating"
				.state.value=${this.state.rating}
				.state.count=${this.state.ratingCount}
				.state.variant=${this.state.ratingVariant}
				.state.size=${'md'}></ui-rating>`;
	}
	// The strip names itself by the label; with no label the attribute is dropped.
	coversLabelId() {
		return this.coversLabelHidden() ? null : 'product-detail-covers-label';
	}
	coversLabelPart() {
		if (this.coversLabelHidden()) {
			return '';
		}
		return this.htmlElement`<p class="product-detail-covers-label" id="product-detail-covers-label">${this.state.coversLabel}</p>`;
	}
	editionsPart() {
		if (this.coversHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="product-detail-editions" data-direction="column" data-gap="xs">
				${this.coversLabelPart}
				<div class="product-detail-covers" role="group" aria-labelledby=${this.coversLabelId} data-direction="row" data-gap="sm" ?data-wrap=${true} @gallery-thumb:select=${this.handleCoverSelect}>
					${this.list('covers', UIGalleryThumb, {
						keyFn: this.coverKey,
						rowState: this.coverRowState,
					})}
				</div>
			</div>`;
	}
	sizesPart() {
		if (this.sizesHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-toggle-group
				class="product-detail-sizes"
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
				class="product-detail-swatches"
				.state.items=${this.state.swatches}
				.state.value=${this.state.swatchValue}
				.state.size=${'sm'}
				@swatch-group:change=${this.handleColor}></ui-swatch-group>`;
	}
	// Editions, sizes and colours share the buy column's options block.
	optionsPart() {
		if (this.optionsHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="product-detail-options" data-direction="column" data-align="start" data-gap="sm">
				${this.editionsPart}
				${this.sizesPart}
				${this.swatchesPart}
			</div>`;
	}
	actionPart() {
		if (this.actionHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button
				class="product-detail-action"
				.state.icon=${this.state.actionIcon}
				.state.tooltip=${this.state.actionTooltip}
				.state.size=${'md'}
				.state.variant=${'solid'}
				.state.tone=${'primary'}
				@icon-button:click=${this.handleAction}></ui-icon-button>`;
	}
	tabsPart() {
		if (this.tabsHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-tabs
				class="product-detail-tabs"
				.state.items=${this.state.tabs}
				.state.activeIndex=${this.state.tab}
				.state.contentMode=${'remote'}
				.state.variant=${this.state.tabVariant}
				@tabs:change=${this.handleTab}></ui-tabs>`;
	}
	overviewPart() {
		if (this.overviewHidden()) {
			return '';
		}
		return this.htmlElement`<p class="product-detail-copy">${this.state.description}</p>`;
	}
	specificationsPart() {
		if (this.specificationsHidden()) {
			return '';
		}
		return this.htmlElement`
			<dl class="product-detail-specifications" data-gap="none">
				${this.list('specifications', this.specificationRow, this.specificationKey)}
			</dl>`;
	}
	render() {
		this.html`
			<article class="product-detail" data-direction="column" data-gap="lg">
				<div class="product-detail-hero" data-gap="none" ?data-backdrop=${this.hasBackdrop}>
					${this.keyArt}
					<div class="product-detail-media" data-direction="column">
						${this.slotPart}
						${this.stagePart}
						${this.favouritePart}
						${this.badgePart}
					</div>
					<div class="product-detail-buy" data-direction="column" data-gap="md" data-justify="center">
						<hgroup class="product-detail-heading-group" data-direction="column" data-gap="xs">
							<h2 class="product-detail-heading">${this.state.heading}</h2>
							${this.subheadingPart}
							${this.metaPart}
						</hgroup>
						<div class="product-detail-price-row" data-direction="row" data-gap="md" data-align="center" ?data-wrap=${true}>
							<ui-price .state.amount=${this.state.amount} .state.original=${this.state.original} .state.currency=${this.state.currency} .state.size=${'lg'}></ui-price>
							${this.ratingPart}
						</div>
						${this.optionsPart}
						<div class="product-detail-actions" data-direction="row" data-align="stretch" data-gap="md" ?data-wrap=${true}>
							<ui-number-stepper
								.state.value=${this.state.quantity}
								.state.min=${1}
								.state.max=${this.state.maximumQuantity}
								.state.aria=${this.quantityAria}
								@number-stepper:change=${this.handleQuantity}></ui-number-stepper>
							<div class="product-detail-purchase" data-direction="row" data-gap="md">
								<ui-button
									class="product-detail-add"
									.state.text=${this.state.addLabel}
									.state.tone=${'primary'}
									.state.size=${'md'}
									@button:click=${this.handleAdd}></ui-button>
								${this.actionPart}
							</div>
						</div>
					</div>
				</div>
				<div class="product-detail-panels" data-direction="column" data-gap="md">
					${this.tabsPart}
					${this.overviewPart}
					${this.specificationsPart}
				</div>
			</article>
		`;
	}
}
customElements.define('ui-product-detail', UIProductDetail);
