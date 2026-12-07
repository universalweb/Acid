/**
 * <i0-component name="heart-button" tag="ui-heart-button" version="1.1.1">
 *
 * NAME: heart-button
 * TAG: ui-heart-button
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-heart-button — the favourite or like toggle. An icon button whose
 * heart is an outline at rest, turns red under a pointer, and fills red
 * with one beat when pressed. variant link is that heart with no face,
 * in the colour of the text around it. The owner writes pressed; a
 * press asks for the other state through heart-button:toggle.
 * Everything else is ui-icon-button.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-heart-button .state.pressed=${this.state.saved} @heart-button:toggle=${this.handleSaved}></ui-heart-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIHeartButton } from './index.js';
 *   const heart = new UIHeartButton({ pressed: false, tooltip: 'Like' });
 *   heart.addEventListener('heart-button:toggle', (domEvent) => {
 *     heart.state.pressed = domEvent.detail.data.pressed;
 *   });
 *   document.body.append(heart);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * heart-button:toggle
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-icon-button
 * ui-check-button
 * ui-maximize-button
 * ui-icon
 * ui-product-card
 * ui-product-detail
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { IconToggleBase } from 'uwc/icon-button/toggle.js';
/*
 * `<ui-heart-button>` — the one favourite or like toggle. An icon button whose
 * heart is an outline at rest, turns red under a pointer, and fills red with
 * one beat when pressed is true. The owner writes pressed: a press asks for the
 * other state through heart-button:toggle, and the button never flips itself,
 * so a save that was refused cannot show a filled heart. The toggle is
 * IconToggleBase, and everything else is ui-icon-button.
 */
export class UIHeartButton extends IconToggleBase {
	static url = import.meta.url;
	static styles = {
		heartButton: './index.css',
	};
	static state = {
		icon: 'heart',
		// The name stays the same in both states: pressed says which one it is.
		tooltip: 'Favourite',
		// The outline previews the red under a pointer that hovers.
		hoverTone: 'danger',
		emitName: 'heart-button:toggle',
	};
	/*
	 * Runs before the first render, so a heart that starts pressed is drawn
	 * filled, not swapped in. data-paint lets the sheet give a ghost or link
	 * heart the colour of the text around it: solid and outline keep their own.
	 */
	syncFace() {
		super.syncFace();
		this.state.iconFilled = this.state.pressed === true;
		this.dataset.paint = this.buttonVariant();
	}
}
customElements.define('ui-heart-button', UIHeartButton);
