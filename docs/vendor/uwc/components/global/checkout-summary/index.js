/**
 * <i0-component name="checkout-summary" tag="ui-checkout-summary" version="1.0.2">
 *
 * NAME: checkout-summary
 * TAG: ui-checkout-summary
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-checkout-summary — subtotal / tax / total + submit. Composes
 * ui-price and ui-button. Caller supplies the figures.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-checkout-summary
 *   .state.subtotal=${96}
 *   .state.tax=${8}
 *   .state.total=${104}></ui-checkout-summary>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * checkout-summary:submit { subtotal:number, tax:number, total:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/price/index.js';
import { WebComponent } from 'uwc';
export class UICheckoutSummary extends WebComponent {
	static url = import.meta.url;
	static styles = {
		checkoutSummary: './index.css',
	};
	static state = {
		heading: 'Summary',
		subtotal: 0,
		tax: 0,
		total: 0,
		currency: 'USD',
		submitLabel: 'Checkout',
		busy: false,
	};
	handleSubmit() {
		this.emit('checkout-summary:submit', {
			subtotal: this.state.subtotal,
			tax: this.state.tax,
			total: this.state.total,
		});
	}
	render() {
		this.html`
			<section class="checkout-summary" data-direction="column" data-gap="base">
				<h2 class="checkout-summary-heading">${this.state.heading}</h2>
				<dl class="checkout-summary-rows" data-direction="column" data-gap="sm">
					<div class="checkout-summary-row" data-direction="row" data-align="baseline" data-justify="between" data-gap="md">
						<dt>Subtotal</dt>
						<dd><ui-price .state.amount=${this.state.subtotal} .state.currency=${this.state.currency} .state.size=${'sm'}></ui-price></dd>
					</div>
					<div class="checkout-summary-row" data-direction="row" data-align="baseline" data-justify="between" data-gap="md">
						<dt>Tax</dt>
						<dd><ui-price .state.amount=${this.state.tax} .state.currency=${this.state.currency} .state.size=${'sm'}></ui-price></dd>
					</div>
					<div class="checkout-summary-row" data-direction="row" data-align="baseline" data-justify="between" data-gap="md" data-total>
						<dt>Total</dt>
						<dd><ui-price .state.amount=${this.state.total} .state.currency=${this.state.currency} .state.size=${'md'}></ui-price></dd>
					</div>
				</dl>
				<ui-button
					.state.text=${this.state.submitLabel}
					.state.tone=${'primary'}
					.state.fullwidth=${true}
					.state.disabled=${this.state.busy}
					.state.loading=${this.state.busy}
					@button:click=${this.handleSubmit}></ui-button>
			</section>
		`;
	}
}
customElements.define('ui-checkout-summary', UICheckoutSummary);
