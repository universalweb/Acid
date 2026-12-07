/**
 * <i0-component name="audio-player" tag="ui-audio-player" version="1.2.6">
 *
 * NAME: audio-player
 * TAG: ui-audio-player
 * VERSION: 1.2.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-audio-player — a player for music and recordings: artwork, a title
 * and an artist, a seek bar with the clock, play and pause, 10 second
 * skips, mute, volume and speed. The cover and the banner are
 * ui-gallery parts: a set slides under a drag, and a press opens the
 * art in a lightbox unless the page takes the press. It extends the
 * shared media player transport, so its keys and its events match
 * ui-video-player.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-audio-player
 *   .state.src=${this.state.src}
 *   .state.heading=${'Low Gravity'}
 *   .state.artist=${'The Helmets'}
 *   .state.artworkSrc=${this.state.artworkSrc}
 *   @audio-player:complete=${this.handleNextTrack}></ui-audio-player>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // audio-player:complete detail.data is src. play, pause, change and error carry src too. error also carries message.
 * static state = {
 *   src: '/audio/low-gravity.mp3',
 *   artworkSrc: '/images/cover.jpg',
 *   played: '',
 * };
 * handleNextTrack(domEvent) {
 *   this.state.played = domEvent.detail.data.src;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * audio-player:play
 * audio-player:pause
 * audio-player:change
 * audio-player:complete
 * audio-player:error
 * audio-player:artwork { src:string, part:string, index:number, image:string }
 * audio-player:like { src:string, liked }
 * audio-player:favorite { src:string, favorite }
 * audio-player:bookmark { src:string, bookmarked }
 * audio-player:share { src:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-video-player
 * ui-hero-section
 * ui-media-row
 * ui-track-section
 * ui-gallery
 * ui-media-lightbox
 * ui-heart-button
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/gallery/index.js';
import 'uwc/heart-button/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/menu/index.js';
import 'uwc/slider/index.js';
import { stopEvent } from 'uwc/core/events/handlers.js';
import { blank } from 'uwc/core/format/text.js';
import { dominantColor } from 'uwc/core/media/dominantColor.js';
import { pictureItems } from 'uwc/core/media/mediaItems.js';
import { UIMediaPlayer } from 'uwc/core/media/mediaPlayer.js';
import { PLAYBACK_RATE_ITEMS } from 'uwc/core/media/mediaTransport.js';
import { isTrue } from 'uwc/core/utilities.js';
const ARTWORK = new Set([
	'cover', 'disc', 'banner', 'hidden',
]);
/*
 * What one part of the art shows: a set of two or more pictures, or its one
 * picture, the part's own source or else the set's first.
 */
