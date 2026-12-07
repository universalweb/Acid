/**
 * <i0-component name="cursor-follower" tag="ui-cursor-follower" version="1.2.4">
 *
 * NAME: cursor-follower
 * TAG: ui-cursor-follower
 * VERSION: 1.2.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-cursor-follower — a ring that trails the pointer inside its scope.
 * It grows over a control and shrinks while pressed. A label sits
 * beside the ring. cursor virtual hides the system cursor in the scope
 * and draws one on the pointer. Off on touch, on a coarse pointer and
 * in forced colours.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-surface data-direction="column" data-gap="md" .state.padding=${'lg'}>
 *   <ui-cursor-follower></ui-cursor-follower>
 *   <p>The ring follows the pointer while it is over this surface.</p>
 * </ui-surface>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // The scope is the ui-surface the follower sits in.
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-parallax
 * ui-hover-card
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { dropUnsub, WebComponent } from 'uwc';
import { computeAnchor } from 'uwc/core/dom/anchor.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import {
	cursorAllowed, followPoint, hideCursor, interactiveTarget, placeAt, topLayerIn, trackPointer,
} from 'uwc/core/gestures/pointerTrack.js';
/* Closer than this, in pixels, the ring has arrived and asks for no frame. */
const SETTLED_PX = 0.1;
/* The pill's room from the ring, and from the viewport's edges, in pixels. */
const LABEL_GAP = 8;
const LABEL_EDGE = 12;
/* The share of the way to a new place the pill covers per 60Hz frame, when it flips or the ring grows. */
const LABEL_EASE = 0.3;
const LABEL_SIDES = new Set([
	'top',
	'bottom',
	'left',
	'right',
]);
const LABEL_ALIGNS = new Set([
	'start',
	'center',
	'end',
]);
/*
 * ui-cursor-follower — a ring that trails the pointer inside its scope. Over
 * a control it grows, and pressed it shrinks. Its label, a pill of words,
 * sits beside the ring and never under the pointer: over an element with
 * data-cursor-text it shows that text, elsewhere the follower's own label.
 * cursor 'virtual' hides the system cursor in the scope and draws one on the
 * pointer, a dot or the element in its cursor slot, ahead of the ring. The
 * ring is a popover="manual" element: the top layer places it against the
 * viewport whatever its ancestors set (transform, filter, contain). The
 * shared pointer feed (core/gestures/pointerTrack.js) times every frame and
 * moves it, so a resting pointer costs nothing.
 */
