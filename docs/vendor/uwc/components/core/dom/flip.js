/*
	DESCRIPTION: FLIP (First/Last/Invert/Play) for reordering lists.
	captureRects before a mutation; playFlip after layout. A running FLIP
	is cancelled before the last rect is read, so an interrupted flight is
	not measured into the next delta. Other animations stay until a row
	actually moves. Reduced-motion is checked INSIDE
	playFlip — it returns no animations and never skips the caller's reorder.
	A drop that writes its order lands across the render that lays it out.
	holdLanding reads the boxes the drop painted and holds the host's
	transitions off (data-landing), so a preview cleared next does not replay
	its moves over the new order. In the frame after the drop, playLanding
	glides each node from the box it showed and ends the hold. A node the
	render painted anew lands from the box of the node it replaced, matched
	by keyOf.
	── USAGE ────────────────────────────────────────────────────────────
	  const first = captureRects(elements);
	  // mutate source / layout
	  playFlip(elements, first);
	  const held = holdLanding(host, nodes);
	  // clear the preview, write the order
	  await nextFrame();
	  playLanding(host, nodesNow, held, { keyOf });
	─────────────────────────────────────────────────────────────────────
*/
import { prefersReducedMotion } from '../environment/mediaQueries.js';
import { hasValue, isFunction } from '../utilities.js';
export const FLIP_MS = 180;
export const FLIP_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
export const FLIP_ANIMATION_ID = 'uwc-flip';
const LANDING_ATTRIBUTE = 'data-landing';
/**
 * Cancel WAAPI animations on `element`. A null id cancels every animation.
 * An id cancels only that one, so a CSS intro or a looping animation on the
 * same element keeps running.
 * @param {Element} element - Animated node.
 * @param {string|null} [animationId] - Animation id to cancel. Null cancels all.
 * @returns {void} Nothing.
 */
export function cancelElementMotion(element, animationId = null) {
	const animations = element.getAnimations();
	const count = animations.length;
	for (let index = 0; index < count; index += 1) {
		const animation = animations[index];
		if (animationId !== null && animation.id !== animationId) {
			continue;
		}
		animation.cancel();
	}
}
/**
 * Snapshot layout boxes keyed by element.
 * @param {Array<Element>|NodeList} elements - Nodes to measure.
 * @returns {Map<Element, DOMRect>} Element → box.
 */
export function captureRects(elements) {
	const map = new Map();
	if (!elements) {
		return map;
	}
	const count = elements.length;
	for (let index = 0; index < count; index += 1) {
		const element = elements[index];
		if (!element || !isFunction(element.getBoundingClientRect)) {
			continue;
		}
		map.set(element, element.getBoundingClientRect());
	}
	return map;
}
/**
 * Invert-and-play from `firstRects` to the elements' current boxes.
 * A running FLIP (id `FLIP_ANIMATION_ID`) is cancelled before the last rect
 * is read, so a flight interrupted mid-way is not measured into the next
 * delta. Other animations are left alone until the row's delta is non-zero.
 * Reduced-motion → empty array (reorder still happened).
 * @param {Array<Element>|NodeList} elements - Nodes to animate.
 * @param {Map<Element, {left: number, top: number}>} firstRects - Pre-mutation boxes.
 * @param {{durationMs?: number, easing?: string, composite?: boolean}} [options] - Timing override. `composite` keeps other animations and writes the `translate` property.
 * @returns {Animation[]} Running animations (empty when skipped).
 */
