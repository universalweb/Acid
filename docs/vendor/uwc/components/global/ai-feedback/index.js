/**
 * <i0-component name="ai-feedback" tag="ui-ai-feedback" version="1.2.0">
 *
 * NAME: ai-feedback
 * TAG: ui-ai-feedback
 * VERSION: 1.2.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Thumbs-up and thumbs-down rating for one assistant turn. The first
 * pick wins and locks the pair. Each thumb is a ui-icon-button toggle;
 * the pick is pressed in its tone.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-ai-feedback .state.messageId=${'m1'}></ui-ai-feedback>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAiFeedback } from './index.js';
 *   const host = new UIAiFeedback();
 *   host.state.messageId = 'm1';
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-feedback:rate { value:string, messageId:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-icon-button
 * ui-ai-message
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon-button/index.js';
import { ValueControl } from 'uwc';
export class UIAiFeedback extends ValueControl {
	static url = import.meta.url;
	static styles = {
		feedback: './index.css',
	};
	static state = {
		messageId: '',
		disabled: false,
	};
	handleUp() {
		this.rate('up');
	}
	handleDown() {
		this.rate('down');
	}
	rate(next) {
		if (this.state.disabled || this.state.value) {
			return;
		}
		this.state.value = next;
		this.emit('ai-feedback:rate', {
			value: next,
			messageId: this.state.messageId,
		});
	}
	/*
	 * Two toggles. The pick is pressed in its tone (primary up, danger
	 * down), and a pick locks both: the pair is disabled from then on.
	 */
	render() {
		this.html`
			<div class="ai-feedback" data-direction="row" data-inline data-align="center" data-gap="2xs" data-value=${this.state.value || 'none'} role="group" aria-label="Rate response">
				<ui-icon-button
					class="ai-feedback-button"
					data-action="up"
					.state.icon=${'thumbs-up'}
					.state.tooltip=${'Helpful'}
					.state.size=${'sm'}
					.state.iconSize=${'xs'}
					.state.tone=${this.state.value === 'up' ? 'primary' : 'neutral'}
					.state.pressed=${this.state.value === 'up'}
					.state.disabled=${this.state.disabled || Boolean(this.state.value)}
					@icon-button:click=${this.handleUp}></ui-icon-button>
				<ui-icon-button
					class="ai-feedback-button"
					data-action="down"
					.state.icon=${'thumbs-down'}
					.state.tooltip=${'Not helpful'}
					.state.size=${'sm'}
					.state.iconSize=${'xs'}
					.state.tone=${this.state.value === 'down' ? 'danger' : 'neutral'}
					.state.pressed=${this.state.value === 'down'}
					.state.disabled=${this.state.disabled || Boolean(this.state.value)}
					@icon-button:click=${this.handleDown}></ui-icon-button>
			</div>
		`;
	}
}
customElements.define('ui-ai-feedback', UIAiFeedback);
