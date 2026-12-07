/**
 * <i0-component name="arrow-button" tag="ui-arrow-button" version="1.1.5">
 *
 * NAME: arrow-button
 * TAG: ui-arrow-button
 * VERSION: 1.1.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-arrow-button — steps back or forward, and the chevron leans,
 * presses in, and hops while the disc stays still. A press sends
 * arrow-button:step; launch() plays the same answer for a step made
 * another way. Everything else is ui-icon-button.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-arrow-button .state.direction=${'start'} .state.tooltip=${'Previous'}
 *     @arrow-button:step=${this.handlePrevious}></ui-arrow-button>
 *   <ui-arrow-button .state.direction=${'end'} .state.tooltip=${'Next'}
 *     @arrow-button:step=${this.handleNext}></ui-arrow-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIArrowButton } from './index.js';
 *   const next = new UIArrowButton({ direction: 'end', tooltip: 'Next' });
 *   next.addEventListener('arrow-button:step', (domEvent) => {
 *     console.log(domEvent.detail.data.direction);
 *   });
 *   document.body.append(next);
 *   // A step made by a key or a timer: the button answers it too.
 *   next.launch();
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * arrow-button:step
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-icon-button
 * ui-scroll-area
 * ui-video-short
 * ui-media-stage
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { composeAria } from 'uwc';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import { IconButtonBase } from 'uwc/icon-button/index.js';
/*
 * The chevron each direction shows, and the name the button takes when it has
 * no tooltip. start and end follow the writing direction: the sheet turns
 * their chevron where the text runs right to left.
 */
const DIRECTIONS = {
	up: {
		icon: 'chevron-up',
		label: 'Up',
	},
	down: {
		icon: 'chevron-down',
		label: 'Down',
	},
	start: {
		icon: 'chevron-left',
		label: 'Previous',
	},
	end: {
		icon: 'chevron-right',
		label: 'Next',
	},
};
// The hop a step gives the chevron, along the way it steps, and the ring the button sends out.
const HOP_REACH = '0.3125rem';
const HOP_MS = 440;
const HOP_OUT_EASE = 'cubic-bezier(0.3, 0, 0.4, 1)';
const HOP_BACK_EASE = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const RING_MS = 560;
const RING_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const RING_REACH = '0.875rem';
/**
 * Routes an arrow's step to an owner that steps both ways: start calls its
 * handlePrev, anything else its handleNext. The event stops at the owner,
 * which reports the step in its own words.
 * @param {object} owner - The component the arrows drive: handlePrev and handleNext.
 * @param {CustomEvent} domEvent - arrow-button:step.
 * @returns {void}
 */
export function routeArrowStep(owner, domEvent) {
	domEvent.stopPropagation();
	if (domEvent.detail?.data?.direction === 'start') {
		owner.handlePrev();
		return;
	}
	owner.handleNext();
}
/*
 * `<ui-arrow-button>` — the one step arrow: previous and next, up and down,
 * scroll back and forward. An icon button whose chevron leans the way it
 * steps under a pointer, presses in, and hops with a ring on every step. The
 * chevron is what hops: the disc behind it stays put. A press steps and sends
 * arrow-button:step; the owner calls launch() for a step made another way (a
 * key, a timer), so the button answers that too.
 * Every motion stays inside the button's box, so an arrow flush against a
 * scroll container never widens it. Everything else is ui-icon-button.
 */
export class UIArrowButton extends IconButtonBase {
	static url = import.meta.url;
	static styles = {
		arrowButton: './index.css',
	};
	static state = {
		// up | down | start | end. The way a press steps.
		direction: 'end',
		circle: true,
	};
	hopFlight = null;
	ringFlight = null;
	onConnect() {
		super.onConnect();
		this.observe([
			'direction',
			'disabled',
			'circle',
			'radius',
		], this.syncFace);
		this.syncFace();
	}
	onDisconnect() {
		this.endLaunch();
	}
	direction() {
		return DIRECTIONS[this.state.direction] ? this.state.direction : 'end';
	}
	/*
	 * Runs before the first render, so the first chevron is drawn, not swapped
	 * in. The host carries the direction, the shape and disabled for the sheet.
	 */
	syncFace() {
		const direction = this.direction();
		this.state.icon = DIRECTIONS[direction].icon;
		this.dataset.direction = direction;
		this.dataset.shape = this.state.circle === true || this.state.radius === 'circle' ? 'circle' : 'square';
		this.toggleAttribute('data-disabled', this.state.disabled === true);
	}
	// A tooltip names the button. Without one the direction does.
	iconAria() {
		return composeAria({
			label: this.state.tooltip ? '' : DIRECTIONS[this.direction()].label,
		}, this.state.aria, null);
	}
	/*
	 * The answer to a step: the chevron hops the way it steps while a ring
	 * leaves the button. Only the chevron moves, so the disc behind it stays
	 * where its owner placed it. The hop adds to where the sheet has the
	 * chevron, which leans under a pointer, so the two never fight. The ring
	 * is an outline, so it is paint only. Reduced motion plays neither.
	 */
	launch() {
		if (prefersReducedMotion()) {
			return;
		}
		this.endLaunch();
		this.hopFlight = this.getChild('ui-icon')?.animate([
			{
				translate: '0 0',
				easing: HOP_OUT_EASE,
			},
			{
				translate: `calc(var(--arrow-button-lean-x) * ${HOP_REACH}) calc(var(--arrow-button-lean-y) * ${HOP_REACH})`,
				easing: HOP_BACK_EASE,
				offset: 0.28,
			},
			{
				translate: '0 0',
			},
		], {
			duration: HOP_MS,
			composite: 'add',
		}) ?? null;
		this.ringFlight = this.animate([
			{
				outlineOffset: '0rem',
				opacity: 0.6,
			},
			{
				outlineOffset: RING_REACH,
				opacity: 0,
			},
		], {
			duration: RING_MS,
			easing: RING_EASE,
			pseudoElement: '::after',
		});
	}
	endLaunch() {
		this.hopFlight?.cancel();
		this.ringFlight?.cancel();
		this.hopFlight = null;
		this.ringFlight = null;
	}
	handleActivate() {
		if (this.state.disabled || this.state.loading) {
			return;
		}
		this.launch();
		this.emit('arrow-button:step', {
			direction: this.direction(),
		});
	}
}
customElements.define('ui-arrow-button', UIArrowButton);
