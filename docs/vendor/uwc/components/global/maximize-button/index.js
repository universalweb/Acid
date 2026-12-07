/**
 * <i0-component name="maximize-button" tag="ui-maximize-button" version="1.1.2">
 *
 * NAME: maximize-button
 * TAG: ui-maximize-button
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-maximize-button — the one maximize and restore toggle. An icon
 * button whose glyph turns into its other shape when maximized changes:
 * maximize-2 into minimize-2, or for kind fullscreen maximize into
 * minimize. The owner writes maximized; a press asks for the other
 * state with maximize-button:toggle and the button never flips itself.
 * The tooltip names the press it offers (Maximize or Restore,
 * Fullscreen or Exit fullscreen) and also names the button. An owner
 * gives both names in its own words with growTooltip and shrinkTooltip.
 * Size, variant, tone and radius are ui-icon-button's.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-maximize-button .state.maximized=${this.state.maximized} @maximize-button:toggle=${this.handleMaximize}></ui-maximize-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIMaximizeButton } from './index.js';
 *   const host = new UIMaximizeButton({ maximized: false });
 *   host.addEventListener('maximize-button:toggle', (event) => {
 *     host.state.maximized = event.detail.data.maximized;
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * maximize-button:toggle { maximized }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-icon-button
 * ui-close-button
 * ui-modal
 * ui-panel
 * ui-expandable-card
 * ui-video-player
 * ui-media-toolbar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { IconButtonBase } from 'uwc/icon-button/index.js';
/*
 * The glyph each state shows, and the name of the press it offers. The
 * tooltip is that name, so it also names the button.
 */
const KINDS = {
	maximize: {
		growIcon: 'maximize-2',
		shrinkIcon: 'minimize-2',
		growLabel: 'Maximize',
		shrinkLabel: 'Restore',
	},
	fullscreen: {
		growIcon: 'maximize',
		shrinkIcon: 'minimize',
		growLabel: 'Fullscreen',
		shrinkLabel: 'Exit fullscreen',
	},
};
/*
 * `<ui-maximize-button>` — the one maximize ↔ restore toggle. An icon button
 * whose glyph turns into its other shape when maximized changes. The owner
 * writes maximized: a press asks for the other state through
 * maximize-button:toggle, and the button never flips itself, so a refused
 * request cannot show the wrong glyph. Everything else is ui-icon-button.
 */
export class UIMaximizeButton extends IconButtonBase {
	static url = import.meta.url;
	static styles = {
		maximizeButton: './index.css',
	};
	static state = {
		// Which glyph shows. The owner writes it.
		maximized: false,
		// maximize (a window or a surface) or fullscreen (the Fullscreen API).
		kind: 'maximize',
		// The owner's names for the two presses, in its own words. Empty keeps the kind's.
		growTooltip: '',
		shrinkTooltip: '',
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'maximized',
			'kind',
			'growTooltip',
			'shrinkTooltip',
		], this.syncFace);
		this.syncFace();
	}
	kindEntry() {
		return KINDS[this.state.kind] ?? KINDS.maximize;
	}
	// Runs before the first render, so the first glyph is drawn, not swapped in.
	syncFace() {
		const entry = this.kindEntry();
		const maximized = this.state.maximized === true;
		this.state.icon = maximized ? entry.shrinkIcon : entry.growIcon;
		// Every falsy name, the empty default included, keeps the kind's own.
		this.state.tooltip = maximized ? this.state.shrinkTooltip || entry.shrinkLabel : this.state.growTooltip || entry.growLabel;
	}
	handleActivate() {
		if (this.state.disabled || this.state.loading) {
			return;
		}
		this.emit('maximize-button:toggle', {
			maximized: this.state.maximized !== true,
		});
	}
}
customElements.define('ui-maximize-button', UIMaximizeButton);
