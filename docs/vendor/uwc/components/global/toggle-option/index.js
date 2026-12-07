/**
 * <i0-component name="toggle-option" tag="ui-toggle-option" version="1.0.3">
 *
 * NAME: toggle-option
 * TAG: ui-toggle-option
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-toggle-option — one option of a ui-toggle-group: a value and
 * label, shown pressed while active. A press emits toggle-group:select.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-toggle-group
 *   .state.value=${this.state.mode}
 *   .state.items=${this.state.modes}
 *   @toggle-group:change=${this.handleMode}></ui-toggle-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ui-toggle-group draws one ui-toggle-option per item. A page does not place the row.
 * // toggle-group:change detail.data is value, values, source.
 * static state = {
 *   mode: 'on',
 *   modes: [
 *     {
 *       value: 'off',
 *       label: 'Off',
 *     },
 *     {
 *       value: 'on',
 *       label: 'On',
 *     },
 *   ],
 * };
 * handleMode(domEvent) {
 *   this.state.mode = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * toggle-group:select { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
export class UIToggleOption extends WebComponent {
	static url = import.meta.url;
	static styles = {
		toggleOption: './index.css',
	};
	static state = {
		value: '',
		label: '',
		active: false,
		disabled: false,
	};
	handleClick() {
		if (this.state.disabled === true) {
			return;
		}
		this.emit('toggle-group:select', {
			value: this.state.value,
		});
	}
	focus() {
		this.refs.button?.focus();
	}
	render() {
		/* No is-active/data-active class — the active style keys off the
		   aria-pressed='true' the button already carries (the ARIA state IS the
		   style hook). Bare compounds throughout: reactive via the patch pass. */
		this.html`
			<button #button
				class="toggle-option-button"
				type="button"
				aria-pressed=${this.state.active ? 'true' : 'false'}
				?disabled=${this.state.disabled === true}
				@click=${this.handleClick}>
				<span class="toggle-option-label">${this.state.label || String(this.state.value ?? '')}</span>
			</button>
		`;
	}
}
customElements.define('ui-toggle-option', UIToggleOption);
