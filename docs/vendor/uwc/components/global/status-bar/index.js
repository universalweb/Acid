/**
 * <i0-component name="status-bar" tag="ui-status-bar" version="1.1.2">
 *
 * NAME: status-bar
 * TAG: ui-status-bar
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A bar along the bottom. items draw ui-status-cell rows in the start.
 * The end slot is the trailing region: a ui-status-cell there is a cell
 * on the right, such as a connection light.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-status-bar .state.items=${this.state.cells}></ui-status-bar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   cells: [
 *     {
 *       label: 'Branch',
 *       value: 'main',
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/region-bar/index.js';
import { WebComponent } from 'uwc';
import { UIStatusCell } from 'uwc/status-cell/index.js';
// `<ui-status-bar>` — a bottom-fixed status bar. Composes `<ui-region-bar>`: the
// `items` config renders as `<ui-status-cell>`s in the start region; the `end`
// slot takes a trailing region (e.g. a `<ui-status-cell>` connection light). Pure chrome — no
// app content baked in. Per-cell `hidden` drops a cell reactively (the `filter`
// keep-predicate), and the inter-cell separator is positional CSS (status-cell/index.css)
// gated by the shared `dividers` flag — no per-item enrichment.
export class UIStatusBar extends WebComponent {
	static url = import.meta.url;
	static styles = {
		statusBar: './index.css',
	};
	static state = {
		items: [],
		dividers: true,
	};
	// A cell keys by its id, else its stable label: a glyph-only cell has no label.
	cellKey(item) {
		return item.id ?? item.label;
	}
	render() {
		this.html`
			<ui-region-bar class="status-bar">
				<div slot="start" class="status-cells scroll-fade-inline scroll-fade-adaptive" data-direction="row" data-align="center" ?data-flat=${!this.state.dividers}>
					${this.filter('items', UIStatusCell, 'hidden', this.cellKey)}
				</div>
				<slot slot="end" name="end"></slot>
			</ui-region-bar>
		`;
	}
}
customElements.define('ui-status-bar', UIStatusBar);
