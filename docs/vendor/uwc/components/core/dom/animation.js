/*
 * Enter / leave animation helpers — they internalize the reactive-flag + class +
 * `animationend` idiom that components (notification, boot-screen) currently
 * hand-roll, into shared prototype methods. AUTHOR-INVOKED ONLY: the framework never
 * auto-calls them, so a component that doesn't animate pays nothing — no stub call on
 * mount/disconnect, no op eaten. They live on the prototype (shared, like `delegate`),
 * not as per-instance fields.
 *
 * A detached node does not render, and `disconnectedCallback` fires AFTER the element
 * leaves the DOM (Custom Elements spec) — so a VISIBLE leave animation must play while
 * the element is still connected, BEFORE removal. `leave()` sequences that correctly
 * (`animateOut()` then `remove()`); `onDisconnect` is for async cleanup, not a visible
 * exit. For terminal teardown, compose `await this.animateOut(); this.destroy()`.
 *
 * Settling uses `Element.getAnimations()` (Web Animations) rather than manual
 * `animationend` plumbing: it returns the element's running CSS animations AND
 * transitions, each exposing a `.finished` promise. No animation → empty list →
 * resolves immediately (never hangs); an interrupted/cancelled animation rejects,
 * which `allSettled` absorbs (so a re-trigger never strands the await). Exit
 * animations must be FINITE — an infinite one never finishes. A hidden
 * document returns before that wait: its timeline does not advance.
 *
 * Default target is the HOST (`:host(.is-exiting)`). An inner ref is safe too: a
 * `class=` binding is a ClassListSpot that diffs only its own tokens, so the added
 * class survives a patch pass. Only a binding that owns the same token strips it.
 */
import { prefersReducedMotion } from '../environment/mediaQueries.js';
import { isFunction, isString } from '../utilities.js';
import { FLIP_EASE } from './flip.js';
function animationFinished(animation) {
	return animation.finished;
}
function animationToken(token) {
	const trimmed = token.trim();
	const doubleQuoted = trimmed.startsWith('"') && trimmed.endsWith('"');
	const singleQuoted = trimmed.startsWith('\'') && trimmed.endsWith('\'');
	const quoted = trimmed.length >= 2 && (doubleQuoted || singleQuoted);
	if (quoted) {
		return trimmed.slice(1, -1);
	}
	return trimmed;
}
function listedAnimationNames(animationName) {
	const names = new Set();
	if (!isString(animationName) || animationName === '' || animationName === 'none') {
		return names;
	}
	const parts = animationName.split(',');
	const count = parts.length;
	for (let index = 0; index < count; index += 1) {
		const token = animationToken(parts[index]);
		if (token !== '' && token !== 'none') {
			names.add(token);
		}
	}
	return names;
}
function cssAnimationName(animation) {
	const animationName = animation?.animationName;
	if (!isString(animationName) || animationName === '') {
		return '';
	}
	return animationName;
}
/*
	WebKit can keep a finished CSS animation after the class that started it
	is gone. One that fills forwards or both (a component's own enter class;
	the core intros fill backwards) then masks a later transform. A CSS
	animation whose name is no longer in the computed animation-name list is
	stale. Cancelling it changes nothing where the engine already dropped it.
*/
function releaseStaleCssAnimations(element) {
	if (isFunction(element?.getAnimations) !== true) {
		return;
	}
	const listed = listedAnimationNames(globalThis.getComputedStyle(element).animationName);
	const animations = element.getAnimations();
	const count = animations.length;
	for (let index = 0; index < count; index += 1) {
		const animation = animations[index];
		const animationName = cssAnimationName(animation);
		if (animationName === '') {
			continue;
		}
		if (!listed.has(animationName)) {
			animation.cancel();
		}
	}
}
/**
 * Read a layout property to flush pending style changes — this REGISTERS a
 * class-triggered CSS transition synchronously (a `@keyframes` animation is already
 * present), so the subsequent `getAnimations()` sees it. Without the flush a just-
 * triggered transition is invisible and the animation would be skipped entirely.
 * @param {Element} element - The element to flush.
 * @returns {number} The element's offset width (read for its flush side effect).
 */
