/**
 * <i0-component name="cascade-select" tag="ui-cascade-select" version="1.2.5">
 *
 * NAME: cascade-select
 * TAG: ui-cascade-select
 * VERSION: 1.2.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-cascade-select — a ui-menu preset for a nested single selection.
 * Groups nest in items. children is not read. display is path.
 * deselectable is false. A leaf writes value and livePath and emits
 * cascade-select:change { value, path, item }. path is only the inbound
 * seed. The panel, the rows, and the open flag are ui-menu.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-cascade-select
 *   .state.items=${this.state.places}
 *   .state.placeholder=${'City'}
 *   .state.path=${this.state.path}
 *   @cascade-select:change=${this.handlePath}></ui-cascade-select>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // cascade-select:change detail.data is value, path, item.
 * // path on the event is the path that was picked. The state key path is the seed, and a pick does not write it.
 * static state = {
 *   path: [],
 *   places: [
 *     {
 *       label: 'Australia',
 *       value: 'au',
 *       items: [
 *         {
 *           label: 'Sydney',
 *           value: 'syd',
 *         },
 *         {
 *           label: 'Melbourne',
 *           value: 'mel',
 *         },
 *       ],
 *     },
 *   ],
 * };
 * handlePath(domEvent) {
 *   this.state.path = domEvent.detail.data.path;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * cascade-select:change { value:string, path:array, item:object }
 * cascade-select:select { value:string, item:object, index:number, href:string, path:array }
 * cascade-select:group-change { item:object, path:array }
 * cascade-select:open
 * cascade-select:close
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIMenu } from 'uwc/menu/index.js';
/**
 * ui-cascade-select — path face on ui-menu. Groups open a submenu.
 * A leaf commits the root value and the live path. deselectable stays
 * false, so a second click does not clear the leaf.
 */
export class UICascadeSelect extends UIMenu {
	static url = import.meta.url;
	static state = {
		selection: 'single',
		display: 'path',
		feature: 'cascade-select',
		text: '',
	};
}
customElements.define('ui-cascade-select', UICascadeSelect);
