/**
 * <i0-component name="ai-model-select" tag="ui-ai-model-select" version="1.0.4">
 *
 * NAME: ai-model-select
 * TAG: ui-ai-model-select
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The model and agent picker: a menu under a Model caption. It is a
 * preset of ui-menu in selection mode, with its own
 * ai-model-select:change event.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-ai-model-select .state.value=${'local'} .state.items=${[
 *     { value: 'local', label: 'Local' },
 *     { value: 'cloud', label: 'Cloud' },
 *   ]} @ai-model-select:change=${this.onModel}></ui-ai-model-select>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAiModelSelect } from './index.js';
 *   const host = new UIAiModelSelect({ items: [{ value: 'local', label: 'Local' }], value: 'local' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-model-select:change { value:string, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIMenu } from 'uwc/menu/index.js';
/*
 * ui-ai-model-select — the model / agent picker: a preset of ui-menu in
 * selection mode with a Model caption. It keeps its own change event,
 * ai-model-select:change { value, item }, which ai-prompt listens for.
 */
export class UIAiModelSelect extends UIMenu {
	static url = import.meta.url;
	static state = {
		selection: 'single',
		label: 'Model',
		placeholder: '',
		feature: 'ai-model-select',
	};
}
customElements.define('ui-ai-model-select', UIAiModelSelect);
