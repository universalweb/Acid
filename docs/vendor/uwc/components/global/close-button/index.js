/**
 * <i0-component name="close-button" tag="ui-close-button" version="2.0.4">
 *
 * NAME: close-button
 * TAG: ui-close-button
 * VERSION: 2.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A close button. The name defaults to Close. A press emits
 * close-button:click. stroke is the width of the X, linecap the ends,
 * and hoverVariant is wash or iris. iris is the core iris effect: the
 * iris behavior and the effects.css paint. Under iris the face drops
 * its frost and its wash.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-close-button @close-button:click=${this.handleClose}></ui-close-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // close-button:click has no detail.data.
 * static state = {
 *   closed: false,
 * };
 * handleClose(domEvent) {
 *   this.state.closed = true;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * close-button:click
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import {
	composeAria,
	focusControl,
	WebComponent,
} from 'uwc';
// `<ui-close-button>` — drop-in × button with a built-in hover animation.
// Modals (and any other dismissible surface) should use this instead of
// rolling their own × so the animation stays consistent and the a11y label
// is correct by default.
export class UICloseButton extends WebComponent {
	static url = import.meta.url;
	static styles = {
		closeButton: './index.css',
	};
	static state = {
		aria: {},
		size: 'md',
		icon: 'x',
		// The cross's line width in its 24-unit box. Empty keeps the glyph's own 2.
		stroke: '',
		// The ends of the cross: round (the glyph's own), square or butt.
		linecap: 'round',
		/*
		 * How the button answers a pointer. wash tints the disc and turns the
		 * cross a quarter, red. iris is the core iris hover: the hover colour
		 * opens as a circle from where the pointer came in, the cross takes its
		 * ink, and the circle closes toward where the pointer went out.
		 */
		hoverVariant: 'wash',
	};
	handleClick() {
		this.emit('close-button:click', {});
	}
	/*
	 * HTMLElement.click() on this host does not click the inner button, so a
	 * surface or a test that clicks the host would press nothing. Land it on
	 * the button, as ui-icon-button does.
	 */
	click() {
		const button = this.refs.button;
		if (button) {
			button.click();
		}
	}
	/**
	 * A surface that hands focus to this button lands it on the inner button.
	 * @param {FocusOptions} [options] - Native focus options.
	 * @returns {void}
	 */
	focus(options) {
		focusControl(this, this.refs.button, options);
	}
	iconSize() {
		return this.state.size === 'sm' ? 'xs' : 'sm';
	}
	irisOn() {
		return this.state.hoverVariant === 'iris';
	}
	// The lane the core iris paints its circle in. Absent unless hoverVariant is iris.
	renderIris() {
		if (!this.irisOn()) {
			return '';
		}
		return this.htmlElement`<span class="close-button-iris" data-iris-lane aria-hidden="true"></span>`;
	}
	// A positive stroke is the cross's width; anything else keeps the glyph's own.
	iconStyle() {
		const stroke = Number(this.state.stroke);
		return {
			'--icon-stroke-width': stroke > 0 ? String(stroke) : null,
		};
	}
	/**
	 * The name defaults to Close.
	 * @returns {object} Normalized aria suffix map.
	 */
	buttonAria() {
		return composeAria({
			label: 'Close',
		}, this.state.aria, null);
	}
	render() {
		this.html`
			<button
				class="close-button"
				#button
				data-grid
				data-inline
				data-place-items="center"
				part="close"
				data-size=${this.state.size || 'md'}
				data-linecap=${this.state.linecap || 'round'}
				iris=${this.irisOn()}
				@click=${this.handleClick}
				aria=${this.buttonAria}>
				${this.renderIris()}
				<span class="close-button-face">
					<ui-icon class="close-button-icon" .state.name=${this.state.icon || 'x'} .state.size=${this.iconSize} style=${this.iconStyle}></ui-icon>
				</span>
			</button>
		`;
	}
}
customElements.define('ui-close-button', UICloseButton);
