/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `media-shelf`,
	tag: `ui-media-shelf`,
	className: `UIMediaShelf`,
	dirName: `media-shelf`,
	version: `1.0.4`,
	description: `ui-media-shelf — a titled horizontal row of works of one kind. kind shapes each card: a poster for a movie, show, season, episode, video, album, song, podcast, book or game, a credit for a person, a product card for a store item. Each item's href is its link; arrows step the row a pane at a time.`,
	category: `base>media>shelves`,
	tags: [
		`shelf`,
		`row`,
		`rail`,
		`horizontal`,
		`scroll`,
		`library`,
		`posters`,
		`media`,
		`browse`,
	],
	examples: [
		{
			title: `Continue watching`,
			html: `<ui-media-shelf
  .state.heading=\${'Continue watching'}
  .state.kind=\${'episode'}
  .state.items=\${this.state.resume}
  .state.actionLabel=\${'See all'}
  .state.actionHref=\${'/library/continue'}></ui-media-shelf>`,
			js: `static state = {
  resume: [
    {
      id: 'cape',
      heading: 'The Borrowed Cape',
      subheading: 'Coin Runners · S2 E4',
      src: '/images/borrowed-cape.jpg',
      href: '/library/coin-runners/s2/e4',
      progress: 60,
    },
  ],
};`,
		},
		{
			title: `Films with hearts`,
			html: `<ui-media-shelf
  .state.heading=\${'Recently added'}
  .state.caption=\${'12 titles'}
  .state.items=\${this.state.films}
  .state.heart=\${true}
  @media-shelf:favorite=\${this.handleFavorite}></ui-media-shelf>`,
			js: `// media-shelf:favorite detail.data is id, index, item and favorite. The parent writes the flag.
static state = {
  films: [
    {
      id: 'orbit',
      heading: 'Orbit Nine',
      subheading: '2026',
      src: '/images/orbit-nine.jpg',
      href: '/library/orbit-nine',
      badge: '4K',
      favorite: false,
    },
  ],
};
handleFavorite(domEvent) {
  this.state.films[domEvent.detail.data.index].favorite = domEvent.detail.data.favorite;
}`,
		},
		{
			title: `Cast`,
			html: `<ui-media-shelf
  .state.heading=\${'Cast'}
  .state.kind=\${'person'}
  .state.items=\${this.state.cast}></ui-media-shelf>`,
			js: `static state = {
  cast: [
    {
      id: 'ada',
      heading: 'Ada Lovelace',
      subheading: 'Captain Mira',
      href: '/people/ada',
    },
  ],
};`,
		},
		{
			title: `Store items`,
			html: `<ui-media-shelf
  .state.heading=\${'From the shop'}
  .state.kind=\${'item'}
  .state.items=\${this.state.merch}
  @media-shelf:add=\${this.handleAdd}></ui-media-shelf>`,
			js: `// media-shelf:add detail.data is id, index, item and quantity.
static state = {
  merch: [
    {
      id: 'tee',
      heading: 'Orbit Nine Tee',
      src: '/images/orbit-tee.jpg',
      amount: 28,
      currency: 'USD',
    },
  ],
  cart: [],
};
handleAdd(domEvent) {
  this.state.cart = [
    ...this.state.cart,
    domEvent.detail.data.id,
  ];
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The row's title. With no heading, caption or action the head takes no room.`,
			sample: `Recently added`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `A muted line beside the heading: a count, a hint.`,
			sample: `3 titles`,
		},
		{
			name: `kind`,
			type: `string`,
			default: `'movie'`,
			values: [
				`movie`,
				`show`,
				`season`,
				`episode`,
				`video`,
				`album`,
				`song`,
				`podcast`,
				`book`,
				`game`,
				`person`,
				`item`,
			],
			description: `What every item is. movie, show, season and book: a 2/3 poster. game: 3/4 box art. episode and video: a 16/9 still. album, song and podcast: a 1/1 cover. person: a ui-credit face. item: a ui-product-card. Any other value is movie.`,
		},
		{
			name: `items`,
			type: `Array<object>`,
			default: `[]`,
			description: `{ id, heading, subheading?, src, href?, progress?, badge?, badgeTone?, favorite?, ratio? }. A person's subheading is the role. A store item adds amount, original and currency.`,
			sample: [
				{
					id: `orbit`,
					heading: `Orbit Nine`,
					subheading: `2026`,
					src: `/images/mino-viat-gundum.jpg`,
					href: `#orbit-nine`,
				},
				{
					id: `night`,
					heading: `Night Shift`,
					subheading: `2023`,
					src: `/images/robot-frien.jpg`,
					href: `#night-shift`,
				},
				{
					id: `light`,
					heading: `First Light`,
					subheading: `2024`,
					src: `/images/min-gundum.jpg`,
					href: `#first-light`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The card key. The index is used when it is absent.`,
				},
				{
					name: `heading`,
					type: `string`,
					optional: true,
					description: `The card title.`,
				},
				{
					name: `subheading`,
					type: `string`,
					optional: true,
					description: `A second line. A person uses it for the role.`,
				},
				{
					name: `src`,
					type: `string`,
					optional: true,
					description: `The picture address.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The card address.`,
				},
				{
					name: `progress`,
					type: `number`,
					optional: true,
					description: `How far the item has been watched.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `A short flag.`,
				},
				{
					name: `badgeTone`,
					type: `string`,
					optional: true,
					description: `The flag tone. Empty is neutral.`,
				},
				{
					name: `favorite`,
					type: `boolean`,
					optional: true,
					description: `The heart is on.`,
				},
				{
					name: `ratio`,
					type: `string`,
					optional: true,
					description: `The picture shape. Empty keeps the shelf ratio.`,
				},
				{
					name: `amount`,
					type: `number`,
					optional: true,
					description: `A store price.`,
				},
				{
					name: `original`,
					type: `number`,
					optional: true,
					description: `A store price before the discount.`,
				},
				{
					name: `currency`,
					type: `string`,
					optional: true,
					description: `The price currency. Empty is USD.`,
				},
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
			description: `sm, md or lg: the width of one card, by the shape of its art. Any other word is md. --media-shelf-item-size sets an exact width.`,
		},
		{
			name: `ratio`,
			type: `string`,
			default: `''`,
			description: `Width / height of every poster's art. Empty takes the kind's. An item's own ratio wins for that item.`,
		},
		{
			name: `heart`,
			type: `boolean`,
			default: `false`,
			description: `A heart beside each poster's caption. A press fires media-shelf:favorite, and the owner writes favorite back onto the item.`,
		},
		{
			name: `heartButton`,
			type: `object`,
			default: `{}`,
			description: `Every poster heart's options, any ui-heart-button state: variant, tone, size, circle, tooltip, icon. Each heart is sm unless this names a size, and an item's favorite still sets pressed.`,
			off: [
				{
					when: {
						heart: [false],
					},
					reason: `Only while the hearts show.`,
				},
				{
					when: {
						kind: [`person`, `item`],
					},
					reason: `Only while the cards are posters.`,
				},
			],
			fields: [
				{
					name: `variant`,
					type: `string`,
					optional: true,
					description: `The face. Unset is ghost, and link is the heart alone.`,
					values: [
						`ghost`,
						`solid`,
						`outline`,
						`link`,
					],
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The face's tone. Unset is neutral.`,
					values: [
						`neutral`,
						`primary`,
						`success`,
						`danger`,
						`warning`,
						`subtle`,
						`muted`,
						`info`,
						`inherit`,
					],
				},
				{
					name: `size`,
					type: `string`,
					optional: true,
					description: `The button's size. Unset is sm.`,
					values: [
						`xs`,
						`sm`,
						`md`,
						`lg`,
					],
				},
				{
					name: `circle`,
					type: `boolean`,
					optional: true,
					description: `A round face.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `The hover text, which is also the button's name.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The glyph. Another closed shape (star, bookmark) fills the same way.`,
				},
			],
		},
		{
			name: `actionLabel`,
			type: `string`,
			default: `''`,
			description: `A link button at the end of the head: See all. Empty leaves it out. A press fires media-shelf:more.`,
		},
		{
			name: `actionHref`,
			type: `string`,
			default: `''`,
			description: `Where the head's link goes. Empty keeps it a button.`,
		},
		{
			name: `arrows`,
			type: `string`,
			default: `'auto'`,
			values: [
				`auto`,
				`always`,
				`none`,
			],
			description: `auto shows an arrow while that side can scroll, always keeps both and disables the one at an end, none draws none. Any other word is auto. A press steps one pane.`,
		},
		{
			name: `surface`,
			type: `string`,
			default: `''`,
			values: [
				``,
				`glass`,
				`solid`,
			],
			description: `The shelf's own frame, so its words read over a picture or a tinted page. glass is the popup frost, solid the panel colour; either pads the head and the row inside a hairline. Empty, and any other word, draw none. The words under a poster and beside a face always take the legible drop.`,
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'Nothing here yet.'`,
			description: `Shown in place of the row while there are no items.`,
		},
		{
			name: `rows`,
			type: `Array<object>`,
			default: `[]`,
			description: `One plain row per item with the shelf's options folded in, written by the shelf. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `key`,
					type: `string`,
					description: `The row key.`,
				},
				{
					name: `id`,
					type: `string`,
					description: `The card id.`,
				},
				{
					name: `index`,
					type: `number`,
					description: `The source index.`,
				},
				{
					name: `card`,
					type: `string`,
					description: `The card kind the shelf folded in.`,
				},
				{
					name: `heading`,
					type: `string`,
					description: `The card title.`,
				},
				{
					name: `subheading`,
					type: `string`,
					description: `The second line.`,
				},
				{
					name: `src`,
					type: `string`,
					description: `The picture address.`,
				},
				{
					name: `href`,
					type: `string`,
					description: `The card address.`,
				},
				{
					name: `ratio`,
					type: `string`,
					description: `The picture shape.`,
				},
				{
					name: `mediaStyle`,
					type: `string`,
					description: `The picture aspect ratio.`,
				},
				{
					name: `progress`,
					type: `number`,
					description: `How far the item has been watched.`,
				},
				{
					name: `favorite`,
					type: `boolean`,
					description: `The heart is on.`,
				},
				{
					name: `heart`,
					type: `boolean`,
					description: `The shelf shows hearts.`,
				},
				{
					name: `badge`,
					type: `string`,
					description: `The flag.`,
				},
				{
					name: `badgeTone`,
					type: `string`,
					description: `The flag tone.`,
				},
				{
					name: `amount`,
					type: `number`,
					description: `The store price.`,
				},
				{
					name: `original`,
					type: `number`,
					description: `The price before the discount. Null when the item sets none.`,
				},
				{
					name: `currency`,
					type: `string`,
					description: `The price currency.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--media-shelf-item-size`,
			default: `the size step for the card's shape`,
			description: `An exact width for every card.`,
		},
	],
	events: [
		{
			name: `media-shelf:favorite`,
			data: {
				id: `string or number`,
				index: `number`,
				item: `object`,
				favorite: `boolean`,
			},
		},
		{
			name: `media-shelf:add`,
			data: {
				id: `string or number`,
				index: `number`,
				item: `object`,
				quantity: `number`,
			},
		},
		{
			name: `media-shelf:more`,
			data: {
				href: `string`,
			},
		},
	],
	sections: [
		{
			title: `One row, any kind`,
			body: `kind picks the card and the shape of its art, so one tag is every row of a library home: films and books on 2/3 posters, games on 3/4 box art, episodes and videos on 16/9 stills with their progress rail, albums, songs and podcasts on square covers, people as ui-credit faces and store items as ui-product-card tiles. ratio reshapes every poster, and an item's own ratio reshapes that one. A poster's caption is detached, so the card is the art alone and the title and subheading sit under it.`,
		},
		{
			title: `Links and events`,
			body: `An item's href is its link: a poster's heading and a credit's face become an anchor whose cover fills the card, so a press anywhere follows it and a modified or middle click opens a new tab. A store item has no link; its add button fires media-shelf:add with the quantity. With heart on, a poster's heart fires media-shelf:favorite. Both carry the source item and its index, and the inner poster:favorite and product-card:add stop at the shelf. The head's link button goes to actionHref and fires media-shelf:more.`,
		},
		{
			title: `Layout`,
			body: `The head is ui-section-header: the heading, the caption beside it and the link at the end, its heading, caption and action parts exported as the shelf's own. The row is a horizontal ui-scroll-area whose track is one grid row of fixed columns, one card wide. A poster paints a ring and a drop outside its box and a scroll area clips, so the area pads its inline edges one step and the shelf pulls it back by that step: the first card starts on the shelf's edge and an arrow's step lands a card there. The track keeps room above and below for a ring or a lift. Card widths by shape and size: portrait 7.5, 9 and 11rem; square 8, 10 and 12.5rem; wide 12, 16 and 20rem; person 6.5, 8.5 and 10rem; store item 11, 13 and 15rem.`,
		},
		{
			title: `Rows`,
			body: `The shelf folds kind, ratio and heart into one plain row per item whenever items or an option changes, and paints the rows with list. A card is a pure function of its row, so changing an option after mount repaints every card, and a deep write to one item (items.3.favorite) rebuilds the rows.`,
		},
	],
	related: [
		`ui-poster`,
		`ui-credit`,
		`ui-product-card`,
		`ui-scroll-area`,
		`ui-section-header`,
		`ui-hero-section`,
		`ui-media-row`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `3ba74f9e7d557fa9a6a0c3466374f0669ce3865ef2e0d171dfd166976837cc48`,
			'index.css': `975fd2cec67737afb23b2fe892a17ac78f38bb4fdbc6e7f9274357dca8238e46`,
			'index.js': `1c2a2694adbfd6d0e67b5fde9879f3c7c58a24c6f204ebf92f831be3dd2ab606`,
			'manifest.js': `6602684763323e908fddc6e32edd18892d9764cdfb0e131e40177c1f7caee5cc`,
		},
	},
};
export default manifest;
