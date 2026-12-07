/**
 * <i0-component name="hourglass" tag="ui-hourglass" version="1.0.2">
 *
 * NAME: hourglass
 * TAG: ui-hourglass
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-hourglass — an hourglass whose sand runs. The top drains through
 * the neck, a stream falls, and a pile grows on the floor; then the
 * glass turns over and the next cycle starts. The frame is the ui-icon
 * hourglass glyph, so it takes the ui-icon sizes, and it paints in
 * currentColor. Unnamed it is decoration beside a word that already
 * says it; aria.label names it as an image. Under reduced motion the
 * sand rests half run through.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-hourglass .state.size=${'lg'}></ui-hourglass>
 *   <ui-hourglass .state.aria=${{ label: 'Waiting for input' }}></ui-hourglass>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIHourglass } from './index.js';
 *   const host = new UIHourglass({ size: 'sm', aria: { label: 'Waiting' } });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-icon
 * ui-spinner
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { composeAria, WebComponent } from 'uwc';
export class UIHourglass extends WebComponent {
	static url = import.meta.url;
	static styles = {
		hourglass: './index.css',
	};
	static state = {
		size: 'md',
		aria: {},
	};
	/**
	 * Whether the author named the hourglass with aria.label or aria.labelledby.
	 * @returns {boolean} True when it has a name.
	 */
	isNamed() {
		const record = composeAria({}, this.state.aria, null);
		return Boolean(record.label || record.labelledby);
	}
	hourglassRole() {
		return this.isNamed() ? 'img' : '';
	}
	/*
	 * Unnamed, it sits beside a word that already says it (a status cell's
	 * Waiting), so it stays out of the accessibility tree.
	 */
	hourglassAria() {
		return composeAria({
			hidden: this.isNamed() ? null : 'true',
		}, this.state.aria, ['hidden']);
	}
	render() {
		this.html`
			<span class="hourglass" data-direction="row" data-inline role=${this.hourglassRole} aria=${this.hourglassAria}>
				<ui-icon .state.name=${'hourglass'} .state.size=${this.state.size}></ui-icon>
				<span class="hourglass-sand" data-part="top"></span>
				<span class="hourglass-sand" data-part="stream"></span>
				<span class="hourglass-sand" data-part="pile"></span>
			</span>
		`;
	}
}
customElements.define('ui-hourglass', UIHourglass);
