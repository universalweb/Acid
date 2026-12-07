/**
 * <i0-component name="tiles" tag="ui-tiles" version="2.6.5">
 *
 * NAME: tiles
 * TAG: ui-tiles
 * CATEGORY: base>layout>structure
 * TAGS: grid, tiles, features, cards, rules, capabilities, landing, links, catalog, expandable, detail
 * VERSION: 2.6.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-tiles — a framed grid of tiles with one hairline between them.
 * Each item is a tile: a picture slotted under its id or an icon, an
 * eyebrow, a title that links the whole tile, a line and a snippet. A
 * tile can take a tone or the solid accent. With expandable on, a press
 * on a tile grows its detail out of it in the grid's own place: a title
 * bar with a close button over a body that scrolls. An item with demo
 * names a tag. An eye in that title opens a live example slotted as
 * demo-<id>, growing out of the title; a close puts the title back.
 * variant text makes the tiles words only: a larger title, marks under
 * it from badges-<id>, and with an item's cta a foot row at the tile's
 * foot.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-tiles .state.items=${this.state.features} .state.label=${'What it does'}>
 *   <ui-heart-button slot="media-events" .state.pressed=${this.state.liked}
 *     @heart-button:toggle=${this.handleLiked}></ui-heart-button>
 * </ui-tiles>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // heart-button:toggle detail.data is pressed.
 * static state = {
 *   liked: false,
 *   features: [
 *     {
 *       id: 'state',
 *       eyebrow: '01',
 *       heading: 'Reactive state',
 *       href: '#state',
 *       description: 'A write patches only the spots that read it.',
 *       code: 'this.state.count += 1',
 *       icon: 'zap',
 *     },
 *     {
 *       id: 'events',
 *       eyebrow: '02',
 *       heading: 'Events',
 *       href: '#events',
 *       description: 'A control asks and its owner answers.',
 *     },
 *     {
 *       id: 'themes',
 *       eyebrow: '03',
 *       heading: 'Themes',
 *       href: '#themes',
 *       description: 'Every colour is a token.',
 *       icon: 'palette',
 *       tone: 'accent',
 *       fill: 'solid',
 *     },
 *   ],
 * };
 * handleLiked(domEvent) {
 *   this.state.liked = domEvent.detail.data.pressed === true;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * tiles:open { id:string, item:object }
 * tiles:close { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-tile-cell
 * ui-grid
 * ui-card
 * ui-surface
 * ui-expandable-card
 * ui-feature-carousel
 * ui-window-title-bar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/divider/index.js';
import 'uwc/grid/index.js';
import 'uwc/scroll-area/index.js';
import 'uwc/surface/index.js';
import 'uwc/text/index.js';
import 'uwc/tile-cell/index.js';
import 'uwc/window-title-bar/index.js';
import {
	bindSlotChange,
	syncSlotPresence,
	WebComponent,
} from 'uwc';
import { FOCUS_IN_PLACE, hasFocusWithin } from 'uwc/core/dom/focus.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import {
	isFunction,
	isString,
} from 'uwc/core/utilities.js';
/*
 * The detail and a demo stage grow out of their tile at one scale on both
 * axes, so their words keep their shape, and fade in over the grid. The close
 * shrinks them back into the tile, faster: the grow engine's own timing.
 */
