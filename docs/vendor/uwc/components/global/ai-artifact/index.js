/**
 * <i0-component name="ai-artifact" tag="ui-ai-artifact" version="2.0.4">
 *
 * NAME: ai-artifact
 * TAG: ui-ai-artifact
 * VERSION: 2.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A side panel that holds one generated artifact. document, the
 * default, and preview show the slot; code shows the text in a
 * highlighted code block.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-ai-artifact .state.heading=${'Route'} .state.variant=${'code'} .state.language=${'js'} .state.text=${'router.get(path, handler);'}>
 *   </ui-ai-artifact>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAiArtifact } from './index.js';
 *   const host = new UIAiArtifact({ heading: 'Route', variant: 'code', language: 'js', text: 'router.get(path, handler);' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-artifact:copy { text:string }
 * ai-artifact:download { filename:string }
 * ai-artifact:close
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-code-block
 * ui-tabs
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/close-button/index.js';
import 'uwc/code-block/index.js';
import 'uwc/copy-button/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/tabs/index.js';
import { WebComponent } from 'uwc';
import { downloadText } from 'uwc/core/files/download.js';
import { isArray } from 'uwc/core/utilities.js';
const VARIANTS = new Set([
	'code',
	'document',
	'preview',
]);
export class UIAiArtifact extends WebComponent {
	static url = import.meta.url;
	static styles = {
		aiArtifact: './index.css',
	};
	static state = {
		heading: '',
		/*
		 * document and preview show the default slot. code shows text in a
		 * ui-code-block in the slot's place. Any other value is document.
		 */
		variant: 'document',
		// The code variant's language: the code block's glyph and highlighting.
		language: '',
		text: '',
		filename: '',
		items: [],
		activeIndex: '',
	};
	onConnect() {
		super.onConnect();
		this.observe('variant', this.syncHost);
		this.syncHost();
	}
	variantName() {
		const variant = this.state.variant;
		return VARIANTS.has(variant) ? variant : 'document';
	}
	isCode() {
		return this.variantName() === 'code';
	}
	syncHost() {
		this.dataset.variant = this.variantName();
	}
	hasTabs() {
		const items = this.state.items;
		return isArray(items) && items.length > 0;
	}
	tabStrip() {
		if (!this.hasTabs()) {
			return '';
		}
		return this.htmlElement`
			<ui-tabs
				.state.items=${this.state.items}
				.state.activeIndex=${this.state.activeIndex}
				.state.contentMode=${'remote'}
				@tabs:change=${this.handleTabChange}></ui-tabs>
		`;
	}
	handleTabChange(domEvent) {
		const nextId = domEvent.detail?.data?.id;
		if (!nextId) {
			return;
		}
		this.state.activeIndex = nextId;
	}
	/**
	 * The copy control reports `{ value }`. This panel's event is `{ text }`.
	 * @param {Event} domEvent - copy-button:copy.
	 */
	onArtifactCopy(domEvent) {
		const data = domEvent.detail?.data;
		const text = data?.value ?? '';
		this.emit('ai-artifact:copy', {
			text,
		});
	}
	handleDownload() {
		const filename = this.state.filename || 'artifact';
		downloadText(this.state.text || '', filename, 'text/plain');
		this.emit('ai-artifact:download', {
			filename,
		});
	}
	handleClose() {
		this.emit('ai-artifact:close', {});
	}
	// The head's Copy is in the DOM only outside the code variant, whose block brings its own.
	copyPart() {
		if (this.isCode()) {
			return '';
		}
		return this.htmlElement`
			<ui-copy-button
				.state.value=${this.state.text}
				.state.display=${'icon'}
				.state.text=${'Copy'}
				tooltip="Copy"
				@copy-button:copy=${this.onArtifactCopy}>
			</ui-copy-button>
		`;
	}
	/*
	 * The code variant's body. The code block brings its own Copy, so the
	 * head's Copy steps aside and this one reports ai-artifact:copy.
	 */
	codeView() {
		if (!this.isCode()) {
			return '';
		}
		return this.htmlElement`
			<ui-code-block
				class="ai-artifact-code"
				.state.code=${this.state.text}
				.state.language=${this.state.language}
				.state.filename=${this.state.filename}
				.state.highlight=${true}
				@copy-button:copy=${this.onArtifactCopy}></ui-code-block>
		`;
	}
	/* The default slot stays a hidden attribute (keep:slot): the part is a slot, which the code variant hides because codeView holds its body. */
	render() {
		this.html`
			<article class="ai-artifact" data-direction="column" data-gap="md">
				<header
					class="ai-artifact-head"
					data-direction="row"
					data-align="center"
					data-justify="between"
					data-gap="sm">
					<h2 class="ai-artifact-heading">${this.state.heading}</h2>
					<div
						data-direction="row"
						data-align="center"
						data-flex="none"
						data-gap="2xs">
						${this.copyPart}
						<ui-icon-button
							.state.icon=${'download'}
							.state.size=${'sm'}
							.state.tooltip=${'Download'}
							@icon-button:click=${this.handleDownload}></ui-icon-button>
						<ui-close-button
							.state.size=${'sm'}
							@close-button:click=${this.handleClose}></ui-close-button>
					</div>
				</header>
				${this.tabStrip}
				<div class="ai-artifact-body">
					${this.codeView}
					<slot ?hidden=${this.isCode}></slot>
				</div>
			</article>
		`;
	}
}
customElements.define('ui-ai-artifact', UIAiArtifact);
