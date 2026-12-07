/**
 * <i0-component name="table-cell" tag="ui-table-cell" version="1.1.3">
 *
 * NAME: table-cell
 * TAG: ui-table-cell
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One cell of a table row. The row holds it. It paints text, or an icon
 * and the text.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-table
 *   .state.columns=${this.state.columns}
 *   .state.items=${this.state.rows}></ui-table>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // The table holds each row. The row holds each cell and stamps text from the column key.
 * static state = {
 *   columns: [
 *     {
 *       key: 'label',
 *       label: 'Part',
 *     },
 *     {
 *       key: 'tokens',
 *       label: 'Tokens',
 *       align: 'end',
 *     },
 *   ],
 *   rows: [
 *     {
 *       id: 'system',
 *       label: 'System prompt',
 *       tokens: '3.1K',
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
import { isCustomElementConstructor } from 'uwc/core/template/list.js';
export { isCustomElementConstructor as isCellComponent };
export class UITableCell extends WebComponent {
	static url = import.meta.url;
	static useShadow = false;
	static styles = {
		tableCell: './index.css',
	};
	static state = {
		key: '',
		text: '',
		align: 'start',
		value: null,
		item: null,
		tone: '',
		// A ui-icon name painted before the text in the same cell, and its ui-icon tone.
		icon: '',
		iconTone: '',
		renderCell: null,
		inner: [],
	};
	/* Class value for list() — a method ref would be treated as a light-row fn. */
	cellKind = null;
	render() {
		if (isCustomElementConstructor(this.state.renderCell)) {
			this.cellKind = this.state.renderCell;
			this.html`<td class="table-cell" data-text-align=${this.state.align}>${this.list('inner', this.cellKind)}</td>`;
			return;
		}
		if (this.state.icon) {
			this.html`<td class="table-cell" data-text-align=${this.state.align} data-tone=${this.state.tone}><span class="table-cell-label" data-direction="row" data-inline data-align="center" data-gap="sm"><ui-icon .state.name=${this.state.icon} .state.size=${'sm'} .state.tone=${this.state.iconTone}></ui-icon><span>${this.state.text}</span></span></td>`;
			return;
		}
		this.html`<td class="table-cell" data-text-align=${this.state.align} data-tone=${this.state.tone}>${this.state.text}</td>`;
	}
}
customElements.define('ui-table-cell', UITableCell);
