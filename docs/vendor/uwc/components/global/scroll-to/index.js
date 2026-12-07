/**
 * <i0-component name="scroll-to" tag="ui-scroll-to" version="1.5.1">
 *
 * NAME: scroll-to
 * TAG: ui-scroll-to
 * VERSION: 1.5.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-scroll-to — a floating scroll control for a container edge: top,
 * bottom, start or end, one adaptive button that offers the far edge,
 * or a pad of arrows per axis. Each arrow hides while its edge is
 * already reached. This module also defines the corner presets
 * ui-scroll-to-top, -bottom, -adaptive, -left, -right and -padding.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-scroll-to></ui-scroll-to>
 *   <ui-scroll-to .state.direction=${'bottom'}></ui-scroll-to>
 *   <ui-scroll-to .state.adaptive=${true}></ui-scroll-to>
 *   <ui-scroll-to .state.axes=${'block'}></ui-scroll-to>
 *   <ui-scroll-to .state.axes=${'all'} .state.cluster=${false}></ui-scroll-to>
 *   <ui-scroll-to .state.position=${'center-end'} .state.shape=${'tab'}></ui-scroll-to>
 *   <ui-scroll-to-padding></ui-scroll-to-padding>
 *   <ui-scroll-to-top></ui-scroll-to-top>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIScrollTo } from './index.js';
 *   const host = new UIScrollTo({ direction: 'bottom' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * scroll-to:click { direction:string }
 * scroll-to-top:click
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import {
	findScrollableAncestor, rafCoalesce, rafCoalesceCancel, ResizeWatch, scrollEventTarget, WebComponent,
} from 'uwc';
import { captureRects, playFlip } from 'uwc/core/dom/flip.js';
import { scrollKeyTakesOver } from 'uwc/core/dom/scrollRoot.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import { closeLayer, openLayer } from 'uwc/core/layers/layerStack.js';
import { isFalse, isTrue } from 'uwc/core/utilities.js';
import { getScrollLockTarget } from 'uwc/scroll-lock.js';
const LIVE_SCROLL_TO = new Set();
const DEFAULT_THRESHOLD = 320;
const DIRECTIONS = new Set([
	'top',
	'bottom',
	'start',
	'end',
	'left',
	'right',
]);
const AXES = new Set([
	'block',
	'inline',
	'all',
]);
/*
 * Position grammar is <block>-<inline>: top|bottom|center × start|end,
 * plus `static` for inline demos. `center-*` is the vertical middle of
 * that inline edge (middle left / middle right). Unknown → bottom-end.
 */
const POSITIONS = new Set([
	'bottom-end',
	'bottom-start',
	'top-end',
	'top-start',
	'center-end',
	'center-start',
	'static',
]);
const SHAPES = new Set([
	'circle',
	'tab',
]);
const DIRECTION_DEFAULTS = {
	top: {
		icon: 'arrow-up',
		label: 'Back to top',
	},
	bottom: {
		icon: 'arrow-down',
		label: 'Go to bottom',
	},
	start: {
		icon: 'arrow-left',
		label: 'Scroll to start',
	},
	end: {
		icon: 'arrow-right',
		label: 'Scroll to end',
	},
	left: {
		icon: 'arrow-left',
		label: 'Scroll left',
	},
	right: {
		icon: 'arrow-right',
		label: 'Scroll right',
	},
};
/**
 * Resolve a document-scoped scroll container from a CSS selector.
 * @param {string} selector - CSS selector for a light-DOM scroll container.
 * @returns {Element|null}
 */
function resolveScrollSelector(selector) {
	if (!selector) {
		return null;
	}
	return globalThis.document.querySelector(selector);
}
/**
 * Default scroll surface when no explicit target or selector is set.
 * @returns {Element}
 */
function resolveDefaultScrollContainer() {
	return globalThis.document.scrollingElement ??
		globalThis.document.documentElement;
}
/**
 * True when `node` is the document's own scrolling box (not an inner stage).
 * @param {Element|null|undefined} node - Candidate.
 * @returns {boolean}
 */
function isDocumentScroller(node) {
	const doc = globalThis.document;
	if (!node || !doc) {
		return true;
	}
	return node === doc.documentElement ||
		node === doc.body ||
		node === doc.scrollingElement;
}
/**
 * Remaining scroll travel on both axes.
 * @param {Element|null|undefined} node - Scroll container.
 * @returns {number}
 */
function scrollTravel(node) {
	if (!node) {
		return 0;
	}
	const block = Math.max(0, node.scrollHeight - node.clientHeight);
	const inline = Math.max(0, node.scrollWidth - node.clientWidth);
	return block + inline;
}
/**
 * Normalize left/right aliases onto logical start/end for scroll math.
 * Physical left/right still keep their icons/labels via DIRECTION_DEFAULTS.
 * @param {string} direction - Raw direction token.
 * @returns {string}
 */
function normalizeDirection(direction) {
	if (!DIRECTIONS.has(direction)) {
		return 'top';
	}
	return direction;
}
/**
 * Normalize pad axes. 'pad'/'both' → all. Unknown → single-button (empty).
 * @param {string} axes - Raw axes token.
 * @returns {string} block, inline, all, or empty.
 */
function normalizeAxes(axes) {
	if (axes === 'pad' || axes === 'both') {
		return 'all';
	}
	if (AXES.has(axes)) {
		return axes;
	}
	return '';
}
/**
 * Park token. Unknown / empty → bottom-end (the default corner).
 * @param {string} position - Raw position token.
 * @returns {string} A POSITIONS token, default bottom-end.
 */
function normalizePosition(position) {
	if (POSITIONS.has(position)) {
		return position;
	}
	return 'bottom-end';
}
/**
 * Silhouette. `tab` squares the wall side from position; anything else is the disc.
 * @param {string} shape - Raw shape token.
 * @returns {'circle'|'tab'} circle unless the token is tab.
 */
function normalizeShape(shape) {
	if (SHAPES.has(shape)) {
		return shape;
	}
	return 'circle';
}
/**
 * Cluster policy. auto = pack when this is the only live scroll-to.
 * @param {*} cluster - Caller cluster value.
 * @returns {'auto'|'cluster'|'split'} Normalized cluster mode.
 */
