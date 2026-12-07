/**
 * <i0-component name="image-cell" tag="ui-image-cell" version="2.1.2">
 *
 * NAME: image-cell
 * TAG: ui-image-cell
 * VERSION: 2.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One picture in a grid, with a glass caption, that fades in over a
 * skeleton and zooms in a frame that stays put. Under the pointer the
 * picture grows to 1.08 and the art edge's light line brightens. With
 * an address it is a link. Without one, a press selects it.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-image-cell
 *   .state.src=${this.state.src}
 *   .state.alt=${'A small white robot in a blue UWC cape'}
 *   .state.caption=${'Robot friend'}
 *   @image-cell:select=${this.handleSelect}></ui-image-cell>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // image-cell:select detail.data is index, selected and item. item carries src, alt, caption and href.
 * static state = {
 *   src: '/images/robot-frien.jpg',
 *   picked: '',
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.item.src;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * image-cell:select { index:number, selected, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-image-list
 * ui-skeleton
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
export class UIImageCell extends WebComponent {
	static url = import.meta.url;
	static styles = {
		imageCell: './index.css',
	};
	static state = {
		src: '',
		alt: '',
		// The words on the glass band at the foot. Empty draws no band.
		caption: '',
		// With an address the cell is a link.
		href: '',
		// The flags below are written by ui-image-list through its rowState.
		index: 0,
		// A press picks the cell: a check disc shows, and the picture steps in.
		selectable: false,
		selected: false,
		// A press opens a dialog: the lightbox.
		opensDialog: false,
		/*
		 * The cell's corners that are corners of the list's whole sheet, space
		 * separated: start-start, start-end, end-start, end-end. Each takes
		 * --image-cell-edge-radius. Empty keeps every corner the cell's own.
		 */
		outerCorners: '',
		// The dark rim and the light line round the picture. False drops both, so cells that meet edge to edge show no seams.
		artEdge: true,
		/*
		 * The cell takes its picture's own shape instead of the list's ratio
		 * (ui-image-list masonry): width and height when the item gives them,
		 * else the loaded picture's size, and a square until it loads.
		 */
		naturalAspect: false,
		// The picture's size in pixels, when the item knows it. It sizes the cell before the picture loads.
		width: 0,
		height: 0,
		// The loaded picture's own size, read at its load.
		loadedWidth: 0,
		loadedHeight: 0,
		// The picture has loaded or failed. The skeleton shows until then.
		loaded: false,
	};
	onConnect() {
		super.onConnect();
		this.observe('src', this.resetLoaded);
	}
	// A new picture waits for its own load, so its skeleton shows again.
	resetLoaded() {
		this.assignState({
			loaded: false,
			loadedWidth: 0,
			loadedHeight: 0,
		});
	}
	handleImageLoad(domEvent) {
		this.assignState({
			loaded: true,
			loadedWidth: domEvent.target.naturalWidth,
			loadedHeight: domEvent.target.naturalHeight,
		});
	}
	// The picture's own ratio while naturalAspect is on: the item's size first, since it is known before the load.
	aspectStyle() {
		if (this.state.naturalAspect !== true) {
			return '';
		}
		const given = this.state.width > 0 && this.state.height > 0;
		const width = given ? this.state.width : this.state.loadedWidth;
		const height = given ? this.state.height : this.state.loadedHeight;
		if (!(width > 0 && height > 0)) {
			return '';
		}
		return `--image-cell-aspect: ${width} / ${height};`;
	}
	// A selectable cell picks itself, so it works on its own. Inside ui-image-list the list writes the final pick back through its row state.
	handleActivate() {
		if (this.state.selectable) {
			this.state.selected = this.state.selected !== true;
		}
		this.emit('image-cell:select', {
			index: this.state.index,
			selected: this.state.selected === true,
			item: {
				src: this.state.src,
				alt: this.state.alt,
				caption: this.state.caption,
				href: this.state.href,
			},
		});
	}
	pressedState() {
		return this.state.selectable ? String(this.state.selected === true) : null;
	}
	popupState() {
		return this.state.opensDialog && !this.state.selectable ? 'dialog' : null;
	}
	skeletonPart() {
		if (this.state.loaded) {
			return '';
		}
		return this.htmlElement`<ui-skeleton class="image-cell-skeleton" aria-hidden="true" .state.variant=${'rect'} .state.height=${'100%'} .state.radius=${'0'}></ui-skeleton>`;
	}
	captionPart() {
		if (!this.state.caption) {
			return '';
		}
		return this.htmlElement`<span class="image-cell-caption" data-picture-ground><span class="truncate">${this.state.caption}</span></span>`;
	}
	checkPart() {
		if (!this.state.selectable) {
			return '';
		}
		return this.htmlElement`<span class="image-cell-check" aria-hidden="true"><ui-icon .state.name=${'check'}></ui-icon></span>`;
	}
	render() {
		if (this.state.href) {
			this.html`
				<div class="image-cell" role="listitem" ?data-loaded=${this.state.loaded} data-outer-corners=${this.state.outerCorners} style=${this.aspectStyle}>
					<a class="image-cell-press" data-interactive href=${this.state.href}>
						<span class="image-cell-frame" ?data-art-edge=${this.state.artEdge}>
							${this.skeletonPart}
							<img class="image-cell-image" src=${this.state.src} alt=${this.state.alt} loading="lazy" decoding="async" @load=${this.handleImageLoad} @error=${this.handleImageLoad}>
							${this.captionPart}
						</span>
					</a>
				</div>
			`;
			return;
		}
		this.html`
			<div class="image-cell" role="listitem" ?data-loaded=${this.state.loaded} ?data-selectable=${this.state.selectable} ?data-selected=${this.state.selected} ?data-opens-dialog=${this.state.opensDialog} data-outer-corners=${this.state.outerCorners} style=${this.aspectStyle}>
				<button #button type="button" class="image-cell-press" aria-pressed=${this.pressedState} aria-haspopup=${this.popupState} @click=${this.handleActivate}>
					<span class="image-cell-frame" ?data-art-edge=${this.state.artEdge}>
						${this.skeletonPart}
						<img class="image-cell-image" src=${this.state.src} alt=${this.state.alt} loading="lazy" decoding="async" @load=${this.handleImageLoad} @error=${this.handleImageLoad}>
						${this.captionPart}
					</span>
					${this.checkPart}
				</button>
			</div>
		`;
	}
}
customElements.define('ui-image-cell', UIImageCell);
