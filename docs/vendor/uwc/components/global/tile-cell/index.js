/**
 * <i0-component name="tile-cell" tag="ui-tile-cell" version="1.3.1">
 *
 * NAME: tile-cell
 * TAG: ui-tile-cell
 * CATEGORY: base>layout>structure
 * TAGS: tile, card, grid, collection, link
 * VERSION: 1.3.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One tile of a grid: a picture or an icon over a title that can link,
 * and a line under it. The picture is what reaches the media slot, and
 * an eyebrow and a snippet can join the title and the line. The text
 * look drops the picture for a larger title, marks under it and room
 * inside, and cta adds a foot row. A tile draws no frame and no list of
 * its own: the grid it sits in draws them. ui-tiles forwards
 * media-<id>, demo-<id>, badges-<id> and actions-<id> into it.
 * ui-collection layout tiles uses it as the default row.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-grid role="list" aria-label="Features" .state.rules=${true}>
 *   <ui-tile-cell .state.heading=${this.state.heading} .state.description=${this.state.description}></ui-tile-cell>
 * </ui-grid>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   heading: 'Reactive state',
 *   description: 'A write patches only the spots that read it.',
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * tile-cell:open { id:string, trigger:Element }
 * tile-cell:demo { id:string, tag:string, titleRect:DOMRect|null }
 * tile-cell:demo-close { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-tiles
 * ui-collection
 * ui-card
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/card/index.js';
import 'uwc/close-button/index.js';
import 'uwc/divider/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/icon/index.js';
import 'uwc/text/index.js';
import {
	bindSlotChange,
	isArray,
	isPlainObject,
	syncSlotPresence,
	WebComponent,
} from 'uwc';
import { appContentRows, mountAppContent } from 'uwc/core/board/appExtensions.js';
import { linkHref } from 'uwc/core/net/url.js';
import { hexColor } from 'uwc/core/styles/palette.js';
const FULL_WIDTH_SECTIONS = new Set([
	'media',
	'header',
	'body',
]);
/**
 * A cell whose surface names the text that reads on it: the ink tone, or the solid accent.
 * @param {object} item - The cell's state.
 * @returns {boolean} The cell's copy takes the surface's ink.
 */
function cellInked(item) {
	return item.tone === 'ink' || (item.tone === 'accent' && item.fill === 'solid');
}
/**
 * The arrow after a linked title: up and right for a link that leaves the site, right for one that stays.
 * @param {string} href - A safe href from linkHref.
 * @returns {string} The icon name.
 */
function titleArrow(href) {
	const siteOrigin = globalThis.location?.origin;
	if (!siteOrigin || href === '' || !URL.canParse(href, siteOrigin)) {
		return 'arrow-right';
	}
	if (new URL(href, siteOrigin).origin === siteOrigin) {
		return 'arrow-right';
	}
	return 'arrow-up-right';
}
/**
 * The sections of a tile that run edge to edge.
 * @param {object} item - The cell's state.
 * @returns {string|null} The section names, space separated, or null for none.
 */
function fullWidthSections(item) {
	const named = isArray(item.fullWidth) ? item.fullWidth : [item.fullWidth];
	const sections = [];
	const count = named.length;
	for (let index = 0; index < count; index += 1) {
		if (FULL_WIDTH_SECTIONS.has(named[index])) {
			sections.push(named[index]);
		}
	}
	if (sections.length === 0) {
		return null;
	}
	return sections.join(' ');
}
/**
 * A present string. Empty and null are absent.
 * @param {*} value - A state field.
 * @returns {boolean} True when the field has text.
 */
