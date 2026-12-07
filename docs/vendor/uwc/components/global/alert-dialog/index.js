/**
 * <i0-component name="alert-dialog" tag="ui-alert-dialog" version="1.6.4">
 *
 * NAME: alert-dialog
 * TAG: ui-alert-dialog
 * VERSION: 1.6.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-alert-dialog — a modal confirm on ui-dialog: a question, a
 * description, and cancel and action. The question wraps, so a long
 * heading reads whole on a narrow screen.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-button .state.text=${'Delete wallet'} @button:click=${this.ask}></ui-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   async ask() {
 *     if (!await this.confirm('Delete this wallet?', { actionLabel: 'Delete' })) return;
 *   }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * alert-dialog:open { open }
 * alert-dialog:action
 * alert-dialog:alternate
 * alert-dialog:cancel
 * alert-dialog:close { open, returnValue:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-dialog-actions
 * ui-confirm-popup
 * ui-dialog
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { ConfirmBase } from './confirmBase.js';
/*
 * `<ui-alert-dialog>` — the prompt in the middle of the view: a ConfirmBase
 * preset, a window over the dimmed page. this.confirm() asks every prompt on
 * one page-wide instance, here or beside an anchor (ConfirmBase.ask). A
 * template places its own and owns its open flag.
 */
export class UIAlertDialog extends ConfirmBase {
	static url = import.meta.url;
	eventPrefix() {
		return 'alert-dialog';
	}
}
customElements.define('ui-alert-dialog', UIAlertDialog);
