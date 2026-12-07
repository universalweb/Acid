/*
	UIMediaPlayer — shared HTMLMediaElement transport. Not a custom element.
	Callers: ui-audio-player, ui-video-player, ui-video-short. Each owns
	chrome, event prefix, and the <audio> or <video> tag (#media). This
	class owns src/play/pause/seek/volume/rate/loading/failed, the clock
	paint (refs, never currentTime in state), and the keyboard map.
	Artwork, artist, poster, and collection index stay with the caller.
*/
import { WebComponent } from '../base.js';
import { isEditableTarget, isFunction, isTrue } from '../utilities.js';
import {
	bufferedEnd,
	clampMediaTime,
	clampUnit,
	formatClock,
	isMenuRow,
	keyOrigin,
	mediaMessage,
	mediaNoun,
	resolvedSrc,
	SEEK_SECONDS,
	SKIP_SECONDS,
	VOLUME_STEP,
} from './mediaTransport.js';
export class UIMediaPlayer extends WebComponent {
	static state = {
		src: '',
		heading: '',
		playing: false,
		muted: false,
		volume: 1,
		playbackRate: 1,
		loading: false,
		failed: false,
		failMessage: '',
		loop: false,
	};
	seeking = false;
	onInit() {
		this.catchPlayRejected = () => {
			this.onPlayRejected();
		};
	}
	onConnect() {
		this.observe([
			'volume',
			'muted',
			'src',
			'playbackRate',
		], this.applyMediaFlags);
	}
	onMount() {
		this.applyMediaFlags();
		this.paintClock();
	}
	onRender() {
		this.applyMediaFlags();
		this.paintClock();
	}
	onDisconnect() {
		const node = this.mediaNode();
		if (node) {
			node.pause();
			node.removeAttribute('src');
			node.load();
		}
		this.seeking = false;
	}
	eventPrefix() {
		return 'media-player';
	}
	mediaKind() {
		return 'media';
	}
	cssPrefix() {
		return 'media-player';
	}
	regionLabel() {
		return this.state.heading || mediaNoun(this.mediaKind());
	}
	srcReady() {
		return true;
	}
	mediaNode() {
		return this.refs.media;
	}
	emitTransport(action, extra) {
		const payload = {
			src: this.state.src,
			...extra,
		};
		this.emit(`${this.eventPrefix()}:${action}`, payload);
	}
	/*
	 * Push src / volume / muted / rate onto the media element. `src` is applied
	 * only when it actually changes — re-setting the same URL calls load() and
	 * kills playback.
	 */
	applyMediaFlags() {
		const node = this.mediaNode();
		if (!node) {
			return;
		}
		this.applySrc(node);
		const volume = clampUnit(Number(this.state.volume));
		node.volume = volume;
		node.muted = isTrue(this.state.muted);
		const rate = Number(this.state.playbackRate);
		if (Number.isFinite(rate) && rate > 0) {
			node.playbackRate = rate;
		}
	}
	applySrc(node) {
		if (!this.srcReady()) {
			return;
		}
		const src = resolvedSrc(this.state.src);
		const current = node.getAttribute('src') || '';
		if (src === '') {
			if (current !== '') {
				node.removeAttribute('src');
				node.load();
				if (isTrue(this.state.playing)) {
					this.state.playing = false;
				}
				if (isTrue(this.state.loading)) {
					this.state.loading = false;
				}
				if (isTrue(this.state.failed)) {
					this.assignState({
						failed: false,
						failMessage: '',
					});
				}
			}
			this.paintClock(0, 0);
			return;
		}
		if (current === src) {
			return;
		}
		node.setAttribute('src', src);
		node.load();
		if (isTrue(this.state.failed)) {
			this.assignState({
				failed: false,
				failMessage: '',
			});
		}
		if (isTrue(this.state.playing)) {
			this.state.playing = false;
		}
		this.paintClock(0, 0);
	}
	onPlayRejected() {
		// Autoplay policy / missing src — native `play` never fired, so playing stays false.
	}
	phaseToken() {
		if (!this.state.src) {
			return 'empty';
		}
		if (isTrue(this.state.failed)) {
			return 'error';
		}
		if (isTrue(this.state.loading)) {
			return 'loading';
		}
		return 'ready';
	}
	/*
	 * What a player's ?hidden bindings read. With no source or a failed one
	 * the status block stands alone, so the chrome over the media is hidden.
	 */
	emptyHidden() {
		return this.phaseToken() !== 'empty';
	}
	errorHidden() {
		return this.phaseToken() !== 'error';
	}
	chromeHidden() {
		const phase = this.phaseToken();
		return phase === 'empty' || phase === 'error';
	}
	/*
	 * The words and glyph of the empty and error blocks. A player overrides it
	 * with its own copy; the blocks themselves are drawn here once.
	 */
	statusCopy() {
		const noun = mediaNoun(this.mediaKind());
		return {
			icon: 'circle-play',
			emptyTitle: `No ${noun} source`,
			emptyHint: 'Pass src to load it.',
			errorTitle: `Couldn't load ${noun}`,
		};
	}
	// How a status block lays out its icon, words and Retry: 'row' or 'column'.
	statusDirection() {
		return 'row';
	}
	statusGap() {
		return this.statusDirection() === 'row' ? 'sm' : 'xs';
	}
	// The block is in the DOM only while there is no source. It reads state alone, so a bare spot places it.
	emptyPart() {
		if (this.emptyHidden()) {
			return '';
		}
		const prefix = this.cssPrefix();
		const copy = this.statusCopy();
		return this.htmlElement`
			<div class=${`${prefix}-empty`} data-direction=${this.statusDirection()} data-align="center" data-gap=${this.statusGap()} data-wrap>
				<ui-icon .state.name=${copy.icon} .state.size=${'md'}></ui-icon>
				<span class=${`${prefix}-status-title`}>${copy.emptyTitle}</span>
				<span class=${`${prefix}-status-hint`}>${copy.emptyHint}</span>
			</div>
		`;
	}
	// The block is in the DOM only while the source failed; Retry asks handleRetry.
	errorPart() {
		if (this.errorHidden()) {
			return '';
		}
		const prefix = this.cssPrefix();
		const copy = this.statusCopy();
		return this.htmlElement`
			<div class=${`${prefix}-error`} data-direction=${this.statusDirection()} data-align="center" data-gap=${this.statusGap()} data-wrap>
				<ui-icon .state.name=${'circle-alert'} .state.size=${'md'}></ui-icon>
				<span class=${`${prefix}-status-title`}>${copy.errorTitle}</span>
				<span class=${`${prefix}-status-hint`}>${this.state.failMessage}</span>
				<ui-button class=${`${prefix}-retry`} .state.text=${'Retry'} .state.icon=${'rotate-ccw'} .state.variant=${'outline'} .state.tone=${'neutral'} .state.size=${'sm'} @button:click=${this.handleRetry}></ui-button>
			</div>
		`;
	}
	headingHidden() {
		return !this.state.heading;
	}
	playDisabled() {
		return !this.state.src || isTrue(this.state.failed);
	}
	// Loading before playback starts: the play control shows a spinner.
	playLoading() {
		return isTrue(this.state.loading) && !isTrue(this.state.playing);
	}
	playIcon() {
		if (this.playLoading()) {
			return 'loader-circle';
		}
		return this.state.playing ? 'pause' : 'play';
	}
	volumeIcon() {
		if (isTrue(this.state.muted) || clampUnit(Number(this.state.volume)) === 0) {
			return 'volume-x';
		}
		if (clampUnit(Number(this.state.volume)) < 0.4) {
			return 'volume-1';
		}
		return 'volume-2';
	}
	playLabel() {
		if (this.playLoading()) {
			return 'Loading';
		}
		return this.state.playing ? 'Pause' : 'Play';
	}
	muteLabel() {
		return isTrue(this.state.muted) ? 'Unmute' : 'Mute';
	}
	// Volume as the 0 to 100 a ui-slider shows.
	volumePercent() {
		return Math.round(clampUnit(Number(this.state.volume)) * 100);
	}
	// The rate as the string value of a PLAYBACK_RATE_ITEMS row.
	rateValue() {
		const rate = Number(this.state.playbackRate);
		return String(Number.isFinite(rate) && rate > 0 ? rate : 1);
	}
	/*
	 * The transport handlers take the event of the control that asked, a click
	 * or a ui-icon-button's icon-button:click, and keep it inside the player.
	 * The keyboard map calls them with none.
	 */
	handlePlayToggle(domEvent) {
		domEvent?.stopPropagation();
		const node = this.mediaNode();
		if (!node || this.playDisabled()) {
			return;
		}
		this.applySrc(node);
		if (node.paused) {
			const playResult = node.play();
			if (isFunction(playResult?.catch)) {
				playResult.catch(this.catchPlayRejected);
			}
			return;
		}
		node.pause();
	}
	handleNativePlay(domEvent) {
		domEvent.stopPropagation();
		this.state.playing = true;
		this.paintLive(`Playing ${this.state.heading || mediaNoun(this.mediaKind())}`);
		this.emitTransport('play');
	}
	handleNativePause(domEvent) {
		domEvent.stopPropagation();
		this.state.playing = false;
		this.paintLive('Paused');
		this.emitTransport('pause');
	}
	handleEnded(domEvent) {
		domEvent.stopPropagation();
		this.state.playing = false;
		const node = this.mediaNode();
		if (node && node.currentTime !== 0 && !isTrue(this.state.loop)) {
			node.currentTime = 0;
		}
		this.paintClock(0, node?.duration || 0);
		this.paintLive('Playback complete');
		this.emitTransport('complete');
	}
	handleMeta() {
		this.applyMediaFlags();
		this.paintClock();
	}
	handleCanPlay() {
		if (isTrue(this.state.loading)) {
			this.state.loading = false;
		}
		this.paintClock();
	}
	handleTimeUpdate(domEvent) {
		domEvent.stopPropagation();
		if (this.seeking) {
			return;
		}
		this.paintClock();
	}
	handleProgress() {
		this.paintClock();
	}
	handleWaiting() {
		if (!this.state.src || isTrue(this.state.failed) || isTrue(this.state.loading)) {
			return;
		}
		this.state.loading = true;
	}
	handlePlaying() {
		if (isTrue(this.state.loading)) {
			this.state.loading = false;
		}
	}
	handleLoadStart() {
		if (!this.state.src || isTrue(this.state.failed) || isTrue(this.state.loading)) {
			return;
		}
		this.state.loading = true;
	}
	handleEmptied() {
		if (!this.state.src) {
			this.state.loading = false;
		}
	}
	handleError(domEvent) {
		domEvent.stopPropagation();
		const node = this.mediaNode();
		const message = mediaMessage(node, this.mediaKind());
		this.assignState({
			failed: true,
			failMessage: message,
			loading: false,
			playing: false,
		});
		this.paintLive(`Couldn't load ${mediaNoun(this.mediaKind())}`);
		this.emitTransport('error', {
			message,
		});
	}
	handleRetry() {
		const node = this.mediaNode();
		this.assignState({
			failed: false,
			failMessage: '',
			loading: true,
		});
		if (node) {
			node.load();
		}
	}
	paintClock(currentTime, duration) {
		const node = this.mediaNode();
		const elapsedTime = currentTime ?? node?.currentTime ?? 0;
		const totalTime = duration ?? node?.duration ?? 0;
		const elapsed = this.refs.elapsed;
		const total = this.refs.total;
		const seek = this.refs.seek;
		if (elapsed) {
			elapsed.textContent = formatClock(elapsedTime);
		}
		if (total) {
			total.textContent = formatClock(totalTime);
		}
		if (seek) {
			const hasDuration = Number.isFinite(totalTime) && totalTime > 0;
			seek.max = hasDuration ? String(totalTime) : '0';
			seek.disabled = !hasDuration;
			if (!this.seeking) {
				seek.value = hasDuration ? String(elapsedTime) : '0';
			}
			seek.setAttribute('aria-valuetext', `${formatClock(elapsedTime)} of ${formatClock(totalTime)}`);
		}
		this.paintPlayed(elapsedTime, totalTime, node);
	}
	paintPlayed(currentTime, duration, node) {
		const shell = this.refs.shell;
		if (!shell) {
			return;
		}
		const prefix = this.cssPrefix();
		const played = Number.isFinite(duration) && duration > 0 ? clampUnit(currentTime / duration) : 0;
		const buffered = node ? clampUnit(bufferedEnd(node) / (duration || 1)) : 0;
		shell.style.setProperty(`--${prefix}-played`, `${(played * 100).toFixed(2)}%`);
		shell.style.setProperty(`--${prefix}-buffered`, `${(buffered * 100).toFixed(2)}%`);
	}
	paintLive(message) {
		const live = this.refs.live;
		if (!live) {
			return;
		}
		live.textContent = message;
	}
	handleSeekInput(domEvent) {
		domEvent.stopPropagation();
		this.seeking = true;
		const nextTime = Number(domEvent.target.value);
		const duration = this.mediaNode()?.duration || 0;
		if (this.refs.elapsed) {
			this.refs.elapsed.textContent = formatClock(nextTime);
		}
		this.paintPlayed(nextTime, duration, this.mediaNode());
	}
	handleSeekChange(domEvent) {
		domEvent.stopPropagation();
		this.seeking = false;
		this.seekTo(Number(domEvent.target.value));
	}
	seekTo(nextTime) {
		const node = this.mediaNode();
		const clamped = clampMediaTime(node, nextTime);
		if (clamped === null) {
			return;
		}
		node.currentTime = clamped;
		this.paintClock(clamped, node.duration);
		this.paintLive(`${formatClock(clamped)} of ${formatClock(node.duration)}`);
		this.emitTransport('change', {
			currentTime: clamped,
		});
	}
	handleMute(domEvent) {
		domEvent?.stopPropagation();
		const node = this.mediaNode();
		const nextMuted = !isTrue(this.state.muted);
		this.state.muted = nextMuted;
		if (node) {
			node.muted = nextMuted;
		}
	}
	applyVolume(nextVolume) {
		const volume = clampUnit(nextVolume);
		const node = this.mediaNode();
		this.state.volume = volume;
		if (node) {
			node.volume = volume;
		}
		if (volume === 0) {
			this.state.muted = true;
			if (node) {
				node.muted = true;
			}
		} else if (isTrue(this.state.muted)) {
			this.state.muted = false;
			if (node) {
				node.muted = false;
			}
		}
	}
	// slider:input from a 0 to 100 ui-slider.
	handleVolumeSlide(domEvent) {
		domEvent.stopPropagation();
		this.applyVolume(Number(domEvent.detail?.data?.value) / 100);
	}
	nudgeVolume(delta) {
		const current = clampUnit(Number(this.state.volume));
		this.applyVolume(current + delta);
	}
	handleSkip(delta) {
		const node = this.mediaNode();
		if (!node) {
			return;
		}
		this.seekTo((node.currentTime || 0) + delta);
	}
	handleSkipBack(domEvent) {
		domEvent?.stopPropagation();
		this.handleSkip(-SKIP_SECONDS);
	}
	handleSkipForward(domEvent) {
		domEvent?.stopPropagation();
		this.handleSkip(SKIP_SECONDS);
	}
	applyRate(nextRate) {
		if (!Number.isFinite(nextRate) || nextRate <= 0) {
			return;
		}
		this.state.playbackRate = nextRate;
		const node = this.mediaNode();
		if (node) {
			node.playbackRate = nextRate;
		}
	}
	// menu:change from a ui-menu of PLAYBACK_RATE_ITEMS.
	handleRatePick(domEvent) {
		domEvent.stopPropagation();
		this.applyRate(Number(domEvent.detail?.data?.value));
	}
	handleKeydown(domEvent) {
		if (domEvent.defaultPrevented) {
			return;
		}
		const target = keyOrigin(domEvent);
		const field = isEditableTarget(target);
		const key = domEvent.key;
		switch (key) {
			case ' ':
			case 'k':
			case 'K': {
				if (key === ' ' && target instanceof HTMLButtonElement) {
					break;
				}
				if (target instanceof HTMLSelectElement || isMenuRow(target)) {
					break;
				}
				domEvent.preventDefault();
				this.handlePlayToggle();
				break;
			}
			case 'ArrowLeft': {
				if (field) {
					break;
				}
				domEvent.preventDefault();
				this.handleSkip(domEvent.shiftKey ? -SKIP_SECONDS : -SEEK_SECONDS);
				break;
			}
			case 'ArrowRight': {
				if (field) {
					break;
				}
				domEvent.preventDefault();
				this.handleSkip(domEvent.shiftKey ? SKIP_SECONDS : SEEK_SECONDS);
				break;
			}
			case 'ArrowUp': {
				if (field) {
					break;
				}
				domEvent.preventDefault();
				this.nudgeVolume(VOLUME_STEP);
				break;
			}
			case 'ArrowDown': {
				if (field) {
					break;
				}
				domEvent.preventDefault();
				this.nudgeVolume(-VOLUME_STEP);
				break;
			}
			case 'Home': {
				if (field) {
					break;
				}
				domEvent.preventDefault();
				this.seekTo(0);
				break;
			}
			case 'End': {
				if (field) {
					break;
				}
				domEvent.preventDefault();
				this.seekTo(this.mediaNode()?.duration || 0);
				break;
			}
			case 'm':
			case 'M': {
				if (target instanceof HTMLSelectElement || isMenuRow(target)) {
					break;
				}
				domEvent.preventDefault();
				this.handleMute();
				break;
			}
			default: {
				break;
			}
		}
	}
}
