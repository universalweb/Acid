/*
	anchor.js — a tiny, dependency-free placement engine for floating UI (menus,
	popovers, tooltips, context-menus). Pure function: given an anchor rect and the
	floating element's size, it returns VIEWPORT coordinates plus the resolved
	placement. Viewport coords work for BOTH a top-layer popover (position: fixed)
	and an overlay-relative surface (caller subtracts the overlay origin).
	It does the two things naive anchoring gets wrong, plus one opt-in:
	  • FLIP — if the requested side overflows the viewport AND the opposite side
	    fits, flip to it (never flip into a second overflow — keep the request).
	  • SHIFT — clamp the cross-axis so the floating box stays within `padding` of
	    the viewport edges.
	  • fallbackAxis (default false) — if neither the request nor its opposite
	    fits, try the two orthogonal sides (vertical request → right then left;
	    horizontal → bottom then top) and take the first that fits. If none fit,
	    keep the request (shift-clamped). The menu family leaves this off.
	  • fits — whether the side taken fits. False when no side fit and the
	    request was kept, so a caller can open the box over its anchor instead
	    (computeInPlace).
	Placement = `<side>-<align>` where side ∈ top|bottom|left|right and
	align ∈ start|center|end (default `bottom-start`).
	computeInPlace is the second placement: a box that opens OVER its anchor keeps
	the anchor's top-left and shifts back inside the padded viewport on any edge
	it would cross, so a card near the bottom opens upward over the visible area.
	anchorArrow is where an arrow on a placed box points at its anchor: along the
	edge that faces the anchor, at the anchor's centre, clear of the corners.
	Not a full Floating-UI. Measure the floating element only AFTER
	it is visible, and cap its max size in CSS so the measured height is the real
	one (otherwise the flip math reasons about the wrong height).
*/
const OPPOSITE = {
	top: 'bottom',
	bottom: 'top',
	left: 'right',
	right: 'left',
};
const ORTHOGONAL = {
	top: ['right', 'left'],
	bottom: ['right', 'left'],
	left: ['bottom', 'top'],
	right: ['bottom', 'top'],
};
function clamp(value, min, max) {
	// Floating bigger than the available span → pin to the start padding rather
	// than producing a negative/inverted range.
	if (max < min) {
		return min;
	}
	return Math.min(Math.max(value, min), max);
}
/*
 * The room on `side` of the anchor along that side's main axis, inside the
 * padded viewport: the height a box above or below it may take, the width a
 * box beside it may take. An unknown side has unbounded room. Positional, so
 * computeAnchor allocates nothing to ask the flip question twice.
 */
function sideRoom(side, anchor, offset, padding, viewportWidth, viewportHeight) {
	switch (side) {
		case 'bottom': {
			return viewportHeight - padding - anchor.bottom - offset;
		}
		case 'top': {
			return anchor.top - offset - padding;
		}
		case 'right': {
			return viewportWidth - padding - anchor.right - offset;
		}
		case 'left': {
			return anchor.left - offset - padding;
		}
		default: {
			return Number.POSITIVE_INFINITY;
		}
	}
}
/*
 * Whether the floating box fits on `candidate` side of the anchor within the
 * padded viewport: its span on that side's main axis is within the room.
 */
function fitsOn(candidate, anchor, floating, offset, padding, viewportWidth, viewportHeight) {
	const room = sideRoom(candidate, anchor, offset, padding, viewportWidth, viewportHeight);
	if (room === Number.POSITIVE_INFINITY) {
		return true;
	}
	const span = candidate === 'left' || candidate === 'right' ? floating.width : floating.height;
	return span <= room;
}
/**
 * The room a floating box has on one side of its anchor, along that side's
 * main axis, inside the padded viewport: the height above or below the
 * anchor, the width beside it. computeAnchor flips on the same numbers. A
 * surface taller than the room on both sides caps its height to the larger one
 * (ui-popover).
 * @param {string} side - top, bottom, left or right. Any other side has unbounded room.
 * @param {{top:number,left:number,bottom:number,right:number}} anchor - The anchor's viewport rect.
 * @param {object} [options] - offset, padding, viewportWidth and viewportHeight, read as computeAnchor reads them.
 * @returns {number} The room in px; negative when the anchor sits past that edge.
 */
