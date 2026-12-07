/**
 * <i0-component name="list" tag="ui-list" version="1.2.0">
 *
 * NAME: list
 * TAG: ui-list
 * VERSION: 1.2.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Static display list. Authored rows slot first; items[] rows append.
 * Variants: check, bullet, ordered, plain.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-list variant=${'check'}>
 *     <ui-list-item checked>Ship the glyph</ui-list-item>
 *     <ui-list-item mark=${'negative'}>Rejected</ui-list-item>
 *     <ui-list-item mark=${'partial'}>In review</ui-list-item>
 *     <ui-list-item>Empty</ui-list-item>
 *   </ui-list>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIList } from './index.js';
 *   const host = new UIList({
 *     items: [{ label: 'Appended', mark: 'positive' }],
 *   });
 *   host.setAttribute('variant', 'check');
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { UIListItem } from 'uwc/list-item/index.js';
const VARIANTS = new Set([
	'check',
	'bullet',
	'ordered',
	'plain',
]);
export class UIList extends WebComponent {
	static url = import.meta.url;
	static styles = {
		list: './index.css',
	};
	static attrs = {
		variant: {
			state: 'variant',
		},
	};
	static state = {
		items: [],
		variant: 'bullet',
		size: 'md',
		tone: 'default',
	};
	listVariant() {
		const variant = this.state.variant;
		if (VARIANTS.has(variant)) {
			return variant;
		}
		return 'bullet';
	}
	isOrdered() {
		return this.listVariant() === 'ordered';
	}
	onConnect() {
		this.observe([
			'size',
			'tone',
			'variant',
		], this.syncHost);
		this.syncHost();
	}
	syncHost() {
		this.dataset.variant = this.listVariant();
		this.dataset.size = this.state.size || 'md';
		this.dataset.tone = this.state.tone || 'default';
	}
	listRoot() {
		if (this.isOrdered()) {
			return this.htmlElement`
				<ol class="list" role="list" data-direction="column"
					data-variant=${this.listVariant()}
					data-size=${this.state.size || 'md'}
					data-tone=${this.state.tone || 'default'}>
					<slot></slot>
					${this.list('items', UIListItem)}
				</ol>`;
		}
		return this.htmlElement`
			<ul class="list" role="list" data-direction="column"
				data-variant=${this.listVariant()}
				data-size=${this.state.size || 'md'}
				data-tone=${this.state.tone || 'default'}>
				<slot></slot>
				${this.list('items', UIListItem)}
			</ul>`;
	}
	render() {
		this.html`${this.listRoot}`;
	}
}
customElements.define('ui-list', UIList);
