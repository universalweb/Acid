/**
 * <i0-component name="listbox" tag="ui-listbox" version="1.3.4">
 *
 * NAME: listbox
 * TAG: ui-listbox
 * VERSION: 1.3.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-listbox — A list of options shown in place, for picking one or
 * several. It is an inline ui-menu. Single or multiple. Select-all is
 * showToggleAll. A second click clears a single value because
 * deselectable is true. Rows only, no face. listbox:change is { value,
 * values, item, items }. values is the inbound seed and the live set is
 * liveValues.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-listbox
 *   .state.items=${this.state.items}
 *   .state.value=${this.state.value}
 *   @listbox:change=${this.handlePick}></ui-listbox>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // listbox:change detail.data is value, values, item, items.
 * static state = {
 *   value: 'a',
 *   items: [
 *     {
 *       value: 'a',
 *       label: 'Alpha',
 *     },
 *     {
 *       value: 'b',
 *       label: 'Beta',
 *     },
 *   ],
 * };
 * handlePick(domEvent) {
 *   this.state.value = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * listbox:change { value:string or null, values:array, item:object or null, items:array }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	hasValue,
	isArray,
	isString,
} from 'uwc';
import { UIMenu } from 'uwc/menu/index.js';
/**
 * Selection key for a standard item.
 * @param {object} item - Component-standard item.
 * @returns {*} value, else id, else empty string.
 */
export function listboxItemValue(item) {
	if (!item) {
		return '';
	}
	if (hasValue(item.value)) {
		return item.value;
	}
	if (hasValue(item.id)) {
		return item.id;
	}
	return '';
}
/**
 * Visible label for a standard item.
 * @param {object} item - Component-standard item.
 * @returns {string} label, else stringified value.
 */
export function listboxItemLabel(item) {
	if (!item) {
		return '';
	}
	if (isString(item.label) && item.label) {
		return item.label;
	}
	return String(listboxItemValue(item));
}
/**
 * Key for list()/filter() rows.
 * @param {object} item - Component-standard item.
 * @returns {string|number} id, else value.
 */
export function listboxItemKey(item) {
	return item?.id ?? listboxItemValue(item);
}
/**
 * ui-listbox — inline ui-menu. The panel, the rows, the filter, select-all
 * and the keyboard are the menu. This preset widens listbox:change.
 */
export class UIListbox extends UIMenu {
	static url = import.meta.url;
	static state = {
		inline: true,
		selection: 'single',
		feature: 'listbox',
		deselectable: true,
		showToggleAll: false,
		filterFields: [
			'label',
			'value',
		],
		filterPlaceholder: 'Filter…',
		emptyMessage: 'No results.',
		filterUsesEmptyMessage: true,
		maxHeight: '16rem',
		text: '',
	};
	/**
	 * Values for listbox:change. Multiple reads the live set. Single is
	 * the committed value, or nothing when it is clear.
	 * @returns {Array} A copy.
	 */
	reportedValues() {
		if (this.isMultiple()) {
			const live = this.selectedValues();
			if (!isArray(live)) {
				return [];
			}
			return live.slice();
		}
		const current = this.state.value ?? '';
		if (current === '') {
			return [];
		}
		return [current];
	}
	/**
	 * listbox:change keeps { value, values, item, items }. A multiple
	 * toggle notes the row on changeNote. Select-all has no note, so
	 * value and item are null.
	 * @param {object} payload - Menu change fields.
	 * @returns {void}
	 */
	emitSelectionChange(payload) {
		let value = null;
		if (Object.hasOwn(payload, 'value')) {
			value = payload.value;
		} else if (this.changeNote) {
			value = this.changeNote.value;
		}
		let item = null;
		if (Object.hasOwn(payload, 'item')) {
			item = payload.item;
		} else if (this.changeNote) {
			item = this.changeNote.item;
		}
		let values = this.reportedValues();
		if (isArray(payload.values)) {
			values = payload.values.slice();
		}
		let items = this.itemsForValues(values);
		if (isArray(payload.items)) {
			items = payload.items;
		}
		this.changeNote = null;
		this.emit('listbox:change', {
			value,
			values,
			item,
			items,
		});
	}
}
customElements.define('ui-listbox', UIListbox);
