/**
 * <i0-component name="detail-list" tag="ui-detail-list" version="1.3.9">
 *
 * NAME: detail-list
 * TAG: ui-detail-list
 * VERSION: 1.3.9
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Compact labelled key/value grid. A copyable row is a ui-copy-button:
 * the value is the click target and the glyph trails it. A value cuts
 * at its cell's edge and, while cut, carries its full text as a
 * tooltip, shown as written (tooltipVerbatim), or wraps onto the lines
 * it needs when wrap is set. Every row keeps room on each side, so a
 * list set straight into a panel or a drawer does not run into its
 * edge.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-detail-list .state.columns=${2} .state.items=${[
 *     { label: 'Hash', value: '0x9f3a', mono: true, copy: true },
 *     { label: 'Status', value: 'Confirmed' },
 *   ]}></ui-detail-list>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIDetailList } from './index.js';
 *   const host = new UIDetailList({
 *     columns: 2,
 *     items: [
 *       { label: 'Hash', value: '0x9f3a', mono: true, copy: true },
 *       { label: 'Status', value: 'Confirmed' },
 *     ],
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * detail-list:copy { label:string, value:string }
 * toast:notify { message:string, itemType:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/copy-button/index.js';
import { WebComponent } from 'uwc';
const MAXIMUM_COLUMNS = 4;
export class UIDetailList extends WebComponent {
	static url = import.meta.url;
	static styles = {
		detailList: './index.css',
	};
	static state = {
		items: [],
		columns: 1,
		toast: false,
		// True lets a value take the lines it needs; false keeps it on one line and cuts it.
		wrap: false,
	};
	/*
	 * Feature-light pair row — copyable rows host ui-copy-button. A value on
	 * one line cuts with an ellipsis, so its cell carries the full text as a
	 * tooltip that shows only while the value is cut (tooltipCut).
	 */
	detailPairRow(pair) {
		if (pair?.copy === true) {
			return this.partial`
				<div class="detail-list-pair">
					<dt class="detail-list-label">${pair?.label || ''}</dt>
					<dd class="detail-list-value" ?data-mono=${pair?.mono === true} tooltip=${pair?.value ?? ''} tooltipVerbatim tooltipCut=${'.detail-list-copy-value'}>
						<ui-copy-button
							class="detail-list-copy"
							.state.value=${pair?.value ?? ''}
							.state.display=${'icon'}
							.state.text=${this.copyName(pair)}
							@copy-button:copy=${this.onRowCopy}>
							<span class="detail-list-copy-value">${pair?.value ?? ''}</span>
						</ui-copy-button>
					</dd>
				</div>`;
		}
		return this.partial`
			<div class="detail-list-pair">
				<dt class="detail-list-label">${pair?.label || ''}</dt>
				<dd class="detail-list-value" ?data-mono=${pair?.mono === true} tooltip=${pair?.value ?? ''} tooltipVerbatim tooltipCut>${pair?.value ?? ''}</dd>
			</div>`;
	}
	/**
	 * Icon-only name. The visible text is the slotted value, not this label.
	 * @param {object} pair - One row.
	 * @returns {string} Accessible name.
	 */
	copyName(pair) {
		const label = pair?.label ?? '';
		if (label) {
			return `Copy ${label}`;
		}
		return 'Copy';
	}
	/**
	 * Toast text for one row. The label is part of the message so two rows do not announce the same word.
	 * @param {object} pair - One row.
	 * @returns {string} toast:notify message for a successful copy.
	 */
	copiedToast(pair) {
		const label = pair?.label ?? '';
		if (label) {
			return `Copied ${label}`;
		}
		return 'Copied';
	}
	/**
	 * The button owns the flash and the clipboard write. Toast stays here:
	 * an unchanged row is not rebuilt, so a toast flag baked into the button
	 * would stay at whatever the first paint saw.
	 * @param {CustomEvent} domEvent - copy-button:copy.
	 * @param {object} item - The list row.
	 */
	onRowCopy(domEvent, item) {
		const data = domEvent.detail?.data;
		this.emit('detail-list:copy', {
			label: item?.label ?? '',
			value: data?.value ?? '',
		});
		if (this.state.toast !== true) {
			return;
		}
		this.emit('toast:notify', {
			message: this.copiedToast(item),
			itemType: 'success',
		});
	}
	pairKey(pair) {
		return pair.label;
	}
	isWrapped() {
		return this.state.wrap === true;
	}
	/*
	 * Open-ended `columns` is clamped to 1..4. Last-row border rules are
	 * enumerated per data-columns — :nth-child cannot read a custom property.
	 */
	columnCount() {
		const raw = Math.trunc(Number(this.state.columns));
		if (!(raw > 0)) {
			return 1;
		}
		if (raw > MAXIMUM_COLUMNS) {
			return MAXIMUM_COLUMNS;
		}
		return raw;
	}
	render() {
		this.dataset.columns = String(this.columnCount());
		this.html`
			<dl class="detail-list" ?data-wrapped=${this.isWrapped} style=${`--detail-list-columns:${this.columnCount()}`}>
				${this.list('items', this.detailPairRow, this.pairKey)}
			</dl>
		`;
	}
}
customElements.define('ui-detail-list', UIDetailList);
