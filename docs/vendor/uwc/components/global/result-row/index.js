/**
 * <i0-component name="result-row" tag="ui-result-row" version="1.0.4">
 *
 * NAME: result-row
 * TAG: ui-result-row
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-result-row — One benchmark result on its own line: the case name,
 * a bar scaled to the largest result, its figure and a verdict. It is
 * the sub-item ui-result-rows paints for each item, with a
 * ui-progress-bar scaled to max and the figure as ui-animated-number
 * with its unit. Tone success (fastest) / danger (slowest) / neutral
 * colours the name, bar and verdict; the bar paints neutral in the
 * accent. A value of zero or less shows a dash. A live update animates
 * the bar and rolls the figure. Below 30rem of its query container it
 * folds onto two lines.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-result-row
 *     .state.label=${'wrapCall'}
 *     .state.value=${307571501}
 *     .state.max=${749425195}
 *     .state.verdict=${'2.44× slower'}></ui-result-row>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIResultRow } from './index.js';
 *   const host = new UIResultRow({
 *     label: 'wrapArg',
 *     value: 749425195,
 *     tone: 'success',
 *     verdict: 'fastest',
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-result-rows
 * ui-result-card
 * ui-progress-bar
 * ui-animated-number
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/animated-number/index.js';
import 'uwc/progress-bar/index.js';
import { WebComponent } from 'uwc';
import { resultBarTone, resultTone } from './resultTone.js';
/**
 * A positive, finite figure, else 0: a case with no result yet.
 * @param {*} value - Raw figure.
 * @returns {number} The figure, or 0.
 */
function positiveFigure(value) {
	const number = Number(value);
	return Number.isFinite(number) && number > 0 ? number : 0;
}
export class UIResultRow extends WebComponent {
	static url = import.meta.url;
	static styles = {
		resultRow: './index.css',
	};
	static state = {
		id: '',
		label: '',
		/* Operations per second, or whatever `unit` names. Zero or less shows a dash. */
		value: 0,
		/* The largest value in the row's group. The bar is value / max; 0 scales it to this row's own value. */
		max: 0,
		unit: 'ops/s',
		/* success (fastest) | danger (slowest) | neutral */
		tone: 'neutral',
		verdict: '',
	};
	resolvedTone() {
		return resultTone(this.state.tone);
	}
	barTone() {
		return resultBarTone(this.state.tone);
	}
	figure() {
		return positiveFigure(this.state.value);
	}
	barMax() {
		return positiveFigure(this.state.max) || this.figure() || 1;
	}
	hideFigure() {
		return this.figure() === 0;
	}
	hideDash() {
		return this.figure() > 0;
	}
	figurePart() {
		if (this.hideFigure()) {
			return '';
		}
		return this.htmlElement`<ui-animated-number .state.value=${this.figure}></ui-animated-number>`;
	}
	dashPart() {
		if (this.hideDash()) {
			return '';
		}
		return this.htmlElement`<span>—</span>`;
	}
	render() {
		this.html`
			<div class="result-row" data-grid data-align="center" data-column-gap="md" data-row-gap="xs" data-tone=${this.resolvedTone}>
				<span class="result-row-name truncate">${this.state.label}</span>
				<ui-progress-bar
					class="result-row-bar"
					aria-hidden="true"
					.state.value=${this.figure}
					.state.max=${this.barMax}
					.state.size=${'sm'}
					.state.tone=${this.barTone}
					.state.showValue=${false}></ui-progress-bar>
				<span class="result-row-figure">
					${this.figurePart}${this.dashPart}
					<em>${this.state.unit}</em>
				</span>
				<span class="result-row-verdict">${this.state.verdict}</span>
			</div>
		`;
	}
}
customElements.define('ui-result-row', UIResultRow);
