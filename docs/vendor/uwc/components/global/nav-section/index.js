/**
 * <i0-component name="nav-section" tag="ui-nav-section" version="1.3.2">
 *
 * NAME: nav-section
 * TAG: ui-nav-section
 * VERSION: 1.3.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Site / app nav strip for top bars and panels. Text or icon triggers
 * open ONE shared panel: a dropdown under its trigger, or, with
 * panelWidth, a panel as wide as the strip, the app bar or the window,
 * holding columns of links. One glide pill marks the trigger under the
 * pointer or the keys. Extends UIMenu. Below collapseBelow the strip
 * collapses into a menu button that opens the same links in a
 * ui-sidebar.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-nav-section
 *   .state.items=${this.state.items}
 *   @nav-section:select=${this.handleSelect}></ui-nav-section>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // nav-section:select detail.data is id, item, index, href.
 * // nav-section:open detail.data is id, index.
 * // nav-section:close detail.data is id, index.
 * static state = {
 *   picked: '',
 *   items: [
 *     {
 *       id: 'docs',
 *       label: 'Docs',
 *       href: '/docs',
 *     },
 *     {
 *       id: 'products',
 *       label: 'Products',
 *       links: [
 *         {
 *           id: 'wallet',
 *           label: 'Wallet',
 *           href: '/wallet',
 *         },
 *       ],
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.href;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * nav-section:open { id:string, index:number }
 * nav-section:close { id:string, index:number }
 * nav-section:select { id:string, item:object, index:number, href:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-mega-menu
 * ui-app-bar
 * ui-nav-group
 * ui-sidebar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon-button/index.js';
import 'uwc/sidebar/index.js';
import { focusPanel, GlidePill, isArray } from 'uwc';
import { applyAnchor, computeAnchor } from 'uwc/core/dom/anchor.js';
import {
	layoutViewport,
	resetViewportSize,
} from 'uwc/core/dom/paneTrack.js';
import { rafCoalesce, rafCoalesceCancel } from 'uwc/core/dom/rafCoalesce.js';
import { SurfaceController } from 'uwc/core/dom/surfaceController.js';
import { widthBelow } from 'uwc/core/environment/breakpoints.js';
import { GlideFollow } from 'uwc/core/indicator/glideFollow.js';
import { UIMenu } from 'uwc/menu/index.js';
import { navItemKey } from 'uwc/nav-link/index.js';
/* A dropdown link as a sidebar row. The rail's rows take no row state, and a link's `id` is not a state key. */
function menuLinkRow(link, index) {
	return {
		...link,
		linkId: String(navItemKey(link, index)),
	};
}
/* A column of a wide panel as a sidebar group nested in its dropdown's group. */
function menuColumnRow(group, index) {
	return {
		id: String(navItemKey(group, index)),
		label: group.label || '',
		items: isArray(group.items) ? group.items.map(menuLinkRow) : [],
	};
}
/*
 * A dropdown's rows in the collapsed sidebar: its columns as nested groups,
 * else its links. An item takes groups or links, never both.
 */
function menuRows(item) {
	if (isArray(item.groups) && item.groups.length > 0) {
		return item.groups.map(menuColumnRow);
	}
	return isArray(item.links) ? item.links.map(menuLinkRow) : [];
}
/**
 * The link with this id in a dropdown: among its links, or among its columns' links.
 * @param {object} item - A dropdown item.
 * @param {string} id - A link id.
 * @returns {{item: object, index: number}|null} The link and its index in its list, or null.
 */
