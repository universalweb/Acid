/**
 * <i0-component name="invert-arrow" tag="ui-invert-arrow" version="1.0.2">
 *
 * NAME: invert-arrow
 * TAG: ui-invert-arrow
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A caret that folds to the opposite point when its parent marks it
 * inverted. The parent owns that flag, and the glyph turns rather than
 * swapping.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-invert-arrow .state.name=${'chevron-down'}></ui-invert-arrow>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
const CHEVRON_DOWN = 'M6 9L12 15L18 9';
export class UIInvertArrow extends WebComponent {
	static url = import.meta.url;
	static styles = {
		invertArrow: './index.css',
	};
	static state = {
		name: 'chevron-down',
		size: 'sm',
		inverted: false,
	};
	onConnect() {
		this.observe('inverted', this.syncInverted);
		this.syncInverted(this.state.inverted);
	}
	syncInverted(next) {
		this.toggleAttribute('data-inverted', next === true);
	}
	render() {
		this.html`
			<ui-icon
				class="invert-arrow-icon"
				.state.name=${this.state.name || 'chevron-down'}
				.state.size=${this.state.size || 'sm'}
				.state.path=${CHEVRON_DOWN}>
			</ui-icon>
		`;
	}
}
customElements.define('ui-invert-arrow', UIInvertArrow);
