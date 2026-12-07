/**
 * <i0-component name="toggle" tag="ui-toggle" version="1.0.6">
 *
 * NAME: toggle
 * TAG: ui-toggle
 * VERSION: 1.0.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-toggle — A button that stays pressed until it is pressed again.
 * Not a switch (binary track) and not toggle-group. Emits toggle:change
 * { pressed }.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-toggle
 *   .state.label=${'Bold'}
 *   .state.pressed=${this.state.bold}
 *   @toggle:change=${this.handleBold}></ui-toggle>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // toggle:change detail.data is pressed.
 * static state = {
 *   bold: false,
 * };
 * handleBold(domEvent) {
 *   this.state.bold = domEvent.detail.data.pressed;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * toggle:change { pressed }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { CheckableControl } from 'uwc';
export class UIToggle extends CheckableControl {
	static checkedKey = 'pressed';
	static url = import.meta.url;
	static styles = {
		toggle: './index.css',
	};
	static state = {
		pressed: false,
		value: 'on',
		// outline | ghost | solid
		variant: 'outline',
		size: 'md',
		label: '',
		icon: '',
	};
	/**
	 * The button. The bubble focuses it.
	 * @returns {HTMLButtonElement|null} The face.
	 */
	validityAnchor() {
		return this.refs.face ?? null;
	}
	handleClick() {
		if (this.controlDisabled()) {
			return;
		}
		const pressed = !this.state.pressed;
		this.state.pressed = pressed;
		this.emit('toggle:change', {
			pressed,
		});
	}
	hideIcon() {
		return !this.state.icon;
	}
	hideLabel() {
		return !this.state.label;
	}
	iconPart() {
		if (this.hideIcon()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="toggle-icon" .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>`;
	}
	labelPart() {
		if (this.hideLabel()) {
			return '';
		}
		return this.htmlElement`<span class="toggle-label">${this.state.label}</span>`;
	}
	render() {
		this.html`
			<button #face class="toggle" type="button" data-direction="row" data-inline data-align="center" data-justify="center" data-gap="sm"
				data-variant=${this.state.variant}
				data-size=${this.state.size}
				aria-pressed=${this.state.pressed ? 'true' : 'false'}
				?disabled=${this.controlDisabled}
				@click=${this.handleClick}>
				${this.iconPart}
				${this.labelPart}
				<slot></slot>
			</button>
		`;
	}
}
customElements.define('ui-toggle', UIToggle);
