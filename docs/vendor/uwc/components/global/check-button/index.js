/**
 * <i0-component name="check-button" tag="ui-check-button" version="1.2.2">
 *
 * NAME: check-button
 * TAG: ui-check-button
 * VERSION: 1.2.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-check-button — the done, watched or complete toggle. An icon
 * button whose check is a quiet stroke at rest, takes the done colour
 * under a pointer, and sits bold on a solid face in that colour when
 * pressed. variant link keeps the clear face and colours the check
 * itself, and variant box is a checklist's empty square. Turning on,
 * the check pulls back and writes itself again. The owner writes
 * pressed; a press asks for the other state through
 * check-button:toggle. Everything else is ui-icon-button.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-check-button .state.tooltip=${'Watched'} .state.pressed=${this.state.watched} @check-button:toggle=${this.handleWatched}></ui-check-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UICheckButton } from './index.js';
 *   const check = new UICheckButton({ pressed: false, tooltip: 'Watched' });
 *   check.addEventListener('check-button:toggle', (domEvent) => {
 *     check.state.pressed = domEvent.detail.data.pressed;
 *   });
 *   document.body.append(check);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * check-button:toggle
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-heart-button
 * ui-icon-button
 * ui-icon
 * ui-hero-section
 * ui-checkbox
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
 * `<ui-check-button>` — the one done, watched or complete toggle. An icon
 * button whose check is a quiet stroke at rest, takes the done colour under a
 * pointer, and sits bold on a solid face in that colour when pressed is true.
 * variant link keeps the clear face: the check itself takes the done colour.
 * variant box is a checklist's empty square: an outline face with no check
 * until it is pressed. Turning on, the check pulls back to its tip and writes
 * itself again from the short arm. The owner writes pressed: a press asks for the other state
 * through check-button:toggle, and the button never flips itself. The toggle
 * is IconToggleBase, and everything else is ui-icon-button.
 */
export class UICheckButton extends IconToggleBase {
	static url = import.meta.url;
	static styles = {
		checkButton: './index.css',
	};
	static state = {
		icon: 'check',
		// The name stays the same in both states: pressed says which one it is.
		tooltip: 'Done',
		// The check previews the done colour under a pointer that hovers.
		hoverTone: 'success',
		emitName: 'check-button:toggle',
	};
	/*
	 * Pressed is the solid face in the done colour. link stays link: the
	 * glyph carries the state, and a solid fill would put the face back. box
	 * paints the outline face at rest.
	 */
	buttonVariant() {
		if (this.state.pressed === true && this.glyphOnly() !== true) {
			return 'solid';
		}
		if (this.state.variant === 'box') {
			return 'outline';
		}
		return super.buttonVariant();
	}
	// box is the checklist square: the sheet hides the check while it is not pressed.
	syncFace() {
		super.syncFace();
		this.toggleAttribute('data-box', this.state.variant === 'box');
	}
	buttonTone() {
		if (this.state.pressed === true) {
			return 'success';
		}
		return super.buttonTone();
	}
	/*
	 * On the solid face the check takes the face's own text colour. The hover
	 * tone is the face's colour, so it would hide the check there. link has
	 * no face: the tone is the done colour, and dropping it would let the
	 * link hover colour repaint a pressed check.
	 */
	hostHoverTone() {
		if (this.state.pressed === true && this.glyphOnly() !== true) {
			return '';
		}
		return super.hostHoverTone();
	}
}
customElements.define('ui-check-button', UICheckButton);
