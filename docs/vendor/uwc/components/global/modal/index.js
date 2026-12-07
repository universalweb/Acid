/**
 * <i0-component name="modal" tag="ui-modal" version="2.9.3">
 *
 * NAME: modal
 * TAG: ui-modal
 * VERSION: 2.9.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Native-dialog modal with optional window controls. Opens and closes
 * with a scale-and-fade, animates maximize / minimize, and either
 * motion can be switched off. The title bar draws those controls at its
 * start or end, and its three regions take the header-start,
 * header-center and header-end slots. Maximize turns between maximize
 * and restore. Fullscreen takes the window to the whole screen and
 * gives it back; where the platform has none, the page's own screen
 * covers it. The user can move it by its title bar and resize it from
 * its edges and corners, like a desktop window. A long heading can
 * wrap, and the body stays clear of the grown bar. A frosted footer bar
 * at its foot takes the footer-start, footer-center and footer-end
 * slots, or a component of the caller's own.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-modal #ask @modal:cancel=${this.handleCancel}>
 *   <p>Leave this page?</p>
 * </ui-modal>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // Open with ask.state.open = true.
 * // preventDefault on modal:cancel keeps the dialog open.
 * handleCancel(domEvent) {
 *   domEvent.preventDefault();
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * modal:open
 * modal:cancel
 * modal:close { returnValue:string }
 * modal:maximize { maximized }
 * modal:minimize { minimized }
 * modal:fullscreen { fullscreen }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-dialog
 * ui-maximize-button
 * ui-icon-button
 * ui-close-button
 * ui-window-title-bar
 * ui-window-footer-bar
 * ui-backdrop
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIDialog } from 'uwc/dialog/index.js';
/*
 * ui-modal is ui-dialog's modal preset. Every key, slot, sheet and token is the
 * dialog's (dialog/index.js); the preset keeps its own name for its events, so
 * a page written for ui-modal hears modal:open, modal:close and the rest.
 */
export class UIModal extends UIDialog {
	static url = import.meta.url;
	eventPrefix() {
		return 'modal';
	}
}
customElements.define('ui-modal', UIModal);