function normalizeCluster(cluster) {
	if (isFalse(cluster) || cluster === 'split' || cluster === 'edges') {
		return 'split';
	}
	if (isTrue(cluster) || cluster === 'cluster' || cluster === 'always') {
		return 'cluster';
	}
	return 'auto';
}
const FIXED_CB_WILL_CHANGE = new Set([
	'transform',
	'perspective',
	'filter',
	'backdrop-filter',
	'translate',
	'rotate',
	'scale',
]);
const FIXED_CB_CONTAIN = /\b(layout|paint|strict|content)\b/;
/*
 * CSS Containment 3: `size` and `inline-size` apply layout containment, which
 * mints a containing block for `position:fixed` descendants. `scroll-state`
 * does not apply layout containment. `normal` is the default and does not count.
 */
const FIXED_CB_CONTAINER_TYPE = /(?:^|\s)(?:inline-)?size(?:\s|$)/;
/**
 * CSS `none` / empty / missing all mean the property is not establishing a box.
 * @param {string|null|undefined} value - Computed style value.
 * @returns {boolean} True when the property is absent or `none`.
 */
function cssIsNone(value) {
	return !value || value === 'none';
}
/**
 * Shadow roots are Node.DOCUMENT_FRAGMENT_NODE (11); hop to the host so a
 * walk started inside a custom element keeps going through the light tree.
 * @param {Node} node - Current node.
 * @returns {Element|null} The parent element, shadow host, or null at the root.
 */
function nextAncestor(node) {
	const parentNode = node.parentNode;
	if (!parentNode) {
		return null;
	}
	if (parentNode.nodeType === 11) {
		return parentNode.host ?? null;
	}
	if (parentNode.nodeType === 1) {
		return parentNode;
	}
	return null;
}
/**
 * True when `will-change` lists a property that mints a fixed containing block.
 * @param {string} willChange - Computed will-change.
 * @returns {boolean} True when a listed property mints a fixed containing block.
 */
function willChangeEstablishesFixedContainingBlock(willChange) {
	if (cssIsNone(willChange) || willChange === 'auto') {
		return false;
	}
	const tokens = willChange.split(',');
	const tokenCount = tokens.length;
	for (let index = 0; index < tokenCount; index += 1) {
		if (FIXED_CB_WILL_CHANGE.has(tokens[index].trim())) {
			return true;
		}
	}
	return false;
}
/**
 * True when this computed style makes `position:fixed` descendants park
 * against this box instead of the viewport.
 * @param {CSSStyleDeclaration} style - Computed style of an ancestor.
 * @returns {boolean} True when fixed descendants park against this box.
 */
function establishesFixedContainingBlock(style) {
	if (!cssIsNone(style.transform)) {
		return true;
	}
	if (!cssIsNone(style.translate)) {
		return true;
	}
	if (!cssIsNone(style.rotate)) {
		return true;
	}
	if (!cssIsNone(style.scale)) {
		return true;
	}
	if (!cssIsNone(style.perspective)) {
		return true;
	}
	if (!cssIsNone(style.filter)) {
		return true;
	}
	if (!cssIsNone(style.backdropFilter)) {
		return true;
	}
	if (FIXED_CB_CONTAIN.test(style.contain || '')) {
		return true;
	}
	if (FIXED_CB_CONTAINER_TYPE.test(style.containerType || '')) {
		return true;
	}
	if (style.contentVisibility === 'auto') {
		return true;
	}
	return willChangeEstablishesFixedContainingBlock(style.willChange);
}
/**
 * True when this host's `position:fixed` box is the viewport, not a
 * transformed / contained / size-container ancestor. Display-contents hosts do not generate
 * a box; the walk starts at the light-DOM parent. A host that draws a box (a preset
 * that parks in its parent, such as ui-ai-scroll-bottom) is the first box read.
 * @param {Element} host - A connected ui-scroll-to (or stand-in element in tests).
 * @returns {boolean} True when the host's fixed box is the viewport.
 */
export function isViewportFixedHost(host) {
	let node = getComputedStyle(host).display === 'contents' ? nextAncestor(host) : host;
	while (node) {
		if (establishesFixedContainingBlock(getComputedStyle(node))) {
			return false;
		}
		node = nextAncestor(node);
	}
	return true;
}
/**
 * Count connected floating scroll-to hosts whose containing block is the
 * viewport. Inline `position=static` demos and hosts parked inside a
 * transformed / contained / size-container panel do not compete for viewport edges.
 * @returns {number} Viewport-fixed floating live host count.
 */
function liveFloatingCount() {
	let count = 0;
	for (const host of LIVE_SCROLL_TO) {
		if (!host.isConnected) {
			continue;
		}
		if (normalizePosition(host.state.position) === 'static') {
			continue;
		}
		if (!isViewportFixedHost(host)) {
			continue;
		}
		count += 1;
	}
	return count;
}
function refreshLiveCluster() {
	for (const host of LIVE_SCROLL_TO) {
		host.syncClustered();
	}
}
/**
 * Axis for a direction: block (vertical) or inline (horizontal).
 * @param {string} direction - Normalized direction.
 * @returns {'block'|'inline'}
 */
function axisFor(direction) {
	if (direction === 'start' || direction === 'end' || direction === 'left' || direction === 'right') {
		return 'inline';
	}
	return 'block';
}
/**
 * Near-edge slop. Caps at threshold on long surfaces; shrinks on short
 * ones so a 320px gate cannot hide every pad button when max < 640.
 * @param {number} max - Max scroll offset on this axis.
 * @param {number} threshold - Configured threshold.
 * @returns {number} Slop in CSS pixels.
 */
function edgeSlop(max, threshold) {
	if (max <= 0) {
		return 0;
	}
	const quarter = max / 4;
	return Math.min(threshold, Math.max(1, quarter));
}
/**
 * Floor opacity while the control is still shown. Below this the
 * button is gone (visibility + hit-test), so a ghost tooltip cannot fire.
 */
export const MIN_VISIBLE = 0.15;
/*
 * Hide once remaining distance is this fraction of the fade zone.
 * 0.02 of a 320px zone is ~6px — inside native scroll-rest jitter, so
 * the control is gone before a pointer can still hit a near-zero ghost.
 */
export const HIDE_RATIO = 0.02;
const FULL_RATIO = 0.5;
/**
 * Piecewise visibility for an edge-approaching control. Opacity and
 * shown/hidden both come from this value: shown iff the result is greater than 0.
 * @param {number} distance - Remaining px to the target edge.
 * @param {number} zone - Fade window in px.
 * @returns {number} Visibility from 0 to 1.
 */
