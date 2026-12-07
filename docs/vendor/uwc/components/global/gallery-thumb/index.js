/**
 * <i0-component name="gallery-thumb" tag="ui-gallery-thumb" version="1.0.7">
 *
 * NAME: gallery-thumb
 * TAG: ui-gallery-thumb
 * VERSION: 1.0.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One thumbnail in a gallery. The gallery holds it. A press selects
 * that shot.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-gallery
 *   .state.items=${this.state.shots}
 *   .state.activeIndex=${this.state.index}
 *   @gallery:select=${this.handleSelect}></ui-gallery>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // gallery:select detail.data is index, item.
 * // The thumb emits gallery-thumb:select with id, src, and item. The gallery holds each thumb.
 * static state = {
 *   index: 0,
 *   shots: [
 *     {
 *       id: 'day',
 *       src: '/images/day.png',
 *       alt: 'Day',
 *       caption: 'Day',
 *     },
 *     {
 *       id: 'night',
 *       src: '/images/night.png',
 *       alt: 'Night',
 *       caption: 'Night',
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.index = domEvent.detail.data.index;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * gallery-thumb:select { id:string, src:string, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { MediaFigure } from 'uwc/core/media/mediaFigure.js';
export class UIGalleryThumb extends MediaFigure {
	static url = import.meta.url;
	static styles = {
		thumb: './index.css',
	};
	static attrs = {
		'data-lightbox': false,
		'data-open': false,
	};
	static state = {
		id: '',
		// The older name for caption, still read while caption is empty.
		label: '',
		thumbIndex: 0,
		active: false,
		inLightbox: false,
		lightboxOpen: false,
	};
	onConnect() {
		super.onConnect();
		this.observe('thumbIndex', this.syncThumbIndex, {
			immediate: true,
		});
		this.observe([
			'inLightbox',
			'lightboxOpen',
		], this.syncLightboxHost);
		this.syncLightboxHost();
		this.observe('label', this.syncCopyPresence);
	}
	/**
	 * Stagger index for the lightbox delay. The thumbIndex observer writes it.
	 * @returns {void} Nothing.
	 */
	syncThumbIndex() {
		const index = Number(this.state.thumbIndex) || 0;
		this.style.setProperty('--thumb-index', String(index));
	}
	/**
	 * Reflects whether this thumb sits in a lightbox, and whether that
	 * lightbox dialog is open.
	 * @returns {void} Nothing.
	 */
	syncLightboxHost() {
		this.attrs['data-lightbox'] = this.state.inLightbox === true;
		this.attrs['data-open'] = this.state.lightboxOpen === true;
	}
	// The current thumb for assistive tech; the ring alone is only visual.
	currentToken() {
		return this.state.active ? 'true' : '';
	}
	handleActivate() {
		this.emit('gallery-thumb:select', {
			id: this.state.id,
			src: this.state.src,
			item: {
				id: this.state.id,
				src: this.state.src,
				alt: this.state.alt,
				caption: this.copyCaption(),
			},
		});
	}
	render() {
		this.html`
			<button type="button" class="gallery-thumb" data-direction="column" data-gap="sm" ?data-active=${this.state.active} aria-current=${this.currentToken} @click=${this.handleActivate}>
				<img class="gallery-thumb-image" src=${this.state.src} alt=${this.state.alt} loading="lazy">
				<div class="gallery-thumb-copy" #copy_wrap data-direction="column" data-gap="2xs" data-text-align=${this.copyAlign}>
					${this.headingPart}
					${this.captionPart}
					${this.subtitlePart}
					${this.descriptionPart}
				</div>
			</button>
		`;
	}
	// Each copy line is in the DOM only while it has words and its show flag is on.
	headingPart() {
		if (this.headingHidden()) {
			return '';
		}
		return this.htmlElement`<span class="gallery-thumb-heading truncate">${this.copyHeading}</span>`;
	}
	captionPart() {
		if (this.captionHidden()) {
			return '';
		}
		return this.htmlElement`<span class="gallery-thumb-caption truncate">${this.copyCaption}</span>`;
	}
	subtitlePart() {
		if (this.subtitleHidden()) {
			return '';
		}
		return this.htmlElement`<span class="gallery-thumb-subtitle truncate">${this.copySubtitle}</span>`;
	}
	descriptionPart() {
		if (this.descriptionHidden()) {
			return '';
		}
		return this.htmlElement`<span class="gallery-thumb-description truncate">${this.copyDescription}</span>`;
	}
}
customElements.define('ui-gallery-thumb', UIGalleryThumb);
