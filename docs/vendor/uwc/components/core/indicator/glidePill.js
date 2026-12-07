/*
	DESCRIPTION: One tint that glides to the child its owner lights.
	The owner renders a `.glide-pill` element (glide-pill.css) in the
	positioned box its children sit in, and hands that element to light()
	each time, so the controller follows it across a re-render. The first
	light after a hide lands in place and fades in; every later light glides
	on the stretch clocks. A light while an edge is still moving marks the
	pill data-chase, so a fast-paced pill heads straight for the newest
	child. While the pill shows, a resize of the boxes the owner names lands
	it on its child again, in place, a glide included, so a box that grows
	or shrinks around the child (a group opening below it, a filter dropping
	rows) never stretches or folds the pill. The owner keeps the policy: which
	child to light, and when to hide. A pointer path asks marks(child) first,
	so a pointer that crosses the parts of the child the pill already sits on
	measures nothing.
	── USAGE ────────────────────────────────────────────────────────────
	  pillGlide = new GlidePill();
	  rowGlide = new GlidePill({ fit: 'box' });  // rows that move by transform
	  this.pillGlide.light(this.refs.pill, cell, [this.refs.strip]);
	  this.pillGlide.hide();
	  this.pillGlide.destroy();  // at the owner's teardown
	─────────────────────────────────────────────────────────────────────
*/
import { ResizeWatch } from '../dom/resizeWatch.js';
import { MovingIndicator } from './movingIndicator.js';
/*
 * The properties a transition of one of the pill's edges reports. The sheet
 * moves the logical insets, and Chromium names the transition by the physical
 * side each one maps to.
 */
const EDGE_PROPERTIES = new Set([
	'inset-block-start',
	'inset-block-end',
	'inset-inline-start',
	'inset-inline-end',
	'top',
	'right',
	'bottom',
	'left',
]);
/**
 * True for a running transition of one of the pill's edges. The opacity of a
 * first light is not a glide: a light during it does not chase.
 * @param {Animation} animation - One of the pill's animations.
 * @returns {boolean} True when it moves an edge.
 */
function movesAnEdge(animation) {
	return animation.playState === 'running' && EDGE_PROPERTIES.has(animation.transitionProperty);
}
/**
 * True while one of the pill's edges is still moving.
 * @param {HTMLElement|null} pillElement - The `.glide-pill` element.
 * @returns {boolean} True while a glide runs.
 */
function edgesMoving(pillElement) {
	return pillElement?.getAnimations?.().some(movesAnEdge) === true;
}
export class GlidePill {
	/*
	 * How the pill takes its child's box (MovingIndicator fits). 'exact' meets
	 * the drawn child to the sub-pixel. 'box' takes the child's layout box, for
	 * children that slide or rise into place while the pill glides there:
	 * unrounded at rest, and in whole-pixel offsets, which a transform does not
	 * move, while one carries the child.
	 */
	fit = 'exact';
	indicator = null;
	shown = false;
	// The child the pill sits on while it shows.
	target = null;
	boxWatch = null;
	// The watch delivers once for the boxes as they are; that delivery is skipped.
	boxArmed = false;
	/**
	 * A glide for one owner's pill.
	 * @param {{fit?:string}} [options] - fit: 'exact' (the default) or 'box'.
	 */
	constructor(options = {}) {
		if (options.fit === 'box') {
			this.fit = 'box';
		}
	}
	/**
	 * The controller for this pill element. A new element (the owner rendered
	 * the pill again) gets a new controller, and its first light lands in place.
	 * @param {HTMLElement|null} pillElement - The `.glide-pill` element.
	 * @returns {MovingIndicator|null} The controller, or null with no element.
	 */
	follow(pillElement) {
		if (!pillElement) {
			return null;
		}
		if (this.indicator?.indicatorElement !== pillElement) {
			this.indicator?.destroy();
			this.indicator = MovingIndicator.create(pillElement, {
				prefix: 'glide-pill',
			});
			this.shown = false;
		}
		return this.indicator;
	}
	/**
	 * Glide onto a child, measured unrounded so the pill meets it to the
	 * sub-pixel. A child no longer in the page hides the pill.
	 * @param {HTMLElement|null} pillElement - The `.glide-pill` element.
	 * @param {HTMLElement|null} target - The child to sit behind.
	 * @param {Element[]} [watchedBoxes] - Boxes whose resize lands the pill again.
	 * @returns {void}
	 */
	light(pillElement, target, watchedBoxes = []) {
		const indicator = this.follow(pillElement);
		if (!indicator) {
			return;
		}
		if (!target?.isConnected) {
			this.hide();
			return;
		}
		const firstLight = this.shown !== true;
		/*
		 * The flag is set before the edges change, so the transitions this move
		 * starts take its clocks. A light from rest clears it, and that hop
		 * stretches again.
		 */
		pillElement.toggleAttribute('data-chase', !firstLight && edgesMoving(pillElement));
		indicator.moveTo(target, firstLight, this.fit);
		this.shown = true;
		this.target = target;
		if (firstLight) {
			this.watchBoxes(watchedBoxes);
		}
	}
	/**
	 * True while the pill shows on this child, so a pointer that comes over it
	 * again need not measure it again. A pill element the owner rendered again
	 * marks nothing until it is lit.
	 * @param {HTMLElement|null} target - The child to check.
	 * @returns {boolean} True when the pill already sits on it.
	 */
	marks(target) {
		return this.shown === true && Boolean(target) && this.target === target && this.indicator?.indicatorElement?.isConnected === true;
	}
	hide() {
		this.shown = false;
		this.target = null;
		this.boxWatch?.disconnect();
		this.indicator?.indicatorElement?.toggleAttribute('data-chase', false);
		this.indicator?.hide();
	}
	/*
	 * The pill counts its far edges from the box it is placed in, so a box or a
	 * set of children that resizes (a scrollbar arriving, a strip turning into a
	 * column) would leave them behind.
	 */
	watchBoxes(watchedBoxes) {
		this.boxWatch ??= new ResizeWatch(this, 'onBoxResize');
		this.boxArmed = false;
		const boxCount = watchedBoxes.length;
		for (let boxIndex = 0; boxIndex < boxCount; boxIndex++) {
			this.boxWatch.observe(watchedBoxes[boxIndex]);
		}
	}
	/*
	 * A resize lands the pill on its child again, in place, even mid-glide.
	 * The far edges count from the box's far side, so a glide that a resize
	 * meets interpolates them from where they stood in the box's old size: a
	 * box that grows drags the far edge out past the child, one that shrinks
	 * folds it back over the near edge, and a box that resizes on every frame
	 * (a group opening) would restart that transition on every frame.
	 */
	onBoxResize() {
		if (this.boxArmed !== true) {
			this.boxArmed = true;
			if (!this.movedBeforeWatch()) {
				return;
			}
		}
		if (this.shown !== true) {
			return;
		}
		// The child left the page (a filter dropped its row), so the pill goes, as light() does.
		if (!this.target?.isConnected) {
			this.hide();
			return;
		}
		this.indicator?.moveTo(this.target, true, this.fit);
	}
	/*
	 * The first delivery reports the boxes as they are, and it is skipped while
	 * they still hold the layout the light measured. A box that changed between
	 * the light and that delivery (a row lit and opened in one frame, as a tap
	 * does) sends no later delivery, so this one lands the pill again.
	 */
	movedBeforeWatch() {
		return this.shown === true && this.target?.isConnected === true && this.indicator?.movedSince(this.target, this.fit) === true;
	}
	destroy() {
		this.hide();
		this.indicator?.destroy();
		this.indicator = null;
	}
}
