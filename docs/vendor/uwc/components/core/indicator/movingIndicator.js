/*
	movingIndicator — the sliding pill that tracks a selected child.
	A small element (a tab strip's underline, the dock's active bar) that
	measures a chosen child and slides itself to sit behind it.
	The engine measures the child and writes its position + size as CSS custom
	properties on the indicator — both axes, every move, so the consumer's
	stylesheet picks the pair it honours by orientation. It also writes each
	axis's far edge and which way the last move went, so a stylesheet can move
	the two edges apart: the edge it travels toward leads, the other trails. It
	toggles a visible class and handles the snap case, where a move (first
	show, a resize, an orientation flip) must land with no transition. The
	transition itself, and any flourish beyond a straight slide, stay in the
	consumer's CSS.
*/
import { inlineIsRtl } from '../dom/direction.js';
import { layoutBox, layoutInner } from '../dom/layoutBox.js';
function noop() {}
/*
 * A settled animation can leave a box at a transform that moves nothing: the
 * identity matrix, translate 0px, scale 1 or rotate 0deg. Those count as
 * still, so a box whose motion has ended is read unrounded again.
 */
const STILL_MATRICES = new Set([
	'none',
	'matrix(1, 0, 0, 1, 0, 0)',
	'matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)',
]);
const NUMBER_PATTERN = /-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/giu;
function numbersIn(value) {
	return String(value).match(NUMBER_PATTERN)?.map(Number) ?? [];
}
function isZero(number) {
	return number === 0;
}
function isOne(number) {
	return number === 1;
}
function isUnset(value) {
	return !value || value === 'none';
}
function transforms(value) {
	return !isUnset(value) && !STILL_MATRICES.has(value);
}
function translates(value) {
	return !isUnset(value) && !numbersIn(value).every(isZero);
}
function scales(value) {
	return !isUnset(value) && !numbersIn(value).every(isOne);
}
// A rotation's angle is its last number: 45deg, x 45deg, 0 0 1 45deg.
function rotates(value) {
	return !isUnset(value) && numbersIn(value).at(-1) !== 0;
}
/**
 * True when a transform draws the box away from its layout box: its transform,
 * or its translate, scale or rotate.
 * @param {Element} box - The box to read.
 * @returns {boolean} True when it moves.
 */
function carriesTransform(box) {
	const styles = getComputedStyle(box);
	return transforms(styles.transform) || translates(styles.translate) || scales(styles.scale) || rotates(styles.rotate);
}
/**
 * True when the child's offsetParent chain reaches the frame and no box on it,
 * the child included, carries a transform. Its drawn box is then its layout
 * box, which the offsets only round. A box that carries a transform is the
 * offsetParent of what it holds, so the walk meets every one between the two.
 * @param {HTMLElement} child - The child the indicator moves to.
 * @param {Element} frame - The indicator's offsetParent.
 * @returns {boolean} True when nothing moves the child within the frame.
 */
function restsWithin(child, frame) {
	let box = child;
	while (box && box !== frame) {
		if (carriesTransform(box)) {
			return false;
		}
		box = box.offsetParent;
	}
	return box === frame;
}
/**
 * The child's whole-pixel offset box, counted from the frame's padding edge.
 * Offsets ignore transforms, so a child in flight (a FLIP, a rising intro)
 * measures where it lands. A box between them that is positioned, or that
 * carries a transform, is the child's offsetParent in its place: the walk adds
 * each such box's offset and border until it reaches the frame. A chain that
 * never reaches the frame keeps the child's own offsets.
 * @param {HTMLElement} child - The child the indicator moves to.
 * @param {Element|null} frame - The indicator's offsetParent.
 * @returns {{x:number, y:number, w:number, h:number}} The box.
 */
