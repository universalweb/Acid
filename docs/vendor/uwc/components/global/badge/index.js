/**
 * <i0-component name="badge" tag="ui-badge" version="1.4.0">
 *
 * NAME: badge
 * TAG: ui-badge
 * VERSION: 1.4.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A short status or count label. Tone, size, and surface set the face.
 * A dot is a mark beside the label. A long label is cut with an
 * ellipsis, so the badge never grows past its box, and while it is cut
 * its tooltip holds the whole label; a tooltip of its own says more and
 * always shows. It does not animate unless asked: intro plays a core
 * intro once, and pulseOnChange pulses a changed label.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-badge .state.label=${'New'} .state.tone=${'info'}></ui-badge>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-24
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { classList, WebComponent } from 'uwc';
import { blank } from 'uwc/core/format/text.js';
export class UIBadge extends WebComponent {
	static url = import.meta.url;
	static styles = {
		badge: './index.css',
	};
	static state = {
		dot: false,
		label: '',
		// Words on hover that say more than the label. Empty shows the label itself, and only while it is cut.
		tooltip: '',
		size: 'md',
		tone: 'neutral',
		/*
		 * solid: the tone's see-through tint. glass: --popup-glass-bg and --popup-glass-blur with a shadow.
		 * opaque: a dark grey plate that reads over any fill. bold: a solid palette fill in dark ink.
		 * contrast: bold, except that neutral follows the theme: its text colour as the fill, its page as the ink.
		 */
		surface: 'solid',
		// A core intro class, without its animation- prefix, played once on first paint (spring-in, pop-in, fade-in). Empty plays none.
		intro: '',
		// A later label change pulses the badge.
		pulseOnChange: false,
	};
	/* One-shot guard: the intro plays on first paint only. Its class leaves on its
	   animationend, so the resting badge carries no animation (see index.css). */
	introDone = false;
	onMount() {
		this.observeAsync('label', this.handleLabelChange);
	}
	handleLabelChange(newValue, oldValue) {
		if (this.state.pulseOnChange === true && !blank(oldValue) && newValue !== oldValue) {
			this.pulse();
		}
	}
	/*
	 * The intro class rides the first render, so the badge never paints at rest
	 * first. The class is a uwc.util rule and outranks .is-pulsing, so it must
	 * leave before a pulse can play.
	 */
	introClass() {
		if (this.introDone || blank(this.state.intro)) {
			return false;
		}
		return `animation-${this.state.intro}`;
	}
	/* A dot with no words is the mark itself, drawn round by index.css. */
	markClass() {
		if (this.state.dot === true && blank(this.state.label)) {
			return 'is-mark';
		}
		return false;
	}
	pulse() {
		const badge = this.refs.badge;
		if (!badge) {
			return;
		}
		badge.classList.remove('is-pulsing');
		/* Force a synchronous reflow so re-adding the class restarts the animation
		   from frame 0 (a layout read flushes the pending style/layout). */
		badge.getBoundingClientRect();
		badge.classList.add('is-pulsing');
	}
	handleAnimationEnd(domEvent) {
		if (domEvent.animationName === 'badge-pulse') {
			domEvent.currentTarget.classList.remove('is-pulsing');
			return;
		}
		const intro = this.introClass();
		if (intro) {
			this.introDone = true;
			domEvent.currentTarget.classList.remove(intro);
		}
	}
	// The badge's own tooltip, or the label it repeats.
	tooltipText() {
		if (blank(this.state.tooltip)) {
			return this.state.label;
		}
		return this.state.tooltip;
	}
	// A tooltip that repeats the label shows only while the label is cut (the tooltipCut behavior).
	tooltipCutPart() {
		if (blank(this.state.tooltip)) {
			return '.badge-label';
		}
		return false;
	}
	// The opaque plate is dark in every theme, so its ink and its tone take the picture ground (effects.css).
	onPlate() {
		return this.state.surface === 'opaque';
	}
	render() {
		/* tone/size are enumerated → data-* attributes (badge.css decorates
		   `[data-tone]`/`[data-size]`). Keeping them as `tone-*`/`size-*` classes let
		   the uwc.util `.tone-*` text utilities override badge's intended full-tone
		   `color` (forcing near-white for danger/warning). classList stays for the
		   one-shot animation classes (the intro, is-pulsing), has-dot and is-mark. */
		this.html`
			<span #badge
				class=${classList('badge', () => {
					return this.state.dot && 'has-dot';
				}, this.introClass, this.markClass)}
				data-tone=${this.state.tone}
				data-size=${this.state.size}
				data-surface=${this.state.surface || 'solid'}
				?data-picture-ground=${this.onPlate}
				tooltip=${this.tooltipText}
				tooltipCut=${this.tooltipCutPart}
				role="status" @animationend=${this.handleAnimationEnd}>
				<span class="badge-dot" aria-hidden="true"></span>
				<span class="badge-label">${this.state.label}</span>
			</span>
		`;
	}
}
customElements.define('ui-badge', UIBadge);