export function edgeVisibility(distance, zone) {
	if (distance <= 0) {
		return 0;
	}
	if (zone <= 0) {
		return 1;
	}
	const ratio = distance / zone;
	if (ratio >= FULL_RATIO) {
		return 1;
	}
	if (ratio <= HIDE_RATIO) {
		return 0;
	}
	return lerpEdgeVisible(ratio);
}
/**
 * Map a fade-zone ratio in (HIDE_RATIO, 0.5] onto [MIN_VISIBLE, 1].
 * @param {number} ratio - distance / zone, already between the two ends.
 * @returns {number} Visibility from MIN_VISIBLE to 1.
 */
function lerpEdgeVisible(ratio) {
	const span = FULL_RATIO - HIDE_RATIO;
	const t = (ratio - HIDE_RATIO) / span;
	return MIN_VISIBLE + (t * (1 - MIN_VISIBLE));
}
/**
 * PAINTED opacity for an edge-approaching control — continuous all the way to 0.
 *
 * `edgeVisibility` answers a DIFFERENT question (is this control shown and
 * hit-testable?) and deliberately floors at MIN_VISIBLE so a shown control is
 * never a near-invisible click target. Painting opacity from that same number
 * fused the two decisions, and the floor then showed up as a visible pop:
 * measured on the preview stage, the fade stepped 0.1513 straight to 0 inside a
 * single 10px scroll — a 15% jump, which is the jaggedness this fixes.
 *
 * Ramping to exactly 0 AT the hide threshold means the control is already fully
 * transparent at the instant it stops being hit-testable, so there is no pop and
 * no ghost either — the two now coincide instead of contradicting.
 * @param {number} distance - Remaining px to the target edge.
 * @param {number} zone - Fade window in px.
 * @returns {number} Opacity from 0 to 1, with no discontinuity.
 */
export function edgeOpacity(distance, zone) {
	if (distance <= 0) {
		return 0;
	}
	if (zone <= 0) {
		return 1;
	}
	const ratio = distance / zone;
	if (ratio >= FULL_RATIO) {
		return 1;
	}
	if (ratio <= HIDE_RATIO) {
		return 0;
	}
	return (ratio - HIDE_RATIO) / (FULL_RATIO - HIDE_RATIO);
}
// The last fallback for a glide that never reports its end.
const GLIDE_CAP_MS = 6000;
const GLIDE_REACHED_SLOP = 1;
// Heard on the scroll target: the reader's own input takes the scroll over; scroll and scrollend end it.
const GLIDE_SOURCE_EVENTS = [
	'wheel',
	'touchstart',
	'pointerdown',
	'scroll',
	'scrollend',
];
/*
 * One smooth scroll in flight. It is the layer owner the stack hands Escape
 * to (a plain object, so it sits in no box): close halts the glide where it
 * is, isOpen says it is still running. Takeover input, scrollend, the
 * destination and a time cap end it; end() removes every listener it added.
 */