function forceReflow(element) {
	return element.offsetWidth;
}
/**
 * Resolve once every CSS animation/transition running on `element` has finished (or
 * been cancelled). Resolves immediately when none run, so an `await` never hangs on a
 * non-animating element. A hidden document returns at once, before the reflow.
 * The reflow flush makes both `@keyframes` and just-triggered
 * transitions visible deterministically (no frame-timing dependency).
 * Called as a method, the host is the default target — the same exposure as animateIn.
 * @param {Element} [element] - The element whose animations to await. Defaults to `this`.
 * @returns {Promise<void>}
 */
export async function settleAnimations(element) {
	const target = element ?? this;
	if (target.ownerDocument?.hidden === true) {
		return;
	}
	forceReflow(target);
	const animations = target.getAnimations();
	if (!animations.length) {
		return;
	}
	await Promise.allSettled(animations.map(animationFinished));
}
/**
 * Play an ENTER animation: add `className` (default `is-entering`) to the target
 * (default the host), await the animation/transition, then strip the class.
 * @param {{target?: Element, className?: string}} [options] - `target` element to animate (default host), `className` toggled to drive the CSS.
 * @returns {Promise<void>}
 */
export async function animateIn(options) {
	const target = options?.target ?? this;
	const className = options?.className ?? 'is-entering';
	/* Commit the current computed style as the transition's "from" before the class
	 * change, so a transition fires deterministically regardless of paint timing
	 * (a @keyframes animation is unaffected by this). */
	forceReflow(target);
	target.classList.add(className);
	await settleAnimations(target);
	target.classList.remove(className);
	releaseStaleCssAnimations(target);
}
/**
 * Play a LEAVE animation: add `className` (default `is-exiting`) to the target
 * (default the host) and await it. The class is LEFT in place (the element is on its
 * way out); the caller removes/destroys the element next — see `leave()`.
 * @param {{target?: Element, className?: string}} [options] - `target` element to animate (default host), `className` toggled to drive the CSS.
 * @returns {Promise<void>}
 */
export async function animateOut(options) {
	const target = options?.target ?? this;
	const className = options?.className ?? 'is-exiting';
	/* Commit the current computed style as the transition's "from" before the class
	 * change, so a fade/transition leave fires deterministically regardless of paint
	 * timing (a @keyframes leave is unaffected). */
	forceReflow(target);
	target.classList.add(className);
	await settleAnimations(target);
}
/**
 * Animate the host out, THEN remove it from the DOM — the correct order for a visible
 * exit (a detached node can't animate). Drop-in for `this.remove()` when an exit
 * animation is wanted. For a list child, the parent still drops it from its data on
 * the resolution.
 * @param {{target?: Element, className?: string}} [options] - `target` element to animate (default host), `className` toggled to drive the CSS.
 * @returns {Promise<void>}
 */
export async function leave(options) {
	await this.animateOut(options);
	this.remove();
}
/* ── FLIP morph — "expand outward" surfaces ──────────────────────────
   A surface that grows OUT of a trigger and shrinks back into it. Pure viewport
   math (`getBoundingClientRect` + a WAAPI transform), so it is indifferent to
   shadow/portal boundaries — the trigger can live in a shadow root and the surface
   in a body-side portal; both measure in the same viewport space. It is
   interruptible (reverse/cancel the returned handle) and concurrent-safe (per
   element, unlike a document-global View Transition). The container morphs while a
   separate content layer fades/staggers in over it (the decomposition), so
   the mid-flight scale distortion is masked. An opaque surface has no fade to mask
   it, so it keeps its aspect: one scale on both axes, and a clip trims the side
   that scale lays past the trigger. Reduced-motion collapses the geometry to an
   opacity-only fade. */
// A surface grows out of its trigger in 380 ms and shrinks back into it in 260 ms, on a spring that overshoots a little.
const GROW_MS = 380;
const SHRINK_MS = 260;
const GROW_SPRING = 'cubic-bezier(0.34, 1.3, 0.64, 1)';
/**
 * The inverse transform that maps a surface's final box back onto a trigger box:
 * translate the surface's top-left corner onto the trigger's, then scale it down to
 * the trigger's size. Played to identity, the surface expands trigger → final.
 * @param {DOMRect} fromRect - The trigger's box (FLIP "first").
 * @param {DOMRect} toRect - The surface's natural box (FLIP "last").
 * @returns {string} A CSS transform value (assumes a `top left` transform origin).
 */
