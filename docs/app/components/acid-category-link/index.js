/**
 * <i0-component name="acid-category-link" tag="acid-category-link" version="1.0.0">
 *
 * NAME: acid-category-link
 * TAG: acid-category-link
 * VERSION: 1.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * acid-category-link — one category in the docs navigation: its label,
 * its function count, and a pressed state. A press emits
 * acid-category-link:select with the category id.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <acid-category-link></acid-category-link>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAcidCategoryLink } from './index.js';
 *   const host = new UIAcidCategoryLink();
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-07
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
export class UIAcidCategoryLink extends WebComponent {
	static url = import.meta.url;
	static styles = {
		acidCategoryLink: './index.css',
	};
	static state = {
		id: '',
		label: '',
		count: 0,
		active: false,
	};
	pressedText() {
		return this.state.active ? 'true' : 'false';
	}
	handleLinkClick() {
		this.emit('acid-category-link:select', {
			id: this.state.id,
		});
	}
	render() {
		this.html`
			<button type="button" class="category-link" data-direction="row" data-align="center" data-justify="between" data-gap="sm" aria-pressed=${this.pressedText} @click=${this.handleLinkClick}>
				<span class="category-label">${this.state.label}</span>
				<span class="category-count">${this.state.count}</span>
			</button>
		`;
	}
}
customElements.define('acid-category-link', UIAcidCategoryLink);