function offsetBoxWithin(child, frame) {
	const box = {
		x: child.offsetLeft,
		y: child.offsetTop,
		w: child.offsetWidth,
		h: child.offsetHeight,
	};
	let between = child.offsetParent;
	if (!frame || between === frame) {
		return box;
	}
	let x = box.x;
	let y = box.y;
	while (between && between !== frame) {
		x += between.offsetLeft + between.clientLeft;
		y += between.offsetTop + between.clientTop;
		between = between.offsetParent;
	}
	if (between !== frame) {
		return box;
	}
	box.x = x;
	box.y = y;
	return box;
}
// Two boxes from boxOf that a written inset cannot tell apart.
function sameBox(next, last) {
	return next.offsetLeft === last.offsetLeft && next.offsetTop === last.offsetTop &&
		next.offsetWidth === last.offsetWidth && next.offsetHeight === last.offsetHeight;
}
// Two frame boxes from layoutInner, or none for an indicator with no frame.
function sameInner(next, last) {
	if (!next || !last) {
		return next === last;
	}
	return next.w === last.w && next.h === last.h;
}
// A missing indicator wrote nothing, so nothing moved under it.
function neverMoved() {
	return false;
}
/*
 * No-element handle: the same {moveTo, hide, destroy, movedSince} surface,
 * all no-ops, so callers never branch on a missing indicator. Shared + frozen
 * — the methods hold no per-instance state.
 */