function invertToTrigger(fromRect, toRect) {
	const scaleX = toRect.width ? fromRect.width / toRect.width : 1;
	const scaleY = toRect.height ? fromRect.height / toRect.height : 1;
	const shiftX = fromRect.left - toRect.left;
	const shiftY = fromRect.top - toRect.top;
	return `translate(${shiftX}px, ${shiftY}px) scale(${scaleX}, ${scaleY})`;
}
/**
 * The same inverse with one scale on both axes, so text and chips keep their
 * shape. The scale is the larger of the two ratios, so the scaled surface
 * covers the trigger on both axes and the first frame is the trigger's box.
 * The clip cuts what the scaled surface lays past the trigger: its bottom when
 * the width ratio sets the scale, its right side when the height ratio does.
 * @param {DOMRect} fromRect - The trigger's box (FLIP "first").
 * @param {DOMRect} toRect - The surface's natural box (FLIP "last").
 * @returns {{transform: string, cutRight: number, cutBottom: number}} The transform, and the surface's own pixels the clip removes from its right side and from its bottom (the clip applies before the transform scales it).
 */
function invertKeepingAspect(fromRect, toRect) {
	const scaleX = fromRect.width && toRect.width ? fromRect.width / toRect.width : 0;
	const scaleY = fromRect.height && toRect.height ? fromRect.height / toRect.height : 0;
	const byWidth = scaleX >= scaleY;
	const scale = (byWidth ? scaleX : scaleY) || 1;
	const shiftX = fromRect.left - toRect.left;
	const shiftY = fromRect.top - toRect.top;
	return {
		transform: `translate(${shiftX}px, ${shiftY}px) scale(${scale})`,
		cutRight: byWidth ? 0 : Math.max(0, toRect.width - (fromRect.width / scale)),
		cutBottom: byWidth ? Math.max(0, toRect.height - (fromRect.height / scale)) : 0,
	};
}
/**
 * Morph `surface` between its natural rendered box and a collapsed box anchored on
 * `fromRect` (a trigger's `getBoundingClientRect()`). The surface MUST already sit at
 * its final position/size and be visible — it is measured here as the FLIP "last".
 * Forward (default) grows it out of the trigger; `reverse: true` shrinks it back in.
 * Returns the WAAPI Animation: `await .finished`, keep the handle to drive an
 * interruptible open↔close, or `.cancel()` to drop the filled effect and restore the
 * natural box for a fresh re-measure. Reduced-motion → a short opacity-only fade.
 * An opaque surface passes `fade: false`: it stays opaque, and under
 * reduced motion nothing animates. A surface that only changes its box (a
 * maximize) uses morphBetweenBoxes instead, so its content never scales.
 * An opaque surface's content shows the whole way, so it also passes
 * `keepAspect: true`: one scale on both axes, so the first frame covers the
 * trigger, and a clip-path rounded by `clipRadius` (the frame's corner radius)
 * trims what lies past it. A `radiusFrom`/`radiusTo` morph rounds the clip
 * with it. The clip hides anything the surface paints outside its border box,
 * a shadow included. The transform origin rides the keyframes, so it never
 * outlasts the morph.
 * @param {Element} surface - The element to morph (already at its final box).
 * @param {DOMRect} fromRect - The trigger box to grow from / shrink into.
 * @param {{reverse?: boolean, fade?: boolean, keepAspect?: boolean, clipRadius?: string, duration?: number, easing?: string, radiusFrom?: string, radiusTo?: string}} [options] - Morph tuning: `reverse` flips direction (close), `fade` (default true) fades the collapsed end, `keepAspect` scales both axes alike and clips what lies past the trigger, `clipRadius` rounds that clip (default `0px`), `duration` in ms, `easing` curve, and an optional `radiusFrom`/`radiusTo` border-radius morph.
 * @returns {Animation} The running WAAPI animation handle (`.finished`, `.cancel()`, `.reverse()`).
 */
