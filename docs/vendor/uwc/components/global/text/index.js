/**
 * <i0-component name="text" tag="ui-text" version="1.3.0">
 *
 * NAME: text
 * TAG: ui-text
 * VERSION: 1.3.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Typographic text primitive. variant, tone, align, weight, truncate,
 * element, leadicon and endicon are each one value, set as the
 * attribute or the state key. leadicon and endicon draw a glyph before
 * and after the words. Content is the slot or the XSS-safe state.text.
 * element q renders an inline quotation.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-text variant="h3" tone="accent">Heading</ui-text>
 *   <ui-text .state.variant=${'h3'} .state.tone=${'accent'} .state.text=${'Heading'}></ui-text>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIText } from './index.js';
 *   const host = new UIText();
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
// Loading the module registers <ui-icon>. The class is not this module's.
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
/**
 * Typographic text primitive. variant, tone, align, weight, truncate, element,
 * leadicon and endicon are linked to the state key of the same name, so the
 * attribute and the state key are one value. An absent attribute is the static
 * default. leadicon and endicon draw a ui-icon before and after the words. Empty
 * draws none. Content is the slot, or `.state.text`: it flows in as DATA through the `^text`
 * sigil → `textContent`, so markup in an untrusted string stays inert (never parsed
 * as HTML). Slotting untrusted strings is not safe the same way — the parent's
 * auto-classifying spot might innerHTML them before this component sees them.
 *
 * variant/tone/align/weight are enumerated dims → `data-*` ATTRIBUTES on the inner
 * span (decorated by attribute selectors in index.css), never `var-*`/`tone-*`
 * classes. A `tone-*` class collides with the uwc.util `.tone-*` text utilities
 * (which win by layer order and resolve to near-white for danger/warning); a
 * `[data-tone]` attribute cannot be matched by that class selector. truncate
 * (boolean) is `?data-truncate`.
 */
export class UIText extends WebComponent {
	static url = import.meta.url;
	static styles = {
		text: './index.css',
	};
	// Each attribute is linked to the state key of the same name.
	static attrs = {
		variant: {
			state: 'variant',
		},
		tone: {
			state: 'tone',
		},
		align: {
			state: 'align',
		},
		weight: {
			state: 'weight',
		},
		truncate: {
			state: 'truncate',
		},
		element: {
			state: 'element',
		},
		leadicon: {
			state: 'leadicon',
		},
		endicon: {
			state: 'endicon',
		},
	};
	static state = {
		text: '',
		variant: 'body',
		tone: 'default',
		align: 'start',
		weight: '',
		truncate: false,
		element: '',
		cite: '',
		leadicon: '',
		endicon: '',
	};
	// Only q switches the element. Anything else stays a span.
	quoted() {
		return this.state.element === 'q';
	}
	/*
	 * A string-built tag would leave the glyph blank: a bare name attribute
	 * never reaches ui-icon state. Empty draws nothing, so the text stays a
	 * single element until a name is set.
	 */
	iconElement(lead) {
		if (lead) {
			if (!this.state.leadicon) {
				return '';
			}
			return this.htmlElement`<ui-icon class="text-icon" aria-hidden="true" .state.name=${this.state.leadicon}></ui-icon>`;
		}
		if (!this.state.endicon) {
			return '';
		}
		return this.htmlElement`<ui-icon class="text-icon" aria-hidden="true" .state.name=${this.state.endicon}></ui-icon>`;
	}
	leadIcon() {
		return this.iconElement(true);
	}
	endIcon() {
		return this.iconElement(false);
	}
	// 'row' while either glyph is set, so a plain line stays an inline block.
	iconRow() {
		if (this.state.leadicon || this.state.endicon) {
			return 'row';
		}
		return '';
	}
	iconAlign() {
		if (this.iconRow()) {
			return 'center';
		}
		return '';
	}
	iconGap() {
		if (this.iconRow()) {
			return 'sm';
		}
		return '';
	}
	/*
	 * A q is phrasing, so it gets its own template and the host turns inline
	 * with it: the quotation wraps inside its sentence. Both templates start
	 * and end on the element. White space beside the q in an inline host
	 * would print as a space before the next word or comma. White space
	 * beside the span would print as a blank line above and below the words
	 * when the owner sets white-space pre-line or pre-wrap on the host to
	 * keep the line breaks of its copy.
	 */
	render() {
		this.toggleAttribute('data-quote', this.quoted());
		if (this.quoted()) {
			this.html`<q
				class="text"
				cite=${this.state.cite}
				data-variant=${this.state.variant}
				data-tone=${this.state.tone}
				data-weight=${this.state.weight}
				data-direction=${this.iconRow}
				?data-inline=${this.iconRow}
				data-align=${this.iconAlign}
				data-gap=${this.iconGap}>${this.leadIcon}<span class="text-words">^text${this.state.text}<slot></slot></span>${this.endIcon}</q>`;
			return;
		}
		this.html`<span
			class="text"
			data-variant=${this.state.variant}
			data-tone=${this.state.tone}
			data-text-align=${this.state.align}
			data-weight=${this.state.weight}
			?data-truncate=${this.state.truncate}
			data-direction=${this.iconRow}
			?data-inline=${this.iconRow}
			data-align=${this.iconAlign}
			data-gap=${this.iconGap}>${this.leadIcon}<span class="text-words">^text${this.state.text}<slot></slot></span>${this.endIcon}</span>`;
	}
}
customElements.define('ui-text', UIText);
