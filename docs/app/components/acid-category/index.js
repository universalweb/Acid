/**
 * <i0-component name="acid-category" tag="acid-category" version="1.0.1">
 *
 * NAME: acid-category
 * TAG: acid-category
 * VERSION: 1.0.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * acid-category — one category page of the Acid docs: breadcrumbs, the
 * title, the category's description and count, and its functions as a
 * column of entry cards beside a scroll-spy outline.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <acid-category></acid-category>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAcidCategory } from './index.js';
 *   const host = new UIAcidCategory({ categoryId: 'array', label: 'Array', entries });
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
import 'uwc/breadcrumbs/index.js';
import 'uwc/outline-scroller/index.js';
import 'uwc/text/index.js';
import { routerStore, WebComponent } from 'uwc';
import { nextFrame } from 'uwc/core/lifecycle/scheduler.js';
import { functionCountText } from '../../catalog.js';
import { UIAcidDocEntry } from '../acid-doc-entry/index.js';
function entryKeyFor(entries, anchor) {
	const entryCount = entries.length;
	for (let entryIndex = 0; entryIndex < entryCount; entryIndex++) {
		const entry = entries[entryIndex];
		if (entry.anchor === anchor) {
			return entry.key;
		}
	}
	return null;
}
function outlineItems(entries) {
	const items = [];
	const entryCount = entries.length;
	for (let entryIndex = 0; entryIndex < entryCount; entryIndex++) {
		const entry = entries[entryIndex];
		items.push({
			id: entry.anchor,
			label: entry.label,
		});
	}
	return items;
}
export class UIAcidCategory extends WebComponent {
	static url = import.meta.url;
	static styles = {
		acidCategory: './index.css',
	};
	static stores = {
		router: routerStore,
	};
	static state = {
		categoryId: '',
		label: '',
		description: '',
		entries: [],
		outlineItems: [],
		crumbs: [],
		countText: '',
	};
	onConnect() {
		super.onConnect();
		this.syncPage();
		this.observe(['categoryId', 'entries'], this.syncPage);
		this.observeStore('router', ['query'], this.handleRouteQuery);
	}
	/*
	 * onMount runs once every descendant has mounted, so the outline has drawn its slot and the rows have a box.
	 * The lifecycle calls it before the phase reads mounted, so this path skips the isMounted check.
	 */
	onMount() {
		this.showPlace();
	}
	handleRouteQuery() {
		if (this.isMounted) {
			this.showPlace();
		}
	}
	syncPage() {
		const entries = this.state.entries;
		this.assignState({
			outlineItems: outlineItems(entries),
			countText: functionCountText(entries.length),
			crumbs: [
				{
					id: 'overview',
					label: 'Overview',
					href: '/',
				},
				{
					id: this.state.categoryId,
					label: this.state.label,
				},
			],
		});
		if (this.isMounted) {
			this.showPlace();
		}
	}
	/*
	 * The route's function row scrolls to the top of the content scroller; with no function the page opens at its top.
	 * Rows a later patch adds are awaited, then one frame, so the rows above the target have their box before it is read.
	 * A named row this list does not hold yet waits for the entries that carry it.
	 */
	async showPlace() {
		await this.awaitChildren('whenMounted');
		await nextFrame();
		const anchor = this.stores.router.query?.fn;
		if (!anchor) {
			this.scrollIntoView({
				block: 'start',
			});
			return;
		}
		const entryKey = entryKeyFor(this.state.entries, anchor);
		const row = entryKey ? this.list('entries')?.get(entryKey) : null;
		row?.scrollIntoView({
			block: 'start',
		});
	}
	render() {
		this.html`
			<div class="category" data-direction="column" data-gap="lg">
				<header class="category-head" data-direction="column" data-gap="sm">
					<ui-breadcrumbs .state.items=${this.state.crumbs}></ui-breadcrumbs>
					<div data-direction="column" data-gap="2xs">
						<h1 class="category-title"><ui-text .state.variant=${'h1'}>${this.state.label}</ui-text></h1>
						<p class="category-text">${this.state.description}</p>
						<p class="category-count">${this.state.countText}</p>
					</div>
				</header>
				<ui-outline-scroller class="category-outline" .state.items=${this.state.outlineItems}>
					<div class="category-entries" data-direction="column" data-gap="lg">${this.list('entries', UIAcidDocEntry)}</div>
				</ui-outline-scroller>
			</div>
		`;
	}
}
customElements.define('acid-category', UIAcidCategory);