export function flipMorph(surface, fromRect, options = {}) {
	const reverse = options.reverse === true;
	const reduced = prefersReducedMotion();
	const toRect = surface.getBoundingClientRect();
	const collapsed = {};
	const expanded = {};
	if (!reduced) {
		const morphsCorner = options.radiusFrom != null && options.radiusTo != null;
		collapsed.transformOrigin = 'top left';
		expanded.transformOrigin = 'top left';
		if (options.keepAspect === true) {
			const inverse = invertKeepingAspect(fromRect, toRect);
			collapsed.transform = inverse.transform;
			// Both ends carry an inset shape, so the cut and its corner interpolate.
			if (inverse.cutRight > 0 || inverse.cutBottom > 0) {
				const corner = options.clipRadius ?? '0px';
				collapsed.clipPath = `inset(0px ${inverse.cutRight}px ${inverse.cutBottom}px 0px round ${morphsCorner ? options.radiusFrom : corner})`;
				expanded.clipPath = `inset(0px 0px 0px 0px round ${morphsCorner ? options.radiusTo : corner})`;
			}
		} else {
			collapsed.transform = invertToTrigger(fromRect, toRect);
		}
		expanded.transform = 'none';
		if (morphsCorner) {
			collapsed.borderRadius = options.radiusFrom;
			expanded.borderRadius = options.radiusTo;
		}
	}
	if (options.fade !== false) {
		collapsed.opacity = 0;
		expanded.opacity = 1;
	}
	return surface.animate(reverse ? [
		expanded,
		collapsed,
	] : [
		collapsed,
		expanded,
	], {
		duration: reduced ? 120 : (options.duration ?? GROW_MS),
		easing: options.easing ?? GROW_SPRING,
		fill: 'both',
	});
}
/* ── One morph handle ─────────────────────────────────────────────────
   A component keeps the morph of its surface on one handle (morphAnim), so a
   newer morph cancels the one in flight. A morph that lands as the current one
   lets go of the surface: the handle drops, and the held end frame goes with
   it. */
// A cancelled morph's finished rejects: a newer morph or the component took over, so it did not land.
function morphDropped() {
	return false;
}
/*
 * Wait for the morph itself to finish or be cancelled, whatever else the
 * surface runs. A hidden document's timeline does not run, so there a morph
 * lands at once.
 */
async function morphSettled(surface, morph) {
	const settled = morph.finished.catch(morphDropped);
	if (surface.ownerDocument?.hidden === true) {
		return;
	}
	await settled;
}
/**
 * Let go of a morph that is still the current one: the handle drops and the
 * morph's held frame goes with it. A morph a newer one replaced is left alone.
 * `this.dropMorph(this.morphAnim)` lets go of whatever is in flight.
 * @param {Animation|null} morph - The morph to let go of.
 * @returns {boolean} True when it was the current morph.
 */
export function dropMorph(morph) {
	if (!morph || this.morphAnim !== morph) {
		return false;
	}
	this.morphAnim = null;
	morph.cancel();
	return true;
}
/**
 * Keep a morph on the component's one handle until it lands, then let go of
 * it if it is still the current one. A hidden document lands it at once: its
 * timeline does not run.
 * @param {Element} surface - The element the morph moves.
 * @param {Animation} morph - The morph, already playing.
 * @returns {Promise<boolean>} True once it lands as the current morph; false when a newer morph took over.
 */
export async function landMorph(surface, morph) {
	this.morphAnim = morph;
	await morphSettled(surface, morph);
	return this.dropMorph(morph);
}
/* ── Box morph — a surface that moves between two boxes ────────────────
   A window that maximizes, restores or leaves its bar is the same surface in
   another box. The morph changes the surface's own size on the way, so its
   content lays out at its own scale every frame, as under a grip resize:
   nothing it holds grows or shrinks. A translate carries its corner, its
   corner follows the box, and it grows a little slower than it shrinks, on
   the one handle. */
const BOX_GROW_MS = 280;
const BOX_SHRINK_MS = 220;
function boxArea(rect) {
	return rect.width * rect.height;
}
// The corner a surface shows: a ui-surface's frame (frameRadius), or the element's own.
function surfaceCorner(surface) {
	if (isFunction(surface.frameRadius)) {
		return surface.frameRadius();
	}
	return globalThis.getComputedStyle(surface).borderTopLeftRadius;
}
function boxDuration(from, to) {
	return boxArea(to) > boxArea(from) ? BOX_GROW_MS : BOX_SHRINK_MS;
}
// Whether the surface sets its lines top to bottom, so its inline size is its height.
function isVertical(surface) {
	return (/^(?:vertical|sideways)/u).test(globalThis.getComputedStyle(surface).writingMode ?? '');
}
/*
 * One end of a box morph: the border box the surface shows there, its min
 * and max sizes let go so the sheet clamps neither end, and the translate
 * from where the sheet lays a box of that size out to where it shows.
 */
