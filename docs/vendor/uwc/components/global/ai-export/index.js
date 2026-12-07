/**
 * <i0-component name="ai-export" tag="ui-ai-export" version="1.2.2">
 *
 * NAME: ai-export
 * TAG: ui-ai-export
 * VERSION: 1.2.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Export the current items as markdown or JSON. Download saves a file.
 * Copy writes the body at click time and emits ai-export:complete or
 * ai-export:error. Markdown lists the message turns; JSON keeps every
 * item as given.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-export
 *   .state.items=${this.state.items}
 *   .state.filename=${'chat'}
 *   @ai-export:complete=${this.handleComplete}></ui-ai-export>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-export:complete detail.data is format, mode, bytes.
 * static state = {
 *   items: [
 *     {
 *       author: 'user',
 *       content: 'Hello',
 *     },
 *   ],
 *   saved: false,
 * };
 * handleComplete(domEvent) {
 *   this.state.saved = domEvent.detail.data.bytes > 0;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-export:complete { format:string, mode:string, bytes:number }
 * ai-export:error { message:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-ai-chat
 * ui-copy-button
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/copy-button/index.js';
import { WebComponent } from 'uwc';
import { isMessageEntry, messageTurn } from 'uwc/ai-session-history/envelope.js';
import { downloadText } from 'uwc/core/files/download.js';
// Typed rows (tool calls, plans, approvals) are UI, not turns: JSON keeps them.
function toMarkdown(items) {
	const lines = [];
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!isMessageEntry(item)) {
			continue;
		}
		const turn = messageTurn(item);
		lines.push(`### ${String(turn.role || 'unknown').toUpperCase()}`);
		lines.push(String(turn.content));
		lines.push('');
	}
	return lines.join('\n');
}
function toJson(items) {
	return `${JSON.stringify(items, null, 2)}\n`;
}
function buildBody(items, format) {
	if (format === 'json') {
		return toJson(items);
	}
	return toMarkdown(items);
}
function mimeFor(format) {
	if (format === 'json') {
		return 'application/json';
	}
	return 'text/markdown';
}
function extensionFor(format) {
	if (format === 'json') {
		return 'json';
	}
	return 'md';
}
export class UIAiExport extends WebComponent {
	static url = import.meta.url;
	static styles = {
		export: './index.css',
	};
	static state = {
		items: [],
		// markdown | json
		format: 'markdown',
		// download | copy
		mode: 'download',
		filename: 'chat-export',
		label: 'Export',
		disabled: false,
		busy: false,
	};
	get isDisabled() {
		return this.state.disabled || this.state.busy || this.state.items.length === 0;
	}
	handleClick() {
		if (this.isDisabled) {
			return;
		}
		this.downloadBody(buildBody(this.state.items, this.state.format));
	}
	/*
	 * The body is built on the click, so a long item list is not walked on
	 * every render. Capture runs before the inner control reads its value.
	 * A disabled click stops there and emits nothing.
	 */
	prepareCopy(domEvent) {
		if (this.isDisabled) {
			domEvent.stopPropagation();
			return;
		}
		this.state.busy = true;
		domEvent.currentTarget.state.value = buildBody(this.state.items, this.state.format);
	}
	onExportCopy(domEvent) {
		const value = domEvent.detail?.data?.value ?? '';
		this.state.busy = false;
		this.emit('ai-export:complete', {
			format: this.state.format,
			mode: 'copy',
			bytes: value.length,
		});
	}
	onExportError() {
		this.state.busy = false;
		this.emit('ai-export:error', {
			message: 'Copy failed',
		});
	}
	downloadBody(body) {
		const base = this.state.filename || 'chat-export';
		downloadText(body, `${base}.${extensionFor(this.state.format)}`, mimeFor(this.state.format));
		this.emit('ai-export:complete', {
			format: this.state.format,
			mode: 'download',
			bytes: body.length,
		});
	}
	render() {
		if (this.state.mode === 'copy') {
			this.html`
				<ui-copy-button
					class="ai-export"
					.state.display=${'both'}
					.state.text=${this.state.label}
					.state.variant=${'ghost'}
					.state.size=${'xs'}
					?inert=${this.isDisabled}
					@click.capture=${this.prepareCopy}
					@copy-button:copy=${this.onExportCopy}
					@copy-button:error=${this.onExportError}>
				</ui-copy-button>
			`;
			return;
		}
		this.html`
			<ui-button
				class="ai-export"
				.state.text=${this.state.label}
				.state.leadicon=${'download'}
				.state.variant=${'ghost'}
				.state.size=${'xs'}
				.state.disabled=${this.isDisabled}
				@button:click=${this.handleClick}></ui-button>
		`;
	}
}
customElements.define('ui-ai-export', UIAiExport);
