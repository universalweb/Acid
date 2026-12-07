/**
 * <i0-component name="nav-group" tag="ui-nav-group" version="1.3.3">
 *
 * NAME: nav-group
 * TAG: ui-nav-group
 * VERSION: 1.3.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One collapsible group of links in a navigation rail, or one column of
 * a wide navigation panel, under its label. The rail is a vertical
 * ui-nav-rail; with collapsible false it is a column of a
 * ui-nav-section wide panel, and its label is an overline heading over
 * every row. Composes ui-collapsible + list() of ui-nav-link, or of
 * nested ui-nav-group when an item itself carries items.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-nav-group
 *   .state.label=${'Library'}
 *   .state.items=${this.state.items}
 *   @nav-group:toggle=${this.handleToggle}></ui-nav-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // nav-group:toggle detail.data is id, open.
 * // nav-group:flyout detail.data is id.
 * static state = {
 *   open: false,
 *   items: [
 *     {
 *       id: 'home',
 *       label: 'Home',
 *       href: '/home',
 *     },
 *     {
 *       id: 'notes',
 *       label: 'Notes',
 *       href: '/notes',
 *     },
 *   ],
 * };
 * handleToggle(domEvent) {
 *   this.state.open = domEvent.detail.data.open;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * nav-group:toggle { id:string, open }
 * nav-group:flyout { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/collapsible/index.js';
import 'uwc/text/index.js';
import { WebComponent } from 'uwc';
import { isArray } from 'uwc/core/utilities.js';
import { isNavFolder, navItemKey, UINavLink } from 'uwc/nav-link/index.js';
function isActiveLink(item) {
	return !isNavFolder(item) && item?.active === true;
}
export class UINavGroup extends WebComponent {
	static url = import.meta.url;
	static styles = {
		'nav-group': './index.css',
	};
	static state = {
		id: '',
		label: '',
		icon: '',
		open: false,
		count: 0,
		items: [],
		/*
		 * false shows the label as a heading over every row, with no disclosure:
		 * a column of a ui-nav-section wide panel.
		 */
		collapsible: true,
		aria: {},
		/*
		 * The rail the group sits in: full or slim, '' outside one. ui-nav-rail
		 * sets it through rowState. The group hands it to its collapsible's host
		 * as data-rail, and to its rows.
		 */
		rail: '',
		/*
		 * true draws a guide down each open level, under the icon of the group
		 * that holds it, as a file explorer does. The parent hands it down
		 * through rowState.
		 */
		guides: false,
		// How deep the group sits: 0 at the top. Its parent group sets it through rowState.
		depth: 0,
	};
	keepWhenOpen() {
		return this.state.open === true || this.state.collapsible === false;
	}
	onConnect() {
		super.onConnect();
		this.observe('open', this.wakeItems);
		this.observe([
			'rail', 'guides', 'depth',
		], this.reapplyRows);
	}
	// What a nested group takes from this one: the rail, the guides and its depth.
	folderRow() {
		return {
			rail: this.state.rail,
			guides: this.state.guides,
			depth: this.state.depth + 1,
		};
	}
	/*
	 * A link row also takes its id and position as row state: a list item's
	 * `id` never reaches the row, so a link would emit its position as its id.
	 */
	linkRow(item, index) {
		return {
			rail: this.state.rail,
			linkId: String(navItemKey(item, index)),
			itemIndex: index,
		};
	}
	/*
	 * A level may mix folders and links. It lists its folders first, then its
	 * links, as a file explorer does: one keep-test for each kind of row over
	 * the one items array.
	 */
	keepFolderRow(item) {
		return this.keepWhenOpen() && isNavFolder(item);
	}
	keepLinkRow(item) {
		return this.keepWhenOpen() && !isNavFolder(item);
	}
	// The level whose own link is active lights its guide.
	holdsActiveLink() {
		const items = this.state.items;
		return isArray(items) && items.some(isActiveLink);
	}
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	/*
	 * Closed groups must not keep their child CEs in the tree. The preview
	 * rail stamps every catalog category into groups[]; listing items while
	 * closed pre-mounts hundreds of ui-nav-link nodes that a details
	 * open then has to lay out. filter() drops them when open is false;
	 * notify('items') (same retouch as CollectionEngine) re-runs the keep
	 * predicate when the user expands — one gesture, one pass, only this
	 * group's children.
	 */
	wakeItems() {
		const items = this.state.items;
		if (!Array.isArray(items) || items.length === 0) {
			return;
		}
		this.stateBus?.notify('items');
	}
	handleSlimClick() {
		if (this.state.rail !== 'slim') {
			return;
		}
		this.setAttribute('aria-haspopup', 'menu');
		this.emit('nav-group:flyout', {
			id: this.state.id,
		});
	}
	handleToggle(domEvent) {
		/*
		 * Nested ui-nav-group renders its own ui-collapsible inside this
		 * group's slot. collapsible:toggle bubbles+composed, so a child close
		 * would write THIS open and re-emit nav-group:toggle under this id.
		 * Only the collapsible this instance owns may drive state.open.
		 */
		const own = this.refs.collapsible || this.getChild('ui-collapsible');
		const source = domEvent.detail?.source;
		if (source && own && source !== own) {
			return;
		}
		if (typeof domEvent.stopPropagation === 'function') {
			domEvent.stopPropagation();
		}
		const nextOpen = Boolean(domEvent.detail?.data?.open);
		this.state.open = nextOpen;
		this.emit('nav-group:toggle', {
			id: this.state.id,
			open: nextOpen,
		});
	}
	// The column's heading is in the DOM only with a label, and the group names itself by it only then.
	headingPart() {
		if (!this.state.label) {
			return '';
		}
		return this.htmlElement`<ui-text id="nav-group-heading" class="nav-group-heading" .state.variant=${'overline'} .state.tone=${'muted'}>${this.state.label}</ui-text>`;
	}
	headingId() {
		return this.state.label ? 'nav-group-heading' : null;
	}
	render() {
		if (this.state.collapsible === false) {
			this.html`
				<div class="nav-group-column" role="group" aria-labelledby=${this.headingId} data-direction="column" data-gap="sm">
					${this.headingPart}
					<div class="nav-group-items" data-direction="column" data-gap="2xs">${this.filter('items', UINavGroup, this.keepFolderRow, {
						keyFn: navItemKey,
						rowState: this.folderRow,
					})}${this.filter('items', UINavLink, this.keepLinkRow, {
						keyFn: navItemKey,
						rowState: this.linkRow,
					})}</div>
				</div>
			`;
			return;
		}
		this.html`
			<ui-collapsible
				#collapsible
				data-rail=${this.state.rail || null}
				.state.heading=${this.state.label}
				.state.icon=${this.state.icon}
				.state.open=${this.state.open}
				.state.count=${this.state.count}
				.state.aria=${this.state.aria}
				@click=${this.handleSlimClick}
				@collapsible:toggle=${this.handleToggle}>
				<div class="nav-group-items" data-direction="column" data-gap="sm" ?data-guides=${this.state.guides} ?data-guide-active=${this.holdsActiveLink} data-depth=${this.state.depth}>${this.filter('items', UINavGroup, this.keepFolderRow, {
					keyFn: navItemKey,
					rowState: this.folderRow,
				})}${this.filter('items', UINavLink, this.keepLinkRow, {
					keyFn: navItemKey,
					rowState: this.linkRow,
				})}</div>
			</ui-collapsible>
		`;
	}
}
customElements.define('ui-nav-group', UINavGroup);
