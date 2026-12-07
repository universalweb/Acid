/**
 * <i0-component name="stack" tag="ui-stack" version="1.1.1">
 *
 * NAME: stack
 * TAG: ui-stack
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-stack — flex layout primitive. The axis is orientation horizontal
 * or vertical, and reverse flips it. All dims ride as data-* so they
 * never collide with uwc.util class utilities (layer order: util BEATS
 * components).
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-stack .state.orientation=${this.state.orientation} .state.gap=${this.state.gap}>
 *   <p>First</p>
 *   <p>Second</p>
 * </ui-stack>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   orientation: 'vertical',
 *   gap: 'md',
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
import { WebComponent } from 'uwc';
/* Map orientation and reverse onto a data-direction value. */
function resolveDirection(state) {
	if (state.orientation === 'horizontal') {
		return state.reverse ? 'row-reverse' : 'row';
	}
	return state.reverse ? 'column-reverse' : 'column';
}
export class UIStack extends WebComponent {
	static url = import.meta.url;
	static styles = {
		stack: './index.css',
	};
	static state = {
		/*
		 * Axis: horizontal is a row, vertical is a column.
		 * reverse flips that axis.
		 */
		orientation: 'vertical',
		reverse: false,
		gap: 'md',
		align: 'stretch',
		justify: 'start',
		wrap: false,
		inline: false,
	};
	/*
	 * Resolved flex-direction for data-direction. Bare method so the patch pass
	 * re-reads orientation and reverse.
	 */
	dir() {
		return resolveDirection(this.state);
	}
	render() {
		this.html`
			<div
				data-direction=${this.dir}
				data-gap=${this.state.gap}
				data-align=${this.state.align}
				data-justify=${this.state.justify}
				?data-wrap=${this.state.wrap}
				?data-inline=${this.state.inline}>
				<slot></slot>
			</div>
		`;
	}
}
customElements.define('ui-stack', UIStack);
