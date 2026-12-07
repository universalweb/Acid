/**
 * <i0-component name="hover-gallery" tag="ui-hover-gallery" version="1.0.3">
 *
 * NAME: hover-gallery
 * TAG: ui-hover-gallery
 * CATEGORY: base>media>gallery
 * TAGS: hover, gallery, scrub, product, pictures, preview
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A picture box that shows a different picture for each place the
 * pointer rests across it, and the first picture again when the pointer
 * leaves. Up to ten pictures, one invisible equal column each. A finger
 * scrubs sideways (touch-action pan-y) and the picture it ends on stays
 * after release: a lifted finger fires pointerleave, so release never
 * snaps back. One tab stop, role group, aria-roledescription image
 * gallery, named by aria.label, default Images; no tab stop with one
 * picture. Left and Right step and Home and End jump, and a polite live
 * region reads `Image 2 of 4: <alt>` after a key step only. Only the
 * first picture is fetched until the first pointer, finger, focus or
 * step. A swap waits until the new picture has loaded and decoded, so
 * the box never shows empty. The swap is an opacity-only crossfade, the
 * incoming picture over the held one, and it is instant under reduced
 * motion because the duration tokens collapse. A picture with no alt is
 * named by its place.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-hover-gallery
 *   .state.items=${this.state.shots}
 *   @hover-gallery:change=${this.handleChange}></ui-hover-gallery>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // hover-gallery:change detail.data is index, id.
 * static state = {
 *   picked: 0,
 *   shots: [
 *     {
 *       id: 'robot',
 *       src: '/images/robot-frien.jpg',
 *       alt: 'A small white robot in a blue UWC cape',
 *     },
 *     {
 *       id: 'mascots',
 *       src: '/images/uwc-cats.jpg',
 *       alt: 'The UWC mascots poster',
 *     },
 *     {
 *       id: 'mino',
 *       src: '/images/mino-viat-gundum.jpg',
 *       alt: 'Mino the cat in mech armour',
 *     },
 *     {
 *       id: 'bot',
 *       src: '/images/mino-bot.png',
 *       alt: 'Mino in a white mech suit and a blue UWC cape, thumbs up',
 *     },
 *   ],
 * };
 * handleChange(domEvent) {
 *   this.state.picked = domEvent.detail.data.index;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * hover-gallery:change { index:number, id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-product-card
 * ui-gallery
 * ui-product-gallery
 * ui-media-stage
 * ui-image
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	clamp,
	componentHTML,
	composeAria,
	WebComponent,
} from 'uwc';
import { textOf } from 'uwc/core/format/text.js';
import { rangeKeyValue } from 'uwc/core/forms/rangeKeys.js';
import { pointerHovers } from 'uwc/core/gestures/pointerHover.js';
import { inlineShareAt } from 'uwc/core/gestures/pointerShare.js';
import { decodePicture } from 'uwc/core/media/decodePicture.js';
import { isArray } from 'uwc/core/utilities.js';
// One invisible column per picture, and no more columns than this.
const MAX_PICTURES = 10;
const FITS = new Set([
	'cover',
	'contain',
]);
const INDICATORS = new Set([
	'over',
	'under',
	'none',
]);
const LOADINGS = new Set([
	'lazy',
	'eager',
]);
// The keys the gallery answers. The page keeps Up, Down and the page keys for its own scroll.
const STEP_KEYS = new Set([
	'ArrowLeft',
	'ArrowRight',
	'Home',
	'End',
]);
// How far a finger travels sideways before a press is a scrub and not a tap.
const SCRUB_THRESHOLD = 8;
export class UIHoverGallery extends WebComponent {
	static url = import.meta.url;
	static styles = {
		hoverGallery: './index.css',
	};
	static state = {
		// { id, src, alt } per picture. The first ten are the columns.
		items: [],
		// The picture on show. 0 is the one at rest.
		activeIndex: 0,
		// over | under | none: where the bars sit. none shows them only to the keys.
		indicator: 'over',
		// cover | contain
		fit: 'cover',
		// The picture box's aspect-ratio while nothing else sets its height. Empty keeps 4 / 3.
		aspect: '',
		// The first picture's loading. The rest wait for the first pointer, finger, focus or step.
		loading: 'lazy',
		// Screen-reader names. aria.label names the gallery.
		aria: {},
		// What the live region says after a key step.
		announcement: '',
		// Which way the lit bar last went: end or start. The edge it heads for leads.
		travel: 'end',
	};
	// The picture drawn on top: the active one, once it can paint.
	shownIndex = 0;
	// Every address that loaded or failed, so a swap never uncovers an empty box.
	readySources = new Set();
	// The pictures past the first take their src from the first pointer, finger, focus or step.
	primed = false;
	overflowWarned = false;
	scrubDrag = null;
	onConnect() {
		super.onConnect();
		this.observe('items', this.syncItems, {
			immediate: true,
		});
		this.observe('activeIndex', this.syncShown);
		this.observe('loading', this.reapplyPictures);
	}
	/*
	 * A finger scrubs: a sideways drag walks the columns, and the page keeps
	 * its vertical scroll (touch-action pan-y). The drag gates a tap from a
	 * scrub and swallows the click after one. A mouse or a pen needs no press:
	 * hovering is the walk.
	 */
	onMount() {
		this.scrubDrag = this.pointerDrag(this.refs.frame, {
			axis: 'x',
			threshold: SCRUB_THRESHOLD,
			enabled: this.acceptScrub,
			onPress: this.prime,
			onMove: this.handleScrubMove,
		});
	}
	pictureCount() {
		return isArray(this.state.items) ? Math.min(this.state.items.length, MAX_PICTURES) : 0;
	}
	// The active index held inside the pictures there are.
	activeIndexIn(count) {
		return clamp(Math.trunc(Number(this.state.activeIndex)), 0, Math.max(0, count - 1));
	}
	keepPicture(item, index) {
		return index < MAX_PICTURES;
	}
	/*
	 * A new set shows its active picture at once: there is no older picture
	 * of that set to hold. A set past the limit warns once and keeps its
	 * first ten.
	 */
	syncItems() {
		const total = isArray(this.state.items) ? this.state.items.length : 0;
		if (total > MAX_PICTURES && this.overflowWarned !== true) {
			this.overflowWarned = true;
			console.warn(`ui-hover-gallery: ${total} pictures; only the first ${MAX_PICTURES} are shown.`);
		}
		this.shownIndex = this.activeIndexIn(this.pictureCount());
		if (this.shownIndex !== 0) {
			this.primed = true;
		}
		this.reapplyPictures();
	}
	/*
	 * The active picture goes on top once it can paint. Until then the
	 * picture on show stays, so a slow picture never uncovers an empty box.
	 */
	syncShown() {
		const index = this.activeIndexIn(this.pictureCount());
		if (index !== 0) {
			this.prime();
		}
		if (index === this.shownIndex || !this.pictureReady(index)) {
			return;
		}
		this.shownIndex = index;
		this.reapplyPictures();
	}
	pictureReady(index) {
		return this.readySources.has(textOf(this.state.items?.[index]?.src));
	}
	// The pictures past the first take their src. Only the first is fetched before this.
	prime() {
		if (this.primed === true) {
			return;
		}
		this.primed = true;
		this.reapplyPictures();
	}
	reapplyPictures() {
		this.list('items')?.reapplyRowState();
	}
	/*
	 * A picture that loaded and decoded can paint. One that failed counts as
	 * ready too, so a broken address never holds the gallery on the last one.
	 */
	async handlePictureReady(domEvent, item) {
		const source = textOf(item?.src);
		if (source === '' || this.readySources.has(source)) {
			return;
		}
		const picture = domEvent.currentTarget;
		if (domEvent.type === 'load' && picture) {
			await decodePicture(picture);
		}
		this.readySources.add(source);
		this.syncShown();
	}
	/**
	 * Show one picture. The pointer, a finger and the keys all land here, so
	 * hover-gallery:change fires once per new picture and never for a host's
	 * own write.
	 * @param {number} index - The picture asked for.
	 * @param {boolean} [announce] - A key step: the live region says where it landed.
	 * @returns {void} Nothing.
	 */
	pick(index, announce = false) {
		const count = this.pictureCount();
		const next = clamp(index, 0, Math.max(0, count - 1));
		const current = this.activeIndexIn(count);
		if (announce === true) {
			this.state.announcement = this.positionWords(next);
		}
		if (next === current) {
			return;
		}
		this.prime();
		this.assignState({
			travel: next > current ? 'end' : 'start',
			activeIndex: next,
		});
		this.emit('hover-gallery:change', {
			index: next,
			id: this.state.items[next]?.id ?? '',
		});
	}
	// The column under a point: the box splits into one equal column per picture.
	pickAt(clientX) {
		const count = this.pictureCount();
		if (count < 2) {
			return;
		}
		const share = inlineShareAt(this.refs.stage, clientX);
		if (share === null) {
			return;
		}
		this.pick(Math.floor(share * count));
	}
	// A mouse or a pen over the box shows the picture of its column. A finger is the scrub's.
	handlePointerTrack(domEvent) {
		if (!pointerHovers(domEvent)) {
			return;
		}
		this.prime();
		this.pickAt(domEvent.clientX);
	}
	/*
	 * Leaving goes back to the picture at rest. A finger fires a leave as it
	 * lifts, so a scrub keeps the picture it ended on until the next touch.
	 */
	handlePointerLeave(domEvent) {
		if (!pointerHovers(domEvent)) {
			return;
		}
		this.pick(0);
	}
	handleFocusIn() {
		this.prime();
	}
	// Left and Right step one picture, Home and End go to the first and the last.
	handleKeydown(domEvent) {
		const count = this.pictureCount();
		if (count < 2 || !STEP_KEYS.has(domEvent.key)) {
			return;
		}
		const next = rangeKeyValue(domEvent, this.activeIndexIn(count), 1, 0, count - 1);
		if (next === null) {
			return;
		}
		domEvent.preventDefault();
		this.pick(next, true);
	}
	acceptScrub(domEvent) {
		return domEvent.pointerType === 'touch' && this.pictureCount() > 1;
	}
	handleScrubMove(drag) {
		this.pickAt(drag.clientX);
	}
	positionText(index) {
		return `Image ${index + 1} of ${this.pictureCount()}`;
	}
	positionWords(index) {
		const alt = textOf(this.state.items?.[index]?.alt);
		const position = this.positionText(index);
		return alt === '' ? position : `${position}: ${alt}`;
	}
	/*
	 * Paint for one picture. The list merges it over a copy of the item; the
	 * caller's item is never written. A picture with no alt is named by its
	 * place, so no picture is read out as its file name.
	 */
	pictureFlags(item, index) {
		return {
			shown: index === this.shownIndex,
			loading: index === 0 ? this.firstLoading() : 'lazy',
			source: index === 0 || this.primed === true ? textOf(item?.src) : '',
			label: textOf(item?.alt) || this.positionText(index),
		};
	}
	firstLoading() {
		return LOADINGS.has(this.state.loading) ? this.state.loading : 'lazy';
	}
	/*
	 * Every picture sits in the stage's one cell. Only the one on show is
	 * read out; the rest are hidden from the screen reader, so the stack does
	 * not read as ten pictures. loading comes before src, so a lazy picture
	 * never starts eagerly.
	 */
	pictureRow(item) {
		return this.partial`
			<img
				class="hover-gallery-picture"
				loading=${item.loading}
				decoding="async"
				draggable="false"
				src=${item.source}
				alt=${item.label}
				aria-hidden=${item.shown === true ? '' : 'true'}
				?data-shown=${item.shown}
				@load=${this.handlePictureReady}
				@error=${this.handlePictureReady}>`;
	}
	// Light row: one bar per picture. The lit bar travels over them.
	barRow() {
		return componentHTML`<span class="hover-gallery-bar" data-flex="1"></span>`;
	}
	fitValue() {
		return FITS.has(this.state.fit) ? this.state.fit : 'cover';
	}
	indicatorValue() {
		return INDICATORS.has(this.state.indicator) ? this.state.indicator : 'over';
	}
	// One picture has nothing to walk: no tab stop and no bars.
	tabStop() {
		return this.pictureCount() > 1 ? '0' : '';
	}
	barsHidden() {
		return this.pictureCount() < 2;
	}
	stageStyle() {
		const aspect = textOf(this.state.aspect);
		return aspect === '' ? '' : `--hover-gallery-aspect: ${aspect}`;
	}
	barsStyle() {
		const count = this.pictureCount();
		return `--hover-gallery-count: ${Math.max(1, count)}; --hover-gallery-index: ${this.activeIndexIn(count)}`;
	}
	groupAria() {
		return composeAria({
			roledescription: 'image gallery',
			label: 'Images',
		}, this.state.aria, null);
	}
	render() {
		this.html`
			<div
				class="hover-gallery"
				#frame
				role="group"
				tabindex=${this.tabStop}
				aria=${this.groupAria}
				data-direction="column"
				data-gap="sm"
				data-fit=${this.fitValue}
				data-indicator=${this.indicatorValue}
				@pointerover=${this.handlePointerTrack}
				@pointermove=${this.handlePointerTrack}
				@pointerleave=${this.handlePointerLeave}
				@focusin=${this.handleFocusIn}
				@keydown=${this.handleKeydown}>
				<div class="hover-gallery-stage" #stage data-grid data-columns="1" data-rows="1" style=${this.stageStyle}>
					${this.filter('items', this.pictureRow, this.keepPicture, {
						rowState: this.pictureFlags,
					})}
				</div>
				${this.barsPart}
				<div class="visually-hidden" role="status" aria-live="polite" aria-atomic="true">${this.state.announcement}</div>
			</div>
		`;
	}
	// The bars are in the DOM only while there are two or more pictures to walk. They read state alone.
	barsPart() {
		if (this.barsHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="hover-gallery-bars" aria-hidden="true" style=${this.barsStyle}>
				<div class="hover-gallery-track" data-direction="row">${this.filter('items', this.barRow, this.keepPicture)}</div>
				<span class="hover-gallery-lit" data-travel=${this.state.travel}></span>
			</div>
		`;
	}
}
customElements.define('ui-hover-gallery', UIHoverGallery);
