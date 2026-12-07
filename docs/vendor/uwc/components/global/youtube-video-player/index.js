/**
 * <i0-component name="youtube-video-player" tag="ui-youtube-video-player" version="2.0.7">
 *
 * NAME: youtube-video-player
 * TAG: ui-youtube-video-player
 * VERSION: 2.0.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-youtube-video-player — A YouTube video that shows a light preview
 * and loads the full player only when pressed. It is a lite YouTube
 * facade (zero-dep, no build). Shows the thumbnail + a play button and
 * loads ZERO YouTube code until the user clicks; only then does the
 * iframe mount (fast first paint, no tracker until intent). Accepts a
 * bare video id or any youtube.com / youtu.be URL. An age or graphic
 * confirmation is ui-content-gate wrapped around the player.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-youtube-video-player .state.videoId=${'aqz-KE-bpKQ'} .state.videoTitle=${'Big Buck Bunny'}></ui-youtube-video-player>
 *   <ui-content-gate .state.ageConfirm=${true}>
 *     <ui-youtube-video-player .state.videoId=${'aqz-KE-bpKQ'}></ui-youtube-video-player>
 *   </ui-content-gate>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIYoutubeVideoPlayer } from './index.js';
 *   const host = new UIYoutubeVideoPlayer();
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-content-gate
 * ui-video-player
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import {
	armLazy, composeAria, isTrue, onLazyVisible, syncLazy, WebComponent,
} from 'uwc';
// Pull the 11-ish-char id out of a full URL, or pass through a bare id.
function extractId(raw) {
	const value = String(raw ?? '').trim();
	if (!value) {
		return '';
	}
	if (!value.includes('/') && !value.includes('?')) {
		return value;
	}
	const shortMatch = value.match(/youtu\.be\/([\w-]{6,})/);
	if (shortMatch) {
		return shortMatch[1];
	}
	const queryMatch = value.match(/[?&]v=([\w-]{6,})/);
	if (queryMatch) {
		return queryMatch[1];
	}
	const embedMatch = value.match(/embed\/([\w-]{6,})/);
	if (embedMatch) {
		return embedMatch[1];
	}
	return value;
}
export class UIYoutubeVideoPlayer extends WebComponent {
	static url = import.meta.url;
	static styles = {
		youtubeVideoPlayer: './index.css',
	};
	static state = {
		aria: {},
		videoId: '',
		// NOT `title`: that is a native HTMLElement property, so a `.title=` binding
		// sets the host attribute and never reaches state. `videoTitle` is safe.
		videoTitle: '',
		thumbnail: '',
		playing: false,
		lazy: true,
		loaded: false,
	};
	onConnect() {
		this.observe('lazy', this.onLazyFlag);
		armLazy(this);
	}
	onVisible() {
		onLazyVisible(this);
	}
	onLazyFlag() {
		syncLazy(this);
	}
	thumbnailUrl() {
		if (this.state.thumbnail) {
			return this.state.thumbnail;
		}
		return `https://i.ytimg.com/vi/${extractId(this.state.videoId)}/hqdefault.jpg`;
	}
	embedUrl() {
		const id = extractId(this.state.videoId);
		return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1`;
	}
	// An age or graphic confirmation is ui-content-gate's: wrap the player in it.
	handlePlay() {
		this.state.playing = true;
		this.emit('youtube-video-player:play', {
			videoId: extractId(this.state.videoId),
		});
	}
	thumbNode() {
		if (!isTrue(this.state.loaded)) {
			return '';
		}
		return this.htmlElement`<img class="youtube-video-player-thumb" src=${this.thumbnailUrl()} alt="" loading="lazy">`;
	}
	/**
	 * The play control is Play video: title, or Play video when the title is empty.
	 * @returns {object} Normalized aria suffix map.
	 */
	facadeAria() {
		const title = this.state.videoTitle;
		return composeAria({
			label: title ? `Play video: ${title}` : 'Play video',
		}, this.state.aria, null);
	}
	/**
	 * The frame name is the painted title, or YouTube video.
	 * @returns {object} Normalized aria suffix map.
	 */
	frameAria() {
		return composeAria({
			label: this.state.videoTitle || 'YouTube video',
		}, this.state.aria, null);
	}
	facadeFragment() {
		return this.htmlElement`
			<button class="youtube-video-player-facade" type="button" #facade aria=${this.facadeAria} @click=${this.handlePlay}>
				${this.thumbNode}
				<span class="youtube-video-player-scrim" aria-hidden="true"></span>
				<span class="youtube-video-player-play" aria-hidden="true"><ui-icon .state.name=${'play'} .state.size=${'lg'}></ui-icon></span>
				${this.titlePart}
			</button>
		`;
	}
	// The title line is in the DOM only while the video has a title.
	titlePart() {
		if (!this.state.videoTitle) {
			return '';
		}
		return this.htmlElement`<span class="youtube-video-player-title">${this.state.videoTitle}</span>`;
	}
	playerFragment() {
		return this.htmlElement`
			<iframe
				class="youtube-video-player-frame"
				src=${this.embedUrl()}
				aria=${this.frameAria}
				allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
				allowfullscreen></iframe>
		`;
	}
	mainFragment() {
		if (this.state.playing) {
			return this.playerFragment();
		}
		return this.facadeFragment();
	}
	render() {
		this.html`
			<div class="youtube-video-player" ?data-playing=${this.state.playing}>
				${this.mainFragment}
			</div>
		`;
	}
}
customElements.define('ui-youtube-video-player', UIYoutubeVideoPlayer);