function panelLinkEntry(item, id) {
	const lists = panelLinkLists(item);
	const listCount = lists.length;
	for (let listIndex = 0; listIndex < listCount; listIndex += 1) {
		const links = lists[listIndex];
		const linkCount = links.length;
		for (let linkIndex = 0; linkIndex < linkCount; linkIndex += 1) {
			if (String(navItemKey(links[linkIndex], linkIndex)) === id) {
				return {
					item: links[linkIndex],
					index: linkIndex,
				};
			}
		}
	}
	return null;
}
// A dropdown's link lists: one per column, else its one list of links.
function panelLinkLists(item) {
	if (isArray(item.groups) && item.groups.length > 0) {
		return item.groups.map(groupLinks);
	}
	return [isArray(item.links) ? item.links : []];
}
function groupLinks(group) {
	return isArray(group?.items) ? group.items : [];
}
/* The panel widths a sheet places itself; any other value is the dropdown under its trigger. */
const WIDE_PANELS = new Set([
	'strip',
	'bar',
	'full',
]);
/* The app bar's measured box on a wide panel. */
const BAR_BOX_PROPERTIES = [
	'--nav-bar-left',
	'--nav-bar-right',
	'--nav-bar-bottom',
	'--nav-bar-inset-start',
	'--nav-bar-inset-end',
];
import { UINavPane } from 'uwc/nav-pane/index.js';
import { UINavTrigger } from 'uwc/nav-trigger/index.js';
import { itemHasPanel } from './nav-panel.js';
/*
 * One forwarding <slot name=panelId> per pane. A forwarder left from another
 * panel id is removed. Anything that is not a <slot> stays where it is.
 */
