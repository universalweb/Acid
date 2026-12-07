/**
 * <i0-component name="acid-doc-entry" tag="acid-doc-entry" version="1.0.0">
 *
 * NAME: acid-doc-entry
 * TAG: acid-doc-entry
 * VERSION: 1.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * acid-doc-entry — one documented Acid function: signature,
 * description, parameters, return value, source link and its
 * highlighted example. It derives every display field from the doc
 * record it is given.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <acid-doc-entry></acid-doc-entry>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAcidDocEntry } from './index.js';
 *   const host = new UIAcidDocEntry();
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-07
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/code-block/index.js';
import 'uwc/detail-list/index.js';
import 'uwc/surface/index.js';
import { WebComponent } from 'uwc';
import { isArray } from 'uwc/core/utilities.js';
const SOURCE_BASE_URL = 'https://github.com/universalweb/Acid/blob/master/source/';
const PARAM_TAGS = new Set([
	'param',
	'arg',
	'argument',
]);
const RETURN_TAGS = new Set(['returns', 'return']);
function cleanDescription(text) {
	return (text ?? '').replace(/^-\s*/, '').trim();
}
function isParamTag(tag) {
	return PARAM_TAGS.has(tag.tag) && Boolean(tag.name);
}
function paramRows(tags) {
	const rows = [];
	const tagCount = isArray(tags) ? tags.length : 0;
	for (let tagIndex = 0; tagIndex < tagCount; tagIndex++) {
		const tag = tags[tagIndex];
		if (isParamTag(tag)) {
			const description = cleanDescription(tag.description);
			rows.push({
				label: tag.name,
				value: [tag.type, description].filter(Boolean).join(' — '),
			});
		}
	}
	return rows;
}
function signatureText(functionName, tags) {
	const names = [];
	const tagCount = isArray(tags) ? tags.length : 0;
	for (let tagIndex = 0; tagIndex < tagCount; tagIndex++) {
		const tag = tags[tagIndex];
		if (isParamTag(tag) && !tag.name.includes('.')) {
			names.push(tag.name);
		}
	}
	return `${functionName}(${names.join(', ')})`;
}
function returnsText(tags) {
	const tagCount = isArray(tags) ? tags.length : 0;
	for (let tagIndex = 0; tagIndex < tagCount; tagIndex++) {
		const tag = tags[tagIndex];
		if (RETURN_TAGS.has(tag.tag)) {
			return [tag.type, cleanDescription(tag.description)].filter(Boolean).join(' — ');
		}
	}
	return '';
}
export class UIAcidDocEntry extends WebComponent {
	static url = import.meta.url;
	static styles = {
		acidDocEntry: './index.css',
	};
	static state = {
		key: '',
		name: '',
		category: '',
		description: '',
		path: '',
		tags: [],
		examples: [],
	};
	/* The parameter rows keep one identity per record, so ui-detail-list is not handed a new array on every pass. */
	paramKey = null;
	paramList = [];
	paramItems() {
		if (this.paramKey !== this.state.key) {
			this.paramKey = this.state.key;
			this.paramList = paramRows(this.state.tags);
		}
		return this.paramList;
	}
	hasNoParams() {
		return !this.paramItems().length;
	}
	signatureLabel() {
		return signatureText(this.state.name, this.state.tags);
	}
	returnsLabel() {
		return returnsText(this.state.tags);
	}
	hasNoReturns() {
		return !this.returnsLabel();
	}
	exampleCode() {
		return this.state.examples?.[0] ?? '';
	}
	hasNoExample() {
		return !this.exampleCode();
	}
	sourceUrl() {
		return `${SOURCE_BASE_URL}${encodeURI(this.state.path)}`;
	}
	render() {
		this.html`
			<ui-surface class="doc-entry" data-direction="column" data-gap="md" .state.tone=${'panel'} .state.border=${true}>
				<div class="doc-entry-head" data-direction="row" data-align="baseline" data-justify="between" data-gap="sm" data-wrap>
					<h3 class="doc-entry-signature"><code>${this.signatureLabel}</code></h3>
					<a class="doc-entry-source" href=${this.sourceUrl} target="_blank" rel="noopener noreferrer">${this.state.path}</a>
				</div>
				<p class="doc-entry-text">${this.state.description}</p>
				<ui-detail-list ?hidden=${this.hasNoParams} .state.items=${this.paramItems} .state.wrap=${true}></ui-detail-list>
				<p class="doc-entry-text" ?hidden=${this.hasNoReturns}><strong>Returns</strong> ${this.returnsLabel}</p>
				<ui-code-block ?hidden=${this.hasNoExample} .state.code=${this.exampleCode} .state.language=${'js'} .state.highlight=${true}></ui-code-block>
			</ui-surface>
		`;
	}
}
customElements.define('acid-doc-entry', UIAcidDocEntry);
