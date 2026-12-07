/**
 * <i0-component name="media-stage" tag="ui-media-stage" version="1.2.8">
 *
 * NAME: media-stage
 * TAG: ui-media-stage
 * VERSION: 1.2.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-media-stage — One image on a stage, with previous and next arrows
 * over its edges and optional copy and dots under it. The copy is a
 * heading, a caption, a subtitle and a description, and the dots are
 * index dots. The owner keeps the collection and the zoom, rotate and
 * flip math; the stage paints one src and reports previous, next, a dot
 * and a press on the image. A drag slides the next or the previous
 * picture in beside the one in view. A picture change plays a
 * panelSwitch transition on two layers. fit contain (the default)
 * centres the image at its natural size; fit cover fills the box.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-media-stage
 *   .state.src=${this.state.src}
 *   .state.alt=${this.state.alt}
 *   .state.caption=${this.state.caption}
 *   @media-stage:prev=${this.handlePrevious}
 *   @media-stage:next=${this.handleNext}></ui-media-stage>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // media-stage:prev and media-stage:next carry no detail.data.
 * // The owner swaps src. showNextShot and showPreviousShot are the app's own.
 * static state = {
 *   src: '/images/dawn.jpg',
 *   alt: 'Dawn over the ridge',
 *   caption: 'First light',
 *   step: 0,
 * };
 * handlePrevious(domEvent) {
 *   this.state.step -= 1;
 * }
 * handleNext(domEvent) {
 *   this.state.step += 1;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * media-stage:prev
 * media-stage:next
 * media-stage:dot
 * media-stage:activate
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-arrow-button
 * ui-gallery
 * ui-product-gallery
 * ui-media-lightbox
 * ui-media-toolbar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	isTrue,
	panelSwitchFrames,
	playPanelIn,
	settlePanelOut,
} from 'uwc';
import { routeArrowStep } from 'uwc/arrow-button/index.js';
import { SETTLE_EASE } from 'uwc/core/dom/panelSwitch.js';
import { snapDuration } from 'uwc/core/gestures/dragSnap.js';
import { EDGE_GIVE } from 'uwc/core/gestures/dragTrack.js';
import { MediaFigure } from 'uwc/core/media/mediaFigure.js';
import {
	emptyPicture,
	layerKey,
	otherLayer,
	PictureSwap,
} from 'uwc/core/media/pictureSwap.js';
const FITS = new Set([
	'contain',
	'cover',
]);
// The step a press asked for lapses once the owner's answer has landed.
function forgetStep(component) {
	component.stepDirection = 0;
}
/*
 * Carry one layer from one offset to another. Its rest is the target, so the
 * motion needs no fill. The curve never passes its rest: two pictures side by
 * side have nothing beyond them, so an overshoot would open a gap at an edge.
 */
