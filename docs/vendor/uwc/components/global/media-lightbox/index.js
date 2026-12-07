/**
 * <i0-component name="media-lightbox" tag="ui-media-lightbox" version="2.1.0">
 *
 * NAME: media-lightbox
 * TAG: ui-media-lightbox
 * VERSION: 2.1.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A viewer for one picture, or a set of them. One picture opens as a
 * window whose media sizes the card. A set opens maximized, with the
 * toolbar, the stage and the rail. ui-dialog is the frame: it owns the
 * top layer, the scrim, focus, Escape, the layer stack and the layer
 * outlet.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-button @button:click=${this.handleDawn}>Dawn</ui-button>
 * <ui-button @button:click=${this.handleDusk}>Dusk</ui-button>
 * <ui-media-lightbox
 *   .state.items=${this.state.shots}
 *   .show(${this.state.openIndex})
 *   @media-lightbox:change=${this.handleChange}
 *   @media-lightbox:close=${this.handleClose}></ui-media-lightbox>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // media-lightbox:change detail.data is index, item.
 * // media-lightbox:close detail.data is index.
 * // .show(index) opens the lightbox on that image. No index opens the first. A press writes openIndex.
 * // null and any other non-integer do nothing, so a closed parent holds null.
 * static state = {
 *   openIndex: null,
 *   shots: [
 *     {
 *       id: 'dawn',
 *       src: '/images/dawn.jpg',
 *       alt: 'Dawn over the ridge',
 *     },
 *     {
 *       id: 'dusk',
 *       src: '/images/dusk.jpg',
 *       alt: 'Dusk on the plateau',
 *     },
 *   ],
 * };
 * handleDawn() {
 *   this.state.openIndex = 0;
 * }
 * handleDusk() {
 *   this.state.openIndex = 1;
 * }
 * handleChange(domEvent) {
 *   this.state.openIndex = domEvent.detail.data.index;
 * }
 * handleClose() {
 *   this.state.openIndex = null;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * media-lightbox:change
 * media-lightbox:close
 * media-lightbox:download
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/dialog/index.js';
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
import { UIGalleryThumb } from 'uwc/gallery-thumb/index.js';
/*
 * ui-dialog is the frame: the top layer, the scrim, focus, Escape, the layer
 * stack, the layer outlet and the enter and leave are its own. One picture
 * opens as a window whose media sizes the card. A set opens maximized, with
 * the toolbar, the stage and the rail on a dark ground.
 */