export function playFlip(elements, firstRects, options) {
	if (prefersReducedMotion() === true || !elements || !firstRects) {
		return [];
	}
	const durationMs = options?.durationMs ?? FLIP_MS;
	const easing = options?.easing ?? FLIP_EASE;
	const composite = options?.composite === true;
	const count = elements.length;
	/*
	 * Three passes: cancel a running FLIP, then read every last rect, then
	 * animate the non-zero deltas. Only the FLIP transform skews the next
	 * read. A CSS intro or a looping animation on a row that did not move
	 * keeps running; CSSAnimation.cancel() does not restart it.
	 * An element with no getAnimations has nothing to cancel.
	 */
	for (let index = 0; index < count; index += 1) {
		const element = elements[index];
		if (!element || !firstRects.has(element) || !isFunction(element.getAnimations)) {
			continue;
		}
		cancelElementMotion(element, FLIP_ANIMATION_ID);
	}
	const lastRects = new Array(count);
	for (let index = 0; index < count; index += 1) {
		const element = elements[index];
		if (!element || !firstRects.has(element)) {
			continue;
		}
		lastRects[index] = element.getBoundingClientRect();
	}
	const animations = [];
	for (let index = 0; index < count; index += 1) {
		const element = elements[index];
		const first = element ? firstRects.get(element) : null;
		const last = lastRects[index];
		if (!first || !last) {
			continue;
		}
		const deltaX = first.left - last.left;
		const deltaY = first.top - last.top;
		if (deltaX === 0 && deltaY === 0) {
			continue;
		}
		/*
		 * The default cancels every animation so a transform FLIP owns the
		 * property. Composite callers leave a CSS intro running and move on
		 * `translate`, which does not replace that transform.
		 */
		if (!composite && isFunction(element.getAnimations)) {
			cancelElementMotion(element);
		}
		let from = {
			transform: `translate(${deltaX}px, ${deltaY}px)`,
		};
		let to = {
			transform: 'none',
		};
		if (composite) {
			from = {
				translate: `${deltaX}px ${deltaY}px`,
			};
			to = {
				translate: 'none',
			};
		}
		animations.push(element.animate([
			from,
			to,
		], {
			duration: durationMs,
			easing,
			id: FLIP_ANIMATION_ID,
		}));
	}
	return animations;
}
/**
 * Hold a drop's landing: the box each node is painted at, and the host's
 * transitions off (data-landing) until playLanding ends the hold. Call it
 * before the drop clears its preview or writes its order. A preview cleared
 * under a transition replays its moves over the new order.
 * @param {Element} host - Element whose sheet turns its transitions off under data-landing.
 * @param {Array<Element>|NodeList} nodes - Every node the drop may move, the dragged one included.
 * @returns {Map<Element, DOMRect>} The painted boxes, for playLanding.
 */
export function holdLanding(host, nodes) {
	const first = captureRects(nodes);
	host.toggleAttribute(LANDING_ATTRIBUTE, true);
	return first;
}
/**
 * Give each node the drop painted anew the box of the node it replaced: the
 * held node that left the page showing the same item.
 * @param {Map<Element, DOMRect>} first - Held boxes. The new nodes are added to it.
 * @param {Array<Element>|NodeList} nodes - The nodes as laid out now.
 * @param {Function} keyOf - (node) → the item it shows; '' or nullish for none.
 * @returns {void}
 */
function adoptHeldBoxes(first, nodes, keyOf) {
	const replaced = new Map();
	for (const [
		node,
		box,
	] of first) {
		if (node.isConnected === true) {
			continue;
		}
		const key = keyOf(node);
		if (hasValue(key) && key !== '') {
			replaced.set(key, box);
		}
	}
	if (replaced.size === 0) {
		return;
	}
	const count = nodes.length;
	for (let index = 0; index < count; index += 1) {
		const node = nodes[index];
		if (!node || first.has(node)) {
			continue;
		}
		const box = replaced.get(keyOf(node));
		if (box) {
			first.set(node, box);
		}
	}
}
/**
 * Land a held drop in the frame after it, once the new order is laid out
 * (the caller awaits nextFrame): every node glides from the box it showed,
 * and the hold ends. A host taken off the page only ends the hold.
 * @param {Element} host - The host holdLanding held.
 * @param {Array<Element>|NodeList} nodes - Every node the drop may have moved, read again now.
 * @param {Map<Element, DOMRect>|null} first - The boxes holdLanding held. keyOf adds the nodes painted anew.
 * @param {{durationMs?: number, easing?: string, keyOf?: Function}} [options] - playFlip's timing, and keyOf: (node) → the item it shows, so a node painted anew lands from the box of the node it replaced.
 * @returns {Animation[]} The glides; empty when nothing moved or motion is reduced.
 */
export function playLanding(host, nodes, first, options) {
	let animations = [];
	if (first && host.isConnected === true) {
		if (isFunction(options?.keyOf)) {
			adoptHeldBoxes(first, nodes, options.keyOf);
		}
		animations = playFlip(nodes, first, options);
	}
	host.toggleAttribute(LANDING_ATTRIBUTE, false);
	return animations;
}
