/**
 * <i0-component name="ai-tool-call" tag="ui-ai-tool-call" version="1.3.4">
 *
 * NAME: ai-tool-call
 * TAG: ui-ai-tool-call
 * VERSION: 1.3.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A card for one tool call. It shows the name, a status, the arguments,
 * and the result. kind is tool, skill, mcp or suite: the glyph and a
 * small kind word change, and icon replaces the glyph. The summary
 * opens the body.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-tool-call
 *   .state.name=${'sendFunds'}
 *   .state.status=${'done'}
 *   .state.args=${this.state.callArgs}
 *   .state.result=${this.state.callResult}></ui-ai-tool-call>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   callArgs: {
 *     to: 'ada',
 *   },
 *   callResult: {
 *     ok: true,
 *   },
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/json-inspector/index.js';
import 'uwc/text/index.js';
import { WebComponent } from 'uwc';
import { blank, textOf } from 'uwc/core/format/text.js';
import { aiStatusView } from './status.js';
/*
 * The face of one call. tool is the plain wrench and shows no kind word.
 * skill, mcp and suite name the call and pick a glyph. icon replaces the glyph.
 * An unknown kind keeps the wrench and shows its own word.
 */
const TOOL_KIND = {
	icon: 'wrench',
	label: '',
};
const CALL_KINDS = new Map([
	['tool', TOOL_KIND],
	[
		'skill', {
			icon: 'book-open',
			label: 'Skill',
		},
	],
	[
		'mcp', {
			icon: 'plug',
			label: 'MCP',
		},
	],
	[
		'suite', {
			icon: 'cpu',
			label: 'Suite',
		},
	],
]);
export class UIAiToolCall extends WebComponent {
	static url = import.meta.url;
	static styles = {
		chatRow: '../../core/dom/chat-row.css',
		toolCall: './index.css',
	};
	static state = {
		name: '',
		// tool, skill, mcp or suite. Any other word is shown as its own kind.
		kind: 'tool',
		// A ui-icon name. Empty uses the kind's glyph.
		icon: '',
		callId: '',
		args: null,
		result: null,
		status: 'running',
		expanded: false,
	};
	kindView() {
		const known = CALL_KINDS.get(this.state.kind);
		if (known) {
			return known;
		}
		const word = textOf(this.state.kind).trim();
		if (word === '') {
			return TOOL_KIND;
		}
		return {
			icon: TOOL_KIND.icon,
			label: word,
		};
	}
	kindIcon() {
		const pinned = textOf(this.state.icon).trim();
		if (blank(pinned)) {
			return this.kindView().icon;
		}
		return pinned;
	}
	kindLabel() {
		return this.kindView().label;
	}
	kindHidden() {
		return this.kindLabel() === '';
	}
	isRunningStatus() {
		return aiStatusView(this.state.status).spin === true;
	}
	get statusIcon() {
		return aiStatusView(this.state.status).icon;
	}
	get statusTone() {
		return aiStatusView(this.state.status).tone;
	}
	get statusLabel() {
		return aiStatusView(this.state.status).label;
	}
	get hasResult() {
		return !this.isRunningStatus() || this.state.result !== null;
	}
	// Each optional part is in the DOM only while it shows.
	kindPart() {
		if (this.kindHidden()) {
			return '';
		}
		return this.htmlElement`<span class="ai-tool-call-kind">${this.kindLabel}</span>`;
	}
	resultPart() {
		if (!this.hasResult) {
			return '';
		}
		return this.htmlElement`
			<div class="ai-tool-call-section" data-direction="column" data-gap="xs">
				<ui-text class="ai-tool-call-section-label" .state.text=${'Result'} .state.variant=${'overline'} .state.tone=${'muted'}></ui-text>
				<ui-json-inspector .data=${this.state.result} .state.expandDepth=${1} .state.rootLabel=${'result'}></ui-json-inspector>
			</div>
		`;
	}
	handleToggle(domEvent) {
		const next = Boolean(domEvent.target.open);
		if (next === this.state.expanded) {
			return;
		}
		this.state.expanded = next;
	}
	render() {
		this.html`
			<details class="ai-tool-call" data-chat-row data-status=${this.state.status} data-tone=${this.statusTone} ?open=${this.state.expanded} @toggle=${this.handleToggle}>
				<summary class="ai-tool-call-summary" data-chat-summary data-chat-toggle data-direction="row" data-align="center" data-gap="sm">
					<ui-icon class="ai-tool-call-tool" .state.name=${this.kindIcon} .state.size=${'sm'}></ui-icon>
					${this.kindPart}
					<code class="ai-tool-call-name">${this.state.name}</code>
					<span class="ai-tool-call-status" data-direction="row" data-inline data-align="center" data-gap="xs">
						<ui-icon class="ai-tool-call-status-icon" .state.name=${this.statusIcon} .state.size=${'xs'} ?spin=${this.isRunningStatus}></ui-icon>
						<span class="ai-tool-call-status-label">${this.statusLabel}</span>
					</span>
					<ui-icon class="ai-tool-call-chevron" data-chat-chevron .state.name=${'chevron-down'} .state.size=${'sm'}></ui-icon>
				</summary>
				<div class="ai-tool-call-body" data-chat-pad data-direction="column" data-gap="md">
					<div class="ai-tool-call-section" data-direction="column" data-gap="xs">
						<ui-text class="ai-tool-call-section-label" .state.text=${'Arguments'} .state.variant=${'overline'} .state.tone=${'muted'}></ui-text>
						<ui-json-inspector .data=${this.state.args} .state.expandDepth=${1} .state.rootLabel=${'args'}></ui-json-inspector>
					</div>
					${this.resultPart}
				</div>
			</details>
		`;
	}
}
customElements.define('ui-ai-tool-call', UIAiToolCall);
