/**
 * <i0-component name="ai-new-messages" tag="ui-ai-new-messages" version="1.2.3">
 *
 * NAME: ai-new-messages
 * TAG: ui-ai-new-messages
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A chip for turns that arrived while the log was scrolled up. It shows
 * when count is above zero and active is true. A press emits
 * ai-new-messages:click.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-new-messages
 *   .state.count=${this.state.count}
 *   @ai-new-messages:click=${this.handleJump}></ui-ai-new-messages>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-new-messages:click detail.data is count.
 * // The chip does not clear count. The handler does.
 * static state = {
 *   count: 3,
 *   jumped: false,
 * };
 * handleJump(domEvent) {
 *   this.state.jumped = true;
 *   this.state.count = 0;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-new-messages:click { count:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import { WebComponent } from 'uwc';
export class UIAiNewMessages extends WebComponent {
	static url = import.meta.url;
	static styles = {
		newMessages: './index.css',
	};
	static state = {
		count: 0,
		text: '{n} new',
		active: true,
	};
	/* Never name this isVisible — base WebComponent owns isVisible as a lifecycle boolean. */
	get showChip() {
		return this.state.active && Number(this.state.count) > 0;
	}
	get displayLabel() {
		const count = Number(this.state.count) || 0;
		const template = this.state.text || '{n} new';
		return template.replace('{n}', String(count));
	}
	handleClick() {
		if (!this.showChip) {
			return;
		}
		this.emit('ai-new-messages:click', {
			count: Number(this.state.count) || 0,
		});
	}
	// The chip is in the DOM only while there is something new to jump to.
	chipPart() {
		if (!this.showChip) {
			return '';
		}
		return this.htmlElement`
			<ui-button class="ai-new-messages"
				.state.text=${this.displayLabel}
				.state.leadicon=${'arrow-down'}
				.state.variant=${'solid'}
				.state.tone=${'primary'}
				.state.size=${'xs'}
				.state.circle=${true}
				@button:click=${this.handleClick}></ui-button>
		`;
	}
	render() {
		this.html`
			${this.chipPart}
		`;
	}
}
customElements.define('ui-ai-new-messages', UIAiNewMessages);
