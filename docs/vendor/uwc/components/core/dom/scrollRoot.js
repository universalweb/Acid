/*
 * Shared scroll-root walk over the flat tree: a shadow root's parent is its
 * host, and a slotted node's parent is its slot, so content slotted into a
 * component finds the scroller inside that component's shadow root.
 * collectionEngine IO roots require real overflow; virtual lists at first
 * paint do not (nothing overflows yet) → requireOverflow: false.
 * Content-space helpers (scrollBox / toContent / fromContent) convert
 * viewport client points into the scroller's content coordinates so a
 * cached slot mid stays valid when that scroller moves.
 */
import { isEditableTarget, isElement, isFunction } from '../utilities.js';
import { flatParent } from './flatTree.js';
import { scrollsSynthetically } from './syntheticScroll.js';
const SCROLLABLE_OVERFLOW = /(auto|scroll|overlay)/;
// Keys that scroll a page or a box.
const SCROLL_KEYS = new Set([
	'ArrowUp',
	'ArrowDown',
	'ArrowLeft',
	'ArrowRight',
	'PageUp',
	'PageDown',
	'Home',
	'End',
	' ',
]);
/**
 * Whether a key scrolls a page or a box.
 * @param {string} key - A KeyboardEvent key.
 * @returns {boolean} True for the arrows, PageUp, PageDown, Home, End and Space.
 */
export function isScrollKey(key) {
	return SCROLL_KEYS.has(key);
}
/**
 * Whether a keydown is the reader scrolling by key. A field keeps its keys and a button keeps Space.
 * @param {KeyboardEvent} domEvent - The keydown.
 * @returns {boolean} True when no field or, for Space, no button is on the composed path.
 */
export function scrollKeyTakesOver(domEvent) {
	if (!isScrollKey(domEvent.key)) {
		return false;
	}
	const spaceKey = domEvent.key === ' ';
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		if (isEditableTarget(node) || (spaceKey && node?.localName === 'button')) {
			return false;
		}
	}
	return true;
}
export const VIEWPORT_SCROLLER = 'viewport';
export function isViewportScroller(scroller) {
	return scroller === VIEWPORT_SCROLLER || scroller === globalThis || scroller === globalThis.window;
}
/**
 * Where a scroller's scroll events fire. The page's own scroller (the
 * document's scrolling element, or its root element) fires them at the
 * document, never at itself, so a listener on it hears nothing. A body that
 * scrolls itself (its root clips) is an element scroller like any other.
 * Read its metrics from the scroller; listen for its scroll here.
 * @param {EventTarget|null|undefined} scroller - The box that scrolls.
 * @returns {EventTarget|null|undefined} The document for the page's scroller, else the scroller.
 */
export function scrollEventTarget(scroller) {
	const doc = scroller?.ownerDocument;
	if (doc && (scroller === doc.scrollingElement || scroller === doc.documentElement)) {
		return doc;
	}
	return scroller;
}
/**
 * Whether `element` scrolls its block axis for the walk. A box that scrolls
 * that axis in script (syntheticScroll) clips it and still counts.
 * @param {Element} element - A box on the walk.
 * @param {boolean} requireOverflow - When true, the box must already overflow.
 * @returns {boolean} True when the walk stops at this box.
 */
function scrollsBlock(element, requireOverflow) {
	const overflowY = getComputedStyle(element).overflowY;
	if (SCROLLABLE_OVERFLOW.test(overflowY) || scrollsSynthetically(element, 'block')) {
		return !requireOverflow || element.scrollHeight > element.clientHeight;
	}
	/*
	 * Overlay scroll-lock freezes the real scroller with overflow:hidden.
	 * Still the box that will scroll once unlocked — virtual attach during
	 * boot must bind here, not fall through to document.
	 */
	return !requireOverflow && overflowY === 'hidden' && element.clientHeight > 0 && element.scrollHeight > element.clientHeight + 1;
}
/**
 * Nearest scrollable ancestor of startElement, or null (viewport / document).
 * startElement itself is tested first. The walk climbs the flat tree
 * (flatParent), so a slotted node passes through its slot and the shadow
 * tree that holds it.
 * @param {Element|null|undefined} startElement - Walk start.
 * @param {{requireOverflow?:boolean}} [options] - When true (default), node must
 * already overflow (scrollHeight > clientHeight). Virtual lists pass false.
 * @returns {Element|null} Nearest scroller, or null at the viewport.
 */
