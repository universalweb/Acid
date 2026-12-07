/**
 * <i0-component name="nav-rail" tag="ui-nav-rail" version="1.4.7">
 *
 * NAME: nav-rail
 * TAG: ui-nav-rail
 * VERSION: 1.4.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Vertical navigation rail. Groups of collapsible link lists
 * (ui-nav-group → ui-collapsible + ui-nav-link). The list scrolls
 * inside ui-scroll-area, and slim draws no scrollbar. The active link's
 * fill is one glide pill that slides from the last active link to the
 * next on the stretch clocks, leaves while that link sits in a closed
 * group, and lands on it again as the list resizes. The hover is a
 * second glide pill on the fast pace that glides to the link under the
 * pointer, else the link the keys reached, at any depth of the groups
 * (HoverPill); the links paint no hover of their own. There is no
 * ui-panel-menu tag.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-nav-rail
 *   .state.heading=${this.state.heading}
 *   .state.groups=${this.state.groups}
 *   @nav-rail:select=${this.handleSelect}
 *   @nav-rail:toggle=${this.handleToggle}></ui-nav-rail>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // nav-rail:select detail.data is id, href, item.
 * // nav-rail:toggle detail.data is id, open.
 * static state = {
 *   heading: 'Library',
 *   picked: '',
 *   groupOpen: false,
 *   groups: [
 *     {
 *       id: 'layout',
 *       label: 'Layout',
 *       open: true,
 *       items: [
 *         {
 *           linkId: 'surface',
 *           label: 'Surface',
 *           href: '/surface',
 *         },
 *         {
 *           linkId: 'stack',
 *           label: 'Stack',
 *           href: '/stack',
 *         },
 *       ],
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.id;
 * }
 * handleToggle(domEvent) {
 *   this.state.groupOpen = domEvent.detail.data.open;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * nav-rail:select { id:string, href:string, item:object }
 * nav-rail:toggle { id:string, open }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/avatar/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/menu/index.js';
import 'uwc/scroll-area/index.js';
import {
	composeAria, GlidePill, isSlotFilled, WebComponent,
} from 'uwc';
import { HoverPill } from 'uwc/core/indicator/hoverPill.js';
import { UINavGroup } from 'uwc/nav-group/index.js';
import { isNavFolder, navItemKey, UINavLink } from 'uwc/nav-link/index.js';
function findNavGroup(groups, groupId) {
	if (!Array.isArray(groups) || !groupId) {
		return null;
	}
	const groupCount = groups.length;
	for (let index = 0; index < groupCount; index += 1) {
		const group = groups[index];
		if (group?.id === groupId) {
			return group;
		}
		const nested = findNavGroup(group?.items, groupId);
		if (nested) {
			return nested;
		}
	}
	return null;
}
/*
 * Flyout rows for one rail group, in the sidebar's own shape: a nested group
 * becomes a heading row over its links, so the slim flyout reads as
 * category → items instead of one flat list. Headings are not focus stops
 * (ui-menu skips them).
 */
