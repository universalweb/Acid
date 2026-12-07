/**
 * <i0-component name="ai-effort-slider" tag="ui-ai-effort-slider" version="1.1.3">
 *
 * NAME: ai-effort-slider
 * TAG: ui-ai-effort-slider
 * CATEGORY: ai>controls
 * TAGS: effort, reasoning, thinking, slider, model, levels, ai
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-ai-effort-slider — A slider that sets how much effort an AI model
 * spends, one stop per effort level. It is a ui-step-slider preset over
 * the one effort ladder in efforts.js. The stops run from low to max,
 * each with its glyph, its colour and its name.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-effort-slider
 *   .state.value=${this.state.effort}
 *   @ai-effort-slider:change=${this.handleEffort}></ui-ai-effort-slider>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-effort-slider:change detail.data is value, item, index.
 * static state = {
 *   effort: 'medium',
 * };
 * handleEffort(domEvent) {
 *   this.state.effort = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-effort-slider:input { value:string, item:object, index:number }
 * ai-effort-slider:change { value:string, item:object, index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-step-slider
 * ui-ai-prompt
 * ui-ai-worker
 * ui-ai-model-select
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIStepSlider } from 'uwc/step-slider/index.js';
import { effortLevels, nearestEffort } from './efforts.js';
/*
 * ui-ai-effort-slider — ui-step-slider preset over the effort ladder. The stops
 * are effortLevels(): each level's glyph before the track, its colour on the
 * fill and the thumb, its name after. A model's own levels replace items, and
 * a value the new levels lack lands on the nearest level, not the lowest.
 */
export class UIAiEffortSlider extends UIStepSlider {
	static url = import.meta.url;
	static state = {
		items: effortLevels(),
		value: 'medium',
		colorShift: true,
		showIcon: true,
		showValue: true,
		label: 'Effort',
		feature: 'ai-effort-slider',
	};
	fallbackStop(value, stops) {
		const index = nearestEffort(value, stops);
		return index >= 0 ? index : super.fallbackStop(value, stops);
	}
}
customElements.define('ui-ai-effort-slider', UIAiEffortSlider);
export {
	DEFAULT_EFFORTS,
	EFFORT_ICONS,
	EFFORT_KEYS,
	effortKey,
	effortLevel,
	effortLevels,
	effortRank,
	nearestEffort,
} from './efforts.js';