export class UICursorFollower extends WebComponent {
	static url = import.meta.url;
	static styles = {
		cursorFollower: './index.css',
	};
	static state = {
		// parent: the element the follower sits in. document: the whole window.
		scope: 'parent',
		// The share of the way to the pointer covered per 60Hz frame. 1 sticks to it.
		ease: 0.18,
		// '' or difference: the ring inverts what it passes over.
		blend: '',
		disabled: false,
		/*
		 * Words the label shows anywhere in the scope. A target's data-cursor-text
		 * wins over them. Empty shows the label only over such a target.
		 */
		label: '',
		/*
		 * Where the label sits beside the ring, in a tooltip's words: a side (right,
		 * left, top or bottom) and an align (center, start or end). Like a tooltip
		 * it flips to the other side and slides along it to stay on screen. It
		 * never covers the ring, so it never sits under the pointer.
		 */
		labelPlacement: 'right-center',
		/*
		 * system: the system cursor shows and the ring trails it. virtual: the
		 * system cursor hides in the scope and the follower draws one on the
		 * pointer, a dot or the element in its cursor slot, and the ring trails
		 * that. A text field keeps its caret, and a surface in the top layer
		 * keeps the system cursor.
		 */
		cursor: 'system',
		// Written by the follower. A page does not bind them.
		active: false,
		hover: false,
		pressed: false,
		text: '',
		// The side the label took, after any flip.
		labelSide: 'right',
		// The drawn cursor shows: virtual, and the system cursor is hidden under the pointer.
		drawn: false,
	};
	// The trail point is plain data read each frame and never rendered.
	pointerSubscription = null;
	trail = {
		x: 0,
		y: 0,
	};
	snapTrail = true;
	allowed = false;
	reducedMotion = false;
	// The ring's resting radius and its hover scale, read on each entry, for the label's anchor.
	ringRadius = 0;
	hoverScale = 1;
	// The label's measured words and its eased offset from the trail point. null snaps the next placement.
	labelText = null;
	labelWidth = 0;
	labelHeight = 0;
	labelAt = null;
	// Gives the system cursor back to the scope (cursor virtual), or null.
	cursorRelease = null;
	// The element under the pointer at the last look, and whether it shows no system cursor.
	cursorTarget = null;
	systemCursorHidden = false;
	onConnect() {
		super.onConnect();
		this.assignState({
			active: false,
			hover: false,
			pressed: false,
			text: '',
			drawn: false,
		});
		this.syncTracking();
		this.observe('disabled', this.syncTracking);
		this.observe('cursor', this.syncCursorHold);
	}
	onDisconnect() {
		// gestureUnsubs already unsubscribed the feed.
		this.pointerSubscription = null;
		this.snapTrail = true;
		this.syncCursorHold();
	}
	syncTracking() {
		if (this.state.disabled) {
			this.stopTracking();
			return;
		}
		if (this.pointerSubscription) {
			return;
		}
		this.pointerSubscription = trackPointer(this, this.onPointerFrame);
		(this.gestureUnsubs ??= new Set()).add(this.pointerSubscription);
	}
	stopTracking() {
		dropUnsub(this.gestureUnsubs, this.pointerSubscription);
		this.pointerSubscription = null;
		this.setActive(false);
		this.syncCursorHold();
	}
	scopeElement() {
		return this.parentElement ?? this.getRootNode()?.host ?? null;
	}
	/*
	 * A virtual cursor takes the system cursor off the scope while it can be
	 * drawn there: following, on a device that allows it. The hold outlasts a
	 * visit, so the scope's styles are not redone each time the pointer
	 * crosses its edge.
	 */
	syncCursorHold() {
		const hold = this.state.cursor === 'virtual' && this.allowed && this.pointerSubscription !== null;
		if (hold === (this.cursorRelease !== null)) {
			return;
		}
		if (!hold) {
			this.cursorRelease();
			this.cursorRelease = null;
			return;
		}
		const scope = this.state.scope === 'document' ? this.ownerDocument.documentElement : this.scopeElement();
		if (scope) {
			this.cursorRelease = hideCursor(scope);
		}
	}
	// Whether the element under the pointer shows no system cursor, so the drawn one stands in. Read once per element.
	cursorHiddenAt(hit) {
		if (hit !== this.cursorTarget) {
			this.cursorTarget = hit;
			this.systemCursorHidden = hit instanceof Element && getComputedStyle(hit).cursor === 'none';
		}
		return this.systemCursorHidden;
	}
	inScope(path) {
		if (this.state.scope === 'document') {
			return true;
		}
		const scope = this.scopeElement();
		return scope !== null && path.includes(scope);
	}
	/**
	 * One frame of the feed: read what the pointer is over when it moved,
	 * then move the ring a step along its trail.
	 * @param {object} frame - The feed's shared frame record.
	 * @returns {boolean} True while the ring has not reached the pointer.
	 */
	onPointerFrame(frame) {
		if (frame.moved) {
			this.readPointer(frame);
		}
		const ring = this.refs.ring;
		if (!this.state.active || !ring) {
			return false;
		}
		let trailMoving = false;
		if (this.snapTrail) {
			this.snapTrail = false;
			this.trail.x = frame.x;
			this.trail.y = frame.y;
		} else {
			const ease = this.reducedMotion ? 1 : this.state.ease;
			trailMoving = followPoint(this.trail, frame.x, frame.y, ease, frame.deltaMs, SETTLED_PX);
		}
		placeAt(ring, this.trail.x, this.trail.y);
		// The drawn cursor is on the pointer itself, ahead of the trail point it sits from, and stays there while it fades.
		const pointer = this.pointerBox();
		if (pointer) {
			placeAt(pointer, frame.x - this.trail.x, frame.y - this.trail.y);
		}
		return this.placeLabel(frame.deltaMs) || trailMoving;
	}
	// The placement as the tooltip engine reads it; one it cannot read is the default.
	labelPlacementToken() {
		const parts = String(this.state.labelPlacement).split('-');
		if (LABEL_SIDES.has(parts[0]) && LABEL_ALIGNS.has(parts[1] ?? 'center')) {
			return `${parts[0]}-${parts[1] ?? 'center'}`;
		}
		return 'right-center';
	}
	/**
	 * Put the label beside the ring, on its placement's side, flipped and slid
	 * along it to stay inside the viewport, as a tooltip is. The label sits on
	 * the trail point, the popover's origin, so its offset changes only when the
	 * ring grows or a screen edge turns it, and it eases there.
	 * @param {number} deltaMs - Time since the last frame.
	 * @returns {boolean} True while the label has not reached its place.
	 */
	placeLabel(deltaMs) {
		const label = this.refs.label;
		const text = this.state.text;
		if (!label || text === '') {
			this.labelAt = null;
			return false;
		}
		// The words land on the next render. Measure them once they are there.
		if (this.labelText !== text) {
			if (label.textContent !== text) {
				return true;
			}
			this.labelText = text;
			this.labelWidth = label.offsetWidth;
			this.labelHeight = label.offsetHeight;
		}
		this.ringRadius ||= (this.refs.face?.offsetWidth ?? 0) / 2;
		const radius = this.ringRadius * (this.state.hover ? this.hoverScale : 1);
		const placed = computeAnchor({
			left: this.trail.x - radius,
			right: this.trail.x + radius,
			top: this.trail.y - radius,
			bottom: this.trail.y + radius,
			width: radius * 2,
			height: radius * 2,
		}, {
			width: this.labelWidth,
			height: this.labelHeight,
		}, {
			placement: this.labelPlacementToken(),
			offset: LABEL_GAP,
			padding: LABEL_EDGE,
			fallbackAxis: true,
			viewportWidth: globalThis.innerWidth,
			viewportHeight: globalThis.innerHeight,
		});
		this.writeChanged('labelSide', placed.placement.split('-')[0]);
		const targetX = placed.left - this.trail.x;
		const targetY = placed.top - this.trail.y;
		// A label that has just shown takes its place at once, then eases to a new one.
		let moving = false;
		if (this.labelAt === null) {
			this.labelAt = {
				x: targetX,
				y: targetY,
			};
		} else {
			const ease = this.reducedMotion ? 1 : LABEL_EASE;
			moving = followPoint(this.labelAt, targetX, targetY, ease, deltaMs, SETTLED_PX);
		}
		placeAt(label, this.labelAt.x, this.labelAt.y);
		return moving;
	}
	readPointer(frame) {
		const inside = frame.inside && frame.pointerType !== 'touch' && this.inScope(frame.path) && topLayerIn(frame.path) === null;
		if (inside && !this.state.active) {
			// Entering. The device and the motion setting can change between visits.
			this.allowed = cursorAllowed();
			this.reducedMotion = prefersReducedMotion();
			this.snapTrail = true;
			this.labelAt = null;
			this.cursorTarget = null;
			this.readRing();
			this.syncCursorHold();
		}
		const active = inside && this.allowed;
		this.setActive(active);
		if (!active) {
			return;
		}
		const target = interactiveTarget(frame.path);
		this.writeChanged('hover', target !== null);
		this.writeChanged('text', target?.getAttribute('data-cursor-text') ?? this.state.label);
		this.writeChanged('pressed', frame.pressed);
		this.writeChanged('drawn', this.state.cursor === 'virtual' && this.cursorHiddenAt(frame.path[0]));
	}
	// The sheet owns the ring's size and its hover scale. The radius is read once the ring shows.
	readRing() {
		this.ringRadius = 0;
		const ring = this.refs.ring;
		this.hoverScale = ring ? Number.parseFloat(getComputedStyle(ring).getPropertyValue('--cursor-follower-hover-scale')) || 1 : 1;
	}
	writeChanged(key, value) {
		if (this.state[key] !== value) {
			this.state[key] = value;
		}
	}
	setActive(active) {
		if (this.state.active === active) {
			return;
		}
		if (active) {
			this.state.active = true;
			this.showSurfacePopover(this.refs.ring);
			return;
		}
		this.assignState({
			active: false,
			hover: false,
			pressed: false,
			text: '',
			drawn: false,
		});
		this.hideSurfacePopover(this.refs.ring);
	}
	// The drawn cursor, and the slot for a cursor of the author's own, are in the DOM only while the cursor is virtual.
	pointerPart() {
		if (this.state.cursor !== 'virtual') {
			return '';
		}
		return this.htmlElement`
			<span class="cursor-follower-pointer" #pointer>
				<span class="cursor-follower-cursor"><slot name="cursor"><span class="cursor-follower-dot"></span></slot></span>
			</span>
		`;
	}
	// The drawn cursor, or null while it is out of the DOM: a part keeps its last ref, and a frame can come before the part is rendered.
	pointerBox() {
		return this.state.cursor === 'virtual' ? this.refs.pointer ?? null : null;
	}
	render() {
		this.html`
			<div class="cursor-follower" #ring popover="manual" aria-hidden="true"
				data-blend=${this.state.blend}
				?data-hover=${this.state.hover}
				?data-pressed=${this.state.pressed}
				?data-text=${this.state.text !== ''}
				?data-drawn=${this.state.drawn}>
				<span class="cursor-follower-ring" #face></span>
				${this.pointerPart}
				<span class="cursor-follower-label" #label data-side=${this.state.labelSide}>${this.state.text}</span>
			</div>
		`;
	}
}
customElements.define('ui-cursor-follower', UICursorFollower);