class GlideWatch {
	constructor(host, target, goal) {
		this.host = host;
		this.target = target;
		this.goal = goal;
		this.source = scrollEventTarget(target);
		this.doc = target.ownerDocument ?? globalThis.document;
		this.live = false;
		this.cap = null;
	}
	reached() {
		const {
			target, goal,
		} = this;
		return Math.abs((target.scrollTop ?? 0) - goal.top) <= GLIDE_REACHED_SLOP &&
			Math.abs((target.scrollLeft ?? 0) - goal.left) <= GLIDE_REACHED_SLOP;
	}
	start() {
		this.live = true;
		const { source } = this;
		const typeCount = GLIDE_SOURCE_EVENTS.length;
		for (let index = 0; index < typeCount; index += 1) {
			source.addEventListener(GLIDE_SOURCE_EVENTS[index], this, {
				passive: true,
			});
		}
		this.doc.addEventListener('keydown', this);
		this.cap = this.host.setTimeout(endGlideAtCap, GLIDE_CAP_MS);
		openLayer(this, {
			close: 'close',
			isOpen: 'isOpen',
		});
	}
	handleEvent(domEvent) {
		const eventType = domEvent.type;
		if (eventType === 'scroll') {
			if (this.reached()) {
				this.end();
			}
			return;
		}
		if (eventType === 'scrollend') {
			this.end();
			return;
		}
		if (eventType === 'keydown') {
			if (scrollKeyTakesOver(domEvent)) {
				this.close();
			}
			return;
		}
		this.close();
	}
	isOpen() {
		return this.live;
	}
	// Halt where the glide stands: an instant scroll to the current position cancels the native glide.
	close() {
		if (!this.live) {
			return;
		}
		const { target } = this;
		target.scrollTo({
			top: target.scrollTop,
			left: target.scrollLeft,
			behavior: 'instant',
		});
		this.end();
	}
	end() {
		if (!this.live) {
			return;
		}
		this.live = false;
		const { source } = this;
		const typeCount = GLIDE_SOURCE_EVENTS.length;
		for (let index = 0; index < typeCount; index += 1) {
			source.removeEventListener(GLIDE_SOURCE_EVENTS[index], this);
		}
		this.doc.removeEventListener('keydown', this);
		this.cap.clear();
		closeLayer(this);
		if (this.host.glide === this) {
			this.host.glide = null;
		}
	}
}
// Timer API: callback(component, handle).
function endGlideAtCap(component) {
	component.glide?.end();
}
export class UIScrollTo extends WebComponent {
	static url = import.meta.url;
	static styles = {
		scrollTo: './index.css',
	};
	static state = {
		// top | bottom | start | end | left | right
		direction: 'top',
		// When true, direction flips from scroll position (near edge → offer opposite).
		adaptive: false,
		// '' = single button. block = top+bottom. inline = start+end. all = d-padding.
		axes: '',
		/*
		 * auto (default) packs every arrow into one area when this is the
		 * only live scroll-to; two+ hosts split each arrow onto its own edge.
		 * true/'cluster' always packs. false/'split' always splits.
		 */
		cluster: 'auto',
		clustered: true,
		showTop: false,
		showBottom: false,
		showStart: false,
		showEnd: false,
		// Button words. Empty uses the direction default.
		icon: '',
		text: '',
		tooltip: '',
		/*
		 * Forced tooltip side. Empty resolves from `position` (see
		 * resolvedTooltipSide) — a control pinned to a viewport corner has no room
		 * on the outward side, and it is the only thing that knows which side that
		 * is. Set it explicitly to override.
		 */
		tooltipPlacement: '',
		// neutral is the glass face (see .scroll-to-button). primary is the solid ink disc.
		tone: 'neutral',
		size: 'md',
		// <block>-<inline> plus static. See POSITIONS.
		position: 'bottom-end',
		/*
		 * circle (default disc) · tab (wall-flat derived from `position`).
		 * A tab at center-start is square on start; at center-end square on end.
		 * Callers do not set the flat side separately.
		 */
		shape: 'circle',
		scrollSelector: '',
		// px past which the control becomes visible (ignored when position=static).
		// Adaptive also uses this as the "near edge" threshold.
		threshold: DEFAULT_THRESHOLD,
		/*
		 * Scroll-gate the control. false = always shown at `position`, for a
		 * caller that cancels scroll-to:click and runs its own action. Default
		 * true keeps scroll hide/show.
		 */
		gated: true,
		topLabel: '',
		bottomLabel: '',
		startLabel: '',
		endLabel: '',
		// Live visibility driven by the scroll surface (not a caller toggle).
		visible: false,
		// Resolved live direction (adaptive writes this; fixed mirrors state.direction).
		activeDirection: 'top',
		smooth: true,
		disabled: false,
		/*
		 * Fade the arrow as you approach its target edge; hide at the exact
		 * edge. Off keeps the hard slop hide.
		 */
		edgeFade: true,
	};
	#explicitScrollTarget = null;
	scrollTargetRef = null;
	glide = null;
	resizeObserver = null;
	padFlipFirst = null;
	setScrollTarget(element) {
		this.#explicitScrollTarget = element ?? null;
		this.attachScrollTarget();
	}
	get scrollTarget() {
		return this.#explicitScrollTarget ??
			this.scrollTargetRef?.deref() ??
			null;
	}
	set scrollTarget(element) {
		this.setScrollTarget(element);
	}
	onConnect() {
		LIVE_SCROLL_TO.add(this);
		this.padFlipTick ??= () => {
			this.playPadFlip();
		};
		this.observe('scrollSelector', this.handleScrollSelectorChange);
		this.observe([
			'threshold',
			'direction',
			'adaptive',
			'axes',
			'cluster',
			'edgeFade',
			'gated',
		], this.handleConfigChange);
		/*
		 * A window resize changes what the arrows show without always resizing a
		 * box the watch observes: the document scroller keeps its size when only
		 * the window's height changes, and a breakpoint can move the host into or
		 * out of a box that holds it. The viewport bus re-syncs on every resize.
		 */
		this.delegate('viewport:resize', this.handleTargetResize);
		this.attachScrollTarget();
		refreshLiveCluster();
	}
	onMount() {
		this.attachScrollTarget();
		refreshLiveCluster();
	}
	onDisconnect() {
		LIVE_SCROLL_TO.delete(this);
		rafCoalesceCancel(this);
		this.endGlide();
		this.detachScrollTarget();
		refreshLiveCluster();
	}
	handleScrollSelectorChange() {
		if (this.#explicitScrollTarget) {
			return;
		}
		this.attachScrollTarget();
	}
	handleConfigChange() {
		this.syncFromScroll();
	}
	handleEvent(domEvent) {
		if (domEvent.type === 'scroll') {
			rafCoalesce(this, this.syncFromScroll);
		}
	}
	resolveScrollContainer() {
		if (this.#explicitScrollTarget?.isConnected) {
			return this.#explicitScrollTarget;
		}
		if (this.#explicitScrollTarget && !this.#explicitScrollTarget.isConnected) {
			this.#explicitScrollTarget = null;
		}
		const fromSelector = resolveScrollSelector(this.state.scrollSelector);
		if (fromSelector) {
			return fromSelector;
		}
		const hostWalk = findScrollableAncestor(this, {
			requireOverflow: false,
		});
		const lock = getScrollLockTarget();
		let lockWalk = null;
		if (isDocumentScroller(lock)) {
			lockWalk = null;
		} else {
			lockWalk = findScrollableAncestor(lock, {
				requireOverflow: false,
			});
		}
		const hostNode = hostWalk && hostWalk !== this ? hostWalk : null;
		const hostTravel = scrollTravel(hostNode);
		const lockTravel = scrollTravel(lockWalk);
		if (lockTravel > hostTravel && lockWalk) {
			return lockWalk;
		}
		if (hostTravel > 0 && hostNode) {
			return hostNode;
		}
		if (lockWalk) {
			return lockWalk;
		}
		if (hostNode) {
			return hostNode;
		}
		return resolveDefaultScrollContainer();
	}
	ensureScrollListener() {
		const target = this.resolveScrollContainer();
		const current = this.scrollTargetRef?.deref() ?? null;
		if (target === current) {
			return target;
		}
		this.detachScrollTarget();
		if (!target) {
			return null;
		}
		this.scrollTargetRef = new WeakRef(target);
		// The page's scroller fires its scroll at the document, so a page arrow listens there.
		scrollEventTarget(target).addEventListener('scroll', this, {
			passive: true,
		});
		this.bindTargetResize(target);
		return target;
	}
	handleTargetResize() {
		rafCoalesce(this, this.syncFromScroll);
	}
	bindTargetResize(target) {
		this.resizeObserver ??= new ResizeWatch(this, 'handleTargetResize');
		this.resizeObserver.disconnect();
		if (!target || target.nodeType !== 1) {
			return;
		}
		this.resizeObserver.observe(target);
		const kids = target.children;
		const kidCount = kids.length;
		for (let index = 0; index < kidCount; index += 1) {
			this.resizeObserver.observe(kids[index]);
		}
	}
	unbindTargetResize() {
		this.resizeObserver?.disconnect();
	}
	attachScrollTarget() {
		this.ensureScrollListener();
		this.syncFromScroll();
	}
	detachScrollTarget() {
		const target = this.scrollTargetRef?.deref() ?? null;
		if (target) {
			scrollEventTarget(target).removeEventListener('scroll', this);
		}
		this.scrollTargetRef = null;
		this.unbindTargetResize();
	}
	/**
	 * Resolve the direction the control should act on (adaptive or fixed).
	 * @param {Element|null} target - Scroll container.
	 * @returns {string}
	 */
	resolveActiveDirection(target) {
		const configured = normalizeDirection(this.state.direction);
		if (!this.state.adaptive || !target) {
			return configured;
		}
		const threshold = Number(this.state.threshold) || DEFAULT_THRESHOLD;
		const axis = axisFor(configured);
		if (axis === 'inline') {
			const maxLeft = Math.max(0, target.scrollWidth - target.clientWidth);
			const left = target.scrollLeft ?? 0;
			const nearStart = left <= threshold;
			const nearEnd = left >= maxLeft - threshold;
			// Prefer the opposite edge when near one; mid-scroll keeps configured preference.
			if (nearStart && !nearEnd) {
				return configured === 'left' ? 'right' : 'end';
			}
			if (nearEnd && !nearStart) {
				return configured === 'right' ? 'left' : 'start';
			}
			if (left < maxLeft / 2) {
				if (configured === 'left' || configured === 'start') {
					return 'end';
				}
				return 'right';
			}
			if (configured === 'right' || configured === 'end') {
				return 'start';
			}
			return 'left';
		}
		const maxTop = Math.max(0, target.scrollHeight - target.clientHeight);
		const fromTop = target.scrollTop ?? 0;
		const nearTop = fromTop <= threshold;
		const nearBottom = fromTop >= maxTop - threshold;
		if (nearTop && !nearBottom) {
			return 'bottom';
		}
		if (nearBottom && !nearTop) {
			return 'top';
		}
		return fromTop < maxTop / 2 ? 'bottom' : 'top';
	}
	/**
	 * Whether the control should be visible for the active direction.
	 * @param {Element|null} target - Scroll container.
	 * @param {string} direction - Active direction.
	 * @returns {boolean}
	 */
	isPastThreshold(target, direction) {
		if (!target) {
			return false;
		}
		const threshold = Number(this.state.threshold) || DEFAULT_THRESHOLD;
		const fromTop = target.scrollTop ?? 0;
		const left = target.scrollLeft ?? 0;
		const maxTop = Math.max(0, target.scrollHeight - target.clientHeight);
		const maxLeft = Math.max(0, target.scrollWidth - target.clientWidth);
		if (this.state.edgeFade !== false) {
			const distance = this.edgeDistance(direction, fromTop, left, maxTop, maxLeft);
			const zone = axisFor(direction) === 'inline' ? maxLeft : maxTop;
			return edgeVisibility(distance, zone) > 0;
		}
		const slopY = edgeSlop(maxTop, threshold);
		const slopX = edgeSlop(maxLeft, threshold);
		switch (direction) {
			case 'top': {
				return fromTop > slopY;
			}
			case 'bottom': {
				return fromTop < maxTop - slopY;
			}
			case 'start':
			case 'left': {
				return left > slopX;
			}
			case 'end':
			case 'right': {
				return left < maxLeft - slopX;
			}
			default: {
				return fromTop > slopY;
			}
		}
	}
	/*
	 * Remaining px from the current offset to `direction`'s target edge.
	 * Used by edge-fade opacity and the exact-edge hide.
	 */
	edgeDistance(direction, fromTop, left, maxTop, maxLeft) {
		switch (direction) {
			case 'top': {
				return fromTop;
			}
			case 'bottom': {
				return maxTop - fromTop;
			}
			case 'start':
			case 'left': {
				return left;
			}
			case 'end':
			case 'right': {
				return maxLeft - left;
			}
			default: {
				return fromTop;
			}
		}
	}
	writeEdgeFades(target) {
		if (!target || this.state.edgeFade === false || this.isUngated()) {
			this.style.setProperty('--scroll-to-edge-fade', '1');
			this.style.setProperty('--scroll-to-fade-top', '1');
			this.style.setProperty('--scroll-to-fade-bottom', '1');
			this.style.setProperty('--scroll-to-fade-start', '1');
			this.style.setProperty('--scroll-to-fade-end', '1');
			return;
		}
		const fromTop = target.scrollTop ?? 0;
		const left = target.scrollLeft ?? 0;
		const maxTop = Math.max(0, target.scrollHeight - target.clientHeight);
		const maxLeft = Math.max(0, target.scrollWidth - target.clientWidth);
		/* PAINT uses edgeOpacity (continuous); SHOWN still uses edgeVisibility. */
		const fadeTop = edgeOpacity(this.edgeDistance('top', fromTop, left, maxTop, maxLeft), maxTop);
		const fadeBottom = edgeOpacity(this.edgeDistance('bottom', fromTop, left, maxTop, maxLeft), maxTop);
		const fadeStart = edgeOpacity(this.edgeDistance('start', fromTop, left, maxTop, maxLeft), maxLeft);
		const fadeEnd = edgeOpacity(this.edgeDistance('end', fromTop, left, maxTop, maxLeft), maxLeft);
		this.style.setProperty('--scroll-to-fade-top', String(fadeTop));
		this.style.setProperty('--scroll-to-fade-bottom', String(fadeBottom));
		this.style.setProperty('--scroll-to-fade-start', String(fadeStart));
		this.style.setProperty('--scroll-to-fade-end', String(fadeEnd));
		const active = this.state.activeDirection || normalizeDirection(this.state.direction);
		let activeFade = fadeTop;
		if (active === 'bottom') {
			activeFade = fadeBottom;
		} else if (active === 'start' || active === 'left') {
			activeFade = fadeStart;
		} else if (active === 'end' || active === 'right') {
			activeFade = fadeEnd;
		}
		this.style.setProperty('--scroll-to-edge-fade', String(activeFade));
	}
	hasPad() {
		return Boolean(normalizeAxes(this.state.axes));
	}
	hasBlockAxis() {
		const axes = normalizeAxes(this.state.axes);
		return axes === 'block' || axes === 'all';
	}
	hasInlineAxis() {
		const axes = normalizeAxes(this.state.axes);
		return axes === 'inline' || axes === 'all';
	}
	isStaticPosition() {
		return this.resolvedPosition() === 'static';
	}
	isUngated() {
		return isFalse(this.state.gated);
	}
	isRevealed() {
		return this.isStaticPosition() || this.isUngated() || isTrue(this.state.visible);
	}
	isAriaHidden() {
		return !this.isRevealed();
	}
	/*
	 * A pad arrow on its axis that has reached its edge stays in the DOM, hidden,
	 * because its exit and the pad's FLIP play on it (keep:motion; capturePadFlip
	 * reads its hidden state). It is also keep:focus: its press glides to the edge
	 * and clears its own show flag. An arrow whose axis the pad
	 * does not hold is never rendered (topPart and the rest).
	 */
	hideFadedDir(shown) {
		if (this.isStaticPosition() || this.isUngated()) {
			return false;
		}
		return !shown;
	}
	hideTopDir() {
		return this.hideFadedDir(this.state.showTop);
	}
	hideBottomDir() {
		return this.hideFadedDir(this.state.showBottom);
	}
	hideStartDir() {
		return this.hideFadedDir(this.state.showStart);
	}
	hideEndDir() {
		return this.hideFadedDir(this.state.showEnd);
	}
	padAxes() {
		return normalizeAxes(this.state.axes);
	}
	clusterAttr() {
		return this.state.clustered ? 'true' : 'false';
	}
	resolveClustered() {
		const mode = normalizeCluster(this.state.cluster);
		if (mode === 'split') {
			return false;
		}
		if (mode === 'cluster') {
			return true;
		}
		return liveFloatingCount() <= 1;
	}
	syncClustered() {
		const next = this.resolveClustered();
		if (this.state.clustered !== next) {
			this.state.clustered = next;
		}
	}
	/*
	 * The arrows the pad renders. A part out of the DOM keeps its ref, so each ref
	 * is read through its axis, never on its own.
	 */
	padDirElements() {
		const dirs = [];
		if (this.hasBlockAxis()) {
			dirs.push(this.refs.dir_top, this.refs.dir_bottom);
		}
		if (this.hasInlineAxis()) {
			dirs.push(this.refs.dir_start, this.refs.dir_end);
		}
		return dirs;
	}
	capturePadFlip() {
		const dirs = this.padDirElements();
		const live = [];
		const dirCount = dirs.length;
		for (let index = 0; index < dirCount; index += 1) {
			const node = dirs[index];
			if (node && !node.hidden) {
				live.push(node);
			}
		}
		this.padFlipFirst = captureRects(live);
	}
	playPadFlip() {
		const first = this.padFlipFirst;
		this.padFlipFirst = null;
		if (!first || first.size === 0) {
			return;
		}
		const remaining = [];
		for (const [
			node,
			box,
		] of first) {
			if (!node || node.hidden || !box || box.width === 0 || box.height === 0) {
				continue;
			}
			remaining.push(node);
		}
		playFlip(remaining, first);
	}
	syncPadFromScroll(target, staticPos) {
		const nextTop = this.hasBlockAxis() && (staticPos || this.isPastThreshold(target, 'top'));
		const nextBottom = this.hasBlockAxis() && (staticPos || this.isPastThreshold(target, 'bottom'));
		const nextStart = this.hasInlineAxis() && (staticPos || this.isPastThreshold(target, 'start'));
		const nextEnd = this.hasInlineAxis() && (staticPos || this.isPastThreshold(target, 'end'));
		const nextVisible = nextTop || nextBottom || nextStart || nextEnd;
		const padChanged = this.state.showTop !== nextTop ||
			this.state.showBottom !== nextBottom ||
			this.state.showStart !== nextStart ||
			this.state.showEnd !== nextEnd;
		if (padChanged && !this.isStaticPosition()) {
			this.capturePadFlip();
		}
		if (this.state.showTop !== nextTop) {
			this.state.showTop = nextTop;
		}
		if (this.state.showBottom !== nextBottom) {
			this.state.showBottom = nextBottom;
		}
		if (this.state.showStart !== nextStart) {
			this.state.showStart = nextStart;
		}
		if (this.state.showEnd !== nextEnd) {
			this.state.showEnd = nextEnd;
		}
		if (this.state.visible !== nextVisible) {
			this.state.visible = nextVisible;
		}
		if (this.padFlipFirst) {
			this.nextFrame().then(this.padFlipTick);
		}
	}
	syncFromScroll() {
		const prevVisible = this.state.visible;
		const staticPos = this.isStaticPosition();
		const forceShow = staticPos || this.isUngated();
		if (this.hasPad()) {
			const padHost = forceShow ? this.resolveScrollContainer() : this.ensureScrollListener();
			this.syncPadFromScroll(padHost, forceShow);
		} else if (forceShow) {
			if (!this.state.visible) {
				this.state.visible = true;
			}
			const fixed = normalizeDirection(this.state.direction);
			if (this.state.activeDirection !== fixed && !this.state.adaptive) {
				this.state.activeDirection = fixed;
			} else if (this.state.adaptive) {
				const liveHost = this.ensureScrollListener();
				const adaptiveDirection = this.resolveActiveDirection(liveHost);
				if (adaptiveDirection !== this.state.activeDirection) {
					this.state.activeDirection = adaptiveDirection;
				}
			}
		} else {
			const scrollHost = this.ensureScrollListener();
			const liveDirection = this.resolveActiveDirection(scrollHost);
			if (liveDirection !== this.state.activeDirection) {
				this.state.activeDirection = liveDirection;
			}
			const nextVisible = this.isPastThreshold(scrollHost, liveDirection);
			if (nextVisible !== this.state.visible) {
				this.state.visible = nextVisible;
			}
		}
		this.syncClustered();
		const fadeHost = this.scrollTargetRef?.deref() ?? this.resolveScrollContainer();
		this.writeEdgeFades(fadeHost);
		if (prevVisible !== this.state.visible) {
			refreshLiveCluster();
		}
	}
	scrollMetrics(target, direction) {
		const reduceMotion = prefersReducedMotion();
		const behavior = this.state.smooth && !reduceMotion ? 'smooth' : 'auto';
		const fromTop = target.scrollTop ?? 0;
		const left = target.scrollLeft ?? 0;
		const maxTop = Math.max(0, target.scrollHeight - target.clientHeight);
		const maxLeft = Math.max(0, target.scrollWidth - target.clientWidth);
		switch (direction) {
			case 'top': {
				return {
					top: 0,
					left,
					behavior,
				};
			}
			case 'bottom': {
				return {
					top: maxTop,
					left,
					behavior,
				};
			}
			case 'start':
			case 'left': {
				return {
					top: fromTop,
					left: 0,
					behavior,
				};
			}
			case 'end':
			case 'right': {
				return {
					top: fromTop,
					left: maxLeft,
					behavior,
				};
			}
			default: {
				return {
					top: 0,
					left: 0,
					behavior,
				};
			}
		}
	}
	/*
	 * Replay the fidget spin on press. `data-spin` is cleared on animationend
	 * rather than on a timer so the CSS keeps sole ownership of the duration —
	 * and clearing it is what lets the NEXT press restart the animation, since
	 * re-adding an attribute that is still present does not re-trigger it.
	 * :active cannot do this job: it ends on mouseup, cutting the spin short.
	 */
	spinFrom(domEvent) {
		if (prefersReducedMotion()) {
			return;
		}
		const path = domEvent.composedPath();
		const count = path.length;
		let button = null;
		for (let index = 0; index < count; index += 1) {
			if (path[index]?.classList?.contains('scroll-to-button')) {
				button = path[index];
				break;
			}
		}
		if (!button) {
			return;
		}
		button.removeAttribute('data-spin');
		// Reading layout flushes the removal so re-adding restarts the animation.
		button.getBoundingClientRect();
		button.setAttribute('data-spin', '');
		/*
		 * `animationend` BUBBLES, so a composed ui-button's own inner animation
		 * would otherwise clear the attribute early and cut the spin short —
		 * hence the target + animationName guard rather than a bare `once`.
		 * The previous listener is dropped first so repeated presses cannot
		 * stack one listener per press on the same button.
		 */
		if (button.spinClear) {
			button.removeEventListener('animationend', button.spinClear);
		}
		button.spinClear = (animationEvent) => {
			if (animationEvent.target !== button || animationEvent.animationName !== 'scroll-to-fidget') {
				return;
			}
			button.removeEventListener('animationend', button.spinClear);
			button.removeAttribute('data-spin');
		};
		button.addEventListener('animationend', button.spinClear);
	}
	/*
	 * Watch a smooth scroll so Escape or the reader's own scrolling halts it.
	 * An instant scroll, or one already at its goal, has no glide to watch.
	 */
	watchGlide(target, metrics) {
		if (metrics.behavior !== 'smooth') {
			return;
		}
		const watch = new GlideWatch(this, target, metrics);
		if (watch.reached()) {
			return;
		}
		this.glide = watch;
		watch.start();
	}
	endGlide() {
		this.glide?.end();
	}
	goDirection(domEvent, direction) {
		this.spinFrom(domEvent);
		domEvent.stopPropagation();
		const proceeded = this.emit('scroll-to:click', {
			direction,
		}, {
			cancelable: true,
		});
		if (proceeded === false) {
			return;
		}
		const target = this.ensureScrollListener() ?? this.resolveScrollContainer();
		if (target) {
			const metrics = this.scrollMetrics(target, direction);
			this.endGlide();
			target.scrollTo(metrics);
			this.watchGlide(target, metrics);
		}
		if (direction === 'top') {
			this.emit('scroll-to-top:click', {});
		}
	}
	handleClick(domEvent) {
		const direction = this.state.activeDirection || normalizeDirection(this.state.direction);
		this.goDirection(domEvent, direction);
	}
	handleGoTop(domEvent) {
		this.goDirection(domEvent, 'top');
	}
	handleGoBottom(domEvent) {
		this.goDirection(domEvent, 'bottom');
	}
	handleGoStart(domEvent) {
		this.goDirection(domEvent, 'start');
	}
	handleGoEnd(domEvent) {
		this.goDirection(domEvent, 'end');
	}
	labelTop() {
		return this.state.topLabel || DIRECTION_DEFAULTS.top.label;
	}
	labelBottom() {
		return this.state.bottomLabel || DIRECTION_DEFAULTS.bottom.label;
	}
	labelStart() {
		return this.state.startLabel || DIRECTION_DEFAULTS.start.label;
	}
	labelEnd() {
		return this.state.endLabel || DIRECTION_DEFAULTS.end.label;
	}
	useMorphArrow() {
		return !this.state.icon;
	}
	resolvedIcon() {
		if (this.state.icon) {
			return this.state.icon;
		}
		return 'arrow-up';
	}
	resolvedLabel() {
		if (this.state.text) {
			return this.state.text;
		}
		const direction = this.state.activeDirection || normalizeDirection(this.state.direction);
		return DIRECTION_DEFAULTS[direction]?.label || 'Go';
	}
	resolvedTooltip() {
		return this.state.tooltip || this.resolvedLabel();
	}
	/*
	 * A corner-parked control has no room on the side it is hugging: an
	 * end-anchored arrow would push its tooltip off the right edge, and the
	 * placement engine would then flip it somewhere arbitrary. So the side points
	 * INWARD — end corners tip left, start corners tip right. `static` is inline,
	 * has room on every side, and keeps the automatic top request.
	 *
	 * `end`/`start` are resolved as LTR here: anchor.js places in PHYSICAL
	 * coordinates and this maps a logical corner onto one. Under dir=rtl the
	 * corners swap and these two arms want swapping with them; nothing in the app
	 * runs RTL yet, so the mirror is left unwritten rather than guessed at.
	 */
	resolvedTooltipSide() {
		if (this.state.tooltipPlacement) {
			return this.state.tooltipPlacement;
		}
		const position = this.resolvedPosition();
		if (position === 'bottom-end' || position === 'top-end' || position === 'center-end') {
			return 'left';
		}
		if (position === 'bottom-start' || position === 'top-start' || position === 'center-start') {
			return 'right';
		}
		return '';
	}
	resolvedPosition() {
		return normalizePosition(this.state.position);
	}
	resolvedShape() {
		return normalizeShape(this.state.shape);
	}
	/*
	 * Tab is a rounded-rect whose wall corners are squared via --ui-button-radius.
	 * is-circle hardcodes border-radius: 999px and would ignore that variable,
	 * so the disc opt-in is off whenever the silhouette is a tab.
	 */
	useCircle() {
		return this.resolvedShape() !== 'tab';
	}
	render() {
		this.html`${this.singlePart}${this.padPart}`;
	}
	/*
	 * The single button, or nothing while a pad stands in its place. A gated
	 * button that scrolls out of reach stays rendered: its visibility lands after
	 * the exit, so it shrinks and fades away instead of vanishing on the first frame.
	 */
	singlePart() {
		if (this.hasPad()) {
			return '';
		}
		return this.htmlElement`
			<div class="scroll-to"
				data-position=${this.resolvedPosition}
				data-shape=${this.resolvedShape}
				data-cluster=${this.clusterAttr}
				data-direction=${this.state.activeDirection || this.state.direction}
				?data-morph=${this.useMorphArrow}
				?data-adaptive=${this.state.adaptive}
				?data-visible=${this.isRevealed}
				?aria-hidden=${this.isAriaHidden}>
				<ui-button
					class="scroll-to-button"
					.state.variant=${'solid'}
					.state.tone=${this.state.tone}
					.state.size=${this.state.size}
					.state.circle=${this.useCircle}
					.state.leadicon=${this.resolvedIcon}
					.state.text=${''}
					.state.tooltip=${this.resolvedTooltip}
					.state.tooltipPlacement=${this.resolvedTooltipSide}
					.state.disabled=${this.state.disabled}
					@button:click=${this.handleClick}></ui-button>
			</div>
		`;
	}
	// The pad of arrows, or nothing while the control is one button. It holds only the arrows of its axes.
	padPart() {
		if (!this.hasPad()) {
			return '';
		}
		return this.htmlElement`
			<div class="scroll-to scroll-to-padding"
				data-position=${this.resolvedPosition}
				data-shape=${this.resolvedShape}
				data-cluster=${this.clusterAttr}
				data-axes=${this.padAxes}
				data-size=${this.state.size}
				?data-morph=${this.useMorphArrow}
				?data-visible=${this.isRevealed}
				?aria-hidden=${this.isAriaHidden}>
				${this.topPart}${this.startPart}${this.endPart}${this.bottomPart}
			</div>
		`;
	}
	topPart() {
		if (!this.hasBlockAxis()) {
			return '';
		}
		return this.htmlElement`
			<div class="scroll-to-direction" #dir_top data-direction="top" ?hidden=${this.hideTopDir} ?data-visible=${this.state.showTop}>
				<ui-button
					class="scroll-to-button"
					.state.variant=${'solid'}
					.state.tone=${this.state.tone}
					.state.size=${this.state.size}
					.state.circle=${true}
					.state.leadicon=${this.resolvedIcon}
					.state.text=${''}
					.state.tooltip=${this.labelTop}
					.state.tooltipPlacement=${this.resolvedTooltipSide}
					.state.disabled=${this.state.disabled}
					@button:click=${this.handleGoTop}></ui-button>
			</div>
		`;
	}
	startPart() {
		if (!this.hasInlineAxis()) {
			return '';
		}
		return this.htmlElement`
			<div class="scroll-to-direction" #dir_start data-direction="start" ?hidden=${this.hideStartDir} ?data-visible=${this.state.showStart}>
				<ui-button
					class="scroll-to-button"
					.state.variant=${'solid'}
					.state.tone=${this.state.tone}
					.state.size=${this.state.size}
					.state.circle=${true}
					.state.leadicon=${this.resolvedIcon}
					.state.text=${''}
					.state.tooltip=${this.labelStart}
					.state.tooltipPlacement=${this.resolvedTooltipSide}
					.state.disabled=${this.state.disabled}
					@button:click=${this.handleGoStart}></ui-button>
			</div>
		`;
	}
	endPart() {
		if (!this.hasInlineAxis()) {
			return '';
		}
		return this.htmlElement`
			<div class="scroll-to-direction" #dir_end data-direction="end" ?hidden=${this.hideEndDir} ?data-visible=${this.state.showEnd}>
				<ui-button
					class="scroll-to-button"
					.state.variant=${'solid'}
					.state.tone=${this.state.tone}
					.state.size=${this.state.size}
					.state.circle=${true}
					.state.leadicon=${this.resolvedIcon}
					.state.text=${''}
					.state.tooltip=${this.labelEnd}
					.state.tooltipPlacement=${this.resolvedTooltipSide}
					.state.disabled=${this.state.disabled}
					@button:click=${this.handleGoEnd}></ui-button>
			</div>
		`;
	}
	bottomPart() {
		if (!this.hasBlockAxis()) {
			return '';
		}
		return this.htmlElement`
			<div class="scroll-to-direction" #dir_bottom data-direction="bottom" ?hidden=${this.hideBottomDir} ?data-visible=${this.state.showBottom}>
				<ui-button
					class="scroll-to-button"
					.state.variant=${'solid'}
					.state.tone=${this.state.tone}
					.state.size=${this.state.size}
					.state.circle=${true}
					.state.leadicon=${this.resolvedIcon}
					.state.text=${''}
					.state.tooltip=${this.labelBottom}
					.state.tooltipPlacement=${this.resolvedTooltipSide}
					.state.disabled=${this.state.disabled}
					@button:click=${this.handleGoBottom}></ui-button>
			</div>
		`;
	}
}
/* ── Thin aliases — same logic, fixed direction / adaptive seed ───── */
export class UIScrollToTop extends UIScrollTo {
	static url = import.meta.url;
	static state = {
		direction: 'top',
		adaptive: false,
		text: 'Back to top',
	};
}
export class UIScrollToBottom extends UIScrollTo {
	static url = import.meta.url;
	static state = {
		direction: 'bottom',
		adaptive: false,
		text: 'Go to bottom',
		position: 'bottom-end',
	};
}
export class UIScrollToAdaptive extends UIScrollTo {
	static url = import.meta.url;
	static state = {
		direction: 'top',
		adaptive: true,
		text: 'Scroll',
	};
}
export class UIScrollToLeft extends UIScrollTo {
	static url = import.meta.url;
	static state = {
		direction: 'left',
		adaptive: false,
		text: 'Scroll left',
		position: 'bottom-start',
	};
}
export class UIScrollToRight extends UIScrollTo {
	static url = import.meta.url;
	static state = {
		direction: 'right',
		adaptive: false,
		text: 'Scroll right',
		position: 'bottom-end',
	};
}
export class UIScrollToPadding extends UIScrollTo {
	static url = import.meta.url;
	static state = {
		axes: 'all',
		text: 'Scroll',
	};
}
customElements.define('ui-scroll-to', UIScrollTo);
customElements.define('ui-scroll-to-top', UIScrollToTop);
customElements.define('ui-scroll-to-bottom', UIScrollToBottom);
customElements.define('ui-scroll-to-adaptive', UIScrollToAdaptive);
customElements.define('ui-scroll-to-left', UIScrollToLeft);
customElements.define('ui-scroll-to-right', UIScrollToRight);
customElements.define('ui-scroll-to-padding', UIScrollToPadding);
