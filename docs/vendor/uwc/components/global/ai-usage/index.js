/**
 * <i0-component name="ai-usage" tag="ui-ai-usage" version="1.2.3">
 *
 * NAME: ai-usage
 * TAG: ui-ai-usage
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A token and cost meter. A count of 0 hides that statistic. limit is
 * the context window. 0 hides the used line and the fill.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-usage
 *   .state.promptTokens=${1200}
 *   .state.completionTokens=${340}
 *   .state.totalTokens=${1540}
 *   .state.limit=${8000}
 *   .state.fillAria=${this.state.fillName}></ui-ai-usage>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   fillName: {
 *     label: 'Context used',
 *   },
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
import 'uwc/progress/index.js';
import { WebComponent } from 'uwc';
import { formatCompactNumber, formatCost } from 'uwc/core/format/number.js';
// A token count in the compact stat form (12.3K). 0 paints nothing, so the statistic hides.
function countLabel(value) {
	const number = Number(value);
	if (!Number.isFinite(number) || number <= 0) {
		return '';
	}
	return formatCompactNumber(Math.round(number));
}
export class UIAiUsage extends WebComponent {
	static url = import.meta.url;
	static styles = {
		usage: './index.css',
	};
	static state = {
		label: 'Usage',
		promptTokens: 0,
		completionTokens: 0,
		totalTokens: 0,
		cost: null,
		currency: 'USD',
		// Context window in tokens. 0 hides the used/limit line and the fill.
		limit: 0,
		// Accessible name of the fill. The bar paints no caption.
		fillAria: {
			label: 'Context used',
		},
	};
	usedTokens() {
		const total = Number(this.state.totalTokens);
		if (Number.isFinite(total) && total > 0) {
			return Math.round(total);
		}
		const promptTokens = Number(this.state.promptTokens) || 0;
		const completionTokens = Number(this.state.completionTokens) || 0;
		const sum = promptTokens + completionTokens;
		if (sum > 0) {
			return Math.round(sum);
		}
		return 0;
	}
	limitValue() {
		const limit = Number(this.state.limit);
		if (!Number.isFinite(limit) || limit <= 0) {
			return 0;
		}
		return limit;
	}
	limitHidden() {
		return this.limitValue() === 0;
	}
	limitLabel() {
		if (this.limitHidden()) {
			return '';
		}
		const used = formatCompactNumber(this.usedTokens());
		const cap = formatCompactNumber(Math.round(this.limitValue()));
		return `${used} / ${cap}`;
	}
	limitPercent() {
		const limit = this.limitValue();
		if (limit === 0) {
			return 0;
		}
		const ratio = this.usedTokens() / limit;
		if (ratio <= 0) {
			return 0;
		}
		if (ratio >= 1) {
			return 100;
		}
		return ratio * 100;
	}
	get promptLabel() {
		return countLabel(this.state.promptTokens);
	}
	get completionLabel() {
		return countLabel(this.state.completionTokens);
	}
	get totalLabel() {
		return countLabel(this.usedTokens());
	}
	get costLabel() {
		return formatCost(this.state.cost, this.state.currency);
	}
	get isEmpty() {
		return !this.promptLabel && !this.completionLabel && !this.totalLabel && !this.costLabel && this.limitHidden();
	}
	// Each optional part is in the DOM only while it has something to say.
	titlePart() {
		if (!this.state.label) {
			return '';
		}
		return this.htmlElement`<span class="ai-usage-title">${this.state.label}</span>`;
	}
	promptPart() {
		if (!this.promptLabel) {
			return '';
		}
		return this.htmlElement`
			<span class="ai-usage-statistic" data-direction="row" data-inline data-align="baseline" data-gap="xs" tooltip="Prompt tokens">
				<span class="ai-usage-k">in</span>
				<span class="ai-usage-v">${this.promptLabel}</span>
			</span>
		`;
	}
	completionPart() {
		if (!this.completionLabel) {
			return '';
		}
		return this.htmlElement`
			<span class="ai-usage-statistic" data-direction="row" data-inline data-align="baseline" data-gap="xs" tooltip="Completion tokens">
				<span class="ai-usage-k">out</span>
				<span class="ai-usage-v">${this.completionLabel}</span>
			</span>
		`;
	}
	totalPart() {
		if (!this.totalLabel) {
			return '';
		}
		return this.htmlElement`
			<span class="ai-usage-statistic" data-direction="row" data-inline data-align="baseline" data-gap="xs" tooltip="Total tokens">
				<span class="ai-usage-k">Σ</span>
				<span class="ai-usage-v">${this.totalLabel}</span>
			</span>
		`;
	}
	costPart() {
		if (!this.costLabel) {
			return '';
		}
		return this.htmlElement`
			<span class="ai-usage-statistic ai-usage-cost" data-direction="row" data-inline data-align="baseline" data-gap="xs" tooltip="Estimated cost">
				<span class="ai-usage-v">${this.costLabel}</span>
			</span>
		`;
	}
	limitPart() {
		if (this.limitHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="ai-usage-limit" data-direction="row" data-inline data-align="center" data-gap="xs">
				<span class="ai-usage-v">${this.limitLabel}</span>
				<ui-progress-bar class="ai-usage-fill" .state.value=${this.limitPercent} .state.showValue=${false} .state.size=${'xs'} .state.aria=${this.state.fillAria}></ui-progress-bar>
			</span>
		`;
	}
	usagePart() {
		if (this.isEmpty) {
			return '';
		}
		return this.htmlElement`
			<div class="ai-usage" data-direction="row" data-inline data-wrap data-align="center" data-gap="xs">
				<ui-icon class="ai-usage-icon" .state.name=${'activity'} .state.size=${'xs'}></ui-icon>
				${this.titlePart}
				${this.promptPart}
				${this.completionPart}
				${this.totalPart}
				${this.costPart}
				${this.limitPart}
			</div>
		`;
	}
	render() {
		this.html`${this.usagePart}`;
	}
}
customElements.define('ui-ai-usage', UIAiUsage);
