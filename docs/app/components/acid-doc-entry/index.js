/**
 * <i0-component name="acid-doc-entry" tag="acid-doc-entry" version="2.1.0">
 *
 * NAME: acid-doc-entry
 * TAG: acid-doc-entry
 * VERSION: 2.1.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * acid-doc-entry — one documented Acid function as a card: its
 * signature and a deep link in the header, then the description, a
 * parameter table, the return value and the highlighted example, with
 * its source file at the foot. Its host id is the anchor a deep link
 * and the page outline name.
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
import 'uwc/card/index.js';
import 'uwc/code-block/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import { componentHTML, WebComponent } from 'uwc';
import { isArray } from 'uwc/core/utilities.js';
import { functionHref, SOURCE_BASE_URL } from '../../catalog.js';
const PARAM_TAGS = new Set([
	'param',
	'arg',
	'argument',
]);
const RETURN_TAGS = new Set(['returns', 'return']);
function cleanDescription(text) {
	return (text ?? '').replace(/^-\s*/, '').trim();
}
/* JSDoc writes "any" as "*". */
function typeText(type) {
	if (!type || type === '*') {
		return 'any';
	}
	return type;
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
			rows.push({
				id: tag.name,
				name: tag.name,
				typeLabel: typeText(tag.type),
				description: cleanDescription(tag.description),
				optional: tag.optional === true,
				defaultValue: tag.defaultValue ?? '',
			});
		}
	}
	return rows;
}
function paramLabel(row) {
	if (row.optional) {
		return `[${row.name}]`;
	}
	return row.name;
}
/* The call shape: top-level params only, an optional one in brackets. */
function signatureText(rows) {
	const names = [];
	const rowCount = rows.length;
	for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
		const row = rows[rowIndex];
		if (!row.name.includes('.')) {
			names.push(paramLabel(row));
		}
	}
	return `(${names.join(', ')})`;
}
function returnTag(tags) {
	const tagCount = isArray(tags) ? tags.length : 0;
	for (let tagIndex = 0; tagIndex < tagCount; tagIndex++) {
		const tag = tags[tagIndex];
		if (RETURN_TAGS.has(tag.tag)) {
			return tag;
		}
	}
	return null;
}
function paramRow(item) {
	return componentHTML`
		<tr>
			<th scope="row" class="param-name">
				<code>${item.name}</code>
				<span class="param-flag" ?hidden=${!item.optional}>optional</span>
			</th>
			<td class="param-type"><code>^text${item.typeLabel}</code></td>
			<td class="param-text">
				<span>^text${item.description}</span>
				<span class="param-default" ?hidden=${!item.defaultValue}>Default: <code>^text${item.defaultValue}</code></span>
			</td>
		</tr>
	`;
}
export class UIAcidDocEntry extends WebComponent {
	static url = import.meta.url;
	static styles = {
		acidDocEntry: './index.css',
	};
	static state = {
		key: '',
		anchor: '',
		label: '',
		name: '',
		category: '',
		description: '',
		path: '',
		tags: [],
		examples: [],
		params: [],
		signature: '()',
		returnsType: '',
		returnsText: '',
	};
	onConnect() {
		super.onConnect();
		this.syncRecord();
		this.observe(['key', 'tags'], this.syncRecord);
	}
	/* The display fields derive from the record once per record, not on every pass. The host id is the deep-link anchor the outline spies. */
	syncRecord() {
		const tags = this.state.tags;
		const params = paramRows(tags);
		const returns = returnTag(tags);
		this.id = this.state.anchor;
		this.assignState({
			params,
			signature: signatureText(params),
			returnsType: returns ? typeText(returns.type) : '',
			returnsText: returns ? cleanDescription(returns.description) : '',
		});
	}
	hasNoParams() {
		return !this.state.params.length;
	}
	hasNoReturns() {
		return !this.state.returnsType && !this.state.returnsText;
	}
	exampleCode() {
		return this.state.examples?.[0] ?? '';
	}
	hasNoExample() {
		return !this.exampleCode();
	}
	permalink() {
		return functionHref(this.state.category, this.state.anchor);
	}
	permalinkTip() {
		return `Link to ${this.state.name}`;
	}
	sourceUrl() {
		return `${SOURCE_BASE_URL}${encodeURI(this.state.path)}`;
	}
	render() {
		this.html`
			<ui-card class="entry">
				<h2 slot="header" class="entry-title"><code><span class="entry-name">${this.state.name}</span><span class="entry-signature">${this.state.signature}</span></code></h2>
				<ui-icon-button slot="header-action"
					.state.icon=${'link'}
					.state.href=${this.permalink}
					.state.tooltip=${this.permalinkTip}
					.state.size=${'sm'}
					.state.tone=${'neutral'}></ui-icon-button>
				<div class="entry-body" data-direction="column" data-gap="lg">
					<p class="entry-text" ?hidden=${!this.state.description}>^text${this.state.description}</p>
					<section class="entry-part" data-direction="column" data-gap="sm" ?hidden=${this.hasNoParams}>
						<h3 class="entry-label">Parameters</h3>
						<div class="param-frame">
							<table class="param-table">
								<thead>
									<tr>
										<th scope="col">Name</th>
										<th scope="col">Type</th>
										<th scope="col">Description</th>
									</tr>
								</thead>
								<tbody>${this.list('params', paramRow)}</tbody>
							</table>
						</div>
					</section>
					<section class="entry-part" data-direction="column" data-gap="sm" ?hidden=${this.hasNoReturns}>
						<h3 class="entry-label">Returns</h3>
						<p class="entry-text" data-direction="row" data-align="baseline" data-gap="sm" data-wrap><code class="entry-type">^text${this.state.returnsType}</code><span>^text${this.state.returnsText}</span></p>
					</section>
					<section class="entry-part" data-direction="column" data-gap="sm" ?hidden=${this.hasNoExample}>
						<h3 class="entry-label">Example</h3>
						<ui-code-block .state.code=${this.exampleCode} .state.language=${'js'} .state.highlight=${true}></ui-code-block>
					</section>
				</div>
				<a slot="actions" class="entry-source" href=${this.sourceUrl} target="_blank" rel="noopener noreferrer" data-direction="row" data-align="center" data-gap="xs">
					<ui-icon .state.name=${'file-code'} .state.size=${'sm'}></ui-icon>
					<span>${this.state.path}</span>
					<ui-icon .state.name=${'external-link'} .state.size=${'sm'}></ui-icon>
				</a>
			</ui-card>
		`;
	}
}
customElements.define('acid-doc-entry', UIAcidDocEntry);