function artItems(set, single) {
	if (set.length > 1) {
		return set;
	}
	return pictureItems([blank(single) ? set[0]?.src : single]);
}
export class UIAudioPlayer extends UIMediaPlayer {
	static url = import.meta.url;
	static styles = {
		mediaSeek: '../../core/media/media-seek.css',
		audioPlayer: './index.css',
	};
	static state = {
		artist: '',
		artworkSrc: '',
		// Two or more covers are a set to swipe through. One is the cover.
		artworkGallery: [],
		artwork: 'cover',
		// The band behind the cover. With no banner it takes the cover's own colour.
		bannerSrc: '',
		// Two or more banners are a set to swipe through behind the cover.
		banners: [],
		/*
		 * A press on the cover or the banner opens it in a lightbox. false
		 * leaves the press to the page, which hears audio-player:artwork.
		 */
		lightbox: true,
		// card stacks the band over the controls. compact sets it beside them.
		layout: 'card',
		// Each label names its button, and an empty label leaves it out.
		likeLabel: '',
		favoriteLabel: '',
		bookmarkLabel: '',
		shareLabel: '',
		// The owner writes these back from the events, so a refused change never shows.
		liked: false,
		favorite: false,
		bookmarked: false,
		// The speed menu's rows.
		rateItems: PLAYBACK_RATE_ITEMS,
		// Internal: the pictures each part shows, the cover in view, and its colour.
		coverItems: [],
		bannerItems: [],
		coverIndex: 0,
		tint: '',
	};
	// The cover whose colour is being read. A late answer for another cover is dropped.
	tintSource = '';
	onConnect() {
		super.onConnect();
		this.observe([
			'artworkGallery',
			'artworkSrc',
			'artwork',
		], this.syncCovers, {
			immediate: true,
		});
		this.observe([
			'banners',
			'bannerSrc',
		], this.syncBanners, {
			immediate: true,
		});
		this.observe([
			'artwork',
			'coverItems',
			'coverIndex',
		], this.syncTint, {
			immediate: true,
		});
	}
	/*
	 * The covers, from the first: a set, or the one cover. disc art is one
	 * record, so a set shows its first.
	 */
	syncCovers() {
		const covers = pictureItems(this.state.artworkGallery);
		this.assignState({
			coverItems: artItems(this.artworkToken() === 'disc' ? covers.slice(0, 1) : covers, this.state.artworkSrc),
			coverIndex: 0,
		});
	}
	syncBanners() {
		this.state.bannerItems = artItems(pictureItems(this.state.banners), this.state.bannerSrc);
	}
	/*
	 * The band takes the colour most of the cover in view is made of. The
	 * colour is read once the picture loads; an answer for a cover that has
	 * since changed is dropped.
	 */
	async syncTint() {
		const picture = this.tintPicture();
		this.tintSource = picture;
		const color = await dominantColor(picture);
		if (this.tintSource === picture && this.state.tint !== color) {
			this.state.tint = color;
		}
	}
	tintPicture() {
		if (this.artworkToken() === 'hidden') {
			return '';
		}
		return this.state.coverItems[this.state.coverIndex]?.src ?? '';
	}
	eventPrefix() {
		return 'audio-player';
	}
	mediaKind() {
		return 'audio';
	}
	cssPrefix() {
		return 'audio-player';
	}
	statusCopy() {
		return {
			icon: 'audio-lines',
			emptyTitle: 'No audio source',
			emptyHint: 'Pass src to load a track.',
			errorTitle: 'Couldn\'t load audio',
		};
	}
	regionLabel() {
		return this.state.heading || 'Audio player';
	}
	artworkToken() {
		const token = String(this.state.artwork || 'cover');
		return ARTWORK.has(token) ? token : 'cover';
	}
	layoutToken() {
		return this.state.layout === 'compact' ? 'compact' : 'card';
	}
	// hidden art leaves the band out: the page already shows the cover.
	bandHidden() {
		return this.artworkToken() === 'hidden';
	}
	// banner art is the band alone, with no cover on it.
	coverHidden() {
		return this.artworkToken() === 'banner';
	}
	tinted() {
		return this.state.tint !== '';
	}
	tintStyle() {
		return this.state.tint === '' ? '' : `--audio-player-tint:${this.state.tint}`;
	}
	/*
	 * Each part of the art is a gallery that fills its box and is cut to it. A
	 * set steps under a drag or a dot, and a press opens the lightbox unless the
	 * page takes the press. The gallery's own events stop here; the player
	 * speaks for them. Each part has its own template: one call site builds
	 * one root.
	 *
	 * Behind the cover: the banners. banner art with no banner lays the covers
	 * across the band. With nothing the band shows the cover's colour.
	 */
	groundLayer() {
		if (this.bandHidden()) {
			return '';
		}
		if (this.state.bannerItems.length > 0) {
			return this.htmlElement`
				<ui-gallery class="audio-player-art" .state.items=${this.state.bannerItems}
					.state.fill=${true} .state.fit=${'cover'} .state.radius=${'none'}
					.state.showThumbs=${false} .state.showToolbar=${false} .state.showNav=${false} .state.showDots=${true}
					.state.lightbox=${this.state.lightbox}
					@gallery:select=${stopEvent} @gallery:activate=${this.handleBannerPress}
					@gallery:open=${stopEvent} @gallery:close=${stopEvent}></ui-gallery>
			`;
		}
		if (this.artworkToken() !== 'banner') {
			return '';
		}
		return this.coverPicture();
	}
	coverLayer() {
		if (this.bandHidden() || this.coverHidden()) {
			return '';
		}
		return this.coverPicture();
	}
	// The covers, or a music glyph when there is none. A disc turns while the track plays.
	coverPicture() {
		if (this.state.coverItems.length === 0) {
			return this.htmlElement`<ui-icon class="audio-player-cover-glyph" .state.name=${'music'} .state.size=${'lg'}></ui-icon>`;
		}
		return this.htmlElement`
			<ui-gallery class=${this.coverArtClass} .state.items=${this.state.coverItems}
				.state.fill=${true} .state.fit=${'cover'} .state.radius=${'none'}
				.state.showThumbs=${false} .state.showToolbar=${false} .state.showNav=${false} .state.showDots=${true}
				.state.lightbox=${this.state.lightbox}
				@gallery:select=${this.handleCoverSelect} @gallery:activate=${this.handleCoverPress}
				@gallery:open=${stopEvent} @gallery:close=${stopEvent}></ui-gallery>
		`;
	}
	coverArtClass() {
		return this.artworkToken() === 'disc' ? 'audio-player-art animation-spin' : 'audio-player-art';
	}
	// A drag or a dot moved the covers. The band takes the colour of the cover in view.
	handleCoverSelect(domEvent) {
		domEvent.stopPropagation();
		this.state.coverIndex = Number(domEvent.detail?.data?.index) || 0;
	}
	handleCoverPress(domEvent) {
		this.emitArtwork('cover', domEvent);
	}
	handleBannerPress(domEvent) {
		this.emitArtwork('banner', domEvent);
	}
	/*
	 * A press on the art. With the lightbox off it is the page's: the player
	 * names the part and the picture, beside the track's src as every one of
	 * its events carries.
	 */
	emitArtwork(part, domEvent) {
		domEvent.stopPropagation();
		if (isTrue(this.state.lightbox)) {
			return;
		}
		const data = domEvent.detail?.data;
		this.emitTransport('artwork', {
			part,
			index: Number(data?.index) || 0,
			image: data?.item?.src ?? '',
		});
	}
	artistHidden() {
		return !this.state.artist;
	}
	copyHidden() {
		return !this.state.heading && !this.state.artist;
	}
	actionsHidden() {
		return blank(this.state.likeLabel) && blank(this.state.favoriteLabel) && blank(this.state.bookmarkLabel) && blank(this.state.shareLabel);
	}
	// The seek rail breathes while the track loads.
	railClass() {
		return isTrue(this.state.loading) ? 'media-seek-rail animation-pulse' : 'media-seek-rail';
	}
	/*
	 * Each toggle asks for the other state and the player passes the ask on
	 * with its src. The owner writes liked, favorite or bookmarked back.
	 */
	handleLike(domEvent) {
		domEvent.stopPropagation();
		this.emitTransport('like', {
			liked: domEvent.detail.data.pressed === true,
		});
	}
	handleFavorite(domEvent) {
		domEvent.stopPropagation();
		this.emitTransport('favorite', {
			favorite: domEvent.detail.data.pressed === true,
		});
	}
	handleBookmark(domEvent) {
		domEvent.stopPropagation();
		this.emitTransport('bookmark', {
			bookmarked: domEvent.detail.data.pressed === true,
		});
	}
	handleShare(domEvent) {
		domEvent.stopPropagation();
		this.emitTransport('share');
	}
	// Each optional part is in the DOM only while it shows. emptyPart and errorPart, the phase blocks, come from UIMediaPlayer.
	coverPart() {
		if (this.coverHidden()) {
			return '';
		}
		return this.htmlElement`<div class="audio-player-cover" data-art-edge>${this.coverLayer}</div>`;
	}
	bandPart() {
		if (this.bandHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="audio-player-band" ?data-tinted=${this.tinted} style=${this.tintStyle}>
				<div class="audio-player-ground">${this.groundLayer}</div>
				${this.coverPart}
			</div>
		`;
	}
	artistPart() {
		if (this.artistHidden()) {
			return '';
		}
		return this.htmlElement`<div class="audio-player-artist">${this.state.artist}</div>`;
	}
	copyPart() {
		if (this.copyHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="audio-player-copy" data-direction="column" data-gap="2xs">
				<div class="audio-player-heading">${this.state.heading}</div>
				${this.artistPart}
			</div>
		`;
	}
	likePart() {
		if (blank(this.state.likeLabel)) {
			return '';
		}
		return this.htmlElement`<ui-heart-button class="audio-player-like" .state.icon=${'thumbs-up'} .state.tooltip=${this.state.likeLabel} .state.pressed=${this.state.liked === true} .state.size=${'sm'} .state.circle=${true} @heart-button:toggle=${this.handleLike}></ui-heart-button>`;
	}
	favoritePart() {
		if (blank(this.state.favoriteLabel)) {
			return '';
		}
		return this.htmlElement`<ui-heart-button class="audio-player-favorite" .state.tooltip=${this.state.favoriteLabel} .state.pressed=${this.state.favorite === true} .state.size=${'sm'} .state.circle=${true} @heart-button:toggle=${this.handleFavorite}></ui-heart-button>`;
	}
	bookmarkPart() {
		if (blank(this.state.bookmarkLabel)) {
			return '';
		}
		return this.htmlElement`<ui-heart-button class="audio-player-bookmark" .state.icon=${'bookmark'} .state.tooltip=${this.state.bookmarkLabel} .state.pressed=${this.state.bookmarked === true} .state.size=${'sm'} .state.circle=${true} @heart-button:toggle=${this.handleBookmark}></ui-heart-button>`;
	}
	sharePart() {
		if (blank(this.state.shareLabel)) {
			return '';
		}
		return this.htmlElement`<ui-icon-button class="audio-player-share" .state.icon=${'share-2'} .state.tooltip=${this.state.shareLabel} .state.size=${'sm'} .state.circle=${true} @icon-button:click=${this.handleShare}></ui-icon-button>`;
	}
	actionsPart() {
		if (this.actionsHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="audio-player-actions" data-direction="row" data-align="center" data-gap="2xs">
				${this.likePart}
				${this.favoritePart}
				${this.bookmarkPart}
				${this.sharePart}
			</div>
		`;
	}
	render() {
		this.html`
			<div class="audio-player" #shell
				data-phase=${this.phaseToken}
				data-artwork=${this.artworkToken}
				data-layout=${this.layoutToken}
				?data-playing=${this.state.playing}
				?data-muted=${this.state.muted}
				?data-loading=${this.state.loading}
				role="region"
				aria-label=${this.regionLabel}
				@keydown=${this.handleKeydown}>
				<audio #media
					preload="metadata"
					@play=${this.handleNativePlay}
					@pause=${this.handleNativePause}
					@ended=${this.handleEnded}
					@loadedmetadata=${this.handleMeta}
					@canplay=${this.handleCanPlay}
					@timeupdate=${this.handleTimeUpdate}
					@progress=${this.handleProgress}
					@waiting=${this.handleWaiting}
					@playing=${this.handlePlaying}
					@error=${this.handleError}
					@emptied=${this.handleEmptied}
					@loadstart=${this.handleLoadStart}></audio>
				<div class="audio-player-live visually-hidden" #live aria-live="polite" aria-atomic="true"></div>
				${this.bandPart}
				<div class="audio-player-body">
					<div class="audio-player-head" data-direction="row" data-align="start" data-justify="between" data-gap="sm">
						${this.copyPart}
						${this.actionsPart}
					</div>
					${this.emptyPart}
					${this.errorPart}
					<div class="audio-player-seek-row" data-direction="row" data-align="center" data-gap="md" ?hidden=${this.chromeHidden}>
						<span #elapsed class="media-seek-time">0:00</span>
						<div class="media-seek-stack">
							<div class=${this.railClass} aria-hidden="true"></div>
							<input #seek class="media-seek" type="range" min="0" max="0" value="0" step="0.01" aria-label="Seek"
								@input=${this.handleSeekInput} @change=${this.handleSeekChange}>
						</div>
						<span #total class="media-seek-time">0:00</span>
					</div>
					<div class="audio-player-transport" ?hidden=${this.chromeHidden}>
						<div class="audio-player-cluster" data-direction="row" data-align="center" data-gap="sm">
							<ui-icon-button class="audio-player-skip" .state.icon=${'rotate-ccw'} .state.size=${'sm'} .state.iconSize=${'sm'} .state.circle=${true} .state.tooltip=${'Back 10 seconds'} @icon-button:click=${this.handleSkipBack}></ui-icon-button>
							<ui-icon-button class="audio-player-play" .state.icon=${this.playIcon} .state.variant=${'solid'} .state.tone=${'primary'} .state.size=${'md'} .state.iconSize=${'md'} .state.circle=${true}
								.state.loading=${this.playLoading} .state.disabled=${this.playDisabled} .state.tooltip=${this.playLabel} @icon-button:click=${this.handlePlayToggle}></ui-icon-button>
							<ui-icon-button class="audio-player-skip" .state.icon=${'rotate-cw'} .state.size=${'sm'} .state.iconSize=${'sm'} .state.circle=${true} .state.tooltip=${'Forward 10 seconds'} @icon-button:click=${this.handleSkipForward}></ui-icon-button>
						</div>
						<div class="audio-player-gain" data-direction="row" data-align="center" data-gap="2xs">
							<ui-icon-button class="audio-player-mute" .state.icon=${this.volumeIcon} .state.size=${'sm'} .state.iconSize=${'sm'} .state.circle=${true} .state.pressed=${this.state.muted === true} .state.tooltip=${this.muteLabel} @icon-button:click=${this.handleMute}></ui-icon-button>
							<ui-slider class="audio-player-volume" .state.min=${0} .state.max=${100} .state.value=${this.volumePercent} .state.label=${'Volume'} .state.valueSuffix=${'%'} @slider:input=${this.handleVolumeSlide}></ui-slider>
							<ui-menu class="audio-player-rate" .state.selection=${'single'} .state.items=${this.state.rateItems} .state.value=${this.rateValue} .state.variant=${'text'} .state.size=${'sm'} .state.aria.label=${'Playback speed'} @menu:change=${this.handleRatePick}></ui-menu>
						</div>
					</div>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-audio-player', UIAudioPlayer);
