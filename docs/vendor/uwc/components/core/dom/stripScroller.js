/*
	NAME: stripScroller
	One strip scroll for both axes. The owner supplies the element and
	reads edges. scrollTo uses the platform smooth scroll. A stylesheet
	scrollbar-width does not abort that call. Scroll-snap is not used:
	proximity snap holds the window on a snap point, so the ease never
	lands between points and the end tab stops short of the padding.
	A pending target is the resting offset while a smooth scroll is in
	flight, so a second page starts from the destination.
	Offsets are logical: 0 is the start edge. On a right-to-left inline
	axis the platform counts scrollLeft down from 0, so setRtl(true) reads
	and writes it negated. The owner's blocks are then measured from the
	start edge as well.
*/
import { prefersReducedMotion } from '../environment/mediaQueries.js';
import {
	blockSpan,
	childScrollDest,
	itemStripDest,
	pageStripEndDest,
	pageStripStartDest,
	SCROLL_EDGE_PX,
} from './stripPage.js';
export class StripScroller {
	constructor(host) {
		this.host = host;
		this.node = null;
		this.axis = 'inline';
		this.rtl = false;
		this.target = null;
		// Last alignChild destination. Null until one lands, so 0 stays a real offset.
		this.alignDest = null;
	}
	/**
	 * The strip's scroll axis.
	 * @param {string} axis - 'inline' or 'block'.
	 * @returns {void} Nothing.
	 */
	setAxis(axis) {
		this.axis = axis === 'block' ? 'block' : 'inline';
	}
	/**
	 * Which way the inline axis runs. The owner reads it from the strip.
	 * @param {boolean} rtl - True when the strip's inline axis runs right to left.
	 * @returns {void}
	 */
	setRtl(rtl) {
		this.rtl = rtl === true;
	}
	/**
	 * A logical inline offset as the platform's scrollLeft, and back. A
	 * right-to-left strip counts down from 0; zero stays positive zero.
	 * @param {number} offset - Logical offset or scrollLeft.
	 * @returns {number} The other form.
	 */
	inlineOffset(offset) {
		return (this.rtl ? -offset : offset) || 0;
	}
	/**
	 * Listen on the strip. A repeat attach of the same node does nothing.
	 * @param {Element} node - The scrolling strip.
	 * @returns {void}
	 */
	attach(node) {
		if (!node || this.node === node) {
			return;
		}
		this.detach();
		this.node = node;
		node.addEventListener('scroll', this, {
			passive: true,
		});
		node.addEventListener('scrollend', this);
	}
	/**
	 * Drop listeners, a pending destination, and the last alignment.
	 * @returns {void}
	 */
	detach() {
		const node = this.node;
		if (node) {
			node.removeEventListener('scroll', this);
			node.removeEventListener('scrollend', this);
		}
		this.node = null;
		this.target = null;
		this.alignDest = null;
	}
	/**
	 * Settle a pending destination, then reread the edges.
	 * scrollend always ends the flight. A scroll event ends it once the
	 * window is within a pixel of the destination. The owner is handed the
	 * event, so it can tell the reader's scroll from its own reread.
	 * @param {Event} domEvent - scroll or scrollend.
	 * @returns {void}
	 */
	handleEvent(domEvent) {
		this.releaseTarget(domEvent.type === 'scrollend');
		this.host.syncStripEdges(domEvent);
	}
	/**
	 * Drop the pending destination once the scroll has arrived, or at once on scrollend.
	 * @param {boolean} ended - True on scrollend.
	 * @returns {void} Nothing.
	 */
	releaseTarget(ended) {
		if (!Number.isFinite(this.target)) {
			return;
		}
		if (ended) {
			this.target = null;
			return;
		}
		const metrics = this.metrics();
		if (Math.abs(metrics.scrollPos - this.target) <= SCROLL_EDGE_PX) {
			this.target = null;
		}
	}
	/**
	 * The strip's window, in the active axis.
	 * @returns {{viewSize: number, scrollPos: number, maxScroll: number}} Window metrics. Zeros when the strip is detached.
	 */
	metrics() {
		const node = this.node;
		if (!node) {
			return {
				viewSize: 0,
				scrollPos: 0,
				maxScroll: 0,
			};
		}
		const block = this.axis === 'block';
		const viewSize = block ? node.clientHeight : node.clientWidth;
		const scrollSize = block ? node.scrollHeight : node.scrollWidth;
		const scrollPos = block ? node.scrollTop : this.inlineOffset(node.scrollLeft);
		return {
			viewSize,
			scrollPos,
			maxScroll: Math.max(0, scrollSize - viewSize),
		};
	}
	/**
	 * Pending destination while a smooth scroll is in flight, otherwise
	 * the live offset. Paging and edge marks read this so a second move
	 * does not start from a frame in the middle.
	 * @returns {number} Resting offset.
	 */
	restingPos() {
		if (Number.isFinite(this.target)) {
			return this.target;
		}
		return this.metrics().scrollPos;
	}
	/**
	 * A smooth scroll from code is on its way to a destination.
	 * @returns {boolean} True until it lands, or until scrollend.
	 */
	inFlight() {
		return Number.isFinite(this.target);
	}
	/**
	 * True while the strip still rests on the last alignChild destination.
	 * A resize realigns only then. A page or another scroll moves off it.
	 * @returns {boolean} True while the strip still rests on the last alignment.
	 */
	stillAligned() {
		if (!Number.isFinite(this.alignDest)) {
			return false;
		}
		return Math.abs(this.restingPos() - this.alignDest) <= SCROLL_EDGE_PX;
	}
	/**
	 * A smooth scroll is in flight to a point short of the end. The live
	 * offset can still read as the end for the first frames, and that read
	 * must not pin the box there again.
	 * @returns {boolean} True while the pending destination is short of the end.
	 */
	aimedShortOfEnd() {
		if (!Number.isFinite(this.target)) {
			return false;
		}
		return this.target < this.metrics().maxScroll - SCROLL_EDGE_PX;
	}
	/**
	 * Which edges sit past the 1px slop.
	 * @returns {{canScrollStart: boolean, canScrollEnd: boolean}} Edges past the 1px slop.
	 */
	edges() {
		const metrics = this.metrics();
		/*
		 * No overflow, no edge. A stale offset left over from a shrink
		 * (a fold that briefly overflowed, then fit) must not light the
		 * start arrow: there is nowhere to scroll.
		 */
		const overflows = metrics.maxScroll > SCROLL_EDGE_PX;
		return {
			canScrollStart: overflows && metrics.scrollPos > SCROLL_EDGE_PX,
			canScrollEnd: overflows && metrics.scrollPos < metrics.maxScroll - SCROLL_EDGE_PX,
		};
	}
	/**
	 * Smooth by default. Reduced motion, and an explicit 'instant', jump.
	 * @param {string} [behavior] - 'smooth' or 'instant'.
	 * @returns {string} Motion the platform scroll should use.
	 */
	scrollMotion(behavior) {
		let motion = 'smooth';
		if (behavior === 'instant' || behavior === 'smooth') {
			motion = behavior;
		}
		if (motion === 'smooth' && prefersReducedMotion()) {
			motion = 'instant';
		}
		return motion;
	}
	/**
	 * Scroll this axis to one offset.
	 * @param {number} dest - Requested offset.
	 * @param {string} [behavior] - 'smooth' or 'instant'.
	 * @returns {void}
	 */
	scrollTo(dest, behavior) {
		this.applyScroll(this.scrollSpec(dest, behavior));
	}
	/**
	 * The platform scroll that takes this axis to one offset, with a smooth
	 * one kept as the destination in flight. It does not scroll: applyScroll
	 * does, so an owner can merge both axes into one call.
	 * @param {number} dest - Requested offset.
	 * @param {string} [behavior] - 'smooth' or 'instant'.
	 * @returns {object|null} scrollTo options, or null when the axis already rests there.
	 */
	scrollSpec(dest, behavior) {
		if (!this.node) {
			return null;
		}
		const metrics = this.metrics();
		const target = Math.max(0, Math.min(metrics.maxScroll, dest));
		if (Math.abs(target - this.restingPos()) <= SCROLL_EDGE_PX) {
			return null;
		}
		/*
		 * Short of the end, the pin is stale. A resize or a motion settling
		 * would instant-scroll back there and cut this move short.
		 */
		if (target < metrics.maxScroll - SCROLL_EDGE_PX) {
			this.host.releaseEndPin();
		}
		const motion = this.scrollMotion(behavior);
		const spec = {
			behavior: motion,
		};
		if (this.axis === 'block') {
			spec.top = target;
		} else {
			spec.left = this.inlineOffset(target);
		}
		this.target = motion === 'instant' ? null : target;
		return spec;
	}
	/**
	 * Make one platform scroll. A smooth scroll ends the one in flight on the
	 * same box, so a move on both axes is one call. An instant one rereads the
	 * edges at once, since its scroll event comes a frame later.
	 * @param {object|null} spec - scrollTo options, or null for no move.
	 * @returns {void}
	 */
	applyScroll(spec) {
		if (!spec || !this.node) {
			return;
		}
		this.node.scrollTo(spec);
		if (spec.behavior === 'instant') {
			this.host.syncStripEdges();
		}
	}
	/**
	 * Page one window. The blocks are the owner's strip children.
	 * @param {number} direction - Positive toward the end.
	 * @param {Array} blocks - Strip blocks in order.
	 * @param {boolean} [fresh] - True keeps no block from the window it leaves.
	 * @returns {void}
	 */
	page(direction, blocks, fresh) {
		const metrics = this.metrics();
		const scrollPos = this.restingPos();
		let dest = pageStripStartDest(blocks, metrics.viewSize, scrollPos, metrics.maxScroll, this.axis, fresh);
		if (direction > 0) {
			dest = pageStripEndDest(blocks, metrics.viewSize, scrollPos, metrics.maxScroll, this.axis, fresh);
		}
		this.scrollTo(dest);
	}
	/**
	 * Step by whole blocks. With no blocks there is nothing to step by, so
	 * it pages one window. A step never moves further than one window: a
	 * block wider than the window, or a list with no block ahead, would
	 * otherwise carry content past unseen.
	 * @param {number} direction - Positive toward the end.
	 * @param {Array} blocks - Strip blocks in order.
	 * @param {number} [count] - Blocks per step. One when omitted.
	 * @returns {void}
	 */
	step(direction, blocks, count) {
		if (blocks.length === 0) {
			this.page(direction, blocks, true);
			return;
		}
		const metrics = this.metrics();
		const scrollPos = this.restingPos();
		const dest = itemStripDest(blocks, scrollPos, metrics.maxScroll, direction, count, this.axis);
		if (direction > 0) {
			this.scrollTo(Math.min(dest, scrollPos + metrics.viewSize));
			return;
		}
		this.scrollTo(Math.max(dest, scrollPos - metrics.viewSize));
	}
	/**
	 * Go to one end of the strip.
	 * @param {number} direction - Positive is the end, otherwise the start.
	 * @param {string} [behavior] - 'smooth' or 'instant'.
	 * @returns {void}
	 */
	scrollToEdge(direction, behavior) {
		this.scrollTo(direction > 0 ? this.metrics().maxScroll : 0, behavior);
	}
	/**
	 * Bring one block into view. The first block rests at 0 and the last
	 * at the end, so the strip padding stays visible and that edge's
	 * navigator can hide. A middle block uses nearest or center.
	 * @param {Element} child - Strip child.
	 * @param {string} align - 'nearest' or 'center'.
	 * @param {Array} [blocks] - Strip blocks in order. The child is an entry.
	 * @param {string} [behavior] - 'smooth' or 'instant'.
	 * @returns {void}
	 */
	alignChild(child, align, blocks, behavior) {
		this.applyScroll(this.alignSpec(child, align, blocks, behavior));
	}
	/**
	 * The platform scroll alignChild makes, with its destination kept as the
	 * alignment stillAligned reads. It does not scroll.
	 * @param {Element|object} child - Strip child, or a box with its offsets.
	 * @param {string} align - 'nearest' or 'center'.
	 * @param {Array} [blocks] - Strip blocks in order. The child is an entry.
	 * @param {string} [behavior] - 'smooth' or 'instant'.
	 * @returns {object|null} scrollTo options, or null when nothing moves.
	 */
	alignSpec(child, align, blocks, behavior) {
		if (!child || !this.node) {
			return null;
		}
		const metrics = this.metrics();
		/*
		 * A window with no size shows nothing, so no offset brings the child
		 * into view: 'nearest' would read every child as clipped, and the last
		 * would rest past the content. The box stays where it rests and that
		 * is kept as the alignment, so the resize that gives the window a size
		 * realigns from there.
		 */
		if (metrics.viewSize <= 0) {
			this.alignDest = this.restingPos();
			return null;
		}
		const list = blocks ?? [];
		const lastIndex = list.length - 1;
		let dest = 0;
		if (lastIndex > 0 && child === list[lastIndex]) {
			dest = metrics.maxScroll;
		} else if (lastIndex < 0 || child !== list[0]) {
			const span = blockSpan(child, this.axis);
			dest = childScrollDest(span.start, span.end, metrics.viewSize, this.restingPos(), metrics.maxScroll, align);
		}
		this.alignDest = Math.max(0, Math.min(metrics.maxScroll, dest));
		return this.scrollSpec(dest, behavior);
	}
}