function forwardPaneSlot(pane) {
	const paneId = pane.state?.panelId || pane.state?.id;
	if (!paneId) {
		return;
	}
	const slotName = String(paneId);
	const kids = pane.childNodes;
	const nodes = [];
	const kidCount = kids.length;
	for (let index = 0; index < kidCount; index += 1) {
		nodes.push(kids[index]);
	}
	let keeper = null;
	const nodeCount = nodes.length;
	for (let index = 0; index < nodeCount; index += 1) {
		const node = nodes[index];
		if (node.nodeType !== 1 || node.localName !== 'slot') {
			continue;
		}
		if (keeper === null && node.getAttribute('name') === slotName) {
			keeper = node;
			continue;
		}
		node.remove();
	}
	if (keeper) {
		return;
	}
	const forward = document.createElement('slot');
	forward.setAttribute('name', slotName);
	pane.append(forward);
}
export class UINavSection extends UIMenu {
	static url = import.meta.url;
	static styles = {
		// Drop UIMenu trigger chrome — we only need the shared panel surface.
		menu: null,
		menuSurface: '../menu/menu-surface.css',
		slidePane: '../../core/dom/slide-pane.css',
		'nav-section': './index.css',
	};
	static state = {
		align: 'center',
		offset: 8,
		// A mouse or a pen that enters a trigger opens its panel (desktop mega-nav). A click pins it.
		openOnHover: true,
		/*
		 * While the viewport is narrower than this width bucket ('sm', 'md', 'lg',
		 * 'xl' or 'xxl') the strip gives way to a menu button that opens the same
		 * links in a ui-sidebar. 'md' is phone width. '' never collapses.
		 */
		collapseBelow: '',
		/* Names the menu button and heads the sidebar. */
		menuLabel: 'Menu',
		/* The side the sidebar opens from: 'left' or 'right'. */
		menuSide: 'left',
		/*
		 * How wide the one panel opens. auto sits under its trigger at its
		 * content's width. strip spans the strip, bar the ui-app-bar the strip sits
		 * in, and full the window. A wide pane holds its content in a ui-section,
		 * so in an app bar its columns start where the bar's regions do.
		 */
		panelWidth: 'auto',
		/* Whether the strip is collapsed now; syncCollapsed writes it. */
		collapsed: false,
		/* Whether the collapsed menu's sidebar is open; the button's aria-expanded reads it. */
		menuOpen: false,
	};
	// Which items[] index's panel is open (-1 = closed). NON-reactive.
	openIndex = -1;
	openPanelIndex = -1;
	focusedTrigger = 0;
	keyboardOpen = false;
	escFocusReturn = -1;
	/*
	 * The strip's one pill marks the trigger under the pointer or the keys, and
	 * the open trigger while its panel shows.
	 */
	stripGlide = new GlidePill();
	glideFollow = new GlideFollow(this);
	onConnect() {
		this.on('tabs:change', this.onSlottedTabsChange);
		this.ensureSurfaceCtl();
		this.observe('collapseBelow', this.syncCollapsed);
		this.observe('panelWidth', this.syncPanelWidth, {
			immediate: true,
		});
		/* Before the first paint, so a phone loads collapsed instead of flashing the strip. */
		this.reflectViewport();
	}
	/* The one viewport:change subscription reflectViewport owns, so a resize across collapseBelow switches. */
	applyViewportBucket() {
		super.applyViewportBucket();
		this.syncCollapsed();
	}
	/*
	 * Collapse while the viewport is narrower than collapseBelow. An open
	 * dropdown closes first, since its trigger leaves the screen. The sidebar
	 * only exists while collapsed, so widening unmounts it, open or not.
	 */
	syncCollapsed() {
		const collapsed = widthBelow(this.getAttribute('data-viewport-width'), this.state.collapseBelow);
		if (collapsed === this.state.collapsed) {
			return;
		}
		if (collapsed && this.openIndex >= 0) {
			this.closePanel();
		}
		if (collapsed) {
			this.dropStripPill();
		}
		this.state.collapsed = collapsed;
		if (!collapsed) {
			this.state.menuOpen = false;
		}
	}
	/* The host carries the width for the sheet, and every pane learns whether it runs wide. */
	syncPanelWidth() {
		this.dataset.panelWidth = this.isWidePanel() ? this.state.panelWidth : 'auto';
		this.reapplyRows();
		if (this.openIndex >= 0) {
			this.scheduleLayout();
		}
	}
	isWidePanel() {
		return WIDE_PANELS.has(this.state.panelWidth);
	}
	toggleMenu() {
		this.refs.menu?.toggle();
	}
	handleMenuChange(domEvent) {
		this.state.menuOpen = domEvent.detail?.data?.open === true;
	}
	menuExpanded() {
		return this.state.menuOpen ? 'true' : 'false';
	}
	/*
	 * The strip's plain links as the sidebar's top-level rows. They stay native,
	 * like the strip's own <a>: the browser, or the router's intercept, follows
	 * them. An icon-only trigger shows its tooltip as the row's label.
	 */
	menuLinks() {
		const items = this.state.items;
		const links = [];
		const count = isArray(items) ? items.length : 0;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			if (!item || itemHasPanel(item)) {
				continue;
			}
			links.push({
				linkId: String(this.itemKey(item, index)),
				label: item.label || item.tooltip || '',
				href: item.href || '#',
				icon: item.icon || '',
				disabled: item.disabled === true,
				native: true,
			});
		}
		return links;
	}
	/*
	 * Each dropdown's links as a sidebar group. A dropdown that only holds
	 * slotted content has no links to list, so it is left out.
	 */
	menuGroups() {
		const items = this.state.items;
		const groups = [];
		const count = isArray(items) ? items.length : 0;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const rows = itemHasPanel(item) ? menuRows(item) : [];
			if (rows.length === 0) {
				continue;
			}
			groups.push({
				id: String(this.itemKey(item, index)),
				label: item.label || item.tooltip || '',
				icon: item.icon || '',
				items: rows,
			});
		}
		return groups;
	}
	/**
	 * The item a sidebar row stands for: a plain link with its index among
	 * `items`, or a dropdown link with its index among that dropdown's links,
	 * the indexes the strip reports.
	 * @param {string} id - The row's id.
	 * @returns {{item: object, index: number}|null} The item, or null.
	 */
	menuEntry(id) {
		const items = isArray(this.state.items) ? this.state.items : [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			if (!item) {
				continue;
			}
			if (!itemHasPanel(item)) {
				if (String(this.itemKey(item, index)) === id) {
					return {
						item,
						index,
					};
				}
				continue;
			}
			const entry = panelLinkEntry(item, id);
			if (entry) {
				return entry;
			}
		}
		return null;
	}
	/* A pick in the sidebar, reported as the strip reports one. */
	handleMenuSelect(domEvent) {
		const data = domEvent.detail?.data;
		if (!data?.id) {
			return;
		}
		const entry = this.menuEntry(String(data.id));
		this.emit('nav-section:select', {
			id: data.id,
			item: entry?.item ?? data.item,
			index: entry?.index ?? -1,
			href: data.href,
		});
	}
	/*
	 * The collapsed menu's sidebar, only while collapsed. It stays in this
	 * tree: its drawer sheet opens in the top layer, so a glass or transformed
	 * bar cannot clip it, and inside an open native modal it stays a part of
	 * the modal, where a sheet moved under <body> would be inert. It is a
	 * coverup drawer narrower than the viewport, because the sidebar's close
	 * button can sit under an app's top bar: the backdrop beside it closes it
	 * on a tap.
	 */
	menuDrawer() {
		if (!this.state.collapsed) {
			return '';
		}
		return this.htmlElement`<ui-sidebar #menu style="--sidebar-width: min(85vw, 20rem)"
			.state.side=${this.state.menuSide}
			.state.kind=${'coverup'}
			.state.hotkey=${''}
			.state.swipe=${false}
			.state.heading=${this.state.menuLabel}
			.state.items=${this.menuLinks}
			.state.groups=${this.menuGroups}
			.state.showSearch=${false}
			.state.showDensityToggle=${false}
			.state.showSettings=${false}
			@sidebar:change=${this.handleMenuChange}
			@nav-rail:select=${this.handleMenuSelect}></ui-sidebar>`;
	}
	ensureSurfaceCtl() {
		this.surfaceCtl ??= new SurfaceController(this, {
			surfaceRef: 'surface',
			closeMethod: 'closeFromScroll',
		});
		return this.surfaceCtl;
	}
	onSlottedTabsChange() {
		if (this.openIndex < 0) {
			return;
		}
		this.scheduleLayout();
	}
	onMount() {
		this.forwardPaneSlots();
		// The panel exists now, so the triggers painted before it can name it.
		this.reapplyRows();
	}
	onRender() {
		this.queueSlotSync();
	}
	onDisconnect() {
		this.surfaceCtl?.detach();
		this.disarmLeaveWatch();
		rafCoalesceCancel(this);
		this.syncMenuLayer();
		this.dropStripPill();
	}
	closeFromScroll() {
		if (this.state.closeOnScroll === false) {
			return;
		}
		this.refs.surface?.hidePopover();
	}
	/*
	 * Panel ordinal among panel-bearing items before `index`. openAt reads
	 * this instead of the source item: those flags are row state.
	 */
	panelIndexFor(index) {
		const items = this.state.items;
		if (!Array.isArray(items)) {
			return -1;
		}
		let panelCursor = 0;
		const limit = index < items.length ? index : items.length;
		for (let cursor = 0; cursor < limit; cursor += 1) {
			if (itemHasPanel(items[cursor])) {
				panelCursor += 1;
			}
		}
		return panelCursor;
	}
	/*
	 * Structural flags the first paint needs. Writing them onto items
	 * re-notifies the items binding and freezes the hover path.
	 */
	structureFor(item, index) {
		const hasPanel = itemHasPanel(item);
		const panelIndex = hasPanel ? this.panelIndexFor(index) : -1;
		const flags = {
			itemIndex: index,
			hasPanel,
			panelIndex,
		};
		if (hasPanel) {
			flags.panelId = item?.id || item?.label || `panel-${panelIndex}`;
		}
		return flags;
	}
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	/*
	 * panelTarget is the panel itself. Each trigger's control names it as its
	 * popover target, so a press on a trigger is not a press outside the panel.
	 * The panel is never dismissed under its own trigger, and
	 * handleTriggerSelect is the one answer to the press.
	 */
	triggerRowState(item, index) {
		const flags = this.structureFor(item, index);
		flags.expanded = index === this.openIndex;
		flags.tabStop = index === this.focusedTrigger;
		flags.panelTarget = this.refs.surface ?? null;
		flags.glideHover = true;
		return flags;
	}
	paneRowState(item, index) {
		const flags = this.structureFor(item, index);
		const openPanel = this.openPanelIndex;
		const active = openPanel >= 0 && flags.panelIndex === openPanel;
		flags.active = active;
		flags.slideOffset = openPanel >= 0 ? flags.panelIndex - openPanel : 0;
		flags.wide = this.isWidePanel();
		return flags;
	}
	queueSlotSync() {
		this.nextFrame().then(() => {
			if (!this.isDisconnected) {
				this.forwardPaneSlots();
			}
		});
	}
	/*
	 * Named panel content stays in the host light DOM, where page CSS can
	 * reach it. Each pane holds one forwarding <slot> in this shadow tree,
	 * so replacing the pane drops the forwarder and not the author's nodes.
	 */
	forwardPaneSlots() {
		const panes = this.findComponents('ui-nav-pane');
		if (!isArray(panes) || panes.length === 0) {
			return;
		}
		const paneCount = panes.length;
		for (let index = 0; index < paneCount; index += 1) {
			forwardPaneSlot(panes[index]);
		}
	}
	/*
	 * Leave-watch region = whole trigger bar (UIMenu default is #trigger). A
	 * wide panel opens under the bar the strip sits in, so the pointer crosses
	 * that bar on its way down, anywhere along the panel's width: the region
	 * runs from the strip down to the panel, as wide as both.
	 */
	keepOpenRect() {
		const strip = this.refs.bar?.getBoundingClientRect() ?? null;
		const surface = this.refs.surface;
		if (!strip || !this.isWidePanel() || surface?.matches(':popover-open') !== true) {
			return strip;
		}
		const panel = surface.getBoundingClientRect();
		const left = Math.min(strip.left, panel.left);
		const right = Math.max(strip.right, panel.right);
		return new DOMRect(left, strip.top, right - left, Math.max(panel.top, strip.bottom) - strip.top);
	}
	/* focus:false for hover open — focus() re-fires pointerenter and freezes. */
	setFocusedTrigger(index, options) {
		const shouldFocus = !options || options.focus !== false;
		this.focusedTrigger = index;
		this.reapplyRows();
		if (!shouldFocus) {
			return;
		}
		this.triggerAt(index)?.focus();
	}
	/**
	 * The strip's trigger for an `items` index.
	 * @param {number} index - An index into `items`.
	 * @returns {HTMLElement|null} The trigger, or null when none stands for it.
	 */
	triggerAt(index) {
		if (index < 0) {
			return null;
		}
		return this.findComponent('ui-nav-trigger', (candidate) => {
			return candidate.state.itemIndex === index;
		});
	}
	/**
	 * GlideFollow's answer: the pill glides onto a trigger. A disabled trigger is never lit.
	 * @param {HTMLElement|null} item - The trigger.
	 * @returns {void}
	 */
	lightItem(item) {
		if (!item || item.state?.disabled === true) {
			return;
		}
		this.stripGlide.light(this.refs.strip_pill, item.refs?.control ?? item, [this.refs.bar]);
	}
	/* Nothing is under the pointer or the keys: the pill stays on the open trigger while its panel shows, else it goes. */
	hidePill() {
		const openTrigger = this.triggerAt(this.openIndex);
		if (openTrigger) {
			this.lightItem(openTrigger);
			return;
		}
		this.stripGlide.hide();
	}
	/* The strip leaves the screen: the pill goes, and no trigger stays remembered. */
	dropStripPill() {
		this.stripGlide.hide();
		this.glideFollow.reset();
	}
	stripHolders() {
		return [this.refs.bar];
	}
	handleStripPointerOver(domEvent) {
		this.glideFollow.pointerOver(domEvent, this.stripHolders());
	}
	handleStripPointerLeave() {
		this.glideFollow.pointerLeave();
	}
	handleStripFocusIn(domEvent) {
		this.glideFollow.focusIn(domEvent, this.stripHolders());
	}
	handleStripFocusOut(domEvent) {
		this.glideFollow.focusOut(domEvent, this.refs.bar);
	}
	async openAt(index, viaKeyboard) {
		const items = this.state.items;
		const item = items[index];
		const surface = this.refs.surface;
		if (!surface || !item || !itemHasPanel(item)) {
			return;
		}
		this.flushCloseReset();
		this.openIndex = index;
		this.openPanelIndex = this.panelIndexFor(index);
		this.keyboardOpen = Boolean(viaKeyboard);
		// A key pins the panel, so the next pointer move does not close it.
		if (viaKeyboard) {
			this.menuLatched = true;
		}
		this.reapplyRows();
		this.lightItem(this.triggerAt(index));
		if (surface.matches(':popover-open')) {
			this.layoutPanels();
			this.position();
		} else {
			this.ensureSurfaceCtl().show();
		}
		this.emit('nav-section:open', {
			id: item.id,
			index,
		});
	}
	closePanel() {
		const surface = this.refs.surface;
		if (surface?.matches(':popover-open')) {
			surface.hidePopover();
		} else {
			this.resetOpenState();
		}
	}
	resetOpenState() {
		const closing = this.openIndex;
		const item = this.state.items[closing];
		this.openIndex = -1;
		// Every close ends the pin. This section's handleToggle does not run the menu's.
		this.menuLatched = false;
		this.reapplyRows();
		// The pill leaves the closed trigger for the one the pointer or the keys still hold, else it goes.
		if (!this.glideFollow.relight()) {
			this.stripGlide.hide();
		}
		// The trigger lets go now. The open pane stays on through the panel's leave.
		this.deferCloseReset(this.refs.surface);
		if (closing >= 0 && item) {
			this.emit('nav-section:close', {
				id: item.id,
				index: closing,
			});
		}
	}
	/**
	 * After the leave: the open pane goes dark and the viewport drops its size, so the next open measures from the seed.
	 * @returns {void}
	 */
	resetAfterClose() {
		this.openPanelIndex = -1;
		this.reapplyRows();
		resetViewportSize(this.refs.viewport);
	}
	layoutPanels() {
		const panelViewport = this.refs.viewport;
		const panes = this.findComponents('ui-nav-pane') || [];
		const activePanel = this.openPanelIndex;
		if (!panelViewport || !panes.length || activePanel < 0) {
			return;
		}
		let activePane = null;
		const paneCount = panes.length;
		for (let index = 0; index < paneCount; index += 1) {
			const pane = panes[index];
			if (Number(pane.state.panelIndex) === activePanel) {
				activePane = pane;
				break;
			}
		}
		// A wide panel keeps the width its sheet gives it; only the height follows the pane.
		layoutViewport(panelViewport, activePane, {
			inline: !this.isWidePanel(),
		});
	}
	scheduleLayout() {
		rafCoalesce(this, this.runPaneLayout);
	}
	runPaneLayout() {
		if (this.isDisconnected) {
			return;
		}
		this.forwardPaneSlots();
		this.layoutPanels();
		this.position();
	}
	scheduleLayoutIfLive() {
		if (this.isDisconnected) {
			return;
		}
		this.scheduleLayout();
	}
	position() {
		if (this.isWidePanel()) {
			this.placeWide();
			return;
		}
		const surface = this.refs.surface;
		const trigger = this.triggerAt(this.openIndex);
		const control = trigger?.refs?.control || trigger;
		if (!surface || !control) {
			return;
		}
		const placed = computeAnchor(control.getBoundingClientRect(), {
			width: surface.offsetWidth,
			height: surface.offsetHeight,
		}, {
			placement: `${this.state.side}-${this.state.align}`,
			offset: Number(this.state.offset) || 8,
		});
		applyAnchor(surface, placed);
	}
	/*
	 * The sheet places a wide panel from boxes measured here as it opens, in
	 * viewport pixels: the strip's, and the bar's when the strip sits in a
	 * ui-app-bar. The panel rides the top layer, so the bar's own insets, which
	 * are from its containing block, would miss inside a contained frame.
	 * Without an app bar, bar and full span the window under the strip.
	 */
	placeWide() {
		const surface = this.refs.surface;
		const strip = this.refs.bar?.getBoundingClientRect();
		if (!surface || !strip) {
			return;
		}
		const viewWidth = globalThis.document.documentElement.clientWidth;
		surface.style.top = '';
		surface.style.left = '';
		surface.style.setProperty('--nav-strip-left', `${strip.left}px`);
		surface.style.setProperty('--nav-strip-right', `${viewWidth - strip.right}px`);
		surface.style.setProperty('--nav-strip-bottom', `${strip.bottom}px`);
		surface.style.setProperty('--nav-panel-offset', `${Number(this.state.offset) || 0}px`);
		this.writeBarBox(surface, viewWidth);
		surface.dataset.placement = 'bottom';
	}
	/*
	 * The ui-app-bar's box, physical for placing the panel and logical for the
	 * gutters that start its columns on the bar's regions. Outside a bar the
	 * properties go, and the sheet falls back to the window.
	 */
	writeBarBox(surface, viewWidth) {
		const bar = this.appBarBox();
		if (!bar) {
			const nameCount = BAR_BOX_PROPERTIES.length;
			for (let index = 0; index < nameCount; index += 1) {
				surface.style.removeProperty(BAR_BOX_PROPERTIES[index]);
			}
			return;
		}
		const left = bar.left;
		const right = viewWidth - bar.right;
		const rtl = globalThis.getComputedStyle(this).direction === 'rtl';
		surface.style.setProperty('--nav-bar-left', `${left}px`);
		surface.style.setProperty('--nav-bar-right', `${right}px`);
		surface.style.setProperty('--nav-bar-bottom', `${bar.bottom}px`);
		surface.style.setProperty('--nav-bar-inset-start', `${rtl ? right : left}px`);
		surface.style.setProperty('--nav-bar-inset-end', `${rtl ? left : right}px`);
	}
	/**
	 * The box of the ui-app-bar the strip sits in. The bar publishes
	 * --app-bar-content-inset to what is slotted into it, and its host is the
	 * strip's offset parent: a positioned box inside the bar's shadow tree is
	 * retargeted to the bar's host.
	 * @returns {DOMRect|null} The bar's box, or null outside a bar.
	 */
	appBarBox() {
		const host = this.offsetParent;
		if (!host || globalThis.getComputedStyle(this).getPropertyValue('--app-bar-content-inset') === '') {
			return null;
		}
		return host.getBoundingClientRect();
	}
	handleToggle(domEvent) {
		const surface = this.refs.surface;
		if (!surface) {
			return;
		}
		if (domEvent.newState === 'open') {
			// Place, then reveal: a revealed panel takes the pointer, and unplaced it sits over its own trigger.
			this.runPaneLayout();
			surface.classList.add('is-open');
			this.scheduleLayout();
			this.nextFrame().then(() => {
				return this.scheduleLayoutIfLive();
			});
			if (this.keyboardOpen) {
				focusPanel(surface);
			}
			this.syncMenuLayer();
			this.armLeaveWatch();
			if (this.state.closeOnScroll !== false) {
				this.ensureSurfaceCtl().attach();
			}
		} else {
			this.surfaceCtl?.detach();
			surface.classList.remove('is-open');
			this.disarmLeaveWatch();
			const returnFocus = this.escFocusReturn;
			this.resetOpenState();
			if (returnFocus >= 0) {
				this.setFocusedTrigger(returnFocus);
				this.escFocusReturn = -1;
			}
			this.syncMenuLayer();
		}
	}
	/**
	 * Escape closes the open panel and returns focus to its trigger.
	 * @returns {void}
	 */
	closeMenuLayer() {
		this.escFocusReturn = this.openIndex;
		this.closePanel();
	}
	/* ONE container listener — rows emit nav-trigger:select (no closest). */
	handleTriggerSelect(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		const index = Number(data.index);
		const item = this.state.items[index];
		if (!item || item.disabled) {
			return;
		}
		this.setFocusedTrigger(index);
		if (!data.hasPanel) {
			this.emit('nav-section:select', {
				id: item.id,
				item,
				index,
				href: data.href || item.href,
			});
			if (this.openIndex >= 0) {
				this.closePanel();
			}
			return;
		}
		/*
		 * A click pins the panel (menuLatched), so it stays when the pointer
		 * leaves. On the trigger already showing, a pinned panel closes. One a
		 * hover opened is only pinned: it is not shown again, not hidden, and
		 * nav-section:open is not sent twice.
		 */
		const showing = this.openIndex === index && this.refs.surface?.matches(':popover-open') === true;
		if (showing && this.menuLatched) {
			this.closePanel();
			return;
		}
		this.menuLatched = true;
		if (!showing) {
			this.openAt(index, false);
		}
	}
	/* ONE container listener — rows emit nav-trigger:hover (no closest). */
	handleTriggerHover(domEvent) {
		if (!this.state.openOnHover) {
			return;
		}
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		const index = Number(data.index);
		const item = this.state.items[index];
		if (!item || item.disabled) {
			return;
		}
		if (!data.hasPanel) {
			// A pinned panel stays while the pointer crosses a plain link.
			if (this.openIndex >= 0 && !this.menuLatched) {
				this.closePanel();
			}
			return;
		}
		if (this.openIndex !== index) {
			// Do not focus on hover — would re-enter pointerenter → openAt loop.
			this.setFocusedTrigger(index, {
				focus: false,
			});
			this.openAt(index, false);
		}
	}
	handleBarKey(domEvent) {
		if (domEvent.defaultPrevented) {
			return;
		}
		const count = this.state.items.length;
		if (!count) {
			return;
		}
		switch (domEvent.key) {
			case 'ArrowRight':
				domEvent.preventDefault();
				this.moveTrigger(1);
				break;
			case 'ArrowLeft':
				domEvent.preventDefault();
				this.moveTrigger(-1);
				break;
			case 'ArrowDown':
			case 'Enter':
			case ' ': {
				const item = this.state.items[this.focusedTrigger];
				if (item && itemHasPanel(item)) {
					domEvent.preventDefault();
					this.openAt(this.focusedTrigger, true);
				}
				break;
			}
			case 'Home':
				domEvent.preventDefault();
				this.setFocusedTrigger(0);
				break;
			case 'End':
				domEvent.preventDefault();
				this.setFocusedTrigger(count - 1);
				break;
			default:
				break;
		}
	}
	moveTrigger(delta) {
		const count = this.state.items.length;
		if (!count) {
			return;
		}
		const next = (this.focusedTrigger + delta + count) % count;
		this.setFocusedTrigger(next);
		const item = this.state.items[next];
		if (this.openIndex >= 0 && item && itemHasPanel(item)) {
			this.openAt(next, true);
		}
	}
	handleSurfaceKey(domEvent) {
		if (domEvent.defaultPrevented) {
			return;
		}
		switch (domEvent.key) {
			case 'ArrowRight':
				domEvent.preventDefault();
				this.moveTrigger(1);
				break;
			case 'ArrowLeft':
				domEvent.preventDefault();
				this.moveTrigger(-1);
				break;
			default:
				break;
		}
	}
	handlePaneSelect(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		this.emit('nav-section:select', {
			id: data.id,
			item: data.item,
			index: data.index,
			href: data.href,
		});
		const href = data.href;
		if (!href || href === '#') {
			this.closePanel();
		}
	}
	itemKey(item, index) {
		return item.id ?? item.label ?? index;
	}
	/**
	 * A section draws triggers and link panes on its items key, never menu
	 * rows, so it has no direct rows.
	 * @returns {Array} None.
	 */
	directRows() {
		return [];
	}
	render() {
		// Site nav — disclosure pattern, not application menubar.
		// Panes: filter() keeps only panel-capable items (no shadow panels[] array).
		this.html`
			<nav class="nav-section" data-direction="row" data-inline data-align="center" aria-label="Section">
				<ui-icon-button class="nav-menu-button" ?hidden=${!this.state.collapsed}
					.state.icon=${'menu'}
					.state.tooltip=${this.state.menuLabel}
					.state.expanded=${this.menuExpanded}
					@icon-button:click=${this.toggleMenu}></ui-icon-button>
				<div #bar class="nav-bar" ?hidden=${this.state.collapsed} data-direction="row" data-align="center" data-wrap data-gap="2xs"
					@nav-trigger:select=${this.handleTriggerSelect}
					@nav-trigger:hover=${this.handleTriggerHover}
					@keydown=${this.handleBarKey}
					@pointerover=${this.handleStripPointerOver}
					@pointerleave=${this.handleStripPointerLeave}
					@focusin=${this.handleStripFocusIn}
					@focusout=${this.handleStripFocusOut}>
					<span #strip_pill class="nav-strip-pill glide-pill" data-pace="fast" aria-hidden="true"></span>
					${this.list('items', UINavTrigger, {
						keyFn: this.itemKey,
						rowState: this.triggerRowState,
					})}
				</div>
				<div #surface class="menu-surface nav-surface popover-motion glass" data-reveal popover="auto" tabindex="-1"
					@toggle=${this.handleToggle}
					@keydown=${this.handleSurfaceKey}
					@nav-pane:select=${this.handlePaneSelect}>
					<div #viewport class="slide-viewport">
						${this.filter('items', UINavPane, itemHasPanel, {
							keyFn: this.itemKey,
							rowState: this.paneRowState,
						})}
					</div>
				</div>
			</nav>
			${this.menuDrawer}
		`;
	}
}
customElements.define('ui-nav-section', UINavSection);
