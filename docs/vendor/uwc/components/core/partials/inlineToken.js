/*
	DESCRIPTION: The list row for each segment inlineTokens returns
	(core/format/inlineTokens.js). Plain text is a span.
	A #hashtag or an @mention is a button that reads as part of the
	sentence. A click on it emits hashtag:open or mention:open { value }
	from the list's host, and the event bubbles out of every shadow root,
	so one listener on a page routes every token: filter by the tag, open
	the person. The press stays on the token, so the host does not select,
	drag or edit under it.
	The look is the opt-in sheet beside this file, inline-token.css.
	A row of its own that paints a token among other parts (a person's face,
	its mention and a remove) binds openInlineToken and keepInlineTokenKey
	on a button.inline-token[data-kind], with a row item that carries kind
	and value, so the token acts the same everywhere.
	── USAGE ────────────────────────────────────────────────────────────
	  static styles = { inlineToken: '../../core/partials/inline-token.css' };
	  static state = { labelTokens: [] };
	  this.state.labelTokens = inlineTokens(this.state.label);
	  <span>${this.list('labelTokens', inlineTokenRow)}</span>
	─────────────────────────────────────────────────────────────────────
	Author: Thomas Marchi
	Date: 2026-10-26
*/
import { stopEvent } from '../events/handlers.js';
import { componentHTML, componentPartial } from '../template/list.js';
import { Partial } from '../template/partial.js';
/*
 * The list runs a row's handlers with its host as this, so the host emits
 * and detail.source names it. A double click opens the token once: its
 * second click counts 2. A key press counts 0, so Enter and Space open it.
 */
export function openInlineToken(domEvent, segment) {
	domEvent.stopPropagation();
	if (domEvent.detail > 1) {
		return;
	}
	this.emit(`${segment.kind}:open`, {
		value: segment.value,
	});
}
// Enter and Space press the token. The host's own keys do not also act on them.
export function keepInlineTokenKey(domEvent) {
	if (domEvent.key === 'Enter' || domEvent.key === ' ') {
		domEvent.stopPropagation();
	}
}
function renderInlineToken(segment) {
	if (segment.kind === 'text') {
		return componentHTML`<span class="inline-text">${segment.text}</span>`;
	}
	/*
	 * One run with the marks beside it, which the sheet keeps on one line. A
	 * press or a double click on a token is the token's, not a drag or an edit
	 * of the host.
	 */
	return componentPartial`<span class="inline-token-run">${segment.before}<button class="inline-token" type="button" data-kind=${segment.kind}
		@click=${openInlineToken}
		@pointerdown=${stopEvent}
		@dblclick=${stopEvent}
		@keydown=${keepInlineTokenKey}>${segment.text}</button>${segment.after}</span>`;
}
export const inlineTokenRow = Partial.define('inline-token', renderInlineToken);