function boxEnd(shown, laid, vertical) {
	return {
		boxSizing: 'border-box',
		inlineSize: `${vertical ? shown.height : shown.width}px`,
		blockSize: `${vertical ? shown.width : shown.height}px`,
		minInlineSize: '0px',
		minBlockSize: '0px',
		maxInlineSize: 'none',
		maxBlockSize: 'none',
		transform: `translate(${shown.left - laid.left}px, ${shown.top - laid.top}px)`,
	};
}
// Both ends, and the corner when the change moves it: the radius, and a clip rounded like it for a frame that paints inside the surface.
function boxFrames(ends) {
	const start = boxEnd(ends.from, ends.laidFrom, ends.vertical);
	const end = boxEnd(ends.to, ends.laidTo, ends.vertical);
	if (ends.cornerFrom !== ends.cornerTo) {
		start.borderRadius = ends.cornerFrom;
		end.borderRadius = ends.cornerTo;
		start.clipPath = `inset(0px round ${ends.cornerFrom})`;
		end.clipPath = `inset(0px round ${ends.cornerTo})`;
	}
	return [
		start,
		end,
	];
}
/*
 * Play a surface from one box into another by its own size. The sheet lays a
 * box of each end's size out where it places the surface (centred, hung or
 * pinned), so each end is read on the paused morph, and the translate makes
 * up the difference. Reduced motion moves nothing.
 */
function playBoxMorph(surface, ends) {
	const timing = {
		duration: boxDuration(ends.from, ends.to),
		easing: FLIP_EASE,
		fill: 'both',
	};
	if (prefersReducedMotion()) {
		return surface.animate([
			{},
			{},
		], {
			...timing,
			duration: 120,
		});
	}
	const laid = {
		...ends,
		vertical: isVertical(surface),
		laidFrom: ends.from,
		laidTo: ends.to,
	};
	const morph = surface.animate(boxFrames(laid), timing);
	morph.pause();
	morph.currentTime = 0;
	laid.laidFrom = surface.getBoundingClientRect();
	morph.currentTime = timing.duration;
	laid.laidTo = surface.getBoundingClientRect();
	morph.effect.setKeyframes(boxFrames(laid));
	morph.currentTime = 0;
	morph.play();
	return morph;
}
function isPixelLength(part) {
	return part.endsWith('px');
}
// The px insets of an inset() clip, top, right, bottom and left, as the shorthand fills them; null for any other clip.
function clipInsets(clipPath) {
	const shape = (/^inset\(([^)]*?)(?: round [^)]*)?\)$/u).exec(clipPath ?? '');
	const parts = shape ? shape[1].trim().split(/\s+/u) : [];
	if (parts.length === 0 || !parts.every(isPixelLength)) {
		return null;
	}
	const values = parts.map(Number.parseFloat);
	const right = values[1] ?? values[0];
	return {
		top: values[0],
		right,
		bottom: values[2] ?? values[0],
		left: values[3] ?? right,
	};
}
/*
 * The box a surface shows while a morph is in flight: its box less what the
 * morph's clip cuts, which getBoundingClientRect leaves out. The clip is in
 * the surface's own px, so it scales with the transform. A toggle back starts
 * from this box, so the surface turns around where it is.
 */
