/**
 * <i0-component name="parallax" tag="ui-parallax" version="1.0.3">
 *
 * NAME: parallax
 * TAG: ui-parallax
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-parallax — Content that shifts at its own pace as the page
 * scrolls. It is a declarative host for core Parallax. Slots default
 * content onto a surface that translate-shifts with scroll. factor ·
 * axis (y|x). Uses this.parallax() (auto-cleaned on disconnect).
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-parallax .state.factor=${0.18}>
 *   <p>Ridge</p>
 * </ui-parallax>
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
export class UIParallax extends WebComponent {
	static url = import.meta.url;
	static styles = {
		parallax: './index.css',
	};
	static state = {
		factor: 0.18,
		axis: 'y',
	};
	layer = null;
	onMount() {
		this.layer = this.parallax(this.refs.surface, {
			factor: this.state.factor,
			axis: this.state.axis === 'x' ? 'x' : 'y',
			scroller: 'nearest',
		});
		this.observe([
			'factor',
			'axis',
		], this.syncLayer);
	}
	syncLayer() {
		if (!this.layer) {
			return;
		}
		const factor = Number(this.state.factor);
		this.layer.factor = Number.isFinite(factor) ? factor : 0.18;
		this.layer.axis = this.state.axis === 'x' ? 'x' : 'y';
		this.layer.applyShift();
	}
	render() {
		this.html`
			<div class="px-surface" #surface>
				<slot></slot>
			</div>
		`;
	}
}
customElements.define('ui-parallax', UIParallax);
