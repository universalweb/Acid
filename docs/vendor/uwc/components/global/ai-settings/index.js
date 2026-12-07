/**
 * <i0-component name="ai-settings" tag="ui-ai-settings" version="1.1.0">
 *
 * NAME: ai-settings
 * TAG: ui-ai-settings
 * VERSION: 1.1.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Generation settings in a disclosure: temperature, max tokens, and a
 * system prompt. A committed edit emits ai-settings:change. An empty or
 * out-of-range token count keeps the last one.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-settings
 *   .state.temperature=${this.state.heat}
 *   .state.maxTokens=${this.state.cap}
 *   .state.systemPrompt=${this.state.prompt}
 *   @ai-settings:change=${this.handleChange}></ui-ai-settings>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-settings:change detail.data is temperature, maxTokens, systemPrompt.
 * static state = {
 *   heat: 0.7,
 *   cap: 2048,
 *   prompt: '',
 * };
 * handleChange(domEvent) {
 *   const data = domEvent.detail.data;
 *   this.state.heat = data.temperature;
 *   this.state.cap = data.maxTokens;
 *   this.state.prompt = data.systemPrompt;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-settings:change { temperature:number, maxTokens:number, systemPrompt:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-09-07
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/field/index.js';
import 'uwc/icon/index.js';
import 'uwc/input/index.js';
import 'uwc/slider/index.js';
import 'uwc/textarea/index.js';
import { WebComponent } from 'uwc';
export class UIAiSettings extends WebComponent {
	static url = import.meta.url;
	static styles = {
		chatRow: '../../core/dom/chat-row.css',
		settings: './index.css',
	};
	static state = {
		heading: 'Settings',
		// `expanded` avoids shadowing native <details>.open
		expanded: false,
		temperature: 0.7,
		maxTokens: 2048,
		systemPrompt: '',
		disabled: false,
	};
	handleToggle(domEvent) {
		const next = Boolean(domEvent.target.open);
		if (next === this.state.expanded) {
			return;
		}
		this.state.expanded = next;
	}
	handleTemperature(domEvent) {
		this.state.temperature = Number(domEvent.detail?.data?.value ?? domEvent.target.value);
		this.emitChange();
	}
	// An empty or out-of-range entry keeps the last count.
	handleMaxTokens(domEvent) {
		const next = Number(domEvent.detail?.data?.value);
		if (!Number.isFinite(next) || next < 1) {
			return;
		}
		this.state.maxTokens = next;
		this.emitChange();
	}
	handleSystemPromptInput(domEvent) {
		this.state.systemPrompt = domEvent.detail?.data?.value ?? '';
	}
	handleSystemPrompt(domEvent) {
		this.state.systemPrompt = domEvent.detail?.data?.value ?? '';
		this.emitChange();
	}
	emitChange() {
		this.emit('ai-settings:change', {
			temperature: this.state.temperature,
			maxTokens: this.state.maxTokens,
			systemPrompt: this.state.systemPrompt,
		});
	}
	render() {
		this.html`
			<details class="ai-settings" data-chat-row ?open=${this.state.expanded} @toggle=${this.handleToggle}>
				<summary class="ai-settings-summary" data-chat-summary data-chat-toggle data-direction="row" data-align="center" data-gap="sm">
					<ui-icon .state.name=${'settings-2'} .state.size=${'sm'}></ui-icon>
					<span class="ai-settings-title">${this.state.heading}</span>
					<ui-icon class="ai-settings-chevron" data-chat-chevron .state.name=${'chevron-down'} .state.size=${'sm'}></ui-icon>
				</summary>
				<div class="ai-settings-body" data-chat-pad data-direction="column" data-gap="md">
					<ui-field class="ai-settings-field" .state.label=${'Temperature'} .state.size=${'sm'}>
						<ui-slider
							.state.min=${0}
							.state.max=${2}
							.state.step=${0.1}
							.state.value=${this.state.temperature}
							.state.disabled=${this.state.disabled}
							.state.label=${'Temperature'}
							.state.showLabel=${'always'}
							@slider:input=${this.handleTemperature}></ui-slider>
					</ui-field>
					<ui-field class="ai-settings-field" .state.label=${'Max tokens'} .state.size=${'sm'}>
						<ui-input
							.state.type=${'number'}
							.state.min=${'1'}
							.state.max=${'128000'}
							.state.step=${'1'}
							.state.size=${'sm'}
							.state.value=${String(this.state.maxTokens)}
							.state.disabled=${this.state.disabled}
							@input:change=${this.handleMaxTokens}></ui-input>
					</ui-field>
					<ui-field class="ai-settings-field" .state.label=${'System prompt'} .state.size=${'sm'}>
						<ui-textarea
							.state.rows=${3}
							.state.size=${'sm'}
							.state.value=${this.state.systemPrompt}
							.state.placeholder=${'Optional system instructions…'}
							.state.disabled=${this.state.disabled}
							@textarea:input=${this.handleSystemPromptInput}
							@textarea:change=${this.handleSystemPrompt}></ui-textarea>
					</ui-field>
				</div>
			</details>
		`;
	}
}
customElements.define('ui-ai-settings', UIAiSettings);
