/**
 * <i0-component name="media-shelf" tag="ui-media-shelf" version="1.0.4">
 *
 * NAME: media-shelf
 * TAG: ui-media-shelf
 * CATEGORY: base>media>shelves
 * TAGS: shelf, row, rail, horizontal, scroll, library, posters, media, browse
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-media-shelf — a titled horizontal row of works of one kind. kind
 * shapes each card: a poster for a movie, show, season, episode, video,
 * album, song, podcast, book or game, a credit for a person, a product
 * card for a store item. Each item's href is its link; arrows step the
 * row a pane at a time.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-media-shelf
 *   .state.heading=${'Continue watching'}
 *   .state.kind=${'episode'}
 *   .state.items=${this.state.resume}
 *   .state.actionLabel=${'See all'}
 *   .state.actionHref=${'/library/continue'}></ui-media-shelf>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   resume: [
 *     {
 *       id: 'cape',
 *       heading: 'The Borrowed Cape',
 *       subheading: 'Coin Runners · S2 E4',
 *       src: '/images/borrowed-cape.jpg',
 *       href: '/library/coin-runners/s2/e4',
 *       progress: 60,
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * media-shelf:favorite { id:string or number, index:number, item:object, favorite }
 * media-shelf:add { id:string or number, index:number, item:object, quantity:number }
 * media-shelf:more { href:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-poster
 * ui-credit
 * ui-product-card
 * ui-scroll-area
 * ui-section-header
 * ui-hero-section
 * ui-media-row
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import 'uwc/credit/index.js';
import 'uwc/poster/index.js';
import 'uwc/product-card/index.js';
import 'uwc/scroll-area/index.js';
import 'uwc/section-header/index.js';
import 'uwc/text/index.js';
import { componentPartial, isArray, WebComponent } from 'uwc';
import { blank, textOf } from 'uwc/core/format/text.js';
import { isPlainObject } from 'uwc/core/utilities.js';
/*
 * What each kind of item is drawn as, and the shape of its art. A poster is a
 * work with art, a credit is a person, a product card is a store item.
 */
const KINDS = {
	movie: {
		card: 'poster',
		ratio: '2/3',
	},
	show: {
		card: 'poster',
		ratio: '2/3',
	},
	season: {
		card: 'poster',
		ratio: '2/3',
	},
	episode: {
		card: 'poster',
		ratio: '16/9',
	},
	video: {
		card: 'poster',
		ratio: '16/9',
	},
	album: {
		card: 'poster',
		ratio: '1/1',
	},
	song: {
		card: 'poster',
		ratio: '1/1',
	},
	podcast: {
		card: 'poster',
		ratio: '1/1',
	},
	book: {
		card: 'poster',
		ratio: '2/3',
	},
	game: {
		card: 'poster',
		ratio: '3/4',
	},
	person: {
		card: 'credit',
		ratio: '1/1',
	},
	item: {
		card: 'product',
		ratio: '1/1',
	},
};
const DEFAULT_KIND = 'movie';
const SIZES = new Set([
	'sm',
	'md',
	'lg',
]);
const ARROWS = new Set([
	'auto',
	'always',
	'none',
]);
// Art wider than this is wide, and art no wider than its height by this much is square.
const WIDE_RATIO = 1.2;
const SQUARE_RATIO = 0.9;
/*
 * The shape a poster's ratio gives its card: portrait, square or wide. A
 * ratio that does not read as width/height is portrait, the poster's own.
 */
