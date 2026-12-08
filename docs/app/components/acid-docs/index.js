/**
 * <i0-component name="acid-docs" tag="acid-docs" version="1.0.0">
 *
 * NAME: acid-docs
 * TAG: acid-docs
 * VERSION: 1.0.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * acid-docs — the Acid documentation site. An AppShell frame: the bar,
 * the category sidebar and the footer. The place is the query
 * (?category=&fn=). The page lists one category's functions.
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
import 'uwc/app-bar/index.js';
import 'uwc/app-layout/index.js';
import 'uwc/footer/index.js';
import 'uwc/grid/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/image/index.js';
import 'uwc/meta-list/index.js';
import 'uwc/sidebar/index.js';
import 'uwc/text/index.js';
import 'uwc/theme-select/index.js';
import { componentHTML, routerStore } from 'uwc';
import { AppShell } from 'uwc/app-shell/index.js';
import { isArray, isString, upperFirst } from 'uwc/core/utilities.js';
import { UIAcidDocEntry } from '../acid-doc-entry/index.js';
const DOCS_URL = 'data/docs.json';
const MARK_SRC = '/images/brand/acid-mark.svg';
const GITHUB_HREF = 'https://github.com/universalweb/Acid';
const NPM_HREF = 'https://www.npmjs.com/package/Acid';
const PACKAGES_HREF = 'https://github.com/universalweb/Acid/pkgs/npm/acid';
const PROJECT_LINKS = [
	{
		id: 'github',
		label: 'GitHub',
		href: GITHUB_HREF,
		external: true,
	},
	{
		id: 'npm',
		label: 'Acid',
		href: NPM_HREF,
		external: true,
	},
	{
		id: 'packages',
		label: 'GitHub Packages',
		href: PACKAGES_HREF,
		external: true,
	},
];
const FOOTER_META = [
	{
		id: 'license',
		label: 'ISC License',
	},
	{
		id: 'org',
		label: 'Universal Web',
	},
];
const OVERVIEW_LINK = {
	id: 'overview',
	label: 'Overview',
	href: '/',
};
function returnNull() {
	return null;
}
function compareLabels(first, second) {
	return first.label.localeCompare(second.label);
}
function categoryHref(categoryId) {
	return `/?category=${encodeURIComponent(categoryId)}`;
}
function functionHref(categoryId, functionName) {
	return `/?category=${encodeURIComponent(categoryId)}&fn=${encodeURIComponent(functionName)}`;
}
function categorySummary(count, label) {
	if (count === 1) {
		return `1 function in ${label}.`;
	}
	return `${count} functions in ${label}.`;
}
function categoryById(categories, categoryId) {
	const categoryCount = categories.length;
	for (let categoryIndex = 0; categoryIndex < categoryCount; categoryIndex++) {
		const category = categories[categoryIndex];
		if (category.id === categoryId) {
			return category;
		}
	}
	return null;
}
function resolvedCategory(categories, categoryId) {
	const match = categoryById(categories, categoryId);
	if (match) {
		return match;
	}
	return categories[0] ?? null;
}
function linkItems(records, categoryId, categoryOpen, functionName) {
	const items = [];
	const recordCount = records.length;
	for (let recordIndex = 0; recordIndex < recordCount; recordIndex++) {
		const record = records[recordIndex];
		const functionLabel = record.name;
		items.push({
			key: record.key,
			id: functionLabel,
			linkId: functionLabel,
			label: functionLabel,
			href: functionHref(categoryId, functionLabel),
			active: categoryOpen && functionLabel === functionName,
		});
	}
	items.sort(compareLabels);
	return items;
}
function buildNavGroups(categories, categoryId, functionName) {
	const groups = [];
	const categoryCount = categories.length;
	for (let categoryIndex = 0; categoryIndex < categoryCount; categoryIndex++) {
		const category = categories[categoryIndex];
		const categoryOpen = category.id === categoryId;
		groups.push({
			id: category.id,
			label: category.label,
			count: category.count,
			open: categoryOpen,
			items: linkItems(category.records, category.id, categoryOpen, functionName),
		});
	}
	return groups;
}
function buildSiteLinks(categories) {
	const links = [OVERVIEW_LINK];
	const categoryCount = categories.length;
	for (let categoryIndex = 0; categoryIndex < categoryCount; categoryIndex++) {
		const category = categories[categoryIndex];
		links.push({
			id: category.id,
			label: category.label,
			href: categoryHref(category.id),
		});
	}
	return links;
}
function buildCategories(records) {
	const byId = new Map();
	const categories = [];
	const recordCount = records.length;
	for (let recordIndex = 0; recordIndex < recordCount; recordIndex++) {
		const record = records[recordIndex];
		const categoryId = record.category;
		record.key = `${record.path}#${record.name}`;
		let category = byId.get(categoryId);
		if (!category) {
			category = {
				id: categoryId,
				label: upperFirst(categoryId),
				count: 0,
				records: [],
			};
			byId.set(categoryId, category);
			categories.push(category);
		}
		category.records.push(record);
		category.count += 1;
	}
	categories.sort(compareLabels);
	return categories;
}
function footerLinkRow(item) {
	if (item.external === true) {
		return componentHTML`
			<a data-interactive href=${item.href} target="_blank" rel="noopener noreferrer">${item.label}</a>
		`;
	}
	return componentHTML`
		<a data-interactive href=${item.href}>${item.label}</a>
	`;
}
export class UIAcidDocs extends AppShell {
	static url = import.meta.url;
	static styles = {
		acidDocs: './index.css',
	};
	static routes = [
		{
			id: 'docs',
			path: '/',
		},
	];
	static stores = {
		router: routerStore,
	};
	static state = {
		heading: 'Loading documentation',
		summary: 'The function list is loading.',
		navGroups: [],
		entries: [],
		siteLinks: [OVERVIEW_LINK],
		projectLinks: PROJECT_LINKS,
		footerMeta: FOOTER_META,
		brandWordmark: 'Acid',
		footerCaption: 'A modern, modular, async-focused JavaScript utility library.',
	};
	records = [];
	categories = [];
	/* The route can publish before the catalog arrives. The place waits here and is applied once the records exist. */
	placeCategory = '';
	placeFunction = '';
	onConnect() {
		super.onConnect();
		this.observeStore('router', ['query'], this.handleRouteQuery, {
			immediate: true,
		});
		this.loadDocs();
	}
	async loadDocs() {
		const response = await globalThis.fetch(DOCS_URL).catch(returnNull);
		const records = response?.ok ? await response.json().catch(returnNull) : null;
		if (isArray(records) && records.length) {
			this.applyRecords(records);
			return;
		}
		this.assignState({
			heading: 'Documentation unavailable',
			summary: 'The documentation data could not be loaded.',
		});
	}
	applyRecords(records) {
		const categories = buildCategories(records);
		this.records = records;
		this.categories = categories;
		this.state.siteLinks = buildSiteLinks(categories);
		this.showCategory();
	}
	showCategory() {
		const category = resolvedCategory(this.categories, this.placeCategory);
		if (!category) {
			return;
		}
		const label = category.label;
		this.assignState({
			heading: label,
			summary: categorySummary(category.count, label),
			entries: category.records,
			navGroups: buildNavGroups(this.categories, category.id, this.placeFunction),
		});
	}
	handleRouteQuery() {
		const query = this.stores.router.query;
		const categoryId = query?.category;
		const functionName = query?.fn;
		this.placeCategory = isString(categoryId) ? categoryId : '';
		this.placeFunction = isString(functionName) ? functionName : '';
		this.showCategory();
	}
	toggleNav() {
		this.refs.nav_sidebar?.toggle();
	}
	render() {
		this.html`
			<ui-app-layout class="docs-layout">
				<ui-app-bar slot="bar">
					<ui-icon-button slot="start"
						.state.icon=${'menu'}
						.state.tooltip=${'Navigation'}
						.state.size=${'md'}
						.state.tone=${'neutral'}
						@icon-button:click=${this.toggleNav}></ui-icon-button>
					<a slot="brand" class="docs-brand" href="/" data-hover="wash" data-direction="row" data-align="center" data-gap="sm">
						<ui-image class="docs-brand-mark"
							.state.src=${MARK_SRC}
							.state.alt=${''}
							.state.fit=${'contain'}
							.state.aspect=${'1'}
							.state.radius=${'sm'}
							.state.lazy=${false}></ui-image>
						<ui-text .state.variant=${'h4'}>${this.state.brandWordmark}</ui-text>
					</a>
					<ui-icon-button slot="end"
						.state.icon=${'github'}
						.state.tooltip=${'GitHub'}
						.state.href=${GITHUB_HREF}
						.state.target=${'_blank'}
						.state.size=${'md'}
						.state.tone=${'neutral'}></ui-icon-button>
					<ui-icon-button slot="end"
						.state.icon=${'npm'}
						.state.tooltip=${'npm'}
						.state.href=${NPM_HREF}
						.state.target=${'_blank'}
						.state.size=${'md'}
						.state.tone=${'neutral'}></ui-icon-button>
					<ui-theme-select slot="end" .state.iconFace=${true}></ui-theme-select>
				</ui-app-bar>
				<ui-sidebar slot="sidebar" #nav_sidebar class="docs-nav"
					.state.side=${'left'}
					.state.defaultOpen=${true}
					.state.slimBelow=${'lg'}
					.state.drawerBelow=${'sm'}
					.state.screenBelow=${'sm'}
					.state.closeOnSelect=${true}
					.state.backdrop=${false}
					.state.swipe=${true}
					.state.heading=${'Acid'}
					.state.showSearch=${false}
					.state.showSettings=${false}
					.state.showDensityToggle=${false}
					.state.showProfile=${false}
					.state.guides=${true}
					.state.groups=${this.state.navGroups}>
					<a slot="brand" class="docs-brand" href="/" data-hover="wash" data-direction="row" data-align="center" data-gap="sm">
						<ui-image class="docs-brand-mark"
							.state.src=${MARK_SRC}
							.state.alt=${''}
							.state.fit=${'contain'}
							.state.aspect=${'1'}
							.state.radius=${'sm'}
							.state.lazy=${false}></ui-image>
						<ui-text .state.variant=${'h4'}>${this.state.brandWordmark}</ui-text>
					</a>
				</ui-sidebar>
				<div class="page-column" data-direction="column" data-gap="lg">
					<header class="page-head" data-direction="column" data-gap="2xs">
						<h1 class="page-title"><ui-text .state.variant=${'h1'}>${this.state.heading}</ui-text></h1>
						<p class="page-summary" aria-live="polite"><ui-text .state.variant=${'body'} .state.tone=${'muted'}>${this.state.summary}</ui-text></p>
					</header>
					<div data-direction="column" data-gap="md">
						${this.list('entries', UIAcidDocEntry)}
					</div>
				</div>
				<ui-footer class="docs-footer">
					<ui-image slot="brand" class="docs-footer-mark"
						.state.src=${MARK_SRC}
						.state.alt=${''}
						.state.fit=${'contain'}
						.state.aspect=${'1'}
						.state.radius=${'md'}
						.state.lazy=${false}></ui-image>
					<div slot="brand" data-direction="column" data-gap="2xs">
						<ui-text .state.variant=${'h3'}>${this.state.brandWordmark}</ui-text>
						<ui-text .state.variant=${'caption'} .state.tone=${'muted'}>${this.state.footerCaption}</ui-text>
					</div>
					<ui-grid slot="columns" .state.columns=${0} .state.minimumColumnWidth=${'12rem'} .state.gap=${'lg'}>
						<div data-direction="column" data-gap="sm">
							<ui-text .state.variant=${'overline'} .state.tone=${'accent'}>Project</ui-text>
							${this.list('projectLinks', footerLinkRow)}
						</div>
						<div data-direction="column" data-gap="sm">
							<ui-text .state.variant=${'overline'} .state.tone=${'accent'}>Site</ui-text>
							${this.list('siteLinks', footerLinkRow)}
						</div>
					</ui-grid>
					<ui-meta-list slot="bottom" .state.items=${this.state.footerMeta} .state.separator=${'·'}></ui-meta-list>
				</ui-footer>
			</ui-app-layout>
		`;
	}
}
customElements.define('acid-docs', UIAcidDocs);
