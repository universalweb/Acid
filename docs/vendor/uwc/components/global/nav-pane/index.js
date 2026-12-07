/**
 * <i0-component name="nav-pane" tag="ui-nav-pane" version="1.2.3">
 *
 * NAME: nav-pane
 * TAG: ui-nav-pane
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One sliding content pane inside ui-nav-section. Owns built-in links
 * via list(ui-nav-link), columns of links via list(ui-nav-group), and a
 * default slot for rich views, all inside a ui-section. A wide pane
 * runs its panel's width and holds its content to the measure.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-nav-pane
 *   .state.aria=${this.state.aria}
 *   .state.links=${this.state.links}
 *   @nav-pane:select=${this.handleSelect}></ui-nav-pane>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // nav-pane:select detail.data is id, item, index, href, panelId.
 * static state = {
 *   aria: {
 *     label: 'Menu',
 *   },
 *   links: [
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
 *   picked: '',
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.href;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * nav-pane:select { id:string, item:object, index:number, href:string, panelId:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-nav-section
 * ui-nav-group
 * ui-section
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/section/index.js';
import { composeAria, WebComponent } from 'uwc';
import { applySlideFlags } from 'uwc/core/dom/paneTrack.js';
import { UINavGroup } from 'uwc/nav-group/index.js';
import { navItemKey, UINavLink } from 'uwc/nav-link/index.js';
/*
 * A link row's id and position, as row state. A link carries `id`, which is not
 * a state key, so a row without it reports its position as its id. Row state
 * also leaves the host's link objects untouched.
 */
function linkRowState(item, index) {
	return {
		linkId: String(navItemKey(item, index)),
		itemIndex: index,
	};
}
// A group in a pane is a column: its heading over every row, with no disclosure.
function columnRowState() {
	return {
		collapsible: false,
	};
}
export class UINavPane extends WebComponent {
	static url = import.meta.url;
	static styles = {
		'nav-pane': './index.css',
	};
	static state = {
		// panelId — NOT `id` (forbidden Element prototype state key). Bridge
		// list item.id writes through the setter.
		panelId: '',
		get id() {
			return this.state.panelId;
		},
		set id(value) {
			this.state.panelId = value;
		},
		aria: {},
		panelIndex: 0,
		links: [],
		// Columns of links, each { id, label, items }: a ui-nav-group with its heading over its rows.
		groups: [],
		/*
		 * The section stamps it while its panel opens wide (strip, bar or full): the
		 * pane runs the panel's width and holds its content to the page's measure.
		 */
		wide: false,
		// Parent stamps at open/switch time (tabs syncActiveFlags pattern).
		active: false,
		// Distance from the open panel in panel-track units (0 = active).
		slideOffset: 0,
	};
	onConnect() {
		this.classList.add('slide-pane');
		this.observe('wide', this.reflectWide, {
			immediate: true,
		});
	}
	reflectWide() {
		this.toggleAttribute('data-wide', this.state.wide === true);
	}
	onMount() {
		// Host decoration for CSS slide — a component can't ?attr its own host.
		this.observe('active', this.reflectActive, {
			immediate: true,
		});
		this.observe('slideOffset', this.reflectOffset, {
			immediate: true,
		});
	}
	reflectActive(next) {
		applySlideFlags(this, next, this.state.slideOffset);
	}
	reflectOffset(next) {
		applySlideFlags(this, this.state.active, next);
	}
	handleLinkSelect(domEvent) {
		domEvent.stopPropagation();
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		this.emit('nav-pane:select', {
			id: data.id,
			item: data.item,
			index: data.index,
			href: data.href,
			panelId: this.state.panelId,
		});
	}
	hideLinks() {
		return !(Array.isArray(this.state.links) && this.state.links.length > 0);
	}
	hideGroups() {
		return !(Array.isArray(this.state.groups) && this.state.groups.length > 0);
	}
	// The link list and the column list are each in the DOM only while the pane has any.
	linksPart() {
		if (this.hideLinks()) {
			return '';
		}
		return this.htmlElement`<div class="nav-links">
			${this.list('links', UINavLink, {
				keyFn: navItemKey,
				rowState: linkRowState,
			})}
		</div>`;
	}
	groupsPart() {
		if (this.hideGroups()) {
			return '';
		}
		return this.htmlElement`<div class="nav-groups" data-grid data-gap="lg">
			${this.list('groups', UINavGroup, {
				keyFn: navItemKey,
				rowState: columnRowState,
			})}
		</div>`;
	}
	// A wide pane holds its content to the measure the sheet hands its section; a dropdown pane fills.
	sectionWidth() {
		return this.state.wide === true ? 'measure' : 'full';
	}
	sectionPadding() {
		return this.state.wide === true ? 'sm' : 'none';
	}
	/**
	 * The region name defaults to the pane id, then Menu.
	 * @returns {object} Normalized aria suffix map.
	 */
	regionAria() {
		return composeAria({
			label: this.state.panelId || 'Menu',
		}, this.state.aria, null);
	}
	render() {
		// Listener on the whole inner so slotted rich views with ui-nav-link
		// also forward into nav-pane:select (not only the built-in links list).
		this.html`
			<ui-section class="nav-pane-section" .state.contentWidth=${this.sectionWidth} .state.padding=${this.sectionPadding}>
				<div class="nav-pane-inner" data-direction="column" data-gap="none" role="region"
					aria=${this.regionAria}
					@nav-link:select=${this.handleLinkSelect}>
					${this.linksPart}
					${this.groupsPart}
					<div class="nav-slot" data-direction="column" data-gap="sm">
						<slot></slot>
					</div>
				</div>
			</ui-section>
		`;
	}
}
customElements.define('ui-nav-pane', UINavPane);