const TILE_MORPH = {
	keepAspect: true,
};
// The detail's body keeps the surface padding, so its words start on the title's edge.
const DETAIL_PADDING = 'var(--surface-padding-block) var(--surface-padding-inline)';
export class UITiles extends WebComponent {
	static url = import.meta.url;
	static styles = {
		tiles: './index.css',
	};
	static state = {
		items: [],
		// The narrowest a column gets before the cells reflow; max(15rem, 25%) caps the grid at four columns.
		minimumColumnWidth: 'max(15rem, 25%)',
		frame: true,
		label: '',
		// The level of each tile's title and of the detail's title.
		headingLevel: 3,
		// The look of every tile: '' the picture tile, 'text' the text tile. An item's own variant wins.
		variant: '',
		// A press on a tile opens its detail in the grid's place, instead of following an href.
		expandable: false,
		// The id of the tile whose detail is open; '' is the grid. A press writes it, and a page may too.
		expandedId: '',
		// The tile whose title is showing a live demo; '' is every title. A press of the eye writes it.
		demoId: '',
		// The tile whose demo stage is on screen. It holds through the close, so the stage shrinks before it goes.
		demoShown: '',
		// The id whose detail is on screen. It holds through the close, so the detail shrinks before it goes.
		shownId: '',
		// True once an open has landed: the covered grid stops painting until the close begins.
		detailLanded: false,
	};
	// The morph in flight, kept so a newer open or close cancels it.
	morphAnim = null;
	// Every open and close takes the next turn, so an open that finishes painting after a newer one does nothing.
	expandTurn = 0;
	// True from the start of an open to the start of its close.
	detailOpen = false;
	// The title button a press opened from. Focus goes back to it when the detail closes.
	trigger = null;
	// The close was asked for from inside the detail, by its close button or Escape.
	closedFromDetail = false;
	// The title box a demo grows out of, and the turn of the demo morph, so a newer open or close wins.
	demoFrom = null;
	demoTurn = 0;
	demoMorphed = '';
	onConnect() {
		super.onConnect();
		this.observe('expandable', this.syncExpandable);
		this.observe([
			'expandable',
			'expandedId',
			'items',
		], this.syncExpanded);
		this.observe([
			'variant',
			'headingLevel',
			'expandable',
			'demoShown',
		], this.reapplyRows);
		this.syncExpandable();
		this.syncExpanded();
	}
	// A write to a key every tile reads patches the tiles on screen in place.
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	onDisconnect() {
		this.expandTurn += 1;
		this.dropMorph(this.morphAnim);
		this.trigger = null;
		this.closedFromDetail = false;
		// A close cut short lands at once, so the detail is not left on screen for the next connect.
		this.detailOpen = this.expandedItem() !== null;
		this.state.shownId = this.detailOpen ? this.state.expandedId : '';
		this.state.detailLanded = this.detailOpen;
	}
	onRendered() {
		this.syncFooter();
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'slotchange': {
				this.syncFooter();
				break;
			}
			default: {
				break;
			}
		}
	}
	// The footer strip and the rule above it show while the footer slot holds content.
	syncFooter() {
		bindSlotChange(this, this.refs.footer_slot);
		syncSlotPresence(this, this.refs.footer_slot, this.refs.footer, 'data-has-footer');
	}
	frameTone() {
		return this.state.frame === true ? 'panel' : 'transparent';
	}
	frameRadius() {
		return this.state.frame === true ? 'lg' : 'none';
	}
	/**
	 * The item with this id. '' and null name no item.
	 * @param {*} id - An item id.
	 * @returns {object|null} The item, or null.
	 */
	itemFor(id) {
		if (id === '' || id === null || id === undefined) {
			return null;
		}
		const items = this.state.items;
		const count = items?.length ?? 0;
		for (let index = 0; index < count; index += 1) {
			if (items[index]?.id === id) {
				return items[index];
			}
		}
		return null;
	}
	// The tile asked for, while tiles expand. An id no item carries is the grid.
	expandedItem() {
		if (this.state.expandable !== true) {
			return null;
		}
		return this.itemFor(this.state.expandedId);
	}
	/**
	 * The cell the list mounted for the item with this id: the box a detail grows out of and shrinks into.
	 * @param {*} id - An item id.
	 * @returns {Element|null} The cell, or null before the list has drawn it.
	 */
	cellFor(id) {
		const handle = this.list('items');
		const items = handle?.items;
		const count = items?.length ?? 0;
		for (let index = 0; index < count; index += 1) {
			if (items[index]?.id === id) {
				return handle.at(index);
			}
		}
		return null;
	}
	/*
	 * The cell mirrors expandable and hides the link itself. This attribute
	 * stays so a page can read the grid's mode without opening a cell.
	 */
	syncExpandable() {
		this.toggleAttribute('data-expandable', this.state.expandable === true);
	}
	/*
	 * expandedId is the tile asked for; shownId is the detail on screen. The
	 * detail grows out of the tile's cell and shrinks back into it on the grow
	 * engine's one handle, so a newer open or close cancels the morph in
	 * flight and a close lands only while it is still the current one. Several
	 * keys can change in one flush, so a call that changes nothing (the same
	 * tile still open, the grid still shown) takes no turn and cannot strand
	 * an open that is still painting.
	 */
	async syncExpanded() {
		const item = this.expandedItem();
		if (item ? this.detailOpen && this.state.shownId === item.id : !this.detailOpen) {
			return;
		}
		const turn = this.expandTurn + 1;
		this.expandTurn = turn;
		if (item) {
			await this.openDetail(item, turn);
			return;
		}
		await this.closeDetail();
	}
	async openDetail(item, turn) {
		this.detailOpen = true;
		// Read before the grid goes inert, which takes the focus out of it.
		const focusWasHere = hasFocusWithin(this);
		const cell = this.cellFor(item.id);
		this.dropMorph(this.morphAnim);
		// The tile's box, read before the detail paints over it. The grid paints while the detail grows.
		const from = cell?.getBoundingClientRect();
		this.state.detailLanded = false;
		this.state.shownId = item.id;
		if (!from || !this.isConnected) {
			this.state.detailLanded = true;
			return;
		}
		await this.detailPainted();
		const detail = this.detailBox();
		if (turn !== this.expandTurn || !detail) {
			return;
		}
		const landing = this.growFrom(detail, from, TILE_MORPH);
		this.focusDetail(focusWasHere);
		this.revealDetail();
		// The grow lets go of the detail as it lands, and its end frame is the natural box, so nothing stays held on the open detail.
		if (await landing) {
			this.state.detailLanded = true;
		}
	}
	async closeDetail() {
		this.detailOpen = false;
		// The grid paints again first, so the detail shrinks back over it.
		this.state.detailLanded = false;
		const detail = this.detailBox();
		const cell = this.cellFor(this.state.shownId);
		const restore = this.closedFromDetail || this.detailHasFocus();
		this.closedFromDetail = false;
		this.dropMorph(this.morphAnim);
		let shrink = null;
		if (detail && cell && this.isConnected) {
			shrink = await this.shrinkInto(detail, cell.getBoundingClientRect(), TILE_MORPH);
			if (!shrink) {
				return;
			}
		}
		this.state.shownId = '';
		await this.detailPainted();
		// Let go once the detail is hidden, so its held end frame never shows.
		this.dropMorph(shrink);
		// A newer open owns the focus and the title it came from.
		if (this.detailOpen) {
			return;
		}
		if (restore) {
			this.restoreFocus();
			return;
		}
		this.trigger = null;
	}
	// A state write patches the template in the microtask after it; a frame covers a pass that took the long road.
	async detailPainted() {
		await Promise.resolve();
		// The detail is in the DOM exactly while a tile is shown, so the pass has landed once the two agree.
		if ((this.refs.detail?.isConnected === true) === !this.detailHidden()) {
			return;
		}
		await this.nextFrame();
	}
	/**
	 * The detail section, or null while it is out of the DOM (the grid is on
	 * screen): a part that is out keeps its cached root, so the ref alone would
	 * answer a stale one.
	 * @returns {HTMLElement|null} The detail, or null.
	 */
	detailBox() {
		return this.detailHidden() ? null : this.refs.detail ?? null;
	}
	/**
	 * A press moves the focus into the detail, and so does an open while the focus was in the grid it covers.
	 * @param {boolean} focusWasHere - The focus was in this component as the open began.
	 */
	focusDetail(focusWasHere) {
		if (!this.trigger && !focusWasHere) {
			return;
		}
		this.detailBox()?.focus(FOCUS_IN_PLACE);
	}
	/*
	 * A tall grid, one column on a phone, can put the detail's title bar above
	 * the view when a low tile opens. The page scrolls it back while the detail
	 * grows: the morph is a transform, so it moves with the page. The stage is
	 * measured, not the detail, whose box the morph has moved onto the tile.
	 */
	revealDetail() {
		const stage = this.refs.stage;
		if (!stage || stage.getBoundingClientRect().top >= 0) {
			return;
		}
		stage.scrollIntoView({
			block: 'start',
			behavior: prefersReducedMotion() ? 'auto' : 'smooth',
		});
	}
	// The focus is in the detail: on it, on its close button, or on a control slotted into its body.
	detailHasFocus() {
		const detail = this.detailBox();
		if (!detail) {
			return false;
		}
		const active = this.shadowRoot?.activeElement;
		return hasFocusWithin(detail) || (Boolean(active) && detail.contains(active));
	}
	/*
	 * Back to the title the detail opened from. With no title to take it (the
	 * page opened the tile, or the titles are links again), the grid's box
	 * takes the focus, so it never drops to the page.
	 */
	restoreFocus() {
		const trigger = this.trigger;
		this.trigger = null;
		trigger?.focus(FOCUS_IN_PLACE);
		// The title sits in its tile's own shadow root, so that root says whether it took the focus.
		if (!trigger || trigger.getRootNode().activeElement !== trigger) {
			this.refs.stage?.focus(FOCUS_IN_PLACE);
		}
	}
	/**
	 * A press on a tile's title, or anywhere its cover reaches, while tiles expand.
	 * @param {CustomEvent} domEvent - tile-cell:open. detail.data is id and trigger.
	 */
	handleCellOpen(domEvent) {
		const data = domEvent.detail?.data;
		const item = this.itemFor(data?.id);
		if (this.state.expandable !== true || !item || this.state.expandedId === item.id) {
			return;
		}
		this.trigger = data?.trigger ?? null;
		this.state.expandedId = item.id;
		this.emit('tiles:open', {
			id: item.id,
			item,
		});
	}
	// The close button, and Escape inside the detail, put the grid back and say which tile closed.
	closeTile() {
		const id = this.state.expandedId;
		if (id === '' || id === null || id === undefined) {
			return;
		}
		this.closedFromDetail = true;
		this.state.expandedId = '';
		this.emit('tiles:close', {
			id,
		});
	}
	handleDetailClose(domEvent) {
		domEvent.stopPropagation();
		this.closeTile();
	}
	/**
	 * The stage of the demo on screen.
	 * @returns {Element|null} The stage, or null before the cell has drawn it.
	 */
	demoStage() {
		const cell = this.cellFor(this.state.demoShown);
		if (isFunction(cell?.demoStageElement)) {
			return cell.demoStageElement();
		}
		return null;
	}
	/**
	 * A press of the eye. The page slots the example as demo-<id> after tiles:demo.
	 * @param {CustomEvent} domEvent - tile-cell:demo. detail.data is id, tag and titleRect.
	 */
	handleCellDemo(domEvent) {
		const data = domEvent.detail?.data ?? {};
		const item = this.itemFor(data.id);
		if (!item?.demo) {
			return;
		}
		if (this.state.demoShown === item.id) {
			this.closeDemo();
			return;
		}
		this.demoTurn += 1;
		this.demoFrom = data.titleRect ?? null;
		this.demoMorphed = '';
		this.dropMorph(this.morphAnim);
		this.state.demoId = item.id;
		this.state.demoShown = item.id;
		this.emit('tiles:demo', {
			id: item.id,
			tag: item.demo,
		});
	}
	// The example arrived in the slot. Measure the stage against the title it grew out of, once per open.
	handleDemoSlot(domEvent) {
		const slot = domEvent.currentTarget;
		if (!slot || slot.assignedNodes({
			flatten: true,
		}).length === 0) {
			return;
		}
		if (this.demoMorphed === this.state.demoShown) {
			return;
		}
		this.demoMorphed = this.state.demoShown;
		this.playDemoOpen();
	}
	playDemoOpen() {
		const stage = this.demoStage();
		const from = this.demoFrom;
		if (!stage || !from || !this.isConnected) {
			return;
		}
		this.growFrom(stage, from, TILE_MORPH);
	}
	handleDemoClose(domEvent) {
		domEvent.stopPropagation();
		this.closeDemo();
	}
	// Shrink the stage back into the title, then drop it and tell the page the example can go.
	async closeDemo() {
		const id = this.state.demoShown;
		if (id === '' || id === null || id === undefined) {
			return;
		}
		const turn = this.demoTurn + 1;
		this.demoTurn = turn;
		const stage = this.demoStage();
		const back = this.demoFrom;
		this.state.demoId = '';
		if (stage && back && this.isConnected) {
			const shrink = await this.shrinkInto(stage, back, TILE_MORPH);
			if (!shrink || turn !== this.demoTurn) {
				return;
			}
			this.dropMorph(shrink);
		}
		if (turn !== this.demoTurn || this.state.demoId !== '') {
			return;
		}
		this.state.demoShown = '';
		this.demoFrom = null;
		this.demoMorphed = '';
		this.emit('tiles:demo-close', {
			id,
		});
	}
	handleDetailKeydown(domEvent) {
		if (domEvent.key !== 'Escape' || domEvent.defaultPrevented) {
			return;
		}
		domEvent.stopPropagation();
		this.closeTile();
	}
	detailHidden() {
		return this.state.shownId === '';
	}
	// The grid stays painted under the detail, out of reach: the close shrinks the detail back over it.
	gridCovered() {
		return this.state.shownId !== '';
	}
	detailItem() {
		return this.itemFor(this.state.shownId);
	}
	detailEyebrow() {
		return this.detailItem()?.eyebrow || '';
	}
	detailEyebrowHidden() {
		return this.detailEyebrow() === '';
	}
	detailHeading() {
		return this.detailItem()?.heading || '';
	}
	// The detail's words: the item's detail, or its description when it has none.
	detailText() {
		const item = this.detailItem();
		return item?.detail || item?.description || '';
	}
	detailTextHidden() {
		return this.detailText() === '';
	}
	detailEyebrowPart() {
		if (this.detailEyebrowHidden()) {
			return '';
		}
		return this.htmlElement`<ui-text .state.variant=${'overline'} .state.tone=${'accent'}>${this.detailEyebrow}</ui-text>`;
	}
	detailTextPart() {
		if (this.detailTextHidden()) {
			return '';
		}
		return this.htmlElement`<ui-text .state.tone=${'muted'}>${this.detailText}</ui-text>`;
	}
	// The detail, in the DOM only while a tile is shown. It holds the grid's place, so a shown one covers the grid.
	detailPart() {
		if (this.detailHidden()) {
			return '';
		}
		return this.htmlElement`<section class="tiles-detail" id="tiles-detail" #detail tabindex="-1" aria-labelledby="tiles-detail-title" @keydown=${this.handleDetailKeydown} data-direction="column" data-gap="none">${this.detailContent}</section>`;
	}
	// The page's rich detail for the tile on screen, slotted under detail-<id>.
	detailSlot() {
		return `detail-${this.state.shownId ?? ''}`;
	}
	/*
	 * The detail's title bar and the body under it. They are built once tiles
	 * expand, so a grid of links carries none of them. The title bar is the
	 * window's own (ui-window-title-bar: compact, clear and square): the
	 * eyebrow and the title are its heading, its close closes the detail, and
	 * its rule is the line over the body. The body scrolls when the words and
	 * the slotted content are taller than the grid, and each slotted piece
	 * keeps its own width.
	 */
	detailContent() {
		if (this.state.expandable !== true) {
			return '';
		}
		return this.htmlElement`<div class="tiles-detail-frame" data-flex="1" data-direction="column" data-gap="none">
			<ui-window-title-bar class="tiles-detail-head" .state.style=${'clear'} .state.cap=${'none'} .state.size=${'sm'} .state.showClose=${true} @window-title-bar:close=${this.handleDetailClose}>
				<div class="tiles-detail-heading" slot="heading" data-direction="column" data-gap="2xs">
					${this.detailEyebrowPart}
					<div class="tiles-title" id="tiles-detail-title" role="heading" aria-level=${this.state.headingLevel}>
						<ui-text .state.variant=${'h4'}>${this.detailHeading}</ui-text>
					</div>
				</div>
			</ui-window-title-bar>
			<ui-scroll-area class="tiles-detail-body" data-flex="1" .state.maxHeight=${''} .state.padding=${DETAIL_PADDING}>
				<div data-direction="column" data-align="start" data-gap="md">
					${this.detailTextPart}
					<slot name=${this.detailSlot}></slot>
				</div>
			</ui-scroll-area>
		</div>`;
	}
	/*
	 * One cell: a ui-card with no radius, border or shadow, so the grid's rules
	 * are its only lines. The media slot forwards what the page slots under
	 * media-<id>, and an empty forward leaves the card's media region closed. A
	 * hidden element would still count as media, so an icon joins the media slot
	 * only when the item names one. The title's cover fills the card, so a press
	 * anywhere on the cell follows the link, or opens the detail while tiles
	 * expand; the cover carries the hover and focus wash, so the wash shows on
	 * every tone and not over a live picture. The button is reachable only while
	 * the grid is, so it is never expanded where it can be read. The sections an
	 * item's fullWidth names run edge to edge, read by the sheet from
	 * data-full-width. The actions slot forwards what the page slots under
	 * actions-<id> into the card's actions row, at the cell's foot, and an empty
	 * forward leaves that row closed as well. The badges slot forwards
	 * badges-<id> into the row under the title, which an empty forward closes.
	 */
	cellRow(item) {
		const id = item.id ?? '';
		return this.partial`<ui-tile-cell
			.state.id=${item.id} .state.heading=${item.heading} .state.label=${item.label}
			.state.eyebrow=${item.eyebrow} .state.description=${item.description} .state.note=${item.note}
			.state.code=${item.code} .state.icon=${item.icon} .state.href=${item.href}
			.state.image=${item.image} .state.imageAlt=${item.imageAlt} .state.media=${item.media} .state.mediaState=${item.mediaState}
			.state.tone=${item.tone} .state.fill=${item.fill} .state.color=${item.color} .state.fullWidth=${item.fullWidth}
			.state.demo=${item.demo} .state.cta=${item.cta} .state.variant=${item.variant}
			.state.headingLevel=${item.headingLevel}
			.state.expandable=${item.expandable} .state.demoShown=${item.demoShown}
			@tile-cell:open=${this.handleCellOpen} @tile-cell:demo=${this.handleCellDemo}
			@tile-cell:demo-close=${this.handleDemoClose}>
			<slot name=${`media-${id}`} slot="media"></slot>
			<slot name=${`badges-${id}`} slot="badges"></slot>
			<slot name=${`demo-${id}`} slot="demo" @slotchange=${this.handleDemoSlot}></slot>
			<slot name=${`actions-${id}`} slot="actions"></slot>
		</ui-tile-cell>`;
	}
	/**
	 * The grid's keys a tile reads. The list merges them over the item cellRow
	 * draws from, and reapplyRows patches the mounted tiles in place when one changes.
	 * @param {object} item - The tile's source item.
	 * @returns {object} The keys the tile takes from the grid.
	 */
	cellRowState(item) {
		return {
			variant: this.cellVariant(item),
			headingLevel: this.state.headingLevel,
			expandable: this.state.expandable,
			demoShown: this.state.demoShown,
		};
	}
	/**
	 * The look of one tile: its item's own variant, or the grid's.
	 * @param {object} item - The tile's source item.
	 * @returns {string} The variant name.
	 */
	cellVariant(item) {
		if (isString(item.variant) && item.variant !== '') {
			return item.variant;
		}
		return this.state.variant;
	}
	/*
	 * The detail lies over the grid's own box. The grid keeps its place under
	 * it, inert, so opening a tile moves nothing on the page and the footer
	 * stays where it was. The region is named by its title and takes the focus
	 * a press brings, so Tab reaches its close button next. The stage takes the
	 * focus back when a close has no title to return it to.
	 */
	render() {
		this.html`
			<ui-surface class="tiles" data-direction="column" data-gap="none" .state.tone=${this.frameTone} .state.padding=${'none'} .state.radius=${this.frameRadius} .state.border=${this.state.frame === true}>
				<div class="tiles-stage" #stage tabindex="-1">
					<ui-grid class="tiles-grid" role="list" aria-label=${this.state.label} ?inert=${this.gridCovered} ?data-covered=${this.state.detailLanded} .state.minimumColumnWidth=${this.state.minimumColumnWidth} .state.rules=${true}>
						${this.list('items', this.cellRow, {
							rowState: this.cellRowState,
						})}
					</ui-grid>
					${this.detailPart}
				</div>
				<div class="tiles-footer" #footer data-direction="column" data-gap="none" hidden>
					<ui-divider></ui-divider>
					<div class="tiles-footer-row" data-direction="row" data-align="center" data-justify="between" data-gap="md" data-wrap>
						<slot name="footer" #footer_slot></slot>
					</div>
				</div>
			</ui-surface>
		`;
	}
}
customElements.define('ui-tiles', UITiles);
