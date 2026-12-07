/**
 * <i0-component name="loading-bar" tag="ui-loading-bar" version="1.1.2">
 *
 * NAME: loading-bar
 * TAG: ui-loading-bar
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Unknown-percent activity. The default face is an indeterminate
 * segmented bar. setProgress switches it to a known amount and emits
 * progress-loader:change.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-loading-bar .state.aria=${this.state.busy}></ui-loading-bar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   busy: {
 *     label: 'Saving',
 *   },
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * progress-loader:change
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/progress-bar/index.js';
import { composeAria, ProgressLoader } from 'uwc';
export class UILoadingBar extends ProgressLoader {
	static url = import.meta.url;
	static styles = {
		loadingBar: './index.css',
	};
	static state = {
		aria: {},
		indeterminate: true,
		tone: 'accent',
		size: 'md',
		variant: 'solid',
		segmentShape: 'round',
		segments: 16,
		trackFit: 'fill',
	};
	/**
	 * The child name defaults to Loading. The author label replaces it.
	 * @returns {object} Normalized aria suffix map.
	 */
	loadingAria() {
		return composeAria({
			label: 'Loading',
		}, this.state.aria, null);
	}
	render() {
		this.html`
			<ui-progress-bar
				.state.value=${this.state.value}
				.state.min=${this.state.min}
				.state.max=${this.state.max}
				.state.indeterminate=${this.state.indeterminate}
				.state.running=${this.state.running}
				.state.showValue=${false}
				.state.animated=${this.state.animated}
				.state.tone=${this.state.tone || 'accent'}
				.state.size=${this.state.size || 'md'}
				.state.variant=${this.state.variant || 'solid'}
				.state.segmentShape=${this.state.segmentShape || 'round'}
				.state.segments=${this.state.segments}
				.state.trackFit=${this.state.trackFit || 'fill'}
				.state.aria=${this.loadingAria}></ui-progress-bar>
		`;
	}
}
customElements.define('ui-loading-bar', UILoadingBar);
