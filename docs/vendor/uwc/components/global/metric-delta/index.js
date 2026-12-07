/**
 * <i0-component name="metric-delta" tag="ui-metric-delta" version="1.0.3">
 *
 * NAME: metric-delta
 * TAG: ui-metric-delta
 * TAGS: delta, change, trend, kpi, stat
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A signed change, as a pill or as text. The arrow points the way the
 * number moved, and the tone says whether that is good: invert treats a
 * fall as good. No delta, or a delta of 0, draws nothing.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-metric-delta .state.delta=${this.state.rise} .state.suffix=${this.state.suffix}></ui-metric-delta>
 *   <ui-metric-delta .state.delta=${this.state.fall} .state.suffix=${this.state.suffix} .state.invert=${this.state.invert}></ui-metric-delta>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   static state = {
 *     rise: 1.8,
 *     fall: -3.1,
 *     suffix: '%',
 *     invert: true,
 *   };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-metric
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import {
	isNumber,
	WebComponent,
} from 'uwc';
export class UIMetricDelta extends WebComponent {
	static url = import.meta.url;
	static styles = {
		metricDelta: './index.css',
	};
	static state = {
		/* The signed change. No number, or 0, draws nothing. */
		delta: null,
		/* What follows the amount. */
		suffix: '%',
		/* A fall is good (costs, latency): the tone flips, and the arrow still points the way the number moved. */
		invert: false,
		/* pill (an arrow and the signed amount, in a pill in the tone) | text (a triangle and the amount, in the tone) */
		variant: 'pill',
		tooltip: '',
	};
	onConnect() {
		super.onConnect();
		this.observe(['delta'], this.reflectEmpty);
		this.reflectEmpty();
	}
	/* Host decoration: with no change the host takes no room in its row. */
	reflectEmpty() {
		this.toggleAttribute('data-empty', !this.deltaShown());
	}
	deltaShown() {
		return isNumber(this.state.delta) && this.state.delta !== 0;
	}
	/* An unknown variant is the pill. */
	deltaVariant() {
		return this.state.variant === 'text' ? 'text' : 'pill';
	}
	deltaTone() {
		const rising = this.state.delta > 0;
		const good = this.state.invert ? !rising : rising;
		return good ? 'success' : 'danger';
	}
	/* The arrow points with the change; the tone says whether that is good. */
	deltaTrend() {
		return this.state.delta < 0 ? 'down' : 'up';
	}
	arrowHidden() {
		return this.deltaVariant() !== 'pill';
	}
	/* Only the pill draws the arrow; the text form has none in the DOM. */
	arrowPart() {
		if (this.arrowHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="metric-delta-arrow" aria-hidden="true" .state.name=${'arrow-up-right'} .state.size=${'xs'}></ui-icon>`;
	}
	/* The pill signs the amount beside its arrow; the text form leads with a triangle. */
	deltaText() {
		const amount = `${Math.abs(this.state.delta)}${this.state.suffix}`;
		if (this.deltaVariant() === 'pill') {
			return `${this.state.delta > 0 ? '+' : '−'}${amount}`;
		}
		return `${this.state.delta > 0 ? '▲' : '▼'} ${amount}`;
	}
	render() {
		this.html`
			<span class="metric-delta" data-variant=${this.deltaVariant} data-tone=${this.deltaTone} data-trend=${this.deltaTrend} tooltip=${this.state.tooltip}>
				${this.arrowPart}
				<span class="metric-delta-text">${this.deltaText}</span>
			</span>
		`;
	}
}
customElements.define('ui-metric-delta', UIMetricDelta);
