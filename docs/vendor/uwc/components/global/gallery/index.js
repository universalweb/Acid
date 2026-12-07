/**
 * <i0-component name="gallery" tag="ui-gallery" version="1.3.1">
 *
 * NAME: gallery
 * TAG: ui-gallery
 * VERSION: 1.3.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * An image gallery. The viewer shows one picture on a stage, with
 * previous and next, a toolbar beside it and a rail of thumbnails. A
 * grid is ui-image-list, and a press there opens this gallery's
 * lightbox. The rail scrolls on ui-scroll-area: an arrow shows over an
 * edge that has more, and the selected thumbnail stays in view.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-gallery
 *   .state.items=${this.state.shots}
 *   .state.showThumbs=${true}
 *   @gallery:open=${this.handleOpen}
 *   @gallery:select=${this.handleSelect}></ui-gallery>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // gallery:open detail.data is index, item.
 * // gallery:select detail.data is index, item.
 * // gallery:close detail.data is index.
 * static state = {
 *   shots: [
 *     {
 *       id: 'dawn',
 *       src: '/images/dawn.jpg',
 *       alt: 'Dawn over the ridge',
 *       caption: 'First light',
 *     },
 *     {
 *       id: 'dusk',
 *       src: '/images/dusk.jpg',
 *       alt: 'Dusk on the plateau',
 *     },
 *   ],
 *   index: 0,
 * };
 * handleOpen(domEvent) {
 *   this.state.index = domEvent.detail.data.index;
 * }
 * handleSelect(domEvent) {
 *   this.state.index = domEvent.detail.data.index;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * gallery:select
 * gallery:activate { index:number, item:object }
 * gallery:open
 * gallery:close
 * gallery:download
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-media-stage
 * ui-media-toolbar
 * ui-media-lightbox
 * ui-gallery-thumb
 * ui-product-gallery
 * ui-scroll-area
 * ui-image-list
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/media-lightbox/index.js';
import 'uwc/media-stage/index.js';
import 'uwc/media-toolbar/index.js';
import 'uwc/scroll-area/index.js';
import { isTrue } from 'uwc';
import { mediaActionPatch } from 'uwc/core/media/mediaAction.js';
import {
	indexOfMedia,
	thumbRowFlags,
} from 'uwc/core/media/mediaItems.js';
import { MediaViewer } from 'uwc/core/media/mediaViewer.js';
import { toolbarTrails } from 'uwc/core/media/toolbarPosition.js';
import { UIGalleryThumb } from 'uwc/gallery-thumb/index.js';
const LAYOUTS = new Set(['viewer', 'grid']);
const FITS = new Set(['contain', 'cover']);
function layoutToken(value) {
	const token = String(value || 'viewer');
	return LAYOUTS.has(token) ? token : 'viewer';
}
function fitToken(value) {
	const token = String(value || 'contain');
	return FITS.has(token) ? token : 'contain';
}
export class UIGallery extends MediaViewer {
	static url = import.meta.url;
	static styles = {
		gallery: './index.css',
	};
	static state = {
		// The grid layout's columns: a fixed count, or 0 for as many as fit (ui-image-list).
		columns: 3,
		// The grid layout's gap token.
		gap: 'sm',
		layout: 'viewer',
		open: false,
		fit: 'contain',
		/*
		 * fill: the viewer takes its host's box, so the host needs a height (an
		 * absolute layer, a sized cell). The stage takes all of it, however
		 * small, and the box's own shape, never an aspect.
		 */
		fill: false,
		showDots: false,
		showNav: true,
		// A press on the picture sends gallery:activate, and opens the lightbox while lightbox is true.
		interactive: true,
		lightbox: true,
		slideshow: false,
		slideshowMs: 4000,
	};
	/**
	 * The first half of every gallery event name.
	 * @returns {string} gallery.
	 */
	eventPrefix() {
		return 'gallery';
	}
	/**
	 * A step reports a selection.
	 * @returns {string} select.
	 */
	stepEvent() {
		return 'select';
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'layout',
			'showThumbs',
		], this.onRailChange);
		this.observe('slideshow', this.syncSlideshow);
		this.observe('slideshowMs', this.syncSlideshow);
		this.syncSlideshow();
	}
	onMount() {
		this.showActiveThumb('instant');
	}
	onDisconnect() {
		this.stopSlideshow();
	}
	syncSlideshow() {
		this.stopSlideshow();
		if (this.state.slideshow !== true) {
			return;
		}
		const ms = Number(this.state.slideshowMs) || 4000;
		this.slideshowTimer = setInterval(() => {
			this.advanceSlideshow();
		}, ms);
	}
	stopSlideshow() {
		if (!this.slideshowTimer) {
			return;
		}
		clearInterval(this.slideshowTimer);
		this.slideshowTimer = null;
	}
	advanceSlideshow() {
		const count = this.state.items?.length || 0;
		if (count < 2) {
			return;
		}
		const next = this.state.activeIndex + 1;
		this.state.activeIndex = next >= count ? 0 : next;
	}
	/*
	 * A rail that was hidden did not follow the selection, so one that shows
	 * again starts on the active thumb. The template moves and shows the track
	 * on this same flush, so the rail is read a frame later.
	 */
	async onRailChange() {
		await this.nextFrame();
		if (this.isConnected === true) {
			this.showActiveThumb('instant');
		}
	}
	/**
	 * Brings the active thumb into the rail's view. The rail moves only when
	 * the thumb is clipped, and never the page. A grid has no rail, and a
	 * hidden rail has nothing to show.
	 * @param {string} [behavior] - 'smooth' or 'instant'.
	 * @returns {void} Nothing.
	 */
	showActiveThumb(behavior) {
		if (this.railHidden()) {
			return;
		}
		this.refs.rail?.scrollToItem(this.list('items')?.at(this.state.activeIndex), 'nearest', behavior);
	}
	/**
	 * Active thumb and its stagger index. The list merges this into the row.
	 * @param {object} item - Source item. Not written.
	 * @param {number} index - Source index.
	 * @returns {{active: boolean, thumbIndex: number}} Row flags.
	 */
	rowState(item, index) {
		return thumbRowFlags(this.state.activeIndex, index);
	}
	showLightbox(index) {
		if (!isTrue(this.state.lightbox)) {
			return;
		}
		const items = this.state.items;
		if (!items[index]) {
			return;
		}
		this.state.activeIndex = index;
		this.resetTransform();
		this.state.open = true;
		this.refs.lightbox?.show(index);
		this.emit('gallery:open', {
			index,
			item: items[index],
		});
	}
	hideLightbox() {
		if (!isTrue(this.state.open)) {
			return;
		}
		this.refs.lightbox?.hide();
	}
	handleThumbSelect(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		const index = indexOfMedia(this.state.items, data.src, data.id);
		if (index < 0) {
			return;
		}
		this.emit('gallery:select', {
			index,
			item: this.state.items[index],
		});
		this.state.activeIndex = index;
	}
	// A press on a grid picture selects it and opens the lightbox there.
	handleGridSelect(domEvent) {
		const index = Number(domEvent.detail?.data?.index);
		if (!this.state.items[index]) {
			return;
		}
		this.emit('gallery:select', {
			index,
			item: this.state.items[index],
		});
		if (isTrue(this.state.open)) {
			return;
		}
		this.state.activeIndex = index;
		this.showLightbox(index);
	}
	handleLightboxClosed() {
		if (!isTrue(this.state.open)) {
			return;
		}
		this.state.open = false;
		this.emit('gallery:close', {
			index: this.state.activeIndex,
		});
	}
	handleLightboxChange(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		const index = data.index;
		if (index === this.state.activeIndex) {
			return;
		}
		this.state.activeIndex = index;
		this.emit('gallery:select', {
			index,
			item: this.state.items[index],
		});
	}
	handleLightboxDownload(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		this.emit('gallery:download', data);
	}
	// A press on the picture. The page hears it, and the lightbox opens unless it is off.
	handleStageActivate() {
		if (isTrue(this.state.open)) {
			return;
		}
		const index = this.state.activeIndex;
		this.emit('gallery:activate', {
			index,
			item: this.state.items[index],
		});
		this.showLightbox(index);
	}
	handleStageDot(domEvent) {
		const index = Number(domEvent.detail?.data?.index);
		if (!Number.isFinite(index) || !this.state.items[index]) {
			return;
		}
		this.state.activeIndex = index;
		this.emit('gallery:select', {
			index,
			item: this.state.items[index],
		});
	}
	handleFullscreen() {
		if (isTrue(this.state.open)) {
			this.hideLightbox();
			return;
		}
		this.showLightbox(this.state.activeIndex);
	}
	handleToolbarAction(domEvent) {
		const action = domEvent.detail?.data?.action;
		if (!action) {
			return;
		}
		switch (action) {
			case 'fullscreen': {
				this.handleFullscreen();
				break;
			}
			case 'close': {
				this.hideLightbox();
				break;
			}
			case 'download': {
				this.handleDownload();
				break;
			}
			default: {
				const patch = mediaActionPatch(this.state, action);
				if (patch) {
					this.assignState(patch);
				}
				break;
			}
		}
	}
	layoutToken() {
		return layoutToken(this.state.layout);
	}
	hasNav() {
		return isTrue(this.state.showNav) && this.state.items.length >= 2;
	}
	dotsShown() {
		return isTrue(this.state.showDots) && this.state.items.length >= 2;
	}
	itemCount() {
		return this.state.items.length;
	}
	lightboxOn() {
		return isTrue(this.state.lightbox);
	}
	fitToken() {
		return fitToken(this.state.fit);
	}
	toolbarFragment() {
		if (!isTrue(this.state.showToolbar)) {
			return '';
		}
		return this.htmlElement`
			<header class="gallery-toolbar" data-order=${this.toolbarOrder} data-direction=${this.toolbarDirection} data-justify=${this.toolbarJustify} ?hidden=${this.hideInlineToolbar}>
				<ui-media-toolbar
					.state.showFlip=${this.state.showFlip}
					.state.showZoom=${this.state.showZoom}
					.state.showRotate=${this.state.showRotate}
					.state.showDownload=${this.state.showDownload}
					.state.orientation=${this.toolbarOrientation}
					.state.overlay=${false}></ui-media-toolbar>
			</header>
		`;
	}
	lightboxFragment() {
		if (!isTrue(this.state.lightbox)) {
			return '';
		}
		return this.htmlElement`
			<ui-media-lightbox
				#lightbox
				.state.items=${this.state.items}
				.state.activeIndex=${this.state.activeIndex}
				.state.transition=${this.state.transition}
				.state.transitionIn=${this.state.transitionIn}
				.state.transitionOut=${this.state.transitionOut}
				.state.showToolbar=${this.state.showToolbar}
				.state.showThumbs=${this.state.showThumbs}
				.state.showFlip=${this.state.showFlip}
				.state.showZoom=${this.state.showZoom}
				.state.showRotate=${this.state.showRotate}
				.state.showDownload=${this.state.showDownload}
				.state.showHeading=${this.state.showHeading}
				.state.showCaption=${this.state.showCaption}
				.state.showSubtitle=${this.state.showSubtitle}
				.state.showDescription=${this.state.showDescription}
				.state.radius=${this.state.radius}
				.state.toolbarPosition=${this.state.toolbarPosition}
				@media-lightbox:close=${this.handleLightboxClosed}
				@media-lightbox:change=${this.handleLightboxChange}
				@media-lightbox:download=${this.handleLightboxDownload}></ui-media-lightbox>
		`;
	}
	/*
	 * Hidden in the grid layout, which has no stage to serve. It stays while the
	 * lightbox is open: the modal dialog already makes the page inert, and
	 * hiding the toolbar took its row out, so the stage jumped up behind the
	 * backdrop. An attribute, not CSS: the header carries a layout-vocabulary
	 * data-direction, whose uwc.util display outranks a component display: none.
	 */
	hideInlineToolbar() {
		return this.layoutToken() === 'grid';
	}
	// A toolbar beside the image turns the viewer into a wrapping row: toolbar
	// and stage share the first line, the thumbs take a full-width second one.
	sideToolbar() {
		return this.toolbarOrientation() === 'vertical';
	}
	galleryDirection() {
		return this.sideToolbar() ? 'row' : 'column';
	}
	toolbarOrder() {
		return toolbarTrails(this.toolbarPositionToken()) ? '2' : '1';
	}
	stageOrder() {
		return toolbarTrails(this.toolbarPositionToken()) ? '1' : '2';
	}
	stageFlex() {
		return this.sideToolbar() ? '1' : '';
	}
	thumbsBasis() {
		return this.sideToolbar() ? 'full' : '';
	}
	toolbarDirection() {
		return this.sideToolbar() ? 'column' : 'row';
	}
	toolbarJustify() {
		return this.sideToolbar() ? 'start' : 'end';
	}
	// The rail is the viewer's. A grid is the pictures themselves.
	railHidden() {
		return this.layoutToken() === 'grid' || !isTrue(this.state.showThumbs);
	}
	// The strip of thumbs the viewer's rail scrolls.
	railTrack() {
		if (this.layoutToken() === 'grid') {
			return '';
		}
		return this.htmlElement`
			<footer class="gallery-thumbs" data-order="3" data-basis=${this.thumbsBasis}>
				${this.list('items', UIGalleryThumb, {
					keyFn: this.itemKey,
					rowState: this.rowState,
				})}
			</footer>
		`;
	}
	/*
	 * The grid layout is UWC's one image grid, ui-image-list. It sits straight
	 * in the frame with no scrolling box around it, so the page scrolls under the
	 * pointer as it does over any other content. A press opens the gallery's own
	 * lightbox, so the list keeps none of its own and only announces the dialog.
	 */
	gridTrack() {
		if (this.layoutToken() !== 'grid') {
			return '';
		}
		return this.htmlElement`
			<ui-image-list
				class="gallery-grid"
				data-order="3"
				.state.items=${this.state.items}
				.state.columns=${this.state.columns}
				.state.gap=${this.state.gap}
				.state.radius=${this.radiusToken}
				.state.opensDialog=${this.lightboxOn}
				@image-list:select=${this.handleGridSelect}></ui-image-list>
		`;
	}
	render() {
		this.html`
			<div class="gallery"
				data-direction=${this.galleryDirection}
				?data-wrap=${this.sideToolbar}
				data-gap="md"
				data-toolbar-position=${this.toolbarPositionToken}
				data-layout=${this.layoutToken}
				data-radius=${this.radiusToken}
				?data-fill=${this.state.fill}
				?data-lightbox=${this.lightboxOn}
				@media-toolbar:action=${this.handleToolbarAction}
				@media-stage:prev=${this.handlePrev}
				@media-stage:next=${this.handleNext}
				@media-stage:activate=${this.handleStageActivate}
				@media-stage:dot=${this.handleStageDot}
				@gallery-thumb:select=${this.handleThumbSelect}>
				${this.toolbarFragment}
				<ui-media-stage
					data-order=${this.stageOrder}
					data-flex=${this.stageFlex}
					.state.src=${this.currentSrc}
					.state.alt=${this.currentAlt}
					.state.heading=${this.currentHeading}
					.state.caption=${this.currentCaption}
					.state.subtitle=${this.currentSubtitle}
					.state.description=${this.currentDescription}
					.state.captionAlign=${this.currentAlign}
					.state.showHeading=${this.state.showHeading}
					.state.showCaption=${this.state.showCaption}
					.state.showSubtitle=${this.state.showSubtitle}
					.state.showDescription=${this.state.showDescription}
					.state.showNav=${this.hasNav}
					.state.showDots=${this.dotsShown}
					.state.dotCount=${this.itemCount}
					.state.activeIndex=${this.state.activeIndex}
					.state.previousSrc=${this.previousSrc}
					.state.nextSrc=${this.nextSrc}
					.state.drag=${this.stageDrag}
					.state.transition=${this.state.transition}
					.state.transitionIn=${this.state.transitionIn}
					.state.transitionOut=${this.state.transitionOut}
					.state.fit=${this.fitToken}
					.state.transform=${this.imageTransform}
					.state.interactive=${this.state.interactive}></ui-media-stage>
				<ui-scroll-area #rail class="gallery-rail" data-order="3" data-basis=${this.thumbsBasis} ?hidden=${this.railHidden}
					.state.orientation=${'horizontal'} .state.maxHeight=${''} .state.fade=${'none'} .state.arrows=${'auto'} .state.scrollbar=${'none'}>
					${this.railTrack}
				</ui-scroll-area>
				${this.gridTrack}
			</div>
			${this.lightboxFragment}
		`;
	}
}
customElements.define('ui-gallery', UIGallery);
