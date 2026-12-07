/**
 * <i0-component name="ai-sources" tag="ui-ai-sources" version="1.2.6">
 *
 * NAME: ai-sources
 * TAG: ui-ai-sources
 * VERSION: 1.2.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A numbered list of sources. A file row emits ai-sources:open. A url
 * row is a link.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-sources
 *   .state.items=${this.state.rows}
 *   @ai-sources:open=${this.handleOpen}></ui-ai-sources>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-sources:open detail.data is file, range, item.
 * static state = {
 *   opened: '',
 *   rows: [
 *     {
 *       id: 'n1',
 *       title: 'Notes',
 *       file: 'notes.md',
 *       snippet: 'The quote.',
 *     },
 *   ],
 * };
 * handleOpen(domEvent) {
 *   this.state.opened = domEvent.detail.data.file;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-sources:open { file:string, range:object, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/text/index.js';
import { componentHTML, componentPartial, WebComponent } from 'uwc';
// The scheme allowlist; the template escapes the attribute value. urlHost is the link's site.
import { safeHref, urlHost } from 'uwc/core/net/url.js';
import { isPlainObject, isString } from 'uwc/core/utilities.js';
function sourceRange(item) {
	const range = {};
	const raw = item?.range;
	if (!isPlainObject(raw)) {
		return range;
	}
	if (Number.isFinite(raw.start)) {
		range.start = raw.start;
	}
	if (Number.isFinite(raw.end)) {
		range.end = raw.end;
	}
	return range;
}
export class UIAiSources extends WebComponent {
	static url = import.meta.url;
	static styles = {
		items: './index.css',
	};
	static state = {
		label: 'Sources',
		items: [],
	};
	sourceKey(source) {
		return source.id ?? source.file ?? source.url ?? source.title;
	}
	handleSourceOpen(domEvent, item) {
		domEvent.stopPropagation();
		const source = isPlainObject(item) ? item : {};
		this.emit('ai-sources:open', {
			file: isString(source.file) ? source.file : '',
			range: sourceRange(source),
			item: source,
		});
	}
	renderSource(source) {
		if (isString(source?.file) && source.file) {
			return componentPartial`
				<li class="ai-sources-item" data-column-gap="sm" data-row-gap="2xs">
					<span class="ai-sources-index" data-inline data-direction="row" data-align="center" data-justify="center"></span>
					<ui-button class="ai-sources-link ai-sources-file" .state.variant=${'ghost'} .state.size=${'xs'} .state.wrap=${true} @click=${this.handleSourceOpen}>
						<span class="ai-sources-face" data-direction="row" data-wrap data-align="baseline" data-gap="sm">
							<span class="ai-sources-title">${source.title || source.file}</span>
							<span class="ai-sources-host">${source.file}</span>
						</span>
					</ui-button>
					<span class="ai-sources-snippet">${source.snippet || ''}</span>
				</li>
			`;
		}
		// Light rows can't embed a nested componentHTML`` fragment (it serializes), so the
		// snippet span is always emitted and hidden via `.ai-sources-snippet:empty`.
		return componentHTML`
			<li class="ai-sources-item" data-column-gap="sm" data-row-gap="2xs">
				<span class="ai-sources-index" data-inline data-direction="row" data-align="center" data-justify="center"></span>
				<a class="ai-sources-link" data-direction="row" data-wrap data-align="baseline" data-gap="sm" href=${safeHref(source.url)} target="_blank" rel="noopener noreferrer">
					<span class="ai-sources-title">${source.title || source.url}</span>
					<span class="ai-sources-host">${urlHost(source.url)}</span>
				</a>
				<span class="ai-sources-snippet">${source.snippet || ''}</span>
			</li>
		`;
	}
	// The head is in the DOM only while there is a label.
	headPart() {
		if (!this.state.label) {
			return '';
		}
		return this.htmlElement`<ui-text class="ai-sources-head" .state.text=${this.state.label} .state.variant=${'overline'} .state.tone=${'muted'} .state.leadicon=${'book-open'}></ui-text>`;
	}
	render() {
		this.html`
			<section class="ai-sources" data-direction="column" data-gap="md">
				${this.headPart}
				<ol class="ai-sources-list" data-direction="column" data-gap="sm">${this.list('items', this.renderSource, this.sourceKey)}</ol>
			</section>
		`;
	}
}
customElements.define('ui-ai-sources', UIAiSources);
