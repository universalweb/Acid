/**
 * <i0-component name="surface-edge" tag="ui-surface-edge" version="1.2.1">
 *
 * NAME: surface-edge
 * TAG: ui-surface-edge
 * VERSION: 1.2.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-surface-edge — A coloured bar along one side of a box, in one of
 * the status tones or any colour. The box is its positioned parent.
 * tone is accent, success, warning, danger, info or neutral, and paints
 * the shared tone fill. color paints any CSS colour in place of the
 * tone. With neither, it paints nothing. side is top, bottom, start or
 * end.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <div style="position: relative">
 *   <ui-surface-edge .state.tone=${this.state.tone} .state.side=${'top'}></ui-surface-edge>
 * </div>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // A bar along the top of a positioned parent.
 * static state = {
 *   tone: 'accent',
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-surface
 * ui-card
 * ui-panel
 * ui-ai-worker
 * ui-alert
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
export class UISurfaceEdge extends WebComponent {
	static url = import.meta.url;
	static styles = {
		surfaceEdge: './index.css',
	};
	static state = {
		tone: '',
		// A CSS colour for the bar in place of the tone's fill. Empty uses the tone.
		color: '',
		side: 'top',
	};
	hasColor() {
		return typeof this.state.color === 'string' && this.state.color.length > 0;
	}
	// The colour rides a custom property on the span, so a tone alone leaves the span's style empty.
	colorStyle() {
		return {
			'--surface-edge-color': this.hasColor() ? this.state.color : null,
		};
	}
	render() {
		this.html`
			<span class="surface-edge" data-tone=${this.state.tone} ?data-color=${this.hasColor} data-side=${this.state.side} style=${this.colorStyle} aria-hidden="true"></span>
		`;
	}
}
customElements.define('ui-surface-edge', UISurfaceEdge);