function slideLayer(layer, from, to) {
	layer.style.translate = `${to}px 0`;
	return layer.animate([
		{
			translate: `${from}px 0`,
		},
		{
			translate: `${to}px 0`,
		},
	], {
		duration: snapDuration(),
		easing: SETTLE_EASE,
	});
}
export class UIMediaStage extends MediaFigure {
	static url = import.meta.url;
	static styles = {
		stage: './index.css',
	};
	static state = {
		showNav: true,
		showDots: false,
		dotCount: 0,
		activeIndex: 0,
		dots: [],
		// contain = natural size, centred. cover = fill the stage box.
		fit: 'contain',
		transform: '',
		interactive: false,
		overlay: false,
		/*
		 * A drag across the stage steps to the picture on either side, which
		 * slides in beside the one in view. previousSrc and nextSrc name them,
		 * and an empty one holds the drag at that end. Both are fetched ahead,
		 * so a drag finds them loaded. An owner turns drag off while its
		 * picture is zoomed.
		 */
		drag: true,
		previousSrc: '',
		nextSrc: '',
		/*
		 * The motion of a picture change, a panelSwitch transition name.
		 * transitionIn and transitionOut each take one half from another
		 * transition: the new picture's arrival, the old one's leave.
		 */
		transition: 'glide',
		transitionIn: '',
		transitionOut: '',
		// Internal render buffers, not public API: the picture on each layer and the layer in front.
		layerA: emptyPicture(),
		layerB: emptyPicture(),
		frontLayer: 'a',
		swapping: false,
		// Internal: both layers show while a drag, or the slide it lets go into, runs.
		peeking: false,
	};
	stepDirection = 0;
	stepLapse = null;
	shownIndex = 0;
	swapDirection = 1;
	pictureSwap = null;
	/*
	 * The drag in hand: the two layers it moves, the stage's width, the side
	 * whose picture rides beside the one in view (1 next, -1 previous), and how
	 * far the pair has moved.
	 */
	dragFront = null;
	dragBack = null;
	dragWidth = 0;
	dragSide = 0;
	dragOffset = 0;
	// A picture the owner sends while a drag is in hand (a slideshow tick) waits for the release.
	dragging = false;
	// The motion that carries a let-go pair to rest. A newer one retires it.
	slideMotion = [];
	slideGeneration = 0;
	onConnect() {
		super.onConnect();
		this.pictureSwap ??= PictureSwap.create(this);
		this.observe([
			'src',
			'alt',
		], this.syncPicture, {
			immediate: true,
		});
		this.observe([
			'dotCount',
			'activeIndex',
		], this.syncDots, {
			immediate: true,
		});
		this.observe('fit', this.syncFit, {
			immediate: true,
		});
		this.observe([
			'overlay',
			'interactive',
			'drag',
			'previousSrc',
			'nextSrc',
		], this.syncHostFlags, {
			immediate: true,
		});
	}
	/*
	 * One detent is the stage's width. The gesture gates a tap from a drag,
	 * swallows the click after one, and reports one step on release; the stage
	 * moves the pictures.
	 */
	onMount() {
		this.dragTrack(this.refs.stage, {
			axis: 'x',
			enabled: this.dragAllowed,
			extent: this.dragExtent,
			canStep: this.canStep,
			onStart: this.handleDragStart,
			onMove: this.handleDragMove,
			onSettle: this.handleDragSettle,
		});
	}
	// The gesture goes with the connection, so a drag in hand ends here.
	onDisconnect() {
		this.dragging = false;
		this.finishSlide();
	}
	syncFit() {
		this.dataset.objectFit = FITS.has(this.state.fit) ? this.state.fit : 'contain';
	}
	syncDots() {
		const count = Math.max(0, Number(this.state.dotCount) || 0);
		const activeIndex = Number(this.state.activeIndex) || 0;
		const dots = this.state.dots;
		if (!dots || dots.length !== count) {
			const next = [];
			for (let index = 0; index < count; index += 1) {
				next.push({
					id: index,
					label: `Slide ${index + 1}`,
					active: index === activeIndex,
				});
			}
			this.state.dots = next;
			return;
		}
		for (let index = 0; index < count; index += 1) {
			const item = dots[index];
			const nextActive = index === activeIndex;
			if (item.active !== nextActive) {
				item.active = nextActive;
			}
		}
	}
	// Host flags the sheet reads. The observer writes all of them on any change.
	syncHostFlags() {
		this.toggleAttribute('data-overlay', isTrue(this.state.overlay));
		this.toggleAttribute('data-interactive', isTrue(this.state.interactive));
		this.toggleAttribute('data-drag', this.dragAllowed());
	}
	navHidden() {
		return !isTrue(this.state.showNav);
	}
	dotsHidden() {
		return !isTrue(this.state.showDots) || (Number(this.state.dotCount) || 0) < 2;
	}
	dotMark(item) {
		return this.partial`
			<button type="button" class="media-dot" ?data-active=${item.active}
				aria-label=${item.label || ''}
				aria-current=${item.active === true ? 'true' : 'false'}
				@click=${this.handleDotClick}></button>`;
	}
	/*
	 * A new src plays the transition, once a slide still running has landed.
	 * The way it goes is the step the stage asked for when the owner answers
	 * one, else the move of activeIndex. A drag's step already shows the
	 * picture its answer names, so that answer plays nothing. While a drag is
	 * in hand the change waits; the release takes it up.
	 */
	syncPicture() {
		if (this.dragging) {
			return;
		}
		const picture = {
			src: String(this.state.src ?? ''),
			alt: String(this.state.alt ?? ''),
		};
		const index = Number(this.state.activeIndex) || 0;
		if (picture.src !== this.pictureSwap.headingPicture().src) {
			this.finishSlide();
			this.swapDirection = this.stepDirection || this.directionTo(index);
			this.stepDirection = 0;
		}
		this.shownIndex = index;
		this.pictureSwap.show(picture);
	}
	// From one end of the set to the other is a wrap, one step the other way.
	directionTo(index) {
		const count = Number(this.state.dotCount) || 0;
		const span = index - this.shownIndex;
		if (count > 2 && Math.abs(span) === count - 1) {
			return span > 0 ? -1 : 1;
		}
		return span < 0 ? -1 : 1;
	}
	pictureSwapOptions() {
		return {
			mode: this.state.transition,
			leave: this.state.transitionOut,
			enter: this.state.transitionIn,
			direction: this.swapDirection,
		};
	}
	// The copy belongs to the new picture, so it eases in as the picture arrives.
	pictureSwapStarted() {
		if (!this.copyFilled()) {
			return;
		}
		playPanelIn(this.refs.copy_wrap, panelSwitchFrames({
			mode: 'blur',
			direction: this.swapDirection,
		}));
	}
	noteStep(direction) {
		this.stepDirection = direction;
		(this.stepLapse ??= this.createTimeout(forgetStep, 0)).run();
	}
	handlePrev() {
		this.noteStep(-1);
		this.emit('media-stage:prev');
	}
	handleNext() {
		this.noteStep(1);
		this.emit('media-stage:next');
	}
	/*
	 * The arrow took the press and has answered it. Its event stops here: the
	 * stage speaks to its owner as media-stage:prev and media-stage:next.
	 */
	handleArrowStep(domEvent) {
		routeArrowStep(this, domEvent);
	}
	/*
	 * The whole zone takes a press, so a pointer does not have to find the
	 * arrow. A press that came through the arrow is the arrow's own. Any other
	 * steps here, and the arrow answers a step it did not take.
	 */
	handlePreviousZone(domEvent) {
		if (this.pressedArrow(domEvent, this.arrowBox('previous_arrow'))) {
			return;
		}
		this.arrowBox('previous_arrow')?.launch();
		this.handlePrev();
	}
	handleNextZone(domEvent) {
		if (this.pressedArrow(domEvent, this.arrowBox('next_arrow'))) {
			return;
		}
		this.arrowBox('next_arrow')?.launch();
		this.handleNext();
	}
	pressedArrow(domEvent, arrow) {
		return domEvent.composedPath().includes(arrow);
	}
	handleDotClick(domEvent, item, itemIndex) {
		if (typeof domEvent?.stopPropagation === 'function') {
			domEvent.stopPropagation();
		}
		const index = Number.isFinite(itemIndex) ? itemIndex : Number(item?.id);
		this.noteStep(index < (Number(this.state.activeIndex) || 0) ? -1 : 1);
		this.emit('media-stage:dot', {
			index,
		});
	}
	handleActivate() {
		if (!isTrue(this.state.interactive)) {
			return;
		}
		this.emit('media-stage:activate');
	}
	// A drag steps while the owner leaves it on and names a picture on either side.
	dragAllowed() {
		return isTrue(this.state.drag) && (this.neighborSrc(-1) !== '' || this.neighborSrc(1) !== '');
	}
	// The picture a step that way would show: 1 the next, -1 the previous.
	neighborSrc(side) {
		return String((side > 0 ? this.state.nextSrc : this.state.previousSrc) ?? '');
	}
	dragExtent() {
		return this.dragWidth;
	}
	canStep(step) {
		return this.neighborSrc(step) !== '';
	}
	/*
	 * The drag takes the picture in view. A swap or a slide still running lands
	 * at once, so the picture under the pointer is the one that moves.
	 */
	handleDragStart() {
		this.finishSlide();
		if (this.state.swapping) {
			const heading = this.pictureSwap.headingPicture();
			this.pictureSwap.showNow({
				src: heading.src,
				alt: heading.alt,
			});
		}
		const front = this.state.frontLayer;
		this.dragFront = this.pictureSwap.layerElement(front);
		this.dragBack = this.pictureSwap.layerElement(otherLayer(front));
		this.dragWidth = this.refs.stage?.getBoundingClientRect().width ?? 0;
		this.dragSide = 0;
		this.dragOffset = 0;
		this.dragging = true;
		this.toggleAttribute('data-dragging', true);
		this.state.peeking = true;
	}
	/*
	 * The picture in view follows the pointer, and the one the drag heads for
	 * rides beside it, a stage width away. Toward an end with no picture the
	 * pull gives, so the end reads as an end.
	 */
	handleDragMove(delta) {
		if (!this.dragFront) {
			return;
		}
		const side = delta < 0 ? 1 : -1;
		const neighbor = this.neighborSrc(side);
		if (side !== this.dragSide) {
			this.dragSide = side;
			this.state[layerKey(otherLayer(this.state.frontLayer))] = {
				src: neighbor,
				alt: '',
			};
		}
		this.dragOffset = neighbor === '' ? delta * EDGE_GIVE : delta;
		this.dragFront.style.translate = `${this.dragOffset}px 0`;
		this.dragBack.style.translate = `${this.dragOffset + (side * this.dragWidth)}px 0`;
	}
	/*
	 * Let go. A step carries the pair on: the picture beside becomes the one in
	 * view, its arrow answers, and the owner hears a step whose picture already
	 * shows. A drag too short to step carries the pair home, and a picture
	 * the owner sent meanwhile then takes its turn.
	 */
	async handleDragSettle(step) {
		this.dragging = false;
		this.toggleAttribute('data-dragging', false);
		if (!this.dragFront) {
			return;
		}
		if (step === 0) {
			this.slidePair(0);
			this.syncPicture();
			return;
		}
		this.state.frontLayer = otherLayer(this.state.frontLayer);
		this.slidePair(-step * this.dragWidth);
		if (step < 0) {
			this.arrowBox('previous_arrow')?.launch();
			this.handlePrev();
		} else {
			this.arrowBox('next_arrow')?.launch();
			this.handleNext();
		}
		// The copy belongs to the picture now in view. It eases in once the owner's answer has painted it.
		this.swapDirection = step;
		await this.nextFrame();
		this.pictureSwapStarted();
	}
	// Carry the pair from where the drag let go until the picture that was in view rests at target, then land.
	async slidePair(target) {
		this.slideGeneration += 1;
		const generation = this.slideGeneration;
		const beside = this.dragSide * this.dragWidth;
		this.slideMotion = [
			slideLayer(this.dragFront, this.dragOffset, target),
			slideLayer(this.dragBack, this.dragOffset + beside, target + beside),
		];
		await Promise.all(this.slideMotion.map(settlePanelOut));
		if (generation === this.slideGeneration) {
			this.finishSlide();
		}
	}
	/*
	 * A slide lands at once: its motion stops, the picture out of view leaves
	 * its layer, which hides on this flush, and both layers let go of their
	 * offsets before the next paint.
	 */
	finishSlide() {
		this.slideGeneration += 1;
		const motion = this.slideMotion;
		const count = motion.length;
		for (let index = 0; index < count; index += 1) {
			motion[index].cancel();
		}
		this.slideMotion = [];
		if (this.state.peeking) {
			this.assignState({
				[layerKey(otherLayer(this.state.frontLayer))]: emptyPicture(),
				peeking: false,
			});
		}
		if (this.dragFront) {
			this.dragFront.style.translate = '';
		}
		if (this.dragBack) {
			this.dragBack.style.translate = '';
		}
		this.dragFront = null;
		this.dragBack = null;
	}
	/*
	 * The two picture layers stay hidden attributes (keep:measure): PictureSwap
	 * animates refs.layer_a and refs.layer_b and reads refs.image_a and
	 * refs.image_b in the tick it writes the picture, and the drag moves both
	 * layers, so a part would not be in the tree when the animation starts.
	 */
	render() {
		this.html`
			<div class="media-stage" #stage ?data-peeking=${this.state.peeking}>
				${this.previousPart}
				<figure class="media-figure" @click=${this.handleActivate}>
					<div class="media-layer" #layer_a ?hidden=${this.state.frontLayer !== 'a' && !this.state.swapping && !this.state.peeking}>
						<img class="media-full" #image_a draggable="false" src=${this.state.layerA.src} alt=${this.state.frontLayer === 'a' ? this.state.layerA.alt : ''} style=${this.state.frontLayer === 'a' ? this.state.transform : ''}>
					</div>
					<div class="media-layer" #layer_b ?hidden=${this.state.frontLayer !== 'b' && !this.state.swapping && !this.state.peeking}>
						<img class="media-full" #image_b draggable="false" src=${this.state.layerB.src} alt=${this.state.frontLayer === 'b' ? this.state.layerB.alt : ''} style=${this.state.frontLayer === 'b' ? this.state.transform : ''}>
					</div>
					<figcaption class="media-copy" #copy_wrap data-direction="column" data-gap="xs" data-text-align=${this.copyAlign}>
						${this.headingPart}
						${this.captionPart}
						${this.subtitlePart}
						${this.descriptionPart}
					</figcaption>
				</figure>
				${this.nextPart}
				${this.dotsPart}
				<img class="media-preload" hidden src=${this.state.previousSrc} alt="" fetchpriority="low">
				<img class="media-preload" hidden src=${this.state.nextSrc} alt="" fetchpriority="low">
			</div>
		`;
	}
	// Each side's press zone and its arrow are in the DOM only while showNav is on.
	previousPart() {
		if (this.navHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="media-navigation media-previous" data-interactive data-direction="row" data-inline data-align="center" data-justify="start" @click=${this.handlePreviousZone}>
				<span class="media-navigation-arrow" data-direction="row" data-flex="none">
					<ui-arrow-button #previous_arrow .state.direction=${'start'} .state.size=${'lg'} .state.iconSize=${'lg'} @arrow-button:step=${this.handleArrowStep}></ui-arrow-button>
				</span>
			</div>
		`;
	}
	nextPart() {
		if (this.navHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="media-navigation media-next" data-interactive data-direction="row" data-inline data-align="center" data-justify="end" @click=${this.handleNextZone}>
				<span class="media-navigation-arrow" data-direction="row" data-flex="none">
					<ui-arrow-button #next_arrow .state.direction=${'end'} .state.size=${'lg'} .state.iconSize=${'lg'} @arrow-button:step=${this.handleArrowStep}></ui-arrow-button>
				</span>
			</div>
		`;
	}
	// The arrow named, or null while the nav is out of the DOM: a part keeps its last ref.
	arrowBox(refName) {
		return this.navHidden() ? null : this.refs[refName];
	}
	// The dots are in the DOM only while showDots is on and there are two slides or more.
	dotsPart() {
		if (this.dotsHidden()) {
			return '';
		}
		return this.htmlElement`
			<nav class="media-dots" data-direction="row" data-align="center" data-justify="center" data-gap="sm" aria-label="Slides">
				${this.list('dots', this.dotMark)}
			</nav>
		`;
	}
	// Each copy line is in the DOM only while it has words and its show flag is on.
	headingPart() {
		if (this.headingHidden()) {
			return '';
		}
		return this.htmlElement`<p class="media-copy-heading">${this.copyHeading}</p>`;
	}
	captionPart() {
		if (this.captionHidden()) {
			return '';
		}
		return this.htmlElement`<p class="media-copy-caption">${this.copyCaption}</p>`;
	}
	subtitlePart() {
		if (this.subtitleHidden()) {
			return '';
		}
		return this.htmlElement`<p class="media-copy-subtitle">${this.copySubtitle}</p>`;
	}
	descriptionPart() {
		if (this.descriptionHidden()) {
			return '';
		}
		return this.htmlElement`<p class="media-copy-description">${this.copyDescription}</p>`;
	}
}
customElements.define('ui-media-stage', UIMediaStage);
