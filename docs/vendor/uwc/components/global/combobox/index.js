/**
 * <i0-component name="combobox" tag="ui-combobox" version="1.3.5">
 *
 * NAME: combobox
 * TAG: ui-combobox
 * VERSION: 1.3.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-combobox — A text field that filters a list of options as you
 * type, and picks one. It is a static preset of ui-menu. The class has
 * no methods. selection single, editable, feature combobox,
 * forceSelection, showClear, fullwidth, filterUsesEmptyMessage,
 * closeOnLeave false, open false, text empty, placeholder Search…,
 * emptyMessage No results. filterFields are label and value. An exact
 * label match picks that option and emits combobox:change { value, item
 * }. An emptied input commits '' and emits { value: '', item: null }
 * even with forceSelection. Any other draft reverts. The clear button
 * shows after a pick and clears the value. combobox:input fires while
 * typing. clearItems() is inherited and sets items to []. Rows are
 * ui-menu-item.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-combobox
 *   .state.items=${this.state.items}
 *   .state.placeholder=${'Search'}
 *   @combobox:change=${this.handlePick}></ui-combobox>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // combobox:change detail.data is value, item. An emptied field sends value '' and item null.
 * // combobox:input detail.data is value, and it fires while typing.
 * static state = {
 *   items: [
 *     {
 *       value: 'fast',
 *       label: 'Fast',
 *     },
 *     {
 *       value: 'final',
 *       label: 'Final',
 *     },
 *   ],
 *   picked: '',
 * };
 * handlePick(domEvent) {
 *   this.state.picked = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * combobox:change { value:string, item:object or null }
 * combobox:input { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIMenu } from 'uwc/menu/index.js';
const FILTER_FIELDS = ['label', 'value'];
/**
 * ui-combobox — ui-menu configured as a combobox. The face, filter,
 * popover, rows, open flag, and clear control are ui-menu. This preset
 * only sets state.
 */
export class UICombobox extends UIMenu {
	static url = import.meta.url;
	static state = {
		selection: 'single',
		editable: true,
		feature: 'combobox',
		placeholder: 'Search…',
		text: '',
		emptyMessage: 'No results.',
		filterFields: FILTER_FIELDS,
		// A draft that is not exactly one option label does not become the value.
		// An emptied input still commits ''.
		forceSelection: true,
		// A forced-open demo must stay up when the pointer is elsewhere.
		closeOnLeave: false,
		// The same clear control the menu edit and filter demos show after a pick.
		showClear: true,
		// The host fills its field. The menu fullwidth rule covers the entry.
		fullwidth: true,
		// A filter miss paints emptyMessage.
		filterUsesEmptyMessage: true,
	};
}
customElements.define('ui-combobox', UICombobox);
