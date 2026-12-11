/**
 * <i0-component name="acid-docs" tag="acid-docs" version="1.1.2">
 *
 * NAME: acid-docs
 * TAG: acid-docs
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * acid-docs — the Acid documentation site. An AppShell frame: the bar
 * beside a full-height category sidebar, the overview or one category
 * page, the footer with its links in columns (the category groups, then
 * the project) and a command palette over every function. The place is
 * the query (?category=&fn=); no category is the overview.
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
import '../../default-theme.js';
import 'uwc/app-bar/index.js';
import 'uwc/app-layout/index.js';
import 'uwc/command-palette/index.js';
import 'uwc/footer/index.js';
import 'uwc/grid/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/image/index.js';
import 'uwc/meta-list/index.js';
import 'uwc/sidebar/index.js';
import 'uwc/text/index.js';
import 'uwc/theme-select/index.js';
import '../acid-category/index.js';
import '../acid-home/index.js';
import { isArray } from 'Acid';
import { componentHTML, routerStore } from 'uwc';
import { AppShell } from 'uwc/app-shell/index.js';
import { isString } from 'uwc/core/utilities.js';
import {
	buildCategories,
	buildFooterColumns,
	buildHomeCards,
	buildNavGroups,
	buildPaletteItems,
	categoryById,
	categoryHref,
	countFunctions,
	GITHUB_HREF,
	MARK_SRC,
	NPM_HREF,
	overviewNavItems,
	UWC_HREF,
} from '../../catalog.js';
const DOCS_URL = 'data/docs.json';
function returnNull() {
	return null;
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
function queryText(value) {
	return isString(value) ? value : '';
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
		// loading, home, category or error.
		view: 'loading',
		statusText: 'Loading the documentation.',
		categoryId: '',
		categoryLabel: '',
		categoryDescription: '',
		entries: [],
		homeCards: [],
		statLine: '',
		browseHref: '/',
		navQuery: '',
		navItems: overviewNavItems(true),
		navGroups: [],
		paletteItems: [],
		paletteOpen: false,
		footerColumns: buildFooterColumns([]),
		footerMeta: [
			{
				id: 'license',
				label: 'ISC License',
			},
			{
				id: 'org',
				label: 'Universal Web',
			},
		],
		brandWordmark: 'Acid',
		footerCaption: 'A modern, modular, async-focused JavaScript utility library.',
		footerCredit: 'Built with UWC',
	};
	categories = [];
	/* The route can publish before the catalog arrives. The place waits here and is applied once the records exist. */
	placeCategory = '';
	placeAnchor = '';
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
			view: 'error',
			statusText: 'The documentation data could not be loaded.',
		});
	}
	applyRecords(records) {
		const categories = buildCategories(records);
		this.categories = categories;
		this.assignState({
			homeCards: buildHomeCards(categories),
			statLine: `${countFunctions(categories)} functions · ${categories.length} categories`,
			browseHref: categoryHref(categories[0].id),
			footerColumns: buildFooterColumns(categories),
			paletteItems: buildPaletteItems(categories),
		});
		this.showPlace();
	}
	handleRouteQuery() {
		const query = this.stores.router.query;
		this.placeCategory = queryText(query?.category);
		this.placeAnchor = queryText(query?.fn);
		this.showPlace();
	}
	/* No category, or one the catalog does not hold, is the overview. */
	showPlace() {
		if (!this.categories.length) {
			return;
		}
		const category = categoryById(this.categories, this.placeCategory);
		if (category) {
			this.assignState({
				view: 'category',
				categoryId: category.id,
				categoryLabel: category.label,
				categoryDescription: category.description,
				entries: category.records,
				navItems: overviewNavItems(false),
			});
		} else {
			this.assignState({
				view: 'home',
				categoryId: '',
				navItems: overviewNavItems(true),
			});
		}
		this.syncNavGroups();
	}
	syncNavGroups() {
		const isCategory = this.state.view === 'category';
		this.state.navGroups = buildNavGroups(this.categories, isCategory ? this.state.categoryId : '', isCategory ? this.placeAnchor : '', this.state.navQuery);
	}
	handleNavSearch(domEvent) {
		this.state.navQuery = queryText(domEvent.detail?.data?.value);
		this.syncNavGroups();
	}
	toggleNav() {
		this.refs.nav_sidebar?.toggle();
	}
	openPalette() {
		this.state.paletteOpen = true;
	}
	handlePaletteOpen() {
		this.state.paletteOpen = true;
	}
	handlePaletteClose() {
		this.state.paletteOpen = false;
	}
	handlePaletteSelect(domEvent) {
		const item = domEvent.detail?.data?.item;
		if (!item?.categoryId) {
			return;
		}
		this.state.paletteOpen = false;
		this.navigate('docs', {}, {
			category: item.categoryId,
			fn: item.anchor,
		});
	}
	hidesHome() {
		return this.state.view !== 'home';
	}
	hidesCategory() {
		return this.state.view !== 'category';
	}
	hidesStatus() {
		return this.state.view !== 'loading' && this.state.view !== 'error';
	}
	/* One footer column: its label over its links. A partial row, so the links nest as a list of their own. */
	footerColumnRow(column) {
		return this.partial`
			<div data-direction="column" data-gap="sm">
				<ui-text .state.variant=${'overline'} .state.tone=${'accent'}>${column.label}</ui-text>
				${this.each(column.links, footerLinkRow)}
			</div>
		`;
	}
	render() {
		this.html`
			<ui-app-layout class="docs-layout" .state.variant=${'sidebar'}>
				<ui-app-bar slot="bar"
					.state.float=${true}
					.state.merge=${true}
					.state.glass=${true}
					.state.contentWidth=${'full'}>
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
							.state.lazy=${false}></ui-image>
						<ui-text .state.variant=${'h4'}>${this.state.brandWordmark}</ui-text>
					</a>
					<ui-icon-button slot="end"
						.state.icon=${'search'}
						.state.tooltip=${'Search functions'}
						.state.size=${'md'}
						.state.tone=${'neutral'}
						@icon-button:click=${this.openPalette}></ui-icon-button>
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
					.state.showBrand=${true}
					.state.showSearch=${true}
					.state.searchPlaceholder=${'Filter functions…'}
					.state.query=${this.state.navQuery}
					.state.showSettings=${false}
					.state.showDensityToggle=${false}
					.state.showProfile=${false}
					.state.guides=${true}
					.state.items=${this.state.navItems}
					.state.groups=${this.state.navGroups}
					@nav-rail:search=${this.handleNavSearch}>
					<a slot="brand" class="docs-brand" href="/" data-hover="wash" data-direction="row" data-align="center" data-gap="sm">
						<ui-image class="docs-brand-mark"
							.state.src=${MARK_SRC}
							.state.alt=${''}
							.state.fit=${'contain'}
							.state.aspect=${'1'}
							.state.lazy=${false}></ui-image>
						<ui-text .state.variant=${'h4'}>${this.state.brandWordmark}</ui-text>
					</a>
				</ui-sidebar>
				<p class="docs-page docs-status" aria-live="polite" ?detached=${this.hidesStatus}>${this.state.statusText}</p>
				<acid-home class="docs-page"
					?detached=${this.hidesHome}
					.state.cards=${this.state.homeCards}
					.state.statLine=${this.state.statLine}
					.state.browseHref=${this.state.browseHref}></acid-home>
				<acid-category class="docs-page"
					?detached=${this.hidesCategory}
					.state.categoryId=${this.state.categoryId}
					.state.label=${this.state.categoryLabel}
					.state.description=${this.state.categoryDescription}
					.state.entries=${this.state.entries}></acid-category>
				<ui-footer class="docs-footer">
					<ui-image slot="brand" class="docs-footer-mark"
						.state.src=${MARK_SRC}
						.state.alt=${''}
						.state.fit=${'contain'}
						.state.aspect=${'1'}
						.state.lazy=${false}></ui-image>
					<div slot="brand" data-direction="column" data-gap="2xs">
						<ui-text .state.variant=${'h3'}>${this.state.brandWordmark}</ui-text>
						<ui-text .state.variant=${'caption'} .state.tone=${'muted'}>${this.state.footerCaption}</ui-text>
					</div>
					<ui-grid slot="columns" .state.columns=${0} .state.minimumColumnWidth=${'9rem'} .state.gap=${'lg'}>
						${this.list('footerColumns', this.footerColumnRow)}
					</ui-grid>
					<ui-meta-list slot="bottom" .state.items=${this.state.footerMeta} .state.separator=${'·'}></ui-meta-list>
					<a slot="bottom" data-interactive href=${UWC_HREF} target="_blank" rel="noopener noreferrer">
						<ui-text .state.variant=${'mono'} .state.tone=${'muted'}>${this.state.footerCredit}</ui-text>
					</a>
				</ui-footer>
			</ui-app-layout>
			<div class="docs-command">
				<ui-command-palette
					.state.items=${this.state.paletteItems}
					.state.open=${this.state.paletteOpen}
					.state.placeholder=${'Search functions'}
					@command-palette:open=${this.handlePaletteOpen}
					@command-palette:close=${this.handlePaletteClose}
					@command-palette:select=${this.handlePaletteSelect}></ui-command-palette>
			</div>
		`;
	}
}
customElements.define('acid-docs', UIAcidDocs);
