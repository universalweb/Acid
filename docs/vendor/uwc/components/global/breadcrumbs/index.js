/**
 * <i0-component name="breadcrumbs" tag="ui-breadcrumbs" version="1.1.6">
 *
 * NAME: breadcrumbs
 * TAG: ui-breadcrumbs
 * VERSION: 1.1.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The path to the current page as links, with the page itself last
 * (aria-current). A text or icon separator, dropdown crumbs, and a
 * collapsed middle behind an ellipsis menu, by count (maxItems) or
 * automatically when the trail would overflow. follow paints the router
 * trail instead, with an optional root crumb. currentLabel renames the
 * last crumb once its title is known.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-breadcrumbs
 *   .state.items=${this.state.trail}
 *   @breadcrumbs:select=${this.handleCrumb}></ui-breadcrumbs>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // breadcrumbs:select detail.data is item, index, href. Cancel it to keep a link press on the page.
 * static state = {
 *   picked: '',
 *   trail: [
 *     {
 *       label: 'Home',
 *       href: '/',
 *       icon: 'house',
 *     },
 *     {
 *       label: 'Components',
 *       items: [
 *         {
 *           label: 'Themes',
 *           href: '/themes/',
 *         },
 *       ],
 *     },
 *     {
 *       label: 'Breadcrumb',
 *     },
 *   ],
 * };
 * handleCrumb(domEvent) {
 *   this.state.picked = domEvent.detail.data.href;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * breadcrumbs:select { item:object, index:number, href:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/menu/index.js';
import {
	componentHTML,
	isArray,
	isTrue,
	ResizeWatch,
	routerStore,
	WebComponent,
} from 'uwc';
import {
	isEmpty,
	isFalse,
	isString,
	isUndefined,
	noValue,
} from 'uwc/core/utilities.js';
// A collapsed trail still shows its first crumb and the current page.
const MINIMUM_VISIBLE = 2;
function crumbChildren(item) {
	if (isArray(item?.items)) {
		return item.items;
	}
	return [];
}
function crumbLabel(item) {
	return String(item?.label ?? '');
}
function sumWidths(widths, start, end) {
	let total = 0;
	for (let index = start; index < end; index += 1) {
		total += widths[index];
	}
	return total;
}
/**
 * How many crumbs fit in `available`. Everything, or the first crumb, the
 * ellipsis, and as many trailing crumbs as fit — never fewer than the first
 * and the last. Widths are natural widths from the full measuring trail, so
 * the answer never depends on the collapse it produces.
 * @param {number[]} widths - Each crumb's width, separator included.
 * @param {number} ellipsisWidth - The ellipsis item's width, separator included.
 * @param {number} gap - The trail's column gap.
 * @param {number} available - The trail's inline size.
 * @returns {number} Crumbs to show.
 */
