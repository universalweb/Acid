/**
 * <i0-component name="select" tag="ui-select" version="1.2.4">
 *
 * NAME: select
 * TAG: ui-select
 * VERSION: 1.2.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-select — A drop-down list for picking one option, on the browser's
 * own select. It is a static preset of ui-menu. The class has no
 * methods. selection single, native, feature select, placeholder empty,
 * text empty. The face is a real select. A pick emits select:select and
 * select:change { value, item }. An item with value '' is an ordinary
 * option. The panel does not open. ui-menu with selection single is the
 * preferred single-choice control, because its rows, icons, search and
 * styling are open to the page, and ui-select is for when the browser's
 * own select is the point, such as the phone's own picker.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-select
 *   .state.label=${'Plan'}
 *   .state.items=${this.state.items}
 *   @select:change=${this.handlePick}></ui-select>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // select:change detail.data is value, item.
 * // select:select detail.data is value, item, index.
 * // The face is a real select: selection is single and native is on.
 * static state = {
 *   picked: '',
 *   items: [
 *     {
 *       label: 'Solo',
 *       value: 'solo',
 *     },
 *     {
 *       label: 'Team',
 *       value: 'team',
 *     },
 *   ],
 * };
 * handlePick(domEvent) {
 *   this.state.picked = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * select:select { value:any, item:object, index:number }
 * select:change { value:any, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-menu
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIMenu } from 'uwc/menu/index.js';
/**
 * ui-select — ui-menu configured as a native select. The face, options,
 * value, and form value are ui-menu. This preset only sets state.
 */
export class UISelect extends UIMenu {
	static url = import.meta.url;
	static state = {
		selection: 'single',
		native: true,
		feature: 'select',
		placeholder: '',
		text: '',
	};
}
customElements.define('ui-select', UISelect);
