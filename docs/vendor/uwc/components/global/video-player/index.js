/**
 * <i0-component name="video-player" tag="ui-video-player" version="1.2.7">
 *
 * NAME: video-player
 * TAG: ui-video-player
 * VERSION: 1.2.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A video with play, seek, skip, mute, volume, speed, and fullscreen
 * over the picture.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-video-player
 *   .state.src=${'/clip.mp4'}
 *   .state.poster=${'/images/poster.png'}
 *   .state.heading=${'Low gravity'}
 *   @video-player:complete=${this.handleEnded}></ui-video-player>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // video-player:complete detail.data is src.
 * static state = {
 *   ended: '',
 * };
 * handleEnded(domEvent) {
 *   this.state.ended = domEvent.detail.data.src;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * video-player:play { src:string }
 * video-player:pause { src:string }
 * video-player:change { src:string, currentTime:number }
 * video-player:complete { src:string }
 * video-player:error { src:string, message:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-maximize-button
 * ui-audio-player
 * ui-icon-button
 * ui-slider
 * ui-menu
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/aspect-ratio/index.js';
import 'uwc/button/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/maximize-button/index.js';
import 'uwc/menu/index.js';
import 'uwc/slider/index.js';
import {
	armLazy,
	onLazyVisible,
	syncLazy,
} from 'uwc';
import {
	isFullscreen,
	listenFullscreen,
	releaseFullscreen,
	toggleFullscreen,
} from 'uwc/core/dom/fullscreen.js';
import { HoverPreview } from 'uwc/core/media/hoverPreview.js';
import { UIMediaPlayer } from 'uwc/core/media/mediaPlayer.js';
import { formatClock, PLAYBACK_RATE_ITEMS } from 'uwc/core/media/mediaTransport.js';
import { isFunction, isTrue } from 'uwc/core/utilities.js';
export class UIVideoPlayer extends UIMediaPlayer {
	static url = import.meta.url;
	static styles = {
		mediaSeek: '../../core/media/media-seek.css',
		videoPlayer: './index.css',
	};
	static state = {
		poster: '',
		ratio: '16/9',
		captionsSrc: '',
		captionsLang: 'en',
		lazy: true,
		loaded: false,
		fullscreen: false,
		// The speed menu's rows.
		rateItems: PLAYBACK_RATE_ITEMS,
		/*
		 * Hover play. At rest the player is a poster card with the clip's length.
		 * A mouse resting on it, or keyboard focus, waits hoverDelay
		 * milliseconds while a line charges, then a muted preview plays over the
		 * poster with a glow from the poster behind it. Leaving pauses it, and
		 * the next hover resumes there. A press commits: the clip plays on with
		 * sound and the full controls.
		 */
		hoverPlay: false,
		hoverDelay: 350,
		// How far the card lifts while it previews. 0 keeps the sheet's lift.
		hoverScale: 0,
		// Internal, written by the preview engine and a press: the wait, the preview, a press that stopped it, the commit.
		previewIntent: false,
		previewing: false,
		previewHeld: false,
		engaged: false,
	};
	hoverPreview = null;
	// Where the last preview stopped, so the next one resumes there.
	previewTime = 0;
	// The media is playing for a preview: its play and pause are not the reader's.
	quietTransport = false;
	eventPrefix() {
		return 'video-player';
	}
	mediaKind() {
		return 'video';
	}
	cssPrefix() {
		return 'video-player';
	}
	statusCopy() {
		return {
			icon: 'clapperboard',
			emptyTitle: 'No video source',
			emptyHint: 'Pass src to load a clip.',
			errorTitle: 'Couldn\'t load video',
		};
	}
	regionLabel() {
		return this.state.heading || 'Video player';
	}
	srcReady() {
		return isTrue(this.state.loaded);
	}
	onConnect() {
		super.onConnect();
		this.hoverPreview ??= HoverPreview.create(this);
		this.observe('lazy', this.onLazyFlag);
		this.observe('loaded', this.applyMediaFlags);
		armLazy(this);
		listenFullscreen(this, this.handleFullscreenChange);
	}
	onVisible() {
		onLazyVisible(this);
	}
	onLazyFlag() {
		syncLazy(this);
	}
	// A player that leaves the page while its shell holds the page's own whole screen gives it back, and the page scrolls again.
	onDisconnect() {
		releaseFullscreen(this.refs.shell);
		super.onDisconnect();
	}
	captionsTrack() {
		if (!this.state.captionsSrc) {
			return '';
		}
		return this.htmlElement`<track kind="captions" src=${this.state.captionsSrc} srclang=${this.state.captionsLang} default>`;
	}
	// The shell sits in this shadow tree, so its own root, not the retargeted document, says whether it is fullscreen.
	shellIsFullscreen() {
		return isFullscreen(this.refs.shell);
	}
	handleFullscreen() {
		toggleFullscreen(this.refs.shell);
	}
	// The toggle only asks; the change it hears writes state.fullscreen back.
	handleFullscreenToggle(domEvent) {
		domEvent.stopPropagation();
		this.handleFullscreen();
	}
	handleFullscreenChange() {
		this.state.fullscreen = this.shellIsFullscreen();
	}
	// ── Hover play ──────────────────────────────────────────────────────────
	// The player is a poster card until the reader commits.
	hoverCard() {
		return isTrue(this.state.hoverPlay) && !isTrue(this.state.engaged);
	}
	previewDelay() {
		return this.state.hoverDelay;
	}
	handlePreviewEnter(domEvent) {
		if (this.hoverCard()) {
			this.hoverPreview.enter(domEvent);
		}
	}
	handlePreviewLeave() {
		if (this.hoverCard()) {
			this.hoverPreview.leave();
		}
	}
	handlePreviewFocus(domEvent) {
		if (this.hoverCard()) {
			this.hoverPreview.focus(domEvent);
		}
	}
	handlePreviewBlur(domEvent) {
		if (this.hoverCard()) {
			this.hoverPreview.blur(domEvent);
		}
	}
	// A preview is muted and resumes where the last one stopped.
	startPreview() {
		const node = this.mediaNode();
		if (!node || this.playDisabled()) {
			return;
		}
		this.quietTransport = true;
		this.assignState({
			muted: true,
			previewHeld: false,
		});
		node.muted = true;
		this.applySrc(node);
		if (this.previewTime > 0 && this.previewTime < node.duration) {
			node.currentTime = this.previewTime;
		}
		const playResult = node.play();
		if (isFunction(playResult?.catch)) {
			playResult.catch(this.catchPlayRejected);
		}
	}
	stopPreview() {
		this.state.previewHeld = false;
		const node = this.mediaNode();
		if (!node) {
			return;
		}
		this.previewTime = node.currentTime;
		node.pause();
	}
	/*
	 * Committing: the clip plays on, or starts, with sound and the full
	 * controls, and leaving no longer stops it.
	 */
	engage() {
		this.hoverPreview?.timer?.clear();
		this.quietTransport = false;
		this.assignState({
			engaged: true,
			previewIntent: false,
			previewing: false,
			previewHeld: false,
			muted: false,
		});
		const node = this.mediaNode();
		if (node?.paused) {
			super.handlePlayToggle();
			return;
		}
		this.state.playing = true;
		this.emitTransport('play');
	}
	/*
	 * On a hover card a press on a running preview stops it, and the next one
	 * plays it on, still muted and quiet. A press on the card before a preview
	 * runs (a tap, which never hovers) commits.
	 */
	handlePlayToggle(domEvent) {
		if (!this.hoverCard()) {
			super.handlePlayToggle(domEvent);
			return;
		}
		domEvent?.stopPropagation();
		if (this.state.previewing) {
			this.state.previewHeld = this.mediaNode()?.paused !== true;
			super.handlePlayToggle();
			return;
		}
		this.engage();
	}
	handlePreviewUnmute(domEvent) {
		domEvent.stopPropagation();
		this.engage();
	}
	// A preview's play and pause stay inside the player: the host hears the reader's.
	handleNativePlay(domEvent) {
		if (!this.quietTransport) {
			super.handleNativePlay(domEvent);
			return;
		}
		domEvent.stopPropagation();
		this.state.playing = true;
	}
	handleNativePause(domEvent) {
		if (!this.quietTransport) {
			super.handleNativePause(domEvent);
			return;
		}
		domEvent.stopPropagation();
		this.state.playing = false;
	}
	// The card's phase for the sheet: rest, intent while the line charges, playing.
	previewToken() {
		if (!this.hoverCard()) {
			return undefined;
		}
		if (this.state.previewing) {
			return 'playing';
		}
		return this.state.previewIntent ? 'intent' : 'rest';
	}
	previewChromeHidden() {
		return !this.hoverCard();
	}
	coverHidden() {
		return !this.hoverCard() || !this.state.poster;
	}
	chargeStyle() {
		return `--video-player-hover-delay:${Math.max(0, Number(this.state.hoverDelay) || 0)}ms`;
	}
	cardStyle() {
		const lift = Number(this.state.hoverScale);
		return lift > 0 ? `--video-player-hover-scale:${lift}` : '';
	}
	// A hover card takes keyboard focus, so focus can preview it and Space can commit.
	shellTabIndex() {
		return this.hoverCard() ? '0' : undefined;
	}
	/*
	 * The card's chip reads the clip's length at rest and what is left while a
	 * preview plays.
	 */
	paintClock(currentTime, duration) {
		super.paintClock(currentTime, duration);
		const chip = this.refs.preview_time;
		if (!chip) {
			return;
		}
		const node = this.mediaNode();
		const total = duration ?? node?.duration ?? 0;
		const elapsed = currentTime ?? node?.currentTime ?? 0;
		if (!Number.isFinite(total) || total <= 0) {
			chip.textContent = '';
			return;
		}
		chip.textContent = formatClock(this.state.previewing ? total - elapsed : total);
	}
	// The poster layers, the preview chrome and the status blocks are in the DOM only while they are in use.
	ambientPart() {
		if (this.coverHidden()) {
			return '';
		}
		return this.htmlElement`
			<img class="video-player-ambient" src=${this.state.poster} alt="" aria-hidden="true">
		`;
	}
	coverPart() {
		if (this.coverHidden()) {
			return '';
		}
		return this.htmlElement`
			<img class="video-player-cover" src=${this.state.poster} alt="" aria-hidden="true">
		`;
	}
	linePart() {
		if (this.previewChromeHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="video-player-line" aria-hidden="true">
				<span class="video-player-line-charge" style=${this.chargeStyle}></span>
			</span>
		`;
	}
	heldPart() {
		if (this.previewChromeHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="video-player-held" aria-hidden="true">
				<ui-icon .state.name=${'play'} .state.size=${'lg'}></ui-icon>
			</span>
		`;
	}
	previewMutePart() {
		if (this.previewChromeHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="video-player-preview-mute">
				<ui-icon-button .state.icon=${this.volumeIcon} .state.variant=${'solid'} .state.tone=${'neutral'} .state.size=${'sm'} .state.iconSize=${'sm'} .state.circle=${true} .state.tooltip=${'Unmute'} @icon-button:click=${this.handlePreviewUnmute}></ui-icon-button>
			</span>
		`;
	}
	// The heading line sits inside the chrome, which stays: its seek bar is painted by paintClock.
	headingPart() {
		if (this.headingHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="video-player-heading">${this.state.heading}</div>
		`;
	}
	// The transport row is in the DOM only once the card is committed or is no hover card.
	transportPart() {
		if (this.hoverCard()) {
			return '';
		}
		return this.htmlElement`
			<div class="video-player-transport" data-direction="row" data-align="center" data-justify="between" data-wrap data-row-gap="xs" data-column-gap="sm">
				<div class="video-player-cluster" data-direction="row" data-align="center" data-gap="2xs">
					<ui-icon-button class="video-player-skip" .state.icon=${'rotate-ccw'} .state.size=${'sm'} .state.iconSize=${'sm'} .state.circle=${true} .state.tooltip=${'Back 10 seconds'} @icon-button:click=${this.handleSkipBack}></ui-icon-button>
					<ui-icon-button class="video-player-play" .state.icon=${this.playIcon} .state.variant=${'solid'} .state.tone=${'primary'} .state.size=${'md'} .state.iconSize=${'md'} .state.circle=${true}
						.state.loading=${this.playLoading} .state.disabled=${this.playDisabled} .state.tooltip=${this.playLabel} @icon-button:click=${this.handlePlayToggle}></ui-icon-button>
					<ui-icon-button class="video-player-skip" .state.icon=${'rotate-cw'} .state.size=${'sm'} .state.iconSize=${'sm'} .state.circle=${true} .state.tooltip=${'Forward 10 seconds'} @icon-button:click=${this.handleSkipForward}></ui-icon-button>
				</div>
				<div class="video-player-gain" data-direction="row" data-align="center" data-gap="2xs">
					<ui-icon-button class="video-player-mute" .state.icon=${this.volumeIcon} .state.size=${'sm'} .state.iconSize=${'sm'} .state.circle=${true} .state.pressed=${this.state.muted === true} .state.tooltip=${this.muteLabel} @icon-button:click=${this.handleMute}></ui-icon-button>
					<ui-slider class="video-player-volume" .state.min=${0} .state.max=${100} .state.value=${this.volumePercent} .state.label=${'Volume'} .state.valueSuffix=${'%'} @slider:input=${this.handleVolumeSlide}></ui-slider>
					<ui-menu class="video-player-rate" .state.selection=${'single'} .state.items=${this.state.rateItems} .state.value=${this.rateValue} .state.variant=${'text'} .state.size=${'sm'} .state.aria.label=${'Playback speed'} @menu:change=${this.handleRatePick}></ui-menu>
					<ui-maximize-button class="video-player-fullscreen"
						.state.kind=${'fullscreen'}
						.state.size=${'sm'}
						.state.radius=${'circle'}
						.state.iconSize=${'sm'}
						.state.maximized=${this.state.fullscreen === true}
						@maximize-button:toggle=${this.handleFullscreenToggle}></ui-maximize-button>
				</div>
			</div>
		`;
	}
	/*
	 * The preview time chip and the chrome stay hidden attributes (keep:ref):
	 * paintClock writes the chip's text and refs.elapsed, refs.total and the seek
	 * input from the media element, not from state, on mount, in onRender,
	 * applySrc and every timeupdate. A part that came back would show stale text
	 * until the next timeupdate, and a paused clip sends none.
	 */
	render() {
		this.html`
			<div class="video-player-card" data-preview=${this.previewToken} ?data-held=${this.state.previewHeld} style=${this.cardStyle}
				@pointerenter=${this.handlePreviewEnter}
				@pointerleave=${this.handlePreviewLeave}
				@focusin=${this.handlePreviewFocus}
				@focusout=${this.handlePreviewBlur}>
			${this.ambientPart}
			<ui-aspect-ratio .state.ratio=${this.state.ratio || '16/9'}>
				<div class="video-player" #shell
					data-phase=${this.phaseToken}
					?data-playing=${this.state.playing}
					?data-muted=${this.state.muted}
					?data-loading=${this.state.loading}
					?data-fullscreen=${this.state.fullscreen}
					role="region"
					aria-label=${this.regionLabel}
					tabindex=${this.shellTabIndex}
					@keydown=${this.handleKeydown}>
					<video #media
						class="video-player-media"
						preload="metadata"
						playsinline
						poster=${this.state.poster}
						?loop=${this.state.loop}
						@click=${this.handlePlayToggle}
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
						@loadstart=${this.handleLoadStart}>${this.captionsTrack}</video>
					${this.coverPart}
					${this.linePart}
					${this.heldPart}
					<span class="video-player-time-chip" #preview_time aria-hidden="true" ?hidden=${this.previewChromeHidden}></span>
					${this.previewMutePart}
					<div class="video-player-live visually-hidden" #live aria-live="polite" aria-atomic="true"></div>
					${this.emptyPart}
					${this.errorPart}
					<div class="video-player-chrome" data-direction="column" data-gap="xs" ?hidden=${this.chromeHidden}>
						${this.headingPart}
						<div class="video-player-seek-row" data-direction="row" data-align="center" data-gap="xs">
							<span #elapsed class="media-seek-time">0:00</span>
							<div class="media-seek-stack">
								<div class="media-seek-rail" aria-hidden="true"></div>
								<input #seek class="media-seek" type="range" min="0" max="0" value="0" step="0.01" aria-label="Seek"
									@input=${this.handleSeekInput} @change=${this.handleSeekChange}>
							</div>
							<span #total class="media-seek-time">0:00</span>
						</div>
						${this.transportPart}
					</div>
				</div>
			</ui-aspect-ratio>
			</div>
		`;
	}
}
customElements.define('ui-video-player', UIVideoPlayer);
