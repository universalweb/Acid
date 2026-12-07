/**
 * <i0-component name="project-banner" tag="ui-project-banner" version="1.2.3">
 *
 * NAME: project-banner
 * TAG: ui-project-banner
 * CATEGORY: base>media>titles
 * TAGS: project, banner, logo, cover, tile, art
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A project's banner: a background that fills the box, with the project
 * logo in its middle in a rounded frame with the shared art edge and a
 * soft drop. Each picture is a CSS background at cover, centered, and
 * can be contained or tiled. Marks slotted under badges, such as the
 * project's work in hand, lie over its top start corner as art marks.
 * Both pictures fade in once they load, and inside a ui-tiles tile the
 * banner drifts closer and the logo rises while the tile is under the
 * pointer or has the keys. A press passes through to what lies under
 * it, such as the tile's link.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-project-banner
 *   .state.banner=${this.state.banner}
 *   .state.logo=${this.state.logo}></ui-project-banner>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   banner: '/images/tile1.jpg',
 *   logo: '/images/techno-mino.png',
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-tiles
 * ui-poster
 * ui-icon-tag
 * ui-hero-profile
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { pictureUrl } from 'uwc/core/media/pictureUrl.js';
/* A size, a position, or a repeat: two tokens at most, no css that could escape the declaration. */
const PICTURE_VALUE = /^[a-z0-9.%+-]+(?:\s+[a-z0-9.%+-]+)?$/i;
/**
 * The shown-state key for a picture slot.
 * @param {string} slot - banner or logo
 * @returns {string} bannerShown or logoShown
 */
function shownKey(slot) {
	if (slot === 'logo') {
		return 'logoShown';
	}
	return 'bannerShown';
}
/**
 * One picture knob, kept only when it is a plain css value.
 * @param {string[]} lines - The declarations being built.
 * @param {string} property - The custom property.
 * @param {string} value - The caller's value. '' keeps the sheet's default.
 */
function appendPicture(lines, property, value) {
	if (value === '' || !PICTURE_VALUE.test(value)) {
		return;
	}
	lines.push(`${property}: ${value}`);
}
/**
 * The inline style of one picture: its address, then any fill the caller set.
 * Empty address paints nothing. An empty knob leaves the sheet's default,
 * which is cover, centered, and not repeated.
 * @param {string} address - The picture.
 * @param {string} size - background-size. '' is cover.
 * @param {string} position - background-position. '' is center.
 * @param {string} repeatSetting - background-repeat. '' is no-repeat.
 * @returns {string} Declarations, or '' when there is no picture.
 */
function pictureStyle(address, size, position, repeatSetting) {
	if (address === '') {
		return '';
	}
	const lines = [`background-image: ${pictureUrl(address)}`];
	appendPicture(lines, '--picture-size', size);
	appendPicture(lines, '--picture-position', position);
	appendPicture(lines, '--picture-repeat', repeatSetting);
	return lines.join('; ');
}
export class UIProjectBanner extends WebComponent {
	static url = import.meta.url;
	static styles = {
		projectBanner: './index.css',
	};
	static state = {
		// The banner, filling the box as its background. '' leaves the logo on a plain wash.
		banner: '',
		// The logo, in a rounded frame in the middle of the banner. '' shows the banner alone.
		logo: '',
		// How the banner fills its box. '' is cover. contain and auto are the other fits, and a length tiles with bannerRepeat.
		bannerSize: '',
		// Where the banner sits in its box. '' is center.
		bannerPosition: '',
		// How the banner repeats. '' does not repeat. repeat tiles it.
		bannerRepeat: '',
		// The logo's own fill, position, and repeat. Each '' keeps that picture's default.
		logoSize: '',
		logoPosition: '',
		logoRepeat: '',
		// The address each picture last loaded from. A picture shows once its address loads.
		bannerShown: '',
		logoShown: '',
	};
	onInit() {
		this.pictureLoads = new Map();
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'banner',
			'logo',
		], this.syncPictures);
		this.syncPictures();
	}
	onDisconnect() {
		this.releasePictures();
	}
	// A load from either picture. The event's image says which one finished.
	handleEvent(domEvent) {
		this.notePicture(domEvent);
	}
	bannerLoaded() {
		return this.state.banner !== '' && this.state.bannerShown === this.state.banner;
	}
	logoLoaded() {
		return this.state.logo !== '' && this.state.logoShown === this.state.logo;
	}
	bannerPaint() {
		return pictureStyle(this.state.banner, this.state.bannerSize, this.state.bannerPosition, this.state.bannerRepeat);
	}
	logoPaint() {
		return pictureStyle(this.state.logo, this.state.logoSize, this.state.logoPosition, this.state.logoRepeat);
	}
	syncPictures() {
		this.armPicture('banner', this.state.banner);
		this.armPicture('logo', this.state.logo);
	}
	/**
	 * Start the load of one picture, or keep the load already in flight for that address.
	 * @param {string} slot - banner or logo
	 * @param {string} source - The address in state.
	 */
	armPicture(slot, source) {
		const current = this.pictureLoads.get(slot);
		if (current && current.source === source) {
			return;
		}
		if (current) {
			current.image.removeEventListener('load', this);
			this.pictureLoads.delete(slot);
		}
		if (source === '') {
			return;
		}
		const image = new Image();
		this.pictureLoads.set(slot, {
			source,
			image,
		});
		image.addEventListener('load', this);
		image.src = source;
		if (image.complete && image.naturalWidth > 0) {
			this.state[shownKey(slot)] = source;
		}
	}
	/**
	 * A picture finished loading. Ignore a load from an address that is no longer current.
	 * @param {Event} domEvent - The image's load event.
	 */
	notePicture(domEvent) {
		if (domEvent.type !== 'load') {
			return;
		}
		this.showLoaded('banner', domEvent.currentTarget);
		this.showLoaded('logo', domEvent.currentTarget);
	}
	/**
	 * Show one slot when the image that loaded is the one it is waiting on.
	 * @param {string} slot - banner or logo
	 * @param {EventTarget} image - The image that loaded.
	 */
	showLoaded(slot, image) {
		const record = this.pictureLoads.get(slot);
		if (!record || record.image !== image || this.state[slot] !== record.source) {
			return;
		}
		this.state[shownKey(slot)] = record.source;
	}
	releasePictures() {
		const loads = this.pictureLoads;
		if (!loads) {
			return;
		}
		for (const record of loads.values()) {
			record.image.removeEventListener('load', this);
		}
		loads.clear();
	}
	bannerPart() {
		if (!this.state.banner) {
			return '';
		}
		return this.htmlElement`<div class="project-banner-image" style=${this.bannerPaint} ?data-loaded=${this.bannerLoaded}></div>`;
	}
	logoPart() {
		if (!this.state.logo) {
			return '';
		}
		return this.htmlElement`
			<div class="project-banner-logo" data-art-edge ?data-loaded=${this.logoLoaded}>
				<div class="project-banner-logo-image" style=${this.logoPaint}></div>
			</div>`;
	}
	/*
	 * Both pictures are decoration: the words that name the project sit beside
	 * the banner, such as a tile's title. Marks slotted under badges, such as
	 * the project's work in hand, lie over the banner's top start corner.
	 */
	render() {
		this.html`
			<div class="project-banner">
				${this.bannerPart}
				${this.logoPart}
				<div class="project-banner-badges" data-art-marks data-direction="row" data-align="center" data-gap="xs" data-wrap>
					<slot name="badges"></slot>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-project-banner', UIProjectBanner);
