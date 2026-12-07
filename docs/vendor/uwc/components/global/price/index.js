/**
 * <i0-component name="price" tag="ui-price" version="1.1.2">
 *
 * NAME: price
 * TAG: ui-price
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-price — formatted currency amount. Blank-slate primitive; the
 * caller supplies `amount` and `currency`. Optional `original` paints a
 * strike-through compare price and a computed discount percent.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-price
 *   .state.amount=${1299}
 *   .state.currency=${'USD'}
 *   .state.size=${'lg'}></ui-price>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
const SIZES = new Set([
	'sm', 'md', 'lg', 'display',
]);
export class UIPrice extends WebComponent {
	static url = import.meta.url;
	static styles = {
		price: './index.css',
	};
	static state = {
		amount: 0,
		currency: 'USD',
		size: 'md',
		original: null,
		showPercent: true,
		cadence: '',
		// A whole amount drops its fraction: $399, not $399.00.
		trim: false,
	};
	formatAmount(amount) {
		const value = Number(amount);
		const currency = this.state.currency || 'USD';
		if (!Number.isFinite(value)) {
			return '';
		}
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency,
			trailingZeroDisplay: this.state.trim === true ? 'stripIfInteger' : 'auto',
		}).format(value);
	}
	get display() {
		return this.formatAmount(this.state.amount);
	}
	originalDisplay() {
		return this.formatAmount(this.state.original);
	}
	originalHidden() {
		const raw = this.state.original;
		if (raw === null || raw === undefined || raw === '') {
			return true;
		}
		const original = Number(raw);
		if (!Number.isFinite(original)) {
			return true;
		}
		return original === Number(this.state.amount);
	}
	percentValue() {
		const original = Number(this.state.original);
		const amount = Number(this.state.amount);
		if (!Number.isFinite(original) || original <= 0 || !Number.isFinite(amount)) {
			return 0;
		}
		return Math.round(((original - amount) / original) * 100);
	}
	percentLabel() {
		const value = this.percentValue();
		if (value <= 0) {
			return '';
		}
		return `-${value}%`;
	}
	cadenceText() {
		const value = this.state.cadence;
		if (typeof value === 'string') {
			return value.trim();
		}
		return '';
	}
	cadenceHidden() {
		return this.cadenceText() === '';
	}
	percentHidden() {
		if (this.originalHidden()) {
			return true;
		}
		if (this.state.showPercent === false) {
			return true;
		}
		return this.percentValue() <= 0;
	}
	get resolvedSize() {
		return SIZES.has(this.state.size) ? this.state.size : 'md';
	}
	// Each optional part is in the DOM only while it shows.
	originalPart() {
		if (this.originalHidden()) {
			return '';
		}
		return this.htmlElement`<s class="price-original">${this.originalDisplay}</s>`;
	}
	cadencePart() {
		if (this.cadenceHidden()) {
			return '';
		}
		return this.htmlElement`<span class="price-cadence">${this.cadenceText}</span>`;
	}
	percentPart() {
		if (this.percentHidden()) {
			return '';
		}
		return this.htmlElement`<span class="price-percent" data-tone=${'danger'}>${this.percentLabel}</span>`;
	}
	render() {
		this.html`
			<span class="price" data-size=${this.resolvedSize}>
				${this.originalPart}
				<span class="price-amount">${this.display}</span>
				${this.cadencePart}
				${this.percentPart}
			</span>
		`;
	}
}
customElements.define('ui-price', UIPrice);
