/*
	NAME: UIAiSessionEntry
	Author: TM-UWC-i0
	Date: 2026-09-12
	Internal list row for ui-ai-session-history. list() assignState-s the
	envelope onto this host; data is forwarded verbatim to the family child
	so entry.kind never collides with ui-ai-error.kind.
*/
import 'uwc/ai-approval/index.js';
import 'uwc/ai-artifact/index.js';
import 'uwc/file-edits/index.js';
import 'uwc/ai-edit/index.js';
import 'uwc/ai-error/index.js';
import 'uwc/ai-inquire/index.js';
import 'uwc/ai-message/index.js';
import 'uwc/ai-plan/index.js';
import 'uwc/ai-sources/index.js';
import 'uwc/terminal-output/index.js';
import 'uwc/ai-tool-call/index.js';
import 'uwc/ai-usage/index.js';
import 'uwc/icon/index.js';
import 'uwc/json-inspector/index.js';
import { WebComponent } from 'uwc';
import { formatLocaleStamp } from 'uwc/core/time/locale.js';
import { isEmpty, noValue } from 'uwc/core/utilities.js';
import { isMessageBodyKind, isMessageEntry, messageInData } from './envelope.js';
const KNOWN_KIND = new Set([
	'message',
	'tool-call',
	'error',
	'usage',
	'terminal',
	'changed-files',
	'plan',
	'sources',
	'approval',
	'artifact',
	'inquire',
	'edit',
]);
const MESSAGE_DENY = new Set([
	'kind',
	'data',
	'durationMs',
	'role',
	'hidden',
]);
function bareMessageState(state) {
	const payload = {};
	const keys = Object.keys(state);
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		const key = keys[index];
		if (key === 'kind') {
			if (isMessageBodyKind(state.kind)) {
				payload.kind = state.kind;
			}
			continue;
		}
		if (MESSAGE_DENY.has(key)) {
			continue;
		}
		payload[key] = state[key];
	}
	return payload;
}
/**
 * Envelope adapter. Not a family visual — do not restyle the child.
 * @tag ui-ai-session-entry
 */
export class UIAiSessionEntry extends WebComponent {
	static url = import.meta.url;
	static styles = {
		entry: './entry.css',
	};
	static state = {
		kind: '',
		id: '',
		time: 0,
		durationMs: 0,
		data: {},
	};
	/*
	 * No kind is a message (isMessageEntry). A bare chat item (author,
	 * content, …) is assigned onto this host, and a kind of "message" still
	 * forwards data verbatim, so the consumer's own items are never
	 * rewritten. A bare item forwards every own key except the envelope
	 * (data, durationMs, role, hidden, and a kind other than html or text).
	 * html and text are body kinds: ui-ai-message paints markup or text.
	 */
	rowKind() {
		const kind = this.state.kind;
		if (isMessageEntry(this.state)) {
			return 'message';
		}
		if (KNOWN_KIND.has(kind)) {
			return kind;
		}
		return 'unknown';
	}
	messageState() {
		if (messageInData(this.state)) {
			return this.state.data;
		}
		return bareMessageState(this.state);
	}
	timeLabel() {
		return formatLocaleStamp(this.state.time);
	}
	isTimeHidden() {
		return isEmpty(this.timeLabel());
	}
	isDataHidden() {
		return noValue(this.state.data);
	}
	kindLabel() {
		const kind = this.state.kind;
		if (isEmpty(kind)) {
			return 'unknown';
		}
		return String(kind);
	}
	render() {
		switch (this.rowKind()) {
			case 'message': {
				this.html`<ui-ai-message .state=${this.messageState()}></ui-ai-message>`;
				break;
			}
			case 'tool-call': {
				this.html`<ui-ai-tool-call .state=${this.state.data}></ui-ai-tool-call>`;
				break;
			}
			case 'error': {
				this.html`<ui-ai-error .state=${this.state.data}></ui-ai-error>`;
				break;
			}
			case 'usage': {
				this.html`<ui-ai-usage .state=${this.state.data}></ui-ai-usage>`;
				break;
			}
			case 'terminal': {
				this.html`<ui-terminal-output .state=${this.state.data}></ui-terminal-output>`;
				break;
			}
			case 'changed-files': {
				this.html`<ui-file-edits .state=${this.state.data}></ui-file-edits>`;
				break;
			}
			case 'plan': {
				this.html`<ui-ai-plan .state=${this.state.data}></ui-ai-plan>`;
				break;
			}
			case 'sources': {
				this.html`<ui-ai-sources .state=${this.state.data}></ui-ai-sources>`;
				break;
			}
			case 'approval': {
				this.html`<ui-ai-approval .state=${this.state.data}></ui-ai-approval>`;
				break;
			}
			case 'artifact': {
				this.html`<ui-ai-artifact .state=${this.state.data}></ui-ai-artifact>`;
				break;
			}
			case 'inquire': {
				this.html`<ui-ai-inquire .state=${this.state.data}></ui-ai-inquire>`;
				break;
			}
			case 'edit': {
				this.html`<ui-ai-edit .state=${this.state.data}></ui-ai-edit>`;
				break;
			}
			default: {
				this.html`
					<aside class="ai-session-unknown" data-direction="column" data-gap="xs" data-kind=${this.kindLabel()}>
						<header class="ai-session-unknown-head" data-direction="row" data-align="center" data-gap="xs">
							<ui-icon .state.name=${'circle-help'} .state.size=${'sm'}></ui-icon>
							<span class="ai-session-unknown-kind">${this.kindLabel()}</span>
							<time class="ai-session-unknown-time" ?hidden=${this.isTimeHidden()}>${this.timeLabel()}</time>
						</header>
						<ui-json-inspector class="ai-session-unknown-body" ?hidden=${this.isDataHidden()} .data=${this.state.data} .state.rootLabel=${'data'}></ui-json-inspector>
					</aside>
				`;
				break;
			}
		}
	}
}
customElements.define('ui-ai-session-entry', UIAiSessionEntry);
