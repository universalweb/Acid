/**
 * <i0-component name="result-card" tag="ui-result-card" version="1.0.4">
 *
 * NAME: result-card
 * TAG: ui-result-card
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-result-card — A benchmark result tile: a bar filled to its share,
 * the speed figure, and optional error margin, relative speed and
 * samples. It mirrors jsperf's .tp-result: a ui-progress-bar filled to
 * percent, the ops figure as ui-animated-number with its unit, and an
 * optional tag and heap too. Three tones mapped from the source
 * classes: is-fastest → success, is-slowest → danger,
 * default/tiedWithFastest → neutral, whose bar paints in the accent. A
 * live update animates the bar, rolls the figure and eases the card
 * into a new tone. Optional error string replaces the figures row.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-result-card
 *     .state.tone=${'success'}
 *     .state.ops=${9410}
 *     .state.percent=${100}
 *     .state.tag=${'fastest'}></ui-result-card>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIResultCard } from './index.js';
 *   const host = new UIResultCard({
 *     tone: 'neutral',
 *     ops: 6120,
 *     percent: 65,
 *     rel: '65% of fastest',
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-result-rows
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
import { resultBarTone, resultTone } from 'uwc/result-row/resultTone.js';
export class UIResultCard extends WebComponent {
	static url = import.meta.url;
	static styles = {
		resultCard: './index.css',
	};
	static state = {
		tone: 'neutral',
		percent: 0,
		ops: 0,
		unit: 'ops/sec',
		moe: '',
		tag: '',
		rel: '',
		samples: '',
		heap: '',
		errorText: '',
	};
	get resolvedTone() {
		return resultTone(this.state.tone);
	}
	barTone() {
		return resultBarTone(this.state.tone);
	}
	/* Always a number: the progress bar reads a null value as indeterminate and sweeps. It clamps to 0-100 itself. */
	barValue() {
		const percent = Number(this.state.percent);
		return Number.isFinite(percent) ? percent : 0;
	}
	// An error takes the figures' place.
	hideError() {
		return !this.state.errorText;
	}
	hideBody() {
		return Boolean(this.state.errorText);
	}
	errorPart() {
		if (this.hideError()) {
			return '';
		}
		return this.htmlElement`<p class="result-card-error">${this.state.errorText}</p>`;
	}
	moePart() {
		if (!this.state.moe) {
			return '';
		}
		return this.htmlElement`<span class="result-card-moe">${this.state.moe}</span>`;
	}
	tagPart() {
		if (!this.state.tag) {
			return '';
		}
		return this.htmlElement`<span class="result-card-tag">${this.state.tag}</span>`;
	}
	relPart() {
		if (!this.state.rel) {
			return '';
		}
		return this.htmlElement`<span class="result-card-rel">${this.state.rel}</span>`;
	}
	samplesPart() {
		if (!this.state.samples) {
			return '';
		}
		return this.htmlElement`<span class="result-card-samples">${this.state.samples}</span>`;
	}
	heapPart() {
		if (!this.state.heap) {
			return '';
		}
		return this.htmlElement`<span class="result-card-heap">${this.state.heap}</span>`;
	}
	bodyPart() {
		if (this.hideBody()) {
			return '';
		}
		return this.htmlElement`
			<div class="result-card-body" data-direction="column" data-gap="sm">
				<ui-progress-bar
					class="result-card-bar"
					aria-hidden="true"
					.state.value=${this.barValue}
					.state.tone=${this.barTone}
					.state.showValue=${false}></ui-progress-bar>
				<div class="result-card-figures" data-direction="row" data-wrap data-align="baseline" data-gap="md">
					<span class="result-card-ops"><ui-animated-number .state.value=${this.state.ops}></ui-animated-number> <em>${this.state.unit}</em></span>
					${this.moePart}
					${this.tagPart}
					${this.relPart}
					${this.samplesPart}
					${this.heapPart}
				</div>
			</div>`;
	}
	render() {
		this.html`
			<div class="result-card" data-direction="column" data-gap="sm" data-tone=${this.resolvedTone}>
				${this.errorPart}
				${this.bodyPart}
			</div>
		`;
	}
}
customElements.define('ui-result-card', UIResultCard);
