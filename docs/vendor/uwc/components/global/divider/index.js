/**
 * <i0-component name="divider" tag="ui-divider" version="1.0.3">
 *
 * NAME: divider
 * TAG: ui-divider
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-divider — a separator rule with a built-in gap. Horizontal or
 * vertical, solid/dashed, optional inset, and an optional centred LABEL
 * ("… OR …"). The label/line structure is always rendered; CSS
 * collapses it to a bare rule when there's no label, so the same
 * element serves both modes without a `^html` branch.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-divider .state.orientation=${this.state.orientation}></ui-divider>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   orientation: 'horizontal',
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
import { WebComponent } from 'uwc';
export class UIDivider extends WebComponent {
	static url = import.meta.url;
	static styles = {
		divider: './index.css',
	};
	static state = {
		// Enumerated dims ride as data-* attributes (the surface/badge doctrine):
		// a `[data-*]` selector can't be hijacked by the uwc.util class utilities.
		orientation: 'horizontal',
		variant: 'solid',
		inset: 'none',
		label: '',
		// decorative — hides from the a11y tree (pure visual rule).
		decorative: false,
	};
	separatorRole() {
		return this.state.decorative ? 'none' : 'separator';
	}
	isLabeled() {
		return this.state.orientation === 'horizontal' && this.state.label !== '';
	}
	dividerDirection() {
		return this.isLabeled() ? 'row' : false;
	}
	dividerAlign() {
		return this.isLabeled() ? 'center' : false;
	}
	dividerGap() {
		return this.isLabeled() ? 'md' : false;
	}
	render() {
		// A label only lays out on the horizontal axis; a vertical divider is always a
		// bare rule. `?data-labeled` flips the inner layout from rule → flex-with-text.
		this.html`
			<div class="rule"
				data-orientation=${this.state.orientation}
				data-variant=${this.state.variant}
				data-inset=${this.state.inset}
				?data-labeled=${this.isLabeled}
				data-direction=${this.dividerDirection}
				data-align=${this.dividerAlign}
				data-gap=${this.dividerGap}
				?data-decorative=${this.state.decorative}
				role=${this.separatorRole}
				aria-orientation=${this.state.orientation}
				?aria-hidden=${this.state.decorative}>
				<span class="divider-line" aria-hidden="true"></span>
				<span class="divider-label">${this.state.label}</span>
				<span class="divider-line" aria-hidden="true"></span>
			</div>
		`;
	}
}
customElements.define('ui-divider', UIDivider);
