/**
 * <i0-component name="dock-icon-button" tag="ui-dock-icon-button" version="1.0.3">
 *
 * NAME: dock-icon-button
 * TAG: ui-dock-icon-button
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * An icon button for ui-dock. A press emits the event named by
 * emitName. The default name is dock:select.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-dock-icon-button
 *   .state.icon=${'search'}
 *   .state.tooltip=${'Search'}
 *   @dock:select=${this.handlePick}></ui-dock-icon-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // dock:select detail.data is id, icon, active, pressed.
 * static state = {
 *   picked: '',
 * };
 * handlePick(domEvent) {
 *   this.state.picked = domEvent.detail.data.icon;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * dock:select
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { IconButtonBase } from 'uwc/icon-button/index.js';
export class DockIconButton extends IconButtonBase {
	static url = import.meta.url;
	static styles = {
		dockIconButton: './index.css',
	};
	static state = {
		emitName: 'dock:select',
	};
}
customElements.define('ui-dock-icon-button', DockIconButton);
