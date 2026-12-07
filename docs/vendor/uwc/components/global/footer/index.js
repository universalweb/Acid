/**
 * <i0-component name="footer" tag="ui-footer" version="1.1.3">
 *
 * NAME: footer
 * TAG: ui-footer
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A footer landmark. The band is a ui-section. The inner column holds
 * brand, columns and a bottom bar. Empty regions leave the column.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-footer>
 *     <ui-avatar slot="brand" .state.name=${'UWC'}></ui-avatar>
 *     <ui-grid slot="columns" .state.columns=${0} .state.minimumColumnWidth=${'12rem'}>
 *       <ui-list variant=${'plain'}></ui-list>
 *     </ui-grid>
 *     <ui-meta-list slot="bottom"></ui-meta-list>
 *   </ui-footer>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIFooter } from './index.js';
 *   const host = new UIFooter({
 *     gap: 'lg',
 *     sectionState: { tone: 'panel', padding: 'md' },
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/section/index.js';
import { isSlotFilled, syncSlotPresence, WebComponent } from 'uwc';
const GAPS = new Set([
	'sm',
	'md',
	'lg',
]);
/**
 * Semantic footer landmark on a ui-section band. The band runs the full
 * width of what holds it and paints its tone; the landmark inside holds the
 * brand, column and bottom regions at the section's measure. Slots hold
 * composed primitives; this class owns none of the section content.
 * @tag ui-footer
 */
export class UIFooter extends WebComponent {
	static url = import.meta.url;
	static styles = {
		footer: './index.css',
	};
	static state = {
		// Block gap between the brand, the columns and the bottom bar: sm | md | lg.
		gap: 'lg',
		// Child-state for the composed <ui-section>: the band's tone, padding,
		// contentWidth and contentAlign. Consumers can override any key.
		sectionState: {
			tone: 'panel',
			padding: 'md',
		},
	};
	gapToken() {
		return GAPS.has(this.state.gap) ? this.state.gap : 'lg';
	}
	onRendered() {
		this.syncRegions();
	}
	// An empty region leaves the column, so its gap does not stack on the next one.
	syncRegions() {
		syncSlotPresence(this, this.refs.brand_slot, this.refs.brand_wrap, null);
		syncSlotPresence(this, null, this.refs.columns_wrap, null, isSlotFilled(this.refs.columns_slot) || isSlotFilled(this.refs.default_slot));
		syncSlotPresence(this, this.refs.bottom_slot, this.refs.bottom_wrap, null);
	}
	render() {
		this.html`
			<ui-section class="footer-band" exportparts="frame: band" .state=${this.state.sectionState}>
				<footer class="footer" part="inner" data-direction="column" data-gap=${this.gapToken}>
					<div class="footer-brand" #brand_wrap data-direction="row" data-align="center" data-gap="sm">
						<slot name="brand" #brand_slot @slotchange=${this.syncRegions}></slot>
					</div>
					<div class="footer-columns" #columns_wrap>
						<slot name="columns" #columns_slot @slotchange=${this.syncRegions}></slot>
						<slot #default_slot @slotchange=${this.syncRegions}></slot>
					</div>
					<div class="footer-bottom" #bottom_wrap data-direction="row" data-wrap data-align="center" data-justify="between" data-gap="md">
						<slot name="bottom" #bottom_slot @slotchange=${this.syncRegions}></slot>
					</div>
				</footer>
			</ui-section>
		`;
	}
}
customElements.define('ui-footer', UIFooter);