export function roomOn(side, anchor, options = {}) {
	const viewportWidth = options.viewportWidth ?? globalThis.innerWidth ?? 0;
	const viewportHeight = options.viewportHeight ?? globalThis.innerHeight ?? 0;
	return sideRoom(side, anchor, options.offset ?? 8, options.padding ?? 8, viewportWidth, viewportHeight);
}
/*
 * First orthogonal side that fits, else the original `side`. First-class so
 * computeAnchor does not allocate a searcher per call.
 */
function pickFallbackSide(side, anchor, floating, offset, padding, viewportWidth, viewportHeight) {
	const candidates = ORTHOGONAL[side];
	if (!candidates) {
		return side;
	}
	const candidateCount = candidates.length;
	for (let index = 0; index < candidateCount; index += 1) {
		const candidate = candidates[index];
		if (fitsOn(candidate, anchor, floating, offset, padding, viewportWidth, viewportHeight)) {
			return candidate;
		}
	}
	return side;
}
/**
 * Viewport coords + resolved placement for a floating box next to an anchor.
 * @param {{top:number,left:number,bottom:number,right:number,width:number,height:number}} anchor
 * The anchor's viewport rect (e.g. trigger.getBoundingClientRect()).
 * @param {{width:number,height:number}} floating - The floating element's measured size.
 * @param {object} [options] - Placement knobs. Omit any key for its default.
 * @param {string} [options.placement='bottom-start'] - `<side>-<align>`.
 * @param {number} [options.offset=8] - Gap between anchor and floating, main axis.
 * @param {number} [options.crossOffset=0] - Shift toward the start edge on the cross axis, before the viewport clamp. A submenu uses the panel's padding so its first row lines up with the parent row.
 * @param {number} [options.padding=8] - Min distance kept from viewport edges.
 * @param {boolean} [options.flip=true] - Flip to the opposite side when it fits.
 * @param {boolean} [options.fallbackAxis=false] - Orthogonal search after flip fails.
 * @param {boolean} [options.shift=true] - Clamp the cross-axis inside padding.
 * @param {number} [options.viewportWidth] - Override `globalThis.innerWidth`.
 * @param {number} [options.viewportHeight] - Override `globalThis.innerHeight`.
 * @returns {{top:number,left:number,placement:string,fits:boolean}} Viewport coords, the resolved placement, and whether its side fits: false when no side fit and the request was kept.
 */
