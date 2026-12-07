/**
 * <i0-component name="aura" tag="ui-aura" version="2.0.0">
 *
 * NAME: aura
 * TAG: ui-aura
 * CATEGORY: base>layout>boxes
 * TAGS: aura, glow, beam, border, light
 * VERSION: 2.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A light on the element it holds: a ring of light that circles its
 * edge (flowingBorder), or a soft light just outside it (glow), each in
 * a style of its own.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-aura></ui-aura>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAura } from './index.js';
 *   const host = new UIAura();
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-25
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
/*
 * flowingBorder is a ring of light round the element and glow a soft light
 * just outside it. Each is the core recipe any box can carry,
 * data-flow-border and data-glow (core/styles/modules/effects.css), so the
 * aura only writes their words.
 */
const VARIANTS = new Set([
	'flowingBorder',
	'glow',
]);
// The styles each variant draws. beam and dual are tails, so only a ring has them; soft is one colour, so only a glow does.
const STYLES = {
	flowingBorder: new Set([
		'beam',
		'dual',
		'pair',
		'rainbow',
		'holo',
		'gold',
		'silver',
	]),
	glow: new Set([
		'soft',
		'pair',
		'rainbow',
		'holo',
		'gold',
		'silver',
	]),
};
const DEFAULT_STYLES = {
	flowingBorder: 'beam',
	glow: 'soft',
};
// The first aura named its ring looks as variants: each is now a flowingBorder style.
const RING_LOOKS = new Set([
	'beam',
	'dual',
	'rainbow',
	'holo',
	'gold',
	'silver',
]);
const SIZES = new Set([
	'xs',
	'sm',
	'md',
	'lg',
	'xl',
]);
const LIT = new Set([
	'always',
	'hover',
	'off',
]);
const TONES = new Set([
	'accent',
	'success',
	'warning',
	'danger',
	'info',
	'neutral',
]);
/*
 * The light is laid on the element the aura holds: the ring in a band just
 * outside its box, the glow as light past that edge, so the aura takes no
 * room of its own. It is decoration only: the held element keeps its own
 * role, focus and pointer.
 */
export class UIAura extends WebComponent {
	static url = import.meta.url;
	static styles = {
		aura: './index.css',
	};
	static state = {
		// flowingBorder | glow. A first-aura ring look (beam, dual, rainbow, holo, gold, silver) is a flowingBorder in that style.
		variant: 'flowingBorder',
		/*
		 * flowingBorder: beam (the default), dual, pair, rainbow, holo, gold or
		 * silver. glow: soft (the default), pair, rainbow, holo, gold or silver.
		 * Anything else is the variant's own.
		 */
		style: '',
		// xs | sm | md | lg | xl: how thick the band is and how far a glow reaches.
		size: 'md',
		// A status tone for the light: accent, success, warning, danger, info or neutral.
		tone: '',
		// always | hover | off. hover shows the light under a pointer or while focus is inside.
		lit: 'always',
		// One turn of the light, or one orbit of the glow, in milliseconds. 0 keeps the look's own pace.
		duration: 0,
		/*
		 * The ring style the band last showed. A glow keeps it, so the ring fades
		 * out in that style, never as the plain two-tone ring.
		 */
		ring: 'beam',
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'variant',
			'style',
		], this.syncRing, {
			immediate: true,
		});
	}
	syncRing() {
		if (this.variantValue() === 'flowingBorder') {
			this.state.ring = this.styleValue();
		}
	}
	variantValue() {
		return VARIANTS.has(this.state.variant) ? this.state.variant : 'flowingBorder';
	}
	styleValue() {
		const variant = this.variantValue();
		if (STYLES[variant].has(this.state.style)) {
			return this.state.style;
		}
		if (variant === 'flowingBorder' && RING_LOOKS.has(this.state.variant)) {
			return this.state.variant;
		}
		return DEFAULT_STYLES[variant];
	}
	ringValue() {
		return STYLES.flowingBorder.has(this.state.ring) ? this.state.ring : 'beam';
	}
	sizeValue() {
		return SIZES.has(this.state.size) ? this.state.size : 'md';
	}
	litValue() {
		return LIT.has(this.state.lit) ? this.state.lit : 'always';
	}
	toneValue() {
		return TONES.has(this.state.tone) ? this.state.tone : '';
	}
	// The ring's words: when it shows, and its style. A glow keeps the ring off in the style it last showed.
	flowWords() {
		const shown = this.variantValue() === 'glow' ? 'off' : this.litValue();
		return `${shown} ${this.ringValue()}`;
	}
	// The glow's words: when it shows, and its style. A ring keeps the glow off.
	glowWords() {
		if (this.variantValue() !== 'glow') {
			return 'off';
		}
		return `${this.litValue()} ${this.styleValue()}`;
	}
	// A duration sets the turn and the orbit. Without one, each style keeps its own pace.
	timingStyle() {
		const duration = Number(this.state.duration);
		if (!Number.isFinite(duration) || duration <= 0) {
			return {};
		}
		const time = `${duration}ms`;
		return {
			'--flow-border-speed': time,
			'--glow-speed': time,
		};
	}
	render() {
		this.html`
			<div
				class="aura"
				data-flow-border=${this.flowWords}
				data-glow=${this.glowWords}
				data-variant=${this.variantValue}
				data-style=${this.styleValue}
				data-ring=${this.ringValue}
				data-size=${this.sizeValue}
				data-lit=${this.litValue}
				data-tone=${this.toneValue}
				style=${this.timingStyle}>
				<slot></slot>
			</div>
		`;
	}
}
customElements.define('ui-aura', UIAura);
