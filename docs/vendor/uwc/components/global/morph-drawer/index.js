/**
 * <i0-component name="morph-drawer" tag="ui-morph-drawer" version="2.0.3">
 *
 * NAME: morph-drawer
 * TAG: ui-morph-drawer
 * VERSION: 2.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-morph-drawer — A button that opens a drawer growing out of itself,
 * a full-height sheet at the end edge that shrinks back into the button
 * on close. It is a trigger and a ui-drawer with the grow entrance, so
 * it takes every drawer option through drawerState. openFrom(anchor)
 * grows it out of any element instead, such as a tile or a menu row.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-morph-drawer .state.text=${'Details'} .state.heading=${'Node details'}>
 *   <p>Public key and address.</p>
 * </ui-morph-drawer>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * drawer:open { open }
 * drawer:close { open }
 * drawer:after-close { open }
 * drawer:resize { size:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-16
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIDrawer } from 'uwc/drawer/index.js';
/*
 * `<ui-morph-drawer>` — a drawer with its own trigger: the ui-drawer preset
 * that draws the dialog's trigger, as ui-morph does. A press on the trigger
 * opens the drawer growing out of it (the grow entrance), and the close
 * shrinks it back in. It is plain, at the end side, with its heading on the
 * start edge: the flush full-height sheet this component has always drawn.
 * Every other drawer key is its own, and so are the drawer's events
 * (drawer:open, drawer:close, drawer:after-close, drawer:cancel).
 *
 * Two keys hold an element by reference, and either hides the trigger:
 * - anchor — openFrom(element) writes it for one open, and the drawer grows
 *   out of the element and shrinks back into it. It gets no listener, so a
 *   launcher that calls openFrom itself never opens the drawer twice.
 * - opener — a button of the page handed over to be the trigger.
 *
 *   <ui-morph-drawer .state.text=${'Details ▸'} .state.heading=${'Node details'}>
 *     …drawer content…
 *   </ui-morph-drawer>
 */
export class UIMorphDrawer extends UIDrawer {
	static url = import.meta.url;
	static styles = {
		morphDrawer: './index.css',
	};
	// Merges over the drawer's state: the plain sheet, its title on the start edge, grown out of its trigger.
	static state = {
		variant: 'plain',
		headAlign: 'start',
		entrance: 'grow',
	};
	hasTrigger() {
		return true;
	}
}
customElements.define('ui-morph-drawer', UIMorphDrawer);
