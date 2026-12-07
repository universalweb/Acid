/**
 * <i0-component name="ai-search" tag="ui-ai-search" version="1.1.0">
 *
 * NAME: ai-search
 * TAG: ui-ai-search
 * VERSION: 1.1.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A search field for a chat log. Typing writes query and emits
 * ai-search:input. Enter emits ai-search:submit. The page filters the
 * log.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-search
 *   .state.query=${this.state.query}
 *   @ai-search:input=${this.handleInput}
 *   @ai-search:submit=${this.handleSubmit}></ui-ai-search>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-search:input detail.data is query.
 * // ai-search:submit detail.data is query.
 * static state = {
 *   query: '',
 *   sent: '',
 * };
 * handleInput(domEvent) {
 *   this.state.query = domEvent.detail.data.query;
 * }
 * handleSubmit(domEvent) {
 *   this.state.sent = domEvent.detail.data.query;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-search:input { query:string }
 * ai-search:submit { query:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-search-input
 * ui-ai-session-list
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-09-07
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/search-input/index.js';
import { WebComponent } from 'uwc';
import { stopEvent } from 'uwc/core/events/handlers.js';
/*
 * ui-search-input owns the field: the glyph, the clear, Escape to clear and
 * Enter to submit. This keeps the ai-search contract, a query that rides as
 * { query }, and absorbs the inner search-input events so one family leaves.
 */
export class UIAiSearch extends WebComponent {
	static url = import.meta.url;
	static styles = {
		search: './index.css',
	};
	static state = {
		query: '',
		placeholder: 'Search conversation…',
		disabled: false,
	};
	handleInput(domEvent) {
		domEvent.stopPropagation();
		this.state.query = String(domEvent.detail?.data?.value ?? '');
		this.emit('ai-search:input', {
			query: this.state.query,
		});
	}
	handleSubmit(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled) {
			return;
		}
		this.emit('ai-search:submit', {
			query: this.state.query,
		});
	}
	render() {
		this.html`
			<ui-search-input
				class="ai-search"
				.state.value=${this.state.query}
				.state.placeholder=${this.state.placeholder}
				.state.disabled=${this.state.disabled}
				@search-input:input=${this.handleInput}
				@search-input:submit=${this.handleSubmit}
				@search-input:change=${stopEvent}
				@search-input:search=${stopEvent}></ui-search-input>
		`;
	}
}
customElements.define('ui-ai-search', UIAiSearch);