export function findScrollableAncestor(startElement, options = {}) {
	const requireOverflow = options.requireOverflow !== false;
	let node = startElement;
	while (node) {
		if (isElement(node) && scrollsBlock(node, requireOverflow)) {
			return node;
		}
		node = flatParent(node);
	}
	return null;
}
/**
 * The scroll box an owner names: an element, or an owner method that answers
 * one once its template exists (a ref is not there when options are first
 * read). Null when the owner names none, or its method answers none.
 * @param {Element|Function|null|undefined} declared - The element, or the owner method.
 * @param {object} owner - The `this` the method runs with.
 * @returns {Element|null} The named scroll box, or null.
 */
export function declaredRoot(declared, owner) {
	const root = isFunction(declared) ? declared.call(owner) : declared;
	return isElement(root) ? root : null;
}
/**
 * Nearest overflow ancestor, or the viewport sentinel when the page itself
 * is the scroller. Drag geometry uses this as the content-space origin.
 * @param {Element|null|undefined} startElement - Walk start.
 * @returns {Element|string} Overflow element, or VIEWPORT_SCROLLER.
 */
export function scrollRootOf(startElement) {
	const nearest = findScrollableAncestor(startElement, {
		requireOverflow: false,
	});
	if (isElement(nearest)) {
		return nearest;
	}
	return VIEWPORT_SCROLLER;
}
/**
 * Viewport box plus scroll offsets for `scroller`. The viewport sentinel
 * uses the visual viewport and document.scrollingElement — never the
 * documentElement's layout rect, which is the document, not the screen.
 * @param {Element|string|null|undefined} scroller - Overflow node or VIEWPORT_SCROLLER.
 * @returns {{left:number, top:number, right:number, bottom:number, scrollLeft:number, scrollTop:number}} Box.
 */
export function scrollBox(scroller) {
	if (isViewportScroller(scroller) || !isElement(scroller)) {
		const visual = globalThis.visualViewport;
		const scrolling = globalThis.document.scrollingElement;
		const left = visual.offsetLeft;
		const boxTop = visual.offsetTop;
		return {
			left,
			top: boxTop,
			right: left + visual.width,
			bottom: boxTop + visual.height,
			scrollLeft: scrolling.scrollLeft,
			scrollTop: scrolling.scrollTop,
		};
	}
	const box = typeof scroller.getBoundingClientRect === 'function' ? scroller.getBoundingClientRect() : {
		left: 0,
		top: 0,
		right: 0,
		bottom: 0,
	};
	return {
		left: box.left,
		top: box.top,
		right: box.right,
		bottom: box.bottom,
		scrollLeft: scroller.scrollLeft,
		scrollTop: scroller.scrollTop,
	};
}
/**
 * Viewport client point → content coordinates of `box` (client − origin + scroll).
 * @param {number} clientX - Viewport X.
 * @param {number} clientY - Viewport Y.
 * @param {{left:number, top:number, scrollLeft:number, scrollTop:number}} box - From scrollBox.
 * @returns {{x:number, y:number}} Content point.
 */
export function toContent(clientX, clientY, box) {
	return {
		x: clientX - box.left + box.scrollLeft,
		y: clientY - box.top + box.scrollTop,
	};
}
/**
 * Content point → current viewport. Inverse of toContent for the same box.
 * @param {number} contentX - Content X.
 * @param {number} contentY - Content Y.
 * @param {{left:number, top:number, scrollLeft:number, scrollTop:number}} box - From scrollBox.
 * @returns {{x:number, y:number}} Viewport point.
 */
export function fromContent(contentX, contentY, box) {
	return {
		x: contentX - box.scrollLeft + box.left,
		y: contentY - box.scrollTop + box.top,
	};
}
