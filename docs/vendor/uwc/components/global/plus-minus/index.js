/**
 * <i0-component name="plus-minus" tag="ui-plus-minus" version="1.1.1">
 *
 * NAME: plus-minus
 * TAG: ui-plus-minus
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-plus-minus — plus/minus glyph. Two ui-icon minus bars share one
 * cell: the second rotates 90deg out of the first (plus) and back onto
 * it (minus). Rest 90deg = plus; 0deg = minus. Minus on `.state.minus`,
 * an ancestor's `--ui-plus-minus-turn: 0deg`, or a hover where the
 * pointer can hover (touch waits for the press). motion picks fold,
 * spin or close.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-plus-minus .state.minus=${this.state.collapsed}></ui-plus-minus>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   collapsed: false,
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
export class UIPlusMinus extends WebComponent {
	static url = import.meta.url;
	static styles = {
		plusMinus: './index.css',
	};
	static state = {
		size: 'sm',
		minus: false,
		// fold (the bar lies down), spin (and the glyph half-turns), close (plus turns into a cross).
		motion: 'fold',
	};
	onConnect() {
		super.onConnect();
		this.observe('minus', this.syncMinus);
		this.observe('motion', this.syncMotion);
		this.syncMinus(this.state.minus);
		this.syncMotion(this.state.motion);
	}
	syncMinus(next) {
		this.toggleAttribute('data-minus', next === true);
	}
	syncMotion(next) {
		this.dataset.motion = next || 'fold';
	}
	render() {
		this.html`
			<span class="plus-minus" aria-hidden="true">
				<ui-icon class="plus-minus-h" .state.name=${'minus'} .state.size=${this.state.size || 'sm'}></ui-icon>
				<ui-icon class="plus-minus-v" .state.name=${'minus'} .state.size=${this.state.size || 'sm'}></ui-icon>
			</span>
		`;
	}
}
customElements.define('ui-plus-minus', UIPlusMinus);
