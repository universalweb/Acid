/**
 * <i0-component name="morph" tag="ui-morph" version="1.0.2">
 *
 * NAME: morph
 * TAG: ui-morph
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-morph — A button that opens a window growing out of itself, which
 * shrinks back into the button when it closes. It is a ui-dialog with
 * its own trigger and the grow entrance, so the window takes any of the
 * dialog's places and ways: in the middle, hung from the top, along an
 * edge, over the button or beside it with an arrow, as a modal or as a
 * window the page stays usable around. openFrom(element) grows it out
 * of any other element instead, such as a tile or a menu row.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-morph .state.text=${'Details'} .state.heading=${'Node details'}>
 *   <p>Public key and address.</p>
 * </ui-morph>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * morph:open { open }
 * morph:cancel
 * morph:close { open, returnValue:string }
 * morph:maximize { maximized }
 * morph:minimize { minimized }
 * morph:fullscreen { fullscreen }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-dialog
 * ui-modal
 * ui-floating-panel
 * ui-popover
 * ui-morph-drawer
 * ui-expandable-card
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
 * `<ui-morph>` — a button that opens a window growing out of itself: a
 * ui-dialog preset. The button is the dialog's own trigger (hasTrigger), so
 * the window grows out of it as it opens, shrinks back into it as it closes,
 * and hands focus back to it. Where and how the window shows is the dialog's:
 * placement, side, align, mode and backdrop, so the same element opens a
 * centred window, a sheet along an edge, a card over the button or one beside
 * it with an arrow. openFrom(element) grows it out of any other element
 * instead, and the button hides while that element is the anchor.
 *
 *   <ui-morph .state.text=${'Details'} .state.heading=${'Node details'}>
 *     …window content…
 *   </ui-morph>
 */
export class UIMorph extends UIDialog {
	static url = import.meta.url;
	// Merges over ui-dialog's state: the window grows out of its trigger and closes from its bar.
	static state = {
		entrance: 'grow',
		showClose: true,
	};
	eventPrefix() {
		return 'morph';
	}
	hasTrigger() {
		return true;
	}
}
customElements.define('ui-morph', UIMorph);
