/**
 * <i0-component name="video-short" tag="ui-video-short" version="2.1.5">
 *
 * NAME: video-short
 * TAG: ui-video-short
 * VERSION: 2.1.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-video-short — A vertical playlist of short videos, each with a
 * play button, a caption, and previous and next beside it. Each short
 * is a 9/16 native video, and previous and next sit in a rail fixed to
 * its inline-end edge. The rail is two ui-arrow-button, beside the
 * picture or on it. A click on the picture plays or pauses. endAction
 * says what an ended clip does: stop, step to the next one, or replay.
 * A clip change moves the old frame out the way the playlist went while
 * the new clip arrives. Shares UIMediaPlayer with ui-video-player and
 * ui-audio-player.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-video-short
 *   .state.items=${this.state.clips}
 *   @video-short:step=${this.handleStep}></ui-video-short>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // video-short:step detail.data is index, item.
 * static state = {
 *   picked: 0,
 *   clips: [
 *     {
 *       id: 'one',
 *       src: '/videos/one.mp4',
 *       heading: 'One',
 *       caption: 'First',
 *     },
 *     {
 *       id: 'two',
 *       src: '/videos/two.mp4',
 *       heading: 'Two',
 *       caption: 'Second',
 *     },
 *   ],
 * };
 * handleStep(domEvent) {
 *   this.state.picked = domEvent.detail.data.index;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * video-short:step
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-arrow-button
 * ui-icon-button
 * ui-video-player
 * ui-content-gate
 * ui-aspect-ratio
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/arrow-button/index.js';
import 'uwc/aspect-ratio/index.js';
import 'uwc/avatar/index.js';
import 'uwc/button/index.js';
import 'uwc/close-button/index.js';
import 'uwc/heart-button/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/scroll-area/index.js';
import {
	armLazy,
	handFocus,
	onLazyVisible,
	panelSwitchFrames,
	playPanelIn,
	playPanelOut,
	ResizeWatch,
	settlePanelOut,
	syncLazy,
} from 'uwc';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import { formatCompactNumber } from 'uwc/core/format/number.js';
import { blank } from 'uwc/core/format/text.js';
import { EDGE_GIVE } from 'uwc/core/gestures/dragTrack.js';
import { UIMediaPlayer } from 'uwc/core/media/mediaPlayer.js';
import { keyOrigin } from 'uwc/core/media/mediaTransport.js';
import {
	isArray,
	isEditableTarget,
	isFunction,
	isPlainObject,
	isString,
	isTrue,
	queueAsyncError,
} from 'uwc/core/utilities.js';
const NAV_PLACEMENTS = new Set([
	'auto',
	'beside',
	'overlay',
]);
const END_ACTIONS = new Set([
	'stop',
	'next',
	'replay',
]);
// HTMLMediaElement.HAVE_CURRENT_DATA: the media holds a frame it can draw.
const HAVE_CURRENT_DATA = 2;
// The longest edge, in pixels, of the frame kept for a clip change.
const GHOST_EDGE = 720;
// The caption starts to arrive this long after the picture does.
const COPY_DELAY_MS = 110;
// A second press this soon after the first is a double tap, which likes the clip.
const DOUBLE_TAP_MS = 280;
/*
 * The mark a double tap leaves where it landed: it springs up past its size,
 * settles, then floats away. Under reduced motion it only fades.
 */
