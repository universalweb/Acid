/**
 * <i0-component name="switch" tag="ui-switch" version="1.3.5">
 *
 * NAME: switch
 * TAG: ui-switch
 * VERSION: 1.3.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-switch — An on and off switch. It is a ui-checkbox preset in the
 * switch variant. Track + thumb paint, role="switch", emits
 * `switch:change`. All state + native checkbox behaviour inherited from
 * UICheckbox. There is no separate switch engine. A switch has two
 * positions, so the checkbox's cycle, mark and indeterminate do not
 * apply. PICK (visible N-options) is ui-tabs.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-switch .state=${this.state.dark}></ui-switch>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // dark is { label: 'Dark mode', checked: false }.
 * // A click sets checked. The control's role is switch.
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-01
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UICheckbox } from 'uwc/checkbox/index.js';
export class UISwitch extends UICheckbox {
	static url = import.meta.url;
	static state = {
		variant: 'switch',
	};
}
customElements.define('ui-switch', UISwitch);