const NOOP_INDICATOR = Object.freeze({
	moveTo: noop,
	hide: noop,
	destroy: noop,
	movedSince: neverMoved,
});
/*
	MovingIndicator(indicatorElement, options) — construct via
	`MovingIndicator.create(element, opts)`. No element returns a shared no-op
	handle, so callers never branch on a missing indicator.
	options:
	  prefix        CSS custom-property stem — writes
	                --<prefix>-offset-inline / -offset-block / -width / -height,
	                and the far edges --<prefix>-offset-inline-end /
	                -offset-block-end. The inline offsets count from the
	                inline-start edge in the indicator's own direction (the
	                right edge under rtl), and the far edge from the other
	                side.                                   (default 'indicator')
	  visibleClass  class that reveals the indicator    (default 'is-visible')
	  snapClass     class that suppresses the transition for one frame
	                                                    (default 'no-transition')
	moveTo(child, snap, fit)  measure `child`, write the props, reveal. `snap`
	                     true lands the move with no transition. A falsy `child`
	                     hides the indicator. `fit` 'box' (the default) takes the
	                     child's layout box, which a transform does not move:
	                     unrounded while nothing transforms the child, its
	                     offset box in whole pixels while something does.
	                     'exact' takes the child's drawn box unrounded
	                     (core/dom/layoutBox.js), for a thumb that must meet a
	                     mask drawn from the same numbers. 'round' takes the
	                     largest square centred in that unrounded box, so a pill
	                     radius draws a circle on the child's centre.
	hide()               hide the indicator (no selected child).
	destroy()            cancel any pending snap frame and drop the snap class.
	Every move also sets data-travel-inline and data-travel-block on the
	indicator, before the props change: `end` when the child sits further
	along that axis than the last one, `start` when it sits nearer. An axis
	the move did not change keeps its value, so a transition in flight keeps
	its timing.
	Direction comes from inlineIsRtl (core/dom/direction.js): the nearest dir
	attribute, else the computed direction. Set a strip's direction with dir,
	not with CSS direction: a CSS pin would map the logical insets one way
	while this reads the other.
	The indicator sits in the positioned box its children are drawn in.
	With fit 'box' a child at rest is read unrounded, the way 'exact' reads
	it: its offsetParent chain reaches that box and no box on it, the child
	included, carries a transform (one that moves nothing, such as the
	identity matrix a settled animation leaves, does not count). Offsets
	round to whole pixels, and a mark placed from them lands up to a pixel off
	a child that sits on a fractional track. While a transform moves the
	child, or a box between it and the frame (a magnified dock item, a lifted
	card, a row in flight), 'box' takes the whole-pixel offsets instead,
	which that transform does not move: a child further in (inside a row's
	shadow, or in a row that is positioned or carries a transform) is counted
	out to the frame along its offsetParent chain. 'exact' and 'round' keep
	the fractions and read the child's drawn centre, so a translate on the
	child moves them. Every fit counts the far edges, and the start offset
	under rtl, from the frame's unrounded inner box (layoutInner): the insets
	resolve against that box, so edges counted from its rounded client size
	would land up to half a pixel off.
	A child that is not rendered measures as zero, so the indicator parks on
	the left edge: inline-start under ltr, inline-end under rtl.
*/
export class MovingIndicator {
	#pendingFrame = 0;
	constructor(indicatorElement, options = {}) {
		const prefix = options.prefix || 'indicator';
		this.indicatorElement = indicatorElement;
		this.visibleClass = options.visibleClass || 'is-visible';
		this.snapClass = options.snapClass || 'no-transition';
		this.propX = `--${prefix}-offset-inline`;
		this.propY = `--${prefix}-offset-block`;
		this.propW = `--${prefix}-width`;
		this.propH = `--${prefix}-height`;
		this.propXEnd = `--${prefix}-offset-inline-end`;
		this.propYEnd = `--${prefix}-offset-block-end`;
		// Where the last child sat; null until the first move.
		this.lastInline = null;
		this.lastBlock = null;
		// The child box and frame box the last move wrote from; null until the first move.
		this.lastMetrics = null;
		this.snapFrameTick = () => {
			this.#onSnapFrame();
		};
	}
	static create(indicatorElement, options) {
		if (!indicatorElement) {
			return NOOP_INDICATOR;
		}
		return new MovingIndicator(indicatorElement, options);
	}
	/**
	 * The box the indicator takes on the child: its layout box ('box'), unrounded
	 * at rest and in whole-pixel offsets while a transform moves it, its drawn box
	 * unrounded ('exact'), or the largest square centred in that box ('round').
	 * The unrounded box is read in the indicator's own frame; with no frame it
	 * falls back to the offsets.
	 * @param {HTMLElement} child - The child the indicator moves to.
	 * @param {string} fit - 'box', 'exact' or 'round'.
	 * @returns {{offsetLeft:number,offsetTop:number,offsetWidth:number,offsetHeight:number}} The box.
	 */
	boxOf(child, fit) {
		const frame = this.indicatorElement.offsetParent;
		const drawn = fit === 'exact' || fit === 'round';
		const unrounded = Boolean(frame) && (drawn || restsWithin(child, frame));
		const well = unrounded ? layoutBox(child, frame) : offsetBoxWithin(child, frame);
		if (fit !== 'round') {
			return {
				offsetLeft: well.x,
				offsetTop: well.y,
				offsetWidth: well.w,
				offsetHeight: well.h,
			};
		}
		const side = Math.min(well.w, well.h);
		return {
			offsetLeft: well.x + ((well.w - side) / 2),
			offsetTop: well.y + ((well.h - side) / 2),
			offsetWidth: side,
			offsetHeight: side,
		};
	}
	/*
	 * Nothing is laid out when the indicator has no frame (`inner` null), so
	 * the physical left edge stands and the direction is not read. `child` is a
	 * box from boxOf, `inner` the frame's unrounded inner box (layoutInner).
	 */
	inlineEdges(child, inner) {
		if (!inner) {
			return {
				start: child.offsetLeft,
				end: null,
			};
		}
		const right = inner.w - child.offsetLeft - child.offsetWidth;
		if (inlineIsRtl(this.indicatorElement)) {
			return {
				start: right,
				end: child.offsetLeft,
			};
		}
		return {
			start: child.offsetLeft,
			end: right,
		};
	}
	#writeMetrics(child, inline, inner) {
		const elementStyle = this.indicatorElement.style;
		elementStyle.setProperty(this.propX, `${inline.start}px`);
		elementStyle.setProperty(this.propY, `${child.offsetTop}px`);
		elementStyle.setProperty(this.propW, `${child.offsetWidth}px`);
		elementStyle.setProperty(this.propH, `${child.offsetHeight}px`);
		/*
		 * The child's offsets are measured from the box the indicator is
		 * positioned in, so the block far edge is that box's inner height
		 * less the child's end. A child scrolled out of view gives a
		 * negative edge, which places the indicator just as well.
		 */
		if (!inner) {
			return;
		}
		elementStyle.setProperty(this.propXEnd, `${inline.end}px`);
		elementStyle.setProperty(this.propYEnd, `${inner.h - child.offsetTop - child.offsetHeight}px`);
	}
	/**
	 * Mark which way this move goes on each axis, against the last child.
	 * Inline travel compares the distance from the inline-start edge, which
	 * is the right edge under rtl.
	 * @param {{offsetTop:number}} child - The child's box, from boxOf.
	 * @param {number} inlineStart - That distance for this child.
	 * @returns {void}
	 */
	markTravel(child, inlineStart) {
		const block = child.offsetTop;
		const flags = this.indicatorElement.dataset;
		if (this.lastInline !== null && inlineStart !== this.lastInline) {
			flags.travelInline = inlineStart > this.lastInline ? 'end' : 'start';
		}
		if (this.lastBlock !== null && block !== this.lastBlock) {
			flags.travelBlock = block > this.lastBlock ? 'end' : 'start';
		}
		this.lastInline = inlineStart;
		this.lastBlock = block;
	}
	/*
	 * The snap frame body — extracted to a named method so the rAF call site can
	 * forward to it. A bare `this.#onSnapFrame` reference would lose `this` (rAF
	 * invokes with no receiver), and `.bind` is forbidden, so the call site uses a
	 * thin forwarding arrow per the js-style deferred-callback rule.
	 */
	#onSnapFrame() {
		this.#pendingFrame = 0;
		this.indicatorElement.classList.remove(this.snapClass);
	}
	hide() {
		this.indicatorElement.classList.remove(this.visibleClass);
	}
	moveTo(child, snap = false, fit = 'box') {
		if (!child) {
			this.hide();
			return;
		}
		/**
		 * The suppress-transition class must be on *before* the props change so
		 * the position jump is instant; it comes off next frame.
		 */
		if (snap) {
			this.indicatorElement.classList.add(this.snapClass);
		}
		// The travel flags pick the transition, so they change with the props.
		const box = this.boxOf(child, fit);
		const frame = this.indicatorElement.offsetParent;
		// The far edges count from the box the insets resolve against: the frame's unrounded inner box.
		const inner = frame ? layoutInner(frame) : null;
		const inline = this.inlineEdges(box, inner);
		this.markTravel(box, inline.start);
		this.#writeMetrics(box, inline, inner);
		this.lastMetrics = {
			box,
			inner,
		};
		this.indicatorElement.classList.add(this.visibleClass);
		if (!snap) {
			return;
		}
		// Force the jump to apply, then re-enable the transition next frame.
		this.indicatorElement.getBoundingClientRect();
		if (this.#pendingFrame) {
			cancelAnimationFrame(this.#pendingFrame);
		}
		this.#pendingFrame = requestAnimationFrame(this.snapFrameTick);
	}
	/**
	 * True when the child or the frame now measures other than the last move
	 * wrote from: a layout that changed after the move, such as a group that
	 * opened in the same frame the child was lit.
	 * @param {HTMLElement|null} child - The child the indicator sits on.
	 * @param {string} [fit] - The fit the last move used.
	 * @returns {boolean} True when the written insets no longer fit the child.
	 */
	movedSince(child, fit = 'box') {
		const last = this.lastMetrics;
		if (!last || !child) {
			return false;
		}
		const box = this.boxOf(child, fit);
		const frame = this.indicatorElement.offsetParent;
		const inner = frame ? layoutInner(frame) : null;
		return !sameBox(box, last.box) || !sameInner(inner, last.inner);
	}
	destroy() {
		if (this.#pendingFrame) {
			cancelAnimationFrame(this.#pendingFrame);
			this.#pendingFrame = 0;
		}
		this.indicatorElement.classList.remove(this.snapClass);
	}
}

