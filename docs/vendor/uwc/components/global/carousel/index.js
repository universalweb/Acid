/**
 * <i0-component name="carousel" tag="ui-carousel" version="1.2.9">
 *
 * NAME: carousel
 * TAG: ui-carousel
 * VERSION: 1.2.9
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-carousel — one slide at a time from a list, stepped by its arrows,
 * its dots, a drag, the arrow keys or a timer. transition picks how the
 * active slide shows: slide moves one track sideways, fade stacks the
 * slides and cross-fades them, and any other panelSwitch transition,
 * glide by default, stacks them and swaps them. The base of
 * ui-feature-carousel and ui-loading-carousel.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-carousel
 *   .state.items=${this.state.slides}
 *   .state.arrows=${true}
 *   @carousel:change=${this.handleSlideChange}></ui-carousel>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // carousel:change detail.data is index.
 * static state = {
 *   slides: [
 *     {
 *       id: 'fast',
 *       eyebrow: 'New',
 *       heading: 'Fast',
 *       description: 'Loads before you look.',
 *     },
 *     {
 *       id: 'final',
 *       eyebrow: 'New',
 *       heading: 'Final',
 *       description: 'Settles in one step.',
 *     },
 *   ],
 *   index: 0,
 * };
 * handleSlideChange(domEvent) {
 *   this.state.index = domEvent.detail.data.index;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * carousel:change
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-carousel-slide
 * ui-feature-carousel
 * ui-loading-carousel
 * ui-arrow-button
 * ui-media-stage
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	componentHTML,
	composeAria,
	panelSwitchFrames,
	playPanelIn,
	playPanelOut,
	settlePanelOut,
	WebComponent,
	wheelTrackOn,
} from 'uwc';
import { routeArrowStep } from 'uwc/arrow-button/index.js';
import { UICarouselSlide } from 'uwc/carousel-slide/index.js';
import { hasFocusWithin } from 'uwc/core/dom/focus.js';
import { EDGE_GIVE } from 'uwc/core/gestures/dragTrack.js';
import { dropUnsub, queueAsyncError } from 'uwc/core/utilities.js';
// The wheel settles this long after it stops, so a mouse notch lands soon. A trackpad's glide leaves no gap this long.
const WHEEL_QUIET_MS = 140;
// A release never rides less of push's run than this, so a nearly finished pull still lands softly.
const PULL_MIN_SHARE = 0.3;
// Hand a slide back to the sheet: no offset, and the opacity its active flag gives it.
function clearPullStyle(slide) {
	if (!slide) {
		return;
	}
	slide.style.transform = '';
	slide.style.opacity = '';
}
// One slide's ride from where the drag left it to an inline offset, shown the whole way.
function slideTo(slide, inlineOffset, timing) {
	if (!slide) {
		return null;
	}
	return slide.animate([
		{
			transform: slide.style.transform || 'translateX(0px)',
			opacity: 1,
		},
		{
			transform: `translateX(${inlineOffset}px)`,
			opacity: 1,
		},
	], timing);
}
// The arrows' names. Their tooltips are the short words, Previous and Next.
const PREVIOUS_ARIA = {
	label: 'Previous slide',
};
const NEXT_ARIA = {
	label: 'Next slide',
};
export class UICarousel extends WebComponent {
	static url = import.meta.url;
	static styles = {
		carousel: './index.css',
	};
	static state = {
		items: [],
		activeIndex: 0,
		/*
		 * slide is a track that follows a drag, fade a dissolve. Any other
		 * panelSwitch transition (glide, push, dissolve, zoom, stack, flip,
		 * wipe, reel, blur, none) stacks the slides and plays its leave on the
		 * slide going and its enter on the slide arriving. transitionIn and
		 * transitionOut each take one half from another transition.
		 */
		transition: 'glide',
		transitionIn: '',
		transitionOut: '',
		indicators: 'dots',
		// below sets the dots under the slides. overlay floats them over the foot of the slides, in light ink.
		indicatorPlacement: 'below',
		autoplay: false,
		interval: 4000,
		arrows: false,
		advanceOnClick: false,
		loop: true,
		drag: true,
		// A horizontal wheel or a trackpad swipe pulls the slides like a drag. A vertical wheel is the page's.
		wheel: true,
		keyboard: true,
		arrowShape: 'circle',
		arrowReveal: false,
		// The carousel takes its host's box: a backdrop layer, a sized cell.
		fill: false,
		// The screen-reader name of the slides, Carousel when no label is given.
		aria: {},
		// Dot/progress indicator keys — rebuilt from items.length + activeIndex.
		dots: [],
	};
	slideWidth = 0;
	dragController = null;
	wheelController = null;
	swapOut = null;
	swapIn = null;
	// The stacked layout's drag: the active slide and the neighbour it pulls in, and their ride home.
	pull = null;
	pullFlight = null;
	onConnect() {
		// Mark the active slide the moment slides bind (covers pre-connect set).
		this.observe('items', this.handleItemsChange, {
			immediate: true,
		});
		this.observe('activeIndex', this.onActiveIndex);
		this.observe('indicators', this.syncDots);
		// A parent pauses and resumes autoplay, or retimes it, by writing the flag.
		this.observe('autoplay', this.syncAutoplay);
		this.observe('interval', this.syncAutoplay);
		// Keyboard carousel-navigation binds here, not onMount: the hotkey registry is document-
		// level (no refs needed) and onConnect fires once per connect, so it never
		// double-registers on a re-render the way an onMount gesture install would.
		// The lifecycle sweep releases the entries on disconnect.
		this.installKeys();
	}
	// Slides that arrive after the mount start the timer the mount could not.
	handleItemsChange() {
		this.reapplyRows();
		this.syncDots();
		this.syncAutoplay();
	}
	onActiveIndex() {
		this.reapplyRows();
		this.syncDots();
	}
	/* Structural dots list + on flags (tabs-style deep write for the active carousel-dot). */
	syncDots() {
		if (this.state.indicators === 'none') {
			if (this.state.dots.length) {
				this.state.dots = [];
			}
			return;
		}
		const count = this.state.items.length;
		const active = this.state.activeIndex;
		const dots = this.state.dots;
		if (dots.length !== count) {
			const next = [];
			for (let index = 0; index < count; index += 1) {
				next.push({
					id: index,
					on: index === active,
				});
			}
			this.state.dots = next;
			return;
		}
		for (let index = 0; index < count; index += 1) {
			const want = index === active;
			if (Boolean(dots[index].on) !== want) {
				dots[index].on = want;
			}
		}
	}
	onMount() {
		this.startAutoplay();
		this.installDrag();
		this.installWheel();
	}
	slideKey(item) {
		return item.id;
	}
	installDrag() {
		if (!this.state.drag) {
			return;
		}
		// A full re-render rebuilds the shadow tree, so the viewport is a NEW element
		// and any prior gesture is bound to a discarded node. Destroy it before
		// rebinding — otherwise a re-render (the gallery toggles section visibility)
		// stacks installs and one swipe settles N times. Drop the dead controller
		// from the auto-clean set too, so it doesn't accumulate across re-renders.
		dropUnsub(this.gestureUnsubs, this.dragController);
		// One detent = one viewport width. The gesture tracks document-wide moves,
		// gates tap-vs-drag, suppresses the post-drag click, and reports a single
		// signed step on release; this component owns only the visual follow.
		this.dragController = this.dragTrack(this.refs.viewport, {
			axis: 'x',
			extent: this.dragExtent,
			canStep: this.canStep,
			onStart: this.handleDragStart,
			onMove: this.handleDragMove,
			onSettle: this.handleDragSettle,
		});
	}
	/*
	 * A horizontal wheel or a trackpad swipe is a drag: the slides follow it
	 * and it settles as a release does. Like the drag, a re-render rebinds it
	 * to the new viewport.
	 */
	installWheel() {
		this.wheelController = wheelTrackOn(this, this.wheelController, this.refs.viewport, {
			axis: 'x',
			quietMs: WHEEL_QUIET_MS,
			enabled: this.wheelEnabled,
			extent: this.dragExtent,
			canStep: this.canStep,
			onStart: this.handleDragStart,
			onMove: this.handleDragMove,
			onSettle: this.handleDragSettle,
		});
	}
	wheelEnabled() {
		return this.state.wheel === true && this.state.items.length > 1;
	}
	dragExtent() {
		return this.slideWidth || this.measureViewport();
	}
	measureViewport() {
		const viewportEl = this.refs.viewport;
		return viewportEl ? viewportEl.getBoundingClientRect().width : 0;
	}
	canStep(step) {
		if (this.state.loop) {
			return true;
		}
		const next = this.state.activeIndex + step;
		return next >= 0 && next <= this.state.items.length - 1;
	}
	// slide and fade are the carousel's own layouts. Any other transition stacks the slides and swaps them.
	transitionLayout() {
		const transition = this.state.transition;
		if (transition === 'slide' || transition === 'fade') {
			return transition;
		}
		return 'swap';
	}
	// The slides follow a drag in slide and in swap. Fade has no spatial track to follow.
	followsDrag() {
		return this.transitionLayout() !== 'fade';
	}
	handleDragStart() {
		this.slideWidth = this.measureViewport();
		this.stopAutoplay();
		this.endSwap();
		// Kill the spring so the track tracks the finger 1:1.
		if (this.transitionLayout() === 'slide' && this.refs.track) {
			this.refs.track.style.transition = 'none';
		}
		this.refs.viewport?.classList.add('is-dragging');
	}
	handleDragMove(delta) {
		if (!this.followsDrag()) {
			return;
		}
		const offset = this.resistEdge(delta);
		if (this.transitionLayout() === 'swap') {
			this.pullNeighbour(offset);
			return;
		}
		const track = this.refs.track;
		if (!track) {
			return;
		}
		track.style.transform = `translateX(calc(${-this.state.activeIndex * 100}% + ${offset}px))`;
	}
	// Rubber-band toward an end with nothing past it, so the travel reads as bounded, not broken.
	resistEdge(delta) {
		if (this.hasNeighbour(delta < 0 ? 1 : -1)) {
			return delta;
		}
		return delta * EDGE_GIVE;
	}
	/*
	 * Whether a slide waits beside the active one in that direction. The slide
	 * layout's track holds nothing past its ends, even when the carousel loops.
	 */
	hasNeighbour(direction) {
		const count = this.state.items.length;
		if (this.transitionLayout() === 'slide') {
			const next = this.state.activeIndex + direction;
			return next >= 0 && next < count;
		}
		return count > 1 && this.canStep(direction);
	}
	/*
	 * The stacked layout has no track beside the slide, so a drag pulls in the
	 * neighbour it heads toward, edge to edge with the active slide as push
	 * moves them. Turning back mid-drag swaps which neighbour shows.
	 */
	pullNeighbour(offset) {
		const direction = offset < 0 ? 1 : -1;
		if (this.pull?.direction !== direction) {
			this.dropPull();
			this.pull = this.pullPair(direction);
		}
		const pull = this.pull;
		pull.offset = offset;
		if (pull.leaving) {
			pull.leaving.style.transform = `translateX(${offset}px)`;
		}
		if (pull.arriving) {
			pull.arriving.style.transform = `translateX(${(direction * this.dragExtent()) + offset}px)`;
		}
	}
	// The active slide and the neighbour a drag toward direction brings in. None past an end.
	pullPair(direction) {
		const list = this.list('items');
		const index = this.state.activeIndex;
		const target = this.hasNeighbour(direction) ? this.wrapIndex(index + direction) : index;
		const arriving = target === index ? null : list?.at(target) ?? null;
		if (arriving) {
			arriving.style.opacity = '1';
		}
		return {
			direction,
			offset: 0,
			leaving: list?.at(index) ?? null,
			arriving,
		};
	}
	// A drag that turned back, or one cut short, hands both slides back to the sheet.
	dropPull() {
		const pull = this.pull;
		this.pull = null;
		if (!pull) {
			return;
		}
		clearPullStyle(pull.leaving);
		clearPullStyle(pull.arriving);
	}
	handleDragSettle(step) {
		this.refs.viewport?.classList.remove('is-dragging');
		const layout = this.transitionLayout();
		if (layout === 'swap') {
			this.settlePull(step);
			this.restartAutoplay();
			return;
		}
		const track = this.refs.track;
		if (track && layout === 'slide') {
			// Hand the transform back to the CSS spring — the committed branch's
			// string-form `style=` patch, or the imperative restore below, animates.
			track.style.transition = '';
		}
		const before = this.state.activeIndex;
		if (step !== 0) {
			this.goTo(before + step);
		}
		// Drive the restore off what ACTUALLY happened, never a prediction: goTo can
		// no-op even with a committed step (clamped no-loop edge, or a single-slide
		// wrap). If the index didn't move, no patch pass fires → snap home here.
		if (track && layout === 'slide' && this.state.activeIndex === before) {
			track.style.transform = `translateX(${-before * 100}%)`;
		}
		this.restartAutoplay();
	}
	/*
	 * Release in the stacked layout. A committed step carries both slides on
	 * to the neighbour and lands there with no transition of its own; a short
	 * drag carries them back. Both ride push's curve for the share of its run
	 * the drag left.
	 */
	settlePull(step) {
		const pull = this.pull;
		this.pull = null;
		if (!pull) {
			if (step !== 0) {
				this.goTo(this.state.activeIndex + step);
			}
			return;
		}
		const commit = step !== 0 && step === pull.direction && pull.arriving !== null;
		const span = this.dragExtent() || 1;
		const travelled = Math.min(1, Math.abs(pull.offset) / span);
		const share = commit ? 1 - travelled : travelled;
		const motion = panelSwitchFrames({
			mode: 'push',
			direction: pull.direction,
		});
		const timing = {
			duration: motion.outMs * Math.max(share, PULL_MIN_SHARE),
			easing: motion.outEase,
			fill: 'forwards',
		};
		const rest = commit ? -pull.direction * span : 0;
		this.pullFlight = {
			pull,
			leaving: slideTo(pull.leaving, rest, timing),
			arriving: slideTo(pull.arriving, rest + (pull.direction * span), timing),
		};
		if (commit) {
			this.goTo(this.state.activeIndex + pull.direction, false);
		}
		this.landPull(this.pullFlight).catch(queueAsyncError);
	}
	// Once both rides end, the sheet takes the slides back: the active one shows, the other is stacked away.
	async landPull(flight) {
		await Promise.all([
			settlePanelOut(flight.leaving),
			settlePanelOut(flight.arriving),
		]);
		if (flight === this.pullFlight) {
			this.endPullFlight();
		}
	}
	endPullFlight() {
		const flight = this.pullFlight;
		this.pullFlight = null;
		if (!flight) {
			return;
		}
		clearPullStyle(flight.pull.leaving);
		clearPullStyle(flight.pull.arriving);
		flight.leaving?.cancel();
		flight.arriving?.cancel();
	}
	installKeys() {
		// Register unconditionally; `this.state.keyboard` is re-checked live in the
		// handler (isKeyboardTarget), so the flag is a reversible per-instance switch
		// rather than a connect-time-only decision. While disabled the entries just
		// no-op on dispatch (and are WeakRef'd + auto-swept), so the cost is nil.
		// preventDefault:false is load-bearing — the registry sets blockDefault from
		// this option the moment the handler is INVOKED, before our gate decides
		// whether to act. Leaving it on would swallow every arrow/Home/End press for
		// any mounted carousel, hijacking page scroll globally. So we suppress the
		// default ourselves, only on the press we actually consume.
		const options = {
			preventDefault: false,
		};
		this.hotKey('arrowleft', this.handleKey, options);
		this.hotKey('arrowright', this.handleKey, options);
		this.hotKey('home', this.handleKey, options);
		this.hotKey('end', this.handleKey, options);
	}
	isKeyboardTarget() {
		// The hotkey registry is document-global — one keydown reaches EVERY mounted
		// carousel. Two gates make the keys belong to exactly one instance:
		//   • this.state.keyboard — the per-instance enable switch, read live so it
		//     toggles hotkeys on/off at runtime, not just at connect.
		//   • :focus-within       — only one element holds focus at a time, so only
		//     the focused carousel answers. (Hover was the bug: a focused carousel
		//     plus the mouse merely resting over a different one stepped BOTH on one
		//     press. Keyboard carousel-navigation follows focus, never the cursor.)
		return this.state.keyboard && hasFocusWithin(this);
	}
	handleKey(keyEvent, canonical) {
		if (!this.isKeyboardTarget()) {
			return;
		}
		if (canonical === 'arrowleft') {
			this.stepByKey(-1, this.arrowsHidden() ? null : this.refs.previous_arrow);
		} else if (canonical === 'arrowright') {
			this.stepByKey(1, this.arrowsHidden() ? null : this.refs.next_arrow);
		} else if (canonical === 'home') {
			this.goTo(0);
		} else {
			this.goTo(this.state.items.length - 1);
		}
		keyEvent.preventDefault();
		this.restartAutoplay();
	}
	/*
	 * An arrow key is a step the arrows did not take, so the matching arrow
	 * answers it. Only a step that moved, and only arrows that are shown. An
	 * autoplay step is not answered: an arrow that hopped on every interval
	 * would be noise.
	 */
	stepByKey(step, arrow) {
		const before = this.state.activeIndex;
		this.goTo(before + step);
		if (this.state.arrows && this.state.activeIndex !== before) {
			arrow?.launch();
		}
	}
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	/*
	 * Paint for one slide. The list merges it and does not write the item,
	 * so two carousels can share one array.
	 */
	rowState(item, index) {
		return {
			active: index === this.state.activeIndex,
		};
	}
	/*
	 * play false lands on the index with no transition: a drag has already
	 * carried the slides there.
	 */
	goTo(index, play = true) {
		if (this.state.items.length === 0) {
			return;
		}
		const next = this.wrapIndex(index);
		if (next === this.state.activeIndex) {
			return;
		}
		const previous = this.state.activeIndex;
		this.state.activeIndex = next;
		/*
		 * Every caller passes the target before it wraps (the index plus or
		 * minus a step, or a dot's own index), so which side of the old index
		 * it falls on is the way the change goes, and a wrap stays forward.
		 */
		if (play && this.transitionLayout() === 'swap') {
			this.playSwap(previous, next, index < previous ? -1 : 1);
		}
		this.emit('carousel:change', {
			index: next,
		});
	}
	// An index on the list: wrapped round when the carousel loops, held at its ends when it does not.
	wrapIndex(index) {
		const count = this.state.items.length;
		if (this.state.loop) {
			return ((index % count) + count) % count;
		}
		return Math.max(0, Math.min(count - 1, index));
	}
	/*
	 * The slide going plays the transition's leave and the slide arriving its
	 * enter, both at once. A change during a swap cuts the last one short. A
	 * hidden tab runs no frames, so there the stack just shows the new slide.
	 */
	playSwap(from, to, direction) {
		this.endSwap();
		if (globalThis.document?.hidden === true) {
			return;
		}
		const list = this.list('items');
		const motion = panelSwitchFrames({
			mode: this.state.transition,
			leave: this.state.transitionOut,
			enter: this.state.transitionIn,
			direction,
		});
		this.swapOut = playPanelOut(list?.at(from), motion);
		this.swapIn = playPanelIn(list?.at(to), motion);
		this.settleSwap(this.swapOut, this.swapIn);
	}
	// The leave holds its last frame until both halves are done, then lets go.
	async settleSwap(leaving, arriving) {
		await Promise.all([
			settlePanelOut(leaving),
			settlePanelOut(arriving),
		]);
		if (leaving === this.swapOut) {
			this.endSwap();
		}
	}
	// Stops every slide motion in flight: a swap, and a pull still riding home.
	endSwap() {
		this.swapOut?.cancel();
		this.swapIn?.cancel();
		this.swapOut = null;
		this.swapIn = null;
		this.endPullFlight();
	}
	startAutoplay() {
		if (!this.state.autoplay || this.state.items.length < 2) {
			return;
		}
		this.stopAutoplay();
		this.autoplayTimer = this.addInterval(() => {
			this.goTo(this.state.activeIndex + 1);
		}, this.state.interval);
	}
	stopAutoplay() {
		if (this.autoplayTimer) {
			this.stopInterval(this.autoplayTimer);
			this.autoplayTimer = null;
		}
	}
	restartAutoplay() {
		if (this.state.autoplay) {
			this.startAutoplay();
		}
	}
	// The timer follows the flag, the interval and the slide count: off stops it, on starts it over.
	syncAutoplay() {
		this.stopAutoplay();
		this.startAutoplay();
	}
	handlePrev() {
		this.goTo(this.state.activeIndex - 1);
		this.restartAutoplay();
	}
	handleNext() {
		this.goTo(this.state.activeIndex + 1);
		this.restartAutoplay();
	}
	// The arrow took the press and has answered it. Its event stops here: the carousel reports carousel:change.
	handleArrowStep(domEvent) {
		routeArrowStep(this, domEvent);
	}
	// A carousel that does not loop has two ends, and the arrow that would leave one is off.
	previousDisabled() {
		return !this.canStep(-1);
	}
	nextDisabled() {
		return !this.canStep(1);
	}
	arrowsHidden() {
		return !this.state.arrows;
	}
	handleDotClick(domEvent) {
		const button = domEvent.target.closest('button.carousel-dot');
		if (!button) {
			return;
		}
		const index = Number(button.dataset.index);
		if (Number.isNaN(index)) {
			return;
		}
		this.goTo(index);
		this.restartAutoplay();
	}
	dotRow(item) {
		return componentHTML`<button type="button" class="carousel-dot" data-index=${item.id} ?data-active=${item.on} aria-label=${`Go to slide ${item.id + 1}`}><span class="carousel-dot-fill"></span></button>`;
	}
	dotKey(item) {
		return item.id;
	}
	handleSlideClick() {
		if (!this.state.advanceOnClick) {
			return;
		}
		this.goTo(this.state.activeIndex + 1);
		this.restartAutoplay();
	}
	handlePointerEnter() {
		this.stopAutoplay();
	}
	handlePointerLeave() {
		this.startAutoplay();
	}
	trackStyle() {
		if (this.state.transition !== 'slide') {
			return '';
		}
		return `transform: translateX(-${this.state.activeIndex * 100}%)`;
	}
	viewportTabIndex() {
		// Focusable only while keyboard carousel-navigation is on, so a disabled carousel stays out
		// of the tab order instead of being a focus trap that does nothing.
		return this.state.keyboard ? '0' : '-1';
	}
	intervalStyle() {
		return `--carousel-interval: ${Number(this.state.interval) || 0}ms`;
	}
	// The slides are a group a reader hears as a carousel, named by aria.label.
	viewportAria() {
		return composeAria({
			label: 'Carousel',
			roledescription: 'carousel',
		}, this.state.aria, ['roledescription']);
	}
	indicatorPlacementToken() {
		return this.state.indicatorPlacement === 'overlay' ? 'overlay' : 'below';
	}
	/* The arrows and the dots are in the DOM only while they show. The two arrow cells stand together, so each has its own literal. */
	previousArrowPart() {
		if (this.arrowsHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="carousel-navigation prev" data-direction="row" part="prev">
				<ui-arrow-button #previous_arrow .state.direction=${'start'} .state.circle=${false} .state.radius=${'rounded'} .state.iconSize=${'sm'}
					.state.disabled=${this.previousDisabled} .state.tooltip=${'Previous'} .state.aria=${PREVIOUS_ARIA} @arrow-button:step=${this.handleArrowStep}></ui-arrow-button>
			</span>
		`;
	}
	nextArrowPart() {
		if (this.arrowsHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="carousel-navigation next" data-direction="row" part="next">
				<ui-arrow-button #next_arrow .state.direction=${'end'} .state.circle=${false} .state.radius=${'rounded'} .state.iconSize=${'sm'}
					.state.disabled=${this.nextDisabled} .state.tooltip=${'Next'} .state.aria=${NEXT_ARIA} @arrow-button:step=${this.handleArrowStep}></ui-arrow-button>
			</span>
		`;
	}
	dotsPart() {
		if (this.state.indicators === 'none') {
			return '';
		}
		return this.htmlElement`<div class="dots" data-direction="row" data-align="center" data-justify="center" data-gap="xs" @click=${this.handleDotClick}>${this.list('dots', this.dotRow, this.dotKey)}</div>`;
	}
	render() {
		this.html`
			<div
				class="carousel"
				data-direction="column"
				data-gap="sm"
				data-transition=${this.transitionLayout}
				data-indicators=${this.state.indicators}
				data-indicator-placement=${this.indicatorPlacementToken}
				?data-fill=${this.state.fill}
				data-drag=${this.state.drag ? 'on' : 'off'}
				data-arrow-shape=${this.state.arrowShape}
				data-arrow-reveal=${this.state.arrowReveal ? 'on' : 'off'}
				style=${this.intervalStyle}
				@pointerenter=${this.handlePointerEnter}
				@pointerleave=${this.handlePointerLeave}>
				<div #viewport class="viewport" tabindex=${this.viewportTabIndex} role="group" aria=${this.viewportAria}>
					<div #track class="track" style=${this.trackStyle} @click=${this.handleSlideClick}>
						${this.list('items', UICarouselSlide, {
							keyFn: this.slideKey,
							rowState: this.rowState,
						})}
					</div>
					${this.previousArrowPart}
					${this.nextArrowPart}
				</div>
				${this.dotsPart}
			</div>
		`;
	}
}
customElements.define('ui-carousel', UICarousel);