function collectFlyoutItems(source, into) {
	if (!Array.isArray(source)) {
		return into;
	}
	const itemCount = source.length;
	for (let index = 0; index < itemCount; index += 1) {
		const item = source[index];
		if (isNavFolder(item)) {
			into.push({
				heading: true,
				label: item.label,
				value: `group:${item.id ?? index}`,
			});
			collectFlyoutItems(item.items, into);
			continue;
		}
		if (!item?.linkId) {
			continue;
		}
		const entry = {
			label: item.label,
			value: item.linkId,
			href: item.href,
			active: item.active === true,
		};
		if (item.icon) {
			entry.icon = item.icon;
		}
		into.push(entry);
	}
	return into;
}
export class UINavRail extends WebComponent {
	static url = import.meta.url;
	static styles = {
		glidePill: '../../core/indicator/glide-pill.css',
		'nav-rail': './index.css',
	};
	static state = {
		aria: {},
		heading: '',
		caption: '',
		// Top-level links above the groups, in a group item's shape ({ linkId, label, href, icon, active, count }).
		items: [],
		groups: [],
		query: '',
		searchPlaceholder: 'filter…',
		showSearch: true,
		showBrand: true,
		// true draws a guide down each open group, under its icon, as a file explorer does.
		guides: false,
		density: 'full',
		showDensityToggle: true,
		showProfile: false,
		profileName: '',
		profileCaption: '',
		profileSrc: '',
		profileVariant: 'row',
		showSettings: true,
		flyoutItems: [],
		// Mirrors the brand slot: a slotted logo stands in for the heading text.
		hasBrand: false,
	};
	// The active link's fill: one pill that glides from the last active link to the next.
	activeGlide = new GlidePill();
	// The link that last said it is active, or null once it says it is not.
	activeLink = null;
	/*
	 * The hover: one pill that glides to the link under the pointer, else the
	 * link the keys reached, at any depth of the groups, as a menu's hover does.
	 * The links of one group sit in its shadow root, and a pointerover from one
	 * of them to the next retargets to the group on both sides, so it never
	 * reaches the rail. The rail hands it pointermove instead: a move walks the
	 * event's path, and the pill measures only on a new link.
	 */
	linkPill = new HoverPill(this, {
		pill: 'hover_pill',
		items: UINavLink.is,
	});
	handleLinkOver(domEvent) {
		this.linkPill.pointerOver(domEvent);
	}
	handleLinkLeave() {
		this.linkPill.pointerLeave();
	}
	handleLinkFocusIn(domEvent) {
		this.linkPill.focusIn(domEvent);
	}
	handleLinkFocusOut(domEvent) {
		this.linkPill.focusOut(domEvent, this.refs.list);
	}
	/*
	 * A link says when it becomes or stops being the active one. The pill lights
	 * it a frame later, once the link has drawn its new state and laid out. The
	 * word stays inside the rail.
	 */
	handleActiveLink(domEvent) {
		domEvent.stopPropagation();
		const link = domEvent.detail?.source ?? null;
		if (domEvent.detail?.data?.active === true) {
			this.activeLink = link;
		} else if (this.activeLink === link) {
			this.activeLink = null;
		}
		this.queueActivePill();
	}
	async queueActivePill() {
		await this.nextFrame();
		this.syncActivePill();
	}
	/*
	 * A link in a closed group draws nothing, so the pill goes until the group
	 * opens. Any resize of the list (a group folding, the slim fold) lands the
	 * pill on its link again, so a pill that already marks the active link is
	 * left there: lighting it again would start a glide while a group still
	 * opens or closes.
	 */
	syncActivePill() {
		const link = this.activeLink;
		if (link?.isConnected && link.checkVisibility()) {
			if (!this.activeGlide.marks(link)) {
				this.activeGlide.light(this.refs.active_pill, link, [this.refs.list]);
			}
			return;
		}
		this.activeGlide.hide();
	}
	onDisconnect() {
		this.activeGlide.destroy();
		this.linkPill.hide();
	}
	handleSelect(domEvent) {
		const data = domEvent.detail?.data;
		if (!data?.id) {
			return;
		}
		this.emit('nav-rail:select', {
			id: data.id,
			href: data.href,
			item: data.item,
		});
	}
	handleToggle(domEvent) {
		const data = domEvent.detail?.data;
		if (!data?.id) {
			return;
		}
		this.queueActivePill();
		this.emit('nav-rail:toggle', {
			id: data.id,
			open: data.open,
		});
	}
	groupById(groupId) {
		return findNavGroup(this.state.groups, groupId);
	}
	flyoutItemsFor(group) {
		const flyoutItems = [];
		collectFlyoutItems(group?.items, flyoutItems);
		return flyoutItems;
	}
	async handleSlimFlyout(domEvent) {
		const groupId = domEvent.detail?.data?.id;
		const group = this.groupById(groupId);
		if (!group) {
			return;
		}
		this.state.flyoutItems = this.flyoutItemsFor(group);
		await this.nextFrame();
		this.refs.slim_flyout?.showFrom(domEvent.detail?.source);
	}
	handleFlyoutSelect(domEvent) {
		const data = domEvent.detail?.data;
		const value = data?.value;
		if (!value) {
			return;
		}
		this.emit('nav-rail:select', {
			id: value,
			href: data.item?.href,
			item: data.item,
		});
	}
	handleSearchInput(domEvent) {
		const value = domEvent.currentTarget?.value ?? '';
		if (this.state.query !== value) {
			this.state.query = value;
		}
		this.emit('nav-rail:search', {
			value,
		});
	}
	onConnect() {
		super.onConnect();
		this.observe('density', this.syncDensity, {
			immediate: true,
		});
		this.observe('guides', this.reapplyGroups);
	}
	reapplyGroups() {
		this.list('groups')?.reapplyRowState();
	}
	onRendered() {
		this.syncBrandSlot();
	}
	/* Slot assignment is not reactive state, so slotchange copies it into hasBrand. */
	syncBrandSlot() {
		const hasBrand = isSlotFilled(this.refs.brand_slot);
		if (this.state.hasBrand !== hasBrand) {
			this.state.hasBrand = hasBrand;
		}
	}
	syncDensity() {
		const next = this.state.density === 'slim' ? 'slim' : 'full';
		if (this.state.density !== next) {
			this.state.density = next;
		}
		this.dataset.density = next;
		this.list('items')?.reapplyRowState();
		this.list('groups')?.reapplyRowState();
	}
	/*
	 * What each link and group takes from the rail: its density, which their
	 * sheets read from the host's data-rail.
	 */
	railRow() {
		return {
			rail: this.state.density === 'slim' ? 'slim' : 'full',
		};
	}
	// A group also takes the guides, and hands them down its levels.
	groupRow() {
		return {
			...this.railRow(),
			guides: this.state.guides === true,
		};
	}
	handleDensityToggle() {
		const next = this.state.density === 'slim' ? 'full' : 'slim';
		this.state.density = next;
		this.dataset.density = next;
		this.emit('nav-rail:density', {
			value: next,
		});
	}
	/*
	 * The brand row and its fold stay hidden attributes (keep:slot): they hold
	 * the brand slot that syncBrandSlot reads from onRendered and slotchange, and
	 * a part that arrives later runs no onRendered. The sheet's
	 * .nav-rail-brand:has(.nav-rail-brand-fold[hidden]) rule reads the fold's
	 * hidden attribute.
	 * A slim rail without its toggle has nothing to show in the brand row.
	 */
	hideBrand() {
		return (this.hideBrandText() || this.state.density === 'slim') && this.hideDensityToggle();
	}
	hideBrandText() {
		return this.state.showBrand !== true || !this.state.heading;
	}
	// The brand words fold away sideways in slim instead of disappearing.
	brandOpen() {
		return this.state.density !== 'slim';
	}
	hideItems() {
		return !(this.state.items?.length);
	}
	hideSearch() {
		return this.state.showSearch !== true;
	}
	// The search row folds shut in slim, and inert keeps its input out of reach.
	searchOpen() {
		return this.state.showSearch === true && this.state.density !== 'slim';
	}
	searchClosed() {
		return !this.searchOpen();
	}
	hideDensityToggle() {
		return this.state.showDensityToggle !== true;
	}
	hideProfile() {
		return this.state.showProfile !== true;
	}
	hideProfileText() {
		return this.state.profileVariant === 'avatar';
	}
	// The profile words fold away sideways in slim, as the brand words do.
	profileTextOpen() {
		return this.state.density !== 'slim';
	}
	hideSettings() {
		return this.state.showSettings !== true;
	}
	hideFoot() {
		return this.hideProfile() && this.hideSettings();
	}
	// A slim rail is one icon wide, so a bar would sit on the icons. Its faded edges show there is more.
	listScrollbar() {
		return this.state.density === 'slim' ? 'none' : 'thin';
	}
	handleSettings() {
		this.emit('nav-rail:settings', {
			id: 'settings',
		});
	}
	/**
	 * The profile button name is the painted name, or Profile.
	 * @returns {object} Normalized aria suffix map.
	 */
	profileAria() {
		return composeAria({
			label: this.state.profileName || 'Profile',
		}, this.state.aria, null);
	}
	handleProfile() {
		this.emit('nav-rail:profile', {
			id: 'profile',
			item: {
				label: this.state.profileName,
			},
		});
	}
	densityIcon() {
		return this.state.density === 'slim' ? 'panel-left-open' : 'panel-left-close';
	}
	densityLabel() {
		return this.state.density === 'slim' ? 'Expand sidebar' : 'Collapse sidebar';
	}
	// The brand's words are in the DOM only while no slotted logo stands in for them.
	brandNamePart() {
		if (this.state.hasBrand) {
			return '';
		}
		return this.htmlElement`<span class="nav-rail-brand-name">${this.state.heading}</span>`;
	}
	brandCaptionPart() {
		if (!this.state.caption) {
			return '';
		}
		return this.htmlElement`<small>${this.state.caption}</small>`;
	}
	densityPart() {
		if (this.hideDensityToggle()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button class="nav-rail-density" exportparts="button: density"
			.state.icon=${this.densityIcon}
			.state.size=${'sm'}
			.state.iconSize=${'sm'}
			.state.tone=${'muted'}
			.state.tooltip=${this.densityLabel}
			@icon-button:click=${this.handleDensityToggle}></ui-icon-button>`;
	}
	/*
	 * The search row is in the DOM only while the rail has one. Its fold still
	 * shuts with the slim density, on data-open, while it is there.
	 */
	searchPart() {
		if (this.hideSearch()) {
			return '';
		}
		return this.htmlElement`<div class="nav-rail-search-fold" data-collapse ?data-open=${this.searchOpen} ?inert=${this.searchClosed}>
			<div data-collapse-inner>
				<div class="nav-rail-search-pad">
					<label class="nav-rail-search">
						<ui-icon class="nav-rail-search-icon" .state.name=${'search'} .state.size=${'sm'} .state.tone=${'muted'}></ui-icon>
						<input class="nav-rail-search-input" type="search" dir="auto"
							placeholder=${this.state.searchPlaceholder}
							value=${this.state.query}
							@input=${this.handleSearchInput}>
					</label>
				</div>
			</div>
		</div>`;
	}
	// The top-level links' box is in the DOM only while the rail has any.
	linksPart() {
		if (this.hideItems()) {
			return '';
		}
		return this.htmlElement`<div class="nav-rail-links" data-direction="column" data-gap="sm">${this.list('items', UINavLink, {
			keyFn: navItemKey,
			rowState: this.railRow,
		})}</div>`;
	}
	profileCaptionPart() {
		if (!this.state.profileCaption) {
			return '';
		}
		return this.htmlElement`<span class="nav-rail-profile-caption truncate">${this.state.profileCaption}</span>`;
	}
	// The profile's words fold away sideways in slim; the avatar variant draws none.
	profileTextPart() {
		if (this.hideProfileText()) {
			return '';
		}
		return this.htmlElement`<span class="nav-rail-profile-fold" data-collapse="inline" ?data-open=${this.profileTextOpen}>
			<span data-collapse-inner>
				<span class="nav-rail-profile-text" data-direction="column">
					<span class="nav-rail-profile-name truncate">${this.state.profileName}</span>
					${this.profileCaptionPart}
				</span>
			</span>
		</span>`;
	}
	profilePart() {
		if (this.hideProfile()) {
			return '';
		}
		return this.htmlElement`<button class="nav-rail-profile" type="button"
			aria=${this.profileAria}
			@click=${this.handleProfile}>
			<ui-avatar
				.state.name=${this.state.profileName}
				.state.src=${this.state.profileSrc}
				.state.size=${'md'}></ui-avatar>
			${this.profileTextPart}
		</button>`;
	}
	settingsPart() {
		if (this.hideSettings()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button class="nav-rail-settings"
			.state.icon=${'settings'}
			.state.size=${'sm'}
			.state.iconSize=${'sm'}
			.state.tone=${'muted'}
			.state.tooltip=${'Settings'}
			@icon-button:click=${this.handleSettings}></ui-icon-button>`;
	}
	footPart() {
		if (this.hideFoot()) {
			return '';
		}
		return this.htmlElement`<div class="nav-rail-foot" data-variant=${this.state.profileVariant || 'row'}>
			${this.profilePart}
			${this.settingsPart}
		</div>`;
	}
	render() {
		this.html`
			<div class="nav-rail" data-direction="column" data-gap="lg" @nav-link:select=${this.handleSelect} @nav-link:active=${this.handleActiveLink} @nav-group:toggle=${this.handleToggle} @nav-group:flyout=${this.handleSlimFlyout}>
				<ui-menu #slim_flyout class="nav-rail-slim-flyout"
					.state.showTrigger=${false}
					.state.side=${'right'}
					.state.align=${'start'}
					.state.checkMode=${'active'}
					.state.activeCheckIcon=${'check'}
					.state.items=${this.state.flyoutItems}
					@menu:select=${this.handleFlyoutSelect}></ui-menu>
				<div class="nav-rail-brand" ?hidden=${this.hideBrand}>
					<span class="nav-rail-brand-fold" data-collapse="inline" ?data-open=${this.brandOpen} ?hidden=${this.hideBrandText}>
						<span data-collapse-inner>
							<span class="nav-rail-brand-text" data-direction="column">
								<slot name="brand" #brand_slot @slotchange=${this.syncBrandSlot}></slot>
								${this.brandNamePart}
								${this.brandCaptionPart}
							</span>
						</span>
					</span>
					${this.densityPart}
				</div>
				${this.searchPart}
				<ui-scroll-area class="nav-rail-scroll" .state.maxHeight=${''} .state.scrollbar=${this.listScrollbar}>
					<nav #list class="nav-rail-list"
						@pointermove=${this.handleLinkOver}
						@pointerleave=${this.handleLinkLeave}
						@focusin=${this.handleLinkFocusIn}
						@focusout=${this.handleLinkFocusOut}>
						<span #hover_pill class="nav-rail-hover-pill glide-pill" data-pace="fast" aria-hidden="true"></span>
						<span #active_pill class="nav-rail-pill glide-pill" aria-hidden="true"></span>
						${this.linksPart}
						${this.list('groups', UINavGroup, {
							rowState: this.groupRow,
						})}
					</nav>
				</ui-scroll-area>
				${this.footPart}
			</div>
		`;
	}
}
customElements.define('ui-nav-rail', UINavRail);
