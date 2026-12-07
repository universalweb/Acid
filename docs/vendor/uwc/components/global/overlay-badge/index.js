/**
 * <i0-component name="overlay-badge" tag="ui-overlay-badge" version="1.3.2">
 *
 * NAME: overlay-badge
 * TAG: ui-overlay-badge
 * VERSION: 1.3.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A badge on the corner of other content, such as an avatar, that grows
 * in and folds away. It positions a composed ui-badge over slotted
 * content. The badge grows in from its corner when it has a label or a
 * dot, and folds away when both are gone. decorative hides it from
 * assistive tech. It places the badge and does not restyle it.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-overlay-badge .state.label=${this.state.label} .state.tone=${this.state.tone}
 *   .state.position=${this.state.position}>
 *   <ui-icon .state.name=${'bell'}></ui-icon>
 * </ui-overlay-badge>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   label: '3',
 *   tone: 'danger',
 *   position: 'top-right',
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import { WebComponent } from 'uwc';
import { isEmpty, isTrue } from 'uwc/core/utilities.js';
const POSITIONS = new Set([
	'top-right',
	'top-left',
	'bottom-right',
	'bottom-left',
]);
export class UIOverlayBadge extends WebComponent {
	static url = import.meta.url;
	static styles = {
		overlayBadge: './index.css',
	};
	static state = {
		label: '',
		// Neutral follows the theme. A hue (danger, warning, success, info, accent) is for a count that is itself a warning.
		tone: 'neutral',
		size: 'sm',
		dot: false,
		/*
		 * The badge's face, forwarded to ui-badge. It sits over other content, so
		 * it is solid: contrast paints neutral in the theme's own ink and page
		 * colours, and a hue in its bold step.
		 */
		surface: 'contrast',
		position: 'top-right',
		// A later label change pulses the badge, forwarded to ui-badge.
		pulseOnChange: false,
		/*
		 * True keeps the badge out of the accessibility tree, for a count the
		 * content it sits on already names. The badge is a live status otherwise.
		 */
		decorative: false,
		/*
		 * The words and the dot the badge paints. They keep the last label and
		 * dot while the badge scales away, so a cleared count does not empty the
		 * pill first, and a cleared dot does not turn back into a pill.
		 */
		shownLabel: '',
		shownDot: false,
	};
	onConnect() {
		super.onConnect();
		this.observe('position', this.syncHost);
		this.observe([
			'label',
			'dot',
		], this.syncShown);
		this.syncHost();
		this.syncShown();
	}
	syncHost() {
		this.dataset.position = POSITIONS.has(this.state.position) ? this.state.position : 'top-right';
	}
	/* The last words and dot stay only while the badge folds away. A dot that stays shows alone. */
	syncShown() {
		if (this.showsBadge()) {
			this.state.shownLabel = this.state.label;
			this.state.shownDot = isTrue(this.state.dot);
		}
	}
	/* The badge scales in while it has a label or a dot, and out when both go. */
	showsBadge() {
		return !isEmpty(this.state.label) || isTrue(this.state.dot);
	}
	badgeHidden() {
		if (this.state.decorative === true) {
			return 'true';
		}
		return '';
	}
	render() {
		this.html`
			<div class="overlay-badge" data-direction="row" data-align="center" data-justify="center" data-inline data-position=${this.state.position || 'top-right'}>
				<slot></slot>
				<ui-badge
					?data-shown=${this.showsBadge}
					aria-hidden=${this.badgeHidden}
					.state.label=${this.state.shownLabel}
					.state.tone=${this.state.tone}
					.state.size=${this.state.size}
					.state.dot=${this.state.shownDot}
					.state.surface=${this.state.surface}
					.state.pulseOnChange=${this.state.pulseOnChange}></ui-badge>
			</div>
		`;
	}
}
customElements.define('ui-overlay-badge', UIOverlayBadge);