const VIDEO_EXTENSIONS = new Set([
	'mp4', 'webm', 'mov', 'm4v', 'ogv',
]);
function isVideoSrc(src) {
	const cleaned = String(src ?? '').split('?')[0].split('#')[0];
	const dot = cleaned.lastIndexOf('.');
	if (dot < 0) {
		return false;
	}
	return VIDEO_EXTENSIONS.has(cleaned.slice(dot + 1).toLowerCase());
}
export class UIMediaLightbox extends MediaViewer {
	static url = import.meta.url;
	static styles = {
		lightbox: './index.css',
	};
	/**
	 * The first half of every lightbox event name.
	 * @returns {string} media-lightbox.
	 */
	eventPrefix() {
		return 'media-lightbox';
	}
	/**
	 * From open() until the close has landed, so the thumbs stay through the leave.
	 * @returns {boolean} Whether the dialog is open.
	 */
	dialogOpen() {
		return this.refs.dialog?.state.open === true;
	}
	/**
	 * Brings the active thumb into the rail's view. The rail moves only when
	 * the thumb is clipped. A closed dialog has no size to read, and a hidden
	 * rail has nothing to show.
	 * @param {string} [behavior] - 'smooth' or 'instant'.
	 * @returns {void} Nothing.
	 */
	showActiveThumb(behavior) {
		if (this.railHidden() || !this.dialogOpen()) {
			return;
		}
		this.refs.rail?.scrollToItem(this.list('items')?.at(this.state.activeIndex), 'nearest', behavior);
	}
	/**
	 * Active thumb, its stagger index, and whether the dialog is open.
	 * The list merges this into the row. lightboxOpen follows the dialog's
	 * open, which stays true through the leave animation.
	 * @param {object} item - Source item. Not written.
	 * @param {number} index - Source index.
	 * @returns {{active: boolean, thumbIndex: number, inLightbox: boolean, lightboxOpen: boolean}} Row flags.
	 */
	rowState(item, index) {
		return {
			...thumbRowFlags(this.state.activeIndex, index),
			inLightbox: true,
			lightboxOpen: this.dialogOpen(),
		};
	}
	/**
	 * Opens the dialog on the image at that index. No index opens the first.
	 * null and any other non-integer do nothing, so a parent that binds .show()
	 * holds null while the lightbox is closed.
	 * @param {number} [index=0] - The image to show.
	 * @returns {void} Nothing.
	 */
	show(index = 0) {
		if (!Number.isInteger(index) || !this.state.items[index]) {
			return;
		}
		this.state.activeIndex = index;
		this.resetTransform();
		this.refs.dialog?.open();
		this.reapplyRows();
		// The rail opens on the shown picture's thumb, with no scroll to watch.
		this.showActiveThumb('instant');
	}
	/**
	 * Closes the dialog after its leave. The close event follows once the
	 * dialog has closed.
	 * @returns {Promise<void>|undefined} The dialog's close.
	 */
	hide() {
		return this.refs.dialog?.close();
	}
	/*
	 * Escape, the scrim, a close control, the ground of a set and hide() all
	 * end here, once per open. Every close puts the dialog's window back to
	 * normal, so a set is maximized again while the dialog is closed, and its
	 * next open shows maximized with no morph.
	 */
	handleDialogClose() {
		this.refs.dialog.state.windowState = this.windowStateToken();
		this.reapplyRows();
		this.emit(`${this.eventPrefix()}:close`, {
			index: this.state.activeIndex,
		});
	}
	// A press on the ground around the bar, the stage and the rail closes a set, as the scrim closes a window.
	handleGroundPress(domEvent) {
		if (domEvent.target === domEvent.currentTarget) {
			this.hide();
		}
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
		this.state.activeIndex = index;
		this.emit(`${this.eventPrefix()}:change`, {
			index,
			item: this.state.items[index],
		});
	}
	// The arrow keys step a set from anywhere inside the dialog. A control that took the key keeps it.
	handleLightboxKey(domEvent) {
		if (domEvent.defaultPrevented || !this.hasNav()) {
			return;
		}
		switch (domEvent.key) {
			case 'ArrowLeft': {
				domEvent.preventDefault();
				this.step(-1);
				break;
			}
			case 'ArrowRight': {
				domEvent.preventDefault();
				this.step(1);
				break;
			}
			default: {
				break;
			}
		}
	}
	handleToolbarAction(domEvent) {
		const action = domEvent.detail?.data?.action;
		if (!action) {
			return;
		}
		switch (action) {
			case 'fullscreen':
			case 'close': {
				this.hide();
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
	// Two pictures or more: a set, with somewhere to step. It opens maximized.
	hasNav() {
		return this.state.items.length >= 2;
	}
	// One picture opens as a window whose media sizes the card.
	windowView() {
		return !this.hasNav();
	}
	viewToken() {
		return this.hasNav() ? 'set' : 'window';
	}
	windowStateToken() {
		return this.hasNav() ? 'maximized' : 'normal';
	}
	// The stage shows only in a set, so a window's clip is never fetched as a picture.
	stageSrc() {
		return this.hasNav() ? this.currentSrc() : '';
	}
	// showToolbar governs the tools. Fullscreen and close always show, so a tap can leave the lightbox.
	toolsShown() {
		return isTrue(this.state.showToolbar);
	}
	railHidden() {
		return !isTrue(this.state.showThumbs);
	}
	barDirection() {
		return this.toolbarOrientation() === 'vertical' ? 'column' : 'row';
	}
	barJustify() {
		return this.toolbarOrientation() === 'vertical' ? 'start' : 'end';
	}
	windowMediaNode() {
		if (this.hasNav()) {
			return '';
		}
		const src = this.currentSrc();
		return isVideoSrc(src) ? this.htmlElement`<video class="media-lightbox-media" src=${src} controls playsinline preload="metadata"></video>` : this.htmlElement`<img class="media-lightbox-media" src=${src} alt=${this.currentAlt()} draggable="false">`;
	}
	windowCaptionNode() {
		const caption = this.currentCaption();
		if (this.hasNav() || !caption || !isTrue(this.state.showCaption)) {
			return '';
		}
		return this.htmlElement`<div class="media-lightbox-caption">${caption}</div>`;
	}
	render() {
		this.html`
			<ui-dialog #dialog class="media-lightbox" data-view=${this.viewToken}
				.state.mode=${'modal'}
				.state.bleed=${true}
				.state.showClose=${this.windowView}
				.state.showMaximize=${this.windowView}
				.state.windowState=${this.windowStateToken}
				@dialog:close=${this.handleDialogClose}
				@keydown=${this.handleLightboxKey}>
				<div class="media-lightbox-window" data-direction="column" ?hidden=${this.hasNav}>
					<div class="media-lightbox-window-stage" data-direction="row" data-align="center" data-justify="center">
						${this.windowMediaNode}
					</div>
					${this.windowCaptionNode}
				</div>
				<div class="media-lightbox-set" data-radius=${this.radiusToken} data-toolbar-position=${this.toolbarPositionToken} ?hidden=${this.windowView} @click=${this.handleGroundPress} @gallery-thumb:select=${this.handleThumbSelect} @media-toolbar:action=${this.handleToolbarAction} @media-stage:prev=${this.handlePrev} @media-stage:next=${this.handleNext}>
					<header class="media-lightbox-bar" data-direction=${this.barDirection} data-justify=${this.barJustify}>
						<ui-media-toolbar
							.state.showFlip=${this.toolsShown() && isTrue(this.state.showFlip)}
							.state.showZoom=${this.toolsShown() && isTrue(this.state.showZoom)}
							.state.showRotate=${this.toolsShown() && isTrue(this.state.showRotate)}
							.state.showDownload=${this.toolsShown() && isTrue(this.state.showDownload)}
							.state.orientation=${this.toolbarOrientation}
							.state.overlay=${true}></ui-media-toolbar>
					</header>
					<ui-media-stage
						.state.src=${this.stageSrc}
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
						.state.dotCount=${this.state.items.length}
						.state.activeIndex=${this.state.activeIndex}
						.state.previousSrc=${this.previousSrc}
						.state.nextSrc=${this.nextSrc}
						.state.drag=${this.stageDrag}
						.state.transition=${this.state.transition}
						.state.transitionIn=${this.state.transitionIn}
						.state.transitionOut=${this.state.transitionOut}
						.state.transform=${this.imageTransform}
						.state.interactive=${false}
						.state.overlay=${true}></ui-media-stage>
					<ui-scroll-area #rail class="media-rail" ?hidden=${this.railHidden}
						.state.orientation=${'horizontal'} .state.maxHeight=${''} .state.fade=${'none'} .state.arrows=${'auto'} .state.scrollbar=${'none'}>
						<footer class="media-thumbs">
							${this.list('items', UIGalleryThumb, {
								keyFn: this.itemKey,
								rowState: this.rowState,
							})}
						</footer>
					</ui-scroll-area>
				</div>
			</ui-dialog>
		`;
	}
}
customElements.define('ui-media-lightbox', UIMediaLightbox);