function shownBox(surface) {
	const box = surface.getBoundingClientRect();
	const insets = clipInsets(globalThis.getComputedStyle(surface).clipPath);
	if (!insets || !surface.offsetWidth) {
		return box;
	}
	const scale = box.width / surface.offsetWidth;
	return {
		left: box.left + (insets.left * scale),
		top: box.top + (insets.top * scale),
		width: box.width - ((insets.left + insets.right) * scale),
		height: box.height - ((insets.top + insets.bottom) * scale),
	};
}
// The change first, then the morph from the box the surface showed into the box the change gave it.
function changeThenMorph(host, surface, change) {
	const from = host.morphAnim ? shownBox(surface) : surface.getBoundingClientRect();
	const cornerFrom = surfaceCorner(surface);
	host.dropMorph(host.morphAnim);
	host[change]();
	const morph = playBoxMorph(surface, {
		from,
		to: surface.getBoundingClientRect(),
		cornerFrom,
		cornerTo: surfaceCorner(surface),
	});
	return host.landMorph(surface, morph);
}
// The morph into a box first, from the box the surface shows, then the change once that morph lands as the current one.
async function morphThenChange(host, surface, change, into) {
	const from = host.morphAnim ? shownBox(surface) : surface.getBoundingClientRect();
	const corner = surfaceCorner(surface);
	host.dropMorph(host.morphAnim);
	const morph = playBoxMorph(surface, {
		from,
		to: into,
		cornerFrom: corner,
		cornerTo: corner,
	});
	const landed = await host.landMorph(surface, morph);
	if (landed) {
		host[change]();
	}
	return landed;
}
/**
 * Move a surface between two boxes on the component's one morph handle
 * (`morphAnim`), so a newer morph (another toggle, an open, a close) cancels
 * this one. The component owns the change: its method named by `change` gives
 * the surface its new box from the component's state, and this only moves the
 * surface there. The surface changes its own size on the way, so its content
 * keeps its scale and lays out again each frame, a translate carries its
 * corner, its corner radius morphs when the change gives it another, and it
 * grows in 280 ms and shrinks in 220 ms on the FLIP curve.
 *
 * The change runs first, and the surface morphs from the box it showed, a
 * morph in flight included, into the box the change gave it. With `into`, the
 * surface shrinks into that box first, where it is, and the change runs once
 * the shrink lands as the current morph: a surface in the top layer stays
 * there until it is back over its place in the page (ui-panel's restore).
 * @param {Element} surface - The element that moves.
 * @param {string} change - The name of the component method that gives the surface its new box.
 * @param {DOMRect} [into] - A box to shrink into before the change.
 * @returns {Promise<boolean>} True once the morph lands as the current one; false when a newer morph took over.
 */
export function morphBetweenBoxes(surface, change, into) {
	if (into) {
		return morphThenChange(this, surface, change, into);
	}
	return changeThenMorph(this, surface, change);
}
/* ── Grow from an anchor — a surface that opens out of an element ──────
   A drawer, a popover, a card's window or a tile's detail opens out of the
   box of the element it comes from, and closes back into the last box that
   element drew (AnchorBox). Both run on the one handle, so a newer morph (the
   other way, or a box morph) cancels the one in flight. The host keeps the
   policy: when it grows, what from, its timing, and how it hides once the
   shrink lands. */
// The shrink keeps its collapsed end frame once it lands, so the surface stays out of sight until its host hides it.
async function shrinkLanded(host, surface, morph) {
	host.morphAnim = morph;
	await morphSettled(surface, morph);
	return host.morphAnim === morph ? morph : null;
}
/**
 * Grow a surface out of the box it opens from: the open. The surface already
 * sits at its open box. The morph in flight is cancelled, and the grow lets go
 * of the surface once it lands as the current morph.
 * @param {Element} surface - The element that opens.
 * @param {DOMRect} from - The box it grows out of.
 * @param {object} [options] - flipMorph options. duration and easing default to the grow's 380 ms on the spring.
 * @returns {Promise<boolean>} True once the grow lands as the current morph; false when a newer morph took over.
 */
export function growFrom(surface, from, options) {
	this.dropMorph(this.morphAnim);
	const morph = flipMorph(surface, from, {
		...options,
		duration: options?.duration ?? GROW_MS,
		easing: options?.easing ?? GROW_SPRING,
	});
	return this.landMorph(surface, morph);
}
/**
 * Shrink a surface back into the box it opened from: the close. The morph in
 * flight is cancelled. The shrink holds its collapsed end frame once it lands,
 * so the host hides the surface first and then lets the shrink go
 * (dropMorph).
 * @param {Element} surface - The element that closes.
 * @param {DOMRect} into - The box it shrinks into.
 * @param {object} [options] - flipMorph options. duration and easing default to the shrink's 260 ms on the spring.
 * @returns {Promise<Animation|null>} The shrink once it lands as the current morph, still holding its end frame; null when a newer morph took over.
 */
export function shrinkInto(surface, into, options) {
	this.dropMorph(this.morphAnim);
	const morph = flipMorph(surface, into, {
		...options,
		reverse: true,
		duration: options?.duration ?? SHRINK_MS,
		easing: options?.easing ?? GROW_SPRING,
	});
	return shrinkLanded(this, surface, morph);
}
