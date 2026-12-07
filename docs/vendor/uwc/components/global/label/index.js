/**
 * <i0-component name="label" tag="ui-label" version="1.0.4">
 *
 * NAME: label
 * TAG: ui-label
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-label — A label for a form control. Optional required marker and
 * description line. Use with forId to associate a control.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-label
 *   .state.text=${'Email'}
 *   .state.forId=${'email'}
 *   .state.required=${true}
 *   .state.description=${'We never share this.'}></ui-label>
 * <ui-input
 *   id="email"
 *   .state.value=${this.state.email}
 *   @input:input=${this.handleEmail}></ui-input>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // input:input detail.data is value.
 * // forId is the host id of the control this label names.
 * static state = {
 *   email: '',
 * };
 * handleEmail(domEvent) {
 *   this.state.email = domEvent.detail.data.value;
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
export class UILabel extends WebComponent {
	static url = import.meta.url;
	static styles = {
		label: './index.css',
	};
	static state = {
		text: '',
		// Host id of the control this label describes.
		forId: '',
		required: false,
		description: '',
		disabled: false,
	};
	render() {
		this.html`
			<div class="label" data-direction="column" data-gap="xs" ?data-disabled=${this.state.disabled}>
				<label class="label-text" data-direction="row" data-inline data-align="baseline" data-gap="xs" for=${this.state.forId}>
					<span>${this.state.text}<slot></slot></span>
					${this.requiredPart}
				</label>
				${this.descriptionPart}
			</div>
		`;
	}
	// The asterisk is in the DOM only while the field is required.
	requiredPart() {
		if (!this.state.required) {
			return '';
		}
		return this.htmlElement`
			<span class="label-req" aria-hidden="true">*</span>
		`;
	}
	// The line under the label is in the DOM only while there is a description.
	descriptionPart() {
		if (!this.state.description) {
			return '';
		}
		return this.htmlElement`
			<span class="label-description">${this.state.description}</span>
		`;
	}
}
customElements.define('ui-label', UILabel);
