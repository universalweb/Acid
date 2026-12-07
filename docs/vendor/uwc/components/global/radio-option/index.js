/**
 * <i0-component name="radio-option" tag="ui-radio-option" version="1.1.2">
 *
 * NAME: radio-option
 * TAG: ui-radio-option
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-radio-option — one option of a ui-radio-group: a value with a
 * label and an optional description, which can be disabled on its own.
 * The group sets tile and lit through rowState. A tile carries
 * data-glide-hover. A lit tile fills solid.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-radio-group
 *   .state.legend=${'Plan'}
 *   .state.value=${this.state.plan}
 *   .state.items=${this.state.plans}
 *   @radio-group:change=${this.handlePlan}></ui-radio-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ui-radio-group draws one ui-radio-option per item. A page does not place the row.
 * // radio-group:change detail.data is value.
 * static state = {
 *   plan: 'pro',
 *   plans: [
 *     {
 *       value: 'free',
 *       label: 'Free',
 *     },
 *     {
 *       value: 'pro',
 *       label: 'Pro',
 *       description: 'For a team',
 *     },
 *   ],
 * };
 * handlePlan(domEvent) {
 *   this.state.plan = domEvent.detail.data.value;
 * }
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
export class UIRadioOption extends WebComponent {
	static url = import.meta.url;
	static useShadow = false;
	static state = {
		value: '',
		label: '',
		description: '',
		disabled: false,
		// Set by the group (rowState): a tile floats as a metro part under the group's glide ring, which draws its hover, and the lit one fills with the hue.
		tile: false,
		lit: false,
	};
	labelClass() {
		return this.state.tile ? 'radio metro-part' : 'radio';
	}
	// A lit tile fills whole with its hue (metro.css [data-lit='solid']).
	litFace() {
		return this.state.tile && this.state.lit ? 'solid' : null;
	}
	render() {
		this.html`<label class=${this.labelClass} data-lit=${this.litFace} ?data-glide-hover=${this.state.tile} ?data-disabled=${this.state.disabled}>
			<input #input class="visually-hidden" type="radio" name="opt" value=${this.state.value} ?disabled=${this.state.disabled}>
			<span class="radio-control" aria-hidden="true"></span>
			<span class="radio-text">
				<span class="radio-label">${this.state.label}</span>
				${this.renderDescription}
			</span>
		</label>`;
	}
	renderDescription() {
		return this.state.description ? this.htmlElement`<span class="radio-description">${this.state.description}</span>` : '';
	}
}
customElements.define('ui-radio-option', UIRadioOption);
