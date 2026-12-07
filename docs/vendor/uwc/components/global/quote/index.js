/**
 * <i0-component name="quote" tag="ui-quote" version="1.2.0">
 *
 * NAME: quote
 * TAG: ui-quote
 * VERSION: 1.2.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-quote — an article quotation. variant is blockquote, pull, or
 * epigraph. The body is the default slot or the XSS-safe state.text.
 * attribution and source render in a cite under the body. ornament
 * hangs one opening mark, and copy adds a copy button.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-quote .state.text=${'The long way around is the short way home.'} .state.attribution=${'Field notes'}></ui-quote>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIQuote } from './index.js';
 *   const host = new UIQuote({
 *     text: 'The long way around is the short way home.',
 *     attribution: 'Field notes',
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-text
 * ui-credit
 * ui-copy-button
 * ui-icon
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/copy-button/index.js';
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
import { blank, textOf } from 'uwc/core/format/text.js';
import { linkHref } from 'uwc/core/net/url.js';
import { isString } from 'uwc/core/utilities.js';
/**
 * Article quotation. variant and tone are linked to the state keys of the same
 * name. state.text is textContent. The default slot is for trusted
 * composed content, including paragraphs.
 *
 * @example
 * <ui-quote .state.text=${'The long way around is the short way home.'} .state.attribution=${'Field notes'}></ui-quote>
 */
export class UIQuote extends WebComponent {
	static url = import.meta.url;
	static styles = {
		quote: './index.css',
	};
	static attrs = {
		variant: {
			state: 'variant',
		},
		tone: {
			state: 'tone',
		},
	};
	static state = {
		text: '',
		attribution: '',
		source: '',
		variant: 'blockquote',
		tone: 'default',
		ornament: false,
		copy: false,
	};
	// A source the link can carry. An unsafe or empty one is no link.
	sourceHref() {
		return linkHref(this.state.source);
	}
	// true copies the quotation's own words. A string copies that string.
	copyValue() {
		if (this.state.copy === true) {
			return textOf(this.state.text).trim();
		}
		if (isString(this.state.copy)) {
			return this.state.copy.trim();
		}
		return '';
	}
	citeHidden() {
		return blank(this.state.attribution) && this.sourceHref() === '';
	}
	creditHidden() {
		return this.citeHidden() && this.copyValue() === '';
	}
	// One decorative opening mark. It is not read out: the blockquote is the quotation.
	mark() {
		if (this.state.ornament !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-icon class="quote-mark" part="mark" aria-hidden="true" .state.name=${'quote'} .state.filled=${true}></ui-icon>
		`;
	}
	copyButton() {
		if (this.copyValue() === '') {
			return '';
		}
		return this.htmlElement`
			<ui-copy-button class="quote-copy" part="copy" .state.value=${this.copyValue()} .state.display=${'icon'} .state.variant=${'ghost'} .state.size=${'sm'}></ui-copy-button>
		`;
	}
	sourcePart() {
		if (this.sourceHref() === '') {
			return '';
		}
		return this.htmlElement`<a class="quote-source" href=${this.sourceHref()} rel="noopener noreferrer">^text${this.state.attribution || this.state.source}</a>`;
	}
	namePart() {
		if (this.sourceHref() !== '') {
			return '';
		}
		return this.htmlElement`<span class="quote-name">^text${this.state.attribution}</span>`;
	}
	citePart() {
		if (this.citeHidden()) {
			return '';
		}
		return this.htmlElement`
			<cite class="quote-attribution">
				${this.sourcePart}
				${this.namePart}
			</cite>`;
	}
	creditPart() {
		if (this.creditHidden()) {
			return '';
		}
		return this.htmlElement`
			<footer class="quote-credit" part="credit" data-direction="row" data-align="center" data-gap="sm">
				${this.citePart}
				${this.copyButton}
			</footer>`;
	}
	render() {
		/*
		 * The body is a div. A paragraph element closes itself when the slot
		 * holds another paragraph, and the citation would land outside the quotation.
		 */
		this.html`
			<blockquote
				class="quote"
				part="quote"
				data-variant=${this.state.variant}
				data-tone=${this.state.tone}
				?data-ornament=${this.state.ornament === true}
				cite=${this.sourceHref()}>
				${this.mark}
				<div class="quote-body" part="body">^text${this.state.text}<slot></slot></div>
				${this.creditPart}
			</blockquote>
		`;
	}
}
customElements.define('ui-quote', UIQuote);
