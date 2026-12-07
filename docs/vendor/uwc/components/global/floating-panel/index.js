/**
 * <i0-component name="floating-panel" tag="ui-floating-panel" version="1.8.1">
 *
 * NAME: floating-panel
 * TAG: ui-floating-panel
 * VERSION: 1.8.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-floating-panel — a panel that grows out of its trigger and shrinks
 * back into it. It is a ui-dialog preset: its own trigger, a glass card
 * beside that trigger, and the dialog's window bar and footer bar, both
 * clear on the glass.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-floating-panel .state.text=${'Filters'} .state.heading=${'Filter results'}>
 *   <p>Only my accounts.</p>
 * </ui-floating-panel>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * floating-panel:open { open }
 * floating-panel:close { open, returnValue:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-window-title-bar
 * ui-window-footer-bar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIDialog } from 'uwc/dialog/index.js';
/*
 * `<ui-floating-panel>` — a panel that grows out of its trigger and shrinks
 * back into it: a ui-dialog preset that draws the dialog's own trigger. It
 * floats under the trigger, lined up with its start, in glass, over a dim
 * backdrop, with the window bar's heading and close. The page stays usable around it, and Escape, a press
 * outside and a scroll around the trigger close it. Its head, body and foot
 * rise in over the grow. The footer slot fills the foot, at its end, and the
 * foot shows only while that slot holds something.
 *
 * Usage:
 *   <ui-floating-panel .state.text=${'Filters ▾'} .state.heading=${'Filter results'}>
 *     …panel body…
 *     <div slot="footer">…actions…</div>
 *   </ui-floating-panel>
 * NB: the panel-title prop is `heading`, NOT `title` — `title` is a native
 * HTMLElement property (the tooltip), so `.title=` would never reach state.
 */
export class UIFloatingPanel extends UIDialog {
	static url = import.meta.url;
	static styles = {
		floatingPanel: './index.css',
	};
	// Merges over ui-dialog's state: the panel's way, place and look.
	static state = {
		mode: 'floating',
		placement: 'anchor',
		side: 'block-end',
		align: 'start',
		backdrop: 'dim',
		entrance: 'grow',
		style: 'glass',
		showClose: true,
	};
	eventPrefix() {
		return 'floating-panel';
	}
	hasTrigger() {
		return true;
	}
	// The panel sits close under its trigger, --space-2 at a 16px root: it draws no arrow to make room for.
	anchorGap() {
		return 4;
	}
}
customElements.define('ui-floating-panel', UIFloatingPanel);
