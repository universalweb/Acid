/**
 * <i0-component name="cart-item" tag="ui-cart-item" version="1.0.3">
 *
 * NAME: cart-item
 * TAG: ui-cart-item
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-cart-item — one cart line: label, price, qty stepper, remove.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-cart-item
 *   .state.id=${'tee'}
 *   .state.label=${'Atlas Tee'}
 *   .state.price=${48}
 *   .state.quantity=${this.state.quantity}
 *   @cart-item:change=${this.handleQuantity}></ui-cart-item>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // cart-item:change detail.data is id, value. value is the new quantity.
 * static state = {
 *   quantity: 1,
 * };
 * handleQuantity(domEvent) {
 *   this.state.quantity = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * cart-item:change { id:string, value:number }
 * cart-item:remove { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/item/index.js';
import 'uwc/number-stepper/index.js';
import 'uwc/price/index.js';
import { WebComponent } from 'uwc';
export class UICartItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		cartItem: './index.css',
	};
	static state = {
		id: '',
		label: '',
		price: 0,
		quantity: 1,
		currency: 'USD',
		maximumQuantity: 99,
	};
	handleQuantity(domEvent) {
		const value = Number(domEvent.detail?.data?.value);
		if (!Number.isFinite(value)) {
			return;
		}
		this.state.quantity = value;
		this.emit('cart-item:change', {
			id: this.state.id,
			value,
		});
	}
	handleRemove() {
		this.emit('cart-item:remove', {
			id: this.state.id,
		});
	}
	/**
	 * Names the quantity stepper.
	 * @returns {{label: string}} Screen-reader name.
	 */
	quantityAria() {
		return {
			label: 'Quantity',
		};
	}
	render() {
		this.html`
			<div class="cart-item">
				<ui-item class="cart-item-copy">
					<span slot="title" class="cart-item-label truncate">${this.state.label}</span>
					<span slot="description" class="cart-item-price">
						<ui-price .state.amount=${this.state.price} .state.currency=${this.state.currency} .state.size=${'sm'}></ui-price>
					</span>
				</ui-item>
				<ui-number-stepper
						.state.value=${this.state.quantity}
						.state.min=${1}
						.state.max=${this.state.maximumQuantity}
						.state.aria=${this.quantityAria}
						@number-stepper:change=${this.handleQuantity}></ui-number-stepper>
				<ui-button
					.state.text=${'Remove'}
					.state.variant=${'ghost'}
					.state.size=${'sm'}
					@button:click=${this.handleRemove}></ui-button>
			</div>
		`;
	}
}
customElements.define('ui-cart-item', UICartItem);
