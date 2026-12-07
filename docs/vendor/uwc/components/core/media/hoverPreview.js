/*
 * HoverPreview — when a hover or a keyboard focus starts a preview, and when
 * leaving ends it. Not a custom element.
 *
 * A mouse or a pen resting on the owner, or focus that arrives from the
 * keyboard, waits the owner's previewDelay() in milliseconds and then calls
 * its startPreview(). Leaving, or focus moving out, calls stopPreview(). A
 * touch never hovers, and reduced motion never previews. state.previewIntent
 * is true while the wait runs and state.previewing while a preview plays, so a
 * sheet can show both. The owner keeps the engine in this.hoverPreview and
 * forwards pointerenter, pointerleave, focusin and focusout to enter(),
 * leave(), focus() and blur(). Members: ui-video-player (hoverPlay),
 * ui-hover-video-player.
 */
import { prefersReducedMotion } from '../environment/mediaQueries.js';
import { pointerHovers } from '../gestures/pointerHover.js';
// The wait is over: the owner's engine starts the preview.
function beginOnTimer(component) {
	component.hoverPreview?.begin();
}
export class HoverPreview {
	timer = null;
	constructor(owner) {
		this.owner = owner;
	}
	/**
	 * A preview engine for one owner.
	 * @param {object} owner - The component that plays the preview.
	 * @returns {HoverPreview} The engine.
	 */
	static create(owner) {
		return new HoverPreview(owner);
	}
	enter(domEvent) {
		if (pointerHovers(domEvent)) {
			this.arm();
		}
	}
	focus(domEvent) {
		if (domEvent?.target?.matches?.(':focus-visible')) {
			this.arm();
		}
	}
	// Focus moving to a control inside the owner keeps the preview.
	blur(domEvent) {
		const next = domEvent?.relatedTarget;
		if (next && domEvent.currentTarget?.contains?.(next)) {
			return;
		}
		this.leave();
	}
	arm() {
		const owner = this.owner;
		if (prefersReducedMotion() || owner.state.previewing || owner.state.previewIntent) {
			return;
		}
		owner.state.previewIntent = true;
		this.timer ??= owner.createTimeout(beginOnTimer, 0);
		this.timer.run(beginOnTimer, Math.max(0, Number(owner.previewDelay()) || 0));
	}
	begin() {
		const owner = this.owner;
		if (!owner.state.previewIntent) {
			return;
		}
		owner.assignState({
			previewIntent: false,
			previewing: true,
		});
		owner.startPreview();
	}
	leave() {
		const owner = this.owner;
		this.timer?.clear();
		const playing = owner.state.previewing;
		owner.assignState({
			previewIntent: false,
			previewing: false,
		});
		if (playing) {
			owner.stopPreview();
		}
	}
}