function shapeOf(ratio) {
	const parts = textOf(ratio).split('/');
	const proportion = Number(parts[0]) / Number(parts[1]);
	if (!Number.isFinite(proportion) || proportion <= 0) {
		return 'portrait';
	}
	if (proportion > WIDE_RATIO) {
		return 'wide';
	}
	if (proportion >= SQUARE_RATIO) {
		return 'square';
	}
	return 'portrait';
}
export class UIMediaShelf extends WebComponent {
	static url = import.meta.url;
	static styles = {
		frame: '../../core/dom/frame.css',
		mediaShelf: './index.css',
	};
	static state = {
		heading: '',
		// A muted line beside the heading: a count, a hint.
		caption: '',
		// What every item is. It picks the card and the shape of its art.
		kind: DEFAULT_KIND,
		// { id, heading, subheading?, src, href?, progress?, badge?, badgeTone?, favorite?, ratio? }
		// A store item adds amount, original and currency.
		items: [],
		// sm, md or lg: the width of one card.
		size: 'md',
		// Width / height of every poster's art. Empty takes the kind's.
		ratio: '',
		// The heart on each poster. A shelf is for browsing, so it is off.
		heart: false,
		// Every poster heart's options, any ui-heart-button state: variant, tone, size, circle, tooltip, icon.
		heartButton: {},
		// The header's link to the whole list. Empty hides it.
		actionLabel: '',
		actionHref: '',
		// auto shows an arrow while that side can scroll, always keeps both, none draws none.
		arrows: 'auto',
		// The shelf's own frame over a picture: glass is the popup frost, solid the panel colour. Empty draws none.
		surface: '',
		emptyMessage: 'Nothing here yet.',
		/*
		 * One plain row per item, with the shelf's options folded in. A light
		 * row repaints only when it is handed a new row, so a change to kind,
		 * ratio or heart has to ride the rows. Written by syncRows.
		 */
		rows: [],
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'items',
			'kind',
			'ratio',
			'heart',
			'heartButton',
		], this.syncRows, {
			immediate: true,
		});
	}
	kindValue() {
		const kind = this.state.kind;
		if (Object.hasOwn(KINDS, kind)) {
			return kind;
		}
		return DEFAULT_KIND;
	}
	cardValue() {
		return KINDS[this.kindValue()].card;
	}
	ratioValue() {
		if (!blank(this.state.ratio)) {
			return this.state.ratio;
		}
		return KINDS[this.kindValue()].ratio;
	}
	sizeValue() {
		if (SIZES.has(this.state.size)) {
			return this.state.size;
		}
		return 'md';
	}
	// A person and a store item keep their own width. A poster's comes from its art.
	shapeValue() {
		const card = this.cardValue();
		if (card === 'poster') {
			return shapeOf(this.ratioValue());
		}
		return card;
	}
	arrowsValue() {
		if (ARROWS.has(this.state.arrows)) {
			return this.state.arrows;
		}
		return 'auto';
	}
	// Faces sit closer than art: credits a small step apart, every other card a medium one.
	gapValue() {
		if (this.cardValue() === 'credit') {
			return 'sm';
		}
		return 'md';
	}
	syncRows() {
		const items = isArray(this.state.items) ? this.state.items : [];
		const card = this.cardValue();
		const ratio = this.ratioValue();
		const heart = this.state.heart === true;
		// A fresh copy each sync: a poster repatches its heart only when it is handed a new object.
		const heartButton = isPlainObject(this.state.heartButton) ? {
			...this.state.heartButton,
		} : {};
		const rows = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			const key = item?.id ?? index;
			rows.push({
				key,
				id: String(key),
				index,
				card,
				heading: textOf(item?.heading),
				subheading: textOf(item?.subheading),
				src: textOf(item?.src),
				href: textOf(item?.href),
				ratio: blank(item?.ratio) ? ratio : item.ratio,
				// A store item's picture takes the same shape, so every tile in the row is as tall.
				mediaStyle: `aspect-ratio: ${blank(item?.ratio) ? ratio : item.ratio}`,
				progress: Number(item?.progress) || 0,
				favorite: item?.favorite === true,
				heart,
				heartButton,
				badge: textOf(item?.badge),
				badgeTone: item?.badgeTone || 'neutral',
				amount: Number(item?.amount) || 0,
				original: item?.original ?? null,
				currency: item?.currency || 'USD',
			});
		}
		this.state.rows = rows;
	}
	empty() {
		return this.state.rows.length === 0;
	}
	headHidden() {
		return blank(this.state.heading) && blank(this.state.caption) && blank(this.state.actionLabel);
	}
	// The source item a row was built from, so the owner gets back what it gave.
	sourceItem(row) {
		return this.state.items[row.index] ?? null;
	}
	handleFavorite(domEvent, row) {
		domEvent.stopPropagation();
		this.emit('media-shelf:favorite', {
			id: row.key,
			index: row.index,
			item: this.sourceItem(row),
			favorite: domEvent.detail.data.favorite === true,
		});
	}
	handleAdd(domEvent, row) {
		domEvent.stopPropagation();
		this.emit('media-shelf:add', {
			id: row.key,
			index: row.index,
			item: this.sourceItem(row),
			quantity: domEvent.detail.data.quantity,
		});
	}
	handleMore(domEvent) {
		domEvent.stopPropagation();
		this.emit('media-shelf:more', {
			href: textOf(this.state.actionHref),
		});
	}
	/*
	 * One card per row. The row carries everything it shows, so a card is a
	 * pure function of its row and a changed option repaints every card. The badge
	 * stays a hidden attribute (keep:light): a row function takes no part, and the
	 * flag is the row's own badge.
	 */
	shelfCard(row) {
		switch (row.card) {
			case 'credit': {
				return componentPartial`
					<ui-credit class="media-shelf-card" part="card" .state.layout=${'stack'} .state.name=${row.heading} .state.secondary=${row.subheading} .state.src=${row.src} .state.href=${row.href}></ui-credit>
				`;
			}
			case 'product': {
				return componentPartial`
					<ui-product-card class="media-shelf-card" part="card" .state.id=${row.id} .state.variant=${'tile'} .state.heading=${row.heading} .state.subheading=${row.subheading} .state.amount=${row.amount} .state.original=${row.original} .state.currency=${row.currency} .state.badge=${row.badge} @product-card:add=${this.handleAdd}>
						<img class="media-shelf-picture" slot="media" src=${row.src} alt=${row.heading} style=${row.mediaStyle}>
					</ui-product-card>
				`;
			}
			default: {
				return componentPartial`
					<ui-poster class="media-shelf-card" part="card" .state.layout=${'detached'} .state.heading=${row.heading} .state.subheading=${row.subheading} .state.src=${row.src} .state.ratio=${row.ratio} .state.progress=${row.progress} .state.href=${row.href} .state.heart=${row.heart} .state.heartButton=${row.heartButton} .state.favorite=${row.favorite} @poster:favorite=${this.handleFavorite}>
						<ui-badge slot="badges" ?hidden=${blank(row.badge)} .state.label=${row.badge} .state.tone=${row.badgeTone}></ui-badge>
					</ui-poster>
				`;
			}
		}
	}
	render() {
		this.html`
			<section class="media-shelf frame" part="shelf" data-surface=${this.state.surface} data-direction="column" data-gap="sm" data-size=${this.sizeValue} data-shape=${this.shapeValue}>
				${this.headPart}
				${this.scrollPart}
				${this.emptyPart}
			</section>
		`;
	}
	// The header is in the DOM only while the shelf has a heading, a caption or an action.
	headPart() {
		if (this.headHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-section-header class="media-shelf-head" part="head" exportparts="heading, caption, action" .state.heading=${this.state.heading} .state.caption=${this.state.caption} .state.actionLabel=${this.state.actionLabel} .state.actionHref=${this.state.actionHref} @section-header:action=${this.handleMore}></ui-section-header>
		`;
	}
	// The scroller is in the DOM only while the shelf has cards.
	scrollPart() {
		if (this.empty()) {
			return '';
		}
		return this.htmlElement`
			<ui-scroll-area class="media-shelf-scroll" part="scroll" .state.orientation=${'horizontal'} .state.maxHeight=${''} .state.arrows=${this.arrowsValue} .state.scrollbar=${'none'} .state.padding=${'none md'}>
				<div class="media-shelf-track" part="track" data-grid data-flow="column" data-gap=${this.gapValue}>
					${this.list('rows', this.shelfCard)}
				</div>
			</ui-scroll-area>
		`;
	}
	// The empty line is in the DOM only while the shelf has no cards.
	emptyPart() {
		if (!this.empty()) {
			return '';
		}
		return this.htmlElement`
			<ui-text class="media-shelf-empty" part="empty" .state.text=${this.state.emptyMessage} .state.tone=${'muted'}></ui-text>
		`;
	}
}
customElements.define('ui-media-shelf', UIMediaShelf);