export function computeAnchor(anchor, floating, options = {}) {
	const offset = options.offset ?? 8;
	const padding = options.padding ?? 8;
	const viewportWidth = options.viewportWidth ?? globalThis.innerWidth ?? 0;
	const viewportHeight = options.viewportHeight ?? globalThis.innerHeight ?? 0;
	const parts = String(options.placement ?? 'bottom-start').split('-');
	let side = parts[0];
	const align = parts[1] ?? 'start';
	const requested = side;
	const requestedFits = fitsOn(requested, anchor, floating, offset, padding, viewportWidth, viewportHeight);
	let oppositeFits = false;
	if (!requestedFits) {
		oppositeFits = fitsOn(OPPOSITE[requested], anchor, floating, offset, padding, viewportWidth, viewportHeight);
	}
	let fits = requestedFits;
	// Flip ONLY when the request overflows and the opposite genuinely fits.
	if ((options.flip ?? true) && !requestedFits && oppositeFits) {
		side = OPPOSITE[requested];
		fits = true;
	}
	// Orthogonal search is opt-in: off by default, so menu, context-menu and nav-section stay request-or-opposite only.
	if (options.fallbackAxis === true && !requestedFits && !oppositeFits) {
		side = pickFallbackSide(requested, anchor, floating, offset, padding, viewportWidth, viewportHeight);
		fits = side !== requested;
	}
	const vertical = side === 'top' || side === 'bottom';
	let topPosition;
	let left;
	if (vertical) {
		topPosition = side === 'bottom' ? anchor.bottom + offset : anchor.top - offset - floating.height;
		if (align === 'end') {
			left = anchor.right - floating.width;
		} else if (align === 'center') {
			left = anchor.left + ((anchor.width - floating.width) / 2);
		} else {
			left = anchor.left;
		}
	} else {
		left = side === 'right' ? anchor.right + offset : anchor.left - offset - floating.width;
		if (align === 'end') {
			topPosition = anchor.bottom - floating.height;
		} else if (align === 'center') {
			topPosition = anchor.top + ((anchor.height - floating.height) / 2);
		} else {
			topPosition = anchor.top;
		}
	}
	const crossOffset = options.crossOffset ?? 0;
	if (crossOffset) {
		if (vertical) {
			if (align === 'end') {
				left += crossOffset;
			} else if (align !== 'center') {
				left -= crossOffset;
			}
		} else if (align === 'end') {
			topPosition += crossOffset;
		} else if (align !== 'center') {
			topPosition -= crossOffset;
		}
	}
	if (options.shift ?? true) {
		if (vertical) {
			left = clamp(left, padding, viewportWidth - floating.width - padding);
		} else {
			topPosition = clamp(topPosition, padding, viewportHeight - floating.height - padding);
		}
	}
	return {
		top: topPosition,
		left,
		placement: `${side}-${align}`,
		fits,
	};
}
/**
 * Viewport coords for a box that opens over its anchor: the anchor's top-left,
 * shifted back inside `padding` of the viewport on any edge the box would
 * cross. A box larger than the padded viewport pins to the start padding.
 * @param {{top:number,left:number}} anchor - The anchor's viewport rect.
 * @param {{width:number,height:number}} floating - The floating element's measured size.
 * @param {object} [options] - Omit any key for its default.
 * @param {number} [options.padding=8] - Min distance kept from viewport edges.
 * @param {number} [options.viewportWidth] - Override `globalThis.innerWidth`.
 * @param {number} [options.viewportHeight] - Override `globalThis.innerHeight`.
 * @returns {{top:number,left:number,placement:string}} Viewport coords, placement `in-place`.
 */
export function computeInPlace(anchor, floating, options = {}) {
	const padding = options.padding ?? 8;
	const viewportWidth = options.viewportWidth ?? globalThis.innerWidth ?? 0;
	const viewportHeight = options.viewportHeight ?? globalThis.innerHeight ?? 0;
	return {
		top: clamp(anchor.top, padding, viewportHeight - floating.height - padding),
		left: clamp(anchor.left, padding, viewportWidth - floating.width - padding),
		placement: 'in-place',
	};
}
/**
 * Where an arrow on a placed box points at its anchor: the distance along the
 * edge that faces the anchor, from that edge's top (a box beside the anchor)
 * or its left (a box above or below), to the anchor's centre. It stays `inset`
 * inside each end, so the arrow clears the box's corners when the box is
 * shifted past the anchor. A box opened over its anchor has no facing edge.
 * @param {{top:number,left:number,width:number,height:number}} anchor - The anchor's viewport rect.
 * @param {{width:number,height:number}} floating - The placed box's size.
 * @param {{top:number,left:number,placement:string}} placed - What computeAnchor or computeInPlace returned.
 * @param {number} [inset=0] - Room kept from each end of the edge, in px.
 * @returns {number|null} The offset in px, or null for a box with no facing edge.
 */
export function anchorArrow(anchor, floating, placed, inset = 0) {
	const side = String(placed?.placement ?? '').split('-')[0];
	if (side === 'left' || side === 'right') {
		return clamp(anchor.top + (anchor.height / 2) - placed.top, inset, floating.height - inset);
	}
	if (side === 'top' || side === 'bottom') {
		return clamp(anchor.left + (anchor.width / 2) - placed.left, inset, floating.width - inset);
	}
	return null;
}
/**
 * Write viewport coords onto a top-layer / `position: fixed` surface.
 * @param {HTMLElement} surface - Floating panel.
 * @param {{top:number,left:number,placement:string}} placed - computeAnchor result.
 * @returns {{top:number,left:number,placement:string}} The same `placed` object.
 */
