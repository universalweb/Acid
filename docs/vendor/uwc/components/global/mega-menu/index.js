/**
 * <i0-component name="mega-menu" tag="ui-mega-menu" version="1.0.0">
 *
 * NAME: mega-menu
 * TAG: ui-mega-menu
 * VERSION: 1.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A site nav strip whose one panel opens across the window, flush under
 * the bar it sits in. Each item's groups are columns of links, and a
 * hover on another trigger slides the next panel in. In a ui-app-bar
 * the columns start where the bar's regions do. A preset of
 * ui-nav-section.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-app-bar .state.contentWidth=${'measure'}>
 *   <ui-text slot="start" .state.variant=${'h5'}>Atlas</ui-text>
 *   <ui-mega-menu slot="center"
 *     .state.items=${this.state.items}
 *     @nav-section:select=${this.handleSelect}></ui-mega-menu>
 * </ui-app-bar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // nav-section:select detail.data is id, item, index, href.
 * static state = {
 *   picked: '',
 *   items: [
 *     {
 *       id: 'industry',
 *       label: 'By industry',
 *       groups: [
 *         {
 *           id: 'retail',
 *           label: 'Retail',
 *           items: [
 *             {
 *               id: 'list-growth',
 *               label: 'Email list growth',
 *               href: '/retail/list-growth',
 *             },
 *             {
 *               id: 'sms',
 *               label: 'SMS marketing',
 *               href: '/retail/sms',
 *             },
 *           ],
 *         },
 *         {
 *           id: 'publishers',
 *           label: 'Publishers',
 *           items: [
 *             {
 *               id: 'audiences',
 *               label: 'Audience intelligence',
 *               href: '/publishers/audiences',
 *             },
 *           ],
 *         },
 *       ],
 *     },
 *     {
 *       id: 'pricing',
 *       label: 'Pricing',
 *       href: '/pricing',
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.href;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * nav-section:open { id:string, index:number }
 * nav-section:close { id:string, index:number }
 * nav-section:select { id:string, item:object, index:number, href:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-nav-section
 * ui-app-bar
 * ui-nav-group
 * ui-section
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UINavSection } from 'uwc/nav-section/index.js';
/**
 * ui-mega-menu — ui-nav-section configured to open its one panel across the
 * window, under the bar it sits in. The strip, the panes, the columns and the
 * events are ui-nav-section's. This preset only sets state. A phone has no
 * room for the strip, so under the md width it folds into the menu button.
 */
export class UIMegaMenu extends UINavSection {
	static url = import.meta.url;
	static state = {
		panelWidth: 'full',
		collapseBelow: 'md',
	};
}
customElements.define('ui-mega-menu', UIMegaMenu);