function hasText(value) {
	return value != null && value !== '';
}
export class UITileCell extends WebComponent {
	static url = import.meta.url;
	static styles = {
		tileCell: './index.css',
	};
	static state = {
		id: '',
		heading: '',
		label: '',
		eyebrow: '',
		description: '',
		note: '',
		code: '',
		icon: '',
		// A picture on the stage, covering it at its own shape. imageAlt names it; '' is decorative.
		image: '',
		imageAlt: '',
		/*
		 * A WebComponent class for the stage, mounted with mediaState and the
		 * tile's id as its state, so an item names its picture with no node in
		 * the page. It wins over image, and image wins over icon.
		 */
		media: null,
		mediaState: null,
		// The one row the stage lists while media names a registered class.
		mediaRows: [],
		href: '',
		tone: '',
		fill: '',
		color: '',
		fullWidth: null,
		demo: '',
		headingLevel: 3,
		expandable: false,
		demoShown: '',
		// '' is the picture tile. 'text' has no stage: a larger title, the line under it, and more room inside.
		variant: '',
		// The words of the foot row: a hairline, the words and an arrow, at the tile's foot. '' draws no row.
		cta: '',
	};
	static is(value) {
		return value instanceof UITileCell;
	}
	onConnect() {
		super.onConnect();
		this.observe('expandable', this.syncExpandable);
		this.observe('fullWidth', this.syncFullWidth);
		this.observe([
			'color',
			'tone',
			'fill',
		], this.syncColor);
		this.observe([
			'media',
			'mediaState',
			'id',
		], this.syncMediaRows);
		this.syncExpandable();
		this.syncFullWidth();
		this.syncColor();
		this.syncMediaRows();
	}
	// The stage lists one row while media names a registered class; a new class mounts afresh.
	syncMediaRows() {
		const mediaState = isPlainObject(this.state.mediaState) ? this.state.mediaState : {};
		this.state.mediaRows = appContentRows(this.state.media, {
			...mediaState,
			id: this.state.id,
		});
	}
	mediaRow(row) {
		return mountAppContent(this.state.media, row);
	}
	onRendered() {
		this.syncBadges();
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'slotchange': {
				this.syncBadges();
				break;
			}
			default: {
				break;
			}
		}
	}
	// The badges row under the title shows while something reaches the badges slot, so an empty one takes no room.
	syncBadges() {
		bindSlotChange(this, this.refs.badges_slot);
		syncSlotPresence(this, this.refs.badges_slot, this.refs.badges, null);
	}
	/**
	 * The cell's own accent. It becomes `--cyan` on this cell alone. A tile that
	 * is not a full-strength fill paints that color on its title. The other words stay.
	 * @returns {void}
	 */
	syncColor() {
		const color = hexColor(this.state.color);
		if (color.length > 0) {
			this.style.setProperty('--cyan', color);
		} else {
			this.style.removeProperty('--cyan');
		}
		if (color.length > 0 && this.inked() === false) {
			this.style.setProperty('--tiles-title-color', color);
			return;
		}
		this.style.removeProperty('--tiles-title-color');
	}
	syncExpandable() {
		this.toggleAttribute('data-expandable', this.state.expandable === true);
	}
	syncFullWidth() {
		const sections = fullWidthSections(this.state);
		if (sections) {
			this.dataset.fullWidth = sections;
			return;
		}
		this.removeAttribute('data-full-width');
	}
	headingText() {
		if (hasText(this.state.heading)) {
			return this.state.heading;
		}
		return this.state.label ?? '';
	}
	descriptionText() {
		if (hasText(this.state.description)) {
			return this.state.description;
		}
		return this.state.note ?? '';
	}
	hrefValue() {
		return linkHref(this.state.href);
	}
	arrowName() {
		return titleArrow(this.hrefValue());
	}
	inked() {
		return cellInked(this.state);
	}
	fullWidthValue() {
		return fullWidthSections(this.state);
	}
	textLook() {
		return this.state.variant === 'text';
	}
	// The look the sheet reads from the card, or null for the picture tile.
	variantValue() {
		return this.textLook() ? 'text' : null;
	}
	titleVariant() {
		return this.textLook() ? 'h3' : 'h4';
	}
	arrowSize() {
		return this.textLook() ? 'md' : 'sm';
	}
	// The title and the badges under it sit further apart in the text look, which has more room.
	headerGap() {
		return this.textLook() ? 'md' : 'sm';
	}
	eyebrowHidden() {
		return hasText(this.state.eyebrow) === false;
	}
	// The item's component for the stage. The text look has no stage.
	hasMedia() {
		return !this.textLook() && isArray(this.state.mediaRows) && this.state.mediaRows.length > 0;
	}
	// The wrapper is in the tree, and so in the card's media slot, only while it holds the component, so an empty one opens no stage.
	mediaHidden() {
		return !this.hasMedia();
	}
	// The picture the card covers its stage with, while no component takes the stage.
	cardImage() {
		if (this.textLook() || this.hasMedia() || !hasText(this.state.image)) {
			return '';
		}
		return this.state.image;
	}
	// The text look has no stage, so it draws no icon, and a picture or a component takes the icon's place.
	iconHidden() {
		return this.textLook() || this.hasMedia() || hasText(this.state.image) || hasText(this.state.icon) === false;
	}
	titleHidden() {
		return this.state.id !== '' && this.state.id === this.state.demoShown;
	}
	stageHidden() {
		return this.titleHidden() === false;
	}
	demoHidden() {
		if (this.state.expandable === true) {
			return true;
		}
		return hasText(this.state.demo) === false;
	}
	copyHidden() {
		return hasText(this.descriptionText()) === false && hasText(this.state.code) === false;
	}
	descriptionHidden() {
		return hasText(this.descriptionText()) === false;
	}
	codeHidden() {
		return hasText(this.state.code) === false;
	}
	arrowHidden() {
		return this.hrefValue() === '';
	}
	ctaShown() {
		return hasText(this.state.cta);
	}
	ctaHidden() {
		return this.ctaShown() === false;
	}
	// The foot row's arrow is the title's: the expand glyph while the title opens the detail.
	ctaArrowName() {
		return this.state.expandable === true ? 'maximize-2' : this.arrowName();
	}
	ctaArrowHidden() {
		return this.state.expandable !== true && this.arrowHidden();
	}
	toneValue() {
		if (hasText(this.state.tone)) {
			return this.state.tone;
		}
		return 'transparent';
	}
	fillValue() {
		if (hasText(this.state.fill)) {
			return this.state.fill;
		}
		return 'wash';
	}
	/**
	 * The stage a demo grows out of.
	 * @returns {Element|null} The stage, or null while the title is in its place.
	 */
	demoStageElement() {
		return this.stageHidden() ? null : this.refs.demo_stage ?? null;
	}
	/**
	 * A press on the title while the grid expands.
	 * @param {MouseEvent} domEvent - The click on the title button.
	 * @returns {void}
	 */
	handleOpen(domEvent) {
		if (this.state.expandable !== true) {
			return;
		}
		this.emit('tile-cell:open', {
			id: this.state.id,
			trigger: domEvent.currentTarget,
		});
	}
	/**
	 * A press of the eye. The page slots the example as demo-<id>.
	 * @param {MouseEvent} domEvent - The click on the eye.
	 * @returns {void}
	 */
	handleDemo(domEvent) {
		domEvent.stopPropagation();
		if (hasText(this.state.demo) === false) {
			return;
		}
		const title = this.refs.title;
		this.emit('tile-cell:demo', {
			id: this.state.id,
			tag: this.state.demo,
			titleRect: title?.getBoundingClientRect() ?? null,
		});
	}
	/**
	 * The close on the demo stage.
	 * @param {MouseEvent} domEvent - The click on the close button.
	 * @returns {void}
	 */
	handleDemoClose(domEvent) {
		domEvent.stopPropagation();
		this.emit('tile-cell:demo-close', {
			id: this.state.id,
		});
	}
	// The item's component on the stage, in the card's media slot.
	mediaPart() {
		if (this.mediaHidden()) {
			return '';
		}
		return this.htmlElement`<div class="tiles-media" slot="media">${this.list('mediaRows', this.mediaRow)}</div>`;
	}
	iconPart() {
		if (this.iconHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="tiles-icon" slot="media" .state.name=${this.state.icon} .state.size=${'xl'}></ui-icon>`;
	}
	eyebrowPart() {
		if (this.eyebrowHidden()) {
			return '';
		}
		return this.htmlElement`<ui-text .state.variant=${'overline'} .state.tone=${this.inked() ? 'default' : 'accent'}>${this.state.eyebrow}</ui-text>`;
	}
	// The title's arrow, while the title is a link.
	arrowPart() {
		if (this.arrowHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="tiles-arrow" .state.name=${this.arrowName} .state.size=${this.arrowSize}></ui-icon>`;
	}
	demoPart() {
		if (this.demoHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button class="tiles-demo" .state.icon=${'eye'} .state.size=${'sm'} .state.tooltip=${'Demo'} @click=${this.handleDemo}></ui-icon-button>`;
	}
	// The title gives way to the demo stage while its demo is on screen.
	titlePart() {
		if (this.titleHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="tiles-title" #title role="heading" aria-level=${this.state.headingLevel} data-direction="row" data-align="center" data-gap="xs">
				<ui-text data-flex="1" .state.variant=${this.titleVariant}>
					<a class="tiles-link stretched-link" data-interactive href=${this.hrefValue}>${this.headingText}${this.arrowPart}</a>
					<button class="tiles-link tiles-trigger stretched-link" type="button" aria-expanded="false" @click=${this.handleOpen}>${this.headingText}<ui-icon class="tiles-arrow" .state.name=${'maximize-2'} .state.size=${this.arrowSize}></ui-icon></button>
				</ui-text>
				${this.demoPart}
			</div>`;
	}
	stagePart() {
		if (this.stageHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="tiles-demo-stage" #demo_stage data-direction="row" data-align="center" data-gap="sm">
				<div data-flex="1"><slot name="demo"></slot></div>
				<ui-close-button .state.size=${'sm'} @close-button:click=${this.handleDemoClose}></ui-close-button>
			</div>`;
	}
	descriptionPart() {
		if (this.descriptionHidden()) {
			return '';
		}
		return this.htmlElement`<ui-text .state.tone=${'muted'}>${this.descriptionText}</ui-text>`;
	}
	codePart() {
		if (this.codeHidden()) {
			return '';
		}
		return this.htmlElement`<ui-text class="tiles-code" .state.variant=${'mono'}>${this.state.code}</ui-text>`;
	}
	copyPart() {
		if (this.copyHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="tiles-copy" ?data-ink=${this.inked} data-direction="column" data-gap="sm">
				${this.descriptionPart}
				${this.codePart}
			</div>`;
	}
	ctaArrowPart() {
		if (this.ctaArrowHidden()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="tiles-arrow" .state.name=${this.ctaArrowName} .state.size=${'sm'}></ui-icon>`;
	}
	// The foot row: a hairline, the words and an arrow.
	ctaPart() {
		if (this.ctaHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="tiles-copy tiles-cta" ?data-ink=${this.inked} data-direction="column" data-gap="sm">
				<ui-divider></ui-divider>
				<div data-direction="row" data-align="center" data-justify="between" data-gap="sm">
					<ui-text .state.variant=${'overline'}>${this.state.cta}</ui-text>
					${this.ctaArrowPart}
				</div>
			</div>`;
	}
	render() {
		this.html`
			<ui-card class="tile-cell" role="listitem" data-full-width=${this.fullWidthValue()} data-variant=${this.variantValue} ?data-cta=${this.ctaShown}
				.state.surfaceState.tone=${this.toneValue()} .state.surfaceState.fill=${this.fillValue()}
				.state.surfaceState.radius=${'none'} .state.surfaceState.border=${false} .state.surfaceState.elevation=${'0'}
				.state.image=${this.cardImage} .state.imageAlt=${this.state.imageAlt}>
				<slot name="media" slot="media"></slot>
				${this.mediaPart}
				${this.iconPart}
				<div slot="header" class="tiles-copy" ?data-ink=${this.inked} data-direction="column" data-gap=${this.headerGap}>
					<div data-direction="column" data-gap="xs">
						${this.eyebrowPart}
						${this.titlePart}
						${this.stagePart}
					</div>
					<div class="tiles-badges" #badges data-direction="row" data-align="center" data-gap="md" data-wrap hidden><slot name="badges" #badges_slot></slot></div>
				</div>
				${this.copyPart}
				${this.ctaPart}
				<slot name="actions" slot="actions"></slot>
			</ui-card>
		`;
	}
}
customElements.define('ui-tile-cell', UITileCell);