export function applyAnchor(surface, placed) {
	surface.style.top = `${placed.top}px`;
	surface.style.left = `${placed.left}px`;
	surface.dataset.placement = placed.placement;
	return placed;
}
/**
 * Measure trigger + surface, then pin the surface with computeAnchor.
 * Shared popover-position helper — menu / dropdowns / hover-card call this
 * (or applyAnchor after their own measure). Not a positioning class.
 * @param {HTMLElement} surface - Floating panel (must be visible / measurable).
 * @param {Element} trigger - Anchor element.
 * @param {object} [options] - computeAnchor knobs plus `matchWidth`.
 * @param {boolean} [options.matchWidth] - Floor the panel to the trigger width.
 * @returns {{top:number,left:number,placement:string}|null} Placed coords, or null.
 */
export function positionOverlay(surface, trigger, options = {}) {
	if (!surface || !trigger) {
		return null;
	}
	const triggerBox = trigger.getBoundingClientRect();
	if (options.matchWidth) {
		surface.style.minInlineSize = `${triggerBox.width}px`;
	}
	const placed = computeAnchor(triggerBox, {
		width: surface.offsetWidth,
		height: surface.offsetHeight,
	}, options);
	return applyAnchor(surface, placed);
}
/**
 * True when the trigger has a laid-out box. A 0×0 / origin box is the
 * ifThen-mount flash: the popover would pin to viewport 0,0 for one frame.
 * @param {Element|null|undefined} trigger - Anchor element.
 * @returns {boolean} Whether getBoundingClientRect reports a real size.
 */
export function triggerBoxReady(trigger) {
	if (!trigger || typeof trigger.getBoundingClientRect !== 'function') {
		return false;
	}
	const box = trigger.getBoundingClientRect();
	return box.width > 0 && box.height > 0;
}
/**
 * Hide a popover surface before showPopover so the UA default origin (0,0)
 * cannot paint. positionOverlayWhenReady reveals after a real place.
 * @param {HTMLElement|null|undefined} surface - Floating panel.
 */
export function hideOverlay(surface) {
	if (!surface?.style) {
		return;
	}
	/*
	 * Cloak is only for the pre-show 0,0 flash. An already-open popover is
	 * placed — hiding it again (typeahead openList, syncOpen while open)
	 * drops the list because handleToggle / positionPanel do not re-run.
	 */
	if (typeof surface.matches === 'function' && surface.matches(':popover-open')) {
		return;
	}
	surface.style.visibility = 'hidden';
}
const pendingPlace = [];
function flushPendingPlace() {
	const queue = pendingPlace.splice(0, pendingPlace.length);
	const queueCount = queue.length;
	let reschedule = false;
	for (let index = 0; index < queueCount; index++) {
		const entry = queue[index];
		const surface = entry.surface;
		if (surface && triggerBoxReady(entry.trigger)) {
			const placed = positionOverlay(surface, entry.trigger, entry.options);
			if (placed && surface.style) {
				surface.style.visibility = '';
			}
			continue;
		}
		if (surface && entry.retried !== true) {
			entry.retried = true;
			pendingPlace.push(entry);
			reschedule = true;
		}
	}
	if (reschedule) {
		globalThis.requestAnimationFrame(flushPendingPlace);
	}
}
/**
 * Pin a popover after the trigger has a real box. Hides the surface until then
 * so a native popover cannot paint at viewport 0,0. Uncloaks only after a
 * successful place. One extra rAF if the trigger is still 0×0 — no poll.
 * @param {HTMLElement} surface - Floating panel.
 * @param {Element} trigger - Anchor element.
 * @param {object} [options] - positionOverlay knobs.
 * @returns {{top:number,left:number,placement:string}|null} Placed coords, or null when deferred.
 */
export function positionOverlayWhenReady(surface, trigger, options = {}) {
	if (!surface || !trigger) {
		return null;
	}
	if (triggerBoxReady(trigger)) {
		const placed = positionOverlay(surface, trigger, options);
		surface.style.visibility = '';
		return placed;
	}
	surface.style.visibility = 'hidden';
	if (pendingPlace.push({
		surface,
		trigger,
		options,
	}) === 1) {
		globalThis.requestAnimationFrame(flushPendingPlace);
	}
	return null;
}
