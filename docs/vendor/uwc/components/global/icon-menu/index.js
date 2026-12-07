/**
 * <i0-component name="icon-menu" tag="ui-icon-menu" version="1.3.3">
 *
 * NAME: icon-menu
 * TAG: ui-icon-menu
 * VERSION: 1.3.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-icon-menu — A menu whose button shows the icon of the option
 * picked. It is a static preset of ui-menu. The class has no methods.
 * selection single, iconFace, feature icon-menu, text empty, iconSwap
 * spring. The trigger shows the picked row's icon. Hover shows that
 * row's label. showValue also draws that label beside the glyph and is
 * off unless a host sets it. The model picker sets it. A pick
 * highlights the row. The old glyph spins out and the new one springs
 * in. Rows are ui-menu-item. A pick emits icon-menu:change { value,
 * item }.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-icon-menu .state.value=${'board'} .state.items=${[
 *     { value: 'board', label: 'Board', icon: 'layout-grid' },
 *     { value: 'list', label: 'List', icon: 'list' },
 *   ]} @icon-menu:change=${this.onView}></ui-icon-menu>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIIconMenu } from './index.js';
 *   const host = new UIIconMenu({
 *     value: 'board',
 *     items: [{ value: 'board', label: 'Board', icon: 'layout-grid' }],
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * icon-menu:change { value:string, item:object }
 * icon-menu:select { value:string, item:object, index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-menu
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIMenu } from 'uwc/menu/index.js';
/*
 * ui-icon-menu — ui-menu configured as an icon select. The trigger,
 * the panel, the rows, and the open flag are ui-menu. This preset
 * only sets state. The trigger shows the picked row's icon. The
 * tooltip is that row's label.
 */
export class UIIconMenu extends UIMenu {
	static url = import.meta.url;
	static state = {
		selection: 'single',
		iconFace: true,
		feature: 'icon-menu',
		text: '',
		iconSwap: 'spring',
	};
}
customElements.define('ui-icon-menu', UIIconMenu);
