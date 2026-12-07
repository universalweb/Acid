/**
 * <i0-component name="ai-typing" tag="ui-ai-typing" version="1.0.1">
 *
 * NAME: ai-typing
 * TAG: ui-ai-typing
 * VERSION: 1.0.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A thinking row shown while a turn has started and no token has
 * arrived. active false hides it.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-typing .state.label=${'Thinking…'}></ui-ai-typing>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-09-07
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
export class UIAiTyping extends WebComponent {
	static url = import.meta.url;
	static styles = {
		typing: './index.css',
	};
	static state = {
		label: 'Thinking…',
		author: 'AI',
		active: true,
	};
	/* The status div stays a hidden attribute (keep:live): a live region has to be in the tree before its text appears to be announced. */
	render() {
		this.html`
			<div class="ai-typing" data-direction="row" data-inline data-align="center" data-gap="xs" ?hidden=${!this.state.active} role="status" aria-live="polite">
				<span class="ai-typing-author">${this.state.author}</span>
				<span class="ai-typing-dots" data-direction="row" data-inline data-align="center" data-gap="xs" aria-hidden="true">
					<span class="ai-typing-dot animation-wave"></span>
					<span class="ai-typing-dot animation-wave"></span>
					<span class="ai-typing-dot animation-wave"></span>
				</span>
				<span class="ai-typing-label">${this.state.label}</span>
			</div>
		`;
	}
}
customElements.define('ui-ai-typing', UIAiTyping);
