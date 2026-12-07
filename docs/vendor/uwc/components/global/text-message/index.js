/**
 * <i0-component name="text-message" tag="ui-text-message" version="1.0.2">
 *
 * NAME: text-message
 * TAG: ui-text-message
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One utterance. Side and tone are visual. ui-message is the row that
 * holds a bubble when the page wants an author and a time.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-text-message .state.text=${'Incoming.'}></ui-text-message>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
const TONES = new Set([
	'default',
	'accent',
	'success',
	'warning',
	'danger',
	'info',
	'neutral',
]);
const SIZES = new Set([
	'sm',
	'md',
	'lg',
]);
export class UITextMessage extends WebComponent {
	static url = import.meta.url;
	static styles = {
		textMessage: './index.css',
	};
	static state = {
		text: '',
		/*
		 * Which way the bubble points. 'start' is someone else's message (the
		 * tail sits on the leading edge), 'end' is yours. Purely visual — WHO
		 * said it is ui-message's business, and a caller that wants a centred
		 * system notice uses 'none'.
		 */
		side: 'start',
		tone: 'default',
		size: 'md',
		/* Squares the tail-side corner. A run of consecutive messages from one
		   author reads as a group when only the last one carries a tail. */
		tail: true,
	};
	sideFlag() {
		const side = this.state.side;
		return side === 'end' || side === 'none' ? side : 'start';
	}
	toneFlag() {
		return TONES.has(this.state.tone) ? this.state.tone : 'default';
	}
	sizeFlag() {
		return SIZES.has(this.state.size) ? this.state.size : 'md';
	}
	/*
	 * Text is a text spot, so it is escaped. A chat bubble shows the string it
	 * was given. ui-ai-message does the same with content.
	 */
	render() {
		this.html`
			<div class="text-message"
				data-side=${this.sideFlag}
				data-tone=${this.toneFlag}
				data-size=${this.sizeFlag}
				?data-tail=${this.state.tail !== false}>${this.state.text}<slot></slot></div>
		`;
	}
}
customElements.define('ui-text-message', UITextMessage);