const BURST_FRAMES = [
	{
		opacity: 0,
		scale: 0.3,
		rotate: '-14deg',
		translate: '-50% -50%',
	},
	{
		opacity: 1,
		scale: 1.18,
		rotate: '8deg',
		translate: '-50% -50%',
		offset: 0.22,
	},
	{
		opacity: 1,
		scale: 1,
		rotate: '0deg',
		translate: '-50% -50%',
		offset: 0.42,
	},
	{
		opacity: 0,
		scale: 0.9,
		rotate: '0deg',
		translate: '-50% -150%',
	},
];
const BURST_STILL_FRAMES = [
	{
		opacity: 1,
		translate: '-50% -50%',
	},
	{
		opacity: 0,
		translate: '-50% -50%',
	},
];
const BURST_MS = 900;
const BURST_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
export class UIVideoShort extends UIMediaPlayer {
	static url = import.meta.url;
	static styles = {
		mediaSeek: '../../core/media/media-seek.css',
		videoShort: './index.css',
	};
	static state = {
		items: [],
		activeIndex: 0,
		wrap: true,
		/*
		 * What a clip does when it ends. stop leaves it ended. next steps to the
		 * next clip and plays it. replay starts the same clip again.
		 */
		endAction: 'stop',
		showNav: true,
		/*
		 * Where the previous and next rail sits. beside is its own column at the
		 * short's inline-end. overlay is on the picture's inline-end edge. auto is
		 * beside, and overlay once the short is too narrow to give a column away.
		 */
		navPlacement: 'auto',
		/*
		 * The motion of a clip change, a panelSwitch transition name played on
		 * the vertical axis. transitionIn and transitionOut each take one half
		 * from another transition.
		 */
		transition: 'glide',
		transitionIn: '',
		transitionOut: '',
		poster: '',
		caption: '',
		ratio: '9/16',
		lazy: true,
		loaded: false,
		muted: true,
		/*
		 * The actions on the picture. Each label names its control, and an empty
		 * label leaves it out. A clip's counts and pressed states come from its
		 * item; the owner writes them back from the events, so a refused like
		 * never shows.
		 */
		likeLabel: '',
		dislikeLabel: '',
		commentLabel: '',
		shareLabel: '',
		// The toggle beside the author's name. Empty leaves it out.
		subscribeLabel: '',
		subscribedLabel: 'Subscribed',
		// The press under a caption cut at two lines, and the name of the sheet it opens.
		moreLabel: 'More',
		descriptionLabel: 'Description',
		/*
		 * A vertical drag on the picture and the wheel over the short step the
		 * clips. Off by default: on a page the short sits in, both belong to the
		 * page's own scroll.
		 */
		swipe: false,
		// A step asked the clip it landed on to play, and it has not started yet.
		resuming: false,
		// Internal: the caption runs past its two lines, the sheet shows it whole, and a swipe is under way.
		captionClamped: false,
		sheetOpen: false,
		dragging: false,
	};
	// The clip whose src and words are on screen. -1 before the first one.
	shownIndex = -1;
	// The ghost already holds the frame for the change about to happen.
	ghostHeld = false;
	ghostFlight = null;
	mediaFlight = null;
	copyFlight = null;
	burstFlight = null;
	// A first press on the picture is waiting to see whether a second follows.
	tapPending = false;
	tapTimer = null;
	swipeTrack = null;
	wheelSwipe = null;
	captionWatch = null;
	eventPrefix() {
		return 'video-short';
	}
	mediaKind() {
		return 'video';
	}
	cssPrefix() {
		return 'video-short';
	}
	statusCopy() {
		return {
			icon: 'clapperboard',
			emptyTitle: 'No clips',
			emptyHint: 'Pass items to load a playlist.',
			errorTitle: 'Couldn\'t load clip',
		};
	}
	statusDirection() {
		return 'column';
	}
	regionLabel() {
		return this.state.heading || this.state.caption || 'Video short';
	}
	srcReady() {
		return isTrue(this.state.loaded);
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'items',
			'activeIndex',
		], this.onClipChange, {
			immediate: true,
		});
		this.observe('lazy', this.onLazyFlag);
		this.observe('loaded', this.applyMediaFlags);
		this.observe('caption', this.remeasureCaption);
		armLazy(this);
	}
	/*
	 * The swipe is armed once and gated by swipe on every press, so turning it
	 * on later needs no rebinding. The caption is watched for the room it has.
	 */
	onMount() {
		super.onMount();
		this.swipeTrack ??= this.dragTrack(this.refs.media, {
			axis: 'y',
			enabled: this.swipeEnabled,
			extent: this.swipeExtent,
			canStep: this.canSwipe,
			onStart: this.handleSwipeStart,
			onMove: this.handleSwipeMove,
			onSettle: this.handleSwipeSettle,
		});
		/*
		 * The wheel over the short steps one clip per gesture, the moment its
		 * travel passes a step, and a trackpad's glide after that steps no more
		 * until the wheel has been quiet. Without swipe the wheel is the page's.
		 */
		this.wheelSwipe ??= this.wheelTrack(this.refs.shell, {
			axis: 'y',
			follow: false,
			enabled: this.swipeEnabled,
			canStep: this.canSwipe,
			onSettle: this.handleWheelStep,
		});
		this.captionWatch ??= new ResizeWatch(this, 'measureCaption');
		this.captionWatch.observe(this.refs.caption);
	}
	onDisconnect() {
		super.onDisconnect();
		this.endSwap();
		this.burstFlight?.cancel();
		this.burstFlight = null;
		this.tapPending = false;
		this.captionWatch?.disconnect();
	}
	onVisible() {
		onLazyVisible(this);
	}
	onLazyFlag() {
		syncLazy(this);
	}
	clips() {
		return isArray(this.state.items) ? this.state.items : [];
	}
	clipCount() {
		return this.clips().length;
	}
	hasPlaylist() {
		return this.clipCount() >= 2;
	}
	currentIndex() {
		return Number(this.state.activeIndex) || 0;
	}
	// The index a step of delta lands on: the current one when there is nowhere to go.
	stepTarget(delta) {
		const count = this.clipCount();
		const current = this.currentIndex();
		if (count < 2) {
			return current;
		}
		const nextIndex = current + delta;
		if (isTrue(this.state.wrap)) {
			return ((nextIndex % count) + count) % count;
		}
		if (nextIndex < 0) {
			return 0;
		}
		if (nextIndex >= count) {
			return count - 1;
		}
		return nextIndex;
	}
	// activeIndex inside the playlist, written back when it was outside. -1 with no clips.
	clampActiveIndex() {
		const count = this.clipCount();
		if (count === 0) {
			return -1;
		}
		let index = this.currentIndex();
		if (index < 0) {
			index = 0;
		} else if (index >= count) {
			index = count - 1;
		}
		if (this.state.activeIndex !== index) {
			this.state.activeIndex = index;
		}
		return index;
	}
	/*
	 * items or activeIndex changed. A step has shown its clip by now. A write
	 * from the host has not, and counts as a move toward the index it names.
	 */
	onClipChange() {
		const index = this.clampActiveIndex();
		if (index === -1 || this.shownIndex === -1 || index === this.shownIndex) {
			this.syncActiveClip();
			return;
		}
		this.showClip(index < this.shownIndex ? -1 : 1);
	}
	/*
	 * Put the active clip on screen, moving the way the playlist did: 1 forward,
	 * -1 back. The sheet held the last clip's words, so it closes.
	 */
	showClip(direction) {
		const ghosted = this.ghostHeld || this.paintGhost();
		this.ghostHeld = false;
		this.syncActiveClip();
		this.playSwap(direction, ghosted);
		if (isTrue(this.state.sheetOpen)) {
			this.state.sheetOpen = false;
		}
	}
	syncActiveClip() {
		const index = this.clampActiveIndex();
		this.shownIndex = index;
		if (index === -1) {
			return;
		}
		const item = this.clips()[index];
		const src = item?.src || '';
		if (this.state.src !== src) {
			this.state.src = src;
		}
		const heading = item?.heading || '';
		if (this.state.heading !== heading) {
			this.state.heading = heading;
		}
		const caption = item?.caption || '';
		if (this.state.caption !== caption) {
			this.state.caption = caption;
		}
		const poster = item?.poster || '';
		if (this.state.poster !== poster) {
			this.state.poster = poster;
		}
	}
	/*
	 * Move through the playlist: the clip, its words and the event change at
	 * once, and the motion follows. A clip that was playing, or keepPlaying,
	 * carries playback onto the clip the step lands on. pressed is a step its
	 * arrow made, which the arrow has answered already. True when the clip changed.
	 */
	stepClip(delta, keepPlaying, pressed) {
		const nextIndex = this.stepTarget(delta);
		if (nextIndex === this.currentIndex()) {
			return false;
		}
		const carried = keepPlaying === true || isTrue(this.state.playing) || isTrue(this.state.resuming);
		const previousSrc = this.state.src;
		this.state.activeIndex = nextIndex;
		this.showClip(delta < 0 ? -1 : 1);
		if (pressed !== true) {
			this.kickNav(delta);
		}
		if (carried) {
			this.carryPlayback(previousSrc);
		}
		this.emit(`${this.eventPrefix()}:step`, {
			index: nextIndex,
			item: this.clips()[nextIndex],
		});
		return true;
	}
	goPrev() {
		return this.stepClip(-1);
	}
	goNext() {
		return this.stepClip(1);
	}
	// What a clip does when it ends. Anything that is not a known action is stop.
	endPolicy() {
		return END_ACTIONS.has(this.state.endAction) ? this.state.endAction : 'stop';
	}
	/*
	 * Whether the media loops by itself. replay asks for it. So does loop, the
	 * flag every UIMediaPlayer carries, which a host may already set.
	 */
	replays() {
		return this.endPolicy() === 'replay' || isTrue(this.state.loop);
	}
	/*
	 * What the picture is showing, as something a canvas can draw. A poster
	 * covers a clip until it has played, so then it is the poster's image, once
	 * that has loaded. After that it is the media, once it holds a frame. Null
	 * with neither.
	 */
	ghostSource(node) {
		if (this.state.poster && !(node.played?.length > 0)) {
			const still = this.refs.still;
			return still?.complete && still.naturalWidth > 0 ? still : null;
		}
		return node.readyState >= HAVE_CURRENT_DATA && node.videoWidth > 0 ? node : null;
	}
	/*
	 * Draw what is on screen onto the ghost, so it can leave while the next
	 * clip arrives. False with nothing to draw yet: the change is then an
	 * arrival alone.
	 */
	paintGhost() {
		const node = this.mediaNode();
		const ghost = this.refs.ghost;
		const source = node && ghost ? this.ghostSource(node) : null;
		const context = source ? ghost.getContext('2d') : null;
		if (!context) {
			return false;
		}
		const width = source.videoWidth || source.naturalWidth;
		const height = source.videoHeight || source.naturalHeight;
		const fit = Math.min(1, GHOST_EDGE / Math.max(width, height));
		ghost.width = Math.round(width * fit);
		ghost.height = Math.round(height * fit);
		context.drawImage(source, 0, 0, ghost.width, ghost.height);
		return true;
	}
	/*
	 * The clip change, shown on the vertical axis. The frame that was on screen
	 * plays the transition's leave while the new clip plays its enter, and the
	 * caption follows a beat later. Next and back are two motions: forward the
	 * old frame recedes up and the new clip lands from below, back the old frame
	 * lifts away down and the clip before comes forward out of depth. A change
	 * that lands mid-flight starts over.
	 */
	playSwap(direction, ghosted) {
		const media = this.mediaNode();
		if (!media) {
			return;
		}
		this.endSwap();
		const motion = panelSwitchFrames({
			mode: this.state.transition,
			leave: this.state.transitionOut,
			enter: this.state.transitionIn,
			axis: 'y',
			direction,
		});
		if (ghosted) {
			this.ghostFlight = playPanelOut(this.refs.ghost, motion);
			this.releaseGhost(this.ghostFlight).catch(queueAsyncError);
		}
		this.mediaFlight = playPanelIn(media, motion);
		this.copyFlight = playPanelIn(this.refs.copy, panelSwitchFrames({
			mode: 'slide',
			axis: 'y',
			direction,
		}), COPY_DELAY_MS);
	}
	// Once the old frame has left, drop its pixels and the animation holding it gone.
	async releaseGhost(flight) {
		const left = await settlePanelOut(flight);
		if (!left || flight !== this.ghostFlight) {
			return;
		}
		this.ghostFlight = null;
		flight.cancel();
		const ghost = this.refs.ghost;
		if (ghost) {
			ghost.width = 0;
			ghost.height = 0;
		}
	}
	endSwap() {
		this.ghostFlight?.cancel();
		this.mediaFlight?.cancel();
		this.copyFlight?.cancel();
		this.ghostFlight = null;
		this.mediaFlight = null;
		this.copyFlight = null;
	}
	/*
	 * The arrow on the side the playlist moved answers a step no press made (a
	 * key, the end of a clip, a host call): it hops that way and a ring leaves it.
	 */
	kickNav(delta) {
		const arrow = delta < 0 ? this.refs.prev : this.refs.next;
		arrow?.launch();
	}
	navShown() {
		return this.hasPlaylist() && isTrue(this.state.showNav);
	}
	// The frame's data-nav. Absent with no rail, so a lone clip keeps the whole width.
	navAttr() {
		if (!this.navShown()) {
			return undefined;
		}
		return NAV_PLACEMENTS.has(this.state.navPlacement) ? this.state.navPlacement : 'auto';
	}
	// Without wrap the playlist has two ends, and the step that would leave it is off.
	prevDisabled() {
		return !isTrue(this.state.wrap) && (Number(this.state.activeIndex) || 0) <= 0;
	}
	nextDisabled() {
		return !isTrue(this.state.wrap) && (Number(this.state.activeIndex) || 0) >= this.clipCount() - 1;
	}
	/*
	 * Playing hides the play button. The region takes its focus, so the keys
	 * that pause, seek and step still have somewhere to land.
	 */
	handleNativePlay(domEvent) {
		super.handleNativePlay(domEvent);
		this.state.resuming = false;
		handFocus(this.refs.play, this.refs.shell);
	}
	// The clip a step asked to play did not start, so the play button is the way on.
	onPlayRejected() {
		this.state.resuming = false;
	}
	handleError(domEvent) {
		super.handleError(domEvent);
		this.state.resuming = false;
	}
	/*
	 * The rail's own events stop at the short, which reports video-short:step.
	 * A step onto an end disables the button that made it.
	 */
	handlePrevClick(domEvent) {
		domEvent?.stopPropagation();
		this.stepClip(-1, false, true);
		if (this.prevDisabled()) {
			handFocus(this.refs.prev, this.refs.next);
		}
	}
	handleNextClick(domEvent) {
		domEvent?.stopPropagation();
		this.stepClip(1, false, true);
		if (this.nextDisabled()) {
			handFocus(this.refs.next, this.refs.prev);
		}
	}
	// Ask the media to play the active clip. False with nothing to play.
	playActive() {
		const node = this.mediaNode();
		if (!node || this.playDisabled()) {
			return false;
		}
		this.applySrc(node);
		const playResult = node.play();
		if (isFunction(playResult?.catch)) {
			playResult.catch(this.catchPlayRejected);
		}
		return true;
	}
	/*
	 * Playback crosses a step. The same file still playing needs nothing. Any
	 * other clip is asked to play: a new src loads first, and an ended one
	 * starts again. resuming holds until it has started or could not.
	 */
	carryPlayback(previousSrc) {
		if (this.state.src === previousSrc && isTrue(this.state.playing)) {
			this.state.resuming = false;
			return;
		}
		this.state.resuming = this.playActive();
	}
	/*
	 * next steps on and keeps playing. With nowhere to step, the last clip of a
	 * playlist with two ends or a lone clip, the short stops there. replay never
	 * gets here: the media loops by itself and does not end. The last frame is
	 * kept before the base rewinds the clip, because a media that is seeking has
	 * no frame to draw.
	 */
	handleEnded(domEvent) {
		const steps = this.endPolicy() === 'next' && this.stepTarget(1) !== this.currentIndex();
		this.ghostHeld = steps && this.paintGhost();
		super.handleEnded(domEvent);
		if (steps) {
			this.stepClip(1, true);
		}
	}
	handleKeydown(domEvent) {
		if (domEvent.defaultPrevented) {
			return;
		}
		switch (domEvent.key) {
			case 'Escape': {
				if (isTrue(this.state.sheetOpen)) {
					domEvent.preventDefault();
					this.closeSheet();
				}
				break;
			}
			/*
			 * Up and Down step the clips. The seek bar keeps its own arrows, and
			 * an open sheet keeps them for its scroll.
			 */
			case 'ArrowUp':
			case 'ArrowDown': {
				if (isTrue(this.state.sheetOpen) || isEditableTarget(keyOrigin(domEvent))) {
					break;
				}
				domEvent.preventDefault();
				this.stepClip(domEvent.key === 'ArrowUp' ? -1 : 1);
				break;
			}
			default: {
				super.handleKeydown(domEvent);
				break;
			}
		}
	}
	captionHidden() {
		return !this.state.caption;
	}
	/*
	 * The play button is the paused state's control. A click on the picture
	 * pauses. A clip a step is about to play is not paused, so it draws none.
	 */
	playHidden() {
		return isTrue(this.state.playing) || isTrue(this.state.resuming) || this.chromeHidden();
	}
	copyHidden() {
		return this.chromeHidden() || (!this.state.heading && !this.state.caption && this.channelHidden() && this.soundHidden());
	}
	// The clip on screen, or null with none.
	activeClip() {
		return this.clips()[this.currentIndex()] ?? null;
	}
	/*
	 * Who made the clip. An item's author is a name, or { name, avatar, href,
	 * subscribed }. Null when it names no one.
	 */
	clipAuthor() {
		const author = this.activeClip()?.author;
		if (isString(author)) {
			return blank(author) ? null : {
				name: author,
			};
		}
		return isPlainObject(author) && !blank(author.name) ? author : null;
	}
	authorName() {
		return this.clipAuthor()?.name ?? '';
	}
	authorAvatar() {
		return this.clipAuthor()?.avatar ?? '';
	}
	channelHidden() {
		return this.clipAuthor() === null;
	}
	// The name is a link when the author has a page.
	authorMarkup() {
		const href = this.clipAuthor()?.href;
		if (blank(href)) {
			return this.htmlElement`<span class="video-short-author truncate">${this.authorName}</span>`;
		}
		return this.htmlElement`<a class="video-short-author truncate" href=${href}>${this.authorName}</a>`;
	}
	subscribed() {
		return this.clipAuthor()?.subscribed === true;
	}
	subscribeHidden() {
		return blank(this.state.subscribeLabel);
	}
	subscribeText() {
		return this.subscribed() ? this.state.subscribedLabel : this.state.subscribeLabel;
	}
	// Subscribe is the light pill; once subscribed it steps back to the neutral face.
	subscribeTone() {
		return this.subscribed() ? 'neutral' : 'primary';
	}
	subscribeIcon() {
		return this.subscribed() ? 'check' : '';
	}
	/*
	 * The sound the clip uses: a title, or { title, cover }. The cover turns on
	 * the disc at the foot of the rail; with none the disc shows the author.
	 */
	clipSound() {
		const sound = this.activeClip()?.sound;
		if (isString(sound)) {
			return blank(sound) ? null : {
				title: sound,
			};
		}
		return isPlainObject(sound) && !blank(sound.title) ? sound : null;
	}
	soundTitle() {
		return this.clipSound()?.title ?? '';
	}
	soundHidden() {
		return this.clipSound() === null;
	}
	discSrc() {
		return this.clipSound()?.cover || this.authorAvatar();
	}
	// An avatar's icon is its face over any photo, so the note shows only with no picture.
	discIcon() {
		return this.discSrc() ? '' : 'music';
	}
	clipLiked() {
		return this.activeClip()?.liked === true;
	}
	clipDisliked() {
		return this.activeClip()?.disliked === true;
	}
	likeHidden() {
		return blank(this.state.likeLabel);
	}
	dislikeHidden() {
		return blank(this.state.dislikeLabel);
	}
	commentHidden() {
		return blank(this.state.commentLabel);
	}
	shareHidden() {
		return blank(this.state.shareLabel);
	}
	actionsHidden() {
		return this.likeHidden() && this.dislikeHidden() && this.commentHidden() && this.shareHidden() && this.soundHidden();
	}
	// The frame's data-actions: an overlaid rail of clips moves up, clear of them.
	actionsShown() {
		return !this.actionsHidden() && !this.chromeHidden();
	}
	// A count under its button, short: 12K. With no count the label names the button.
	countText(value, label) {
		const count = formatCompactNumber(value);
		return count === '' ? label : count;
	}
	likeCount() {
		return this.countText(this.activeClip()?.likes, this.state.likeLabel);
	}
	commentCount() {
		return this.countText(this.activeClip()?.comments, this.state.commentLabel);
	}
	shareCount() {
		return this.countText(this.activeClip()?.shares, this.state.shareLabel);
	}
	// The seek bar needs a clip that can play.
	seekHidden() {
		return this.chromeHidden() || this.playDisabled();
	}
	// The seek rail breathes while the clip loads.
	railClass() {
		return isTrue(this.state.loading) ? 'media-seek-rail animation-pulse' : 'media-seek-rail';
	}
	// More shows only when the caption is cut.
	moreHidden() {
		return !isTrue(this.state.captionClamped);
	}
	sheetInert() {
		return !isTrue(this.state.sheetOpen);
	}
	/*
	 * Whether the caption runs past its two lines. The watch reads it when the
	 * caption's box changes, and a new caption is read once it has painted,
	 * because a cut caption can change its words without changing its size.
	 */
	measureCaption() {
		const caption = this.refs.caption;
		const clamped = Boolean(caption) && caption.scrollHeight > caption.clientHeight + 1;
		if (this.state.captionClamped !== clamped) {
			this.state.captionClamped = clamped;
		}
	}
	async remeasureCaption() {
		await this.nextFrame();
		this.measureCaption();
	}
	/*
	 * A clip action, reported with the clip it was taken on beside the src
	 * every event of the short carries.
	 */
	emitClip(action, extra) {
		const index = this.currentIndex();
		this.emitTransport(action, {
			index,
			item: this.clips()[index] ?? null,
			...extra,
		});
	}
	// The toggles ask for the other state. The owner writes it back into the item.
	handleLike(domEvent) {
		domEvent.stopPropagation();
		this.emitClip('like', {
			liked: domEvent.detail.data.pressed === true,
		});
	}
	handleDislike(domEvent) {
		domEvent.stopPropagation();
		this.emitClip('dislike', {
			disliked: domEvent.detail.data.pressed === true,
		});
	}
	handleComment(domEvent) {
		domEvent.stopPropagation();
		this.emitClip('comment');
	}
	handleShare(domEvent) {
		domEvent.stopPropagation();
		this.emitClip('share');
	}
	handleSubscribe(domEvent) {
		domEvent.stopPropagation();
		this.emitClip('subscribe', {
			subscribed: !this.subscribed(),
		});
	}
	/*
	 * A press on the picture plays or pauses. With Like on, a second press soon
	 * after the first is a double tap, so the first waits that long before it
	 * plays or pauses. An open sheet takes the press to close.
	 */
	handlePictureClick(domEvent) {
		domEvent.stopPropagation();
		if (isTrue(this.state.sheetOpen)) {
			this.closeSheet();
			return;
		}
		if (this.likeHidden()) {
			this.handlePlayToggle();
			return;
		}
		if (this.tapPending) {
			this.tapPending = false;
			this.tapTimer.clear();
			this.likeByTap(domEvent);
			return;
		}
		this.tapPending = true;
		(this.tapTimer ??= this.createTimeout(this.onSingleTap, DOUBLE_TAP_MS)).run();
	}
	onSingleTap(component) {
		component.tapPending = false;
		component.handlePlayToggle();
	}
	// A double tap likes the clip. A clip already liked stays liked; the mark still shows.
	likeByTap(domEvent) {
		this.playBurst(domEvent.clientX, domEvent.clientY);
		if (!this.clipLiked()) {
			this.emitClip('like', {
				liked: true,
			});
		}
	}
	/*
	 * The mark rises where the tap landed. A pointer's place is physical, so
	 * the mark is placed from the short's left and top edges.
	 */
	playBurst(clientX, clientY) {
		const burst = this.refs.burst;
		const shell = this.refs.shell;
		if (!burst || !shell) {
			return;
		}
		const box = shell.getBoundingClientRect();
		burst.style.setProperty('--video-short-burst-x', `${clientX - box.left}px`);
		burst.style.setProperty('--video-short-burst-y', `${clientY - box.top}px`);
		this.burstFlight?.cancel();
		this.burstFlight = burst.animate(prefersReducedMotion() ? BURST_STILL_FRAMES : BURST_FRAMES, {
			duration: BURST_MS,
			easing: BURST_EASE,
		});
	}
	// A swipe steps only while swipe is on, and only from a playlist.
	swipeEnabled() {
		return isTrue(this.state.swipe) && this.hasPlaylist() && !isTrue(this.state.sheetOpen);
	}
	swipeExtent() {
		return this.refs.shell?.getBoundingClientRect().height || 0;
	}
	canSwipe(step) {
		return this.stepTarget(step) !== this.currentIndex();
	}
	handleSwipeStart() {
		this.state.dragging = true;
	}
	/*
	 * The picture follows the finger at a share of its travel, enough to feel
	 * held without pulling the next clip in.
	 */
	handleSwipeMove(delta) {
		const media = this.refs.media;
		if (media) {
			media.style.translate = `0 ${delta * EDGE_GIVE}px`;
		}
	}
	// Up is the next clip and down the one before. A swipe that does not commit eases home.
	handleSwipeSettle(step) {
		this.state.dragging = false;
		const media = this.refs.media;
		if (media) {
			media.style.translate = '';
		}
		if (step !== 0) {
			this.stepClip(step);
		}
	}
	handleWheelStep(step) {
		if (step !== 0) {
			this.stepClip(step);
		}
	}
	/*
	 * More opens the whole caption in a sheet that rises over the foot of the
	 * picture, and focus goes with it. Close, Escape, a press on the picture
	 * or a step closes it, and focus comes back to More.
	 */
	handleSheetOpen(domEvent) {
		domEvent?.stopPropagation();
		this.state.sheetOpen = true;
		this.focusSheet().catch(queueAsyncError);
	}
	async focusSheet() {
		await this.nextFrame();
		handFocus(this.refs.more, this.refs.sheet_close);
	}
	handleSheetClose(domEvent) {
		domEvent?.stopPropagation();
		this.closeSheet();
	}
	closeSheet() {
		handFocus(this.refs.sheet, this.refs.more);
		this.state.sheetOpen = false;
	}
	navMarkup() {
		if (!this.navShown()) {
			return '';
		}
		return this.htmlElement`
			<div class="video-short-nav" role="group" aria-label="Clips" data-direction="column" data-gap="sm">
				<ui-arrow-button #prev .state.direction=${'up'} .state.variant=${'solid'} .state.size=${'lg'} .state.iconSize=${'md'}
					.state.disabled=${this.prevDisabled} .state.tooltip=${'Previous clip'} @arrow-button:step=${this.handlePrevClick}></ui-arrow-button>
				<ui-arrow-button #next .state.direction=${'down'} .state.variant=${'solid'} .state.size=${'lg'} .state.iconSize=${'md'}
					.state.disabled=${this.nextDisabled} .state.tooltip=${'Next clip'} @arrow-button:step=${this.handleNextClick}></ui-arrow-button>
			</div>
		`;
	}
	/*
	 * Each optional block is in the DOM only while it shows, and every condition
	 * reads state alone, so each is placed bare. The play button, the foot (it holds
	 * the painted seek bar), the copy (the swap animates it) and the caption row
	 * (the caption watch measures it) keep their ?hidden.
	 */
	topPart() {
		if (this.chromeHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="video-short-top">
				<ui-icon-button class="video-short-mute" .state.icon=${this.volumeIcon} .state.variant=${'solid'} .state.tone=${'neutral'} .state.size=${'sm'} .state.iconSize=${'sm'} .state.circle=${true}
					.state.pressed=${this.state.muted === true} .state.tooltip=${this.muteLabel} @icon-button:click=${this.handleMute}></ui-icon-button>
			</div>
		`;
	}
	channelPart() {
		if (this.channelHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="video-short-channel" data-direction="row" data-align="center" data-gap="sm">
				<ui-avatar class="video-short-avatar" .state.src=${this.authorAvatar} .state.name=${this.authorName} .state.size=${'sm'}></ui-avatar>
				${this.authorMarkup}
				${this.subscribePart}
			</div>
		`;
	}
	subscribePart() {
		if (this.subscribeHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-button class="video-short-subscribe" .state.text=${this.subscribeText} .state.icon=${this.subscribeIcon} .state.variant=${'solid'} .state.tone=${this.subscribeTone} .state.size=${'xs'}
				.state.pressed=${this.subscribed} @button:click=${this.handleSubscribe}></ui-button>
		`;
	}
	// The copy and the sheet each hold their own heading line: one part's root cannot sit in both.
	headingPart() {
		if (this.headingHidden()) {
			return '';
		}
		return this.htmlElement`<p class="video-short-heading">${this.state.heading}</p>`;
	}
	sheetHeadingPart() {
		if (this.headingHidden()) {
			return '';
		}
		return this.htmlElement`<p class="video-short-heading">${this.state.heading}</p>`;
	}
	soundPart() {
		if (this.soundHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="video-short-sound" data-direction="row" data-align="center" data-gap="xs">
				<ui-icon .state.name=${'music'} .state.size=${'xs'}></ui-icon>
				<span class="video-short-sound-title truncate">${this.soundTitle}</span>
			</div>
		`;
	}
	actionsPart() {
		if (this.actionsHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="video-short-actions" role="group" aria-label="Actions" data-direction="column" data-align="center" data-gap="sm">
				${this.likePart}
				${this.dislikePart}
				${this.commentPart}
				${this.sharePart}
				${this.discPart}
			</div>
		`;
	}
	likePart() {
		if (this.likeHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="video-short-action" data-direction="column" data-align="center" data-gap="2xs">
				<ui-heart-button class="video-short-like" .state.icon=${'thumbs-up'} .state.tooltip=${this.state.likeLabel} .state.pressed=${this.clipLiked} .state.variant=${'solid'} .state.size=${'md'} .state.circle=${true} @heart-button:toggle=${this.handleLike}></ui-heart-button>
				<span class="video-short-count">${this.likeCount}</span>
			</div>
		`;
	}
	dislikePart() {
		if (this.dislikeHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="video-short-action" data-direction="column" data-align="center" data-gap="2xs">
				<ui-heart-button class="video-short-dislike" .state.icon=${'thumbs-down'} .state.tooltip=${this.state.dislikeLabel} .state.pressed=${this.clipDisliked} .state.variant=${'solid'} .state.size=${'md'} .state.circle=${true} @heart-button:toggle=${this.handleDislike}></ui-heart-button>
				<span class="video-short-count">${this.state.dislikeLabel}</span>
			</div>
		`;
	}
	commentPart() {
		if (this.commentHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="video-short-action" data-direction="column" data-align="center" data-gap="2xs">
				<ui-icon-button class="video-short-comment" .state.icon=${'message-circle'} .state.tooltip=${this.state.commentLabel} .state.variant=${'solid'} .state.tone=${'neutral'} .state.size=${'md'} .state.circle=${true} @icon-button:click=${this.handleComment}></ui-icon-button>
				<span class="video-short-count">${this.commentCount}</span>
			</div>
		`;
	}
	sharePart() {
		if (this.shareHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="video-short-action" data-direction="column" data-align="center" data-gap="2xs">
				<ui-icon-button class="video-short-share" .state.icon=${'forward'} .state.tooltip=${this.state.shareLabel} .state.variant=${'solid'} .state.tone=${'neutral'} .state.size=${'md'} .state.circle=${true} @icon-button:click=${this.handleShare}></ui-icon-button>
				<span class="video-short-count">${this.shareCount}</span>
			</div>
		`;
	}
	discPart() {
		if (this.soundHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="video-short-disc animation-spin">
				<ui-avatar .state.src=${this.discSrc} .state.icon=${this.discIcon} .state.size=${'xs'}></ui-avatar>
			</span>
		`;
	}
	/*
	 * The play button, the foot, its copy, caption row, More button and seek bar
	 * stay hidden attributes. The play button is keep:focus: handleNativePlay
	 * hands its focus to the shell through refs.play before the hide. The foot and
	 * the seek stack are keep:ref: paintClock writes refs.seek from the media
	 * element, not from state, and runs only on a full pass. The copy is
	 * keep:measure: playSwap animates refs.copy in the tick that writes the new
	 * clip, before a part could patch. The caption row is keep:measure: onMount
	 * observes refs.caption and measureCaption reads it. More is keep:focus:
	 * handFocus reads refs.more, and its condition is a measurement that can flip
	 * while it holds focus.
	 */
	render() {
		this.html`
			<div class="video-short-frame" data-nav=${this.navAttr} ?data-actions=${this.actionsShown}>
				<ui-aspect-ratio class="video-short-stage" .state.ratio=${this.state.ratio || '9/16'}>
					<div class="video-short" #shell
						data-phase=${this.phaseToken}
						?data-playing=${this.state.playing}
						?data-muted=${this.state.muted}
						?data-loading=${this.state.loading}
						?data-swipe=${this.state.swipe}
						?data-dragging=${this.state.dragging}
						?data-sheet=${this.state.sheetOpen}
						role="region"
						tabindex="0"
						aria-label=${this.regionLabel}
						@keydown=${this.handleKeydown}>
						<video #media
							class="video-short-media"
							preload="metadata"
							playsinline
							poster=${this.state.poster}
							?loop=${this.replays}
							@click=${this.handlePictureClick}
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
							@loadstart=${this.handleLoadStart}></video>
						<img #still src=${this.state.poster || undefined} alt="" hidden />
						<canvas #ghost class="video-short-ghost" aria-hidden="true"></canvas>
						<div class="video-short-live visually-hidden" #live aria-live="polite" aria-atomic="true"></div>
						${this.emptyPart}
						${this.errorPart}
						<span class="video-short-burst" #burst aria-hidden="true">
							<ui-icon .state.name=${'thumbs-up'} .state.filled=${true} .state.size=${'xl'}></ui-icon>
						</span>
						<ui-icon-button #play class="video-short-play" .state.icon=${this.playIcon} .state.variant=${'solid'} .state.tone=${'primary'} .state.size=${'lg'} .state.iconSize=${'md'} .state.circle=${true}
							.state.loading=${this.playLoading} .state.disabled=${this.playDisabled} .state.tooltip=${this.playLabel} ?hidden=${this.playHidden} @icon-button:click=${this.handlePlayToggle}></ui-icon-button>
						${this.topPart}
						<div class="video-short-foot" ?hidden=${this.chromeHidden}>
							<div class="video-short-copy" #copy data-direction="column" data-gap="xs" ?hidden=${this.copyHidden}>
								${this.channelPart}
								${this.headingPart}
								<div class="video-short-caption-row" data-direction="column" data-align="start" data-gap="2xs" ?hidden=${this.captionHidden}>
									<p class="video-short-caption" #caption>${this.state.caption}</p>
									<ui-button #more class="video-short-more" .state.text=${this.state.moreLabel} .state.variant=${'link'} .state.size=${'xs'} ?hidden=${this.moreHidden} @button:click=${this.handleSheetOpen}></ui-button>
								</div>
								${this.soundPart}
							</div>
							${this.actionsPart}
							<div class="media-seek-stack video-short-seek" ?hidden=${this.seekHidden}>
								<div class=${this.railClass} aria-hidden="true"></div>
								<input #seek class="media-seek" type="range" min="0" max="0" value="0" step="0.01" aria-label="Seek"
									@input=${this.handleSeekInput} @change=${this.handleSeekChange}>
							</div>
						</div>
						<div class="video-short-sheet" #sheet role="dialog" aria-label=${this.state.descriptionLabel} ?inert=${this.sheetInert}>
							<div class="video-short-sheet-head" data-direction="row" data-align="center" data-justify="between" data-gap="sm">
								<span class="video-short-sheet-title">${this.state.descriptionLabel}</span>
								<ui-close-button #sheet_close .state.size=${'sm'} @close-button:click=${this.handleSheetClose}></ui-close-button>
							</div>
							<ui-scroll-area class="video-short-sheet-body" .state.maxHeight=${''} .state.padding=${'0 md md'}>
								<div data-direction="column" data-gap="sm">
									${this.sheetHeadingPart}
									<p class="video-short-sheet-caption">${this.state.caption}</p>
								</div>
							</ui-scroll-area>
						</div>
					</div>
				</ui-aspect-ratio>
				${this.navMarkup}
			</div>
		`;
	}
}
customElements.define('ui-video-short', UIVideoShort);
