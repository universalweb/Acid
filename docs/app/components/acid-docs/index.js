/**
 * <i0-component name="acid-docs" tag="acid-docs" version="1.0.0">
 *
 * NAME: acid-docs
 * TAG: acid-docs
 * VERSION: 1.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * acid-docs — the Acid documentation site. Loads data/docs.json, lists
 * the functions of one category or the matches of a search, and holds
 * the install snippet, project links and theme toggle.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <acid-docs></acid-docs>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAcidDocs } from './index.js';
 *   const host = new UIAcidDocs();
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
import 'uwc/search-input/index.js';
import 'uwc/theme-toggle/index.js';
import { WebComponent } from 'uwc';
import { isArray, upperFirst } from 'uwc/core/utilities.js';
import { UIAcidCategoryLink } from '../acid-category-link/index.js';
import { UIAcidDocEntry } from '../acid-doc-entry/index.js';
const DOCS_URL = 'data/docs.json';
function returnNull() {
	return null;
}
function decodeHashText(text) {
	try {
		return decodeURIComponent(text);
	} catch {
		/* A malformed escape in a hand-typed link reads as no query. */
		return '';
	}
}
function queryFromHash(hash) {
	return decodeHashText(hash.slice(1)).trim();
}
function compareLabels(first, second) {
	return first.label.localeCompare(second.label);
}
function includesText(text, query) {
	return (text ?? '').toLowerCase().includes(query);
}
function recordMatches(record, query, category) {
	if (query) {
		return includesText(record.name, query) || includesText(record.description, query);
	}
	return record.category === category;
}
function countText(count, singular, plural) {
	if (count === 1) {
		return `1 ${singular}`;
	}
	return `${count} ${plural}`;
}
function resultSummary(matchCount, query, categoryLabel) {
	if (!query) {
		return `${countText(matchCount, 'function', 'functions')} in ${categoryLabel}`;
	}
	if (matchCount) {
		return `${countText(matchCount, 'function matches', 'functions match')} “${query}”`;
	}
	return `No function matches “${query}”`;
}
export class UIAcidDocs extends WebComponent {
	static url = import.meta.url;
	static styles = {
		acidDocs: './index.css',
	};
	static state = {
		query: '',
		category: '',
		heading: 'Loading documentation',
		summary: '',
		categories: [],
		entries: [],
		installCode: 'pnpm add @universalweb/acid',
	};
	records = [];
	onConnect() {
		super.onConnect();
		this.loadDocs();
	}
	async loadDocs() {
		const response = await globalThis.fetch(DOCS_URL).catch(returnNull);
		const records = response?.ok ? await response.json().catch(returnNull) : null;
		if (isArray(records) && records.length) {
			this.applyRecords(records);
		} else {
			this.assignState({
				heading: 'Documentation unavailable',
				summary: 'The documentation data could not be loaded.',
			});
		}
	}
	applyRecords(records) {
		const counts = new Map();
		const recordCount = records.length;
		for (let recordIndex = 0; recordIndex < recordCount; recordIndex++) {
			const record = records[recordIndex];
			record.key = `${record.path}#${record.name}`;
			counts.set(record.category, (counts.get(record.category) ?? 0) + 1);
		}
		const categories = [];
		for (const [
			id,
			count,
		] of counts) {
			categories.push({
				id,
				label: upperFirst(id),
				count,
				active: false,
			});
		}
		categories.sort(compareLabels);
		this.records = records;
		this.assignState({
			categories,
			category: categories[0].id,
			query: queryFromHash(globalThis.location.hash),
		});
		this.showEntries();
	}
	showEntries() {
		const queryText = this.state.query.trim();
		const query = queryText.toLowerCase();
		const category = this.state.category;
		const matches = [];
		const records = this.records;
		const recordCount = records.length;
		for (let recordIndex = 0; recordIndex < recordCount; recordIndex++) {
			const record = records[recordIndex];
			if (recordMatches(record, query, category)) {
				matches.push(record);
			}
		}
		this.markActiveCategory(query ? '' : category);
		const categoryLabel = upperFirst(category);
		this.assignState({
			entries: matches,
			heading: query ? 'Search results' : categoryLabel,
			summary: resultSummary(matches.length, queryText, categoryLabel),
		});
	}
	markActiveCategory(activeId) {
		const categories = this.state.categories;
		const categoryCount = categories.length;
		for (let categoryIndex = 0; categoryIndex < categoryCount; categoryIndex++) {
			const item = categories[categoryIndex];
			const active = item.id === activeId;
			if (item.active !== active) {
				item.active = active;
			}
		}
	}
	handleQuerySearch(domEvent) {
		this.state.query = domEvent.detail?.data?.value ?? '';
		this.showEntries();
	}
	handleCategorySelect(domEvent) {
		this.assignState({
			category: domEvent.detail.data.id,
			query: '',
		});
		this.showEntries();
	}
	render() {
		this.html`
			<div class="docs-page" data-direction="column" data-gap="lg">
				<header class="docs-header" data-direction="row" data-align="center" data-justify="between" data-gap="md" data-wrap>
					<div data-direction="column" data-gap="2xs">
						<h1 class="docs-title">Acid</h1>
						<p class="docs-muted">A modern, modular, async-focused JavaScript utility library for browsers, Node.js, Deno and workers.</p>
					</div>
					<nav class="docs-links" data-direction="row" data-align="center" data-gap="md" data-flex="none" aria-label="Project">
						<a href="https://github.com/universalweb/Acid" rel="noopener noreferrer">GitHub</a>
						<a href="https://www.npmjs.com/package/@universalweb/acid" rel="noopener noreferrer">npm</a>
						<ui-theme-toggle></ui-theme-toggle>
					</nav>
				</header>
				<ui-code-block .state.code=${this.state.installCode} .state.language=${'sh'}></ui-code-block>
				<div class="docs-body" data-direction="row" data-wrap data-align="start" data-gap="lg">
					<aside class="docs-nav" data-direction="column" data-gap="sm" data-basis="16rem" aria-label="Function categories">
						<ui-search-input .state.value=${this.state.query} .state.placeholder=${'Search functions'} @search-input:search=${this.handleQuerySearch}></ui-search-input>
						<div data-direction="column" data-gap="2xs" @acid-category-link:select=${this.handleCategorySelect}>
							${this.list('categories', UIAcidCategoryLink)}
						</div>
					</aside>
					<main class="docs-main" data-direction="column" data-gap="md" data-basis="36rem" data-grow>
						<div data-direction="column" data-gap="2xs">
							<h2 class="docs-heading">${this.state.heading}</h2>
							<p class="docs-muted" aria-live="polite">${this.state.summary}</p>
						</div>
						<div data-direction="column" data-gap="md">
							${this.list('entries', UIAcidDocEntry)}
						</div>
					</main>
				</div>
			</div>
		`;
	}
}
customElements.define('acid-docs', UIAcidDocs);
