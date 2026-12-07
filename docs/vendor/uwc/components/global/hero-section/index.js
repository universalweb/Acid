/**
 * <i0-component name="hero-section" tag="ui-hero-section" version="2.3.8">
 *
 * NAME: hero-section
 * TAG: ui-hero-section
 * CATEGORY: base>media>titles
 * TAGS: hero, title, header, poster, backdrop, key-art, media, detail-page, profile
 * VERSION: 2.3.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-hero-section — the head of a work's page: a film, a series, an
 * album, a person. Art beside one display title, facts, badges, a
 * synopsis and the actions, over key art. artRatio and artSize shape
 * the art; artGallery makes it a gallery, and backdrops a set of stills
 * that give way one to the next behind it. With no key art the art is
 * blurred into the ground. The frame is a ui-section: a card by
 * default, or a page band, with its contentWidth and height. The rest
 * of the page is the caller's. Presets set it for one kind of work:
 * ui-hero-movie, ui-hero-show, ui-hero-episode, ui-hero-album,
 * ui-hero-profile, ui-hero-book and ui-hero-game.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-hero-section
 *   .state.eyebrow=${'Film'}
 *   .state.heading=${'Orbit Nine'}
 *   .state.text=${'A house cat in a borrowed cape crosses nine orbits.'}
 *   .state.art=${this.state.poster}
 *   .state.facts=${this.state.facts}
 *   .state.trailerLabel=${'Trailer'}
 *   .state.favorite=${this.state.favorite}
 *   @hero-section:play=${this.handlePlay}
 *   @hero-section:favorite=${this.handleFavorite}>
 *   <ui-badge slot="badges" .state.label=${'4K'}></ui-badge>
 * </ui-hero-section>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // hero-section:play carries no fields. The parent starts playback.
 * // hero-section:favorite detail.data is favorite. The parent writes the flag.
 * // hero-section:trailer carries no fields. hero-section:watched detail.data is watched.
 * static state = {
 *   poster: '/images/orbit-nine.jpg',
 *   favorite: false,
 *   playing: false,
 *   facts: [
 *     {
 *       id: 'year',
 *       label: '2026',
 *     },
 *   ],
 * };
 * handlePlay() {
 *   this.state.playing = true;
 * }
 * handleFavorite(domEvent) {
 *   this.state.favorite = domEvent.detail.data.favorite;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * hero-section:play
 * hero-section:trailer
 * hero-section:favorite
 * hero-section:watched
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-hero-movie
 * ui-hero-show
 * ui-hero-episode
 * ui-hero-album
 * ui-hero-profile
 * ui-hero-book
 * ui-hero-game
 * ui-poster
 * ui-gallery
 * ui-carousel
 * ui-avatar
 * ui-media-row
 * ui-heart-button
 * ui-check-button
 * ui-meta-list
 * ui-product-detail
 * ui-section
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar/index.js';
import 'uwc/button/index.js';
import 'uwc/carousel/index.js';
import 'uwc/check-button/index.js';
import 'uwc/gallery/index.js';
import 'uwc/heart-button/index.js';
import 'uwc/meta-list/index.js';
import 'uwc/text/index.js';
import 'uwc/poster/index.js';
import 'uwc/section/index.js';
import { isArray, WebComponent } from 'uwc';
import { syncSlotPresence } from 'uwc/core/dom/slots.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import { blank, textOf } from 'uwc/core/format/text.js';
import { keyArtBackdrop } from 'uwc/core/media/keyArt.js';
import { pictureSlides } from 'uwc/core/media/mediaItems.js';
// Until a page sets its own pace, a backdrop set holds each still this long.
const BACKDROP_INTERVAL = 8000;
const INITIALS = 'initials';
export class UIHeroSection extends WebComponent {
	static url = import.meta.url;
	static styles = {
		keyArt: '../../core/media/key-art.css',
		'hero-section': './index.css',
	};
	static state = {
		/*
		 * card is a framed panel that keeps its room on every side. band is a
		 * page band: square, with no border, padded as the page's other bands are,
		 * so its copy lines up with theirs.
		 */
		frame: 'card',
		// ui-section's contentWidth. fill runs the copy across the hero; measure holds it to --section-measure.
		contentWidth: 'fill',
		// ui-section's height. screen is at least the screen tall, its content centred down it.
		height: 'auto',
		heading: '',
		eyebrow: '',
		text: '',
		art: '',
		artRatio: '2/3',
		artSize: 'md',
		// Two or more stills are a gallery in the art's place. One is the art.
		artGallery: [],
		// initials: with no picture, the heading's initials fill the art's place.
		artFallback: 'none',
		backgroundImage: '',
		backgroundVideo: '',
		// Two or more stills dissolve one into the next behind the hero.
		backdrops: [],
		backdropInterval: BACKDROP_INTERVAL,
		// How one backdrop gives way to the next: ui-carousel's transition, fade by default.
		backdropTransition: 'fade',
		facts: [],
		playLabel: 'Play',
		playIcon: 'play',
		trailerLabel: '',
		trailerIcon: 'clapperboard',
		// Names the heart and its tooltip. Empty leaves the heart out.
		favoriteLabel: 'Favorite',
		watchedLabel: 'Watched',
		favorite: false,
		watched: false,
		// True while the art slot holds content. Written by syncSlotFlags so the layout's one art spot sees it.
		artSlotted: false,
		// The carousel's slides, built from backdrops by syncBackdrops.
		backdropSlides: [],
		// The pointer and focus in the hero. A backdrop set holds still while either is.
		pointerInside: false,
		focusInside: false,
	};
	onConnect() {
		super.onConnect();
		this.observe('backdrops', this.syncBackdrops, {
			immediate: true,
		});
	}
	onRendered() {
		this.syncSlotFlags();
	}
	syncBackdrops() {
		this.state.backdropSlides = pictureSlides(this.state.backdrops);
	}
	// Any frame but band is the card.
	frameName() {
		return this.state.frame === 'band' ? 'band' : 'card';
	}
	sectionBorder() {
		return this.frameName() === 'card';
	}
	sectionRadius() {
		return this.frameName() === 'card' ? 'lg' : 'none';
	}
	// The card pads md, which its sheet sets to the hero's room. A band takes the section's own steps.
	sectionPadding() {
		return this.frameName() === 'card' ? 'md' : 'auto';
	}
	// An empty badge row or detail row would still take a gap in the copy column.
	syncSlotFlags() {
		const art = syncSlotPresence(this, this.refs.art_slot, this.refs.artwrap, null);
		syncSlotPresence(this, this.refs.badges_slot, this.refs.badgeswrap, null);
		syncSlotPresence(this, this.refs.detail_slot, this.refs.detailwrap, null);
		if (this.state.artSlotted !== art) {
			this.state.artSlotted = art;
		}
	}
	hasGallery() {
		const gallery = this.state.artGallery;
		return isArray(gallery) && gallery.length > 1;
	}
	// The still beside the title: the art, or a gallery's only picture.
	artImage() {
		if (!blank(this.state.art)) {
			return this.state.art;
		}
		const gallery = this.state.artGallery;
		if (isArray(gallery) && gallery.length === 1) {
			return textOf(gallery[0]?.src);
		}
		return '';
	}
	hasInitials() {
		return this.state.artFallback === INITIALS && !this.hasGallery() && blank(this.artImage());
	}
	// The poster draws a still, a gallery or the initials. Each takes the art column.
	posterShown() {
		return !blank(this.artImage()) || this.hasGallery() || this.hasInitials();
	}
	posterHidden() {
		return !this.posterShown() || this.state.artSlotted === true;
	}
	posterSrc() {
		if (this.hasGallery()) {
			return '';
		}
		return this.artImage();
	}
	// A gallery or the initials sit in the poster's preview stage, framed like a still.
	framedArt() {
		return this.hasGallery() || this.hasInitials();
	}
	previewArt() {
		if (this.hasGallery()) {
			return this.htmlElement`
				<ui-gallery class="hero-section-gallery" slot="preview" part="gallery" .state.items=${this.state.artGallery} .state.showThumbs=${false} .state.showToolbar=${false} .state.showDots=${true} .state.fit=${'cover'} .state.radius=${'none'} style=${this.galleryStyle()}></ui-gallery>
			`;
		}
		if (this.hasInitials()) {
			return this.htmlElement`
				<ui-avatar class="hero-section-initials" slot="preview" .state.name=${this.state.heading} .state.radius=${'square'}></ui-avatar>
			`;
		}
		return '';
	}
	// The gallery's stage takes the art's shape, so it fills the frame edge to edge.
	galleryStyle() {
		if (blank(this.state.artRatio)) {
			return '';
		}
		return `--media-stage-aspect: ${this.state.artRatio}`;
	}
	// The art column: the poster, or what the art slot holds in its place.
	hasArt() {
		return this.posterShown() || this.state.artSlotted === true;
	}
	// Every button off leaves no empty row taking a gap in the copy column.
	actionsHidden() {
		return blank(this.state.playLabel) && blank(this.state.trailerLabel) && blank(this.state.favoriteLabel) && blank(this.state.watchedLabel);
	}
	/*
	 * Key art is the caller's still, loop or set of stills. With none, the
	 * art is the still and the sheet blurs it, so every hero has a ground in
	 * its own colours.
	 */
	ownArt() {
		return !blank(this.state.backgroundImage) || !blank(this.state.backgroundVideo) || this.state.backdropSlides.length > 0;
	}
	ambientImage() {
		const image = this.artImage();
		if (!blank(image) || !this.hasGallery()) {
			return image;
		}
		return textOf(this.state.artGallery[0]?.src);
	}
	ambient() {
		return !this.ownArt() && !blank(this.ambientImage());
	}
	hasBackdrop() {
		return this.ownArt() || this.ambient();
	}
	// Two or more backdrops dissolve. One is the still when backgroundImage leaves the place empty.
	backdropSet() {
		return this.state.backdropSlides.length > 1;
	}
	backdropStill() {
		if (!blank(this.state.backgroundImage)) {
			return this.state.backgroundImage;
		}
		return this.state.backdropSlides[0]?.image ?? '';
	}
	keyArt() {
		if (this.backdropSet()) {
			return keyArtBackdrop(this, '', '', this.backdropCarousel());
		}
		if (this.ambient()) {
			return keyArtBackdrop(this, this.ambientImage(), '');
		}
		return keyArtBackdrop(this, this.backdropStill(), this.state.backgroundVideo);
	}
	/*
	 * The set is a fill carousel under the scrim, with no dots, arrows, drag or
	 * keys: the layer is aria-hidden and takes no pointer. Its pace and its
	 * pause are method spots, so a pause or a new pace patches this one
	 * carousel and keyArt never paints another.
	 */
	backdropCarousel() {
		return this.htmlElement`
			<ui-carousel class="key-art-set" .state.items=${this.state.backdropSlides} .state.transition=${this.state.backdropTransition} .state.fill=${true} .state.indicators=${'none'} .state.arrows=${false} .state.drag=${false} .state.keyboard=${false} .state.interval=${this.backdropPace} .state.autoplay=${this.backdropPlaying}></ui-carousel>
		`;
	}
	backdropPace() {
		const pace = Number(this.state.backdropInterval);
		if (pace > 0) {
			return pace;
		}
		return BACKDROP_INTERVAL;
	}
	// The set holds still under the pointer, while focus is in the hero, at an interval of 0, and under reduced motion.
	backdropPlaying() {
		return Number(this.state.backdropInterval) > 0 && !this.state.pointerInside && !this.state.focusInside && !prefersReducedMotion();
	}
	handlePointerEnter() {
		this.state.pointerInside = true;
	}
	handlePointerLeave() {
		this.state.pointerInside = false;
	}
	handleFocusIn() {
		this.state.focusInside = true;
	}
	handleFocusOut() {
		this.state.focusInside = false;
	}
	factsHidden() {
		const facts = this.state.facts;
		return !isArray(facts) || facts.length === 0;
	}
	handlePlay() {
		this.emit('hero-section:play', {});
	}
	handleTrailer() {
		this.emit('hero-section:trailer', {});
	}
	handleFavorite(domEvent) {
		this.emit('hero-section:favorite', {
			favorite: domEvent.detail.data.pressed === true,
		});
	}
	handleWatched(domEvent) {
		this.emit('hero-section:watched', {
			watched: domEvent.detail.data.pressed === true,
		});
	}
	render() {
		this.html`
			<ui-section class="hero-section" part="hero" data-frame=${this.frameName} .state.tone=${'panel'} .state.border=${this.sectionBorder} .state.radius=${this.sectionRadius} .state.padding=${this.sectionPadding} .state.contentWidth=${this.state.contentWidth} .state.height=${this.state.height} ?data-backdrop=${this.hasBackdrop} ?data-picture-ground=${this.hasBackdrop} ?data-ambient=${this.ambient} @pointerenter=${this.handlePointerEnter} @pointerleave=${this.handlePointerLeave} @focusin=${this.handleFocusIn} @focusout=${this.handleFocusOut}>
				${this.keyArt}
				<div class="hero-section-layout" ?data-art=${this.hasArt} data-art-size=${this.state.artSize}>
					${this.posterPart}
					<div class="hero-section-art-slot" #artwrap><slot name="art" #art_slot @slotchange=${this.syncSlotFlags}></slot></div>
					<div class="hero-section-copy" data-direction="column" data-gap="md">
						<div class="hero-section-titles" data-direction="column" data-gap="xs">
							${this.eyebrowPart}
							<ui-text part="heading" .state.text=${this.state.heading} .state.variant=${'display'}></ui-text>
							${this.factsPart}
						</div>
						<div class="hero-section-badges" ?data-art-marks=${this.hasBackdrop} data-direction="row" data-align="center" data-gap="xs" data-wrap #badgeswrap>
							<slot name="badges" #badges_slot @slotchange=${this.syncSlotFlags}></slot>
						</div>
						${this.textPart}
						${this.actionsPart}
						<div class="hero-section-detail" #detailwrap>
							<slot #detail_slot @slotchange=${this.syncSlotFlags}></slot>
						</div>
					</div>
				</div>
			</ui-section>
		`;
	}
	// The poster is in the DOM only while there is art to draw and the art slot is empty. artSlotted is state, written by syncSlotFlags.
	posterPart() {
		if (this.posterHidden()) {
			return '';
		}
		return this.htmlElement`<ui-poster class="hero-section-art" part="art" .state.src=${this.posterSrc} .state.ratio=${this.state.artRatio} .state.framed=${this.framedArt}>${this.previewArt}</ui-poster>`;
	}
	// The eyebrow is in the DOM only while it has words.
	eyebrowPart() {
		if (blank(this.state.eyebrow)) {
			return '';
		}
		return this.htmlElement`<ui-text part="eyebrow" .state.text=${this.state.eyebrow} .state.variant=${'overline'} .state.tone=${'muted'}></ui-text>`;
	}
	// The facts line is in the DOM only while there are facts.
	factsPart() {
		if (this.factsHidden()) {
			return '';
		}
		return this.htmlElement`<ui-meta-list class="hero-section-facts" part="facts" .state.items=${this.state.facts}></ui-meta-list>`;
	}
	// The body text is in the DOM only while it has words.
	textPart() {
		if (blank(this.state.text)) {
			return '';
		}
		return this.htmlElement`<ui-text class="hero-section-text" part="text" .state.text=${this.state.text} .state.tone=${'muted'}></ui-text>`;
	}
	// The action row is in the DOM only while some button has a label, and holds only the buttons that do.
	actionsPart() {
		if (this.actionsHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="hero-section-actions" part="actions" data-direction="row" data-align="center" data-gap="sm" data-wrap>
				${this.playPart}
				${this.trailerPart}
				${this.favoritePart}
				${this.watchedPart}
			</div>
		`;
	}
	playPart() {
		if (blank(this.state.playLabel)) {
			return '';
		}
		return this.htmlElement`<ui-button .state.text=${this.state.playLabel} .state.leadicon=${this.state.playIcon} .state.tone=${'primary'} .state.size=${'lg'} @button:click=${this.handlePlay}></ui-button>`;
	}
	trailerPart() {
		if (blank(this.state.trailerLabel)) {
			return '';
		}
		return this.htmlElement`<ui-button .state.text=${this.state.trailerLabel} .state.leadicon=${this.state.trailerIcon} .state.variant=${'outline'} .state.size=${'lg'} @button:click=${this.handleTrailer}></ui-button>`;
	}
	favoritePart() {
		if (blank(this.state.favoriteLabel)) {
			return '';
		}
		return this.htmlElement`<ui-heart-button .state.tooltip=${this.state.favoriteLabel} .state.pressed=${this.state.favorite === true} .state.variant=${'solid'} .state.size=${'lg'} .state.circle=${true} @heart-button:toggle=${this.handleFavorite}></ui-heart-button>`;
	}
	watchedPart() {
		if (blank(this.state.watchedLabel)) {
			return '';
		}
		return this.htmlElement`<ui-check-button .state.tooltip=${this.state.watchedLabel} .state.pressed=${this.state.watched === true} .state.variant=${'outline'} .state.size=${'lg'} .state.circle=${true} @check-button:toggle=${this.handleWatched}></ui-check-button>`;
	}
}
customElements.define('ui-hero-section', UIHeroSection);
