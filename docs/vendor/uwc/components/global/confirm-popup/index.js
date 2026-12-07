/**
 * <i0-component name="confirm-popup" tag="ui-confirm-popup" version="1.6.3">
 *
 * NAME: confirm-popup
 * TAG: ui-confirm-popup
 * VERSION: 1.6.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Anchored confirm on ui-dialog: the page-wide prompt of
 * this.confirm(message, { anchor }), or a declarative instance. There
 * is no second Promise API.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-button #wipe .state.text=${'Delete'} @button:click=${this.ask}></ui-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   async ask() {
 *     const ok = await this.confirm('Delete this draft?', { anchor: this.refs.wipe });
 *     if (!ok) return;
 *   }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * confirm-popup:open { open }
 * confirm-popup:close { open, returnValue:string }
 * confirm-popup:action
 * confirm-popup:alternate
 * confirm-popup:cancel
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-dialog-actions
 * ui-popover
 * ui-alert-dialog
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { ANCHOR_LOOK, ConfirmBase } from 'uwc/alert-dialog/confirmBase.js';
/*
 * `<ui-confirm-popup>` — the prompt at its anchor: a ConfirmBase preset that
 * opens as the popover's compact card beside state.anchor (or openFrom),
 * grown out of it. A template places its own and owns its open flag.
 * this.confirm(message, { anchor }) asks at the same place on the page-wide
 * ui-alert-dialog.
 */
export class UIConfirmPopup extends ConfirmBase {
	static url = import.meta.url;
	static state = {
		...ANCHOR_LOOK,
		side: 'bottom',
	};
	eventPrefix() {
		return 'confirm-popup';
	}
}
customElements.define('ui-confirm-popup', UIConfirmPopup);
