/**
 * <i0-component name="disclosure-arrow" tag="ui-disclosure-arrow" version="1.0.3">
 *
 * NAME: disclosure-arrow
 * TAG: ui-disclosure-arrow
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-disclosure-arrow — disclosure caret for trees and expandable rows.
 * A chevron that points to the inline end while closed and turns a
 * quarter to point down when expanded. It turns with rotate, not a path
 * morph, so every current engine animates it.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-button .state.variant=${'ghost'} .state.tone=${'muted'} .state.size=${'sm'}
 *     .state.aria=${this.caretAria} @button:click=${this.toggle}>
 *     <ui-disclosure-arrow slot="lead" .state.expanded=${this.state.open}></ui-disclosure-arrow>
 *   </ui-button>
 *   <!-- caretAria() returns { label: this.state.open ? 'Collapse' : 'Expand' } -->
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIDisclosureArrow } from './index.js';
 *   const arrow = new UIDisclosureArrow({ expanded: true });
 *   document.body.append(arrow);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-invert-arrow
 * ui-plus-minus
 * ui-json-row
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
export class UIDisclosureArrow extends WebComponent {
	static url = import.meta.url;
	static styles = {
		disclosureArrow: './index.css',
	};
	static state = {
		size: 'sm',
		expanded: false,
	};
	onConnect() {
		this.observe('expanded', this.syncExpanded);
		this.syncExpanded(this.state.expanded);
	}
	// The host attribute drives the turn, so the motion stays in CSS.
	syncExpanded(next) {
		this.toggleAttribute('data-expanded', next === true);
	}
	render() {
		this.html`
			<ui-icon
				class="disclosure-arrow-icon"
				aria-hidden="true"
				.state.name=${'chevron-right'}
				.state.size=${this.state.size || 'sm'}>
			</ui-icon>
		`;
	}
}
customElements.define('ui-disclosure-arrow', UIDisclosureArrow);