export function fittingCount(widths, ellipsisWidth, gap, available) {
	const count = widths.length;
	if (sumWidths(widths, 0, count) + (gap * Math.max(count - 1, 0)) <= available) {
		return count;
	}
	for (let shown = count - 1; shown > MINIMUM_VISIBLE; shown -= 1) {
		// First, ellipsis, then shown - 1 trailing crumbs: shown + 1 items, shown gaps.
		const width = widths[0] + ellipsisWidth + (gap * shown) + sumWidths(widths, count - (shown - 1), count);
		if (width <= available) {
			return shown;
		}
	}
	return MINIMUM_VISIBLE;
}
function crumbHrefKey(href) {
	if (!isString(href) || !href) {
		return '';
	}
	if (href === '/') {
		return '/';
	}
	let key = href;
	if (!key.startsWith('/')) {
		key = `/${key}`;
	}
	if (!key.endsWith('/')) {
		key = `${key}/`;
	}
	return key;
}
export class UIBreadcrumbs extends WebComponent {
	static url = import.meta.url;
	static styles = {
		breadcrumbs: './index.css',
	};
	static stores = {
		router: routerStore,
	};
	static state = {
		// { id?, label, href?, icon?, items?: [{ label, href?, icon? }] } — `items` makes the crumb a dropdown.
		items: [],
		// true paints items from the router store trail. Manual items are left alone while this is false.
		follow: false,
		// While follow is on, a non-empty string replaces the last crumb's label. Empty keeps the route's label.
		currentLabel: '',
		// { label, href?, icon? } prepended while follow is on, unless that href is already the first crumb.
		root: null,
		// false renders every crumb as text: no links, no hrefs in the menus.
		interactive: true,
		// A text separator ('/', '·'). Empty uses separatorIcon.
		separator: '',
		separatorIcon: 'chevron-right',
		// The most crumbs shown before the middle collapses into the ellipsis. 0 is no cap.
		maxItems: 0,
		// 'auto' also collapses when the trail would overflow its box; 'none' wraps instead.
		collapse: 'auto',
		// Progressive brightness toward the current page.
		ramp: false,
		ellipsisLabel: 'Show hidden pages',
		// Derived at observe time from the keys above; never set these.
		headCrumbs: [],
		tailCrumbs: [],
		hiddenCrumbs: [],
		measureCrumbs: [],
	};
	onInit() {
		this.fitCount = Number.POSITIVE_INFINITY;
		this.fitFrame = 0;
		this.resizeObserver = null;
		this.measuredInlineSize = -1;
	}
	onConnect() {
		// Before the items observer, so a follow seed is what the first trail sync reads.
		this.observe([
			'follow',
			'root',
			'currentLabel',
		], this.syncRouteTrail);
		this.observeStore('router', 'trail', this.syncRouteTrail, {
			immediate: true,
		});
		this.observe([
			'items',
			'interactive',
			'separator',
			'separatorIcon',
			'ramp',
			'collapse',
		], this.syncTrail, {
			immediate: true,
		});
		this.observe('maxItems', this.syncCrumbs);
	}
	onMount() {
		/*
		 * Disconnect nulls this. Until then the same host is already observed,
		 * and a second mount must not leave the first observer running.
		 */
		if (!this.resizeObserver) {
			this.resizeObserver = new ResizeWatch(this, 'handleResize');
			this.resizeObserver.observe(this);
		}
		this.scheduleFit();
	}
	onDisconnect() {
		this.resizeObserver?.disconnect();
		this.resizeObserver = null;
		if (this.fitFrame) {
			cancelAnimationFrame(this.fitFrame);
			this.fitFrame = 0;
		}
	}
	trailItems() {
		const items = this.state.items;
		if (isArray(items)) {
			return items;
		}
		return [];
	}
	/*
	 * follow owns items. The store trail is the matched route and its parents;
	 * root is this component's first crumb (Home, Dashboard) and is skipped when
	 * that href is already the head of the trail.
	 */
	syncRouteTrail() {
		if (isTrue(this.state.follow)) {
			this.state.items = this.routeItems();
		}
	}
	routeItems() {
		const trail = this.stores.router.trail;
		const trailList = isArray(trail) ? trail : [];
		const items = [];
		const root = this.state.root;
		const rootLabel = isString(root?.label) ? root.label : '';
		const firstHref = isString(trailList[0]?.href) ? trailList[0].href : '';
		if (rootLabel && !this.sameCrumbHref(root.href, firstHref)) {
			items.push({
				id: 'root',
				label: rootLabel,
				href: isString(root.href) && root.href ? root.href : '/',
				icon: isString(root.icon) ? root.icon : '',
			});
		}
		const trailCount = trailList.length;
		for (let index = 0; index < trailCount; index += 1) {
			const crumb = trailList[index];
			items.push({
				id: crumb?.id ?? '',
				label: crumbLabel(crumb),
				href: isString(crumb?.href) ? crumb.href : '',
				icon: isString(crumb?.icon) ? crumb.icon : '',
			});
		}
		const liveLabel = this.currentCrumbLabel();
		const last = items.at(-1);
		if (last && liveLabel.length > 0) {
			last.label = liveLabel;
		}
		return items;
	}
	currentCrumbLabel() {
		const label = this.state.currentLabel;
		if (isString(label) && label.length > 0) {
			return label;
		}
		return '';
	}
	sameCrumbHref(left, right) {
		const leftKey = crumbHrefKey(left);
		return leftKey !== '' && leftKey === crumbHrefKey(right);
	}
	/*
	 * Crumbs, separators, and hrefs changed: rebuild the measuring trail and
	 * the visible one, then re-measure once the measuring trail has painted.
	 */
	syncTrail() {
		const items = this.trailItems();
		this.state.measureCrumbs = this.state.collapse === 'auto' ? this.crumbEntries(items, 0, items.length) : [];
		this.syncCrumbs();
		this.scheduleFit();
	}
	shownCount(count) {
		let shown = count;
		const cap = Number(this.state.maxItems);
		if (Number.isFinite(cap) && cap >= MINIMUM_VISIBLE && cap < shown) {
			shown = cap;
		}
		if (this.state.collapse === 'auto' && this.fitCount < shown) {
			shown = Math.max(this.fitCount, MINIMUM_VISIBLE);
		}
		return shown;
	}
	/*
	 * The visible trail is the head (the first crumb, or all of them), the
	 * ellipsis over the hidden middle, and the tail. It is a view derived when
	 * its inputs change, never per render.
	 */
	syncCrumbs() {
		const items = this.trailItems();
		const count = items.length;
		const shown = this.shownCount(count);
		const collapsed = count > MINIMUM_VISIBLE && shown < count;
		const headEnd = collapsed ? 1 : count;
		const tailStart = collapsed ? count - (shown - 1) : count;
		this.assignState({
			headCrumbs: this.crumbEntries(items, 0, headEnd),
			tailCrumbs: this.crumbEntries(items, tailStart, count),
			hiddenCrumbs: this.menuRows(items, headEnd, tailStart, ''),
		});
	}
	crumbEntries(items, start, end) {
		const count = items.length;
		const interactive = isTrue(this.state.interactive);
		const ramp = isTrue(this.state.ramp);
		const separatorText = isString(this.state.separator) ? this.state.separator : '';
		const entries = [];
		for (let index = start; index < end; index += 1) {
			const item = items[index];
			const last = index === count - 1;
			const children = crumbChildren(item);
			entries.push({
				key: `${index}:${item?.id ?? ''}`,
				index,
				last,
				label: crumbLabel(item),
				icon: String(item?.icon ?? ''),
				href: interactive && !last && isString(item?.href) ? item.href : '',
				menu: this.menuRows(children, 0, children.length, `${index}.`),
				separatorText,
				separatorIcon: separatorText ? '' : String(this.state.separatorIcon ?? ''),
				rampStyle: ramp ? `--breadcrumbs-index:${index};--breadcrumbs-count:${Math.max(count - 1, 1)}` : '',
			});
		}
		return entries;
	}
	/*
	 * ui-menu rows for a slice of crumbs (the ellipsis) or a crumb's children (a
	 * dropdown crumb). The value encodes the path back to the source item:
	 * '3' for a hidden crumb, '3.1' for a child.
	 */
	menuRows(items, start, end, prefix) {
		const interactive = isTrue(this.state.interactive);
		const rows = [];
		for (let index = start; index < end; index += 1) {
			const item = items[index];
			rows.push({
				label: crumbLabel(item),
				value: `${prefix}${index}`,
				icon: String(item?.icon ?? ''),
				href: interactive && isString(item?.href) ? item.href : '',
			});
		}
		return rows;
	}
	scheduleFit() {
		if (this.fitFrame || !this.isConnected) {
			return;
		}
		this.fitTick ??= () => {
			this.handleFitFrame();
		};
		this.fitFrame = requestAnimationFrame(this.fitTick);
	}
	handleFitFrame() {
		this.fitFrame = 0;
		this.measureFit();
	}
	handleResize() {
		const inlineSize = this.refs.nav?.clientWidth ?? 0;
		if (inlineSize === this.measuredInlineSize) {
			return;
		}
		this.measuredInlineSize = inlineSize;
		this.measureFit();
	}
	/*
	 * Detect a trail that is too long. The measuring trail renders every crumb
	 * invisibly at its natural width, independent of the collapse, so a resize
	 * reads stable widths and cannot oscillate.
	 */
	measureFit() {
		let next = Number.POSITIVE_INFINITY;
		const measure = this.refs.measure;
		const nav = this.refs.nav;
		const available = nav?.clientWidth ?? 0;
		if (this.state.collapse === 'auto' && measure && available > 0) {
			const widths = [];
			const nodes = measure.children;
			const nodeCount = nodes.length;
			for (let index = 0; index < nodeCount; index += 1) {
				const node = nodes[index];
				if (node.hasAttribute('data-index')) {
					widths.push(node.getBoundingClientRect().width);
				}
			}
			const ellipsisWidth = this.refs.measureellipsis?.getBoundingClientRect().width ?? 0;
			const gap = Number.parseFloat(globalThis.getComputedStyle(measure).columnGap) || 0;
			if (widths.length > MINIMUM_VISIBLE) {
				next = fittingCount(widths, ellipsisWidth, gap, available);
			}
		}
		if (next === this.fitCount) {
			return;
		}
		this.fitCount = next;
		this.syncCrumbs();
	}
	// isEmpty, not `.length === 0`: a wholesale state replace drops the derived list until it re-syncs.
	get ellipsisHidden() {
		return noValue(this.state.hiddenCrumbs) || isEmpty(this.state.hiddenCrumbs);
	}
	get separatorIsText() {
		return isString(this.state.separator) && this.state.separator.length > 0;
	}
	/*
	 * Light row. Three shapes: a dropdown crumb (the entry has children), a
	 * link, or text (the current page, or any crumb while not interactive).
	 * Each crumb's separator leads it. The row at index 0 hides its own: list()
	 * wraps the item, so a :first-child rule never matches. A light row cannot
	 * nest a componentHTML`` fragment, so each shape spells its separator out.
	 */
	crumbRow(entry) {
		if (entry.menu.length > 0) {
			return componentHTML`<li class="breadcrumbs-item" data-index=${entry.index} style=${entry.rampStyle} ?data-last=${entry.last} data-direction="row" data-inline data-align="center" data-gap="sm">
				<span class="breadcrumbs-separator" aria-hidden="true" ?hidden=${entry.index === 0} data-direction="row" data-inline data-align="center">
					<ui-icon class="breadcrumbs-separator-icon" ?hidden=${!entry.separatorIcon} .state.name=${entry.separatorIcon} .state.size=${'xs'}></ui-icon>
					<span class="breadcrumbs-separator-text" ?hidden=${!entry.separatorText}>${entry.separatorText}</span>
				</span>
				<ui-menu class="breadcrumbs-menu" .state.text=${entry.label} .state.items=${entry.menu} .state.align=${'start'}>
					<span slot="trigger" class="breadcrumbs-menu-trigger" data-direction="row" data-inline data-align="center" data-gap="xs">
						<ui-icon ?hidden=${!entry.icon} .state.name=${entry.icon} .state.size=${'xs'}></ui-icon>
						<span class="breadcrumbs-label truncate">${entry.label}</span>
						<ui-icon .state.name=${'chevron-down'} .state.size=${'xs'}></ui-icon>
					</span>
				</ui-menu>
			</li>`;
		}
		if (entry.href) {
			return componentHTML`<li class="breadcrumbs-item" data-index=${entry.index} style=${entry.rampStyle} data-direction="row" data-inline data-align="center" data-gap="sm">
				<span class="breadcrumbs-separator" aria-hidden="true" ?hidden=${entry.index === 0} data-direction="row" data-inline data-align="center">
					<ui-icon class="breadcrumbs-separator-icon" ?hidden=${!entry.separatorIcon} .state.name=${entry.separatorIcon} .state.size=${'xs'}></ui-icon>
					<span class="breadcrumbs-separator-text" ?hidden=${!entry.separatorText}>${entry.separatorText}</span>
				</span>
				<a class="breadcrumbs-link" data-interactive href=${entry.href} data-index=${entry.index} data-direction="row" data-inline data-align="center" data-gap="sm">
					<ui-icon ?hidden=${!entry.icon} .state.name=${entry.icon} .state.size=${'xs'}></ui-icon>
					<span class="breadcrumbs-label truncate">${entry.label}</span>
				</a>
			</li>`;
		}
		return componentHTML`<li class="breadcrumbs-item" data-index=${entry.index} style=${entry.rampStyle} ?data-last=${entry.last} data-direction="row" data-inline data-align="center" data-gap="sm">
			<span class="breadcrumbs-separator" aria-hidden="true" ?hidden=${entry.index === 0} data-direction="row" data-inline data-align="center">
				<ui-icon class="breadcrumbs-separator-icon" ?hidden=${!entry.separatorIcon} .state.name=${entry.separatorIcon} .state.size=${'xs'}></ui-icon>
				<span class="breadcrumbs-separator-text" ?hidden=${!entry.separatorText}>${entry.separatorText}</span>
			</span>
			<span class="breadcrumbs-current" aria-current=${entry.last ? 'page' : ''} data-direction="row" data-inline data-align="center" data-gap="sm">
				<ui-icon ?hidden=${!entry.icon} .state.name=${entry.icon} .state.size=${'xs'}></ui-icon>
				<span class="breadcrumbs-label truncate">${entry.label}</span>
			</span>
		</li>`;
	}
	entryKey(entry) {
		return entry.key;
	}
	sourceItem(value) {
		const [
			crumbIndex,
			childIndex,
		] = String(value ?? '').split('.');
		const crumb = this.trailItems()[Number(crumbIndex)];
		if (isUndefined(childIndex)) {
			return crumb ?? null;
		}
		return crumbChildren(crumb)[Number(childIndex)] ?? null;
	}
	/*
	 * A crumb link click is a cancelable breadcrumbs:select, so an app that
	 * routes by hand can take it; unprevented, the link navigates (and the
	 * core router intercepts same-origin links anyway). Light rows share one
	 * listener on the list.
	 */
	handleCrumbClick(domEvent) {
		const path = domEvent.composedPath();
		const pathCount = path.length;
		for (let index = 0; index < pathCount; index += 1) {
			const node = path[index];
			if (!node?.classList?.contains('breadcrumbs-link')) {
				continue;
			}
			const crumbIndex = Number(node.dataset.index);
			const allowed = this.emit('breadcrumbs:select', {
				item: this.sourceItem(crumbIndex),
				index: crumbIndex,
				href: node.getAttribute('href') ?? '',
			}, {
				cancelable: true,
			});
			if (isFalse(allowed)) {
				domEvent.preventDefault();
			}
			return;
		}
	}
	/*
	 * A pick in the ellipsis or a dropdown crumb. The menu owns link rows (a
	 * real <a> navigates), so this event is informational. menu:select stops
	 * here: breadcrumbs:select is this component's one event.
	 */
	handleMenuSelect(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		const value = String(data?.value ?? '');
		this.emit('breadcrumbs:select', {
			item: this.sourceItem(value),
			index: Number(value.split('.')[0]),
			href: data?.href ?? '',
		});
	}
	/*
	 * The separator is the text or the icon, never both. The ellipsis crumb and
	 * the measure crumb are in the DOM together, so each has its own literals.
	 */
	ellipsisSeparator() {
		if (this.separatorIsText) {
			return this.htmlElement`<span class="breadcrumbs-separator-text">${this.state.separator}</span>`;
		}
		return this.htmlElement`<ui-icon class="breadcrumbs-separator-icon" .state.name=${this.state.separatorIcon} .state.size=${'xs'}></ui-icon>`;
	}
	measureSeparator() {
		if (this.separatorIsText) {
			return this.htmlElement`<span class="breadcrumbs-separator-text">${this.state.separator}</span>`;
		}
		return this.htmlElement`<ui-icon class="breadcrumbs-separator-icon" .state.name=${this.state.separatorIcon} .state.size=${'xs'}></ui-icon>`;
	}
	// The ellipsis crumb is in the DOM only while the middle is folded away.
	ellipsisPart() {
		if (this.ellipsisHidden) {
			return '';
		}
		return this.htmlElement`
			<li class="breadcrumbs-item breadcrumbs-ellipsis" data-direction="row" data-inline data-align="center" data-gap="sm">
				<span class="breadcrumbs-separator" aria-hidden="true" data-direction="row" data-inline data-align="center">${this.ellipsisSeparator}</span>
				<ui-menu class="breadcrumbs-ellipsis-menu" .state.icon=${'ellipsis'} .state.text=${this.state.ellipsisLabel} .state.align=${'start'} .state.items=${this.state.hiddenCrumbs}></ui-menu>
			</li>
		`;
	}
	render() {
		this.html`
			<nav class="breadcrumbs" #nav aria-label="Breadcrumb" ?data-ramp=${this.state.ramp}>
				<ol class="breadcrumbs-list" data-direction="row" ?data-wrap=${this.state.collapse === 'none'} data-align="center" data-gap="sm" @click=${this.handleCrumbClick} @menu:select=${this.handleMenuSelect}>
					${this.list('headCrumbs', this.crumbRow, this.entryKey)}
					${this.ellipsisPart}
					${this.list('tailCrumbs', this.crumbRow, this.entryKey)}
				</ol>
				<ol class="breadcrumbs-measure" #measure aria-hidden="true" inert data-direction="row" data-align="center" data-gap="sm">
					${this.list('measureCrumbs', this.crumbRow, this.entryKey)}
					<li class="breadcrumbs-item" #measureellipsis data-direction="row" data-inline data-align="center" data-gap="sm">
						<span class="breadcrumbs-separator" data-direction="row" data-inline data-align="center">${this.measureSeparator}</span>
						<span class="breadcrumbs-ellipsis-box"></span>
					</li>
				</ol>
			</nav>
		`;
	}
}
customElements.define('ui-breadcrumbs', UIBreadcrumbs);
