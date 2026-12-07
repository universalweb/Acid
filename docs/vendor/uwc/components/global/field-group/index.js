/**
 * <i0-component name="field-group" tag="ui-field-group" version="1.0.2">
 *
 * NAME: field-group
 * TAG: ui-field-group
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-field-group — A group of form fields, stacked by default. It takes
 * an orientation and a gap. Same layout contract as ui-stack; defaults
 * to a vertical form group. Pair with ui-divider between sections.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-field-group>
 *   <ui-field .state.label=${'Name'}>
 *     <ui-input
 *       .state.value=${this.state.name}
 *       @input:input=${this.handleName}></ui-input>
 *   </ui-field>
 *   <ui-field .state.label=${'Email'}>
 *     <ui-input
 *       .state.value=${this.state.email}
 *       @input:input=${this.handleEmail}></ui-input>
 *   </ui-field>
 * </ui-field-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // input:input detail.data is value.
 * // direction is on state and nothing reads it. orientation is the axis.
 * static state = {
 *   name: '',
 *   email: '',
 * };
 * handleName(domEvent) {
 *   this.state.name = domEvent.detail.data.value;
 * }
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
import { UIStack } from 'uwc/stack/index.js';
export class UIFieldGroup extends UIStack {
	static url = import.meta.url;
	static styles = {
		stack: '../stack/index.css',
	};
	static state = {
		orientation: 'vertical',
		reverse: false,
		direction: '',
		gap: 'md',
		align: 'stretch',
		justify: 'start',
		wrap: false,
		inline: false,
	};
}
customElements.define('ui-field-group', UIFieldGroup);
