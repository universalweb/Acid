/**
 * <i0-component name="cart" tag="ui-cart" version="1.1.3">
 *
 * NAME: cart
 * TAG: ui-cart
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-cart — shopping cart. Renders items as ui-cart-item via list().
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-cart
 *   .state.heading=${'Cart'}
 *   .state.items=${this.state.lines}
 *   @cart:change=${this.handleCart}></ui-cart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // cart:change detail.data is items, the new array after a quantity change or a removal.
 * static state = {
 *   lines: [
 *     {
 *       id: 'tee',
 *       label: 'Atlas Tee',
 *       price: 48,
 *       quantity: 1,
 *     },
 *     {
 *       id: 'cap',
 *       label: 'Field Cap',
 *       price: 24,
 *       quantity: 2,
 *     },
 *   ],
 * };
 * handleCart(domEvent) {
 *   this.state.lines = domEvent.detail.data.items;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * cart:change { items:array }
 * cart:remove { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { isArray, WebComponent } from 'uwc';
import { UICartItem } from 'uwc/cart-item/index.js';
export class UICart extends WebComponent {
	static url = import.meta.url;
	static styles = {
		cart: './index.css',
	};
	static state = {
		heading: '',
		items: [],
		currency: 'USD',
	};
	onConnect() {
		super.onConnect();
		this.observe('currency', this.reapplyRows);
	}
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	// A line with no currency of its own is priced in the cart's.
	rowState(item) {
		if (item?.currency) {
			return null;
		}
		return {
			currency: this.state.currency,
		};
	}
	replaceItem(itemId, patch) {
		const items = this.state.items;
		if (!isArray(items)) {
			return;
		}
		const next = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			if (item?.id === itemId) {
				next.push({
					...item,
					...patch,
				});
			} else {
				next.push(item);
			}
		}
		this.state.items = next;
		this.emit('cart:change', {
			items: next,
		});
	}
	handleItemChange(domEvent) {
		const data = domEvent.detail?.data;
		if (!data?.id) {
			return;
		}
		this.replaceItem(data.id, {
			quantity: data.value,
		});
	}
	handleItemRemove(domEvent) {
		const itemId = domEvent.detail?.data?.id;
		if (!itemId) {
			return;
		}
		const items = this.state.items;
		if (!isArray(items)) {
			return;
		}
		const next = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (items[index]?.id !== itemId) {
				next.push(items[index]);
			}
		}
		this.state.items = next;
		this.emit('cart:remove', {
			id: itemId,
		});
		this.emit('cart:change', {
			items: next,
		});
	}
	// The heading is in the DOM only while there is one.
	headingPart() {
		if (!this.state.heading) {
			return '';
		}
		return this.htmlElement`<h2 class="cart-heading">${this.state.heading}</h2>`;
	}
	render() {
		this.html`
			<section class="cart" data-direction="column" data-gap="sm">
				${this.headingPart}
				<div class="cart-list" data-direction="column" @cart-item:change=${this.handleItemChange} @cart-item:remove=${this.handleItemRemove}>
					${this.list('items', UICartItem, {
						rowState: this.rowState,
					})}
				</div>
			</section>
		`;
	}
}
customElements.define('ui-cart', UICart);
