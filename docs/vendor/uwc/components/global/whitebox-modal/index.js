/**
 * <i0-component name="whitebox-modal" tag="ui-whitebox-modal" version="2.0.1">
 *
 * NAME: whitebox-modal
 * TAG: ui-whitebox-modal
 * VERSION: 2.0.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One picture or clip, edge to edge, in a window. It is
 * ui-media-lightbox with a single item built from src, alt and caption.
 * open() shows it and close() hides it.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-whitebox-modal
 *   .state.src=${'/images/uwc-cats.jpg'}
 *   .state.alt=${'The UWC mascots poster: kittens in UWC bandanas'}
 *   .state.caption=${'Meet the UWC mascots: kittens in UWC bandanas.'}></ui-whitebox-modal>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * whitebox-modal:close { index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-media-lightbox
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIMediaLightbox } from 'uwc/media-lightbox/index.js';
/*
 * ui-media-lightbox with one picture or clip. src, alt and caption are its one
 * item, so it opens as the lightbox's window: the media runs to the card's
 * edges, starts under the window bar, and sizes the card. Close, maximize,
 * focus, Escape and stacking are the lightbox's dialog's own.
 */
export class UIWhiteboxModal extends UIMediaLightbox {
	static url = import.meta.url;
	static state = {
		src: '',
		alt: '',
		caption: '',
	};
	eventPrefix() {
		return 'whitebox-modal';
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'src',
			'alt',
			'caption',
		], this.syncItem);
		this.syncItem();
	}
	// The one item the lightbox shows. With no src there is none, and open() does nothing.
	syncItem() {
		this.state.items = this.state.src ? [
			{
				src: this.state.src,
				alt: this.state.alt,
				caption: this.state.caption,
			},
		] : [];
	}
	open() {
		this.show(0);
	}
	close() {
		return this.hide();
	}
}
customElements.define('ui-whitebox-modal', UIWhiteboxModal);
