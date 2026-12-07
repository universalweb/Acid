/**
 * <i0-component name="inline-text" tag="ui-inline-text" version="1.0.2">
 *
 * NAME: inline-text
 * TAG: ui-inline-text
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Running text with #hashtags and @mentions as inline tokens. A token
 * reads as part of the sentence and acts as a link. A click emits
 * hashtag:open or mention:open with the name. An email address and a
 * link's #fragment stay text.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-inline-text .state.text=${'Ship the row for #menu and ask @ada.'}></ui-inline-text>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIInlineText } from './index.js';
 *   const host = new UIInlineText({ text: 'Ship the row for #menu and ask @ada.' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * hashtag:open { value:string }
 * mention:open { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-text
 * ui-task-card
 * ui-chip
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { inlineTokens } from 'uwc/core/format/inlineTokens.js';
import { inlineTokenRow } from 'uwc/core/partials/inlineToken.js';
import { isString } from 'uwc/core/utilities.js';
/**
 * One paragraph of running text. #hashtags and @mentions are the shared
 * inline-token row. The component opts into that sheet and emits the row's
 * events. A host that already lists the row, such as ui-task-card, keeps
 * doing that.
 */
export class UIInlineText extends WebComponent {
	static url = import.meta.url;
	static styles = {
		inlineToken: '../../core/partials/inline-token.css',
		inlineText: './index.css',
	};
	static state = {
		text: '',
		tokens: [],
	};
	onConnect() {
		super.onConnect();
		this.observe('text', this.syncTokens);
		this.syncTokens();
	}
	syncTokens() {
		const text = this.state.text;
		const segments = inlineTokens(isString(text) ? text : '');
		// The empty result is one shared frozen array. A copy is this component's own list.
		this.state.tokens = segments.slice();
	}
	render() {
		this.html`
			<p class="inline-text-block">${this.list('tokens', inlineTokenRow)}</p>
		`;
	}
}
customElements.define('ui-inline-text', UIInlineText);
